import type { Life } from "../life";
import { answer } from "./events";
import { studentAction as menuAction } from "./plan";
import type { Appoint } from "./state";

export { studentBirthday } from "./events";
export { canStudy, enrolled, studentLabel, studentPlan } from "./plan";
export { validStudent, type Student } from "./state";
export { studentFacts, studentStories } from "./story";
export { studentYear } from "./year";

export function studentAction(s: Life, id: string, appoint: Appoint) {
  if (!id.startsWith("quad:ev:")) return menuAction(s, id, appoint);
  const [, , key, reply = ""] = id.split(":");
  return answer(s, key, reply, appoint);
}
