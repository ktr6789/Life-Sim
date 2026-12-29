import type { Life, Choice } from "./life";
import { clamp } from "./relationships/shared";

export type Interest = "arts" | "outdoors";
const priorities = {
  growth: "Learning · study, take a course or try a hobby",
  connection: "Connection · a shared hobby, group dinner or live show",
  discovery: "Discovery · a holiday or time outdoors",
};
type Priority = keyof typeof priorities;
export type Personality = {
  social: number;
  arts: number;
  outdoors: number;
  priority?: Priority;
  years: number;
};
function traits(s: Life): Personality {
  return s.personality ?? { social: 0, arts: 0, outdoors: 0, years: 0 };
}
export function validPersonality(s: Life) {
  const p = s.personality;
  return (
    p === undefined ||
    (!!p &&
      [p.social, p.arts, p.outdoors, p.years].every(Number.isInteger) &&
      Math.abs(p.social) <= 4 &&
      p.arts >= 0 &&
      p.outdoors >= 0 &&
      p.years >= 0 &&
      p.years <= s.age &&
      (p.priority === undefined || Object.hasOwn(priorities, p.priority)))
  );
}
function sociability(s: Life) {
  const upbringing = s.memories.filter((m) =>
    m.startsWith("play:group:"),
  ).length;
  return (s.seed % 3) - 1 + upbringing * 2 + traits(s).social;
}
export function sharedInterest(s: Life, key: string) {
  const p = traits(s);
  const has = (...keys: string[]) => keys.some((k) => s.memories.includes(k));
  if (key === "arts")
    return !!(
      p.arts ||
      has("map", "coding", "friend:release") ||
      s.studio?.credit ||
      s.music?.catalogue.length
    );
  if (key === "outdoors")
    return !!(
      p.outdoors ||
      has("race", "athletics", "run:trained") ||
      s.football?.seasons
    );
  return false;
}
export function personalitySummary(s: Life) {
  const social = sociability(s);
  const style =
    social > 0
      ? "Enjoys company"
      : social < 0
        ? "Enjoys quiet time"
        : "Equally happy alone or in company";
  const interests = [
    sharedInterest(s, "arts") ? "Creative arts" : "",
    sharedInterest(s, "outdoors") ? "Outdoors" : "",
  ].filter(Boolean);
  return (
    style +
    ". " +
    (interests.length
      ? "Interests · " + interests.join(", ") + ". "
      : "Still discovering interests. ")
  );
}
export function satisfaction(s: Life) {
  const n = traits(s).years;
  return n + " fulfilling year" + (n === 1 ? "" : "s");
}
function moodGain(s: Life, company: boolean) {
  const social = sociability(s);
  return !social ? 5 : social > 0 === company ? 7 : 3;
}
export function interests(s: Life, hobby?: Interest): Choice {
  const options: Record<string, string> = {};
  const back = { "self:back": "Back to life" };
  const p = traits(s);
  const ready = !s.used.includes("hobby") && s.energy >= 20;
  if (ready && (hobby === "arts" || hobby === "outdoors")) {
    return {
      title: hobby === "arts" ? "Sketchbook" : "Birdwatching",
      hobby,
      text: "Spend 20 energy. Sketching builds skills and birdwatching builds fitness. Your preference for company can change with practice.",
      options: {
        "self:solo": "Go alone · +" + moodGain(s, false) + " mood",
        "self:friend":
          "Invite " +
          s.people.friend.name +
          " · +" +
          moodGain(s, true) +
          " mood",
        ...back,
      },
    };
  }
  if (ready) {
    options["self:arts"] = "Sketch your neighbourhood";
    options["self:outdoors"] = "Go birdwatching";
  }
  for (const [key, name] of Object.entries(priorities))
    if (key !== p.priority) options["self:" + key] = "Prioritise " + name;
  return {
    title: "Interests and values",
    text:
      personalitySummary(s) +
      "One hobby a year · 20 energy. Choose a priority for free. Following it adds one fulfilling year on your next birthday. " +
      (p.priority
        ? "Current priority · " + priorities[p.priority] + ". "
        : "") +
      satisfaction(s) +
      ".",
    options: { ...options, ...back },
  };
}
export function reflect(s: Life, id: string, hobby?: Interest) {
  if (s.age < 5 || !Object.hasOwn(interests(s, hobby).options, id))
    return false;
  if (id === "self:back") return true;
  const key = id.slice(5);
  if (key === "arts" || key === "outdoors") {
    s.choice = interests(s, key);
    return true;
  }
  const p = (s.personality ??= traits(s));
  let text: string;
  if (Object.hasOwn(priorities, key)) {
    p.priority = key as Priority;
    text =
      "You decided to make time for " +
      priorities[p.priority].split(" · ")[0].toLowerCase() +
      ".";
  } else if (hobby) {
    const together = key === "friend";
    const arts = hobby === "arts";
    s.mood = clamp(s.mood + moodGain(s, together));
    s.energy -= 20;
    if (arts) s.skill = clamp(s.skill + 2);
    else s.fitness = clamp(s.fitness + 2);
    if (together)
      s.people.friend.closeness = clamp(s.people.friend.closeness + 4);
    s.used.push(
      "hobby",
      together ? "hobby:friend" : "hobby:solo",
      "hobby:" + hobby,
    );
    p[hobby]++;
    p.social = Math.max(
      -4,
      Math.min(4, p.social + (together ? 1 : -1) * (s.age < 18 ? 2 : 1)),
    );
    const who = together ? "You and " + s.people.friend.name : "You";
    const moment = arts
      ? [
          " sketched the corner shop just before the lights came on.",
          " drew the same street from memory. Every roof came out a different height.",
          " filled a page with faces from the bus stop.",
        ]
      : [
          " watched a magpie hide bread in a drainpipe.",
          " recognised a familiar call before the bird came into view.",
          " counted seven different birds in one tree.",
        ];
    text = who + moment[(p[hobby] - 1) % moment.length];
  } else return false;
  s.log.push({ age: s.age, text });
  return true;
}
export function reflectYear(s: Life) {
  const p = s.personality;
  if (!p?.priority) return;
  const keys = {
    growth: ["study", "practice", "uni:studied", "hobby", "budget:class"],
    connection: ["hobby:friend", "groupDinner", "music:live"],
    discovery: ["holiday", "hobby:outdoors", "run"],
  };
  if (keys[p.priority].some((k) => s.used.includes(k))) p.years++;
}
