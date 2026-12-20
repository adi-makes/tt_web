import * as T from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import campus from "@/data/campus.json";
import { CHAPTERS } from "@/lib/story";
import { VENUE_DESIGNS } from "@/lib/venue-design";
import { createSurfaces, projectUV } from "./materials";
type Point = number[];
function inside(x: number, z: number, points: Point[]) {
  let result = false;
  for (let i = 0, j = points.length - 1; i < points.length; j = i++) {
    const a = points[i],
      b = points[j];
    if (
      a[1] > z !== b[1] > z &&
      x < ((b[0] - a[0]) * (z - a[1])) / (b[1] - a[1]) + a[0]
    )
      result = !result;
  }
  return result;
}
function distance(x: number, z: number, a: Point, b: Point) {
  const dx = b[0] - a[0],
    dz = b[1] - a[1],
    t = Math.max(
      0,
      Math.min(
        1,
        ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz || 1),
      ),
    );
  return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
}
function shape(points: Point[]) {
  return new T.Shape(points.map((p) => new T.Vector2(p[0], -p[1])));
}
export function createCampus(
  scene: T.Scene,
  mobile: boolean,
  invalidate: () => void,
) {
  let seed = 41;
  const random = () => {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  const surfaces = createSurfaces(invalidate),
    resources: T.Texture[] = [],
    meshRoot = new T.Group();
  scene.add(meshRoot);
  const batches = new Map<T.Material, T.BufferGeometry[]>();
  const wall = surfaces.surface("plaster", "#f8d4c2", 0.32, 0.42),
    rose = surfaces.surface("plaster", "#e89ab9", 0.32, 0.42),
    stone = surfaces.surface("concrete", "#c1a6ce", 0.4, 0.55),
    trim = surfaces.surface("plaster", "#f7efdc", 0.24, 0.3),
    roof = surfaces.surface("roof", "#e68c82", 0.48, 0.9),
    wood = surfaces.surface("wood", "#9b846d", 0.25, 0.35),
    bark = surfaces.surface("bark", "#aa9f87", 0.22, 0.7),
    asphalt = surfaces.surface("asphalt", "#8c83ac", 0.65, 0.4),
    ground = surfaces.surface("ground", "#77c9b5", 3.5, 0.4);
  const venueWalls = Object.fromEntries(
    Object.entries(VENUE_DESIGNS).map(([id, design]) => [
      id,
      surfaces.surface("plaster", design.wall, 0.32, 0.42),
    ]),
  );
  const glass = new T.MeshStandardMaterial({
    color: "#4fadb6",
    roughness: 0.14,
    metalness: 0.55,
    envMapIntensity: 1.2,
  });
  const dark = new T.MeshStandardMaterial({
    color: "#3c4442",
    roughness: 0.75,
  });
  const metal = new T.MeshStandardMaterial({
    color: "#6f716b",
    roughness: 0.32,
    metalness: 0.7,
  });
  const paint = new T.MeshStandardMaterial({
    color: "#dfd5b8",
    roughness: 0.8,
  });
  const add = (
    g: T.BufferGeometry,
    m: T.Material,
    x = 0,
    y = 0,
    z = 0,
    a = 0,
  ) => {
    if (m.userData.tile) projectUV(g, m.userData.tile);
    g.rotateY(a);
    g.translate(x, y, z);
    const list = batches.get(m) ?? [];
    list.push(g.index ? g.toNonIndexed() : g);
    batches.set(m, list);
    if (g.index) g.dispose();
  };
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: T.Material,
    a = 0,
  ) => add(new T.BoxGeometry(w, h, d), m, x, y, z, a);
  const localBox = (
    w: number,
    h: number,
    d: number,
    lx: number,
    ly: number,
    lz: number,
    cx: number,
    cz: number,
    a: number,
    m: T.Material,
  ) =>
    box(
      w,
      h,
      d,
      cx + Math.cos(a) * lx + Math.sin(a) * lz,
      ly,
      cz - Math.sin(a) * lx + Math.cos(a) * lz,
      m,
      a,
    );
  const plane = new T.PlaneGeometry(220, 220);
  plane.rotateX(-Math.PI / 2);
  add(plane, ground, 0, -0.055, 0);
  // Paved roads are geometry with their own material, kerbs, and lane markings.
  const roadSegment = (
    a: Point,
    b: Point,
    width: number,
    m: T.Material,
    y: number,
  ) => {
    const dx = b[0] - a[0],
      dz = b[1] - a[1],
      length = Math.hypot(dx, dz);
    if (length < 0.02) return;
    box(
      length + 0.03,
      0.025,
      width,
      (a[0] + b[0]) / 2,
      y,
      (a[1] + b[1]) / 2,
      m,
      -Math.atan2(dz, dx),
    );
  };
  campus.roads.forEach((r) => {
    const width =
      r.kind === "secondary" ? 0.73 : r.kind === "footway" ? 0.18 : 0.4;
    for (let i = 1; i < r.points.length; i++) {
      const a = r.points[i - 1],
        b = r.points[i];
      roadSegment(a, b, width + 0.14, stone, -0.005);
      roadSegment(a, b, width, asphalt, 0.012);
      if (r.kind === "secondary") {
        const length = Math.hypot(b[0] - a[0], b[1] - a[1]);
        for (let t = 0; t < length - 0.2; t += 0.52) {
          const p = [
              a[0] + ((b[0] - a[0]) * t) / length,
              a[1] + ((b[1] - a[1]) * t) / length,
            ],
            q = [
              a[0] + ((b[0] - a[0]) * (t + 0.24)) / length,
              a[1] + ((b[1] - a[1]) * (t + 0.24)) / length,
            ];
          roadSegment(p, q, 0.026, paint, 0.028);
        }
      }
    }
  });
  campus.parks
    .filter((p) => p.kind === "pitch" || p.kind === "ground")
    .forEach((p) => {
      const g = new T.ShapeGeometry(shape(p.points));
      g.rotateX(-Math.PI / 2);
      add(g, stone, 0, 0.008, 0);
    });
  const pickables: T.Mesh[] = [];
  const collision = new T.MeshBasicMaterial({ visible: false });
  function gable(
    cx: number,
    cz: number,
    w: number,
    d: number,
    y: number,
    rise: number,
    a = 0,
  ) {
    const slope = Math.hypot(w / 2, rise),
      angle = Math.atan2(rise, w / 2);
    for (const side of [-1, 1]) {
      const g = new T.BoxGeometry(slope + 0.09, 0.045, d + 0.16);
      g.rotateZ(-side * angle);
      const lx = (side * w) / 4;
      add(
        g,
        roof,
        cx + Math.cos(a) * lx,
        y + rise / 2,
        cz - Math.sin(a) * lx,
        a,
      );
      localBox(
        0.04,
        0.06,
        d + 0.18,
        side * (w / 2 + 0.025),
        y - 0.01,
        0,
        cx,
        cz,
        a,
        wood,
      );
    }
    const cap = new T.Shape([
      new T.Vector2(-w / 2, 0),
      new T.Vector2(0, rise),
      new T.Vector2(w / 2, 0),
    ]);
    const capMat = wall;
    capMat.side = T.DoubleSide;
    for (const side of [-1, 1]) {
      const g = new T.ShapeGeometry(cap);
      add(
        g,
        capMat,
        cx + (Math.sin(a) * side * d) / 2,
        y,
        cz + (Math.cos(a) * side * d) / 2,
        a,
      );
    }
    const ridge = new T.CylinderGeometry(0.028, 0.028, d + 0.2, 8);
    ridge.rotateX(Math.PI / 2);
    add(ridge, roof, cx, y + rise + 0.018, cz, a);
    for (let z = -d / 2; z < d / 2; z += 0.28)
      for (const side of [-1, 1])
        localBox(
          0.2,
          0.045,
          0.035,
          side * w * 0.45,
          y - 0.055,
          z,
          cx,
          cz,
          a,
          wood,
        );
  }
  campus.buildings.forEach((b, index) => {
    if (b.id === "381274154") return;
    const chapter = CHAPTERS.findIndex((c) => c.building === b.id),
      key = chapter > 0 && chapter < 4;
    const h = key
      ? chapter === 1
        ? 0.92
        : chapter === 2
          ? 1.16
          : 1.35
      : b.height * 0.55;
    const floors = h < 0.8 ? 2 : Math.max(2, Math.round(h / 0.42));
    const base = new T.ExtrudeGeometry(shape(b.points), {
      depth: 0.075,
      bevelEnabled: false,
    });
    base.rotateX(-Math.PI / 2);
    add(base, stone);
    const collider = new T.ExtrudeGeometry(shape(b.points), {
      depth: h + 0.3,
      bevelEnabled: false,
    });
    collider.rotateX(-Math.PI / 2);
    const target = new T.Mesh(collider, collision);
    target.userData.chapter = chapter;
    meshRoot.add(target);
    pickables.push(target);
    const area = b.points.reduce((sum, p, j) => {
      const n = b.points[(j + 1) % b.points.length];
      return sum + p[0] * n[1] - n[0] * p[1];
    }, 0);
    for (let j = 0; j < b.points.length - 1; j++) {
      const start = b.points[j],
        end = b.points[j + 1],
        dx = end[0] - start[0],
        dz = end[1] - start[1],
        length = Math.hypot(dx, dz);
      if (length < 0.08) continue;
      const cx = (start[0] + end[0]) / 2,
        cz = (start[1] + end[1]) / 2,
        a = -Math.atan2(dz, dx) + (area > 0 ? Math.PI : 0);
      const panel = new T.Shape([
        new T.Vector2(-length / 2, 0.075),
        new T.Vector2(length / 2, 0.075),
        new T.Vector2(length / 2, h),
        new T.Vector2(-length / 2, h),
      ]);
      const bays = Math.floor(length / (key ? 0.42 : 0.5)),
        fh = (h - 0.075) / floors,
        bay = length / Math.max(bays, 1);
      for (let row = 0; row < floors; row++)
        for (let col = 0; col < bays; col++) {
          const wx = -length / 2 + bay * (col + 0.5),
            wy = 0.075 + (row + 0.52) * fh,
            ww = Math.min(0.25, bay * 0.56),
            wh = fh * 0.58;
          const hole = new T.Path();
          hole.moveTo(wx - ww / 2, wy - wh / 2);
          hole.lineTo(wx - ww / 2, wy + wh / 2);
          hole.lineTo(wx + ww / 2, wy + wh / 2);
          hole.lineTo(wx + ww / 2, wy - wh / 2);
          hole.closePath();
          panel.holes.push(hole);
          localBox(ww, wh, 0.012, wx, wy, 0.008, cx, cz, a, glass);
          for (const side of [-1, 1]) {
            localBox(
              0.016,
              wh + 0.035,
              0.034,
              wx + (side * ww) / 2,
              wy,
              0.047,
              cx,
              cz,
              a,
              wood,
            );
            localBox(
              ww + 0.045,
              0.018,
              0.065,
              wx,
              wy + (side * wh) / 2,
              0.049,
              cx,
              cz,
              a,
              trim,
            );
          }
          localBox(0.01, wh, 0.024, wx, wy, 0.055, cx, cz, a, wood);
          localBox(
            ww + 0.07,
            0.022,
            0.1,
            wx,
            wy - wh / 2 - 0.02,
            0.065,
            cx,
            cz,
            a,
            stone,
          );
          if (key)
            localBox(
              ww + 0.08,
              0.025,
              0.17,
              wx,
              wy + wh / 2 + 0.035,
              0.1,
              cx,
              cz,
              a,
              trim,
            );
        }
      const g = new T.ExtrudeGeometry(panel, {
        depth: 0.065,
        bevelEnabled: false,
      });
      add(
        g,
        key ? venueWalls[chapter] : index % 4 === 0 ? rose : wall,
        cx,
        0,
        cz,
        a,
      );
      localBox(length + 0.04, 0.055, 0.11, 0, h, 0.035, cx, cz, a, trim);
      for (let f = 1; f < floors; f++)
        localBox(
          length,
          0.024,
          0.08,
          0,
          0.075 + f * fh,
          0.04,
          cx,
          cz,
          a,
          stone,
        );
      if (b.points.length !== 5 || index % 3 === 0)
        localBox(length, 0.09, 0.065, 0, h + 0.07, 0.02, cx, cz, a, wall);
    }
    const top = new T.ShapeGeometry(shape(b.points));
    top.rotateX(-Math.PI / 2);
    add(top, stone, 0, h + 0.025, 0);
    if (b.points.length === 5 && (index % 3 !== 0 || key)) {
      const a = b.points[0],
        v = b.points[1],
        w = b.points[2],
        depth = Math.hypot(v[0] - a[0], v[1] - a[1]),
        width = Math.hypot(w[0] - v[0], w[1] - v[1]);
      gable(
        (a[0] + w[0]) / 2,
        (a[1] + w[1]) / 2,
        width + 0.12,
        depth + 0.12,
        h + 0.05,
        Math.min(0.4, width * 0.2),
        -Math.atan2(w[1] - v[1], w[0] - v[0]),
      );
    } else if (!key && index % 4 === 0) {
      box(0.25, 0.12, 0.3, b.center[0], h + 0.1, b.center[1], metal);
      for (let n = 0; n < 5; n++)
        box(
          0.23,
          0.009,
          0.018,
          b.center[0],
          h + 0.164,
          b.center[1] - 0.1 + n * 0.04,
          dark,
        );
    }
  });
  // SMS uses two tiled wings and a shaded, colonnaded entrance veranda.
  gable(4.02, 2.29, 0.96, 4.03, 0.96, 0.27, Math.PI / 2);
  gable(5.48, 3.42, 1.12, 2.95, 0.96, 0.3);
  box(2.9, 0.08, 0.5, 3.58, 0.065, 2.89, stone);
  box(2.9, 0.07, 0.48, 3.58, 0.63, 2.89, trim);
  for (let x = 2.2; x < 5; x += 0.34) {
    box(0.045, 0.55, 0.045, x, 0.35, 3.05, trim);
    box(0.07, 0.035, 0.07, x, 0.08, 3.05, stone);
  }
  function portal(x: number, z: number, label: string, w = 0.65) {
    for (let i = 0; i < 3; i++)
      box(
        w + 0.3 + i * 0.12,
        0.045,
        0.15,
        x,
        0.055 + (2 - i) * 0.04,
        z + 0.08 + i * 0.12,
        stone,
      );
    box(w, 0.5, 0.075, x, 0.36, z, wood);
    box(w - 0.075, 0.43, 0.018, x, 0.36, z + 0.044, glass);
    box(0.017, 0.44, 0.025, x, 0.36, z + 0.06, metal);
    for (const side of [-1, 1])
      box(0.012, 0.065, 0.024, x + side * 0.05, 0.34, z + 0.075, trim);
    box(w + 0.18, 0.06, 0.44, x, 0.64, z + 0.08, roof);
    for (const side of [-1, 1])
      box(0.045, 0.53, 0.045, x + side * (w / 2 + 0.04), 0.35, z + 0.22, trim);
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 128;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#51483d";
    ctx.fillRect(0, 0, 1024, 128);
    ctx.fillStyle = "#f3e9cf";
    ctx.font = "600 50px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText(label, 512, 82, 950);
    const t = new T.CanvasTexture(c);
    t.colorSpace = T.SRGBColorSpace;
    resources.push(t);
    const sign = new T.Mesh(
      new T.PlaneGeometry(w + 0.05, 0.12),
      new T.MeshBasicMaterial({ map: t }),
    );
    sign.position.set(x, 0.56, z + 0.086);
    meshRoot.add(sign);
  }
  portal(3.8, 2.8, "SCHOOL OF MANAGEMENT");
  portal(-14, 0.46, "SEMINAR COMPLEX", 0.8);
  portal(11.75, 7.78, "AMENITY CENTRE", 0.9);
  // Courtyard planting beds and benches frame the entrances.
  for (const p of [
    [3, 3.65],
    [4.6, 3.65],
    [-15, 1.05],
    [-12.9, 1.05],
    [10.8, 8.6],
    [12.8, 8.6],
  ]) {
    box(0.35, 0.14, 0.35, p[0], 0.07, p[1], stone);
    box(0.3, 0.025, 0.3, p[0], 0.15, p[1], ground);
  }
  for (const p of [
    [2.5, 3.5],
    [-14.9, 1.4],
    [12.6, 8.6],
  ]) {
    box(0.5, 0.04, 0.16, p[0], 0.2, p[1], wood);
    for (const side of [-1, 1])
      box(0.025, 0.2, 0.13, p[0] + side * 0.19, 0.1, p[1], metal);
  }
  const auditorium = CHAPTERS[4].point;
  for (let i = 0; i < 8; i++) {
    const ring = new T.RingGeometry(
      0.65 + i * 0.17,
      0.81 + i * 0.17,
      64,
      1,
      -0.3,
      Math.PI * 1.45,
    );
    ring.rotateX(-Math.PI / 2);
    add(ring, stone, auditorium[0], 0.08 + i * 0.085, auditorium[1]);
    const riser = new T.CylinderGeometry(
      0.81 + i * 0.17,
      0.81 + i * 0.17,
      0.085,
      64,
      1,
      true,
      -0.3,
      Math.PI * 1.45,
    );
    add(riser, stone, auditorium[0], 0.035 + i * 0.085, auditorium[1]);
  }
  box(1.3, 0.2, 0.9, 4.85, 0.15, 9.8, stone);
  gable(4.85, 9.8, 1.6, 1.15, 1, 0.25);
  for (const x of [4.18, 5.52]) box(0.06, 1, 0.06, x, 0.5, 10.2, wood);
  // Reuse an optimized photographic tree model across the mapped landscape.
  const treePositions: {
    x: number;
    z: number;
    height: number;
    angle: number;
    width: number;
  }[] = [];
  for (
    let attempt = 0;
    treePositions.length < (mobile ? 105 : 195) && attempt < 10000;
    attempt++
  ) {
    const x = (random() - 0.5) * 74,
      z = (random() - 0.5) * 70;
    if (
      campus.buildings.some(
        (b) =>
          inside(x, z, b.points) ||
          Math.hypot(x - b.center[0], z - b.center[1]) < 0.8,
      )
    )
      continue;
    if (campus.parks.some((p) => p.kind !== "park" && inside(x, z, p.points)))
      continue;
    if (
      campus.roads.some((r) =>
        r.points.some(
          (p, i) =>
            i > 0 &&
            distance(x, z, r.points[i - 1], p) <
              (r.kind === "secondary" ? 0.9 : 0.7),
        ),
      )
    )
      continue;
    treePositions.push({
      x,
      z,
      height: 1.4 + random() * 1.5,
      angle: random() * Math.PI * 2,
      width: 0.8 + random() * 0.3,
    });
  }
  let disposed = false;
  const treeMeshes: { mesh: T.InstancedMesh; near: boolean }[] = [];
  const treeMatrices = treePositions.map((p) =>
    new T.Matrix4().compose(
      new T.Vector3(p.x, 0, p.z),
      new T.Quaternion().setFromAxisAngle(new T.Vector3(0, 1, 0), p.angle),
      new T.Vector3(p.height * p.width, p.height, p.height * p.width),
    ),
  );
  const lastTreeCamera = new T.Vector3(Infinity, Infinity, Infinity);
  function updateTrees(camera: T.Vector3) {
    if (!treeMeshes.length || camera.distanceToSquared(lastTreeCamera) < 0.36)
      return;
    lastTreeCamera.copy(camera);
    const nearby = treePositions.map(
      (p) =>
        Math.hypot(camera.x - p.x, camera.y - p.height * 0.6, camera.z - p.z) <
        (mobile ? 6 : 9),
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
  const treesReady = new Promise<void>((resolve) => {
    new GLTFLoader().load(
      "/assets/pbr/campus-trees.glb",
      (gltf) => {
        gltf.scene.updateMatrixWorld(true);
        const bounds = new T.Box3().setFromObject(
            gltf.scene.getObjectByName("near") ?? gltf.scene,
          ),
          size = bounds.getSize(new T.Vector3()),
          center = bounds.getCenter(new T.Vector3());
        gltf.scene.traverse((object) => {
          if (!(object instanceof T.Mesh)) return;
          const mats = Array.isArray(object.material)
            ? object.material
            : [object.material];
          for (const mat of mats)
            for (const value of Object.values(mat))
              if (value instanceof T.Texture) {
                value.anisotropy = 4;
                if (disposed) value.dispose();
                else resources.push(value);
              }
          if (disposed) {
            object.geometry.dispose();
            mats.forEach((m) => m.dispose());
            return;
          }
          const geometry = object.geometry;
          geometry.applyMatrix4(object.matrixWorld);
          geometry.translate(-center.x, -bounds.min.y, -center.z);
          geometry.scale(1 / size.y, 1 / size.y, 1 / size.y);
          const instances = new T.InstancedMesh(
            geometry,
            object.material,
            treePositions.length,
          );
          treeMatrices.forEach((matrix, i) => instances.setMatrixAt(i, matrix));
          let parent: T.Object3D | null = object,
            near = false;
          while (parent) {
            if (parent.name === "near") near = true;
            parent = parent.parent;
          }
          treeMeshes.push({ mesh: instances, near });
          instances.castShadow = true;
          instances.receiveShadow = true;
          instances.instanceMatrix.needsUpdate = true;
          instances.computeBoundingSphere();
          meshRoot.add(instances);
        });
        if (!disposed) invalidate();
        resolve();
      },
      undefined,
      () => resolve(),
    );
  });
  const palmLeaf = new T.MeshStandardMaterial({
    color: "#647a47",
    roughness: 0.85,
    side: T.DoubleSide,
  });
  for (let i = 0; i < 34; i++) {
    const road = campus.roads[6].points,
      p = road[Math.min(road.length - 1, Math.floor(i / 2))],
      px = p[0] + (i % 2 ? -0.8 : 0.8),
      pz = p[1],
      height = 1.6 + (i % 3) * 0.3;
    const curve = new T.QuadraticBezierCurve3(
      new T.Vector3(px, 0, pz),
      new T.Vector3(px - 0.1, height * 0.6, pz),
      new T.Vector3(px + 0.15, height, pz),
    );
    add(new T.TubeGeometry(curve, 8, 0.045, 7, false), bark);
    for (let frond = 0; frond < 9; frond++) {
      const a = (frond * Math.PI * 2) / 9 + i;
      for (let k = 1; k < 12; k++) {
        const t = k / 12,
          stemX = t * 1.1,
          stemY = 0.24 * Math.sin(t * Math.PI) - t * t * 0.45,
          length = Math.sin(t * Math.PI) * 0.32;
        for (const side of [-1, 1]) {
          const g = new T.BufferGeometry(),
            p = [
              stemX,
              stemY,
              0,
              stemX + 0.17,
              stemY - 0.11,
              side * length,
              stemX + 0.035,
              stemY + 0.012,
              side * 0.035,
            ];
          g.setAttribute("position", new T.Float32BufferAttribute(p, 3));
          g.setAttribute(
            "uv",
            new T.Float32BufferAttribute([0, 0, 1, 1, 0, 1], 2),
          );
          g.computeVertexNormals();
          add(g, palmLeaf, px + 0.15, height, pz, a);
        }
      }
    }
  }
  const lamp = new T.MeshStandardMaterial({
    color: "#ffe5b4",
    emissive: "#ffca82",
    emissiveIntensity: 0.5,
  });
  campus.roads[6].points
    .filter((_, i) => i % 3 === 0)
    .forEach((p) => {
      box(0.025, 0.65, 0.025, p[0] - 0.65, 0.325, p[1], metal);
      box(0.13, 0.05, 0.08, p[0] - 0.62, 0.67, p[1], lamp);
    });
  for (const [material, list] of batches) {
    const merged = mergeGeometries(list, false);
    list.forEach((g) => g.dispose());
    if (!merged) continue;
    const mesh = new T.Mesh(merged, material);
    mesh.castShadow = material !== ground && material !== asphalt;
    mesh.receiveShadow = true;
    meshRoot.add(mesh);
  }
  const traffic: {
    group: T.Group;
    curve: T.CatmullRomCurve3;
    speed: number;
    offset: number;
  }[] = [];
  [0, 6, 12, 16].forEach((index, j) => {
    const pts = campus.roads[index].points;
    if (pts.length < 3) return;
    const curve = new T.CatmullRomCurve3(
      pts.map((p) => new T.Vector3(p[0], 0.08, p[1])),
      false,
      "centripetal",
    );
    for (let i = 0; i < 3; i++) {
      const car = new T.Group();
      const paint = new T.MeshStandardMaterial({
        color: ["#e0c8a1", "#d491ac", "#7395a3"][i],
        roughness: 0.4,
        metalness: 0.15,
      });
      const body = new T.Mesh(new T.BoxGeometry(0.18, 0.1, 0.36), paint);
      body.position.y = 0.08;
      body.castShadow = true;
      car.add(body);
      const cabin = new T.Mesh(new T.BoxGeometry(0.145, 0.085, 0.19), glass);
      cabin.position.set(0, 0.17, -0.015);
      car.add(cabin);
      for (const side of [-1, 1])
        for (const end of [-1, 1]) {
          const wheel = new T.Mesh(
            new T.CylinderGeometry(0.046, 0.046, 0.025, 7),
            glass,
          );
          wheel.rotation.z = Math.PI / 2;
          wheel.position.set(side * 0.09, 0.06, end * 0.11);
          car.add(wheel);
        }
      meshRoot.add(car);
      traffic.push({
        group: car,
        curve,
        speed: 0.015 / (1 + j * 0.2),
        offset: i / 3,
      });
    }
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
  selection.position.y = 0.04;
  scene.add(selection);
  selection.visible = false;
  return {
    pickables,
    selection,
    traffic,
    updateTrees,
    ready: Promise.all([surfaces.ready(), treesReady]),
    dispose() {
      disposed = true;
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          if (o instanceof T.InstancedMesh) o.dispose();
          o.geometry.dispose();
          const ms = Array.isArray(o.material) ? o.material : [o.material];
          ms.forEach((m) => m.dispose());
        }
      });
      resources.forEach((t) => t.dispose());
      surfaces.dispose();
    },
  };
}
