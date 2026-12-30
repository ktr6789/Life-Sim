import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { serving } from "../politics/state";
import { homeEvent } from "./events";
import { homePlan, planAction, type Context } from "./plan";
import { atHome, homeYears, syncPartner } from "./state";

export {
  atHome,
  homeIncome,
  homeJob,
  homePension,
  leaveHome,
  validHome,
  type HomeLife,
} from "./state";
export { homeBirthday } from "./events";
export { homeRetirement, homeYear } from "./year";
export { homeStories } from "./story";

export function homeActions(s: Life): Record<string, string> {
  if (s.age < 18 || !s.track || s.age >= s.end || away(s) || serving(s))
    return {};
  return { athome: atHome(s) ? "Life at home" : "Stay at home instead" };
}
export function openHome(s: Life, costs: number): Choice {
  syncPartner(s);
  return homePlan(s, costs);
}
export function homeAction(s: Life, id: string, ctx: Context): boolean {
  if (id.startsWith("hearth:ev:")) return homeEvent(s, id.slice(10), ctx);
  return planAction(s, id, ctx);
}
export function homeSummary(s: Life) {
  if (!atHome(s)) return null;
  const years = homeYears(s);
  return years
    ? `${years} ${years === 1 ? "year" : "years"} running the house.`
    : "Your first year running the house.";
}
