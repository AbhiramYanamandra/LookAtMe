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

/**
 * The project table for one side: its featured three, then the rest running
 * along the spectrum from that side's end.
 */
export function tableOrder(projects, side) {
  const lead = FEATURED[side].map((slug) => projects.find((p) => p.slug === slug)).filter(Boolean);
  const direction = side === "software" ? -1 : 1;
  const rest = projects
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

/** Projects sharing at least one field, for the "more work" strip. */
export function relatedProjects(project, projects, limit = 3) {
  const others = projects.filter((candidate) => candidate.slug !== project.slug);
  const shared = others.filter((candidate) =>
    candidate.fields.some((field) => project.fields.includes(field)),
  );
  const remainder = others.filter((candidate) => !shared.includes(candidate));
  return sortProjects(shared).concat(sortProjects(remainder)).slice(0, limit);
}
