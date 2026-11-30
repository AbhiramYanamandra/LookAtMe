import { test } from "node:test";
import assert from "node:assert/strict";
import { WARP_MS, warpFrame } from "../src/lib/warp.js";

test("the warp lets the streaks die as the stars arrive", () => {
  assert.equal(WARP_MS, 1800);

  const start = warpFrame(0);
  assert.equal(start.streak, 40);
  assert.equal(start.streakAlpha, 0.8);
  assert.equal(start.stars, 0);
  assert.equal(start.done, false);

  const gate = warpFrame(0.3);
  assert.equal(gate.stars, 0);
  assert.ok(gate.streak > 0);
  assert.equal(gate.done, false);

  // Halfway through the star ease: 1 - (1 - 0.5)^3.
  assert.ok(Math.abs(warpFrame(0.65).stars - 0.875) < 1e-12);

  const end = warpFrame(1);
  assert.equal(end.streak, 0);
  assert.equal(end.streakAlpha, 0);
  assert.equal(end.stars, 1);
  assert.equal(end.done, true);

  assert.equal(warpFrame(-1).stars, 0);
  assert.equal(warpFrame(2).done, true);
});
