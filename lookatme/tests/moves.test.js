import test from "node:test";
import assert from "node:assert/strict";
import { ARCS, MOVES, cityIn } from "../src/content/moves.js";

test("every flight lands in the city lived in that year", () => {
  assert.equal(ARCS.length, MOVES.length - 1);
  for (const [year, path] of ARCS) {
    const city = cityIn(year);
    assert.ok(path.endsWith(`${city.x} ${city.y}`), `flight of ${year}`);
  }
});

test("a year between moves keeps the earlier city", () => {
  assert.equal(cityIn(2001).name, "India");
  assert.equal(cityIn(2015).name, "Singapore");
  assert.equal(cityIn(2016).name, "Sydney");
  assert.equal(cityIn(2026).name, "Sydney");
});
