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

/**
 * Device pose for a progress `q` in 0..1. Settled at 0.5.
 * `phone` starts tilted back and low, stands up, then slides right as the copy
 * arrives. `x` is in vw, `rise` in vh, `tilt` and `rotate` in degrees.
 * `last` never leaves: it scrolls away with the page.
 */
export function stagePose(q, { kind, last = false } = {}) {
  const clamp = (value) => Math.min(1, Math.max(0, value));
  const smooth = (t) => t * t * (3 - 2 * t);
  const inK = clamp(q / 0.18);
  const outK = last ? 0 : clamp((q - 0.82) / 0.18);
  const ease = (t) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
  const exit = { rotate: outK * 6, y: outK * -60, opacity: 1 - outK * 0.9 };
  const still = { x: 0, rise: 0, tilt: 0, yaw: 0, split: 1 };
  if (kind === "phone") {
    const down = 1 - smooth(clamp(q / 0.3));
    const slide = smooth(clamp((q - 0.26) / 0.2));
    return {
      ...still,
      ...exit,
      scale: 1 + 0.35 * down - 0.1 * outK,
      x: 18 * slide,
      rise: 34 * down,
      tilt: 40 * down,
      copy: slide * (1 - outK),
    };
  }
  // The noisy photo drops in alone, then deals the corrected one out beside it.
  if (kind === "figure") {
    const drop = 1 - ease(clamp(q / 0.2));
    const split = smooth(clamp((q - 0.2) / 0.22));
    return {
      ...still,
      ...exit,
      scale: 1 + 0.12 * (1 - split) - 0.1 * outK,
      rotate: -10 * drop + exit.rotate,
      rise: -60 * drop,
      split,
      copy: split * (1 - outK),
    };
  }
  // The window swings in from the right, like a door closing flat.
  if (kind === "browser") {
    const away = 1 - smooth(clamp(q / 0.34));
    return {
      ...still,
      ...exit,
      scale: 1 - 0.35 * away - 0.1 * outK,
      x: 40 * away,
      yaw: -65 * away,
      copy: smooth(clamp((q - 0.2) / 0.18)) * (1 - outK),
    };
  }
  return {
    ...still,
    ...exit,
    scale: 0.82 + 0.18 * ease(inK) - 0.1 * outK,
    rotate: (1 - inK) * -8 + exit.rotate,
    copy: inK * (1 - outK),
  };
}
