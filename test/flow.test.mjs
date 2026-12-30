import test from "node:test";
import assert from "node:assert/strict";
import { allowed, available, initial, step } from "../lib/flow.ts";

const replay = (...actions) => actions.reduce(step, initial);

test("Applying leaves the last place open for an explicit decision", () => {
  assert.deepEqual(initial, { deniz: "idle", ekin: "pending" });
  const both = step(initial, "apply");
  assert.deepEqual(both, { deniz: "pending", ekin: "pending" });
  assert.equal(available(both), true);
  assert.equal(step(both, "apply"), both);
  assert.equal(step(initial, "approveDeniz"), initial);
});

for (const [winner, other] of [
  ["Deniz", "Ekin"],
  ["Ekin", "Deniz"],
]) {
  test(`${winner} gets the last place, repeated and stale approvals are ignored`, () => {
    const full = replay("apply", "approve" + winner);
    assert.equal(full[winner.toLowerCase()], "approved");
    assert.equal(full[other.toLowerCase()], "waitlisted");
    assert.equal(available(full), false);
    assert.equal(step(full, "approve" + winner), full);
    assert.equal(step(full, "approve" + other), full);
    assert.equal(step(full, "cancel" + other), full);
  });

  test(`${winner} cancels, ${other} returns to review and still needs approval`, () => {
    const reopened = replay("apply", "approve" + winner, "cancel" + winner);
    assert.equal(reopened[winner.toLowerCase()], "cancelled");
    assert.equal(reopened[other.toLowerCase()], "pending");
    assert.equal(available(reopened), true);
    assert.equal(step(reopened, "cancel" + winner), reopened);
    const filled = step(reopened, "approve" + other);
    assert.equal(filled[other.toLowerCase()], "approved");
    assert.equal(filled[winner.toLowerCase()], "cancelled");
  });
}

test("Deniz can withdraw before a decision and apply again", () => {
  const withdrawn = replay("apply", "withdraw");
  assert.deepEqual(withdrawn, { deniz: "cancelled", ekin: "pending" });
  assert.equal(step(withdrawn, "approveDeniz"), withdrawn);
  assert.deepEqual(step(withdrawn, "apply"), replay("apply"));
});

test("Withdrawing from the waiting list prevents automatic return", () => {
  const withdrawn = replay("apply", "approveEkin", "withdraw");
  assert.deepEqual(withdrawn, { deniz: "cancelled", ekin: "approved" });
  assert.equal(step(withdrawn, "apply"), withdrawn);
  const open = step(withdrawn, "cancelEkin");
  assert.deepEqual(open, { deniz: "cancelled", ekin: "cancelled" });
  assert.deepEqual(step(open, "apply"), {
    deniz: "pending",
    ekin: "cancelled",
  });
});

test("If Ekin is approved first, a late application cannot join until a place opens", () => {
  const full = step(initial, "approveEkin");
  assert.deepEqual(full, { deniz: "idle", ekin: "approved" });
  assert.equal(step(full, "apply"), full);
  assert.deepEqual(step(step(full, "cancelEkin"), "apply"), {
    deniz: "pending",
    ekin: "cancelled",
  });
});

test("All reachable states and every action preserve one-place capacity and prior snapshots", () => {
  const options = {
    "idle/pending": ["apply", "approveEkin"],
    "idle/approved": ["cancelEkin"],
    "idle/cancelled": ["apply"],
    "pending/pending": ["approveDeniz", "approveEkin", "withdraw"],
    "pending/cancelled": ["approveDeniz", "withdraw"],
    "approved/waitlisted": ["cancelDeniz"],
    "approved/cancelled": ["cancelDeniz"],
    "waitlisted/approved": ["cancelEkin", "withdraw"],
    "cancelled/pending": ["apply", "approveEkin"],
    "cancelled/approved": ["cancelEkin"],
    "cancelled/cancelled": ["apply"],
  };
  const all = new Set(Object.values(options).flat());
  const seen = new Set();
  const queue = [initial];
  while (queue.length) {
    const state = Object.freeze(queue.shift());
    const key = state.deniz + "/" + state.ekin;
    if (seen.has(key)) continue;
    seen.add(key);
    assert.ok(Object.hasOwn(options, key), key);
    const approvals = Object.values(state).filter(
      (s) => s === "approved",
    ).length;
    assert.ok(approvals <= 1, key);
    assert.equal(available(state), approvals === 0, key);
    assert.deepEqual(allowed(state).sort(), [...options[key]].sort(), key);
    for (const action of all) {
      const next = step(state, action);
      assert.equal(
        next !== state,
        options[key].includes(action),
        key + " → " + action,
      );
      if (next !== state) queue.push(next);
    }
    assert.equal(step(state, "unknown"), state);
  }
  assert.deepEqual(seen, new Set(Object.keys(options)));
});
