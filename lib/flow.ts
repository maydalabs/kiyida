// One fictional opening, shared by the two views in this tab. Real approvals
// would need a server-side capacity check and write in the same transaction.
export type Status =
  | "idle"
  | "pending"
  | "approved"
  | "waitlisted"
  | "cancelled";
export type State = Readonly<{ deniz: Status; ekin: Status }>;
export type Action =
  | "apply"
  | "approveDeniz"
  | "approveEkin"
  | "cancelDeniz"
  | "cancelEkin"
  | "withdraw";

export const initial: State = Object.freeze({ deniz: "idle", ekin: "pending" });

export function available(state: State): boolean {
  return state.deniz !== "approved" && state.ekin !== "approved";
}

export function allowed(state: State): Action[] {
  const { deniz, ekin } = state;
  const actions: Action[] = [];
  if (available(state)) {
    if (deniz === "idle" || deniz === "cancelled") actions.push("apply");
    if (deniz === "pending") actions.push("approveDeniz");
    if (ekin === "pending") actions.push("approveEkin");
  }
  if (deniz === "approved") actions.push("cancelDeniz");
  if (ekin === "approved") actions.push("cancelEkin");
  if (deniz === "pending" || deniz === "waitlisted") actions.push("withdraw");
  return actions;
}

// Check against the latest state even when a click came from an older view.
// Returning the same reference lets the UI skip duplicate history entries.
export function step(state: State, action: Action): State {
  if (!allowed(state).includes(action)) return state;
  const { deniz, ekin } = state;
  switch (action) {
    case "apply":
      return { deniz: "pending", ekin };
    case "approveDeniz":
      return {
        deniz: "approved",
        ekin: ekin === "pending" ? "waitlisted" : ekin,
      };
    case "approveEkin":
      return {
        deniz: deniz === "pending" ? "waitlisted" : deniz,
        ekin: "approved",
      };
    case "cancelDeniz":
      return {
        deniz: "cancelled",
        ekin: ekin === "waitlisted" ? "pending" : ekin,
      };
    case "cancelEkin":
      return {
        deniz: deniz === "waitlisted" ? "pending" : deniz,
        ekin: "cancelled",
      };
    case "withdraw":
      return { deniz: "cancelled", ekin };
  }
}
