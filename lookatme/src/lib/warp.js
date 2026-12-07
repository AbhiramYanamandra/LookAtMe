/** Timing for the software arrival. `p` runs from 0 to 1 across {@link WARP_MS}. */
export const WARP_MS = 1800;

/**
 * Streaks are fastest at the start and gone at the end. The real stars
 * ease out from 30% of the way through, matching the approved intro.
 */
export function warpFrame(p) {
  const t = p < 0 ? 0 : p > 1 ? 1 : p;
  const opened = t < 0.3 ? 0 : (t - 0.3) / 0.7;
  return {
    streak: 40 * (1 - t) ** 2,
    streakAlpha: (1 - t) * 0.8,
    stars: 1 - (1 - opened) ** 3,
    done: t >= 1,
  };
}
