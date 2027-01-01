import type { Life } from "../life";
import { endings } from "./state";
import { flying } from "./routes";
export function haulNotice(s: Life) {
  const q = s.haul;
  if (!q) return null;
  const air = q.runs.some((r) => flying(r.route)),
    road = q.runs.some((r) => !flying(r.route));
  return (
    (air ? (road ? "Driver and pilot. " : "Pilot. ") : "Driver. ") +
    (q.end
      ? "You " + endings[q.end] + "."
      : "You took work from the voice on the radio.") +
    (q.answers.nell?.yes ? " Nell saved you a seat among the cellos." : "")
  );
}
export function haulStories(s: Life) {
  const q = s.haul;
  if (!q) return [];
  const out = [
    "At " +
      q.from +
      " you started taking contracts. Paid runs · " +
      q.runs.filter((r) => r.result === "paid").length +
      ".",
  ];
  const fatal = q.runs.find((r) => r.result === "death");
  if (fatal)
    out.push("At " + fatal.age + " you faced a hearing after a fatal crash.");
  if (q.answers.ira?.yes)
    out.push("You helped Ira get word home after years on the missing list.");
  out.push(haulNotice(s)!);
  return out;
}
