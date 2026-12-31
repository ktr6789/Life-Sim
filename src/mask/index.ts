import type { Life } from "../life";
import { answer } from "./events";
import { menuAction, type Appoint } from "./plan";

export { conBirthday, conBrush } from "./events";
export { canCon, conLabel, conPlan } from "./plan";
export { reconcileCon, validCon, type Con } from "./state";
export { conFacts, conStories } from "./story";
export { conYear } from "./year";

export function conAction(s: Life, id: string, appoint: Appoint) {
  if (!id.startsWith("mask:ev:")) return menuAction(s, id, appoint);
  const [, , key, reply = ""] = id.split(":");
  return answer(s, key, reply);
}
