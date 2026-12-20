import * as T from "three";
import { venueDesign } from "@/lib/venue-design";
import { createSurfaces } from "./materials";
import { loadPrepared, mountPrepared } from "./prepared-model";
export function createInterior(chapter: number, invalidate: () => void) {
  const design = venueDesign(chapter);
  const scene = new T.Scene();
  scene.background = new T.Color("#282334");
  const surfaces = createSurfaces(invalidate),
    doors: T.Group[] = [],
    locations: number[] = [];
  let disposed = false;
  const ready = loadPrepared(`interior-${chapter}`).then(async (asset) => {
    if (disposed) return;
    locations.push(...(asset.header.locations ?? []));
    doors.push(...mountPrepared(asset, scene, surfaces));
    await surfaces.ready();
  });
  scene.add(new T.HemisphereLight(design.sky, "#695645", 1.1));
  const sun = new T.DirectionalLight("#ffddad", 1.8);
  sun.position.set(7, 10, 6);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, {
    left: -14,
    right: 14,
    top: 12,
    bottom: -12,
    near: 1,
    far: 35,
  });
  sun.shadow.bias = -0.0003;
  scene.add(sun);
  const fill = new T.DirectionalLight(design.fill, 0.65);
  fill.position.set(-7, 5, -3);
  scene.add(fill);
  return {
    scene,
    doors,
    locations,
    ready,
    dispose() {
      disposed = true;
      scene.traverse((object) => {
        if (object instanceof T.Mesh) {
          object.geometry.dispose();
          (Array.isArray(object.material)
            ? object.material
            : [object.material]
          ).forEach((material) => material.dispose());
        }
      });
      surfaces.dispose();
    },
  };
}
