import type { Life } from "../life";
import { away } from "../crime/state";
import { communal } from "../belief/state";
import { offWorld } from "../orbit/state";
import { atSea } from "../sea/state";
import { clamp } from "../relationships/shared";
import { roll } from "../storyMix";
import { scenes } from "./scenes";

export const ways = [
  "desk",
  "college",
  "uniform",
  "con",
  "language",
  "forced",
  "eye",
] as const;
export type Way = (typeof ways)[number];
export const posts = [
  "junior diplomat",
  "station chief",
  "ambassador",
  "head of the service",
  "basement clerk",
] as const;
export const ends = [
  "",
  "retired",
  "defected",
  "burned",
  "handed on",
  "resigned",
  "charged",
  "leaked",
] as const;
export const names = ["Brinna", "Vasko", "Elset"];
export const suspects = ["Torven", "Issel", "Neris", "Velden"];
export const mole = (s: Life) => Math.floor(roll(s.seed, "spy:mole") * 4);
const states = [
  "unknown",
  "working",
  "frightened",
  "in love",
  "safe",
  "dead",
  "walked",
  "exposed",
] as const;
export type Source = {
  state: (typeof states)[number];
  trust: number;
  risk: number;
  reports: number;
};
export type Spy = {
  from: number;
  way: Way;
  post: (typeof posts)[number];
  end: (typeof ends)[number];
  worked: number;
  official: number;
  briefs: number;
  heat: number;
  sales: number;
  side: "home" | "both" | "confessed";
  hunt: "open" | "right" | "wrong";
  book: boolean;
  pass: boolean;
  photo: boolean;
  crisis: "waiting" | "settled" | "failed";
  archive: number;
  inquiry: number;
  demand: number;
  family: number;
  asked: string[];
  lies: number;
  sources: Source[];
  partner?: { name: string; told: boolean };
  childLie?: boolean;
  friendLie?: boolean;
  history?: {
    seen: Record<string, number>;
    due: { key: string; age: number }[];
  };
};
export function queue(p: Spy, key: string, age: number) {
  const h = (p.history ??= { seen: {}, due: [] });
  if (!Object.hasOwn(h.seen, key) && !h.due.some((d) => d.key === key))
    h.due.push({ key, age });
}
// On a ship, in orbit or on the ice. The desk can wait.
export const gone = (s: Life) => atSea(s) || offWorld(s);
export const canSpy = (s: Life) =>
  s.age >= 18 && s.age < s.end && !away(s) && !communal(s) && !s.dropout;
export function join(s: Life, way: Way) {
  const forced = way === "forced";
  const p: Spy = {
    from: s.age,
    way,
    post: "junior diplomat",
    end: "",
    worked: 0,
    official: way === "language" ? 2 : 0,
    briefs: way === "uniform" ? 1 : 0,
    heat: forced ? 2 : 0,
    sales: 0,
    side: forced ? "both" : "home",
    hunt: "open",
    book: false,
    pass: way === "eye",
    photo: false,
    crisis: "waiting",
    archive: s.age + 25,
    inquiry: 0,
    demand: forced ? s.age + 2 : 0,
    family: 0,
    asked: [],
    lies: 0,
    sources: names.map((_, i) => ({
      state: "unknown",
      trust: way === "con" || (way === "college" && i === 1) ? 2 : 1,
      risk: 0,
      reports: 0,
    })),
  };
  s.spy = p;
  note(
    s,
    forced
      ? "They had the file on you. You agreed to work for both offices. Neither would put it in writing."
      : "You took a part-time posting with the Orvela desk. Your first official duty was to find a flag that would fit in a taxi.",
  );
}
export function note(s: Life, text: string, mood = 0) {
  s.log.push({ age: s.age, text });
  s.mood = clamp(s.mood + mood);
}
export const alive = (a: Source) =>
  ["working", "frightened", "in love"].includes(a.state);
