import test from "node:test";
import assert from "node:assert/strict";
import {
  activeSector,
  formatLap,
  lapReached,
  lapRecord,
  racingPath,
  sampleBins,
  spineProgress,
} from "../src/lib/lap.js";

test("a blank sector is the en-dash time, and a running one is minutes and tenths", () => {
  assert.equal(formatLap(null), "–:––.–");
  assert.equal(formatLap(0), "0:00.0");
  assert.equal(formatLap(12340), "0:12.3");
  assert.equal(formatLap(61500), "1:01.5");
});

test("a longer page extends the wave without moving the part already drawn", () => {
  const short = racingPath(100);
  const long = racingPath(500);
  const stem = short.slice(0, short.lastIndexOf("L"));
  assert.equal(long.startsWith(stem), true);
  assert.notEqual(long, short);
});

test("the dot stays on the line between the hero and the end of the page", () => {
  assert.equal(spineProgress(0, 900, 900, 1000), 0);
  assert.equal(spineProgress(900, 900, 900, 1000), 0.45);
  assert.equal(spineProgress(5000, 900, 900, 1000), 1);
});

test("the middle of the window picks Praxis, then Background, then Contact", () => {
  const tops = { praxis: 800, background: 4000, contact: 9000 };
  assert.equal(activeSector(100, tops), null);
  assert.equal(activeSector(800, tops), "praxis");
  assert.equal(activeSector(3999, tops), "praxis");
  assert.equal(activeSector(4000, tops), "background");
  assert.equal(activeSector(9000, tops), "contact");
  assert.equal(activeSector(12000, { ...tops, contact: null }), "background");
});

test("the lap ends only at the bottom of Contact", () => {
  assert.equal(lapReached("contact", 100, 800, 900), true);
  assert.equal(lapReached("contact", 0, 800, 2000), false);
  assert.equal(lapReached("praxis", 1200, 800, 2000), false);
});

test("leaving a slow bin does not overwrite it", () => {
  const bins = new Array(100).fill(null);
  bins[5] = 1;
  const forward = sampleBins(bins, 5, 0.085, 100);
  assert.equal(forward.lastB, 8);
  assert.equal(forward.bins[5], 1);
  assert.equal(forward.bins[6], 100);
  assert.equal(forward.bins[8], 100);
  const gap = sampleBins(forward.bins, forward.lastB, -1, 100);
  assert.equal(gap.lastB, null);
  assert.equal(gap.bins[8], 100);
});

test("a lap is saved only with time on the clock and some of the track driven", () => {
  const quiet = { praxis: null, background: null, contact: null };
  const bins = new Array(100).fill(null);
  assert.equal(lapRecord({ ...quiet, praxis: 1000 }, bins), null);
  bins[0] = 12.4;
  assert.equal(lapRecord(quiet, bins), null);
  assert.deepEqual(lapRecord({ ...quiet, praxis: 1500.2, contact: 20 }, bins), {
    bins: bins.map((value, index) => (index === 0 ? 12 : null)),
    total: 1520,
  });
});
