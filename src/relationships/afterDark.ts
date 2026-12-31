import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { city, clamp, money } from "./shared";
import { roll, yearRoll } from "../storyMix";
import { vary } from "../wording";

// A shop for adults. What you buy can turn up later, in front of the wrong person.
export const toys = {
  oil: ["Massage oil", 25],
  mask: ["A silk blindfold", 20],
  rope: ["Soft rope", 45],
  lace: ["Something made of lace", 70],
  wand: ["A vibrator", 80],
  grand: ["The Ambassador", 140],
} as const;
export type Toy = keyof typeof toys;
export const isToy = (id: unknown): id is Toy =>
  typeof id === "string" && Object.hasOwn(toys, id);
const effort = 10;
const postage = 10;

export const canShop = (s: Life) =>
  s.nsfw && s.age >= 19 && s.age < s.end && !away(s);
export function shopPlan(s: Life): Choice {
  const own = s.toys ?? [];
  const options: Record<string, string> = {};
  for (const [id, [name, price]] of Object.entries(toys)) {
    if (isToy(id) && own.includes(id)) continue;
    if (s.energy >= effort && s.cash >= price)
      options["dark:buy:" + id] =
        `${name} · ${money(price)} · ${effort} energy`;
    if (s.cash >= price + postage)
      options["dark:post:" + id] =
        `Order ${name[0].toLowerCase() + name.slice(1)} · ${money(price + postage)} posted`;
  }
  return {
    title: "After Dark",
    text:
      `The shop is above a tile showroom in ${city(s)}. The person at the till is knitting. “Take your time,” they say. “Everybody does a lap first.” ` +
      (own.length
        ? `You own ${own.map((id) => toys[id][0].toLowerCase()).join(", ")}.`
        : "You don’t own anything from here yet.") +
      " You can order from home, in plain packaging, if the post behaves.",
    options: { ...options, "dark:back": "Leave with your collar up" },
  };
}
export function shopAction(s: Life, command: string) {
  if (command === "dark:back") return true;
  const [, how, id] = command.split(":");
  if (!canShop(s) || !isToy(id) || !Object.hasOwn(shopPlan(s).options, command))
    return false;
  const [name, price] = toys[id];
  const posted = how === "post";
  s.cash -= price + (posted ? postage : 0);
  if (!posted) s.energy -= effort;
  (s.toys ??= []).push(id);
  const thing = name[0].toLowerCase() + name.slice(1);
  const awkward = yearRoll(s, command) < 0.4;
  if (awkward) s.mood = clamp(s.mood - 3);
  s.log.push({
    age: s.age,
    private: "solo",
    text: posted
      ? awkward
        ? vary(s, [
            `You ordered ${thing}. It went to number 14. They brought it round, resealed, with a different brand of tape.`,
            `You ordered ${thing} and typed the work address out of habit. Reception signed for it.`,
            `You ordered ${thing}. The plain packaging had come open at one end. The courier shook your hand.`,
          ])
        : vary(s, [
            `You ordered ${thing}. It came in a box marked “Printer parts”. You don’t own a printer.`,
            `You ordered ${thing}. It arrived in three days, wrapped better than anything your family has ever given you.`,
          ])
      : awkward
        ? vary(s, [
            `You bought ${thing}. Your old maths teacher was behind you in the queue. You both studied the ceiling.`,
            `You bought ${thing}. The till printed “AFTER DARK” so loudly that the tile showroom came up to look.`,
            `You bought ${thing}. The bag split outside the bank. A child handed it back to you and said you’d dropped your torch.`,
          ])
        : vary(s, [
            `You bought ${thing}. The person at the till said, “Good choice,” in the tone of somebody selling cheese.`,
            `You bought ${thing}. You were given a loyalty card. Nine more and you get a mug.`,
          ]),
  });
  return true;
}
export const validToys = (s: Life) =>
  (s.toys === undefined ||
    (Array.isArray(s.toys) &&
      s.age >= 19 &&
      s.toys.every(isToy) &&
      new Set(s.toys).size === s.toys.length)) &&
  (s.frank === undefined || s.frank === true);
export function toyStories(s: Life) {
  return s.nsfw && s.toys?.length === Object.keys(toys).length
    ? ["You bought one of everything in After Dark and got the mug."]
    : [];
}
// Everyone takes to some things and not to others, and it never changes.
export const takesTo = (s: Life, who: string, thing: string) =>
  roll(s.seed, `bed:${who}:${thing}`);
