import type { Life } from "../life";
import { answer } from "./events";
import { menuAction } from "./plan";

export { heartBirthday } from "./events";
export { canLove, heartLabel, heartPlan } from "./plan";
export { validLoveLife, type LoveLife } from "./state";
export { heartFacts, heartMourners, heartStories } from "./story";
export { heartYear } from "./year";

export function heartAction(s: Life, id: string) {
  if (!id.startsWith("heart:ev:")) return menuAction(s, id);
  const [, , key, reply = ""] = id.split(":");
  return answer(s, key, reply);
}
