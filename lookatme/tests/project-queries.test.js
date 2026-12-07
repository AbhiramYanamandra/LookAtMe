import test from "node:test";
import assert from "node:assert/strict";
import {
  FEATURED,
  featuredProjects,
  populatedFields,
  sortProjects,
  tableOrder,
} from "../src/lib/project-queries.js";

const make = (overrides) => ({
  slug: "x",
  title: "X",
  order: 1,
  date: null,
  fields: [],
  featured: null,
  hero: null,
  ...overrides,
});

const projects = [
  make({ slug: "b", title: "Beta", order: 2, date: "2024-05", fields: ["frontend"], featured: 2 }),
  make({ slug: "a", title: "Alpha", order: 1, date: "2025-01-10", fields: ["hardware"], featured: 1, hero: { order: 2 } }),
  make({ slug: "c", title: "Gamma", order: 3, date: null, fields: ["hardware", "embedded"], hero: { order: 1 } }),
  make({ slug: "d", title: "Delta", order: 4, date: "2024", fields: [] }),
];

test("projects sort by library order", () => {
  assert.deepEqual(sortProjects(projects).map((p) => p.slug), ["a", "b", "c", "d"]);
});

test("only populated fields are offered, with counts", () => {
  const fields = populatedFields(projects);
  assert.deepEqual(
    fields.map((f) => [f.id, f.count]),
    [
      ["hardware", 2],
      ["frontend", 1],
      ["embedded", 1],
    ],
  );
});

test("featured selection uses its own rank, independent of library order", () => {
  assert.deepEqual(featuredProjects(projects).map((p) => p.slug), ["a", "b"]);
});

test("the table leads with the side's featured three, then only the rest of that side", () => {
  const list = [...FEATURED.software, ...FEATURED.hardware].map((slug) => make({ slug, spectrum: 0.5 }));
  list.push(make({ slug: "soft", spectrum: 0.9 }), make({ slug: "hard", spectrum: 0.1 }), make({ slug: "mid", spectrum: 0.5 }));
  const software = tableOrder(list, "software");
  const hardware = tableOrder(list, "hardware");
  assert.deepEqual(software.lead.map((p) => p.slug), FEATURED.software);
  assert.deepEqual(software.rest.map((p) => p.slug), ["soft", "mid"]);
  assert.deepEqual(hardware.lead.map((p) => p.slug), FEATURED.hardware);
  assert.deepEqual(hardware.rest.map((p) => p.slug), ["hard"]);
  assert.equal(software.lead.length + software.rest.length + hardware.lead.length + hardware.rest.length, list.length);
});
