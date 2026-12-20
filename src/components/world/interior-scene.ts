import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { createSurfaces, projectUV } from "./materials";
import { type FestivalEvent } from "@/lib/festival";
import { venueDesign } from "@/lib/venue-design";

export function createInterior(
  events: FestivalEvent[],
  invalidate: () => void,
  chapter = 1,
) {
  const design = venueDesign(chapter);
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
  const wall = surfaces.surface("plaster", design.wall, 3, 0.3),
    floor = surfaces.surface(
      chapter === 1 ? "floor" : "concrete",
      design.floor,
      3,
      0.35,
    ),
    wood = surfaces.surface("wood", design.timber, 1.4, 0.35),
    trim = surfaces.surface("plaster", design.trim, 2, 0.18),
    metal = material("metal", "#333d43", { metalness: 0.55, roughness: 0.35 }),
    seat = surfaces.surface("plaster", design.seat, 0.5, 0.25),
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
  const hallHeight = chapter === 2 ? 4.6 : chapter === 3 ? 4.4 : 4.1;
  // Close the ends of the room frontage against the wider entrance hall.
  for (const side of [-1, 1])
    box(
      1.6,
      hallHeight,
      0.22,
      side * (events.length * 3.2 + 0.7),
      hallHeight / 2,
      -0.1,
      wall,
    );
  if (chapter === 3) {
    const end = new T.Shape();
    end.moveTo(-(width + 2) / 2, hallHeight);
    end.lineTo(0, hallHeight + 1.6);
    end.lineTo((width + 2) / 2, hallHeight);
    end.closePath();
    add(new T.ShapeGeometry(end), wall, 0, 0, -0.09);
  }
  box(width + 2, 0.18, 22, 0, -0.12, 11, chapter === 3 ? floor : stone);
  if (chapter === 3) {
    const half = (width + 2) / 2;
    for (const side of [-1, 1]) {
      const roof = new T.BoxGeometry(Math.hypot(half, 1.6), 0.16, 22);
      roof.rotateZ(-side * Math.atan2(1.6, half));
      add(roof, wood, (side * half) / 2, hallHeight + 0.8, 11);
    }
    for (const z of [2, 6, 10, 14, 18]) {
      for (const side of [-1, 1])
        beam(side * half, hallHeight, 0, hallHeight + 1.6, z, 0.25);
      box(0.18, 1.6, 0.2, 0, hallHeight + 0.8, z, wood);
    }
  } else box(width + 2, 0.15, 22, 0, hallHeight, 11, ceiling);
  for (const side of [-1, 1]) {
    box(0.16, hallHeight, 22, side * (width / 2 + 1), hallHeight / 2, 11, wall);
    box(
      0.18,
      chapter === 1 ? 0.9 : 0.2,
      22,
      side * (width / 2 + 0.9),
      chapter === 1 ? 0.45 : 0.12,
      11,
      chapter === 1 ? seat : wood,
    );
    box(
      0.12,
      0.2,
      20,
      side * (width / 2 + 0.89),
      2.5,
      11,
      material("hall-accent", design.accent),
    );
  }
  for (const z of [3, 7, 11, 15])
    box(width * 0.5, 0.05, 0.22, 0, hallHeight - 0.18, z, light);
  box(width, hallHeight - 3.3, 0.2, 0, (hallHeight + 3.3) / 2, -0.1, wall);
  for (let x = -width / 2; x < width / 2; x += chapter === 2 ? 1.6 : 0.8)
    box(0.018, 0.008, 22, x, -0.022, 11, trim);
  for (let z = 0.2; z < 22; z += chapter === 2 ? 1.6 : 0.8)
    box(width, 0.008, 0.018, 0, -0.021, z, trim);
  for (const z of [2, 6, 10, 14, 18]) {
    box(
      width + 1.5,
      chapter === 2 ? 0.4 : 0.22,
      0.32,
      0,
      hallHeight - 0.16,
      z,
      wood,
    );
    for (const side of [-1, 1]) {
      const x = side * (width / 2 + 0.7);
      box(
        chapter === 2 ? 0.6 : 0.36,
        hallHeight - 0.2,
        0.36,
        x,
        (hallHeight - 0.2) / 2,
        z,
        chapter === 3 ? wood : trim,
        chapter === 2 ? side * 0.35 : 0,
      );
      box(0.5, 0.12, 0.5, x, 0.06, z, stone);
      if (chapter === 1) box(0.52, 0.15, 0.52, x, hallHeight - 0.28, z, trim);
      if (z === 6 || z === 10) {
        rounded(
          0.7,
          0.13,
          2.2,
          x - side * 0.6,
          0.47,
          z,
          chapter === 2 ? seat : wood,
        );
        box(0.12, 0.4, 1.8, x - side * 0.6, 0.2, z, metal);
      }
    }
  }
  if (chapter === 1)
    for (let x = -width / 2; x < width / 2; x += 1.6)
      box(0.09, 0.12, 20, x, hallHeight - 0.1, 10, wood);
  if (chapter === 2)
    for (let z = 1; z < 20; z += 0.65)
      box(
        width * 0.75,
        0.25 + 0.15 * Math.sin(z),
        0.08,
        0,
        hallHeight - 0.25,
        z,
        wood,
      );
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

  // Roof profiles and furniture change by venue while preserving the clear tour aisle.
  function beam(
    ax: number,
    ay: number,
    bx: number,
    by: number,
    z: number,
    depth = 0.16,
  ) {
    const g = new T.BoxGeometry(Math.hypot(bx - ax, by - ay), 0.14, depth);
    g.rotateZ(Math.atan2(by - ay, bx - ax));
    add(g, wood, (ax + bx) / 2, (ay + by) / 2, z);
  }
  function sofa(x: number, z: number) {
    rounded(1.65, 0.32, 0.72, x, 0.37, z, seat);
    rounded(1.65, 0.62, 0.16, x, 0.65, z + 0.32, seat);
    for (const side of [-1, 1])
      rounded(0.16, 0.46, 0.72, x + side * 0.77, 0.55, z, seat);
  }
  events.forEach((event, i) => {
    const x = locations[i],
      accent = [design.accent, design.seat, design.trim][i % 3],
      color = material(`accent${i}`, accent),
      eave = chapter === 1 ? 3.4 : chapter === 2 ? 3.9 : 3.35;
    box(6.2, 0.15, 7.3, x, -0.1, -3.65, floor);
    box(6.2, eave, 0.15, x, eave / 2, -7.25, wall);
    box(4.6, 2.12, 0.12, x, 1.9, -7.0, metal);
    for (const side of [-1, 1]) {
      box(0.16, eave, 7.3, x + side * 3.1, eave / 2, -3.65, wall);
      box(0.04, 0.12, 7.3, x + side * 3.0, 0.08, -3.65, wood);
    }
    if (chapter === 1) {
      // SMS: low coffered ceilings, square veranda piers and teal paneling.
      box(6.2, 0.15, 7.4, x, eave + 0.07, -3.6, ceiling);
      for (const side of [-1, 1]) {
        box(0.08, 0.92, 7.1, x + side * 2.98, 0.48, -3.65, seat);
        box(0.12, 0.06, 7.1, x + side * 2.9, 0.97, -3.65, trim);
        for (const z of [-1, -3.7, -6.5]) {
          box(0.24, eave, 0.28, x + side * 2.88, eave / 2, z, trim);
          box(0.34, 0.15, 0.4, x + side * 2.85, eave - 0.1, z, stone);
        }
        box(0.14, 0.15, 7.1, x + side * 1.9, eave - 0.1, -3.65, wood);
      }
      for (const z of [-1, -3.7, -6.5])
        box(6.1, 0.18, 0.2, x, eave - 0.1, z, wood);
      for (const side of [-1, 1]) {
        box(0.48, 3.1, 0.2, x + side * 2.72, 1.55, -7.05, seat);
        for (const y of [0.3, 2.8])
          box(0.55, 0.06, 0.24, x + side * 2.72, y, -7.0, trim);
      }
    } else if (chapter === 2) {
      // Seminar Complex: polygonal roof silhouette becomes a faceted acoustic canopy.
      box(3.7, 0.14, 7.4, x, 4.38, -3.6, ceiling);
      const end = new T.Shape();
      end.moveTo(-3.1, 3.86);
      end.lineTo(-1.85, 4.4);
      end.lineTo(1.85, 4.4);
      end.lineTo(3.1, 3.86);
      end.closePath();
      for (const z of [-7.16, 0.02])
        add(new T.ShapeGeometry(end), wall, x, 0, z);
      for (const side of [-1, 1]) {
        const g = new T.BoxGeometry(1.38, 0.14, 7.4);
        g.rotateZ(-side * 0.38);
        add(g, ceiling, x + side * 2.47, 4.13, -3.6);
        for (const z of [-0.8, -2.6, -4.4, -6.3]) {
          box(0.15, 3.9, 0.26, x + side * 2.94, 1.95, z, trim);
          beam(x + side * 3.04, 3.87, x + side * 1.82, 4.37, z);
        }
        box(
          0.25,
          3.3,
          1.15,
          x + side * 2.85,
          1.65,
          -6.7,
          color,
          (side * Math.PI) / 5,
        );
        for (let y = 0.3; y < 3.8; y += 0.24)
          box(0.06, 0.035, 6.8, x + side * 2.96, y, -3.6, wood);
      }
      for (const z of [-0.8, -2.6, -4.4, -6.3]) {
        box(3.7, 0.14, 0.16, x, 4.32, z, wood);
        box(3.4, 0.025, 0.06, x, 4.23, z, light);
      }
      for (const side of [-1, 1])
        box(0.05, 0.012, 7, x + side * 0.75, -0.015, -3.6, color);
    } else {
      // Amenity Centre: terracotta gable outside, exposed timber trusses inside.
      for (const side of [-1, 1]) {
        const g = new T.BoxGeometry(3.5, 0.16, 7.4);
        g.rotateZ(-side * 0.48);
        add(g, wood, x + side * 1.55, 4.12, -3.6);
      }
      const gable = new T.Shape();
      gable.moveTo(-3.1, 3.35);
      gable.lineTo(0, 4.95);
      gable.lineTo(3.1, 3.35);
      gable.closePath();
      add(new T.ShapeGeometry(gable), wall, x, 0, -7.16);
      for (const z of [-0.6, -2.7, -4.8, -6.8]) {
        beam(x - 3, 3.36, x, 4.92, z, 0.23);
        beam(x, 4.92, x + 3, 3.36, z, 0.23);
        box(6.1, 0.17, 0.22, x, 3.43, z, wood);
        box(0.14, 1.45, 0.16, x, 4.19, z, wood);
        for (const side of [-1, 1])
          box(0.18, 3.4, 0.22, x + side * 2.93, 1.7, z, wood);
      }
      for (let z = -0.5; z > -7.2; z -= 0.62)
        box(6.1, 0.008, 0.015, x, -0.02, z, trim);
      for (let dx = -3; dx <= 3; dx += 0.62)
        box(0.015, 0.008, 7.1, x + dx, -0.02, -3.6, trim);
      for (const side of [-1, 1])
        box(0.12, 0.7, 7.1, x + side * 2.96, 0.38, -3.6, seat);
    }
    // Each venue repeats its exterior window rhythm in the interior bays.
    for (const side of [-1, 1]) {
      for (const wz of chapter === 3 ? [-1.7, -3.7, -5.7] : [-2.25, -5.15]) {
        const h = chapter === 2 ? 2.0 : chapter === 3 ? 1.65 : 1.55;
        box(
          0.09,
          h + 0.18,
          1.65,
          x + side * 2.96,
          2.04,
          wz,
          chapter === 2 ? trim : wood,
        );
        box(
          0.1,
          h,
          1.45,
          x + side * 2.88,
          2.04,
          wz,
          material("window-daylight", design.fill, {
            emissive: design.fill,
            emissiveIntensity: 0.25,
            roughness: 0.2,
            metalness: 0.25,
          }),
        );
        box(0.18, 0.06, 1.75, x + side * 2.81, 2.04 - h / 2, wz, stone);
        box(0.12, h, 0.05, x + side * 2.79, 2.04, wz, wood);
        if (chapter === 3)
          for (let y = 1.35; y < 2.9; y += 0.23)
            box(0.17, 0.045, 1.5, x + side * 2.77, y, wz, wood);
      }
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
    box(6.2, Math.max(0.12, eave - 3.1), 0.15, x, (eave + 3.1) / 2, 0, wall);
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
      box(chapter === 2 ? 2.2 : 1.65, 0.07, 0.35, x, eave - 0.28, z, light);
      for (const dx of [-0.9, 0.9])
        box(0.018, 0.2, 0.018, x + dx, eave - 0.15, z, metal);
    }
    if (event.id === "the-chief") {
      // An interview suite, distinct from the adjacent boardroom.
      table(x, -5.1, 3.5, 1.0);
      for (const dx of [-1.1, 0, 1.1]) chair(x + dx, -5.9, Math.PI);
      chair(x, -3.5);
      sofa(x - 1.7, -1.5);
      box(1.25, 0.025, 0.5, x, 0.86, -5.1, trim);
    } else if (event.id === "marketing-mayhem") {
      for (const side of [-1, 1]) {
        table(x + side * 1.65, -3.45, 1.05, 3.1);
        for (const z of [-2.5, -3.8, -4.8])
          chair(x + side * 2.4, z, (side * Math.PI) / 2);
        for (let n = 0; n < 4; n++)
          box(
            0.4,
            0.025,
            0.32,
            x + side * 1.65,
            0.86,
            -2.3 - n * 0.7,
            n % 2 ? color : trim,
          );
      }
      table(x, -5.5, 4.2, 0.8);
    } else if (event.id === "ops-odyssey") {
      for (const side of [-1, 1]) {
        table(x + side * 1.7, -3.6, 1.15, 3.8);
        for (const z of [-2.3, -4.7]) {
          chair(x + side * 2.5, z, (side * Math.PI) / 2);
          for (let n = 0; n < 3; n++)
            box(
              0.25,
              0.16 + n * 0.06,
              0.28,
              x + side * 1.7,
              0.94 + n * 0.03,
              z + n * 0.38,
              n % 2 ? color : trim,
            );
        }
      }
      for (let row = 0; row < 3; row++)
        box(0.34, 0.055, 3, x - 2.8, 0.55 + row * 0.6, -3.6, wood);
    } else if (event.id === "boardroom-clash") {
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
      add(new T.CylinderGeometry(0.7, 0.7, 0.08, 32), wood, x, 0.5, -3.8);
      add(new T.CylinderGeometry(0.2, 0.3, 0.45, 16), metal, x, 0.24, -3.8);
    } else if (event.id === "startup-sprint") {
      box(4, 0.18, 1.4, x, 0.09, -6.1, color);
      box(0.65, 1.0, 0.45, x + 1, 0.65, -5.8, wood);
      for (const side of [-1, 1]) {
        sofa(x + side * 1.65, -2.2);
        sofa(x + side * 1.65, -4.2);
        add(
          new T.CylinderGeometry(0.4, 0.4, 0.06, 24),
          wood,
          x + side * 1.65,
          0.5,
          -3.3,
        );
        add(
          new T.CylinderGeometry(0.1, 0.2, 0.46, 12),
          metal,
          x + side * 1.65,
          0.24,
          -3.3,
        );
      }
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
