import type { Life } from "../life";
import { answer, prefix } from "./events";
import { offered, orbitPlan, run } from "./plan";
import { canOrbit } from "./state";

export { reconcileOrbit } from "./effects";
export { orbitBirthday } from "./events";
export { orbitPlan } from "./plan";
export { aloft, canOrbit, offWorld, onStaff, type Orbit } from "./state";
export { orbitDeath } from "./story";
export { comingDown, orbitYear } from "./year";

export function orbitAction(s: Life, id: string): boolean {
  if (id.startsWith(prefix)) {
    const done = answer(s, id);
    if (done?.open && canOrbit(s)) s.choice = orbitPlan(s);
    return !!done;
  }
  if (!canOrbit(s) || !offered(s, id)) return false;
  return run(s, id);
}
// While you’re away there’s only this, and whatever you can do by telephone.
export const orbitLabel = (s: Life) =>
  s.orbit?.aboard
    ? s.orbit.aboard.kind === "orbit"
      ? "Aboard Perch"
      : "Halfway Station"
    : "The long way up";
