"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useMotionValueEvent,
  useMotionValue,
  useSpring,
  useReducedMotion,
  useScroll,
  useTransform,
} from "framer-motion";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  Compass,
  Menu,
  Minus,
  Plus,
  RotateCcw,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { Arrival } from "./Arrival";
import { CHAPTERS } from "@/lib/story";
import {
  TOUR_STOPS,
  TOUR_STOP_SCROLL_VH,
  chapterStop,
  roomStop,
  tourFrame,
} from "@/lib/scroll-tour";
import { EVENTS, FESTIVAL } from "@/lib/festival";
import { EventBoard } from "./EventBoard";

const CampusWorld = dynamic(() => import("./CampusWorld"), {
  ssr: false,
  loading: () => (
    <div className="world-initializing">
      <Compass />
      <span>Opening the campus…</span>
    </div>
  ),
});
const ease = [0.22, 1, 0.36, 1] as const;

function Radio() {
  const [playing, setPlaying] = useState(false);
  const audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      void audio.current?.close();
    },
    [],
  );
  const toggle = async () => {
    if (playing) {
      await audio.current?.suspend();
      setPlaying(false);
      return;
    }
    if (!audio.current) {
      const context = new AudioContext();
      audio.current = context;
      const master = context.createGain();
      master.gain.value = 0.035;
      master.connect(context.destination);
      [110, 164.81, 220, 277.18].forEach((frequency, i) => {
        const oscillator = context.createOscillator();
        const gain = context.createGain();
        oscillator.type = "sine";
        oscillator.frequency.value = frequency;
        gain.gain.value = 0.13;
        oscillator.connect(gain);
        gain.connect(master);
        oscillator.start();
        const lfo = context.createOscillator();
        const depth = context.createGain();
        lfo.frequency.value = 0.09 + i * 0.025;
        depth.gain.value = 0.05;
        lfo.connect(depth);
        depth.connect(gain.gain);
        lfo.start();
      });
    }
    await audio.current.resume();
    setPlaying(true);
  };
  return (
    <button
      className={`radio-toggle ${playing ? "playing" : ""}`}
      onClick={() => void toggle()}
      aria-pressed={playing}
      aria-label={
        playing ? "Ambient on. Turn sound off" : "Ambient off. Turn sound on"
      }
    >
      {playing ? <Volume2 size={16} /> : <VolumeX size={16} />}
      <span>
        AMBIENT <b>{playing ? "ON" : "OFF"}</b>
      </span>
      <i />
      <i />
      <i />
    </button>
  );
}

