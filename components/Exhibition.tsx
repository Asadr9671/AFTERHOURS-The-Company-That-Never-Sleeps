"use client";
import { Component, useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import { Brand, Icon } from "./Icon";
import { Booking, Studio } from "./Tools";
import { scenes, floors } from "./data";
import filmPalette from "./film-palette.json";

const Office = dynamic(() => import("./Office"), { ssr: false });
const minutes = [480, 720, 1080, 1260, 1560, 1920];
const palettes = [
  "#f1efe7",
  "#eee9de",
  "#d9aa87",
  "#17243d",
  "#16243a",
  "#f4eee0",
];
class CanvasBoundary extends Component<
  { children: React.ReactNode; fail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}
export default function Exhibition() {
  const [scene, setScene] = useState(0),
    [floor, setFloor] = useState<number | null>(null);
  const [capable, setCapable] = useState(false),
    [ready, setReady] = useState(false),
    [visible, setVisible] = useState(true);
  const [book, booking] = useState(false),
    [menu, setMenu] = useState(false),
    [runs, setRuns] = useState(0);
  const sequence = useRef<HTMLDivElement>(null),
    stage = useRef<HTMLDivElement>(null),
    clock = useRef<HTMLTimeElement>(null),
    period = useRef<HTMLSpanElement>(null);
  const film = useRef<HTMLVideoElement>(null),
    progress = useRef(0),
    trigger = useRef<ScrollTrigger | null>(null),
    smooth = useRef<Lenis | null>(null);
  const reduced = !!useReducedMotion(),
    current = scenes[scene];
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = reduced
      ? null
      : new Lenis({ autoRaf: true, smoothWheel: true, duration: 0.85 });
    smooth.current = lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    function lightStage(p: number, frame: number, mix: number) {
      const el = stage.current;
      if (!el) return;
      el.style.setProperty("--film-mix", String(mix));
      if (!mix) {
        delete el.dataset.filmNight;
        return;
      }
      const index = Math.max(0, Math.min(1, frame)) * (filmPalette.length - 1);
      const a = Math.floor(index),
        b = Math.min(a + 1, filmPalette.length - 1);
      const colors = filmPalette[a].map((row, j) =>
        row.map((v, k) =>
          Math.round(v + (filmPalette[b][j][k] - v) * (index - a)),
        ),
      );
      ["--sky", "--horizon", "--ground"].forEach((name, i) =>
        el.style.setProperty(name, "rgb(" + colors[i].join(",") + ")"),
      );
      el.dataset.filmNight = String(
        colors[1][1] * mix + 180 * (1 - mix) < 133 || p > 2.55,
      );
    }
    const paint = (p: number) => {
      const i = Math.min(4, Math.floor(p)),
        t = p - i,
        n = Math.round(p);
      progress.current = p;
      setScene(n);
      const m =
          Math.round(minutes[i] + (minutes[i + 1] - minutes[i]) * t) % 1440,
        h = Math.floor(m / 60);
      if (clock.current)
        clock.current.textContent =
          String(h % 12 || 12).padStart(2, "0") +
          ":" +
          String(m % 60).padStart(2, "0");
      if (period.current) period.current.textContent = h < 12 ? "AM" : "PM";
      if (stage.current) {
        stage.current.style.backgroundColor = gsap.utils.interpolate(
          palettes[i],
          palettes[i + 1],
          t,
        );
        stage.current.style.setProperty("--journey", String(p / 5));
      }
      const video = film.current;
      if (video && Number.isFinite(video.duration)) {
        const x = gsap.utils.clamp(0, 1, (p - 1.65) / 1.1);
        const target = x * Math.max(0, video.duration - 0.04);
        if (Math.abs(video.currentTime - target) > 0.025)
          video.currentTime = target;
        lightStage(
          p,
          x,
          Math.max(0, Math.min(1, (p - 1.55) * 6, (2.88 - p) * 7)),
        );
      } else lightStage(p, 0.5, reduced && n === 2 ? 1 : 0);
    };
    const st = ScrollTrigger.create({
      trigger: sequence.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => paint(s.progress * 5),
    });
    trigger.current = st;
    paint(st.progress * 5);
    const media = film.current;
    const controller = new AbortController();
    let filmUrl: string | undefined;
    if (media && !reduced) {
      // A local object URL supports backwards seeks even on static hosts without byte ranges.
      fetch("/assets/closing-time.mp4", { signal: controller.signal })
        .then((response) => {
          if (!response.ok) throw new Error("Film unavailable");
          return response.blob();
        })
        .then((blob) => {
          if (controller.signal.aborted) return;
          filmUrl = URL.createObjectURL(blob);
          media.src = filmUrl;
        })
        .catch(() => {
          /* The interactive office remains visible while the film is unavailable. */
        });
    }
    const loaded = () => paint(progress.current);
    media?.addEventListener("loadedmetadata", loaded);
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (sequence.current) observer.observe(sequence.current);
    if (!reduced) {
      const gl = document.createElement("canvas").getContext("webgl2");
      setCapable(!!gl);
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    }
    return () => {
      observer.disconnect();
      media?.removeEventListener("loadedmetadata", loaded);
      controller.abort();
      if (filmUrl) URL.revokeObjectURL(filmUrl);
      st.kill();
      lenis?.destroy();
    };
  }, [reduced]);
  useEffect(() => {
    if (!book) return;
    smooth.current?.stop();
    return () => {
      smooth.current?.start();
    };
  }, [book]);
  const jump = useCallback((n: number) => {
    const st = trigger.current;
    if (!st) return;
    const y = st.start + ((st.end - st.start) * n) / 5;
    if (smooth.current) smooth.current.scrollTo(y, { immediate: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    st.update();
    setMenu(false);
  }, []);
  const chooseFloor = useCallback(
    (n: number) => {
      setFloor(n);
      jump(4);
    },
    [jump],
  );
  const modelReady = useCallback(() => setReady(true), []);
  const modelFail = useCallback(() => {
    setCapable(false);
    setReady(false);
  }, []);
  const finish = useCallback((n: number) => {
    if (n === 4) setRuns((v) => v + 1);
  }, []);
  const studio = () => {
    setMenu(false);
    document
      .getElementById("studio")
      ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  };
  return (
    <>
      <main>
        <div ref={sequence} className="journey" id="experience">
          <div
            className={
              "stage " + (scene === 3 || scene === 4 ? "afterDark" : "")
            }
            ref={stage}
          >
            <header className="mast">
              <div className="headerInner">
                <button onClick={() => jump(0)} aria-label="Afterhours home">
                  <Brand />
                </button>
                <nav
                  aria-label="Main navigation"
                  className={menu ? "open" : ""}
                >
                  <button onClick={() => jump(0)}>The experience</button>
                  <button onClick={() => chooseFloor(0)}>Services</button>
                  <button onClick={studio}>Automation studio</button>
                </nav>
                <button className="book" onClick={() => booking(true)}>
                  Book a demo
                </button>
                <button
                  className="menuBtn"
                  aria-label="Toggle menu"
                  aria-expanded={menu}
                  onClick={() => setMenu(!menu)}
                >
                  <Icon name={menu ? "close" : "menu"} />
                </button>
              </div>
            </header>
            <div className="cinema">
              <div
                className="architecture"
                aria-label="Interactive five-floor office"
              >
                {(!ready || reduced) && (
                  <Image
                    src={"/assets/" + current.image + ".webp"}
                    alt={current.label + " miniature office"}
                    fill
                    priority
                    unoptimized
                    className="modelPoster"
                  />
                )}
                {capable && !reduced && (
                  <div className="modelCanvas" data-ready={ready}>
                    <CanvasBoundary fail={modelFail}>
                      <Office
                        progress={progress}
                        floor={scene === 4 ? floor : null}
                        onFloor={chooseFloor}
                        onReady={modelReady}
                        active={visible && !book}
                        reduced={false}
                      />
                    </CanvasBoundary>
                  </div>
                )}
                {!reduced && (
                  <video
                    ref={film}
                    className="sunsetFilm"
                    muted
                    playsInline
                    preload="auto"
                    aria-label="Scroll-controlled sunset at the office"
                  />
                )}
              </div>
              <article className="narration">
                <div className="chapterLine">
                  <i /> {current.label}
                </div>
                <motion.div
                  key={scene}
                  initial={reduced ? false : { opacity: 0.8, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.28 }}
                >
                  <h1>
                    {current.title} <em>{current.accent}</em>
                  </h1>
                  <p>{current.copy}</p>
                </motion.div>
                {scene === 4 ? (
                  <div className="floorPicker">
                    <div className="floorButtons">
                      {floors.map((f, i) => (
                        <button
                          key={f[0]}
                          aria-label={"Explore floor " + (i + 1)}
                          aria-pressed={floor === i}
                          onClick={() => chooseFloor(i)}
                        >
                          F0{i + 1}
                        </button>
                      ))}
                    </div>
                    {floor !== null && (
                      <p>
                        <b>{floors[floor][0]}</b> · {floors[floor][1]}
                      </p>
                    )}
                  </div>
                ) : scene === 5 ? (
                  <div className="report">
                    <small>OVERNIGHT REPORT · DEMONSTRATION DATA</small>
                    <div>
                      {[
                        [48 + runs, "Qualified leads"],
                        [7, "Campaigns"],
                        [126 + runs, "Contacted"],
                        [12 + runs, "Booked"],
                      ].map(([v, k]) => (
                        <span key={k}>
                          <b>{v}</b>
                          {k}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <button className="scrollCue" onClick={() => jump(scene + 1)}>
                    <span aria-hidden="true">↓</span>Scroll through the day
                  </button>
                )}
              </article>
              <div className="sceneClock">
                <Icon name={current.icon} size={20} />
                <time ref={clock}>08:00</time>
                <span ref={period}>AM</span>
              </div>
              {scene === 1 && (
                <aside className="queueStamp">
                  14 unanswered inquiries
                  <br />8 CRM updates waiting
                </aside>
              )}
              {scene === 3 && (
                <aside className="queueStamp">
                  Inquiry received
                  <br />
                  Qualification in progress
                </aside>
              )}
            </div>
            <section className="chapterNav" aria-label="24-hour timeline">
              <div className="journeyLine" />
              <div className="chapters">
                {scenes.map((s, i) => (
                  <button
                    key={s.label}
                    onClick={() => jump(i)}
                    aria-current={scene === i ? "step" : undefined}
                  >
                    <span>{s.time}</span>
                    <strong>{s.label}</strong>
                  </button>
                ))}
              </div>
            </section>
          </div>
        </div>
        <Studio onSimulate={finish} />
      </main>
      <footer>
        <Brand />
        <span>Your business clocks out. Your AI doesn’t.</span>
        <button onClick={() => booking(true)}>Book a demo</button>
      </footer>
      {book && <Booking close={() => booking(false)} />}
    </>
  );
}
