"use client";
import { useEffect, useRef, useState } from "react";
import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { type MotionValue } from "framer-motion";
import { EventBoard } from "./EventBoard";
import { EVENTS } from "@/lib/festival";
import { CHAPTERS } from "@/lib/story";
import { TOUR_STOPS, tourFrame, type TourStop } from "@/lib/scroll-tour";
import campus from "@/data/campus.json";
import { createCampus } from "./campus-asset";
import { createInterior } from "./interior-asset";
import { lightEnvironment } from "./materials";
export type WorldProps = {
  progress: MotionValue<number>;
  visible: boolean;
  active: number;
  room: number | null;
  free: boolean;
  reduced: boolean;
  zoom: number;
  onNavigate: (chapter: number) => void;
  onReady: (fallback?: boolean) => void;
};
const labels = ["SMS", "Seminar complex", "Amenity centre", "Auditorium"];
const poses = [
  { target: [0, 0, 0], offset: [28, 28, 35] },
  { target: [3.9, 0.4, 3], offset: [4.5, 4.5, 8] },
  { target: [-14, 0.4, -1.3], offset: [5, 3.8, 7] },
  { target: [11.75, 0.6, 5.6], offset: [5.5, 4, 7] },
  { target: [4.9, 0.2, 10.3], offset: [6, 5, 7] },
  { target: [0, 0, 1], offset: [-22, 26, 36] },
];
const entrances = [
  [0, 0],
  [3.8, 2.75],
  [-14, 0.45],
  [11.75, 7.75],
];
function Fallback({ onNavigate }: Pick<WorldProps, "onNavigate">) {
  return (
    <div className="campus-model-fallback">
      <svg viewBox="-30 -25 60 50" aria-label="Campus plan" role="img">
        <rect x="-30" y="-25" width="60" height="50" fill="#334b48" />
        {campus.roads.map((r, i) => (
          <polyline
            key={i}
            points={r.points.map((p) => p.join(",")).join(" ")}
            fill="none"
            stroke="#b9a899"
            strokeWidth=".4"
          />
        ))}
        {campus.buildings.map((b) => (
          <polygon
            key={b.id}
            points={b.points.map((p) => p.join(",")).join(" ")}
            fill="#d5b8a7"
            stroke="#946b79"
            strokeWidth=".07"
          />
        ))}
      </svg>
      <nav aria-label="Map locations">
        {labels.map((l, i) => (
          <button key={l} onClick={() => onNavigate(i + 1)}>
            {l}
          </button>
        ))}
      </nav>
      <span>3D unavailable on this device</span>
    </div>
  );
}
export default function CampusWorld(props: WorldProps) {
  const host = useRef<HTMLDivElement>(null),
    pins = useRef<(HTMLButtonElement | null)[]>([]),
    pinLayer = useRef<HTMLDivElement>(null),
    veil = useRef<HTMLDivElement>(null),
    board = useRef<HTMLDivElement>(null),
    settings = useRef(props),
    dirty = useRef(true);
  const [fallback, setFallback] = useState(false),
    [busy, setBusy] = useState(false);
  useEffect(() => {
    settings.current = props;
    dirty.current = true;
  }, [props]);
  const { onReady, onNavigate, progress } = props;
  const boardEvent =
    props.room === null
      ? null
      : EVENTS.find(
          (event) => event.id === CHAPTERS[props.active].events[props.room!],
        );
  useEffect(() => {
    const element = host.current;
    if (!element) return;
    let renderer: T.WebGLRenderer;
    try {
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
      });
    } catch {
      queueMicrotask(() => {
        setFallback(true);
        onReady(true);
      });
      return;
    }
    renderer.setPixelRatio(Math.min(devicePixelRatio, 1.6));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.autoUpdate = false;
    renderer.shadowMap.type = T.PCFShadowMap;
    renderer.toneMapping = T.ACESFilmicToneMapping;
    renderer.domElement.setAttribute(
      "aria-label",
      "Scrollable 3D CUSAT campus and event rooms",
    );
    renderer.domElement.tabIndex = 0;
    renderer.domElement.style.touchAction = "pan-y";
    element.appendChild(renderer.domElement);
    const mobile = element.clientWidth < 760 || element.clientHeight <= 500,
      scene = new T.Scene(),
      camera = new T.PerspectiveCamera(40, 1, 0.05, 250);
    scene.background = new T.Color("#b89ac8");
    scene.fog = new T.Fog("#b89ac8", 58, 145);
    scene.add(new T.HemisphereLight("#d8b9f5", "#457b79", 1.5));
    const sun = new T.DirectionalLight("#ffc49e", 2.4);
    sun.position.set(-28, 35, 18);
    sun.castShadow = true;
    sun.shadow.mapSize.set(mobile ? 1024 : 2048, mobile ? 1024 : 2048);
    Object.assign(sun.shadow.camera, {
      left: -40,
      right: 40,
      top: 40,
      bottom: -40,
      near: 1,
      far: 110,
    });
    sun.shadow.bias = -0.0004;
    sun.shadow.normalBias = 0.035;
    scene.add(sun);
    const rim = new T.DirectionalLight("#ef92d1", 0.65);
    rim.position.set(20, 10, -30);
    scene.add(rim);
    scene.userData.shadowDirty = true;
    const invalidate = () => {
      dirty.current = true;
    };
    const model = createCampus(scene, mobile, invalidate),
      environment = lightEnvironment(scene, renderer, invalidate);
    const controls = new OrbitControls(camera, renderer.domElement);
    renderer.domElement.style.touchAction = "pan-y";
    controls.enabled = false;
    controls.enableZoom = false;
    controls.enablePan = false;
    controls.enableDamping = true;
    controls.dampingFactor = 0.1;
    controls.minDistance = 2;
    controls.maxDistance = 88;
    controls.minPolarAngle = 0.22;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.addEventListener("change", invalidate);
    type Interior = ReturnType<typeof createInterior> & { loaded: boolean };
    const interiors = new Map<number, Interior>();
    let disposed = false,
      assetsReady = false,
      frame = 0,
      last = 0,
      hover = -1,
      width = 1,
      height = 1,
      loading = false,
      oldScene: T.Scene | null = null,
      previousZoom = 1,
      previousProgress = -1;
    const isPortrait = () => width < 760 && height > width;
    const isLandscapeMobile = () => height <= 500 && width > height;
    const pinWidths = [0, 0, 0, 0],
      timers = new Set<ReturnType<typeof setTimeout>>();
    function ensureInterior(chapter: number) {
      const cached = interiors.get(chapter);
      if (cached) return cached;
      const interior = Object.assign(createInterior(chapter, invalidate), {
        loaded: false,
      });
      interiors.set(chapter, interior);
      interior.scene.userData.shadowDirty = true;
      Promise.all([interior.ready, environment.ready])
        .then(async () => {
          if (disposed) return;
          interior.scene.environment = scene.environment;
          interior.scene.environmentIntensity = scene.environmentIntensity;
          await renderer.compileAsync(interior.scene, camera);
          if (!disposed) {
            interior.loaded = true;
            invalidate();
          }
        })
        .catch(() => {
          if (!disposed) {
            interior.loaded = true;
            setBusy(false);
            cancelAnimationFrame(frame);
            setFallback(true);
            onReady(true);
          }
        });
      return interior;
    }
    function prepareNearby(index: number) {
      const next = TOUR_STOPS.slice(index, index + 3).find(
        (stop) => stop.interior && !interiors.has(stop.chapter),
      );
      if (!next) return;
      const timer = setTimeout(() => {
        timers.delete(timer);
        if (!disposed) ensureInterior(next.chapter);
      }, 150);
      timers.add(timer);
    }
    const projected = new T.Vector3(),
      aPos = new T.Vector3(),
      bPos = new T.Vector3(),
      aTarget = new T.Vector3(),
      bTarget = new T.Vector3(),
      wayA = new T.Vector3(),
      wayB = new T.Vector3(),
      offset = new T.Vector3();
    function outsidePose(
      stop: TourStop,
      pos: T.Vector3,
      target: T.Vector3,
      door = false,
    ) {
      if (door) {
        const point = entrances[stop.chapter];
        pos.set(point[0], 0.3, point[1] + 0.55);
        target.set(point[0], 0.28, point[1] - 0.5);
        return;
      }
      const pose = poses[stop.chapter];
      target.fromArray(pose.target);
      const scale = isPortrait() ? 1.45 : isLandscapeMobile() ? 1.15 : 1;
      offset
        .fromArray(pose.offset)
        .multiplyScalar(settings.current.zoom * scale);
      pos.copy(target).add(offset);
    }
    function insidePose(
      stop: TourStop,
      interior: Interior,
      pos: T.Vector3,
      target: T.Vector3,
      entry = false,
    ) {
      if (stop.room === null) {
        const portrait = isPortrait();
        const x = 0;
        pos.set(
          x,
          2.1,
          entry
            ? 17
            : portrait
              ? interior.locations.length === 3
                ? 16.5
                : 14
              : interior.locations.length === 3
                ? 14
                : 10,
        );
        target.set(x, 1.8, -1.6);
      } else {
        const x = interior.locations[stop.room];
        pos.set(x, isPortrait() ? 1.75 : 1.8, isPortrait() ? -0.35 : -1.1);
        target.set(x, 1.35, -4.9);
      }
    }
    function view(interior: boolean, fov: number) {
      const portrait = isPortrait();
      const landscapeMobile = isLandscapeMobile();
      const x = interior || portrait || landscapeMobile ? 0 : -width * 0.11,
        y = interior ? 0 : height * (portrait ? 0.03 : 0.02);
      if (
        camera.fov !== fov ||
        camera.view?.offsetX !== x ||
        camera.view?.offsetY !== y
      ) {
        camera.fov = fov;
        camera.setViewOffset(width, height, x, y, width, height);
        camera.updateProjectionMatrix();
      }
    }
    const resize = () => {
      width = element.clientWidth;
      height = element.clientHeight;
      renderer.setPixelRatio(
        Math.min(devicePixelRatio, isPortrait() || isLandscapeMobile() ? 1.5 : 1.6),
      );
      renderer.setSize(width, height);
      camera.aspect = width / height;
      camera.updateProjectionMatrix();
      pins.current.forEach((pin, i) => {
        pinWidths[i] = pin?.offsetWidth || pinWidths[i] || 120;
      });
      invalidate();
    };
    const observer = new ResizeObserver(resize);
    observer.observe(element);
    resize();
    const unsubscribe = progress.on("change", invalidate);
    let lastPick = 0;
    const ray = new T.Raycaster(),
      pointer = new T.Vector2(),
      down = { x: 0, y: 0 };
    const pick = (event: PointerEvent) => {
      if (tourFrame(progress.get()).from.interior) return -1;
      const rect = element.getBoundingClientRect();
      pointer.set(
        ((event.clientX - rect.left) / width) * 2 - 1,
        (-(event.clientY - rect.top) / height) * 2 + 1,
      );
      ray.setFromCamera(pointer, camera);
      return (
        ray.intersectObjects(model.pickables, false)[0]?.object.userData
          .chapter ?? -1
      );
    };
    const pointerDown = (event: PointerEvent) => {
      down.x = event.clientX;
      down.y = event.clientY;
    };
    const pointerMove = (event: PointerEvent) => {
      if (
        event.pointerType !== "mouse" ||
        performance.now() - lastPick < 80 ||
        event.buttons
      )
        return;
      lastPick = performance.now();
      const next = pick(event);
      if (next !== hover) {
        hover = next;
        renderer.domElement.style.cursor =
          hover > 0 ? "pointer" : settings.current.free ? "grab" : "default";
        invalidate();
      }
    };
    const pointerUp = (event: PointerEvent) => {
      if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 7)
        return;
      const chapter = pick(event);
      if (chapter > 0) onNavigate(chapter);
    };
    const lost = (event: Event) => {
      event.preventDefault();
      cancelAnimationFrame(frame);
      setFallback(true);
      onReady(true);
    };
    renderer.domElement.addEventListener("pointerdown", pointerDown);
    renderer.domElement.addEventListener("pointermove", pointerMove);
    renderer.domElement.addEventListener("pointerup", pointerUp);
    renderer.domElement.addEventListener("webglcontextlost", lost);
    const projection = new T.Matrix4(),
      origin = new T.Vector4(),
      horizontal = new T.Vector4(),
      vertical = new T.Vector4();
    function projectBoard(x: number, show: boolean) {
      const element = board.current;
      if (!element) return;
      if (!show) {
        element.hidden = true;
        return;
      }
      camera.updateMatrixWorld();
      projection.multiplyMatrices(
        camera.projectionMatrix,
        camera.matrixWorldInverse,
      );
      origin.set(x - 2.2, 2.9, -6.9, 1).applyMatrix4(projection);
      horizontal.set(4.4 / 1000, 0, 0, 0).applyMatrix4(projection);
      vertical.set(0, -2 / 454.54545, 0, 0).applyMatrix4(projection);
      if (origin.w <= 0) {
        element.hidden = true;
        return;
      }
      const topY = ((-origin.y + origin.w) * height) / (2 * origin.w);
      if (topY < 0) {
        element.hidden = true;
        return;
      }
      const column = (p: T.Vector4) => [
        ((p.x + p.w) * width) / 2,
        ((-p.y + p.w) * height) / 2,
        0,
        p.w,
      ];
      element.style.transform = `matrix3d(${[...column(horizontal), ...column(vertical), 0, 0, 1, 0, ...column(origin)].join(",")})`;
      element.hidden = false;
    }
    let lastStop = -1;
    const draw = (now: number) => {
      if (disposed) return;
      frame = requestAnimationFrame(draw);
      const cfg = settings.current;
      if (!assetsReady || !cfg.visible || document.hidden) return;
      const route = tourFrame(progress.get()),
        stop = TOUR_STOPS[route.index];
      if (route.index !== lastStop) {
        lastStop = route.index;
        prepareNearby(lastStop);
      }
      const interior = stop.interior ? ensureInterior(stop.chapter) : null;
      if (interior && !interior.loaded) {
        if (!loading) {
          loading = true;
          setBusy(true);
        }
        return;
      }
      if (loading) {
        loading = false;
        setBusy(false);
      }
      const activeScene = interior?.scene ?? scene;
      const changedScene = activeScene !== oldScene,
        scrolled = progress.get() !== previousProgress;
      controls.enabled = cfg.free;
      controls.maxDistance = interior ? (stop.room === null ? 20 : 4) : 88;
      controls.minPolarAngle = interior ? 1.15 : 0.22;
      controls.maxPolarAngle = interior ? 1.52 : Math.PI * 0.48;
      const orbitChanged = cfg.free && controls.update();
      const ambient = !interior && !cfg.reduced;
      if (
        !dirty.current &&
        !changedScene &&
        !scrolled &&
        !orbitChanged &&
        (!ambient || now - last < 100)
      )
        return;
      // Camera frames follow display refresh; ambient traffic needs only ten updates per second.
      if (now - last < 14 && !changedScene) return;
      last = now;
      previousProgress = progress.get();
      const sameScene =
        route.from.interior === route.to.interior &&
        (!route.from.interior || route.from.chapter === route.to.chapter);
      let t = cfg.reduced ? (route.blend < 0.5 ? 0 : 1) : route.blend;
      if (!cfg.free) {
        if (interior) {
          const from = route.from.interior ? route.from : stop,
            to = route.to.interior ? route.to : stop;
          insidePose(
            from,
            interior,
            aPos,
            aTarget,
            !sameScene && !route.from.interior,
          );
          insidePose(
            to,
            interior,
            bPos,
            bTarget,
            !sameScene && !route.to.interior,
          );
          if (!sameScene) t = route.from.interior ? t * 2 : (t - 0.5) * 2;
          if (
            sameScene &&
            from.room !== to.room &&
            (from.room !== null || to.room !== null)
          ) {
            wayA.set(
              from.room === null ? aPos.x : interior.locations[from.room],
              2,
              2.3,
            );
            wayB.set(
              to.room === null ? bPos.x : interior.locations[to.room],
              2,
              2.3,
            );
            if (t < 0.3)
              camera.position.lerpVectors(
                aPos,
                wayA,
                T.MathUtils.smootherstep(t / 0.3, 0, 1),
              );
            else if (t < 0.7)
              camera.position.lerpVectors(
                wayA,
                wayB,
                T.MathUtils.smootherstep((t - 0.3) / 0.4, 0, 1),
              );
            else
              camera.position.lerpVectors(
                wayB,
                bPos,
                T.MathUtils.smootherstep((t - 0.7) / 0.3, 0, 1),
              );
          } else camera.position.lerpVectors(aPos, bPos, t);
          controls.target.lerpVectors(aTarget, bTarget, t);
          interior.doors.forEach((door, i) => {
            const open =
              i === from.room
                ? 1 - T.MathUtils.smootherstep(t, 0.3, 0.65)
                : i === to.room
                  ? T.MathUtils.smootherstep(t, 0.15, 0.6)
                  : 0;
            door.rotation.y = -Math.PI * 0.52 * open;
          });
          view(
            true,
            isPortrait()
              ? T.MathUtils.lerp(
                  from.room === null ? 66 : 84,
                  to.room === null ? 66 : 84,
                  t,
                )
              : isLandscapeMobile()
                ? T.MathUtils.lerp(
                    from.room === null ? 62 : 64,
                    to.room === null ? 62 : 64,
                    t,
                  )
                : 57,
          );
        } else {
          outsidePose(
            route.from.interior ? route.to : route.from,
            aPos,
            aTarget,
            route.from.interior,
          );
          outsidePose(
            route.to.interior ? route.from : route.to,
            bPos,
            bTarget,
            route.to.interior,
          );
          if (!sameScene) t = route.from.interior ? (t - 0.5) * 2 : t * 2;
          camera.position.lerpVectors(aPos, bPos, t);
          controls.target.lerpVectors(aTarget, bTarget, t);
          view(false, 40);
        }
        camera.lookAt(controls.target);
      } else if (cfg.zoom !== previousZoom) {
        camera.position
          .sub(controls.target)
          .multiplyScalar(cfg.zoom / previousZoom)
          .add(controls.target);
      }
      const boardX =
        interior && stop.room !== null ? interior.locations[stop.room] : 0;
      projectBoard(
        boardX,
        !!interior &&
          stop.room !== null &&
          cfg.visible &&
          camera.position.z < -0.2 &&
          camera.position.z > -6.7 &&
          Math.abs(camera.position.x - boardX) < 2,
      );
      previousZoom = cfg.zoom;
      if (veil.current)
        veil.current.style.opacity = String(
          !sameScene && !cfg.reduced
            ? Math.max(0, 1 - Math.abs(route.blend - 0.5) * 9)
            : 0,
        );
      if (pinLayer.current) pinLayer.current.hidden = !!interior;
      if (!interior) {
        model.updateTrees(camera.position);
        const chapter = hover > 0 ? hover : cfg.active;
        model.selection.visible = chapter > 0 && chapter < 5;
        if (model.selection.visible) {
          const p = CHAPTERS[chapter].point;
          model.selection.position.set(p[0], 0.045, p[1]);
        }
        if (ambient) model.updateTraffic(now);
        // Read sizes only on resize; avoid layout reads interleaved with per-frame transforms.
        pins.current.forEach((button, i) => {
          if (!button) return;
          const p = CHAPTERS[i + 1].point;
          projected.set(p[0], i === 0 ? 1.4 : 1.8, p[1]).project(camera);
          const edge = pinWidths[i] / 2 + 10,
            x = T.MathUtils.clamp(
              ((projected.x + 1) * width) / 2,
              edge,
              width - edge,
            );
          button.style.transform = `translate(-50%,-100%) translate(${x}px,${((1 - projected.y) * height) / 2}px)`;
          button.style.visibility =
            projected.z < 1 &&
            Math.abs(projected.x) < 1.07 &&
            Math.abs(projected.y) < 1.1
              ? "visible"
              : "hidden";
        });
      }
      renderer.toneMappingExposure = interior ? 1.05 : 1.18;
      renderer.shadowMap.needsUpdate = !!activeScene.userData.shadowDirty;
      renderer.render(activeScene, camera);
      activeScene.userData.shadowDirty = false;
      oldScene = activeScene;
      dirty.current = false;
    };
    Promise.all([model.ready, environment.ready])
      .then(async () => {
        if (disposed) return;
        outsidePose(TOUR_STOPS[0], camera.position, controls.target);
        camera.lookAt(controls.target);
        await renderer.compileAsync(scene, camera);
        if (!disposed) {
          assetsReady = true;
          invalidate();
          onReady(false);
          prepareNearby(0);
        }
      })
      .catch(() => {
        if (!disposed) {
          setFallback(true);
          onReady(true);
        }
      });
    frame = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      timers.forEach(clearTimeout);
      observer.disconnect();
      unsubscribe();
      controls.dispose();
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      interiors.forEach((interior) => interior.dispose());
      environment.dispose();
      model.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
  }, [onReady, onNavigate, progress]);
  return (
    <div className="campus-map-shell">
      <div ref={host} className="campus-three-scene" />
      {fallback ? (
        <Fallback onNavigate={onNavigate} />
      ) : (
        <div ref={pinLayer} className="model-pins">
          {labels.map((label, i) => (
            <button
              key={label}
              ref={(el) => {
                pins.current[i] = el;
              }}
              className={`model-pin ${props.active === i + 1 ? "is-active" : ""}`}
              onClick={() => onNavigate(i + 1)}
              aria-label={`View ${CHAPTERS[i + 1].location}`}
            >
              <span className="model-pin-dot" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      )}
      <div ref={board} className="event-board-plane" hidden>
        {boardEvent && <EventBoard event={boardEvent} />}
      </div>
      <div ref={veil} className="tour-transition" aria-hidden="true" />
      {busy && (
        <div className="tour-scene-loading" role="status">
          Opening rooms…
        </div>
      )}
      <a className="model-map-credit" href="/credits">
        Map credits
      </a>
    </div>
  );
}
