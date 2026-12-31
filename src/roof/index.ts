import type { Life } from "../life";
import { answer } from "./events";
import { menuAction } from "./plan";
export {
  available as canRoof,
  reconcileRoof,
  roofCost,
  type Roof,
} from "./state";
export { roofYear } from "./year";
export { roofPlan } from "./plan";
export { roofBirthday } from "./events";
export function roofAction(s: Life, id: string, links: Record<string, string>) {
  return id.startsWith("roof:ev:") ? answer(s, id) : menuAction(s, id, links);
}