export function validSpy(s: Life) {
  const p = s.spy;
  if (p === undefined) return true;
  if (!p || typeof p !== "object") return false;
  const shape = (v: unknown, keys: string) =>
    !!v &&
    typeof v === "object" &&
    !Array.isArray(v) &&
    Object.keys(v).sort().join(" ") === keys.split(" ").sort().join(" ");
  const count = (v: number, max = 1000) =>
    Number.isSafeInteger(v) && v >= 0 && v <= max;
  return (
    shape(
      p,
      [
        "from way post end worked official briefs heat sales side hunt book pass photo crisis archive inquiry demand family asked lies sources",
        ...["history", "partner", "childLie", "friendLie"].filter((k) =>
          Object.hasOwn(p, k),
        ),
      ].join(" "),
    ) &&
    (p.partner === undefined ||
      (shape(p.partner, "name told") &&
        typeof p.partner.name === "string" &&
        !!p.partner.name.trim() &&
        typeof p.partner.told === "boolean")) &&
    [p.childLie, p.friendLie].every(
      (v) => v === undefined || typeof v === "boolean",
    ) &&
    (p.history === undefined ||
      (shape(p.history, "seen due") &&
        !!p.history.seen &&
        typeof p.history.seen === "object" &&
        !Array.isArray(p.history.seen) &&
        Object.entries(p.history.seen).every(
          ([key, i]) =>
            Object.hasOwn(scenes, key) &&
            count(i, scenes[key].answers.length - 1),
        ) &&
        Array.isArray(p.history.due) &&
        p.history.due.every(
          (d) =>
            shape(d, "key age") &&
            typeof d.key === "string" &&
            Object.hasOwn(scenes, d.key) &&
            scenes[d.key].due &&
            count(d.age) &&
            !Object.hasOwn(p.history!.seen, d.key),
        ) &&
        new Set(p.history.due.map((d) => d.key)).size ===
          p.history.due.length)) &&
    Array.isArray(p.asked) &&
    p.asked.every((id) => ["friend", "partner", "child"].includes(id)) &&
    new Set(p.asked).size === p.asked.length &&
    ways.includes(p.way) &&
    posts.includes(p.post) &&
    ends.includes(p.end) &&
    ["home", "both", "confessed"].includes(p.side) &&
    ["open", "right", "wrong"].includes(p.hunt) &&
    ["waiting", "settled", "failed"].includes(p.crisis) &&
    [p.pass, p.photo, p.book].every((v) => typeof v === "boolean") &&
    count(p.from, s.age) &&
    p.from >= 18 &&
    count(p.worked, s.age) &&
    [
      p.archive,
      p.inquiry,
      p.demand,
      p.family,
      p.official,
      p.briefs,
      p.heat,
      p.sales,
      p.lies,
    ].every((n) => count(n)) &&
    Array.isArray(p.sources) &&
    p.sources.length === names.length &&
    p.sources.every(
      (a) =>
        shape(a, "state trust risk reports") &&
        states.includes(a.state) &&
        count(a.trust, 5) &&
        count(a.risk, 5) &&
        count(a.reports),
    )
  );
}
export function spyStories(s: Life) {
  const p = s.spy;
  if (!p) return [];
  const lines = [
    `You joined the Orvela desk at ${p.from}. Your last post was ${p.post}. ${p.official} agreements went on the record. ${p.briefs} briefings stayed off it.`,
  ];
  if (p.hunt !== "open")
    lines.push(
      p.hunt === "right"
        ? `You caught ${suspects[mole(s)]} passing the embassy minutes to Kestane.`
        : "You named the wrong person. The minutes kept getting out.",
    );
  p.sources.forEach((a, i) => {
    if (a.state !== "unknown")
      lines.push(
        `${names[i]} gave you ${a.reports} reports. ${a.state === "dead" ? "You sent them back once too often. They were killed." : a.state === "safe" ? "You got them out." : a.state === "walked" ? "They left on their own terms." : a.state === "exposed" ? "They worked for both sides." : "Their file stayed open."}`,
      );
  });
  if (p.sales)
    lines.push(`You sold ${p.sales} confidential papers to Kestane.`);
  if (p.crisis === "settled") lines.push("You brought the trawler crews home.");
  if (p.lies)
    lines.push(
      `You told the trade story at home ${p.lies === 1 ? "once" : p.lies + " times"}.`,
    );
  if (p.end) lines.push(`The last entry on your file read “${p.end}”.`);
  if (p.book) lines.push("Your memoir ran to forty pages after clearance.");
  return lines;
}
export function spyNotice(s: Life) {
  const p = s.spy;
  return !p
    ? null
    : p.end === "defected"
      ? "Two papers printed the same photograph under different names."
      : p.end === "leaked"
        ? "The dock families sent a wreath. The embassy didn’t."
        : p.post === "ambassador"
          ? "Ambassador to Orvela. The rest of the entry is blank."
          : "Worked in trade. The notice had been cleared in advance.";
}
