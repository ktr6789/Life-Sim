import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { fedByFling } from "../habits";
import { roll, yearRoll } from "../storyMix";
import { vary } from "../wording";
import { surprise, warning } from "./pregnancy";
import { isMove, startBed } from "./bedroom";
import { clamp, known, type Contact } from "./shared";

// Only these two can ever be flirted with. Relatives are never on the list.
export type Crush = "friend" | "peer";
type Spark = {
  // The friend, or whoever the peer was at the time.
  id: string;
  love: number;
  lust: number;
  nights: number;
  // They’ve said no for good.
  no?: boolean;
  // How you both left it after a night together.
  deal?: "casual" | "over";
  // What you’ve learnt they enjoy.
  likes?: string[];
};
export type Sparks = Spark[];

const adult = 19;
const crush = (id: Contact): id is Crush => id === "friend" || id === "peer";
export const crushKey = (s: Life, id: Crush) =>
  id === "friend" ? "friend" : (s.connections?.active ?? "original");
export const bondWith = (s: Life, id: Crush) =>
  s.sparks?.find((x) => x.id === crushKey(s, id));
// Couples from before love was counted start from how close they already are.
const startingLove = (s: Life, id: Crush) =>
  id === "peer" && s.dating
    ? Math.round((s.people.peer.closeness + s.people.peer.trust) / 2)
    : 0;
export function begin(s: Life, id: Crush) {
  let spark = bondWith(s, id);
  if (!spark) {
    spark = {
      id: crushKey(s, id),
      love: startingLove(s, id),
      lust: 0,
      nights: 0,
    };
    (s.sparks ??= []).push(spark);
  }
  return spark;
}

export function validSparks(s: Life) {
  const list = s.sparks;
  if (list === undefined) return true;
  const count = (n: unknown, max: number) =>
    Number.isInteger(n) && (n as number) >= 0 && (n as number) <= max;
  return (
    Array.isArray(list) &&
    s.age >= adult &&
    list.length <= 40 &&
    new Set(list.map((x) => x?.id)).size === list.length &&
    list.every(
      (x) =>
        !!x &&
        typeof x.id === "string" &&
        count(x.love, 100) &&
        count(x.lust, 100) &&
        count(x.nights, 1000) &&
        (x.no === undefined || x.no === true) &&
        (x.likes === undefined ||
          (Array.isArray(x.likes) && x.likes.every(isMove))) &&
        (x.deal === undefined || x.deal === "casual" || x.deal === "over"),
    )
  );
}

export type Bar = {
  label: "Closeness" | "Trust" | "Love" | "Lust";
  value: number;
};
export function bars(s: Life, id: Contact): Bar[] {
  const person = s.people[id];
  const list: Bar[] = [
    { label: "Closeness", value: person.closeness },
    { label: "Trust", value: person.trust },
  ];
  if (!crush(id)) return list;
  const spark = bondWith(s, id);
  if (spark || (id === "peer" && s.dating))
    list.push({ label: "Love", value: spark?.love ?? startingLove(s, id) });
  if (spark && s.nsfw) list.push({ label: "Lust", value: spark.lust });
  return list;
}

function closed(s: Life, id: Crush) {
  if (bondWith(s, id)?.no || bondWith(s, id)?.deal === "over") return true;
  return id === "friend"
    ? !!s.lineage || s.memories.some((k) => k.startsWith("friend:wedding:"))
    : !s.dating &&
        ["peer:end", "peer:friendsOnly"].some((k) => s.memories.includes(k));
}
// Some people will never see you that way.
const interested = (s: Life, id: Crush) =>
  id === "friend"
    ? roll(s.seed, "flirt:friend") < 0.5
    : s.dating || crushKey(s, id) !== "original" || s.seed % 7 !== 1;
const cheating = (s: Life, id: Crush) =>
  id === "friend" && s.dating && !s.lovers?.open;

function flirtOdds(s: Life, id: Crush) {
  const love = bondWith(s, id)?.love ?? startingLove(s, id);
  return Math.round(
    Math.min(
      90,
      35 +
        s.people[id].closeness * 0.4 +
        love * 0.2 -
        (cheating(s, id) ? 20 : 0),
    ),
  );
}
function seduceOdds(s: Life, id: Crush) {
  const spark = bondWith(s, id);
  if (!spark) return 0;
  return Math.round(
    Math.min(
      90,
      Math.max(
        5,
        5 + spark.lust * 0.75 + spark.love * 0.2 - (cheating(s, id) ? 20 : 0),
      ),
    ),
  );
}