export function StoryExperience() {
  const reduced = !!useReducedMotion();
  const hero = useRef<HTMLElement>(null);
  const world = useRef<HTMLElement>(null);
  const menuDialog = useRef<HTMLDialogElement>(null);
  const [boot, setBoot] = useState(true);
  const [replay, setReplay] = useState(0);
  const [active, setActive] = useState(0);
  const [free, setFree] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [ready, setReady] = useState(false);
  const [fallback, setFallback] = useState(false);
  const [inWorld, setInWorld] = useState(false);
  const [worldRequested, setWorldRequested] = useState(false);
  const [stopIndex, setStopIndex] = useState(0);
  const [stopScrollVh, setStopScrollVh] = useState(TOUR_STOP_SCROLL_VH);
  useEffect(() => {
    const query = window.matchMedia("(max-width: 760px), (max-height: 500px)");
    const update = () => setStopScrollVh(query.matches ? 150 : TOUR_STOP_SCROLL_VH);
    update();
    query.addEventListener("change", update);
    return () => query.removeEventListener("change", update);
  }, []);
  const { scrollYProgress: heroProgress } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const { scrollYProgress: worldProgress } = useScroll({
    target: world,
    offset: ["start start", "end end"],
  });
  const easedWorld = useSpring(worldProgress, {
    stiffness: 48,
    damping: 26,
    mass: 1,
    restDelta: 0.00002,
    restSpeed: 0.0002,
  });
  const tourProgress = reduced ? worldProgress : easedWorld;
  const easedHero = useSpring(heroProgress, { stiffness: 100, damping: 30 });
  const pointerX = useMotionValue(0);
  const pointerY = useMotionValue(0);
  const artX = useSpring(pointerX, { stiffness: 70, damping: 28 });
  const artY = useSpring(pointerY, { stiffness: 70, damping: 28 });
  const imageScale = useTransform(easedHero, [0, 0.9], [1, 1.1]);
  const titleY = useTransform(easedHero, [0, 0.7], [0, -70]);
  const titleOpacity = useTransform(easedHero, [0, 0.45], [1, 0]);
  const curtain = useTransform(easedHero, [0.5, 1], [0, 1]);
  const finishArrival = useCallback(() => {
    setBoot(false);
  }, []);
  const worldReady = useCallback((isFallback = false) => {
    setReady(true);
    setFallback(isFallback);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        setInWorld(entry.isIntersecting);
        if (entry.isIntersecting && !boot) setWorldRequested(true);
      },
      { threshold: 0.03 },
    );
    const stage = world.current?.querySelector(".world-stage");
    if (stage) observer.observe(stage);
    return () => observer.disconnect();
  }, [boot]);
  useMotionValueEvent(tourProgress, "change", (value) => {
    const next = tourFrame(value).index;
    setStopIndex(next);
    setActive(TOUR_STOPS[next].chapter);
    if (free) setFree(false);
  });
  const navigateStop = useCallback(
    (index: number) => {
      setFree(false);
      setZoom(1);
      if (!world.current) return;
      const top =
        world.current.offsetTop +
        (index / (TOUR_STOPS.length - 1)) *
          (world.current.offsetHeight - innerHeight);
      window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
    },
    [reduced],
  );
  const navigate = useCallback(
    (chapter: number) => navigateStop(chapterStop(chapter)),
    [navigateStop],
  );
  const showEventRoom = (id?: string) => {
    const event = EVENTS.find((event) => event.id === id) ?? EVENTS[0];
    const chapter = CHAPTERS.findIndex((chapter) =>
      chapter.events.includes(event.id),
    );
    navigateStop(roomStop(chapter, CHAPTERS[chapter].events.indexOf(event.id)));
  };
  const stop = TOUR_STOPS[stopIndex];
  const chapter = CHAPTERS[active];
  const roomEvent =
    stop.interior && stop.room !== null
      ? EVENTS.find((event) => event.id === chapter.events[stop.room!])
      : null;
  const chapterEvents = EVENTS.filter((event) =>
    chapter.events.includes(event.id),
  );
  const replayIntro = () => {
    menuDialog.current?.close();
    window.scrollTo({ top: 0, behavior: "instant" });
    setReplay((value) => value + 1);
    setBoot(true);
  };

  return (
    <MotionConfig reducedMotion="user">
      <a className="skip-link" href="#world">
        Skip to campus exploration
      </a>
      <AnimatePresence
        onExitComplete={() =>
          document
            .querySelector<HTMLButtonElement>(".enter-world")
            ?.focus({ preventScroll: true })
        }
      >
        {boot && <Arrival key={replay} onComplete={finishArrival} />}
      </AnimatePresence>
      <header
        inert={boot}
        className={`story-header ${inWorld ? "over-world" : ""}`}
      >
        <a
          className="story-brand"
          href="#home"
          title="Back to the introduction"
        >
          <span>talentime</span>
          <b>41</b>
        </a>
        <div className="story-header-actions">
          <button
            className="mission-header-button"
            onClick={() => showEventRoom()}
          >
            Events
            <ArrowUpRight size={14} />
          </button>
          <button
            className="menu-button"
            aria-label="Open menu"
            onClick={() => menuDialog.current?.showModal()}
          >
            <Menu size={22} />
          </button>
        </div>
      </header>
      <main id="main" inert={boot}>
        <section
          ref={hero}
          id="home"
          className="story-hero"
          onPointerMove={(event) => {
            if (event.pointerType === "mouse" && !reduced) {
              pointerX.set((event.clientX / innerWidth - 0.5) * -24);
              pointerY.set((event.clientY / innerHeight - 0.5) * -18);
            }
          }}
          onPointerLeave={() => {
            pointerX.set(0);
            pointerY.set(0);
          }}
        >
          <div className="hero-sticky">
            <motion.div
              className="key-art"
              style={{
                scale: reduced ? 1 : imageScale,
                x: reduced ? 0 : artX,
                y: reduced ? 0 : artY,
              }}
            >
              <picture>
                <source
                  media="(max-width: 760px)"
                  srcSet="/assets/cusat-gta-mobile.webp"
                />
                <Image
                  src="/assets/cusat-gta-hero.webp"
                  alt="GTA-inspired illustration of CUSAT’s twin-tower administrative building and Kathakali statue at sunset, framed by two students"
                  fill
                  sizes="100vw"
                  unoptimized
                  loading="eager"
                  fetchPriority="high"
                />
              </picture>
            </motion.div>
            <div className="key-art-shade" />
            <motion.div
              className="story-wordmark"
              style={{
                y: reduced ? 0 : titleY,
                opacity: reduced ? 1 : titleOpacity,
              }}
            >
              <p className="wordmark-kicker">SMS CUSAT</p>
              <h1>
                talentime<sup>41</sup>
              </h1>
            </motion.div>
            <button className="enter-world" onClick={() => navigate(0)}>
              <span>Explore campus</span>
              <ArrowDown size={20} />
            </button>
            <a className="photo-credit" href="/credits">
              Artwork credits
            </a>
            <motion.div
              className="hero-curtain"
              style={{ opacity: reduced ? 0 : curtain }}
            />
          </div>
        </section>
        <section
          ref={world}
          id="world"
          className="world-story"
          style={{ height: `${TOUR_STOPS.length * stopScrollVh}svh` }}
          aria-label="Explore the CUSAT campus story"
        >
          <div
            className={`world-stage ${free ? "free-roam" : ""} ${stop.interior ? "tour-inside" : ""}`}
            data-tour-stop={stopIndex}
            data-tour-room={
              roomEvent?.id ?? (stop.interior ? "lobby" : "campus")
            }
          >
            <div className="world-atmosphere" />
            <div
              className="world-canvas"
              role="region"
              aria-label="Interactive CUSAT campus map"
            >
              {worldRequested && (
                <CampusWorld
                  visible={inWorld && !boot}
                  progress={tourProgress}
                  active={active}
                  room={stop.interior ? stop.room : null}
                  free={free}
                  reduced={reduced}
                  zoom={zoom}
                  onNavigate={navigate}
                  onReady={worldReady}
                />
              )}
            </div>
            <div className="world-vignette" />
            <div className="world-topline">
              <span>
                <span className="status-dot" />
                {ready ? "CUSAT" : "Loading map"}
              </span>
              <span>
                {free
                  ? "Drag to look · Scroll to continue"
                  : stop.interior
                    ? "Inside · Scroll to continue"
                    : "Campus tour"}
              </span>
            </div>
            <div
              className={`chapter-panel ${roomEvent && fallback ? "board-fallback" : ""}`}
              hidden={!!roomEvent && !fallback}
            >
              <AnimatePresence initial={false} mode="wait">
                <motion.article
                  key={stopIndex}
                  initial={reduced ? false : { opacity: 0, y: 25 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={reduced ? undefined : { opacity: 0, y: -15 }}
                  transition={{ duration: 0.4, ease }}
                >
                  {stop.interior && (
                    <span className="tour-room-label">
                      {chapter.label} / {roomEvent ? "Event room" : "Lobby"}
                    </span>
                  )}
                  <h2 aria-live="polite">
                    {roomEvent ? "" : chapter.location}
                  </h2>
                  {roomEvent ? (
                    <EventBoard event={roomEvent} />
                  ) : stop.interior ? (
                    <div className="chapter-missions">
                      {chapterEvents.map((event, i) => (
                        <button
                          key={event.id}
                          onClick={() => navigateStop(roomStop(active, i))}
                        >
                          <span>{event.title}</span>
                          <ArrowRight size={15} />
                        </button>
                      ))}
                    </div>
                  ) : (
                    <>
                      {active > 0 && active < 4 && (
                        <button
                          className="enter-building-button"
                          onClick={() => navigateStop(roomStop(active, null))}
                        >
                          Scroll inside <ArrowDown size={17} />
                        </button>
                      )}
                      {active === 0 ? (
                        <button
                          className="action-button"
                          onClick={() => navigate(1)}
                        >
                          Start tour <ArrowDown size={18} />
                        </button>
                      ) : active === 4 ? (
                        <p className="map-panel-note">
                          Cultural programme to be announced.
                        </p>
                      ) : active === 5 ? (
                        <button
                          className="action-button"
                          onClick={() => showEventRoom()}
                        >
                          Explore event rooms <ArrowUpRight size={18} />
                        </button>
                      ) : null}
                    </>
                  )}
                </motion.article>
              </AnimatePresence>
            </div>
            <nav className="chapter-timeline" aria-label="Campus locations">
              {CHAPTERS.map((item, index) => (
                <button
                  key={item.id}
                  className={active === index ? "active" : ""}
                  onClick={() => navigate(index)}
                  title={`View ${item.location}`}
                  aria-current={active === index ? "step" : undefined}
                >
                  <span>{item.label}</span>
                </button>
              ))}
            </nav>
            <div className="world-tools" hidden={fallback}>
              <button
                onClick={() => {
                  if (!inWorld) navigate(0);
                  setFree((value) => !value);
                }}
                className={free ? "active" : ""}
              >
                <Compass size={16} />
                <span>{free ? "Resume tour" : "Explore in 3D"}</span>
              </button>
              <button
                aria-label="Zoom into campus"
                disabled={zoom <= 0.65}
                onClick={() => setZoom((value) => Math.max(0.65, value - 0.15))}
              >
                <Plus size={17} />
              </button>
              <button
                aria-label="Zoom out of campus"
                disabled={zoom >= 1.6}
                onClick={() => setZoom((value) => Math.min(1.6, value + 0.15))}
              >
                <Minus size={17} />
              </button>
              <button
                aria-label="Reset campus view"
                onClick={() => {
                  setZoom(1);
                  navigate(active);
                }}
              >
                <RotateCcw size={15} />
              </button>
            </div>
            <div className="world-bottom">
              <span>
                {free
                  ? "Drag to look · Scroll to continue"
                  : "Scroll to explore"}
              </span>
              <div className="world-progress">
                <motion.i style={{ scaleX: tourProgress }} />
              </div>
            </div>
            <div className="map-attribution">
              <span>Event venues to be announced</span>
            </div>
          </div>
        </section>
        <section id="contact" className="story-ending">
          <h2>
            talentime<span>41</span>
          </h2>
          <div className="ending-actions">
            <button onClick={() => showEventRoom()}>
              Events <ArrowUpRight size={18} />
            </button>
            <a href={`mailto:${FESTIVAL.email}`}>
              Contact <ArrowUpRight size={18} />
            </a>
          </div>
          <footer>
            <span>School of Management Studies, CUSAT</span>
            <a href="/credits">Credits</a>
            <button onClick={replayIntro}>
              Replay intro <RotateCcw size={14} />
            </button>
          </footer>
        </section>
      </main>
      <dialog
        ref={menuDialog}
        className="story-menu"
        aria-label="Festival menu"
      >
        <div className="menu-heading">
          <span>TALENTIME 41</span>
          <button
            className="icon-button"
            aria-label="Close menu"
            onClick={() => menuDialog.current?.close()}
          >
            <X />
          </button>
        </div>
        <button
          onClick={() => {
            menuDialog.current?.close();
            window.scrollTo({
              top: 0,
              behavior: reduced ? "instant" : "smooth",
            });
          }}
        >
          Home <ArrowUpRight />
        </button>
        <button
          onClick={() => {
            menuDialog.current?.close();
            navigate(0);
          }}
        >
          Explore campus <ArrowUpRight />
        </button>
        <button
          onClick={() => {
            menuDialog.current?.close();
            showEventRoom();
          }}
        >
          Events <ArrowUpRight />
        </button>
        <a href="#contact" onClick={() => menuDialog.current?.close()}>
          Contact <ArrowUpRight />
        </a>
        <Radio />
        <button className="replay-menu" onClick={replayIntro}>
          Replay the introduction <RotateCcw size={15} />
        </button>
      </dialog>
      <noscript>
        <div className="no-script-note">
          Enable JavaScript to explore the campus map. Contact{" "}
          <a href={`mailto:${FESTIVAL.email}`}>{FESTIVAL.email}</a> for event
          details.
        </div>
        <style>{".arrival-loader{display:none}"}</style>
      </noscript>
    </MotionConfig>
  );
}
