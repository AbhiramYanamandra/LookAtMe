"use client";

import { useEffect, useRef } from "react";
import { useSide } from "@/components/site/SideSwitch";
import { LABELS, LINES, placeSky, skyCaption, twinkle } from "@/lib/sky";

const TAIL_MS = 450;
const HOUR = 3600e3;

function drawStar(ctx, x, y, radius, ink, alpha) {
  const halo = ctx.createRadialGradient(x, y, 0, x, y, radius * 0.5);
  const core = (ink.startsWith("21") ? 0.1 : 0.4) * alpha;
  halo.addColorStop(0, `rgba(${ink},${core})`);
  halo.addColorStop(1, `rgba(${ink},0)`);
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(x, y, radius * 0.5, 0, Math.PI * 2);
  ctx.fill();
  const length = radius * (0.6 + 0.4 * alpha);
  for (const [dx, dy] of [[1, 0], [0, 1]]) {
    const ray = ctx.createLinearGradient(x - dx * length, y - dy * length, x + dx * length, y + dy * length);
    ray.addColorStop(0, `rgba(${ink},0)`);
    ray.addColorStop(0.5, `rgba(${ink},${alpha})`);
    ray.addColorStop(1, `rgba(${ink},0)`);
    ctx.fillStyle = ray;
    ctx.fillRect(x - (dx ? length : 0.4), y - (dy ? length : 0.4), dx ? length * 2 : 0.8, dy ? length * 2 : 0.8);
  }
}

