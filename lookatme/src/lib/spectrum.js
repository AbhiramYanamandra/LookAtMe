/**
 * The hardware-to-software spectrum each project sits at a
 * position from 0 (hardware) to 1 (software). Pure helpers, no DOM.
 */
/** Default position per engineering field, used when a project sets none. */
const FIELD_POSITION = {
  hardware: 0.1,
  fpga: 0.22,
  embedded: 0.28,
  research: 0.42,
  ml: 0.55,
  automation: 0.8,
  backend: 0.82,
  cloud: 0.88,
  frontend: 0.96,
};

/** A project's place on the spectrum: its own `spectrum`, else the mean of its fields', else the middle. */
export function spectrumOf(project) {
  if (Number.isFinite(project.spectrum)) return Math.min(1, Math.max(0, project.spectrum));
  const known = (project.fields ?? []).map((id) => FIELD_POSITION[id]).filter((value) => value !== undefined);
  if (known.length === 0) return 0.5;
  return known.reduce((sum, value) => sum + value, 0) / known.length;
}
