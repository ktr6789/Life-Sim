import type { Life } from "../life";
import { answer } from "./events";
import { menuAction, type Appoint } from "./plan";

export { landBirthday, landBrush } from "./events";
export { canFarm, landLabel, landPlan } from "./plan";
export {
  equity as landEquity,
  farmCost,
  farmDrive,
  fieldsOf,
  inheritLand,
  joinFarm,
  landEstate,
  moveIn,
  reconcileLand,
  validLand,
  type Land,
} from "./state";
export { landFacts, landStories, landTitle } from "./story";
export { landYear } from "./year";

export function landAction(s: Life, id: string, appoint: Appoint) {
  if (!id.startsWith("land:ev:")) return menuAction(s, id, appoint);
  const [, , key, reply = ""] = id.split(":");
  return answer(s, key, reply);
}
