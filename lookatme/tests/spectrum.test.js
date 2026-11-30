import test from "node:test";
import assert from "node:assert/strict";
import { spectrumOf } from "../src/lib/spectrum.js";

test("an explicit spectrum value wins and is clamped", () => {
  assert.equal(spectrumOf({ spectrum: 0.3, fields: ["frontend"] }), 0.3);
  assert.equal(spectrumOf({ spectrum: 4, fields: [] }), 1);
  assert.equal(spectrumOf({ spectrum: -1, fields: [] }), 0);
});

test("without one, the position comes from the fields and defaults to the middle", () => {
  assert.ok(spectrumOf({ fields: ["hardware"] }) < 0.2);
  assert.ok(spectrumOf({ fields: ["frontend"] }) > 0.9);
  const mixed = spectrumOf({ fields: ["fpga", "ml"] });
  assert.ok(mixed > spectrumOf({ fields: ["fpga"] }) && mixed < spectrumOf({ fields: ["ml"] }));
  assert.equal(spectrumOf({ fields: [] }), 0.5);
});
