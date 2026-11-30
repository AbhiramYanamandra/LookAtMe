"use client";

import { useEffect, useRef, useState } from "react";
import { useSide } from "@/components/site/SideSwitch";
import { LABELS, LINES, placeSky } from "@/lib/sky";

function drawSky(canvas, hardware, time) {
  const { width, height } = canvas.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * dpr);
  canvas.height = Math.round(height * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  const ink = hardware ? "21,18,14" : "236,234,229";
  const serif = getComputedStyle(canvas).fontFamily;
  const points = placeSky(width, height, time);
  const line = (x1, y1, x2, y2) => {
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  };
  ctx.lineWidth = 1;

  if (hardware) {
    // Planisphere furniture: altitude rings at 30 and 60 degrees and compass ticks.
    const cx = width / 2;
    const cy = height / 2;
    const radius = Math.hypot(width, height) / 2;
    ctx.strokeStyle = `rgba(${ink},0.14)`;
    for (const r of [(radius * 2) / 3, radius / 3]) {
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const dx = Math.sin((i * Math.PI) / 4);
      const dy = -Math.cos((i * Math.PI) / 4);
      line(cx + (dx * radius) / 3, cy + (dy * radius) / 3, cx + dx * radius, cy + dy * radius);
    }
    ctx.fillStyle = `rgba(${ink},0.5)`;
    ctx.font = `italic 18px ${serif}`;
    for (const [label, dx, dy] of [["N", 0, -1], ["S", 0, 1], ["E", -1, 0], ["W", 1, 0]]) {
      ctx.fillText(label, cx + (dx * radius * 2) / 3 - 5, cy + (dy * radius * 2) / 3 + 6);
    }
  }

  ctx.strokeStyle = `rgba(${ink},${hardware ? 0.3 : 0.16})`;
  for (const [a, b] of LINES) {
    if (points[a] && points[b]) line(points[a].x, points[a].y, points[b].x, points[b].y);
  }
  for (const { x, y, size, alpha } of Object.values(points)) {
    ctx.fillStyle = `rgba(${ink},${alpha})`;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  }
  if (hardware) {
    ctx.fillStyle = `rgba(${ink},0.65)`;
    ctx.font = `italic 20px ${serif}`;
    for (const [name, label] of Object.entries(LABELS)) {
      if (points[name]) ctx.fillText(label, points[name].x + 10, points[name].y + 22);
    }
  }
}

const clock = new Intl.DateTimeFormat("en-AU", { hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Australia/Sydney" });

/**
 * The sky behind the hero as it is when the page loads: stars on the software
 * side, a printed planisphere on the hardware side. It does not move yet.
 */
export function SkyCanvas() {
  const side = useSide();
  const ref = useRef(null);
  // Set on the client: the server cannot know the visitor's moment.
  const [time, setTime] = useState(null);

  useEffect(() => setTime(Date.now()), []);

  useEffect(() => {
    if (time === null) return undefined;
    const canvas = ref.current;
    const draw = () => drawSky(canvas, side === "hardware", time);
    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    // Canvas text does not redraw itself when its font arrives.
    document.fonts?.load(`italic 20px ${getComputedStyle(canvas).fontFamily}`).then(draw, () => {});
    return () => observer.disconnect();
  }, [side, time]);

  return (
    <>
      <canvas ref={ref} className="al-sky" aria-hidden="true" />
      <span className="al-sky-time">{time === null ? "" : `Sky over Sydney, ${clock.format(time)}`}</span>
    </>
  );
}