export function flirtOptions(s: Life, id: Contact) {
  const options: Record<string, string> = {};
  if (!crush(id) || s.age < adult || !known(s, id) || away(s) || closed(s, id))
    return options;
  const { name } = s.people[id];
  if (s.energy >= 10)
    options["flirt:say:" + id] =
      `Flirt with ${name} · ${flirtOdds(s, id)}% chance · 10 energy`;
  // Couples have “Talk about sex” instead.
  if (
    s.nsfw &&
    s.energy >= 20 &&
    bondWith(s, id)?.lust &&
    !(id === "peer" && s.dating)
  )
    options["flirt:seduce:" + id] =
      `Seduce ${name} · ${seduceOdds(s, id)}% chance · 20 energy`;
  return options;
}

export function flirtAction(s: Life, command: string): boolean {
  const [, verb, id, answer] = command.split(":");
  if (id !== "friend" && id !== "peer") return false;
  const person = s.people[id];
  const { name } = person;
  const note = (text: string, hidden = false) =>
    s.log.push({ age: s.age, text, ...(hidden ? { private: "solo" } : {}) });

  if (verb === "say" || verb === "seduce") {
    if (!Object.hasOwn(flirtOptions(s, id), command)) return false;
    const spark = begin(s, id);
    const odds = verb === "say" ? flirtOdds(s, id) : seduceOdds(s, id);
    const works = yearRoll(s, command) * 100 < odds;
    s.used.push(command);
    s.energy -= verb === "say" ? 10 : 20;
    if (!interested(s, id)) {
      spark.no = true;
      spark.lust = 0;
      if (id === "peer") s.memories.push("peer:friendsOnly");
      note(
        vary(s, [
          `You flirted with ${name}. “Oh,” they said, very kindly. “No. But I’m keeping the compliment.”`,
          `You told ${name} they had lovely eyes. They told you that you’d make a lovely friend, and meant it.`,
        ]),
      );
      return true;
    }
    if (verb === "say") {
      if (!works) {
        spark.lust = clamp(spark.lust - 5);
        note(
          vary(s, [
            `You winked at ${name}. They asked if you had something in your eye.`,
            `You leaned on the bar beside ${name}. The bar was wet. They passed you a napkin.`,
            `You told ${name} your best line. They’d heard it, from someone taller.`,
            `You said something daring to ${name} as a truck went past. You decided not to repeat it.`,
          ]),
        );
        return true;
      }
      spark.love = clamp(spark.love + 6);
      spark.lust = clamp(spark.lust + 22);
      person.closeness = clamp(person.closeness + 3);
      s.mood = clamp(s.mood + 3);
      note(
        vary(s, [
          `You told ${name} they looked good. They said, “I know,” and went pink.`,
          `You and ${name} said goodnight at the door for forty minutes.`,
          `${name} fixed your collar. It hadn’t needed fixing.`,
          `You texted ${name} something bold and threw your phone on the bed. It buzzed before it landed.`,
          `You and ${name} shared a dessert. Neither of you was looking at the dessert.`,
        ]),
      );
      return true;
    }
    if (!works) {
      spark.lust = clamp(spark.lust - 15);
      note(
        vary(s, [
          `You asked ${name} to stay the night. “Not tonight,” they said. You called them a cab and waited with them.`,
          `You put on the good music for ${name}. They fell asleep on your sofa by the second song. You found them a blanket.`,
          `${name} kissed your cheek and said no. You said that was fine, and it was.`,
        ]),
        true,
      );
      return true;
    }
    s.choice = {
      title: "Neither of you is leaving",
      text:
        vary(s, [
          `The film ended an hour ago. ${name} is close enough that you can feel them breathing. “I’d like to stay,” they say. “If you’d like that too.”`,
          `${name} has one hand on the door and the other in yours. “Tell me to go home,” they say, not going home.`,
        ]) + (cheating(s, id) ? ` You think of ${s.people.peer.name}.` : ""),
      options: {
        [`flirt:night:${id}`]:
          "Spend the night together" +
          (cheating(s, id) ? ` · cheating on ${s.people.peer.name}` : "") +
          warning(s, "fling"),
        [`flirt:bye:${id}`]: "Say goodnight",
      },
    };
    return true;
  }

  const spark = bondWith(s, id);
  if (!spark) return false;
  if (verb === "bye") {
    spark.love = clamp(spark.love + 4);
    note(
      `You said goodnight to ${name} and listened to them go down the stairs.`,
    );
    return true;
  }
  if (verb === "night") {
    if (!s.nsfw) return false;
    if (s.frank) startBed(s, id);
    else afterNight(s, id);
    return true;
  }
  if (verb === "talk") {
    if (answer === "date" && id === "peer" && !s.dating) {
      s.memories.push("peer:since:" + s.age);
      s.dating = true;
      person.closeness = clamp(person.closeness + 15);
      spark.love = clamp(spark.love + 15);
      delete spark.deal;
      note(
        `“So we’re doing this,” ${name} said. You were already wearing their jumper.`,
      );
    } else if (answer === "casual") {
      spark.deal = "casual";
      note(
        `You and ${name} agreed to keep it easy. You shook hands on it, which made you both laugh.`,
      );
    } else if (answer === "over") {
      spark.deal = "over";
      spark.lust = 0;
      // A friendship can take a while to get over it.
      person.closeness = clamp(person.closeness - 8);
      note(
        `You and ${name} went back to being friends. It took a few odd lunches.`,
      );
    } else return false;
    return true;
  }
  return false;
}

