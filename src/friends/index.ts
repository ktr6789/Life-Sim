import type { Life } from "../life";
import { answer } from "./events";
import { menuAction } from "./plan";

export { mateBirthday } from "./events";
export { canMeet, matesLabel, matesPlan } from "./plan";
export { validFriends, type Friends } from "./state";
export {
  circleView,
  mateFacts,
  mateMourners,
  mateRites,
  mateStories,
} from "./story";
export { mateYear } from "./year";

export function mateAction(s: Life, id: string) {
  if (!id.startsWith("mate:ev:")) return menuAction(s, id);
  const [, , key, who, reply = ""] = id.split(":");
  return answer(s, key, who, reply);
}
