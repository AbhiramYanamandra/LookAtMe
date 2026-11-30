import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { MOTION, isAnimatedNavigation, readingProgress, staggerDelay } from "../src/lib/motion.js";

const nav = (overrides) =>
  isAnimatedNavigation({ href: "/projects", currentPath: "/", currentOrigin: "https://example.com", ...overrides });

test("stagger increments by 40ms and caps at 80ms", () => {
  assert.deepEqual([0, 1, 2, 3, 9].map(staggerDelay), [0, 40, 80, 80, 80]);
});

test("CSS and JavaScript motion durations stay in sync", () => {
  const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
  for (const key of ["press", "hover", "grid", "reveal", "page", "stagger"]) {
    const actual = Number(css.match(new RegExp(`--motion-${key}: (\\d+)ms`))[1]);
    assert.equal(actual, MOTION[key], key);
  }
});

test("internal route changes animate; everything else keeps native behaviour", () => {
  assert.equal(nav({}), true);
  assert.equal(nav({ href: "/projects/presto" }), true);
  assert.equal(nav({ href: "/about", currentPath: "/projects" }), true);
  assert.equal(nav({ href: "/about", currentPath: "/about" }), false);
  assert.equal(nav({ href: "https://example.com/projects" }), true);
  assert.equal(nav({ href: "https://github.com/x" }), false, "external");
  assert.equal(nav({ href: "mailto:me@example.com" }), false, "email");
  assert.equal(nav({ href: "#work" }), false, "same-page anchor");
  assert.equal(nav({ href: "/#about", currentPath: "/" }), false, "same-page anchor with path");
  assert.equal(nav({ href: "/#about", currentPath: "/projects" }), true, "anchor on another page");
  assert.equal(nav({ href: "/projects?field=hardware", currentPath: "/projects" }), false, "query-only change");
  assert.equal(nav({ target: "_blank" }), false, "new tab");
  assert.equal(nav({ download: "" }), false, "download");
  assert.equal(nav({ modifiers: { metaKey: true } }), false, "modified click");
  assert.equal(nav({ button: 1 }), false, "middle click");
  assert.equal(nav({ href: "/resume.pdf" }), true, "same-origin document is still a route change for the router");
});

test("reading progress is clamped and measures the article only", () => {
  assert.equal(readingProgress({ scrollY: 0, viewportHeight: 800, articleTop: 1000, articleHeight: 2000 }), 0);
  assert.equal(readingProgress({ scrollY: 1200, viewportHeight: 800, articleTop: 1000, articleHeight: 2000 }), 0.5);
  assert.equal(readingProgress({ scrollY: 9000, viewportHeight: 800, articleTop: 1000, articleHeight: 2000 }), 1);
  assert.equal(readingProgress({ scrollY: 0, viewportHeight: 800, articleTop: 0, articleHeight: 0 }), 0);
});
