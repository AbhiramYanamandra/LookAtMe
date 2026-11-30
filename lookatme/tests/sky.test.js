import { test } from "node:test";
import assert from "node:assert/strict";
import { LABELS, LINES, STARS, glint, placeSky, skyAt, skyCaption, twinkle } from "../src/lib/sky.js";

test("the sky over Sydney", () => {
  const names = new Set(STARS.map(([name]) => name));
  for (const name of [...LINES.flat(), ...Object.keys(LABELS)]) assert.ok(names.has(name), name);

  for (let hour = 0; hour < 24; hour += 3) {
    const t = Date.UTC(2026, 0, 1, hour);
    // Acrux circles the south celestial pole, so it never sets; Polaris never rises.
    assert.ok(skyAt(t).Acrux.alt > 0);
    const points = placeSky(1440, 900, t);
    assert.ok(points.Acrux);
    assert.equal(points.Polaris, undefined);
    for (const { x, y } of Object.values(points)) {
      assert.ok(Math.hypot(x - 720, y - 450) <= Math.hypot(1440, 900) / 2);
    }
  }
});

test("a glint swells and then rests", () => {
  assert.ok(glint(1.25, 0, 11) > 0.99);
  assert.equal(glint(3, 0, 11), 0);
});

test("a low star glints more often than one overhead", () => {
  let low = 0;
  let high = 0;
  for (let t = 0; t < 120; t += 0.05) {
    if (twinkle(t, 5, 400, 300) > 0) low += 1;
    if (twinkle(t, 85, 400, 300) > 0) high += 1;
  }
  assert.ok(low > high);
});

test("the sky line names the wound time", () => {
  const now = Date.UTC(2026, 0, 1, 0, 30);
  assert.equal(skyCaption(now, 0, false), "Sky over Sydney, 11:30. Drag to wind time, hold for a long exposure.");
  assert.equal(skyCaption(now, 0, true), "Sky over Sydney, 11:30. Drag to turn the chart.");
  assert.equal(skyCaption(now, 1.5, false), "Sky over Sydney at 13:00, +1.5 h");
  assert.equal(skyCaption(now, -2, true), "Sky over Sydney at 09:30, −2.0 h");
});
