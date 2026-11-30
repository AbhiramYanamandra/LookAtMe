import test from "node:test";
import assert from "node:assert/strict";
import { resolveSide } from "../src/lib/side.js";

const hardware = ["macropad"];

test("a stored choice wins over the page", () => {
  assert.equal(resolveSide("software", "/projects/macropad", hardware), "software");
  assert.equal(resolveSide("hardware", "/", hardware), "hardware");
});

test("without a choice a hardware project link is hardware", () => {
  assert.equal(resolveSide(null, "/projects/macropad", hardware), "hardware");
  assert.equal(resolveSide(null, "/projects/macropad/", hardware), "hardware");
});

test("software is the default, including for junk values", () => {
  for (const path of ["/", "/projects", "/projects/presto", "/background"]) {
    assert.equal(resolveSide(null, path, hardware), "software");
  }
  assert.equal(resolveSide("purple", "/", hardware), "software");
});

test("the function still works from its own source, as the pre-paint script uses it", () => {
  const inline = new Function(`return (${resolveSide})`)();
  assert.equal(inline(null, "/projects/macropad", hardware), "hardware");
});
