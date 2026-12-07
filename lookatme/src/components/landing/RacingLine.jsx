"use client";

import { useEffect, useState } from "react";
import {
  EMPTY_LAP,
  LAP_BINS,
  LAP_KEY,
  LAP_SECTORS,
  activeSector,
  lapReached,
  lapRecord,
  publishLap,
  racingPath,
  sampleBins,
  spineHeight,
  spineProgress,
  trackPosition,
  waveX,
} from "@/lib/lap";
import "@/styles/racing.css";

function scrollTop() {
  const scroller = document.scrollingElement;
  return scroller ? scroller.scrollTop : window.scrollY;
}

function geometry() {
  const scroller = document.scrollingElement || document.documentElement;
  const viewport = scroller.clientHeight;
  const y = scrollTop();
  // The in-flow page, not scrollHeight: the line is absolute and must not lengthen itself.
  const end = document.querySelector(".al-footer") || document.querySelector("main");
  const total = end ? end.getBoundingClientRect().bottom + y : scroller.scrollHeight;
  const tops = {};
  for (const id of LAP_SECTORS) {
    const node = document.getElementById(id);
    tops[id] = node ? node.getBoundingClientRect().top + y : null;
  }
  return { viewport, total, scrollHeight: scroller.scrollHeight, y, top: viewport, height: spineHeight(total, viewport), tops };
}

function remember(times, bins) {
  const record = lapRecord(times, bins);
  if (!record) return;
  try {
    localStorage.setItem(LAP_KEY, JSON.stringify(record));
  } catch {
    // Storage can be blocked. The lap still finishes on screen.
  }
}

/** The wave and the dot. Sector times are published for the landing navigation. */
export function RacingLine() {
  const [spine, setSpine] = useState(null);

  useEffect(() => {
    const times = { praxis: null, background: null, contact: null };
    let bins = new Array(LAP_BINS).fill(null);
    let lastB = null;
    let lastY = scrollTop();
    let lastTick = performance.now();
    let active = null;
    let finished = false;
    let raf = 0;
    let pathH = -1;
    let pathD = "";
    let drawn = "";
    let published = "";

    const publish = () => {
      const signature = active + "|" + times.praxis + "|" + times.background + "|" + times.contact;
      if (signature === published) return;
      published = signature;
      // The contact chart draws this trace. The wave above is unchanged.
      publishLap({ times: { ...times }, active, bins: bins.slice() });
    };

    const draw = () => {
      const { viewport, top, height, y, scrollHeight } = geometry();
      if (height !== pathH) {
        pathH = height;
        pathD = racingPath(height);
      }
      const along = spineProgress(y, viewport, top, height, scrollHeight - viewport) * height;
      const nextKey = top + "|" + height + "|" + along.toFixed(1);
      if (nextKey === drawn) return;
      drawn = nextKey;
      setSpine({ top, height, along, lit: Math.max(1, along), d: pathD, x: waveX(along), y: top + along });
    };

    const place = () => {
      raf = 0;
      const { viewport, tops, y } = geometry();
      active = activeSector(y + viewport / 2, tops);
      draw();
      publish();
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(place);
    };

    const timer = setInterval(() => {
      const now = performance.now();
      const dt = now - lastTick;
      lastTick = now;
      const geo = geometry();
      active = activeSector(geo.y + geo.viewport / 2, geo.tops);
      if (!finished && dt > 0) {
        if (active) times[active] = (times[active] || 0) + dt;
        const speed = (Math.abs(geo.y - lastY) / dt) * 1000;
        lastY = geo.y;
        const pos = geo.tops.praxis == null ? null : trackPosition(geo.y, geo.viewport, geo.tops.praxis, geo.total);
        const sampled = sampleBins(bins, lastB, pos, speed);
        bins = sampled.bins;
        lastB = sampled.lastB;
        // A phone browser's toolbar can keep the page a little short of its end.
        const slack = window.matchMedia("(max-width: 700px)").matches ? 120 : 4;
        if (lapReached(active, geo.y, geo.viewport, geo.scrollHeight, slack)) {
          finished = true;
          remember(times, bins);
        }
      }
      draw();
      publish();
    }, 100);

    const save = () => remember(times, bins);

    place();
    document.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    window.addEventListener("pagehide", save);
    const observer = new ResizeObserver(onScroll);
    observer.observe(document.body);

    return () => {
      save();
      cancelAnimationFrame(raf);
      clearInterval(timer);
      observer.disconnect();
      document.removeEventListener("scroll", onScroll);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.removeEventListener("pagehide", save);
      publishLap(EMPTY_LAP);
    };
  }, []);

  if (!spine) return null;

  return (
    <div className="al-racing" aria-hidden="true">
      <svg className="al-racing-base" width="72" height={spine.height} viewBox={`0 0 72 ${spine.height}`} style={{ top: spine.top }}>
        <path d={spine.d} />
      </svg>
      <svg className="al-racing-lit" width="72" height={spine.lit} viewBox={`0 0 72 ${spine.lit}`} style={{ top: spine.top }}>
        <path d={spine.d} />
      </svg>
      {/* No dot before the lap starts: it would peek over the bottom of the first screen. */}
      {spine.along > 0 && <span className="al-racing-dot" style={{ left: spine.x, top: spine.y }} />}
    </div>
  );
}
