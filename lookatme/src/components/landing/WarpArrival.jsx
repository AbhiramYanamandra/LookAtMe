"use client";

import { useEffect, useRef, useState } from "react";
import { useSide } from "@/components/site/SideSwitch";
import { placeSky } from "@/lib/sky";
import { WARP_MS, warpFrame } from "@/lib/warp";
import "@/styles/warp.css";

const SEEN = "warp";
const STREAKS = 220;
const INK = "236,234,229";
const STREAK = "141,145,150";

function seen() {
  try {
    return sessionStorage.getItem(SEEN) === "1";
  } catch {
    return false;
  }
}

function markSeen() {
  try {
    sessionStorage.setItem(SEEN, "1");
  } catch {
    // shortcut: a blocked session store replays the warp next load, until the visit can be stored another way.
  }
}

function fit(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  const cleared = canvas.width !== w || canvas.height !== h;
  if (cleared) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height, cleared };
}

/**
 * The one-time warp over the software sky. The sky keeps its own loop;
 * this cover draws the arrival and then leaves.
 */
export function WarpArrival() {
  const side = useSide();
  const [on, setOn] = useState(false);
  const canvasRef = useRef(null);
  const skipRef = useRef(null);

  useEffect(() => {
    const software = side !== "hardware" && document.documentElement.dataset.side !== "hardware";
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setOn(software && !reduce && !seen());
  }, [side]);

  useEffect(() => {
    if (!on) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let ctx;
    try {
      ctx = canvas.getContext("2d");
    } catch {
      ctx = null;
    }
    if (!ctx) {
      setOn(false);
      return undefined;
    }

    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reduceMq.matches) {
      setOn(false);
      return undefined;
    }

    markSeen();
    const root = document.documentElement;
    const previousOverflow = root.style.overflow;
    root.style.overflow = "hidden";

    let raf = 0;
    let safety = 0;
    let t0 = 0;
    let stopped = false;
    let painted = false;
    let streaks = [];
    let stars = [];
    let sizeKey = "";

    const stop = () => {
      if (stopped) return;
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      setOn(false);
    };
    const arm = () => {
      clearTimeout(safety);
      // Frames may never arrive. Drop the cover so the page can be used.
      safety = setTimeout(stop, WARP_MS + 2200);
    };

    const prepare = (width, height) => {
      const key = `${Math.round(width)}x${Math.round(height)}`;
      if (key === sizeKey) return;
      sizeKey = key;
      painted = false;
      const cx = width / 2;
      const cy = height / 2;
      const maxR = Math.hypot(width, height) / 2;
      streaks = Array.from({ length: STREAKS }, () => ({
        a: Math.random() * Math.PI * 2,
        r: Math.random() * maxR,
        sp: 0.4 + Math.random() * 1.6,
      }));
      stars = Object.values(placeSky(width, height, Date.now())).map((star) => ({
        ...star,
        ang: Math.atan2(star.y - cy, star.x - cx),
        fr: Math.hypot(star.x - cx, star.y - cy),
        pr: 0,
      }));
    };

    const draw = (now) => {
      if (stopped || document.hidden) return;
      try {
        if (!t0) {
          t0 = now;
          arm();
        }
        const step = warpFrame(Math.min(1, (now - t0) / WARP_MS));
        const box = fit(canvas);
        if (!box || box.width < 2 || box.height < 2) {
          raf = requestAnimationFrame(draw);
          return;
        }
        if (box.cleared) painted = false;
        prepare(box.width, box.height);
        const { ctx: g, width, height } = box;
        const cx = width / 2;
        const cy = height / 2;
        const maxR = Math.hypot(width, height) / 2;
        g.fillStyle = painted ? "rgba(10,11,12,0.32)" : "#0a0b0c";
        painted = true;
        g.fillRect(0, 0, width, height);
        g.lineCap = "round";
        g.strokeStyle = `rgba(${STREAK},${step.streakAlpha})`;
        for (const s of streaks) {
          const from = s.r;
          s.r += s.sp * step.streak * (1 + (s.r / maxR) * 3);
          if (s.r > maxR) {
            s.r = Math.random() * 20;
            continue;
          }
          g.lineWidth = Math.min(2.2, 0.4 + (s.r / maxR) * 3);
          g.beginPath();
          g.moveTo(cx + Math.cos(s.a) * from, cy + Math.sin(s.a) * from);
          g.lineTo(cx + Math.cos(s.a) * s.r, cy + Math.sin(s.a) * s.r);
          g.stroke();
        }
        const k = step.stars;
        for (const s of stars) {
          const r = s.fr * (0.1 + 0.9 * k);
          const x = cx + Math.cos(s.ang) * r;
          const y = cy + Math.sin(s.ang) * r;
          const px = cx + Math.cos(s.ang) * s.pr;
          const py = cy + Math.sin(s.ang) * s.pr;
          s.pr = r;
          g.strokeStyle = `rgba(${INK},${s.alpha * k})`;
          g.lineWidth = s.size;
          g.beginPath();
          g.moveTo(px, py);
          g.lineTo(x, y);
          g.stroke();
        }
        if (step.done) {
          stop();
          return;
        }
        raf = requestAnimationFrame(draw);
      } catch {
        stop();
      }
    };

    const onKey = (event) => {
      if (event.key === "Escape") stop();
    };
    const onReduce = () => {
      if (reduceMq.matches) stop();
    };
    const onVis = () => {
      if (document.hidden || stopped) {
        cancelAnimationFrame(raf);
        return;
      }
      arm();
      raf = requestAnimationFrame(draw);
    };

    document.addEventListener("keydown", onKey);
    reduceMq.addEventListener("change", onReduce);
    document.addEventListener("visibilitychange", onVis);
    skipRef.current?.focus({ preventScroll: true });
    if (!document.hidden) {
      arm();
      raf = requestAnimationFrame(draw);
    }

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(safety);
      root.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
      reduceMq.removeEventListener("change", onReduce);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [on]);

  if (!on) return null;

  return (
    <div className="al-warp">
      <canvas ref={canvasRef} aria-hidden="true" />
      <button ref={skipRef} type="button" className="al-warp-skip" onClick={() => setOn(false)}>
        Skip
      </button>
    </div>
  );
}
