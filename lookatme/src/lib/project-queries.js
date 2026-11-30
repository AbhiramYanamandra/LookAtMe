/**
 * Pure helpers for ordering the project collection. No file-system access,
 * so they can run in the browser, in tests, or on the server.
 */
import { FIELDS } from "../content/fields.js";
import { spectrumOf } from "./spectrum.js";

/** The three projects each side leads with, in stage order. */
export const FEATURED = {
  software: ["wya", "photonic-correction", "presto"],
  hardware: ["macropad", "redback-hud", "hog-accelerator"],
};

function compareTitle(a, b) {
  return a.title.localeCompare(b.title, "en", { sensitivity: "base" });
}

function compareRank(a, b) {
  return a.order - b.order || compareTitle(a, b) || a.slug.localeCompare(b.slug);
}

export function sortProjects(projects) {
  return [...projects].sort(compareRank);
}

/** Which side a project belongs to. Featured slugs win; everyone else splits at 0.5. */
function onSide(project, side) {
  if (FEATURED.software.includes(project.slug)) return side === "software";
  if (FEATURED.hardware.includes(project.slug)) return side === "hardware";
  return side === "hardware" ? spectrumOf(project) < 0.5 : spectrumOf(project) >= 0.5;
}

/**
 * The project table for one side: its featured three, then the rest of that
 * side, running along the spectrum from that side's end.
 */
export function tableOrder(projects, side) {
  const own = projects.filter((project) => onSide(project, side));
  const lead = FEATURED[side].map((slug) => own.find((project) => project.slug === slug)).filter(Boolean);
  const direction = side === "software" ? -1 : 1;
  const rest = own
    .filter((project) => !lead.includes(project))
    .sort((a, b) => direction * (spectrumOf(a) - spectrumOf(b) || compareTitle(a, b)));
  return { lead, rest };
}

/** Fields that at least one published project belongs to, with counts. */
export function populatedFields(projects) {
  return FIELDS.map((field) => ({
    ...field,
    count: projects.filter((project) => project.fields.includes(field.id)).length,
  })).filter((field) => field.count > 0);
}

/** Homepage highlights: projects with a `featured` rank, lowest rank first. */
export function featuredProjects(projects) {
  return projects
    .filter((project) => Number.isInteger(project.featured))
    .sort((a, b) => a.featured - b.featured || compareRank(a, b));
}
