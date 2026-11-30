"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  CIRCLE_CLOSE_MS,
  bindCaseStudyClose,
  bindCaseStudyNavigate,
  caseStudyPlace,
  caseStudySlug,
  circleMotion,
  circleOrigin,
  coverRadius,
  closeCaseStudy,
  focusCaseStudyBack,
  holdPageFade,
  openCaseStudy,
  readPendingCaseStudy,
  registerCaseStudyBack,
  restoreCaseStudyPlace,
} from "@/lib/case-study-open";
import "@/styles/case-study-open.css";

function plainClick(event) {
  return event.button === 0 && !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey;
}

/** Mounted once so any project link, and openCaseStudy(), can open over the page. */
export function CaseStudyRouter() {
  const router = useRouter();

  useLayoutEffect(() => bindCaseStudyNavigate((slug) => {
    router.push(`/projects/${encodeURIComponent(slug)}`, { scroll: false });
  }), [router]);

  useLayoutEffect(() => {
    const onClick = (event) => {
      if (event.defaultPrevented || !plainClick(event)) return;
      const anchor = event.target.closest?.("a[href]");
      if (!anchor || anchor.target === "_blank" || anchor.hasAttribute("download")) return;
      const slug = caseStudySlug(anchor.getAttribute("href"), window.location.origin);
      if (!slug || !openCaseStudy(slug, anchor)) return;
      event.preventDefault();
    };
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, []);

  return null;
}

export function CaseStudyBack() {
  const ref = useRef(null);
  useLayoutEffect(() => registerCaseStudyBack(ref.current), []);
  return (
    <button ref={ref} type="button" className="cs-back" onClick={() => closeCaseStudy()}>
      Back to the lap
    </button>
  );
}

function clip(origin, motion, delay) {
  return {
    clipPath: `circle(${motion.radius} at ${origin.x}px ${origin.y}px)`,
    transition: motion.transition,
    transitionDelay: delay,
  };
}

function lockScroll(x, y) {
  const body = document.body;
  const html = document.documentElement;
  const previous = html.style.scrollBehavior;
  html.style.scrollBehavior = "auto";
  body.style.position = "fixed";
  body.style.top = `-${y}px`;
  body.style.left = "0";
  body.style.right = "0";
  body.style.width = "100%";
  return () => {
    body.style.position = "";
    body.style.top = "";
    body.style.left = "";
    body.style.right = "";
    body.style.width = "";
    window.scrollTo(x, y);
    html.style.scrollBehavior = previous;
  };
}

function inertExcept(root) {
  const touched = [];
  for (const node of document.body.children) {
    if (!(node instanceof HTMLElement) || node.tagName === "SCRIPT") continue;
    if (!root || node === root || node.contains(root) || node.hasAttribute("inert")) continue;
    node.setAttribute("inert", "");
    touched.push(node);
  }
  return () => {
    for (const node of touched) node.removeAttribute("inert");
  };
}

export function CaseStudyOverlay({ slug, title, children }) {
  const router = useRouter();
  const rootRef = useRef(null);
  const closeTimer = useRef(0);
  const openTimer = useRef(0);
  const closing = useRef(false);
  const [flight, setFlight] = useState(null);
  const [phase, setPhase] = useState("shut");
  const closeRef = useRef(() => {});

  closeRef.current = () => {
    if (closing.current) return;
    closing.current = true;
    holdPageFade();
    window.clearTimeout(openTimer.current);
    if (!flight || flight.reduce || phase !== "open") {
      router.back();
      return;
    }
    setPhase("close");
    closeTimer.current = window.setTimeout(() => router.back(), CIRCLE_CLOSE_MS);
  };

  useLayoutEffect(() => {
    const pending = readPendingCaseStudy(slug);
    const reduce = pending ? pending.reduce : window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const origin = pending
      ? pending.origin
      : circleOrigin(document.querySelector(".al-racing-dot")?.getBoundingClientRect(), {
          width: window.innerWidth,
          height: window.innerHeight,
        });
    setFlight({ origin, reduce });
    if (reduce) {
      setPhase("open");
      return undefined;
    }
    openTimer.current = window.setTimeout(() => {
      if (!closing.current) setPhase("open");
    }, 30);
    return () => window.clearTimeout(openTimer.current);
  }, [slug]);

  useLayoutEffect(() => {
    const saved = caseStudyPlace();
    const unlock = lockScroll(saved?.x ?? window.scrollX, saved?.y ?? window.scrollY);
    const releaseInert = inertExcept(rootRef.current);
    const unbind = bindCaseStudyClose(() => closeRef.current());
    return () => {
      unbind();
      releaseInert();
      unlock();
      window.clearTimeout(closeTimer.current);
      // Browser back unmounts in the same turn as popstate, so restore on every exit.
      setTimeout(() => restoreCaseStudyPlace(), 0);
    };
  }, []);

  useLayoutEffect(() => {
    if (flight) focusCaseStudyBack();
  }, [flight]);

  useEffect(() => {
    const onKey = (event) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeRef.current();
        return;
      }
      if (event.key !== "Tab" || !rootRef.current) return;
      const items = [...rootRef.current.querySelectorAll(
        'a[href], button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onPop = () => holdPageFade();
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", onPop);
    return () => {
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", onPop);
    };
  }, []);

  const motion = flight
    ? circleMotion(phase, flight.reduce, coverRadius(flight.origin, { width: window.innerWidth, height: window.innerHeight }))
    : { radius: "0px", transition: "none", amberDelay: "0s", pageDelay: "0s" };
  const origin = flight?.origin ?? { x: 0, y: 0 };

  return (
    <div
      ref={rootRef}
      className="cs-open"
      data-case-open=""
      role="dialog"
      aria-modal="true"
      aria-label={`${title}, case study`}
    >
      {flight && !flight.reduce && (
        <div aria-hidden="true" className="cs-open-amber" style={clip(origin, motion, motion.amberDelay)} />
      )}
      <div className="cs-open-page" data-scroll-lock="" style={motion ? clip(origin, motion, motion.pageDelay) : undefined}>
        {children}
      </div>
    </div>
  );
}
