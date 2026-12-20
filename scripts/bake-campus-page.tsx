"use client";
import { useEffect } from "react";
import * as T from "three";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import { createCampus } from "@/components/world/campus-scene";
import { createInterior } from "@/components/world/interior-scene";
import { CHAPTERS } from "@/lib/story";
import { EVENTS } from "@/lib/festival";
// Temporarily mounted by scripts/bake-models.mjs; never part of the shipped site.
export default function Bake() {
  useEffect(() => {
    Object.assign(window, {
      bake: async (kind = 0) => {
        const styles = getComputedStyle(document.documentElement);
        await Promise.all(
          ["--font-anton", "--font-montserrat"].map((name, index) =>
            document.fonts.load(
              `${index === 0 ? 400 : 500} 64px ${styles.getPropertyValue(name).split(",")[0].trim()}`,
            ),
          ),
        );
        await document.fonts.ready;
        const scene = new T.Scene(),
          campusModel =
            kind === 0 ? createCampus(scene, false, () => {}) : null,
          interior =
            kind > 0
              ? createInterior(
                  EVENTS.filter((e) => CHAPTERS[kind].events.includes(e.id)),
                  () => {},
                  kind,
                )
              : null;
        const model = campusModel ?? interior!;
        await model.ready;
        const source = interior?.scene ?? scene;
        source.updateMatrixWorld(true);
        const meshes: unknown[] = [],
          materials: Record<string, unknown>[] = [],
          materialMap = new Map<T.Material, number>(),
          chunks: Uint8Array[] = [],
          images: Record<string, string> = {};
        let offset = 0;
        const trees: number[][] = [];
        function array(data: ArrayBufferView, itemSize: number) {
          const bytes = new Uint8Array(
              data.buffer,
              data.byteOffset,
              data.byteLength,
            ),
            value = {
              offset,
              length: data.byteLength,
              itemSize,
              type:
                data instanceof Uint32Array
                  ? "uint32"
                  : data instanceof Uint16Array
                    ? "uint16"
                    : "float32",
            };
          chunks.push(bytes);
          const padded = (bytes.byteLength + 3) & ~3;
          if (padded > bytes.byteLength)
            chunks.push(new Uint8Array(padded - bytes.byteLength));
          offset += padded;
          return value;
        }
        function texture(tex: T.Texture | null, color = false) {
          if (!tex) return undefined;
          const image = tex.image as HTMLCanvasElement | HTMLImageElement;
          let name;
          if (image instanceof HTMLCanvasElement) {
            name = `model-${kind}-sign-${Object.keys(images).length}`;
            images[name] = image.toDataURL("image/png");
          } else name = image.src.split("/").pop()!.replace(".webp", "");
          return { name, color };
        }
        source.traverse((object) => {
          if (object instanceof T.InstancedMesh && !trees.length) {
            const matrix = new T.Matrix4();
            for (let i = 0; i < object.count; i++) {
              object.getMatrixAt(i, matrix);
              trees.push(matrix.toArray());
            }
          }
          if (
            !(object instanceof T.Mesh) ||
            object instanceof T.InstancedMesh ||
            (campusModel &&
              (campusModel.pickables.includes(object) ||
                object === campusModel.selection ||
                campusModel.traffic.some((car) => object.parent === car.group)))
          )
            return;
          const mat = object.material as T.MeshStandardMaterial;
          let mi = materialMap.get(mat);
          if (mi === undefined) {
            mi = materials.length;
            materialMap.set(mat, mi);
            materials.push({
              basic: mat instanceof T.MeshBasicMaterial,
              color: mat.color.getHex(),
              roughness: mat.roughness,
              metalness: mat.metalness,
              emissive: mat.emissive?.getHex() ?? 0,
              emissiveIntensity: mat.emissiveIntensity,
              normalScale: mat.normalScale?.toArray() ?? [1, 1],
              side: mat.side,
              transparent: mat.transparent,
              opacity: mat.opacity,
              alphaTest: mat.alphaTest,
              depthWrite: mat.depthWrite,
              envMapIntensity: mat.envMapIntensity,
              map: texture(mat.map, true),
              normalMap: texture(mat.normalMap),
              roughnessMap: texture(mat.roughnessMap),
            });
          }
          const group =
            interior?.doors.findIndex((door) => door === object.parent) ?? -1;
          const clone = object.geometry
            .clone()
            .applyMatrix4(object.matrixWorld);
          if (group >= 0) {
            const p = interior!.doors[group].position;
            clone.translate(-p.x, -p.y, -p.z);
          }
          const g = mergeVertices(clone, 1e-7);
          clone.dispose();
          const attributes: Record<string, unknown> = {};
          for (const [name, attr] of Object.entries(g.attributes))
            attributes[name] = array(attr.array, attr.itemSize);
          meshes.push({
            material: mi,
            attributes,
            index: g.index ? array(g.index.array, 1) : undefined,
            group,
            castShadow: object.castShadow,
            receiveShadow: object.receiveShadow,
          });
          g.dispose();
        });
        const header = new TextEncoder().encode(
            JSON.stringify({
              materials,
              meshes,
              trees,
              locations: interior?.locations,
              doors: interior?.doors.map((door) => door.position.toArray()),
            }),
          ),
          headSize = (header.length + 3) & ~3,
          total = new Uint8Array(4 + headSize + offset);
        new DataView(total.buffer).setUint32(0, header.length, true);
        total.set(header, 4);
        let cursor = 4 + headSize;
        for (const chunk of chunks) {
          total.set(chunk, cursor);
          cursor += chunk.length;
        }
        const compressed = await new Response(
            new Blob([total])
              .stream()
              .pipeThrough(new CompressionStream("gzip")),
          ).arrayBuffer(),
          bytes = new Uint8Array(compressed);
        let binary = "";
        for (let i = 0; i < bytes.length; i += 32768)
          binary += String.fromCharCode(...bytes.subarray(i, i + 32768));
        model.dispose();
        return {
          base64: btoa(binary),
          images,
          bytes: total.length,
          meshes: meshes.length,
        };
      },
    });
  }, []);
  return <p>Preparing model assets</p>;
}
