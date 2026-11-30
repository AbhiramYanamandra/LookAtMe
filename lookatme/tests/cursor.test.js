import test from "node:test";
import assert from "node:assert/strict";
import { CURSOR_REST_MS, cursorEnabled, cursorLabel, isTextControl, onFirstScreen } from "../src/lib/cursor.js";

const label = (hit, ctx) => cursorLabel(hit, ctx);

test("the cursor is for fine pointers and never for reduced motion", () => {
  assert.equal(cursorEnabled({ fine: true, reduce: false }), true);
  assert.equal(cursorEnabled({ fine: false, reduce: false }), false);
  assert.equal(cursorEnabled({ fine: true, reduce: true }), false);
  assert.equal(CURSOR_REST_MS, 600);
});

test("text fields are not dragged; other inputs are", () => {
  assert.equal(isTextControl("TEXTAREA", null), true);
  assert.equal(isTextControl("INPUT", null), true);
  assert.equal(isTextControl("INPUT", "email"), true);
  assert.equal(isTextControl("INPUT", "range"), false);
  assert.equal(isTextControl("BUTTON", null), false);
});

test("labels follow the spec, in the approved order", () => {
  assert.equal(label(null, {}), "");
  assert.equal(label(null, { onSky: true, resting: false }), "");
  assert.equal(label(null, { onSky: true, resting: true }), "Drag");
  assert.equal(label({ textField: true, tag: "INPUT" }, { onSky: true, resting: true }), "");
  assert.equal(label({ tag: "INPUT", text: "" }, {}), "Drag");
  assert.equal(label({ tag: "A", text: "Back to the lab" }, {}), "Open");
  assert.equal(label({ tag: "BUTTON", text: "Back to the lap" }, {}), "Back");
  assert.equal(label({ tag: "BUTTON", text: "Close" }, {}), "Close");
  assert.equal(label({ tag: "SUMMARY", text: "About", open: false }, {}), "Show");
  assert.equal(label({ tag: "SUMMARY", text: "About", open: true }, {}), "Close");
  assert.equal(label({ tag: "BUTTON", text: "Menu", expanded: "false" }, {}), "Show");
  assert.equal(label({ tag: "BUTTON", text: "Menu", expanded: "true" }, {}), "Close");
  assert.equal(label({ tag: "BUTTON", text: "Software" }, {}), "Switch");
  assert.equal(label({ tag: "BUTTON", text: "Hardware" }, {}), "Switch");
  assert.equal(label({ tag: "BUTTON", text: "Pause" }, {}), "Go");
});

test("Drag on the sky only while the top half of the first screen is in view", () => {
  assert.equal(onFirstScreen(0, 900), true);
  assert.equal(onFirstScreen(449, 900), true);
  assert.equal(onFirstScreen(450, 900), false);
  assert.equal(onFirstScreen(0, 0), false);
});
