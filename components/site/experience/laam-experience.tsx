"use client";

import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { Pause, Play, RotateCcw } from "lucide-react";
import type { Locale } from "@/lib/i18n";
import type { ExperienceCopy, StoryScene } from "@/lib/experience-story";
import { ExpDefs, SceneArt } from "./scenes";
import "./experience.css";

const Scene = memo(SceneArt);
const Defs = memo(ExpDefs);

type Props = {
  locale: Locale;
  copy: ExperienceCopy;
  scenes: StoryScene[];
  qrValue: string;
  stamps?: number;
};

const pad2 = (n: number) => String(n).padStart(2, "0");
const clock = (ms: number) => {
  const s = Math.floor(ms / 1000);
  return `${pad2(Math.floor(s / 60))}:${pad2(s % 60)}`;
};

function AccentText({ text }: { text: string }) {
  return (
    <>
      {text.split("*").map((part, i) =>
        i % 2 === 1 ? (
          <span key={i} className="accent">
            {part}
          </span>
        ) : part ? (
          <span key={i}>{part}</span>
        ) : null,
      )}
    </>
  );
}

export function LaamExperience({ locale, copy, scenes, qrValue, stamps = 10 }: Props) {
  const starts = useMemo(() => {
    const durations = scenes.map((scene) => scene.duration * 1000);
    return durations.map((_, i) => ({
      start: durations.slice(0, i).reduce((a, b) => a + b, 0),
      end: durations.slice(0, i + 1).reduce((a, b) => a + b, 0),
    }));
  }, [scenes]);
  const total = starts[starts.length - 1]?.end ?? 1;

  const [reduced, setReduced] = useState<boolean | null>(null);
  const [t, setT] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [started, setStarted] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [ended, setEnded] = useState(false);
  const [inView, setInView] = useState(false);
  const [nonce, setNonce] = useState(0);
  /* Seek offsets applied when a scene/caption remounts, so a paused seek
     shows the frame at that timestamp (negative animation-delay). */
  const [sceneSeek, setSceneSeek] = useState(() => scenes[0]?.duration ?? 0);
  const [capSeek, setCapSeek] = useState(10);

  const wrapRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef<HTMLDivElement>(null);
  const tRef = useRef(0);
  const boundsRef = useRef({ scene: 0, cap: 0 });
  const deepLinkRef = useRef(false);

  const sceneAt = useCallback(
    (ms: number) => {
      for (let i = starts.length - 1; i >= 0; i -= 1) {
        if (ms >= starts[i].start) return i;
      }
      return 0;
    },
    [starts],
  );

  const capAt = useCallback(
    (si: number, ms: number) => {
      const local = (ms - starts[si].start) / 1000;
      let ci = 0;
      const caps = scenes[si].captions;
      for (let i = 0; i < caps.length; i += 1) {
        if (local >= caps[i].at) ci = i;
      }
      return ci;
    },
    [scenes, starts],
  );

  const jumpTo = useCallback(
    (ms: number) => {
      const clamped = Math.max(0, Math.min(total, ms));
      const si = sceneAt(clamped);
      const local = (clamped - starts[si].start) / 1000;
      const ci = capAt(si, clamped);
      const capSec = scenes[si].captions[ci]?.at ?? 0;
      tRef.current = clamped;
      boundsRef.current = { scene: si, cap: ci };
      setT(clamped);
      setSceneSeek(local);
      setCapSeek(Math.max(0, local - capSec));
      setNonce((n) => n + 1);
    },
    [capAt, sceneAt, scenes, starts, total],
  );

  /* Reduced motion preference */
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = () => setReduced(mq.matches);
    apply();
    mq.addEventListener("change", apply);
    return () => mq.removeEventListener("change", apply);
  }, []);

  /* Deep-link / QA: ?t=<seconds> opens the story paused at that timestamp */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("t");
    if (!raw) return;
    const sec = parseFloat(raw);
    if (!Number.isFinite(sec) || sec <= 0) return;
    const ms = Math.min(total, sec * 1000);
    deepLinkRef.current = true;
    const id = requestAnimationFrame(() => {
      jumpTo(ms);
      setUserPaused(true);
      setStarted(true);
      setEnded(ms >= total);
    });
    return () => cancelAnimationFrame(id);
  }, [jumpTo, total]);

  /* Track whether the stage is on screen; leaving the view pauses playback */
  useEffect(() => {
    if (reduced !== false) return;
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[entries.length - 1].isIntersecting;
        setInView(visible);
        if (!visible) setPlaying(false);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reduced]);

  /* Autoplay when in view (next frame, after paint) */
  useEffect(() => {
    if (reduced !== false) return;
    if (deepLinkRef.current) return;
    if (!inView || userPaused || ended) return;
    const id = requestAnimationFrame(() => {
      if (deepLinkRef.current) return;
      if (!started) {
        jumpTo(0);
        setStarted(true);
      }
      setPlaying(true);
    });
    return () => cancelAnimationFrame(id);
  }, [inView, userPaused, ended, reduced, started, jumpTo]);

  /* Timeline clock */
  useEffect(() => {
    if (!playing || reduced !== false) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (ts: number) => {
      if (last == null) last = ts;
      const dt = Math.min(64, ts - last);
      last = ts;
      const next = Math.min(total, tRef.current + dt);
      tRef.current = next;
      setT(next);
      const si = sceneAt(next);
      const b = boundsRef.current;
      if (si !== b.scene) {
        boundsRef.current = { scene: si, cap: 0 };
        setSceneSeek(0);
        setCapSeek(0);
      } else {
        const ci = capAt(si, next);
        if (ci !== b.cap) {
          boundsRef.current = { scene: si, cap: ci };
          setCapSeek(0);
        }
      }
      if (next >= total) {
        setPlaying(false);
        setEnded(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, reduced, sceneAt, capAt, total]);

  const replay = useCallback(() => {
    jumpTo(0);
    setEnded(false);
    setUserPaused(false);
    setPlaying(true);
  }, [jumpTo]);

  const toggle = useCallback(() => {
    if (ended) {
      replay();
      return;
    }
    if (playing) {
      setPlaying(false);
      setUserPaused(true);
    } else {
      setUserPaused(false);
      setPlaying(true);
    }
  }, [ended, playing, replay]);

  const seekTo = useCallback(
    (target: number) => {
      const clamped = Math.max(0, Math.min(total, target));
      jumpTo(clamped);
      if (clamped >= total) {
        setPlaying(false);
        setEnded(true);
      } else {
        setEnded(false);
      }
    },
    [jumpTo, total],
  );

  const seekFromClientX = useCallback(
    (clientX: number) => {
      const el = progressRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const ratio = rect.width > 0 ? Math.max(0, Math.min(1, (clientX - rect.left) / rect.width)) : 0;
      seekTo(ratio * total);
    },
    [seekTo, total],
  );

  const onProgressPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    seekFromClientX(e.clientX);
  };
  const onProgressPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (!e.currentTarget.hasPointerCapture(e.pointerId)) return;
    seekFromClientX(e.clientX);
  };
  const onProgressPointerEnd = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  };
  const onProgressKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    switch (e.key) {
      case "ArrowRight":
        e.preventDefault();
        seekTo(tRef.current + 1000);
        break;
      case "ArrowLeft":
        e.preventDefault();
        seekTo(tRef.current - 1000);
        break;
      case "PageUp":
        e.preventDefault();
        seekTo(tRef.current + 5000);
        break;
      case "PageDown":
        e.preventDefault();
        seekTo(tRef.current - 5000);
        break;
      case "Home":
        e.preventDefault();
        seekTo(0);
        break;
      case "End":
        e.preventDefault();
        seekTo(total);
        break;
      default:
        break;
    }
  };

  /* ── Reduced-motion fallback: full storyboard ────────── */
  if (reduced) {
    return (
      <section className="exp-storyboard" aria-label={copy.nav}>
        <div className="exp-storyboard-grid">
          {scenes.map((sc, i) => (
            <article key={sc.id} className="exp-board-card">
              <div className="exp-board-art">
                <svg viewBox="0 0 1000 760" role="img" aria-label={sc.label}>
                  <Defs />
                  <Scene id={sc.id} qrValue={qrValue} stamps={stamps} />
                </svg>
              </div>
              <div className="exp-board-cap">
                <span className="exp-board-num">{pad2(i + 1)}</span>
                <p>
                  {sc.captions.map((cap, ci) => (
                    <span key={ci}>
                      {cap.words.map((word, wi) => (
                        <span key={wi}>
                          {word.accent ? <em>{word.text}</em> : word.text}
                          {wi < cap.words.length - 1 ? " " : ci < sc.captions.length - 1 ? " · " : ""}
                        </span>
                      ))}
                      {ci < sc.captions.length - 1 ? " " : ""}
                    </span>
                  ))}
                </p>
              </div>
            </article>
          ))}
        </div>
      </section>
    );
  }

  /* ── Animated player ─────────────────────────────────── */
  const sceneIndex = sceneAt(t);
  const scene = scenes[sceneIndex];
  const localSec = (t - starts[sceneIndex].start) / 1000;
  let capIndex = 0;
  scene.captions.forEach((c, i) => {
    if (localSec >= c.at) capIndex = i;
  });
  const caption = scene.captions[capIndex];

  return (
    <div ref={wrapRef} className="exp-stage-wrap">
      <div className={playing ? "exp-stage" : "exp-stage is-paused"} dir="ltr">
        <div className="exp-viewport">
          <svg
            className="exp-canvas"
            viewBox="0 0 1000 760"
            preserveAspectRatio="xMidYMid meet"
            role="img"
            aria-label={scene.label}
            style={{ "--seek": `${sceneSeek}s` } as CSSProperties}
          >
            <Defs />
            <g key={`${scene.id}-${nonce}`} className="exp-scene">
              <Scene id={scene.id} qrValue={qrValue} stamps={stamps} />
            </g>
          </svg>

          {!ended && caption ? (
            <p
              key={`${scene.id}-${capIndex}-${nonce}`}
              className="exp-caption"
              style={{ "--capseek": `${capSeek}s` } as CSSProperties}
            >
              {caption.words.map((word, i) => (
                <span
                  key={`${i}-${word.text}`}
                  className={word.accent ? "exp-word exp-word--accent" : "exp-word"}
                  style={{ "--i": i } as CSSProperties}
                >
                  {word.text}
                </span>
              ))}
            </p>
          ) : null}

          {ended ? (
            <div className="exp-endcard">
              <div className="exp-endcard-inner">
                <p className="exp-endcard-kicker">{copy.endKicker}</p>
                <p className="exp-endcard-title">
                  <AccentText text={copy.endTitle} />
                </p>
                <p className="exp-endcard-text">{copy.endText}</p>
                <div className="exp-endcard-actions">
                  <Link href={`/${locale}/register`} className="exp-btn exp-btn--primary">
                    {copy.endPrimary}
                  </Link>
                  <Link href={`/${locale}/offers`} className="exp-btn">
                    {copy.endSecondary}
                  </Link>
                  <button type="button" className="exp-btn exp-btn--ghost" onClick={replay}>
                    {copy.replayLabel}
                  </button>
                </div>
              </div>
            </div>
          ) : null}
        </div>

        <div className="exp-controls">
          <div className="exp-controls-row">
            <button
              type="button"
              className="exp-iconbtn"
              onClick={toggle}
              aria-label={ended ? copy.replayLabel : playing ? copy.pauseLabel : copy.playLabel}
            >
              {ended ? <RotateCcw size={16} aria-hidden /> : playing ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
            </button>
            <p className="exp-step-label">
              {copy.stepWord} <b>{pad2(sceneIndex + 1)}</b> {copy.ofWord} {pad2(scenes.length)} <i>· {scene.label}</i>
            </p>
            <span className="exp-time">
              {clock(t)} / {clock(total)}
            </span>
          </div>
          <div
            ref={progressRef}
            className="exp-progress"
            role="slider"
            tabIndex={0}
            aria-label={copy.progressLabel}
            aria-valuemin={0}
            aria-valuemax={Math.round(total / 1000)}
            aria-valuenow={Math.round(t / 1000)}
            aria-valuetext={`${pad2(sceneIndex + 1)} / ${pad2(scenes.length)} · ${scene.label}`}
            onPointerDown={onProgressPointerDown}
            onPointerMove={onProgressPointerMove}
            onPointerUp={onProgressPointerEnd}
            onPointerCancel={onProgressPointerEnd}
            onKeyDown={onProgressKeyDown}
          >
            {scenes.map((sc, i) => {
              const span = starts[i].end - starts[i].start;
              const p = (t - starts[i].start) / span;
              return (
                <span
                  key={sc.id}
                  className="exp-seg"
                  style={{ "--g": sc.duration, "--p": Math.max(0, Math.min(1, p)) } as CSSProperties}
                >
                  <span />
                </span>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
