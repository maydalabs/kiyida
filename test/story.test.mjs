import { test } from "node:test";
import assert from "node:assert/strict";
import { start, change, snapshot, scenario, words } from "../lib/story.ts";
test("Both views follow the same four-step journey and return to the initial state", () => {
  let j = start;
  for (const [index, event] of scenario.entries()) {
    j = change(j, event);
    assert.equal(
      snapshot(j).deniz,
      ["pending", "waitlisted", "pending", "approved"][index],
    );
  }
  for (let i = 0; i < 4; i++) j = change(j, "back");
  assert.deepEqual(snapshot(j), snapshot(start));
  for (let i = 0; i < 4; i++) j = change(j, "forward");
  assert.deepEqual(snapshot(j), { deniz: "approved", ekin: "cancelled" });
  assert.equal(change(j, "reset"), start);
});
test("Changing a past decision replaces future steps, duplicates do not consume one", () => {
  const j = scenario.reduce(change, start);
  const first = ["back", "back", "back"].reduce(change, j);
  assert.equal(change(first, "apply"), first);
  const alt = change(first, "approveDeniz");
  assert.equal(alt.history.length, 2);
  assert.equal(change(alt, "forward"), alt);
  assert.deepEqual(snapshot(alt), { deniz: "approved", ekin: "waitlisted" });
});
test("EN and TR label every action in the same history", () => {
  assert.deepEqual(Object.keys(words.tr).sort(), Object.keys(words.en).sort());
  for (const event of [
    "apply",
    "approveEkin",
    "approveDeniz",
    "cancelEkin",
    "cancelDeniz",
    "withdraw",
  ]) {
    assert.ok(words.tr.messages[event] && words.en.messages[event]);
  }
});
