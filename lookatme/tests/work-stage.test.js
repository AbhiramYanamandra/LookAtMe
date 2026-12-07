import test from "node:test";
import assert from "node:assert/strict";
import { WORK_STEP, jumpOffset, stagePose, stageProgress } from "../src/lib/work-stage.js";

const span = 3 * WORK_STEP;

function near(actual, expected) {
  for (const [key, value] of Object.entries(expected)) {
    assert.ok(Math.abs(actual[key] - value) < 1e-6, `${key}: ${actual[key]} vs ${value}`);
  }
}

test("scroll outside the pin clamps to the same pose as the two ends", () => {
  assert.deepEqual(stageProgress(-40, 3), stageProgress(0, 3));
  assert.deepEqual(stageProgress(span, 3), stageProgress(span + 80, 3));
  assert.deepEqual(stageProgress(0, 3), { index: 0, q: 0 });
  assert.deepEqual(stageProgress(span, 3), { index: 2, q: 1 });
});

test("each name lands in the middle of its project, where the device is settled", () => {
  for (const index of [0, 1, 2]) {
    const progress = stageProgress(jumpOffset(index), 3);
    assert.deepEqual(progress, { index, q: 0.5 });
    near(stagePose(progress.q), { scale: 1, rotate: 0, y: 0, opacity: 1, copy: 1 });
  }
});

test("the device is leaving at the end of a stretch and arriving at the start", () => {
  near(stagePose(0), { scale: 0.82, rotate: -8, y: 0, opacity: 1, copy: 0 });
  near(stagePose(1), { scale: 0.9, rotate: 6, y: -60, opacity: 0.1, copy: 0 });
});

test("the phone stands up from a tilt, then slides aside as the copy arrives", () => {
  const phone = { kind: "phone" };
  near(stagePose(0, phone), { scale: 1.35, x: 0, rise: 34, tilt: 40, opacity: 1, copy: 0 });
  near(stagePose(0.26, phone), { x: 0, copy: 0 });
  near(stagePose(0.5, phone), { scale: 1, x: 18, rise: 0, tilt: 0, rotate: 0, y: 0, opacity: 1, copy: 1 });
  near(stagePose(1, phone), { scale: 0.9, rotate: 6, y: -60, opacity: 0.1, copy: 0 });
});

test("the last project stays settled to the end of its stretch", () => {
  near(stagePose(1, { last: true }), { scale: 1, rotate: 0, y: 0, opacity: 1, copy: 1 });
});

test("reduced motion stays settled while the project still changes with scroll", () => {
  assert.deepEqual(stageProgress(0, 3, WORK_STEP, true), { index: 0, q: 0.5 });
  assert.deepEqual(stageProgress(WORK_STEP + 12, 3, WORK_STEP, true), { index: 1, q: 0.5 });
  assert.deepEqual(stageProgress(span, 3, WORK_STEP, true), { index: 2, q: 0.5 });
});

test("the thesis pair starts stacked and the window starts turned away", () => {
  near(stagePose(0, { kind: "figure" }), { split: 0, copy: 0 });
  near(stagePose(0.5, { kind: "figure" }), { split: 1, scale: 1, rise: 0, rotate: 0, copy: 1 });
  near(stagePose(0, { kind: "browser" }), { x: 40, yaw: -65, copy: 0 });
  near(stagePose(0.5, { kind: "browser" }), { x: 0, yaw: 0, scale: 1, copy: 1 });
});