// What a night together leaves behind. A partner isn’t a risk or a question.
export function afterNight(s: Life, id: Crush, told?: string) {
  const person = s.people[id];
  const { name } = person;
  const spark = begin(s, id);
  const couple = id === "peer" && s.dating;
  const note = (text: string) =>
    s.log.push({ age: s.age, text, private: couple ? true : "solo" });
  spark.nights++;
  spark.love = clamp(spark.love + 5);
  spark.lust = clamp(spark.lust - 20);
  person.closeness = clamp(person.closeness + 5);
  s.mood = clamp(s.mood + 8);
  if (couple) {
    note(told ?? `You and ${name} spent the night together.`);
    return;
  }
  fedByFling(s);
  if (cheating(s, id)) {
    s.lovers ??= { risk: 0, flings: 0, seen: [] };
    s.lovers.risk = clamp(s.lovers.risk + 22);
  }
  note(
    told ??
      vary(s, [
        `You and ${name} left the lights on. Much later you ate toast in bed and got crumbs on everything.`,
        `You and ${name} had sex, laughed about the noise the bed made, and did it again more carefully.`,
        `You and ${name} took your time. In the morning neither of you could find the other sock.`,
        `${name} asked what you liked, and listened. You slept through two alarms.`,
      ]),
  );
  surprise(s, "fling", name);
}

// A night together that hangs over a journal with private content off.
export const intimateChoice = (choice: Choice | null | undefined) =>
  !!choice &&
  Object.keys(choice.options).some(
    (k) =>
      k === "sex" ||
      k.startsWith("flirt:night:") ||
      k.startsWith("bed:") ||
      k.startsWith("dark:"),
  );

// Switched on or off halfway through an evening, the rest of it carries on.
export function withoutNight(choice: Choice | null): Choice | null {
  if (!choice) return choice;
  const options = Object.entries(choice.options).filter(
    ([id]) => id !== "love:fling" && !id.startsWith("heart:do:date-night:"),
  );
  return { ...choice, options: Object.fromEntries(options) };
}

export function flirtYear(s: Life) {
  for (const spark of s.sparks ?? []) {
    spark.lust = clamp(spark.lust - 8);
    if (s.dating && spark.id === crushKey(s, "peer")) {
      const { closeness, trust } = s.people.peer;
      spark.love = clamp(
        spark.love +
          Math.max(
            -8,
            Math.min(8, Math.round((closeness + trust) / 2 - spark.love)),
          ),
      );
    } else spark.love = clamp(spark.love - 3);
  }
}

// After a first night together, one of you brings it up.
export function flirtBirthday(s: Life): Choice | null {
  if (!s.nsfw) return null;
  for (const id of ["peer", "friend"] as const) {
    const spark = bondWith(s, id);
    if (
      !spark?.nights ||
      spark.deal ||
      (id === "peer" && s.dating) ||
      !known(s, id) ||
      closed(s, id)
    )
      continue;
    const { name } = s.people[id];
    return {
      title: "What is this?",
      text:
        id === "peer"
          ? `${name} is making coffee in your kitchen and knows where the cups are. “I’m not worried about it,” they say. “I just want to know what to call you.”`
          : `${name} has known you since school. “Are we being stupid?” they ask, stealing a chip. “I don’t mind if we are.”`,
      options: {
        ...(id === "peer" ? { "flirt:talk:peer:date": "Start dating" } : {}),
        [`flirt:talk:${id}:casual`]: "Keep it casual",
        [`flirt:talk:${id}:over`]: "Go back to being friends",
      },
    };
  }
  return null;
}
// Someone who is loved this much isn’t looking at flats by the sea.
export const deeplyLoved = (s: Life) => (bondWith(s, "peer")?.love ?? 0) >= 70;
export const wanted = (s: Life) => (bondWith(s, "peer")?.lust ?? 0) >= 60;

export function flirtStories(s: Life) {
  return (s.sparks ?? []).some((x) => x.id === "friend" && x.nights) && s.nsfw
    ? [`You and ${s.people.friend.name} were more than friends for a while.`]
    : [];
}
