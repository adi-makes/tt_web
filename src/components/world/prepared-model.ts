import * as T from "three";
import { createSurfaces } from "./materials";
type Attribute = {
  offset: number;
  length: number;
  itemSize: number;
  type: string;
};
type TextureRef = { name: string; color: boolean };
type StoredMaterial = Omit<
  T.MeshStandardMaterialParameters,
  "map" | "normalMap" | "roughnessMap" | "normalScale"
> & {
  basic: boolean;
  normalScale: [number, number];
  map?: TextureRef;
  normalMap?: TextureRef;
  roughnessMap?: TextureRef;
};
export type Asset = {
  materials: StoredMaterial[];
  trees: number[][];
  locations?: number[];
  doors?: number[][];
  meshes: {
    material: number;
    group?: number;
    attributes: Record<string, Attribute>;
    index?: Attribute;
    castShadow: boolean;
    receiveShadow: boolean;
  }[];
};

export type Prepared = { buffer: ArrayBuffer; header: Asset; offset: number };
const cache = new Map<string, Promise<Prepared>>();
export function loadPrepared(name: string) {
  const existing = cache.get(name);
  if (existing) return existing;
  const task = fetch(`/assets/pbr/${name}.bin.gz`)
    .then(async (response) => {
      if (!response.ok || !response.body) throw new Error("Model unavailable");
      const buffer = await new Response(
          response.body.pipeThrough(new DecompressionStream("gzip")),
        ).arrayBuffer(),
        length = new DataView(buffer).getUint32(0, true);
      return {
        buffer,
        header: JSON.parse(
          new TextDecoder().decode(new Uint8Array(buffer, 4, length)),
        ) as Asset,
        offset: 4 + ((length + 3) & ~3),
      };
    })
    .catch((error) => {
      cache.delete(name);
      throw error;
    });
  cache.set(name, task);
  return task;
}
export function mountPrepared(
  { buffer, header, offset }: Prepared,
  root: T.Object3D,
  surfaces: ReturnType<typeof createSurfaces>,
) {
  const groups = (header.doors ?? []).map((position) => {
    const group = new T.Group();
    group.position.fromArray(position);
    root.add(group);
    return group;
  });
  const materials = header.materials.map((stored) => {
    const { basic, normalScale, map, normalMap, roughnessMap, ...parameters } =
      stored;
    const texture = (ref: TextureRef | undefined) =>
      ref ? surfaces.load(ref.name, ref.color) : null;
    if (basic)
      return new T.MeshBasicMaterial({
        color: parameters.color,
        map: texture(map),
        side: parameters.side,
        transparent: parameters.transparent,
        opacity: parameters.opacity,
      });
    return new T.MeshStandardMaterial({
      ...parameters,
      normalScale: new T.Vector2(...normalScale),
      map: texture(map),
      normalMap: texture(normalMap),
      roughnessMap: texture(roughnessMap),
    });
  });
  const attribute = (ref: Attribute) =>
    new T.BufferAttribute(
      ref.type === "uint32"
        ? new Uint32Array(buffer, offset + ref.offset, ref.length / 4)
        : ref.type === "uint16"
          ? new Uint16Array(buffer, offset + ref.offset, ref.length / 2)
          : new Float32Array(buffer, offset + ref.offset, ref.length / 4),
      ref.itemSize,
    );
  header.meshes.forEach((stored) => {
    const geometry = new T.BufferGeometry();
    for (const [name, ref] of Object.entries(stored.attributes))
      geometry.setAttribute(name, attribute(ref));
    if (stored.index) geometry.setIndex(attribute(stored.index));
    geometry.computeBoundingSphere();
    const mesh = new T.Mesh(geometry, materials[stored.material]);
    mesh.castShadow = stored.castShadow;
    mesh.receiveShadow = stored.receiveShadow;
    const group = stored.group ?? -1;
    (group >= 0 ? groups[group] : root).add(mesh);
  });

  return groups;
}
