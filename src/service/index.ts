import type { Choice, Life } from "../life";
import { retirementAge } from "../retirementWork";
import { crewAction } from "./crew";
import { adrift, civilian, civilianPlan } from "./after";
import {
  board,
  counsel,
  dutyPlan,
  leavingPlan,
  postPlan,
  quit,
  settle,
  takePost,
  tryUnit,
} from "./duty";
import { answer, nextScene, present } from "./events";
import { canEnlist, join, recruiting, train, trainingPlan } from "./join";
import { arises, branches, isBranch, onDuty, serving, training } from "./state";

export { serviceYear } from "./duty";
export { serviceStories } from "./stories";
export { fallen, isBranch, pension, validService, type Service } from "./state";

export function serviceOption(s: Life): string | null {
  if (s.age < 18 || s.age >= retirementAge || s.age >= s.end) return null;
  if (training(s)) return "Your training";
  if (onDuty(s)) return "On duty";
  if (adrift(s)) return "Life after the uniform";
  return canEnlist(s) ? "Join a uniformed service" : null;
}
export function servicePlan(s: Life): Choice {
  return training(s)
    ? trainingPlan(s)
    : onDuty(s)
      ? dutyPlan(s)
      : adrift(s)
        ? civilianPlan(s)
        : recruiting(s);
}
// Quiet-year skips wait for training to finish and for a job after leaving.
export const serviceDue = (s: Life) =>
  training(s) || adrift(s) || s.service?.under !== undefined;

export function serviceSummary(s: Life) {
  const v = s.service;
  if (!isBranch(s.track) || !v) return null;
  if (training(s))
    return "You’re in training. The final test comes after your next birthday. Open Your training to prepare.";
  if (adrift(s))
    return "You’re out of uniform and out of work. Open Life after the uniform to choose what comes next.";
  if (!onDuty(s)) return `You served in ${branches[v.branch].name}.`;
  return (
    (v.post || v.under
      ? "Your year is set. "
      : "You haven’t chosen a posting this year. ") +
    "Postings, promotions and special units are under On duty."
  );
}

export function serviceAction(s: Life, id: string): boolean {
  if (id === "svc:back") return true;
  const [, verb, arg = "", ...rest] = id.split(":");
  switch (verb) {
    case "recruit":
      s.choice = recruiting(s);
      return canEnlist(s);
    case "join":
    case "apply":
      return join(s, id);
    case "train":
      return training(s) && train(s, arg);
    case "exam":
      if (!Object.hasOwn(trainingPlan(s).options, id)) return false;
      s.choice = present(s, "exam");
      return true;
    case "crew":
      return crewAction(s, id);
    case "posts":
      if (!onDuty(s) || s.service!.post) return false;
      s.choice = postPlan(s);
      return true;
    case "post":
      return takePost(s, arg);
    case "unit":
      return onDuty(s) && tryUnit(s, arg);
    case "board":
      return board(s);
    case "talk":
      return onDuty(s) && counsel(s);
    case "leave":
      if (!serving(s)) return false;
      s.choice = leavingPlan(s);
      return true;
    case "quit":
      return quit(s);
    case "civ":
      return civilian(s, arg);
    case "ev":
      return answer(s, arg, rest.join(":"));
  }
  return false;
}

// Called on a birthday with no other decision waiting.
export function serviceBirthday(s: Life): Choice | null {
  const v = s.service;
  if (!v || s.age < 18 || s.age >= s.end) return null;
  settle(s);
  if (training(s)) return s.age > v.since ? present(s, "exam") : null;
  return nextScene(s, arises);
}
