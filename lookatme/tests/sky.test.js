import { test } from "node:test";
import assert from "node:assert/strict";
import { LABELS, LINES, STARS, placeSky, skyAt } from "../src/lib/sky.js";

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
