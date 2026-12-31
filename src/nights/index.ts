import type { Life } from "../life";
import { answer } from "./events";
import { act } from "./plan";
import { nightLabel } from "./state";

export { nightBirthday, nightChoice } from "./events";
export { nightPlan as nightsMenu } from "./plan";
export { nightRites } from "./story";
export { nightIncome, nightLabel, nightWorth, type Nights } from "./state";
export { nightYear, reconcileNights } from "./year";

export function nightAction(
  s: Life,
  id: string,
  appoint: (s: Life) => void,
): boolean {
  if (id.startsWith("nights:ev:")) return answer(s, id);
  if (id === "nights:close") return true;
  return !!nightLabel(s) && act(s, id, appoint);
}
