import type { Life } from "../life";
import { answer } from "./events";
import { planAction } from "./plan";

export { raisingBirthday } from "./events";
export { raisingLabel, raisingPlan } from "./plan";
export {
  raisedGuests,
  raisedMemories,
  raisingFacts,
  raisingStories,
  rites,
} from "./story";
export { heirTrack, inheritUpbringing, raisingYear } from "./year";
export {
  barred,
  bond,
  find as raised,
  portrait,
  silent,
  validRaising,
  type Raising,
} from "./state";

export function raisingAction(s: Life, id: string) {
  if (id === "kid:back") return true;
  if (id.startsWith("kid:ev:")) {
    const [, , key, who, reply = ""] = id.split(":");
    return answer(s, key, who, reply);
  }
  return planAction(s, id);
}
