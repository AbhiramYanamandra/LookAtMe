import test from "node:test";
import assert from "node:assert/strict";
import { MAGNET_REACH, chooseMagnetTarget } from "../src/lib/magnet.js";

const view = 1000;
const limit = view * MAGNET_REACH;

test("settles on the nearest screen when the glide stops within reach", () => {
  assert.equal(chooseMagnetTarget([0, 800], 40, view), 0);
  assert.equal(chooseMagnetTarget([0, 800], 760, view), 800);
});

test("does not settle when the glide stops farther than 7% of the viewport", () => {
  assert.equal(chooseMagnetTarget([0, 800], 400, view), null);
  assert.equal(chooseMagnetTarget([0], limit + 0.001, view), null);
});

test("settles when the stop is exactly 7% of the viewport away", () => {
  assert.equal(chooseMagnetTarget([0], limit, view), 0);
});

test("does not start another ease when the glide is already on the screen", () => {
  assert.equal(chooseMagnetTarget([500], 500, view), null);
  assert.equal(chooseMagnetTarget([500], 499, view), null);
  assert.equal(chooseMagnetTarget([500], 498, view), 500);
});

test("an equal distance keeps the earlier screen", () => {
  assert.equal(chooseMagnetTarget([0, 100], 50, 10000), 0);
});

test("no screen and no viewport means no settle", () => {
  assert.equal(chooseMagnetTarget([], 0, view), null);
  assert.equal(chooseMagnetTarget([0], 0, 0), null);
});
