import { initial, step, type Action, type State } from "./flow.ts";

export type Person = keyof State;
type Snapshot = Readonly<{ state: State; revision: number }>;
export type RaceFrame = Snapshot &
  Readonly<{
    expected: number;
    target: Person | null;
    result: "ready" | "approved" | "stale" | "cancelled";
  }>;

// Simulate a conditional write in this tab. A real service must check the
// revision and commit the new state atomically on the server. A retry carries
// its original revision, even if the place has since reopened.
export function commit(
  current: Snapshot,
  expected: number,
  action: Action,
): Snapshot {
  if (expected !== current.revision) return current;
  const state = step(current.state, action);
  if (state === current.state) return current;
  return Object.freeze({
    state: Object.freeze(state),
    revision: current.revision + 1,
  });
}

const actions = {
  deniz: { approved: "approveDeniz", cancelled: "cancelDeniz" },
  ekin: { approved: "approveEkin", cancelled: "cancelEkin" },
} as const;

function deliver(
  current: RaceFrame,
  expected: number,
  target: Person,
  decision: "approved" | "cancelled",
): RaceFrame {
  const next = commit(current, expected, actions[target][decision]);
  if (next === current && expected === current.revision) {
    throw new Error("Invalid step in the scripted approval scenario");
  }
  return Object.freeze({
    state: next.state,
    revision: next.revision,
    expected,
    target,
    result: expected === current.revision ? decision : "stale",
  });
}

export function raceFrames(first: Person): readonly RaceFrame[] {
  const other = first === "ekin" ? "deniz" : "ekin";
  const ready: RaceFrame = Object.freeze({
    ...commit({ state: initial, revision: 0 }, 0, "apply"),
    expected: 1,
    target: null,
    result: "ready",
  });

  // Both coordinators read the same revision before either decision arrives.
  const won = deliver(ready, ready.revision, first, "approved");
  const stale = deliver(won, ready.revision, other, "approved");
  const open = deliver(stale, stale.revision, first, "cancelled");
  const final = deliver(open, open.revision, other, "approved");
  return Object.freeze([ready, won, stale, open, final]);
}
