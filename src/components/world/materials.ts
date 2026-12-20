import * as T from "three";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";

export type Surface =
  | "plaster"
  | "roof"
  | "concrete"
  | "wood"
  | "floor"
  | "ground"
  | "bark"
  | "asphalt";
export function projectUV(geometry: T.BufferGeometry, tile = 1) {
  const p = geometry.getAttribute("position"),
    n = geometry.getAttribute("normal"),
    uv = new Float32Array(p.count * 2);
  for (let i = 0; i < p.count; i++) {
    const ax = Math.abs(n.getX(i)),
      ay = Math.abs(n.getY(i)),
      az = Math.abs(n.getZ(i));
    if (ay >= ax && ay >= az) {
      uv[i * 2] = p.getX(i) / tile;
      uv[i * 2 + 1] = p.getZ(i) / tile;
    } else if (ax >= az) {
      uv[i * 2] = p.getZ(i) / tile;
      uv[i * 2 + 1] = p.getY(i) / tile;
    } else {
      uv[i * 2] = p.getX(i) / tile;
      uv[i * 2 + 1] = p.getY(i) / tile;
    }
  }
  geometry.setAttribute("uv", new T.BufferAttribute(uv, 2));
  return geometry;
}
// A single texture allocation is shared by the campus and all cached rooms.
const surfacePool = new Map<
  string,
  { texture: T.Texture; ready: Promise<void>; users: number }
>();
export function createSurfaces(invalidate: () => void) {
  const owned = new Map<
    string,
    { texture: T.Texture; ready: Promise<void>; users: number }
  >();
  let disposed = false;
  function load(name: string, color = false) {
    const key = `${name}:${color}`;
    if (owned.has(key)) return owned.get(key)!.texture;
    let entry = surfacePool.get(key);
    if (!entry) {
      let complete: () => void = () => {};
      const ready = new Promise<void>((r) => {
        complete = r;
      });
      const texture = new T.TextureLoader().load(
        `/assets/pbr/${name}.webp`,
        complete,
        undefined,
        complete,
      );
      texture.colorSpace = color ? T.SRGBColorSpace : T.NoColorSpace;
      texture.wrapS = texture.wrapT = T.RepeatWrapping;
      texture.anisotropy = 4;
      entry = { texture, ready, users: 0 };
      surfacePool.set(key, entry);
    }
    entry.users++;
    owned.set(key, entry);
    return entry.texture;
  }
  function surface(kind: Surface, color = "#ffffff", tile = 1, normal = 0.5) {
    const material = new T.MeshStandardMaterial({
      color,
      map: load(`${kind}-color`, true),
      normalMap: load(`${kind}-normal`),
      roughnessMap: load(`${kind}-roughness`),
      normalScale: new T.Vector2(normal, normal),
      roughness: 0.95,
    });
    material.userData.tile = tile;
    return material;
  }
  return {
    surface,
    load,
    ready: () =>
      Promise.all([...owned.values()].map((v) => v.ready)).then(() => {
        if (!disposed) invalidate();
      }),
    dispose() {
      disposed = true;
      for (const [key, entry] of owned) {
        entry.users--;
        if (entry.users === 0) {
          entry.ready.then(() => entry.texture.dispose());
          surfacePool.delete(key);
        }
      }
      owned.clear();
    },
  };
}
export function lightEnvironment(
  scene: T.Scene,
  renderer: T.WebGLRenderer,
  invalidate: () => void,
) {
  let disposed = false,
    target: T.WebGLRenderTarget | null = null;
  const generator = new T.PMREMGenerator(renderer);
  generator.compileEquirectangularShader();
  let resolve: () => void = () => {};
  const ready = new Promise<void>((r) => {
    resolve = r;
  });
  new HDRLoader().load(
    "/assets/pbr/venice-sunset.hdr",
    (hdr) => {
      if (disposed) {
        hdr.dispose();
        resolve();
        return;
      }
      target = generator.fromEquirectangular(hdr);
      scene.environment = target.texture;
      scene.environmentIntensity = 0.8;
      hdr.dispose();
      generator.dispose();
      invalidate();
      resolve();
    },
    undefined,
    () => {
      generator.dispose();
      resolve();
    },
  );
  return {
    ready,
    dispose() {
      disposed = true;
      target?.dispose();
      generator.dispose();
    },
  };
}
