/**
 * Which side of the site a visitor sees. The value lives on
 * <html data-side="software|hardware">; styles/theme.css reads it.
 */
export const SIDES = ["software", "hardware"];
export const SIDE_KEY = "side";
export const SIDE_BG = { software: "#0a0b0c", hardware: "#e9e4da" };

/**
 * The stored choice wins. Without one, a project page in `hardwareSlugs` is
 * hardware and everything else is software.
 * Self-contained: its source is also inlined into the pre-paint script.
 */
export function resolveSide(stored, pathname, hardwareSlugs) {
  if (stored === "software" || stored === "hardware") return stored;
  const match = /^\/projects\/([^/]+)\/?$/.exec(pathname);
  return match && hardwareSlugs.includes(match[1]) ? "hardware" : "software";
}
