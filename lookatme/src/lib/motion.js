/**
 * Motion tokens and pure helpers shared by CSS (see globals.css) and the
 * client components. Keep the numbers here and in `:root` in sync.
 */
export const MOTION = {
  press: 100,
  hover: 160,
  grid: 240,
  gridLeave: 100,
  gridEnter: 200,
  reveal: 260,
  page: 260,
  stagger: 40,
  staggerCap: 80,
};

export const EASE_OUT = "cubic-bezier(0.2, 0.7, 0.2, 1)";

/** Stagger delay for the n-th element revealed in one batch (capped). */
export function staggerDelay(index) {
  return Math.min(index * MOTION.stagger, MOTION.staggerCap);
}

/**
 * Whether a click on an anchor should be treated as an internal, animated
 * navigation. Everything else keeps native behaviour untouched.
 */
export function isAnimatedNavigation({ href, target, download, currentPath, currentOrigin, modifiers = {}, button = 0 }) {
  if (button !== 0) return false;
  if (modifiers.metaKey || modifiers.ctrlKey || modifiers.shiftKey || modifiers.altKey) return false;
  if (target && target !== "_self") return false;
  if (download != null && download !== false) return false;
  if (typeof href !== "string" || href === "") return false;
  let url;
  try {
    url = new URL(href, currentOrigin + currentPath);
  } catch {
    return false;
  }
  if (url.origin !== currentOrigin) return false;
  if (!["http:", "https:"].includes(url.protocol)) return false;
  // Same document + hash: normal smooth scrolling.
  if (url.pathname === currentPath && url.hash) return false;
  // Query-only changes (filters/sort) are animated by the grid, not a sweep.
  if (url.pathname === currentPath) return false;
  return true;
}

/** Reading progress through an article, 0 → 1. */
export function readingProgress({ scrollY, viewportHeight, articleTop, articleHeight }) {
  if (articleHeight <= 0) return 0;
  const read = scrollY + viewportHeight - articleTop;
  return Math.max(0, Math.min(1, read / articleHeight));
}
