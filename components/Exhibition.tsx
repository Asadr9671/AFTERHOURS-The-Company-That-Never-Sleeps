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
const Office = dynamic(() => import("./Office"), { ssr: false });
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
    [live, setLive] = useState(false),
    [ready, setReady] = useState(false),
    [capable, setCapable] = useState(true),
    [expanded, expand] = useState(false),
    [playing, play] = useState(false),
    [floor, setFloor] = useState<number | null>(null),
    [book, booking] = useState(false),
    [menu, setMenu] = useState(false),
    [runs, setRuns] = useState(0),
    [entered, enter] = useState(false),
    [visible, setVisible] = useState(true);
  const sequence = useRef<HTMLDivElement>(null),
    progress = useRef(0),
    trigger = useRef<ScrollTrigger | null>(null),
    smooth = useRef<Lenis | null>(null),
    closeFocus = useRef<HTMLButtonElement>(null);
  const reduced = !!useReducedMotion(),
    current = scenes[scene];
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = reduced
      ? null
      : new Lenis({ smoothWheel: true, autoRaf: true });
    smooth.current = lenis;
    lenis?.on("scroll", ScrollTrigger.update);
    const t = ScrollTrigger.create({
      trigger: sequence.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        if (matchMedia("(max-width:700px) and (max-height:700px)").matches)
          return;
        progress.current = s.progress * 5;
        setScene(Math.round(progress.current));
        if (s.progress > 0.01) enter(true);
      },
    });
    trigger.current = t;
    const el = sequence.current;
    const observer = new IntersectionObserver(([entry]) =>
      setVisible(entry.isIntersecting),
    );
    if (el) observer.observe(el);
    return () => {
      t.kill();
      lenis?.destroy();
      observer.disconnect();
    };
  }, [reduced]);
  useEffect(() => {
    if (!entered || reduced) return;
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2");
    setCapable(!!gl);
    gl?.getExtension("WEBGL_lose_context")?.loseContext();
    if (gl) setLive(true);
  }, [entered, reduced]);
  const jump = useCallback((n: number) => {
    const t = trigger.current;
    if (!t) return;
    const compact = matchMedia(
      "(max-width:700px) and (max-height:700px)",
    ).matches;
    const y = compact ? 0 : t.start + ((t.end - t.start) * n) / 5;
    smooth.current?.scrollTo(y, { immediate: true });
    window.scrollTo({ top: y, behavior: "instant" });
    progress.current = n;
    setScene(n);
    if (n !== 4) setFloor(null);
  }, []);
  const explore = () => {
    enter(true);
    jump(scene === 5 ? 0 : scene);
    play(true);
  };
  const services = () => {
    setMenu(false);
    play(false);
    enter(true);
    jump(4);
    setFloor(0);
  };
  useEffect(() => {
    if (!playing || book || expanded || !visible) return;
    const t = setTimeout(() => {
      if (scene === 5) {
        play(false);
        return;
      }
      jump(scene + 1);
    }, 4600);
    return () => clearTimeout(t);
  }, [scene, playing, jump, book, expanded, visible]);
  useEffect(() => {
    const stop = () => play(false);
    window.addEventListener("wheel", stop, { passive: true });
    window.addEventListener("touchstart", stop, { passive: true });
    return () => {
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchstart", stop);
    };
  }, []);
  useEffect(() => {
    if (!expanded && !book) return;
    smooth.current?.stop();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") expand(false);
    };
    window.addEventListener("keydown", key);
    if (expanded) closeFocus.current?.focus();
    return () => {
      document.body.style.overflow = old;
      smooth.current?.start();
      window.removeEventListener("keydown", key);
    };
  }, [expanded, book]);
  const modelReady = useCallback(() => setReady(true), []),
    modelFail = useCallback(() => {
      setCapable(false);
      setLive(false);
    }, []);
  const finish = useCallback((n: number) => {
    if (n === 4) setRuns((v) => v + 1);
  }, []);
  const bookDemo = () => {
    setMenu(false);
    booking(true);
    play(false);
  };
  const studio = () => {
    setMenu(false);
    play(false);
    document
      .getElementById("studio")
      ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  };
  const toggleLive = () => {
    play(false);
    if (!entered) {
      enter(true);
      setLive(true);
    } else setLive(!live);
  };
  return (
    <>
      <header>
        <div className="headerInner">
          <a
            href="#experience"
            aria-label="Afterhours home"
            onClick={() => {
              play(false);
              jump(0);
            }}
          >
            <Brand />
          </a>
          <nav aria-label="Main navigation" className={menu ? "open" : ""}>
            <button
              onClick={() => {
                setMenu(false);
                play(false);
                jump(0);
              }}
            >
              Experience
            </button>
            <button onClick={services}>Services</button>
            <button onClick={studio}>Automation studio</button>
          </nav>
          <button className="book" onClick={bookDemo}>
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
      <main>
        <div ref={sequence} id="experience" className="sequence">
          <div className="pinned">
            <div className="exhibit">
              <div className="hero">
                <article>
                  <div className="sectionLabel">
                    <i /> THE 24-HOUR OFFICE
                  </div>
                  <motion.div
                    key={scene}
                    initial={reduced || !entered ? false : { opacity: 0.55, y: 7 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.35 }}
                  >
                    <h1>
                      {current.title} <em>{current.accent}</em>
                    </h1>
                    <p className="heroCopy">{current.copy}</p>
                  </motion.div>
                  {scene === 4 ? (
                    <div className="floorPicker">
                      <div className="floorButtons">
                        {floors.map((f, i) => (
                          <button
                            key={f[0]}
                            aria-label={"Explore floor " + (i + 1)}
                            aria-pressed={floor === i}
                            onClick={() => {
                              play(false);
                              setFloor(i);
                            }}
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
                          [126 + runs, "Inquiries"],
                          [48 + runs, "Qualified"],
                          [12 + runs, "Meetings"],
                          ["8.4 h", "Saved"],
                        ].map(([v, k]) => (
                          <span key={k}>
                            <b>{v}</b>
                            {k}
                          </span>
                        ))}
                      </div>
                    </div>
                  ) : (
                    <div className="heroActions">
                      <button
                        className="darkBtn"
                        onClick={() => (playing ? play(false) : explore())}
                      >
                        <Icon name={playing ? "pause" : "play"} size={14} />
                        {playing
                          ? "Pause experience"
                          : entered
                            ? "Play experience"
                            : "Enter experience"}
                      </button>
                      <button className="textBtn" onClick={services}>
                        <Icon name="layers" size={17} />
                        Explore services
                      </button>
                    </div>
                  )}
                </article>
                <div
                  className={
                    "viewport " +
                    (expanded ? "expanded " : "") +
                    (scene === 2 ? "sunset " : "") +
                    (scene === 3 || scene === 4 ? "night" : "")
                  }
                  role={expanded ? "dialog" : undefined}
                  aria-label="Architectural viewer"
                  aria-modal={expanded || undefined}
                  onKeyDown={(e) => {
                    if (expanded && e.key === "Tab") {
                      const buttons = Array.from(
                        e.currentTarget.querySelectorAll("button"),
                      );
                      if (e.shiftKey && document.activeElement === buttons[0]) {
                        e.preventDefault();
                        buttons.at(-1)?.focus();
                      } else if (
                        !e.shiftKey &&
                        document.activeElement === buttons.at(-1)
                      ) {
                        e.preventDefault();
                        buttons[0]?.focus();
                      }
                    }
                  }}
                >
                  <Image
                    src={
                      "/assets/" +
                      (scene === 4 && floor !== null && floor === 2
                        ? "exploded-highlighted-sales"
                        : current.image) +
                      ".webp"
                    }
                    alt={current.label + " architectural office rendering"}
                    fill
                    priority
                    sizes="(max-width: 700px) 95vw, 52vw"
                    className="plate"
                    unoptimized
                  />
                  {entered && capable && !reduced && (
                    <div
                      className={"liveCanvas " + (live && ready ? "show" : "")}
                      aria-hidden={!live}
                    >
                      {
                        <CanvasBoundary fail={modelFail}>
                          <Office
                            active={visible && live}
                            progress={progress}
                            floor={floor}
                            onFloor={(n) => {
                              play(false);
                              setFloor(n);
                            }}
                            onReady={modelReady}
                            reduced={reduced}
                          />
                        </CanvasBoundary>
                      }
                    </div>
                  )}
                  <div className="vtop">
                    <span className="viewLabel">
                      <i /> {live && ready ? "LIVE MODEL" : "SCENE VIEW"}
                    </span>
                    <span className="timeBadge">
                      <Icon name={current.icon} size={16} />
                      {current.time}
                    </span>
                  </div>
                  <div className="vbottom">
                    {scene === 1 && <div className="queueReadout" aria-label="Simulated work queue">
                      <b>WORK QUEUE · DEMO</b>
                      {["14 unread inquiries", "8 records to update", "3 overdue replies"].map((label,i)=><span key={label} style={{animationDelay:i*.18+"s"}}>{label}</span>)}
                    </div>}
                    <span>
                      <Icon name="cube" size={15} />{" "}
                      {live && ready
                        ? "Interactive model"
                        : "Architectural view"}
                    </span>
                    <div>
                      {entered && capable && !reduced && (
                        <button
                          aria-label="Toggle architectural render"
                          onClick={toggleLive}
                        >
                          <Icon name="layers" size={16} />
                        </button>
                      )}
                      <button
                        ref={closeFocus}
                        aria-label={
                          expanded
                            ? "Close expanded view"
                            : "Expand architectural view"
                        }
                        onClick={() => expand(!expanded)}
                      >
                        <Icon name={expanded ? "close" : "expand"} size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
              <section className="timeline" aria-label="24-hour timeline">
                <div className="timelineHead">
                  <h2>
                    <Icon name="clock" size={16} /> Cycle timeline
                  </h2>
                  <span>
                    SCENE <b>{String(scene + 1).padStart(2, "0")}</b> / 06
                  </span>
                </div>
                <div className="stops">
                  {scenes.map((s, i) => (
                    <button
                      key={s.label}
                      aria-current={scene === i ? "step" : undefined}
                      onClick={() => {
                        play(false);
                        enter(true);
                        jump(i);
                      }}
                    >
                      <div className="track">
                        <span />
                      </div>
                      <strong>
                        <Icon name={s.icon} size={17} />
                        {s.time}
                      </strong>
                      <small>{s.label}</small>
                    </button>
                  ))}
                </div>
              </section>
            </div>
          </div>
        </div>
        <Studio onSimulate={finish} />
      </main>
      <footer>
        <Brand />
        <span>Growth doesn’t clock out.</span>
        <button onClick={bookDemo}>Book a demo</button>
      </footer>
      {book && <Booking close={() => booking(false)} />}
    </>
  );
}
