/**
 * Opens a case study over the current page.
 *
 * Work stages and the cursor call `openCaseStudy(slug, trigger)`.
 * `trigger` is focused again when the study closes. A plain link to
 * `/projects/[slug]` already calls this. Returns false if the router
 * is not mounted yet, so the link can navigate on its own.
 */

const DOT = ".al-racing-dot";
const CIRCLE_MS = 650;
const CIRCLE_LEAD_MS = 120;

export const CIRCLE_CLOSE_MS = CIRCLE_MS + CIRCLE_LEAD_MS + 30;

let navigate = null;
let closeStudy = null;
let backButton = null;
let pending = null;
let place = null;
let fadeHold = false;

export function circleOrigin(rect, viewport) {
  if (rect && rect.width > 0 && rect.height > 0) {
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }
  // shortcut: pages without the racing line grow from the viewport centre
  return { x: viewport.width / 2, y: viewport.height / 2 };
}

/** Pixel radius that covers the viewport from the dot. px on both ends so the clip can interpolate. */
export function coverRadius(origin, viewport) {
  const { x, y } = origin;
  const { width, height } = viewport;
  return Math.ceil(Math.max(
    Math.hypot(x, y),
    Math.hypot(width - x, y),
    Math.hypot(x, height - y),
    Math.hypot(width - x, height - y),
  ));
}

/**
 * phase "shut" is the painted start (no transition, so the next change can run).
 * "open" grows the circle. "close" shrinks it. Reduced motion returns null.
 */
export function circleMotion(phase, reduce, radiusPx) {
  if (reduce) return null;
  const open = phase === "open";
  const animate = phase === "open" || phase === "close";
  return {
    radius: open ? `${radiusPx}px` : "0px",
    transition: animate ? `clip-path ${CIRCLE_MS}ms cubic-bezier(.76,0,.24,1)` : "none",
    amberDelay: phase === "close" ? `${CIRCLE_LEAD_MS}ms` : "0s",
    pageDelay: phase === "open" ? `${CIRCLE_LEAD_MS}ms` : "0s",
  };
}

/** Slug for an in-site case study link, or null. */
export function caseStudySlug(href, origin) {
  if (typeof href !== "string" || href === "") return null;
  let url;
  try {
    url = new URL(href, origin);
  } catch {
    return null;
  }
  if (url.origin !== origin) return null;
  const match = url.pathname.match(/^\/projects\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export function bindCaseStudyNavigate(fn) {
  navigate = fn;
  return () => {
    if (navigate === fn) navigate = null;
  };
}

export function bindCaseStudyClose(fn) {
  closeStudy = fn;
  return () => {
    if (closeStudy === fn) closeStudy = null;
  };
}

export function closeCaseStudy() {
  closeStudy?.();
}

export function registerCaseStudyBack(node) {
  backButton = node;
  return () => {
    if (backButton === node) backButton = null;
  };
}

export function focusCaseStudyBack() {
  backButton?.focus({ preventScroll: true });
}

export function openCaseStudy(slug, trigger) {
  if (!slug || typeof navigate !== "function") return false;
  const rect = document.querySelector(DOT)?.getBoundingClientRect() ?? null;
  pending = {
    slug,
    origin: circleOrigin(rect, { width: window.innerWidth, height: window.innerHeight }),
    reduce: window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  };
  place = {
    x: window.scrollX,
    y: window.scrollY,
    trigger: trigger || null,
    href: trigger?.getAttribute?.("href") || null,
  };
  fadeHold = true;
  navigate(slug);
  return true;
}

export function readPendingCaseStudy(slug) {
  if (!pending || pending.slug !== slug) return null;
  return pending;
}

export function caseStudyPlace() {
  return place;
}

function focusReturnTarget(trigger, href) {
  const candidates = [];
  if (trigger?.isConnected) candidates.push(trigger);
  if (href) {
    for (const node of document.querySelectorAll("a[href]")) {
      if (node.getAttribute("href") === href && node.getClientRects().length) candidates.push(node);
    }
  }
  for (const node of candidates) {
    node.focus({ preventScroll: true });
    if (document.activeElement === node) return true;
  }
  return false;
}

export function restoreCaseStudyPlace(attempt = 0) {
  if (!place) return;
  // Unmount cleanup can run while the dialog node is still in the document.
  if (document.querySelector("[data-case-open]")) {
    if (attempt < 12) setTimeout(() => restoreCaseStudyPlace(attempt + 1), 40);
    return;
  }
  const saved = place;
  const root = document.documentElement;
  const previous = root.style.scrollBehavior;
  root.style.scrollBehavior = "auto";
  window.scrollTo(saved.x, saved.y);
  root.style.scrollBehavior = previous;
  const landed = focusReturnTarget(saved.trigger, saved.href);
  if (!saved.watched) {
    saved.watched = true;
    const guard = (event) => {
      if (document.querySelector("[data-case-open]")) return;
      if (event.target !== document.body && event.target !== document.documentElement) return;
      focusReturnTarget(saved.trigger, saved.href);
      const scrolling = document.documentElement;
      const prior = scrolling.style.scrollBehavior;
      scrolling.style.scrollBehavior = "auto";
      window.scrollTo(saved.x, saved.y);
      scrolling.style.scrollBehavior = prior;
    };
    document.addEventListener("focusin", guard, true);
    setTimeout(() => document.removeEventListener("focusin", guard, true), 1000);
  }
  if (!landed && attempt < 12) {
    setTimeout(() => restoreCaseStudyPlace(attempt + 1), 40);
    return;
  }
  place = null;
}

export function holdPageFade() {
  fadeHold = true;
}

export function takePageFade() {
  const held = fadeHold;
  fadeHold = false;
  return held;
}
