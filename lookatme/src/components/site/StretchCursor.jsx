"use client";

import { useEffect, useRef } from "react";
import { CURSOR_REST_MS, cursorEnabled, cursorLabel, isTextControl, onFirstScreen } from "@/lib/cursor";
import "@/styles/cursor.css";

const HIT = "a, button, summary, label, input, textarea";

function readHit(node) {
  if (!node || node.nodeType !== 1) return { hit: null, sky: false };
  const editable = node.isContentEditable || node.closest?.("[contenteditable='true']");
  const el = node.closest?.(HIT) || null;
  const field = editable || (el && isTextControl(el.tagName, el.getAttribute("type")));
  if (field) return { hit: { textField: true }, sky: false };
  if (!el) return { hit: null, sky: Boolean(node.closest?.("[data-cursor='drag']")) };
  return {
    sky: false,
    hit: {
      tag: el.tagName,
      text: el.textContent,
      expanded: el.hasAttribute("aria-expanded") ? el.getAttribute("aria-expanded") : null,
      open: el.tagName === "SUMMARY" && Boolean(el.parentElement?.open),
    },
  };
}

/**
 * Stretching cursor with a label. Fine pointers only, and never with reduced
 * motion. The dot eases for a few frames after a move, then the loop stops.
 * A resting label is one paint on a timer, so idle and hidden request no frames.
 */
export function StretchCursor() {
  const dotRef = useRef(null);
  const tagRef = useRef(null);

  useEffect(() => {
    const dot = dotRef.current;
    const tag = tagRef.current;
    if (!dot || !tag) return undefined;

    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const root = document.documentElement;
    let enabled = cursorEnabled({ fine: fine.matches, reduce: reduce.matches });
    let mx = 0;
    let my = 0;
    let sx = 0;
    let sy = 0;
    let shown = false;
    let rested = false;
    let lastMove = 0;
    let label = "";
    let raf = 0;
    let restTimer = 0;

    const hide = () => {
      cancelAnimationFrame(raf);
      raf = 0;
      clearTimeout(restTimer);
      shown = false;
      rested = false;
      label = "";
      dot.classList.remove("on", "is-dot");
      tag.classList.remove("on");
      tag.textContent = "";
      root.classList.remove("al-nocur");
    };

    const paint = () => {
      const px = sx;
      const py = sy;
      sx += (mx - sx) * 0.2;
      sy += (my - sy) * 0.2;
      const vx = sx - px;
      const vy = sy - py;
      const { hit, sky } = readHit(document.elementFromPoint(mx, my));
      const text = cursorLabel(hit, {
        onSky: sky,
        resting: rested && onFirstScreen(window.scrollY, window.innerHeight),
      });
      if (hit?.textField) {
        dot.classList.remove("on", "is-dot");
        tag.classList.remove("on");
        label = "";
      } else {
        dot.classList.add("on");
        const marked = text !== "";
        dot.classList.toggle("is-dot", marked);
        const sp = Math.min(Math.hypot(vx, vy) / 28, 1.4);
        dot.style.transform = marked
          ? `translate(${mx}px, ${my}px)`
          : `translate(${sx}px, ${sy}px) rotate(${Math.atan2(vy, vx)}rad) scale(${1 + sp}, ${1 / (1 + sp * 0.55)})`;
        if (text !== label) {
          label = text;
          tag.textContent = text;
          tag.classList.toggle("on", marked);
        }
        tag.style.transform = `translate(${sx + 14}px, ${sy + 14}px)`;
      }
      return Math.hypot(mx - sx, my - sy) < 0.5;
    };

    const arm = () => {
      if (raf || !enabled || document.hidden || !shown) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        if (!enabled || document.hidden || !shown) return;
        if (!paint()) arm();
      });
    };

    const refresh = () => {
      if (!shown || !enabled || document.hidden || raf) return;
      paint();
    };

    const onMove = (event) => {
      if (!enabled || (event.pointerType !== "mouse" && event.pointerType !== "pen")) return;
      mx = event.clientX;
      my = event.clientY;
      lastMove = performance.now();
      if (!shown) {
        sx = mx;
        sy = my;
        shown = true;
        root.classList.add("al-nocur");
      }
      rested = false;
      clearTimeout(restTimer);
      restTimer = setTimeout(() => {
        rested = true;
        refresh();
      }, CURSOR_REST_MS);
      arm();
    };

    const onLeave = (event) => {
      if (event.relatedTarget) return;
      hide();
    };

    const sync = () => {
      enabled = cursorEnabled({ fine: fine.matches, reduce: reduce.matches });
      if (!enabled) hide();
    };

    const onVis = () => {
      if (document.hidden) {
        cancelAnimationFrame(raf);
        raf = 0;
        clearTimeout(restTimer);
        return;
      }
      if (!shown || !enabled) return;
      if (performance.now() - lastMove >= CURSOR_REST_MS) rested = true;
      sx = mx;
      sy = my;
      paint();
    };

    document.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("scroll", refresh, { passive: true, capture: true });
    fine.addEventListener("change", sync);
    reduce.addEventListener("change", sync);
    const observer = new MutationObserver(refresh);
    observer.observe(document.body, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["open", "aria-expanded"],
    });

    return () => {
      hide();
      observer.disconnect();
      document.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("scroll", refresh, { capture: true });
      fine.removeEventListener("change", sync);
      reduce.removeEventListener("change", sync);
    };
  }, []);

  return (
    <>
      <div ref={dotRef} className="al-cursor" aria-hidden="true" />
      <div ref={tagRef} className="al-cursor-tag" aria-hidden="true" />
    </>
  );
}
