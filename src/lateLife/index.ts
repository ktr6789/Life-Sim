import type { Choice, Life } from "../life";
import { money } from "../relationships/shared";
import { answer } from "./events";
import { canGrowOld, lateLabel, latePlan, menuAction } from "./plan";
import { movePlace, note, placeRate } from "./state";

export { lateBirthday } from "./events";
export { lateYear } from "./year";
export {
  funeral,
  lateDeath,
  lateHeirs,
  lateShare,
  lateStories,
  lateWidowed,
} from "./funeral";
export { latePlan } from "./plan";
export {
  lateCost,
  placeCost,
  reconcileLate,
  validLate,
  type Late,
} from "./state";

export function lateOptions(s: Life, options: Record<string, string>) {
  if (!canGrowOld(s)) return options;
  options.late = lateLabel(s);
  // Your room comes with somebody else’s front door.
  if (s.late?.place)
    for (const id of ["move", "athome", "neighbour", "relocate"])
      delete options[id];
  return options;
}
// There’s no lease to renew here, only a bill.
export function lateReview(s: Life, gap: number): Choice | null {
  const p = s.late?.place;
  if (!p || !gap) return null;
  return {
    title: "The bill for your room",
    text: `You’re ${money(gap)} short for the coming year.`,
    options: {
      arrears: `Carry ${money(gap)} in debt`,
      ...(p.kind === "private" || p.kind === "bolt"
        ? {
            "late:council": `Move to the council home · ${money(placeRate(s, "council"))}/mo from your pension`,
          }
        : {}),
      reviewBudget: "Go back and review my budget",
    },
  };
}
export function lateAction(s: Life, id: string) {
  if (id.startsWith("late:ev:")) {
    const [, , key, reply] = id.split(":");
    return answer(s, key, reply ?? "");
  }
  if (id === "late:council") {
    if (!s.late?.place || s.late.place.kind === "council") return false;
    movePlace(s, "council");
    note(
      s,
      "You moved to the council home with what fitted in a taxi. The driver carried the lamp in and wouldn’t take a tip.",
    );
    return true;
  }
  return menuAction(s, id);
}
