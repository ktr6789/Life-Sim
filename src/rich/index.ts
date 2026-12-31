import type { Life } from "../life";
import { answer } from "./events";
import { deals, home, section } from "./plan";
import { canRich } from "./state";

export { richBirthday } from "./events";
export { inheritRich, reconcileRich, richEstate } from "./estate";
export { home as richPlan } from "./plan";
export { richYear } from "./year";
export { canRich, richWorth, type Rich } from "./state";

export function richAction(s: Life, id: string, worth: number): boolean {
  if (!s.rich) return false;
  if (id.startsWith("rich:ev:")) return answer(s, id);
  if (id === "rich:close") {
    s.choice = null;
    return true;
  }
  if (!canRich(s, worth)) return false;
  if (id === "rich:open:home") {
    s.choice = home(s, worth);
    return true;
  }
  if (id.startsWith("rich:open:")) {
    const next = section(s, id.slice(10));
    if (next) s.choice = next;
    return !!next;
  }
  const deal = deals(s).get(id);
  if (!deal) return false;
  s.choice = null;
  deal.run();
  return true;
}
