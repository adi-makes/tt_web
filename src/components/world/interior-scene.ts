import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createSurfaces, projectUV } from "./materials";
import { type FestivalEvent } from "@/lib/festival";

export function createInterior(
  events: FestivalEvent[],
  invalidate: () => void,
) {
  const scene = new T.Scene();
  scene.background = new T.Color("#282334");
  const textures: T.Texture[] = [];
  const surfaces = createSurfaces(invalidate);
  const geometries: Record<string, T.BufferGeometry[]> = {};
  const materials: Record<string, T.MeshStandardMaterial> = {};
  const material = (
    id: string,
    color: string,
    extra: T.MeshStandardMaterialParameters = {},
  ) =>
    materials[id] ??
    (materials[id] = new T.MeshStandardMaterial({
      color,
      roughness: 0.72,
      ...extra,
    }));
  const wall = surfaces.surface("plaster", "#f2ecdd", 3, 0.3),
    floor = surfaces.surface("floor", "#d6c3a7", 3, 0.35),
    wood = surfaces.surface("wood", "#b49a77", 1.4, 0.35),
    trim = surfaces.surface("plaster", "#fff9e9", 2, 0.18),
    metal = material("metal", "#333d43", { metalness: 0.55, roughness: 0.35 }),
    seat = surfaces.surface("plaster", "#536b66", 0.5, 0.25),
    leaf = material("leaf", "#9caf7e", {
      map: surfaces.load("foliage-leaf", true),
      alphaTest: 0.25,
      side: T.DoubleSide,
    }),
    soil = material("soil", "#453c32"),
    light = material("light", "#fff2c6", {
      emissive: "#ffdca3",
      emissiveIntensity: 0.55,
    });
  const add = (
    g: T.BufferGeometry,
    m: T.MeshStandardMaterial,
    x: number,
    y: number,
    z: number,
    angle = 0,
  ) => {
    if (m.userData.tile) projectUV(g, m.userData.tile);
    g.rotateY(angle);
    g.translate(x, y, z);
    materials[m.uuid] = m;
    (geometries[m.uuid] ??= []).push(g.index ? g.toNonIndexed() : g);
    if (g.index) g.dispose();
  };
  const box = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: T.MeshStandardMaterial,
    angle = 0,
  ) => add(new T.BoxGeometry(w, h, d), m, x, y, z, angle);
  const rounded = (
    w: number,
    h: number,
    d: number,
    x: number,
    y: number,
    z: number,
    m: T.MeshStandardMaterial,
    angle = 0,
  ) =>
    add(
      new RoundedBoxGeometry(w, h, d, 2, Math.min(0.045, h / 3, d / 3)),
      m,
      x,
      y,
      z,
      angle,
    );
  const stone = surfaces.surface("concrete", "#e8dfd0", 2, 0.3);
  function sign(title: string, subtitle: string, accent: string) {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 320;
    const ctx = c.getContext("2d")!;
    ctx.fillStyle = "#26323b";
    ctx.fillRect(0, 0, 1024, 320);
    ctx.fillStyle = accent;
    ctx.fillRect(38, 40, 7, 234);
    ctx.fillStyle = "#fff1de";
    ctx.font = `700 ${title.length > 17 ? 50 : 65}px Montserrat, sans-serif`;
    ctx.fillText(title, 80, 146, 880);
    ctx.fillStyle = "#c6d3ca";
    ctx.font = "500 27px Montserrat, sans-serif";
    ctx.fillText(subtitle, 82, 212, 850);
    const tex = new T.CanvasTexture(c);
    tex.colorSpace = T.SRGBColorSpace;
    textures.push(tex);
    return material(`sign-${title}-${subtitle}`, "#ffffff", {
      map: tex,
      roughness: 0.8,
    });
  }
  function eventBoard(event: FestivalEvent) {
    const canvas = document.createElement("canvas");
    canvas.width = 2000;
    canvas.height = 909;
    const ctx = canvas.getContext("2d")!,
      body = getComputedStyle(document.body).fontFamily,
      display =
        getComputedStyle(document.documentElement)
          .getPropertyValue("--font-anton")
          .trim() || body;
    ctx.fillStyle = "#292d37";
    ctx.fillRect(0, 0, 2000, 909);
    ctx.fillStyle = "#f3b4cf";
    ctx.fillRect(0, 0, 2000, 8);
    ctx.font = `500 48px ${body}`;
    ctx.fillText(event.category.toUpperCase(), 100, 120);
    ctx.textAlign = "right";
    ctx.fillStyle = "#d7d8d5";
    ctx.fillText("TALENTIME 41", 1900, 120);
    ctx.textAlign = "left";
    ctx.fillStyle = "#fff1df";
    ctx.font = `400 128px ${display}`;
    ctx.fillText(event.title, 100, 325, 1800);
    ctx.fillStyle = "#ffffff30";
    ctx.fillRect(100, 405, 1800, 2);
    ctx.fillRect(100, 625, 1800, 2);
    ctx.fillStyle = "#d7d8d5";
    ctx.font = `500 48px ${body}`;
    ctx.fillText("PRIZE POOL", 100, 530);
    ctx.textAlign = "right";
    ctx.fillStyle = "#f3b4cf";
    ctx.font = `700 98px ${body}`;
    ctx.fillText(`₹${event.prize}`, 1900, 555);
    ctx.textAlign = "left";
    ctx.fillStyle = "#99c9b4";
    ctx.beginPath();
    ctx.arc(110, 746, 7, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#fff1df";
    ctx.font = `500 56px ${body}`;
    ctx.fillText("Registration details coming soon", 138, 756);
    ctx.textAlign = "right";
    ctx.fillStyle = "#f3b4cf";
    ctx.font = `500 56px ${body}`;
    ctx.fillText("Contact organizers ↗", 1900, 756);
    const texture = new T.CanvasTexture(canvas);
    texture.colorSpace = T.SRGBColorSpace;
    textures.push(texture);
    return material(`event-board-${event.id}`, "#ffffff", {
      map: texture,
      roughness: 0.8,
    });
  }
  const locations = events.map((_, i) => (i - (events.length - 1) / 2) * 6.4);
  const width = events.length * 6.4 + 1;
  const ceiling = surfaces.surface("plaster", "#f2e8da", 3, 0.2);
  box(width + 2, 0.18, 24, 0, -0.12, 10, stone);
  box(width + 2, 0.15, 24, 0, 4.1, 10, ceiling);
  for (const side of [-1, 1]) {
    box(0.16, 4.2, 24, side * (width / 2 + 1), 2, 10, wall);
    box(0.18, 0.2, 24, side * (width / 2 + 0.9), 0.12, 10, wood);
    box(
      0.12,
      0.4,
      18,
      side * (width / 2 + 0.89),
      2.5,
      10,
      material("hall-accent", "#8c737f"),
    );
  }
  for (const z of [3, 7, 11, 15]) box(width * 0.65, 0.05, 0.22, 0, 4, z, light);
  box(width, 0.8, 0.2, 0, 3.7, -0.1, wall);
  for (let x = -width / 2; x < width / 2; x += 0.8)
    box(0.018, 0.008, 24, x, -0.022, 10, trim);
  for (let z = 0.2; z < 24; z += 0.8)
    box(width, 0.008, 0.018, 0, -0.021, z, trim);
  for (const z of [2, 6, 10, 14]) {
    box(width + 1.5, 0.22, 0.32, 0, 3.93, z, wood);
    for (const side of [-1, 1]) {
      const x = side * (width / 2 + 0.7);
      box(0.36, 3.9, 0.36, x, 1.95, z, trim);
      box(0.5, 0.12, 0.5, x, 0.06, z, stone);
      box(0.52, 0.15, 0.52, x, 3.82, z, trim);
      if (z === 6 || z === 10) {
        rounded(0.7, 0.13, 2.2, x - side * 0.6, 0.47, z, wood);
        box(0.12, 0.4, 1.8, x - side * 0.6, 0.2, z, metal);
      }
    }
  }
  for (let x = -width / 2; x < width / 2; x += 0.65)
    box(0.035, 0.06, 18, x, 4.02, 8, wood);
  const doors: T.Group[] = [];
  const pickables: T.Mesh[] = [];
  function chair(x: number, z: number, angle = 0) {
    rounded(0.52, 0.09, 0.5, x, 0.44, z, seat, angle);
    const dx = Math.sin(angle) * 0.23,
      dz = Math.cos(angle) * 0.23;
    rounded(0.52, 0.52, 0.065, x + dx, 0.72, z + dz, seat, angle);
    for (const sx of [-0.2, 0.2])
      for (const sz of [-0.18, 0.18])
        add(
          new T.CylinderGeometry(0.016, 0.019, 0.43, 8),
          metal,
          x + sx,
          0.21,
          z + sz,
        );
  }
  function table(x: number, z: number, w = 1.55, d = 0.72) {
    rounded(w, 0.09, d, x, 0.79, z, wood);
    box(w - 0.15, 0.045, d - 0.08, x, 0.72, z, metal);
    for (const sx of [-w / 2 + 0.12, w / 2 - 0.12])
      for (const sz of [-d / 2 + 0.08, d / 2 - 0.08])
        add(
          new T.CylinderGeometry(0.025, 0.03, 0.75, 8),
          metal,
          x + sx,
          0.37,
          z + sz,
        );
  }
  function plant(x: number, z: number) {
    add(new T.CylinderGeometry(0.24, 0.18, 0.45, 12), wood, x, 0.23, z);
    add(new T.CylinderGeometry(0.21, 0.21, 0.02, 12), soil, x, 0.46, z);
    add(new T.CylinderGeometry(0.012, 0.018, 0.65, 6), wood, x, 0.77, z);
    for (let j = 0; j < 11; j++) {
      const angle = j * 2.4,
        height = 0.62 + (j % 4) * 0.13;
      const g = new T.PlaneGeometry(0.7, 0.31, 8, 2);
      const positions = g.getAttribute("position");
      for (let k = 0; k < positions.count; k++)
        positions.setZ(
          k,
          0.08 * Math.sin(((positions.getX(k) + 0.35) * Math.PI) / 0.7),
        );
      g.computeVertexNormals();
      g.rotateZ(0.5 + (j % 3) * 0.18);
      add(
        g,
        leaf,
        x + Math.cos(angle) * 0.2,
        height,
        z + Math.sin(angle) * 0.2,
        angle,
      );
    }
  }

  events.forEach((event, i) => {
    const x = locations[i],
      accent = ["#cb8fac", "#76a7a2", "#d1b178"][i % 3],
      color = material(`accent${i}`, accent);
    box(6.2, 0.15, 7.3, x, -0.1, -3.65, floor);
    box(6.2, 3.1, 0.15, x, 1.55, -7.25, wall);
    // Slatted acoustic wall, skirting and a recessed display surround.
    for (let sx = -2.95; sx < 3; sx += 0.13)
      box(0.065, 2.95, 0.085, x + sx, 1.55, -7.12, wood);
    box(4.6, 2.12, 0.12, x, 1.9, -7.0, metal);
    for (const side of [-1, 1]) {
      box(0.07, 0.85, 7.1, x + side * 2.98, 0.52, -3.65, wood);
      box(0.1, 0.035, 7.1, x + side * 2.95, 0.98, -3.65, trim);
      // Framed, daylight-lit recesses break up each side wall.
      for (const wz of [-2.8, -5.2]) {
        box(0.08, 1.35, 1.6, x + side * 2.96, 2.05, wz, wood);
        box(
          0.09,
          1.17,
          1.42,
          x + side * 2.9,
          2.05,
          wz,
          material("window-daylight", "#b5d5d3", {
            emissive: "#a8c6c7",
            emissiveIntensity: 0.35,
            roughness: 0.2,
            metalness: 0.25,
          }),
        );
        box(0.15, 0.05, 1.65, x + side * 2.84, 1.38, wz, stone);
        box(0.1, 1.2, 0.045, x + side * 2.83, 2.05, wz, wood);
      }
      box(0.1, 0.12, 7.1, x + side * 2.7, 3.09, -3.65, wood);
    }
    for (let z = -1; z > -7; z -= 1.5) {
      box(6.1, 0.14, 0.15, x, 3.08, z, wood);
      box(4.8, 0.02, 0.035, x, 2.995, z + 0.1, light);
    }

    for (const side of [-1, 1]) {
      box(0.16, 3.1, 7.3, x + side * 3.1, 1.55, -3.65, wall);
      box(0.04, 0.12, 7.3, x + side * 3.0, 0.08, -3.65, wood);
    }
    // Glass-fronted studios expose the room depth from the entrance hall.
    for (const side of [-1, 1]) {
      box(2.05, 0.66, 0.14, x + side * 2.03, 0.33, 0, color);
      box(2.05, 0.1, 0.17, x + side * 2.03, 2.65, 0, wood);
      box(0.08, 2.1, 0.1, x + side * 3.02, 1.65, 0, wood);
      box(0.08, 2.1, 0.1, x + side * 1.03, 1.65, 0, wood);
      const pane = new T.Mesh(
        new T.PlaneGeometry(1.95, 1.9),
        new T.MeshStandardMaterial({
          color: "#b3d6d3",
          transparent: true,
          opacity: 0.13,
          roughness: 0.15,
          side: T.DoubleSide,
          depthWrite: false,
        }),
      );
      pane.position.set(x + side * 2.03, 1.65, 0.015);
      scene.add(pane);
    }
    box(6.2, 0.35, 0.25, x, 2.95, 0, color);
    box(6.2, 0.15, 7.4, x, 3.22, -3.6, ceiling);
    for (const side of [-1, 1])
      box(0.11, 2.7, 0.2, x + side * 1.02, 1.35, 0.04, wood);
    const door = new T.Group();
    door.position.set(x - 0.94, 0, 0.05);
    const panel = new T.Mesh(
      new T.BoxGeometry(1.88, 2.55, 0.07),
      material(`door${i}`, "#537478", {
        transparent: true,
        opacity: 0.18,
        roughness: 0.12,
        metalness: 0.2,
        depthWrite: false,
      }),
    );
    panel.position.set(0.94, 1.3, 0);
    panel.userData.room = i;
    door.add(panel);
    pickables.push(panel);
    for (const y of [0.07, 2.55]) {
      const bar = new T.Mesh(new T.BoxGeometry(1.88, 0.06, 0.085), wood);
      bar.position.set(0.94, y, 0);
      door.add(bar);
    }
    const handle = new T.Mesh(new T.BoxGeometry(0.035, 0.35, 0.055), trim);
    handle.position.set(1.7, 1.2, 0.07);
    door.add(handle);
    scene.add(door);
    doors.push(door);
    const plaque = new T.Mesh(
      new T.PlaneGeometry(3.2, 0.94),
      sign(event.title, event.category, accent),
    );
    plaque.position.set(x, 3.2, 0.2);
    plaque.userData.room = i;
    scene.add(plaque);
    pickables.push(plaque);
    const screen = new T.Mesh(new T.PlaneGeometry(4.4, 2), eventBoard(event));
    screen.position.set(x, 1.9, -6.925);
    scene.add(screen);
    box(4.65, 0.06, 0.1, x, 3.0, -7.07, metal);
    for (const z of [-1.8, -4.8]) {
      box(2.5, 0.07, 0.35, x, 2.95, z, light);
      for (const dx of [-0.9, 0.9])
        box(0.018, 0.2, 0.018, x + dx, 3.08, z, metal);
    }
    if (event.id === "boardroom-clash") {
      table(x, -3.8, 1.85, 4.5);
      for (let row = 0; row < 4; row++) {
        chair(x - 1.3, -2.3 - row * 0.95, Math.PI / 2);
        chair(x + 1.3, -2.3 - row * 0.95, -Math.PI / 2);
      }
      chair(x, -1.12, 0);
      chair(x, -6.45, Math.PI);
      for (const z of [-2.6, -4.6]) {
        box(0.48, 0.025, 0.32, x, 0.86, z, trim);
        add(
          new T.CylinderGeometry(0.075, 0.06, 0.16, 16),
          material("cup", "#f3e8d4"),
          x + 0.35,
          0.94,
          z,
        );
      }
    } else if (event.id === "hr-horizon") {
      for (let c = 0; c < 9; c++) {
        const angle = (c * Math.PI * 2) / 9;
        chair(x + Math.sin(angle) * 1.8, -3.8 + Math.cos(angle) * 1.8, angle);
      }
      table(x, -3.8, 0.9, 0.9);
    } else if (event.id === "startup-sprint") {
      box(4, 0.18, 1.4, x, 0.09, -6.1, color);
      box(0.65, 1.0, 0.45, x + 1, 0.65, -5.8, wood);
      for (let row = 0; row < 3; row++)
        for (const dx of [-1.3, 0, 1.3]) chair(x + dx, -1.7 - row * 1.1);
    } else {
      for (let row = 0; row < 3; row++)
        for (const side of [-1, 1]) {
          const tx = x + side * 1.42,
            tz = -1.7 - row * 1.42;
          table(tx, tz);
          chair(tx, tz + 0.58);
          if (event.id === "finance-fracas") {
            box(0.8, 0.48, 0.055, tx, 1.16, tz - 0.1, metal);
            box(0.06, 0.23, 0.07, tx, 0.91, tz - 0.1, metal);
            box(0.65, 0.02, 0.18, tx, 0.85, tz + 0.15, trim);
          } else {
            box(0.46, 0.02, 0.32, tx, 0.85, tz, trim);
            box(0.025, 0.025, 0.3, tx + 0.3, 0.86, tz, color);
          }
        }
    }
    plant(x - 2.65, -6.6);
    plant(x + 2.65, 0.8);
    // Poster board and shelf give the rooms different work surfaces.
    box(0.08, 1.3, 2.5, x - 3.0, 1.75, -4.3, color);
    for (let r = 0; r < 3; r++) {
      box(0.4, 0.06, 2, x + 2.82, 0.55 + r * 0.52, -5.6, wood);
      for (let b = 0; b < 5; b++)
        box(
          0.23,
          0.22 + (b % 2) * 0.08,
          0.055,
          x + 2.82,
          0.71 + r * 0.52,
          -6.3 + b * 0.13,
          b % 2 ? color : trim,
        );
    }
  });
  for (const [key, list] of Object.entries(geometries)) {
    const g = mergeGeometries(list, false);
    list.forEach((x) => x.dispose());
    if (!g) continue;
    const m = new T.Mesh(g, materials[key]);
    m.castShadow = materials[key] !== ceiling;
    m.receiveShadow = true;
    scene.add(m);
  }
  scene.add(new T.HemisphereLight("#e4e0ee", "#695645", 1.1));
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
  const fill = new T.DirectionalLight("#b6c8dc", 0.65);
  fill.position.set(-7, 5, -3);
  scene.add(fill);
  return {
    scene,
    doors,
    pickables,
    locations,
    ready: surfaces.ready(),
    dispose() {
      scene.traverse((o) => {
        if (o instanceof T.Mesh) {
          o.geometry.dispose();
          (Array.isArray(o.material) ? o.material : [o.material]).forEach((m) =>
            m.dispose(),
          );
        }
      });
      textures.forEach((t) => t.dispose());
      surfaces.dispose();
    },
  };
}
