import test from "node:test";
import assert from "node:assert/strict";
import { caseStudySlug, circleMotion, circleOrigin, coverRadius } from "../src/lib/case-study-open.js";

const view = { width: 1440, height: 900 };

test("the circle starts at the centre of the racing-line dot", () => {
  assert.deepEqual(circleOrigin({ left: 10, top: 20, width: 14, height: 14 }, view), { x: 17, y: 27 });
});

test("a missing dot grows from the viewport centre", () => {
  assert.deepEqual(circleOrigin(null, view), { x: 720, y: 450 });
  assert.deepEqual(circleOrigin({ left: 0, top: 0, width: 0, height: 0 }, view), { x: 720, y: 450 });
});

test("the amber disc leads on the way open and follows on the way shut", () => {
  assert.equal(circleMotion("open", true, 100), null);
  const opening = circleMotion("open", false, 100);
  assert.equal(opening.radius, "100px");
  assert.equal(opening.transition.includes("clip-path"), true);
  assert.equal(opening.amberDelay, "0s");
  assert.equal(opening.pageDelay, "120ms");
  const priming = circleMotion("shut", false, 100);
  assert.equal(priming.radius, "0px");
  assert.equal(priming.transition, "none");
  const closing = circleMotion("close", false, 100);
  assert.equal(closing.radius, "0px");
  assert.equal(closing.amberDelay, "120ms");
  assert.equal(closing.pageDelay, "0s");
  assert.equal(coverRadius({ x: 0, y: 0 }, { width: 3, height: 4 }), 5);
});

test("only a project case study link is intercepted", () => {
  const origin = "https://example.com";
  assert.equal(caseStudySlug("/projects/wya", origin), "wya");
  assert.equal(caseStudySlug("/projects/wya/", origin), "wya");
  assert.equal(caseStudySlug("https://example.com/projects/presto?x=1", origin), "presto");
  assert.equal(caseStudySlug("/projects", origin), null);
  assert.equal(caseStudySlug("/projects/", origin), null);
  assert.equal(caseStudySlug("/#work", origin), null);
  assert.equal(caseStudySlug("https://github.com/x", origin), null);
  assert.equal(caseStudySlug("", origin), null);
});
