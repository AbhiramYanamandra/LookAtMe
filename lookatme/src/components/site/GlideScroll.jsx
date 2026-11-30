"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import {
  GLIDE_DURATION_S,
  MAGNET_DURATION_S,
  MAGNET_REST_MS,
  chooseMagnetTarget,
  easeGlide,
  easeInOut,
} from "@/lib/magnet";

let lenis = null;

/** Glide to a document offset, or use the browser when the glide is off. */
export function glideTo(top) {
  if (lenis) {
    lenis.scrollTo(top);
    return;
  }
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: reduce ? "auto" : "smooth" });
}

function screenTops() {
  const tops = [];
  const y = window.scrollY;
  for (const el of document.querySelectorAll("[data-magnet]")) {
    if (el.getClientRects().length === 0) continue;
    tops.push(Math.round(el.getBoundingClientRect().top + y));
  }
  return tops;
}

function insideLock(event) {
  const node = event.target instanceof Element ? event.target : event.target?.parentElement;
  return !!node?.closest("[data-scroll-lock]");
}

/**
 * Wheel glide, and a magnet that eases onto a `data-magnet` screen only when
 * the glide is about to stop close to it. Touch and reduced motion stay native.
 * A case study sets `data-scroll-lock` on its scroller so that wheel does not
 * move the page.
 */
export function GlideScroll() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    let wait = 0;

    const onVirtual = ({ event }) => {
      if (event.type !== "wheel" || insideLock(event)) return;
      window.clearTimeout(wait);
      wait = window.setTimeout(() => {
        if (!lenis) return;
        const next = chooseMagnetTarget(screenTops(), lenis.targetScroll, window.innerHeight);
        if (next == null) return;
        lenis.scrollTo(next, { duration: MAGNET_DURATION_S, easing: easeInOut });
      }, MAGNET_REST_MS);
    };

    // Lenis would animate the hash and the browser would jump there as well.
    const onAnchor = (event) => {
      if (!lenis || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
      if (!link || (link.target && link.target !== "_self")) return;
      let url;
      try {
        url = new URL(link.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin || url.pathname !== location.pathname || url.hash.length < 2) return;
      const el = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!el) return;
      event.preventDefault();
      history.pushState(null, "", url.hash);
      glideTo(Math.round(el.getBoundingClientRect().top + window.scrollY));
    };

    const start = () => {
      if (media.matches || lenis) return;
      lenis = new Lenis({
        duration: GLIDE_DURATION_S,
        easing: easeGlide,
        syncTouch: false,
        autoRaf: true,
        prevent: (node) => node.hasAttribute("data-scroll-lock"),
      });
      lenis.on("virtual-scroll", onVirtual);
      document.addEventListener("click", onAnchor, true);
    };

    const stop = () => {
      window.clearTimeout(wait);
      document.removeEventListener("click", onAnchor, true);
      lenis?.destroy();
      lenis = null;
    };

    const onReduce = () => {
      stop();
      start();
    };

    start();
    media.addEventListener("change", onReduce);
    return () => {
      media.removeEventListener("change", onReduce);
      stop();
    };
  }, []);

  return null;
}
