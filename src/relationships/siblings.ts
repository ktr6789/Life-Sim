import type { Choice, Life } from "../life";
import { clamp } from "./shared";

// What a sibling does once their big plan works. See siblingLeap.ts.
const ventures: Record<string, string> = {
  "a set designer": "a puppet theatre",
  "a park ranger": "a canoe trail",
  "a radio presenter": "a community radio station",
  "a boatbuilder": "a dinner ferry",
  "a marine biologist": "a rock pool school",
};
const gaps = { older: 3, twin: 0, younger: -3 };
export type SiblingKind = keyof typeof gaps;
export type Sibling = {
  gap?: number;
  field?: "boats" | "radio" | "marine";
  kind: SiblingKind;
  name: string;
  bond: number;
  creative: boolean;
  rift: boolean;
};
export function validSibling(s: Life) {
  const b = s.sibling;
  return (
    b === undefined ||
    (!!b &&
      Object.hasOwn(gaps, b.kind) &&
      ((b.gap === undefined && b.field === undefined) ||
        (!!s.lineage &&
          b.gap !== undefined &&
          Number.isSafeInteger(b.gap) &&
          Math.abs(b.gap) <= 50 &&
          Math.sign(b.gap) === Math.sign(gaps[b.kind]) &&
          ["boats", "radio", "marine"].includes(b.field ?? ""))) &&
      typeof b.name === "string" &&
      b.name.trim().length > 0 &&
      typeof b.rift === "boolean" &&
      typeof b.creative === "boolean" &&
      Number.isInteger(b.bond) &&
      b.bond >= 0 &&
      b.bond <= 100)
  );
}
export function addSibling(s: Life, kind: SiblingKind) {
  const names = ["Ash", "Rowan", "Alix", "Jules"].filter(
    (name) => name !== s.name,
  );
  s.sibling = {
    kind,
    name: names[s.seed % names.length],
    bond: 50,
    creative: s.seed % 2 === 0,
    rift: false,
  };
  if (kind !== "younger")
    s.log.push({
      age: 0,
      text:
        kind === "twin"
          ? "You shared a birthday with your twin, " + s.sibling.name + "."
          : s.sibling.name +
            ", your three-year-old sibling, insisted on choosing your first socks.",
    });
}
export function siblingInfo(s: Life, playerAge = s.age) {
  const b = s.sibling;
  if (!b) return null;
  const age = playerAge + (b.gap ?? gaps[b.kind]);
  if (age < 0) return null;
  const path = b.field
    ? {
        radio: "a radio presenter",
        boats: "a boatbuilder",
        marine: "a marine biologist",
      }[b.field]
    : b.creative
      ? "a set designer"
      : "a park ranger";
  const venture =
    age >= 25 && s.memories.some((key) => key.startsWith("leap:good:"));
  const role =
    b.kind === "twin"
      ? "Twin"
      : b.kind === "older"
        ? "Older sibling"
        : "Younger sibling";
  return {
    age,
    role,
    name: b.name,
    bond: b.bond,
    path,
    detail:
      age >= 18
        ? venture
          ? b.name + " runs " + ventures[path] + "."
          : b.name + " works as " + path + "."
        : b.creative
          ? "Always drawing the next big idea."
          : "Happiest exploring outdoors.",
  };
}
export function siblingYear(s: Life, age = s.age) {
  const b = siblingInfo(s, age);
  if (!b) return;
  if (b.age === 0)
    s.log.push({
      age,
      text:
        "Your younger sibling " +
        b.name +
        " arrived. You spent the afternoon counting tiny fingers.",
    });
  if (b.age === 18)
    s.log.push({
      age,
      text:
        b.name +
        " chose a path of their own and started training as " +
        b.path +
        ".",
    });
}
export function closeSibling(s: Life) {
  const b = siblingInfo(s);
  return b && b.age >= 18 && b.bond >= 70 && !s.sibling?.rift ? b.name : null;
}
export function siblingActions(s: Life) {
  const b = siblingInfo(s);
  const options: Record<string, string> = {};
  if (
    b &&
    s.age >= 5 &&
    s.age < s.end &&
    !s.choice &&
    !s.used.includes("sibling") &&
    s.energy >= 20
  )
    options.sibling = "Spend time with " + b.name;
  return options;
}
export function siblingPlan(s: Life): Choice | null {
  const b = siblingInfo(s);
  if (!b || !siblingActions(s).sibling) return null;
  const options: Record<string, string> = {};
  if (s.sibling?.rift) options["sib:repair"] = "Offer an apology";
  else {
    if (s.age < 18 && !s.memories.includes("sib:build"))
      options["sib:build"] = "Build a cardboard town together";
    if (
      s.age >= 18 &&
      s.memories.includes("sib:build") &&
      !s.memories.includes("sib:revisit")
    )
      options["sib:revisit"] = "Open the old moving box";
    options["sib:time"] = s.sibling?.creative
      ? "Sketch the street together"
      : "Walk the river trail";
    options["sib:argue"] =
      s.age < 18 ? "Argue about sharing" : "Bring up an old rivalry";
  }
  return {
    title: b.name + " · " + b.role,
    text:
      b.detail +
      " Bond " +
      b.bond +
      "/100. " +
      (closeSibling(s) ? "You can count on each other for support. " : "") +
      "Each visit takes 20 energy.",
    options: { ...options, "sib:back": "Decide later" },
  };
}
export function siblingTime(s: Life, id: string) {
  const b = s.sibling;
  if (!b || !Object.hasOwn(siblingPlan(s)?.options ?? {}, id)) return false;
  if (id === "sib:back") return true;
  s.energy -= 20;
  s.used.push("sibling");
  let text: string;
  if (id === "sib:argue") {
    b.rift = true;
    b.bond = clamp(b.bond - 15);
    text = "You and " + b.name + " fell out over who always got first pick.";
  } else {
    b.bond = clamp(b.bond + (id === "sib:repair" ? 15 : 10));
    s.mood = clamp(s.mood + 4);
    if (id === "sib:repair") {
      b.rift = false;
      text =
        b.name +
        " listened to your apology and made room beside you on the sofa.";
    } else if (id === "sib:build")
      text =
        "You and " +
        b.name +
        " built a cardboard town. Even the post office had a letterbox.";
    else if (id === "sib:revisit")
      text =
        "Inside the cardboard post office, " +
        b.name +
        " found an envelope addressed to your grown-up selves.";
    else if (b.creative) {
      s.skill = clamp(s.skill + 3);
      text = b.name + " drew the rooftops while you worked on the windows.";
    } else {
      s.fitness = clamp(s.fitness + 3);
      text =
        "You and " +
        b.name +
        " followed a river trail and found the perfect skipping stones.";
    }
  }
  if (!s.memories.includes(id)) s.memories.push(id);
  s.log.push({ age: s.age, text });
  return true;
}
export function siblingStory(s: Life) {
  const b = siblingInfo(s);
  if (!b) return null;
  const memories: string[] = [];
  if (s.memories.includes("sib:build"))
    memories.push("You built a cardboard town together.");
  if (s.memories.includes("sib:revisit"))
    memories.push(
      "You found a childhood letter addressed to your grown-up selves.",
    );
  if (s.memories.includes("sib:repair"))
    memories.push("An apology helped you make up after a fight.");
  return {
    id: "sibling",
    title: b.role + " · " + b.name,
    detail: b.detail,
    memories,
  };
}
