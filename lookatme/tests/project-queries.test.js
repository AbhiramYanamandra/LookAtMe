import test from "node:test";
import assert from "node:assert/strict";
import {
  FEATURED,
  featuredProjects,
  populatedFields,
  relatedProjects,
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

test("related projects prefer shared fields and never include the project itself", () => {
  const related = relatedProjects(projects[1], projects, 2);
  assert.deepEqual(related.map((p) => p.slug), ["c", "b"]);
});

test("the table leads with the side's featured three, then runs along the spectrum from its end", () => {
  const list = [...FEATURED.software, ...FEATURED.hardware].map((slug) => make({ slug, spectrum: 0.5 }));
  list.push(make({ slug: "soft", spectrum: 0.9 }), make({ slug: "hard", spectrum: 0.1 }));
  for (const side of ["software", "hardware"]) {
    const { lead, rest } = tableOrder(list, side);
    assert.deepEqual(lead.map((p) => p.slug), FEATURED[side]);
    assert.equal(lead.length + rest.length, list.length);
    assert.equal(rest[0].slug, side === "software" ? "soft" : "hard");
  }
});
