import type { Life, Choice } from "../life";
import { vary } from "../wording";
import { money, clamp, familyParents, city, parentLabel } from "./shared";
import { closeSibling } from "./siblings";
import { allowances, familyBudget } from "../familyBudget";
type Parent = "mum" | "dad";
const fee = 900;
export const careWindow = 3;
function years(s: Life, id: Parent) {
  return s.memories.filter((key) => key.startsWith(id + ":care:")).length;
}
function settled(s: Life, id: Parent) {
  return (
    s.memories.includes(id + ":inherit") || s.memories.includes(id + ":donate")
  );
}
function share(s: Life) {
  return (allowances[familyBudget(s)] * 60) / (s.sibling ? 2 : 1);
}
export function parentTask(s: Life, id: Parent) {
  if (
    s.age < 18 ||
    s.age >= s.end ||
    !familyParents(s).includes(id) ||
    (s.lineage && id === "mum")
  )
    return null;
  const left = s.people[id].lostAt - s.age;
  if (left <= 0)
    return settled(s, id) ? null : "Remember and settle the estate";
  if (left <= careWindow && !s.used.includes(id + ":arrange"))
    return "Plan help at home";
  return null;
}
// Family news worth stopping for. It clears next birthday or once handled.
export function familyNotice(s: Life) {
  for (const id of familyParents(s)) {
    const label = parentTask(s, id);
    const left = s.people[id].lostAt - s.age;
    if (!label || (left !== 0 && left !== careWindow)) continue;
    const who = s.lineage ? s.people[id].name : parentLabel(s, id);
    return {
      action: id + ":arrange",
      label,
      text: left
        ? who + " could use some help at home"
        : who + " passed away this year",
    };
  }
  return null;
}
export function arrangements(s: Life, id: Parent): Choice | null {
  const title = parentTask(s, id);
  if (!title) return null;
  const who = s.lineage ? s.people[id].name : parentLabel(s, id);
  const options: Record<string, string> = {};
  const prefix = "family:" + id + ":";
  let text: string;
  if (s.age >= s.people[id].lostAt) {
    text =
      who +
      " left a small savings account. " +
      (s.sibling ? "You and " + s.sibling.name + " have equal shares. " : "") +
      "Your share is " +
      money(share(s)) +
      ". " +
      (years(s, id)
        ? "The shopping lists from your time helping at home are still on the fridge. "
        : "") +
      "How would you like to remember " +
      who +
      "?";
    options[prefix + "keep"] = "Gather over tea and keep " + money(share(s));
    options[prefix + "donate"] =
      "Donate your share to the neighbourhood kitchen";
  } else {
    const sibling = closeSibling(s);
    text =
      who +
      " wants to stay independent but would welcome help with groceries and appointments. Pick a plan for this year. You can decide again next birthday. Home visits take 20 energy and a local service costs " +
      money(fee) +
      ".";
    if (s.energy >= 20)
      options[prefix + "visit"] =
        (city(s) === "Sydney"
          ? "Visit each week"
          : "Organise deliveries and video calls") + " · 20 energy";
    if (sibling && s.energy >= 10)
      options[prefix + "share"] =
        "Share errands with " + sibling + " · 10 energy";
    if (s.cash >= fee)
      options[prefix + "service"] = "Pay for a local helper · " + money(fee);
  }
  options[prefix + "back"] = "Decide later";
  return { title, text, options };
}
export function arrange(s: Life, key: string) {
  const [, id, mode] = key.split(":");
  if (id !== "mum" && id !== "dad") return false;
  if (mode === "back") return true;
  if (!Object.hasOwn(arrangements(s, id)?.options ?? {}, key)) return false;
  const parent = s.people[id];
  const who = s.lineage ? parent.name : parentLabel(s, id);
  let text: string;
  if (mode === "donate" || mode === "keep") {
    const gift = mode === "donate";
    s.memories.push(id + (gift ? ":donate" : ":inherit"));
    if (gift) s.mood = clamp(s.mood + 5);
    else s.cash += share(s);
    text = gift
      ? "You donated " +
        money(share(s)) +
        " in memory of " +
        who +
        ". The kitchen made an extra place at every table."
      : "You brought out " +
        who +
        "’s chipped teapot and told stories until the tea went cold. You inherited " +
        money(share(s)) +
        ".";
  } else {
    s.memories.push(id + ":care:" + s.age);
    s.used.push(id + ":arrange");
    parent.closeness = clamp(parent.closeness + 5);
    if (mode === "service") {
      s.cash -= fee;
      text =
        vary(s, [
          who +
            " chose a local helper who knew which fruit stall sold the best peaches.",
          "The helper says " + who + " cheats at cards. It’s going well.",
          who + " and the helper have started a feud with the pharmacy.",
        ]) +
        " You paid " +
        money(fee) +
        " for the year.";
    } else if (mode === "share" && s.sibling) {
      s.energy -= 10;
      s.sibling.bond = clamp(s.sibling.bond + 4);
      text =
        "You and " +
        s.sibling.name +
        " split the errands. " +
        who +
        " put the rota on the fridge.";
    } else {
      s.energy -= 20;
      text =
        city(s) === "Sydney"
          ? vary(s, [
              "You took " +
                who +
                " shopping every week. Half the list was an excuse to stop for tea.",
              "You drove " +
                who +
                " to nine appointments. They knew every receptionist by name.",
              "You changed the high light bulbs for " +
                who +
                ", who stood below and gave directions.",
            ])
          : "You called " +
            who +
            " when the groceries arrived and cooked the same meal on video.";
    }
  }
  s.log.push({ age: s.age, text });
  return true;
}
export function careStories(s: Life, id: Parent) {
  const n = years(s, id);
  const lines: string[] = [];
  if (n)
    lines.push(
      "You arranged " +
        n +
        (n === 1 ? " year" : " years") +
        " of support at home.",
    );
  if (s.memories.includes(id + ":donate"))
    lines.push("You gave your inheritance to the neighbourhood kitchen.");
  if (s.memories.includes(id + ":inherit"))
    lines.push("You shared stories over tea and kept your inheritance.");
  return lines;
}
