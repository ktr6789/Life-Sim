import type { Choice, Life } from "./life";
import { childInfo } from "./relationships/parenting";
import { lateHeirs } from "./lateLife";
import { money } from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { closeSibling, siblingInfo } from "./relationships/siblings";

const supportAge = 76;
const fee = 400;
const plans = {
  "support:paid": {
    energy: 100,
    cost: fee,
    story: "You hired help at home and kept mornings free for yourself.",
  },
  "support:solo": {
    energy: 65,
    cost: 0,
    story: "You chose to manage your home at your own pace.",
  },
  "support:circle": {
    energy: 85,
    cost: 0,
    story: "You shared errands with someone close to you.",
  },
};

export function supportPlan(s: Life) {
  const key = s.memories.find((id) => Object.hasOwn(plans, id)) as
    keyof typeof plans | undefined;
  return key ? plans[key] : null;
}

function helper(s: Life) {
  const child = childInfo(s);
  if (child && child.age >= 18) return child.name;
  const sibling = closeSibling(s);
  if (sibling) return sibling;
  if (s.people.friend.closeness >= 60) return s.people.friend.name;
  return null;
}

function beneficiaries(s: Life) {
  const child = childInfo(s);
  const names: Record<string, string> = {
    "will:friend": s.people.friend.name,
    "will:school": "your old school",
    "will:partner": s.people.peer.name,
  };
  if (child && child.age >= 0) names["will:child"] = child.name;
  const younger = childInfo(s, "second");
  if (younger && younger.age >= 0) names["will:second"] = younger.name;
  for (const r of s.connections?.others ?? [])
    names["will:past:" + r.id] = r.person.name;
  const sibling = siblingInfo(s);
  if (sibling) names["will:sibling"] = sibling.name;
  return Object.assign(names, lateHeirs(s));
}

export function beneficiaryId(s: Life) {
  const names = beneficiaries(s);
  return s.memories.find((key) => Object.hasOwn(names, key));
}
export function beneficiary(s: Life) {
  const id = beneficiaryId(s);
  return id ? beneficiaries(s)[id] : null;
}

export function laterOptions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < retirementAge || s.age >= s.end || s.choice) return options;
  options.will = beneficiary(s) ? "Review your will" : "Write a will";
  if (s.age >= supportAge && !s.used.includes("support"))
    options.support = "Review home support";
  return options;
}

export function laterChoice(s: Life, id: string): Choice {
  const options: Record<string, string> = {};
  if (id === "support") {
    const name = helper(s);
    options["support:solo"] =
      `Manage on my own · ${plans["support:solo"].energy} energy`;
    if (name)
      options["support:circle"] =
        `Share errands with ${name} · ${plans["support:circle"].energy} energy`;
    options["support:paid"] =
      `Hire home help · ${money(fee)}/mo · ${plans["support:paid"].energy} energy`;
    if (supportPlan(s)) options["support:later"] = "Keep my arrangement";
    return {
      title: "A little help at home",
      text: "Shopping, cooking and laundry are taking up more of the week. How would you like to handle them? Your new energy allowance starts next birthday. Review support in Assets each year.",
      options,
    };
  }
  const current = beneficiary(s);
  for (const [key, name] of Object.entries(beneficiaries(s))) {
    if (key === "will:partner" && !s.dating) continue;
    if (key.startsWith("will:past:") || key.startsWith("will:late:")) continue;
    options[key] = "Leave savings to " + name;
  }
  options["will:later"] = current ? "Keep my will" : "Decide later";
  return {
    title: "Putting things in order",
    text:
      (current ? `You named ${current}. ` : "") +
      "Who should receive your remaining savings? Naming someone costs nothing. The choice stands even after a separation. You can revise it in Assets.",
    options,
  };
}

export function laterBirthday(s: Life) {
  if (s.age === supportAge) return laterChoice(s, "support");
  if (s.age === 80 && !beneficiary(s)) return laterChoice(s, "will");
  if (s.age === 85)
    return {
      title: "A letter for later",
      text: `You find the stationery you saved for special occasions. A folded note from ${s.people.friend.name} falls out. What would you like to pass on?`,
      options: {
        "farewell:friend": `Thank ${s.people.friend.name} for the years together`,
        "farewell:school": "Write to the next class at your old school",
        "farewell:keep": "Keep the note for yourself",
      },
    };
  return null;
}

export function letterStory(s: Life) {
  if (s.memories.includes("farewell:friend"))
    return `You wrote to ${s.people.friend.name} about the ordinary days you would choose to live twice.`;
  if (s.memories.includes("farewell:school"))
    return "You sent the new class a letter about the first day you were brave enough to speak up.";
  if (s.memories.includes("farewell:keep"))
    return "You slipped an old friend's note between the pages of your favourite book.";
  return null;
}

export function finishLater(s: Life, id: string) {
  if (
    id.startsWith("farewell:") &&
    s.age === 85 &&
    Object.hasOwn(laterBirthday(s)?.options ?? {}, id)
  ) {
    s.memories.push(id);
    s.log.push({ age: s.age, text: letterStory(s)! });
    return true;
  }
  const type = id.startsWith("will:") ? "will" : "support";
  if (
    !laterOptions(s)[type] ||
    !Object.hasOwn(laterChoice(s, type).options, id)
  )
    return false;
  if (id.endsWith(":later")) return true;
  s.memories = s.memories.filter((key) => !key.startsWith(type + ":"));
  s.memories.push(id);
  if (type === "support") s.used.push(type);
  const plan = supportPlan(s);
  const text =
    type === "will"
      ? `You named ${beneficiary(s)} in your will. You can change it in Assets.`
      : `${plan!.story} Your next birthday starts with ${plan!.energy} energy.`;
  s.log.push({ age: s.age, text });
  return true;
}

export function estateStory(s: Life) {
  const name = beneficiary(s);
  if (!name || s.age < s.end) return null;
  if (s.cash <= 0)
    return `You named ${name} in your will. There were no savings to distribute.`;
  return `Under your will, ${money(s.cash)} went to ${name}.`;
}
