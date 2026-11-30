/** Scroll distance, in px, that each featured project holds the pinned stage. */
export const WORK_STEP = 760;

/**
 * Which project the pin is showing, and how far through that project's stretch.
 * `local` is the scroll distance past the stage top. Values outside the pin
 * clamp to the ends, so engaging and releasing the pin does not jump the pose.
 * Reduced motion keeps the settled pose (q = 0.5) while the project still changes.
 */
export function stageProgress(local, count, step = WORK_STEP, reduce = false) {
  if (count < 1 || step <= 0) return { index: 0, q: 0 };
  const span = count * step;
  const held = Math.min(Math.max(local, 0), span);
  const index = Math.min(count - 1, Math.floor(held / step));
  const q = reduce ? 0.5 : Math.min(1, (held - index * step) / step);
  return { index, q };
}

/** Scroll offset from the stage top where project `index` is fully settled. */
export function jumpOffset(index, step = WORK_STEP) {
  return index * step + step / 2;
}

/** Device spring for a progress `q` in 0..1. Settled at 0.5. */
export function stagePose(q) {
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const inK = clamp(q / 0.18);
  const outK = clamp((q - 0.82) / 0.18);
  const ease = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  return {
    scale: 0.82 + 0.18 * ease(inK) - 0.1 * outK,
    rotate: (1 - inK) * -8 + outK * 6,
    y: outK * -60,
    opacity: 1 - outK * 0.9,
    copy: inK * (1 - outK),
  };
}
