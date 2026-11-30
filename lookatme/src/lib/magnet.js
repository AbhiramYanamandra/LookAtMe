/** Feather magnet from the redesign spec, and the approved glide. */
export const MAGNET_REACH = 0.07;
export const MAGNET_REST_MS = 340;
export const MAGNET_DURATION_S = 1.4;
export const GLIDE_DURATION_S = 0.9;

/** Approved glide curve. */
export function easeGlide(t) {
  return Math.min(1, 1.001 - 2 ** (-10 * t));
}

/** Ease in and out. The magnet runs this for MAGNET_DURATION_S. */
export function easeInOut(t) {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
}

/**
 * Screen to ease onto, or null when `glideTarget` is farther than `reach` of
 * the viewport, or already on a screen (within 1px). An equal distance keeps
 * the earlier point.
 */
export function chooseMagnetTarget(points, glideTarget, viewportHeight, reach = MAGNET_REACH) {
  if (!(viewportHeight > 0) || points.length === 0) return null;
  let nearest = points[0];
  let best = Math.abs(nearest - glideTarget);
  for (let i = 1; i < points.length; i += 1) {
    const distance = Math.abs(points[i] - glideTarget);
    if (distance < best) {
      nearest = points[i];
      best = distance;
    }
  }
  if (best <= 1 || best > viewportHeight * reach) return null;
  return nearest;
}
