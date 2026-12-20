import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import campus from "@/data/campus.json";
import { CHAPTERS } from "@/lib/story";
import { createSurfaces } from "./materials";
import { loadPrepared, mountPrepared } from "./prepared-model";
export function createCampus(
  scene: T.Scene,
  mobile: boolean,
  invalidate: () => void,
) {
  const root = new T.Group();
  scene.add(root);
  const surfaces = createSurfaces(invalidate),
    textures = new Set<T.Texture>(),
    pickables: T.Mesh[] = [],
    treeMeshes: { mesh: T.InstancedMesh; near: boolean }[] = [];
  let disposed = false,
    treeMatrices: T.Matrix4[] = [],
    treePositions: T.Vector3[] = [];
  const collision = new T.MeshBasicMaterial({ visible: false });
  campus.buildings.forEach((b) => {
    const chapter = CHAPTERS.findIndex((c) => c.building === b.id);
    if (chapter < 1) return;
    const shape = new T.Shape(b.points.map((p) => new T.Vector2(p[0], -p[1]))),
      geometry = new T.ExtrudeGeometry(shape, {
        depth: chapter === 1 ? 1.22 : chapter === 2 ? 1.46 : 1.65,
        bevelEnabled: false,
      });
    geometry.rotateX(-Math.PI / 2);
    const mesh = new T.Mesh(geometry, collision);
    mesh.userData.chapter = chapter;
    root.add(mesh);
    pickables.push(mesh);
  });
  const selection = new T.Mesh(
    new T.RingGeometry(0.85, 0.9, 64),
    new T.MeshBasicMaterial({
      color: "#f3b1d3",
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      side: T.DoubleSide,
    }),
  );
  selection.rotation.x = -Math.PI / 2;
  selection.visible = false;
  root.add(selection);
  const traffic: {
    curve: T.CatmullRomCurve3;
    speed: number;
    offset: number;
    color: string;
  }[] = [];
  [0, 6, 12, 16].forEach((index, j) => {
    const points = campus.roads[index].points;
    if (points.length < 3) return;
    const curve = new T.CatmullRomCurve3(
      points.map((p) => new T.Vector3(p[0], 0.08, p[1])),
      false,
      "centripetal",
    );
    for (let i = 0; i < 3; i++)
      traffic.push({
        curve,
        speed: 0.015 / (1 + j * 0.2),
        offset: i / 3,
        color: ["#e0c8a1", "#d491ac", "#7395a3"][i],
      });
  });
  const bodyGeometry = new T.BoxGeometry(0.18, 0.1, 0.36).translate(0, 0.08, 0),
    glassParts: T.BufferGeometry[] = [
      new T.BoxGeometry(0.145, 0.085, 0.19).translate(0, 0.17, -0.015),
    ];
  for (const side of [-1, 1])
    for (const end of [-1, 1])
      glassParts.push(
        new T.CylinderGeometry(0.046, 0.046, 0.025, 7)
          .rotateZ(Math.PI / 2)
          .translate(side * 0.09, 0.06, end * 0.11),
      );
  const glassGeometry = mergeGeometries(glassParts, false)!;
  glassParts.forEach((g) => g.dispose());
  const bodies = new T.InstancedMesh(
      bodyGeometry,
      new T.MeshStandardMaterial({
        color: "#ffffff",
        roughness: 0.4,
        metalness: 0.15,
      }),
      traffic.length,
    ),
    cabins = new T.InstancedMesh(
      glassGeometry,
      new T.MeshStandardMaterial({
        color: "#425f62",
        roughness: 0.14,
        metalness: 0.55,
        envMapIntensity: 1.2,
      }),
      traffic.length,
    );
  bodies.castShadow = true;
  bodies.frustumCulled = cabins.frustumCulled = false;
  traffic.forEach((car, i) => bodies.setColorAt(i, new T.Color(car.color)));
  root.add(bodies, cabins);
  const dummy = new T.Object3D(),
    tangent = new T.Vector3();
  function updateTraffic(now: number) {
    traffic.forEach((car, i) => {
      const t = (now * 0.001 * car.speed + car.offset) % 1;
      car.curve.getPointAt(t, dummy.position);
      car.curve.getTangentAt(t, tangent);
      dummy.rotation.y = Math.atan2(tangent.x, tangent.z);
      dummy.updateMatrix();
      bodies.setMatrixAt(i, dummy.matrix);
      cabins.setMatrixAt(i, dummy.matrix);
    });
    bodies.instanceMatrix.needsUpdate =
      cabins.instanceMatrix.needsUpdate = true;
  }
  updateTraffic(0);
  const lastTreeCamera = new T.Vector3(Infinity, Infinity, Infinity);
  function updateTrees(camera: T.Vector3) {
    if (!treeMeshes.length || camera.distanceToSquared(lastTreeCamera) < 0.36)
      return;
    lastTreeCamera.copy(camera);
    const nearby = treePositions.map(
      (p) => camera.distanceTo(p) < (mobile ? 6 : 9),
    );
    for (const { mesh, near } of treeMeshes) {
      let count = 0;
      treeMatrices.forEach((matrix, i) => {
        if (nearby[i] === near) mesh.setMatrixAt(count++, matrix);
      });
      mesh.count = count;
      mesh.instanceMatrix.needsUpdate = true;
    }
  }
  const treeAsset = new GLTFLoader()
    .loadAsync("/assets/pbr/campus-trees.glb")
    .catch(() => null);
  const ready = loadPrepared("campus-geometry")
    .then(async ({ buffer, header, offset }) => {
      if (disposed) return;
      mountPrepared({ buffer, header, offset }, root, surfaces);
      treeMatrices = header.trees
        .slice(0, mobile ? 105 : 195)
        .map((array) => new T.Matrix4().fromArray(array));
      treePositions = treeMatrices.map((matrix) => {
        const p = new T.Vector3(),
          q = new T.Quaternion(),
          s = new T.Vector3();
        matrix.decompose(p, q, s);
        p.y = s.y * 0.6;
        return p;
      });
      await surfaces.ready();
    })
    .then(async () => {
      const gltf = await treeAsset;
      if (!gltf) return;
      gltf.scene.updateMatrixWorld(true);
      const bounds = new T.Box3().setFromObject(
          gltf.scene.getObjectByName("near") ?? gltf.scene,
        ),
        size = bounds.getSize(new T.Vector3()),
        center = bounds.getCenter(new T.Vector3());
      gltf.scene.traverse((object) => {
        if (!(object instanceof T.Mesh)) return;
        const materials = Array.isArray(object.material)
          ? object.material
          : [object.material];
        materials.forEach((material) =>
          Object.values(material).forEach((value) => {
            if (value instanceof T.Texture) {
              value.anisotropy = 4;
              if (disposed) value.dispose();
              else textures.add(value);
            }
          }),
        );
        if (disposed) {
          object.geometry.dispose();
          materials.forEach((m) => m.dispose());
          return;
        }
        const geometry = object.geometry;
        geometry.applyMatrix4(object.matrixWorld);
        geometry.translate(-center.x, -bounds.min.y, -center.z);
        geometry.scale(1 / size.y, 1 / size.y, 1 / size.y);
        const mesh = new T.InstancedMesh(
          geometry,
          object.material,
          treeMatrices.length,
        );
        treeMatrices.forEach((matrix, i) => mesh.setMatrixAt(i, matrix));
        let parent: T.Object3D | null = object,
          near = false;
        while (parent) {
          if (parent.name === "near") near = true;
          parent = parent.parent;
        }
        mesh.castShadow = mesh.receiveShadow = true;
        mesh.computeBoundingSphere();
        treeMeshes.push({ mesh, near });
        root.add(mesh);
      });
      if (!disposed) invalidate();
    });
  return {
    pickables,
    selection,
    updateTrees,
    updateTraffic,
    ready,
    dispose() {
      disposed = true;
      root.traverse((object) => {
        if (!(object instanceof T.Mesh)) return;
        if (object instanceof T.InstancedMesh) object.dispose();
        object.geometry.dispose();
        (Array.isArray(object.material)
          ? object.material
          : [object.material]
        ).forEach((material) => material.dispose());
      });
      textures.forEach((texture) => texture.dispose());
      surfaces.dispose();
      scene.remove(root);
    },
  };
}
