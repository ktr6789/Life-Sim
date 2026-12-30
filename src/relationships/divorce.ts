import type { Life } from "../life";
import {
  changeProperty,
  equity,
  propertyPlan,
  saleProceeds,
} from "../property";
import { yearRoll } from "../storyMix";
import { coParent } from "./connections";
import { children } from "./parenting";
import { clamp, currentHousing, money, rentIn, city } from "./shared";

const fee = 4000;
const dependants = (s: Life) =>
  coParent(s) === s.people.peer
    ? children(s).filter((c) => !c.solo && c.age < 18)
    : [];
export function terms(s: Life) {
  const agreed = s.people.peer.trust >= 30;
  const owned = s.mortgage !== undefined;
  const pool = Math.max(0, s.cash) + (owned ? saleProceeds(s) : 0);
  const half = Math.floor(pool / 2);
  const kids = dependants(s).length;
  const care = kids ? " · equal care $350/mo each" : "";
  const buyout = Math.floor((Math.max(0, s.cash) + equity(s)) / 2);
  const options: Record<string, string> = {
    "peer:divide": `Split equally · pay ${money(half)}${care}`,
  };
  if (owned && s.cash >= buyout)
    options["peer:buyout"] = `Keep the flat · pay ${money(buyout)}${care}`;
  if (kids)
    options["peer:weekends"] =
      `Pay ${money(half)} · weekends with you · $500/mo each including maintenance`;
  if (s.cash >= fee)
    options["peer:court"] =
      `Hire a lawyer · ${money(fee)} · 45% to keep 65% of the rest, otherwise 35%${kids ? " · win weekdays ($550/mo each) or pay maintenance ($500/mo each)" : ""}`;
  if (currentHousing(s) === "together" || owned)
    options["peer:sofa"] =
      `Let them sleep on your sofa for a year · split equally · pay ${money(half)}${care}`;
  return {
    options,
    agreed,
    buyout,
    half,
    text: ` ${s.people.peer.name} wants half your savings.${owned ? ` Selling the flat adds ${money(saleProceeds(s))} after costs. You’ll rent for ${money(rentIn(city(s), "studio"))} a month unless you keep it.` : ""} ${agreed ? "Confirm divorce to keep what’s in your own names and leave care as it is." : "They won’t sign unless you divide the money."}`,
  };
}
export function settle(s: Life, id: string) {
  const { options, buyout, half } = terms(s);
  if (!Object.hasOwn(options, id)) return null;
  const court = id === "peer:court";
  const won = court && yearRoll(s, "family:court") < 0.45;
  if (s.mortgage !== undefined && id !== "peer:buyout")
    changeProperty(s, "unit:sell", 0, propertyPlan(s, 0));
  if (court) s.cash -= fee;
  const paid = court
    ? Math.round(Math.max(0, s.cash) * (won ? 0.35 : 0.65))
    : id === "peer:buyout"
      ? buyout
      : half;
  s.cash -= paid;
  const kids = dependants(s);
  const weekends = id === "peer:weekends" || (court && !won);
  for (const { id } of kids) {
    s.memories = s.memories.filter(
      (k) => k !== id + ":schooldays" && k !== id + ":maintenance",
    );
    if (won || weekends)
      s.memories.push(id + (won ? ":schooldays" : ":maintenance"));
    s.used.push(id === "child" ? "care" : "secondCare");
  }
  s.people.peer.trust = clamp(s.people.peer.trust + (court ? -35 : 10));
  return [
    court
      ? "Your lawyer charged $4,000. The hearing lasted eleven minutes."
      : "You signed on the bonnet of a parked car.",
    `${s.people.peer.name} took ${money(paid)}.`,
    kids.length
      ? won
        ? "You got weekdays."
        : weekends
          ? "You got weekends. Maintenance comes out with the bills."
          : "You split the week down the middle."
      : "",
    id === "peer:sofa" ? "You gave them a pillow and the spare key." : "",
  ]
    .filter(Boolean)
    .join(" ");
}