function drawComet(ctx, tail, now) {
  ctx.save();
  ctx.lineCap = "round";
  for (let i = 1; i < tail.length; i++) {
    const a = tail[i - 1];
    const b = tail[i];
    const life = 1 - (now - b.t) / TAIL_MS;
    if (life <= 0) continue;
    ctx.strokeStyle = `rgba(255,214,160,${0.75 * life})`;
    ctx.lineWidth = 0.5 + 2.5 * life;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.stroke();
  }
  const head = tail[tail.length - 1];
  const headLife = head ? 1 - (now - head.t) / TAIL_MS : 0;
  if (headLife > 0) {
    const glow = ctx.createRadialGradient(head.x, head.y, 0, head.x, head.y, 10);
    glow.addColorStop(0, `rgba(255,236,205,${headLife})`);
    glow.addColorStop(1, "rgba(255,214,160,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(head.x - 10, head.y - 10, 20, 20);
  }
  ctx.restore();
}

function fit(canvas) {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(1, Math.round(width * dpr));
  const h = Math.max(1, Math.round(height * dpr));
  if (canvas.width !== w || canvas.height !== h) {
    canvas.width = w;
    canvas.height = h;
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width, height };
}

/**
 * The sky behind the hero. Software twinkles and takes a drag or a long
 * exposure. Hardware turns the planisphere once, then holds.
 * shortcut: the sky stays in the hero, as composed; a page-wide sky waits until one canvas owns it.
 */
export function SkyCanvas() {
  const side = useSide();
  const ref = useRef(null);
  const labelRef = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const label = labelRef.current;
    if (!canvas || !label) return undefined;
    const hardware = side === "hardware";
    const reduceMq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let reduce = reduceMq.matches;
    let offset = 0;
    let drag = null;
    let holdT = 0;
    let trailing = false;
    let raf = 0;
    let running = false;
    let stepFn = null;
    let tail = [];
    let lastOpts = {};

    const showLabel = (hours) => {
      const text = skyCaption(Date.now(), hours, hardware);
      if (label.textContent !== text) label.textContent = text;
      label.classList.toggle("is-wound", Math.abs(hours) > 0.02);
    };

    const draw = (opts = {}) => {
      lastOpts = opts;
      const { ctx, width, height } = fit(canvas);
      if (width < 2 || height < 2) return;
      const hours = opts.hours != null ? opts.hours : offset;
      const ink = hardware ? "21,18,14" : "236,234,229";
      const serif = getComputedStyle(canvas).fontFamily;
      if (opts.trail) {
        ctx.fillStyle = "rgba(10,11,12,0.04)";
        ctx.fillRect(0, 0, width, height);
      } else if (hardware) ctx.clearRect(0, 0, width, height);
      else {
        ctx.fillStyle = "#0a0b0c";
        ctx.fillRect(0, 0, width, height);
      }

      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.hypot(width, height) / 2;
      ctx.lineWidth = 1;
      if (hardware && !opts.trail) {
        ctx.strokeStyle = `rgba(${ink},0.14)`;
        for (const r of [(radius * 2) / 3, radius / 3]) {
          ctx.beginPath();
          ctx.arc(cx, cy, r, 0, Math.PI * 2);
          ctx.stroke();
        }
        for (let i = 0; i < 8; i++) {
          const dx = Math.sin((i * Math.PI) / 4);
          const dy = -Math.cos((i * Math.PI) / 4);
          ctx.beginPath();
          ctx.moveTo(cx + (dx * radius) / 3, cy + (dy * radius) / 3);
          ctx.lineTo(cx + dx * radius, cy + dy * radius);
          ctx.stroke();
        }
        ctx.fillStyle = `rgba(${ink},0.5)`;
        ctx.font = `italic 18px ${serif}`;
        for (const [name, dx, dy] of [["N", 0, -1], ["S", 0, 1], ["E", -1, 0], ["W", 1, 0]]) {
          ctx.fillText(name, cx + (dx * radius * 2) / 3 - 5, cy + (dy * radius * 2) / 3 + 6);
        }
      }

      const points = placeSky(width, height, Date.now() + hours * HOUR);
      if (!opts.trail) {
        ctx.strokeStyle = `rgba(${ink},${hardware ? 0.3 : 0.16})`;
        for (const [a, b] of LINES) {
          if (!points[a] || !points[b]) continue;
          ctx.beginPath();
          ctx.moveTo(points[a].x, points[a].y);
          ctx.lineTo(points[b].x, points[b].y);
          ctx.stroke();
        }
      }
      const tw = opts.twinkle || 0;
      for (const star of Object.values(points)) {
        if (opts.trail) {
          ctx.fillStyle = `rgba(${ink},${star.alpha})`;
          ctx.beginPath();
          ctx.arc(star.x, star.y, 0.9, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        const g = tw ? twinkle(tw, star.alt, star.x, star.y) : 0;
        ctx.fillStyle = `rgba(${ink},${Math.min(1, star.alpha + g * 0.4)})`;
        ctx.beginPath();
        ctx.arc(star.x, star.y, star.size * (1 + g * 0.25), 0, Math.PI * 2);
        ctx.fill();
        if (g > 0.02) drawStar(ctx, star.x, star.y, 14 + star.size * 7, ink, g * 0.85);
      }
      if (hardware && !opts.trail) {
        ctx.fillStyle = `rgba(${ink},0.65)`;
        ctx.font = `italic 20px ${serif}`;
        for (const [name, text] of Object.entries(LABELS)) {
          if (points[name]) ctx.fillText(text, points[name].x + 10, points[name].y + 22);
        }
      }
      if (!hardware && !opts.trail && !reduce) {
        const now = performance.now();
        tail = tail.filter((p) => now - p.t < TAIL_MS);
        if (tail.length) drawComet(ctx, tail, now);
      }
    };

    // A hidden tab keeps stepFn and schedules nothing until it is visible again.
    const loop = (fn) => {
      cancelAnimationFrame(raf);
      stepFn = fn;
      const step = (now) => {
        if (document.hidden) {
          running = false;
          return;
        }
        if (fn(now) === false) {
          running = false;
          stepFn = null;
          return;
        }
        if (stepFn !== fn) return;
        running = true;
        raf = requestAnimationFrame(step);
      };
      if (document.hidden) {
        running = false;
        return;
      }
      running = true;
      raf = requestAnimationFrame(step);
    };

    const idle = () => {
      if (reduce) {
        cancelAnimationFrame(raf);
        running = false;
        stepFn = null;
        tail = [];
        draw({ hours: offset });
        showLabel(offset);
        return;
      }
      loop((now) => {
        draw({ twinkle: now / 1000 });
        showLabel(offset);
      });
    };

    const intro = () => {
      offset = 0;
      tail = [];
      canvas.classList.remove("is-drag");
      showLabel(0);
      if (reduce || !hardware) {
        idle();
        return;
      }
      let t0 = 0;
      loop((now) => {
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / 2600);
        const e = 1 - (1 - p) ** 3;
        draw({ hours: -6 * (1 - e) });
        if (p >= 1) idle();
      });
    };

    const trails = () => {
      trailing = true;
      let hours = 0;
      let last = 0;
      loop((now) => {
        if (!trailing) return false;
        if (!last) last = now;
        hours += ((now - last) / 1000) * 2.5;
        last = now;
        draw({ hours, trail: true });
        showLabel(hours);
      });
    };

    const spring = (from) => {
      if (reduce || from === 0) {
        offset = 0;
        idle();
        return;
      }
      let t0 = 0;
      loop((now) => {
        if (!t0) t0 = now;
        const p = Math.min(1, (now - t0) / 700);
        const e = 1 - (1 - p) ** 3 * Math.cos(p * Math.PI * 0.5);
        offset = from * (1 - e);
        draw();
        showLabel(offset);
        if (p >= 1) {
          offset = 0;
          idle();
        }
      });
    };

    const onDown = (e) => {
      if (e.button !== 0) return;
      drag = { x: e.clientX, start: offset, moved: false };
      try { canvas.setPointerCapture(e.pointerId); } catch { /* The gesture still works without capture. */ }
      clearTimeout(holdT);
      if (!hardware && !reduce) {
        holdT = setTimeout(() => {
          if (drag && !drag.moved) trails();
        }, 500);
      }
      canvas.classList.add("is-drag");
    };

    const onMove = (e) => {
      if (!hardware && !reduce && !trailing) {
        const rect = canvas.getBoundingClientRect();
        tail.push({ x: e.clientX - rect.left, y: e.clientY - rect.top, t: performance.now() });
        if (!running) draw({ hours: offset });
      }
      if (!drag || trailing) return;
      const dx = e.clientX - drag.x;
      if (Math.abs(dx) > 4) drag.moved = true;
      if (!drag.moved) return;
      offset = drag.start + dx / 90;
      cancelAnimationFrame(raf);
      running = false;
      stepFn = null;
      draw({ hours: offset });
      showLabel(offset);
    };

    const onUp = () => {
      clearTimeout(holdT);
      canvas.classList.remove("is-drag");
      if (!drag) return;
      const moved = drag.moved;
      drag = null;
      const wasTrailing = trailing;
      trailing = false;
      // A click leaves the turn or the twinkle running.
      if (!moved && !wasTrailing) return;
      spring(offset);
    };

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        running = false;
        return;
      }
      if (stepFn) loop(stepFn);
      else draw(lastOpts);
    };

    const onReduce = () => {
      reduce = reduceMq.matches;
      clearTimeout(holdT);
      drag = null;
      trailing = false;
      offset = 0;
      canvas.classList.remove("is-drag");
      intro();
    };

    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    document.addEventListener("visibilitychange", onVis);
    reduceMq.addEventListener("change", onReduce);
    const observer = new ResizeObserver(() => draw(lastOpts));
    observer.observe(canvas);
    document.fonts?.load(`italic 20px ${getComputedStyle(canvas).fontFamily}`)?.then(() => draw(lastOpts), () => {});
    const clockT = setInterval(() => {
      if (!running && !document.hidden) {
        draw({ hours: offset });
        showLabel(offset);
      }
    }, 60000);
    intro();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(holdT);
      clearInterval(clockT);
      observer.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      document.removeEventListener("visibilitychange", onVis);
      reduceMq.removeEventListener("change", onReduce);
    };
  }, [side]);

  return (
    <>
      <canvas ref={ref} className="al-sky" data-cursor="drag" aria-hidden="true" />
      <span ref={labelRef} className="al-sky-time" />
    </>
  );
}
