/** Words the stretch cursor is allowed to say. See the redesign spec. */
export const CURSOR_REST_MS = 600;

const TEXT_TYPE = new Set(["text", "email", "search", "url", "tel", "password", "number"]);

export function cursorEnabled({ fine, reduce }) {
  return Boolean(fine) && !reduce;
}

/** A text field keeps the I-beam. Range and the other inputs are dragged. */
export function isTextControl(tag, type) {
  if (tag === "TEXTAREA") return true;
  if (tag !== "INPUT") return false;
  const name = String(type == null || type === "" ? "text" : type).toLowerCase();
  return TEXT_TYPE.has(name);
}

/** True while the viewport is still in the top half of the first screen. */
export function onFirstScreen(scrollY, height) {
  return height > 0 && scrollY < height * 0.5;
}

/**
 * Label for the control under the pointer.
 * `hit` is null on empty page, `{ textField: true }` over a text field, or
 * `{ tag, text, expanded, open }` for a clickable control.
 * `expanded` is the aria-expanded value, or null when the attribute is absent.
 * `open` is for a native summary (this site's disclosure; the mock used aria-expanded).
 */
export function cursorLabel(hit, { onSky = false, resting = false } = {}) {
  if (!hit) return onSky && resting ? "Drag" : "";
  if (hit.textField) return "";
  const text = (hit.text || "").trim();
  if (hit.tag === "INPUT") return "Drag";
  if (hit.tag === "A") return "Open";
  if (/^Back/.test(text)) return "Back";
  // The menu's Close control has no aria-expanded; the mock never had that button.
  if (/^Close/.test(text)) return "Close";
  if (hit.tag === "SUMMARY") return hit.open ? "Close" : "Show";
  if (hit.expanded === "true") return "Close";
  if (hit.expanded != null) return "Show";
  if (text === "Software" || text === "Hardware") return "Switch";
  return "Go";
}
