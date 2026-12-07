/**
 * The landing lap: a wave in page pixels, three sector times, and the
 * record kept in this browser. Values match the approved mockup.
 * Contact (#59) reads LAP_KEY; the case study (#54) reads .al-racing-dot.
 */

export const LAP_BINS = 100;
export const LAP_KEY = "lookatme.lap.v1";
export const LAP_SECTORS = ["praxis", "background", "contact"];

const WAVE_X = 36;
const WAVE_AMP = 14;
const WAVE_PERIOD = 720;
const WAVE_STEP = 24;
const SPINE_END = 24;

export const EMPTY_LAP = {
  times: { praxis: null, background: null, contact: null },
  active: null,
  bins: null,
};

let snapshot = EMPTY_LAP;
const listeners = new Set();

export function getEmptyLap() {
  return EMPTY_LAP;
}

export function getLap() {
  return snapshot;
}

export function subscribeLap(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function publishLap(next) {
  snapshot = next;
  for (const listener of listeners) listener();
}

/** Blank time is an en dash, as in the navigation. */
export function formatLap(ms) {
  if (ms == null) return "–:––.–";
  const seconds = ms / 1000;
  const minutes = Math.floor(seconds / 60);
  return minutes + ":" + (seconds - minutes * 60).toFixed(1).padStart(4, "0");
}

export function waveX(v) {
  return WAVE_X + WAVE_AMP * Math.sin((v * Math.PI) / WAVE_PERIOD);
}

/** Vertices are absolute pixels along the line, so a longer page only adds points. */
export function racingPath(spineH) {
  const height = Math.max(1, spineH);
  let d = "M36 0";
  for (let v = WAVE_STEP; v < height; v += WAVE_STEP) {
    d += "L" + waveX(v).toFixed(1) + " " + v;
  }
  d += "L" + waveX(height).toFixed(1) + " " + height;
  return d;
}

export function spineHeight(total, viewport) {
  return Math.max(1, total - viewport - SPINE_END);
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * 0..1 along the line. The dot rides mid-window, then over the last window of
 * scroll runs ahead so it reaches the end of the line as the page ends.
 */
export function spineProgress(scrollY, viewport, spineTop, spineH, maxScroll) {
  let along = scrollY + viewport / 2 - spineTop;
  if (maxScroll > 0) {
    const short = Math.max(0, spineTop + spineH - viewport / 2 - maxScroll);
    along += short * clamp((scrollY - maxScroll + viewport) / viewport, 0, 1);
  }
  return clamp(along / spineH, 0, 1);
}

/** The sector whose top the middle of the window has reached. */
export function activeSector(mid, tops) {
  if (tops.contact != null && mid >= tops.contact) return "contact";
  if (tops.background != null && mid >= tops.background) return "background";
  if (tops.praxis != null && mid >= tops.praxis) return "praxis";
  return null;
}

export function lapReached(active, scrollY, viewport, scrollHeight, slack = 4) {
  return active === "contact" && scrollY + viewport >= scrollHeight - slack;
}

/** 0..1 along the page from Praxis to the end. Null when the page is too short to time. */
export function trackPosition(scrollY, viewport, sectorTop, total) {
  const length = total - viewport / 2 - sectorTop;
  if (length <= 0) return null;
  return (scrollY + viewport / 2 - sectorTop) / length;
}

/**
 * Writes this tick's speed into bins newly entered. The bin just left is
 * kept, so leaving a slow stretch does not erase it.
 */
export function sampleBins(bins, lastB, pos, speed) {
  if (pos == null || !Number.isFinite(pos) || pos < 0 || pos > 1) return { bins, lastB: null };
  const b = Math.min(LAP_BINS - 1, Math.floor(pos * LAP_BINS));
  const from = lastB == null ? b : lastB;
  const dir = Math.sign(b - from);
  const first = from === b ? b : from + dir;
  for (let i = first; dir >= 0 ? i <= b : i >= b; i += dir || 1) {
    bins[i] = bins[i] == null ? speed : bins[i] * 0.6 + speed * 0.4;
  }
  return { bins, lastB: b };
}

/** Null until the lap has both time on the clock and some of the track driven. */
export function lapRecord(times, bins) {
  const total = LAP_SECTORS.reduce((sum, id) => sum + (times[id] || 0), 0);
  if (!total || !bins.some((value) => value != null)) return null;
  return {
    bins: bins.map((value) => (value == null ? null : Math.round(value))),
    total: Math.round(total),
  };
}

/** A saved lap, or null. Storage is untrusted, and sector splits are not part of the record. */
export function readLap(raw) {
  if (!raw || typeof raw !== "object") return null;
  const { bins, total } = raw;
  if (!Array.isArray(bins) || bins.length !== LAP_BINS || !Number.isFinite(total) || total <= 0) return null;
  const speeds = bins.map((value) => (value == null ? null : value));
  if (speeds.some((value) => value != null && (typeof value !== "number" || !Number.isFinite(value)))) return null;
  return { bins: speeds, total };
}

/** SVG path in a 1000×200 box. A gap is a bin the lap never visited. */
export function tracePath(bins, yMax) {
  const max = yMax > 0 ? yMax : 1;
  let d = "";
  let pen = false;
  bins.forEach((value, index) => {
    if (value == null) {
      pen = false;
      return;
    }
    const x = ((index + 0.5) * 10).toFixed(1);
    const y = (190 - 170 * Math.min(1, value / max)).toFixed(1);
    d += (pen ? "L" : "M") + x + " " + y;
    pen = true;
  });
  return d;
}

/** Runs of visited bins below the cut: where the scroll slowed down. */
export function slowSpans(bins, cut) {
  const spans = [];
  let start = -1;
  for (let index = 0; index <= bins.length; index++) {
    const slow = index < bins.length && bins[index] != null && bins[index] < cut;
    if (slow && start < 0) start = index;
    if (!slow && start >= 0) {
      spans.push({ x: start * 10, w: (index - start) * 10 });
      start = -1;
    }
  }
  return spans;
}
