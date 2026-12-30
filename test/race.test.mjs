import test from "node:test";
import assert from "node:assert/strict";
import { available } from "../lib/flow.ts";
import { commit, raceFrames } from "../lib/race.ts";

for (const [first, other] of [
  ["ekin", "deniz"],
  ["deniz", "ekin"],
]) {
  const approve = (id) => (id === "ekin" ? "approveEkin" : "approveDeniz");

  test(`Two coordinators act on the same revision, only ${first} gets the seat`, () => {
    const frames = raceFrames(first);
    assert.deepEqual(
      frames.map((f) => [f.target, f.expected, f.revision, f.result]),
      [
        [null, 1, 1, "ready"],
        [first, 1, 2, "approved"],
        [other, 1, 2, "stale"],
        [first, 2, 3, "cancelled"],
        [other, 3, 4, "approved"],
      ],
    );
    const [ready, won, stale, open, final] = frames;
    assert.deepEqual(ready.state, { deniz: "pending", ekin: "pending" });
    assert.deepEqual(won.state, { [first]: "approved", [other]: "waitlisted" });
    assert.equal(stale.state, won.state);
    assert.deepEqual(open.state, { [first]: "cancelled", [other]: "pending" });
    assert.deepEqual(final.state, { [first]: "cancelled", [other]: "approved" });
    assert.deepEqual(frames.map((f) => available(f.state)), [
      true, false, false, true, false,
    ]);
    assert.ok(Object.isFrozen(frames));
    for (const f of frames) {
      assert.ok(Object.isFrozen(f) && Object.isFrozen(f.state));
    }
  });

  test(`Replaying a request after ${first} cancels cannot fill the vacant seat`, () => {
    const [ready, won, , open, final] = raceFrames(first);
    assert.equal(commit(won, ready.revision, approve(first)), won);
    assert.equal(commit(won, won.revision, approve(other)), won);
    // Capacity alone would let this late request approve the remaining person.
    assert.equal(commit(open, ready.revision, approve(other)), open);
    assert.equal(commit(open, open.revision + 1, approve(other)), open);
    const fresh = commit(open, open.revision, approve(other));
    assert.deepEqual(fresh.state, final.state);
    assert.equal(fresh.revision, final.revision);
    assert.equal(commit(fresh, open.revision, approve(other)), fresh);
  });
}
