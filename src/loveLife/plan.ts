import type { Choice, Life } from "../life";
import { loveAction, nightPlan } from "../relationships/affair";
import { establishedCouple } from "../relationships/commitment";
import { married, interactRomance } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import { present } from "./events";
import {
  given,
  limits,
  natures,
  seasons,
  secrets,
  trades,
  wants,
  ways,
  type Given,
  type Way,
} from "./people";
import {
  begin,
  cast,
  chance,
  content,
  deed,
  engage,
  engaged,
  faces,
  fill,
  loveAge,
  note,
  part,
  past,
  percent,
  portrait,
  so,
  sync,
  take,
  them,
  together,
  wealth,
  wins,
  type Fact,
} from "./state";
import { escape } from "./trouble";

const effort = 20;
const go = (page: string) => "heart:go:" + page;
const act = (id: string) => "heart:do:" + id;
const back = { [go("home")]: "Back" };
const ready = (s: Life, id: string, cost = effort) =>
  s.energy >= cost && !s.used.includes(act(id));
function spend(s: Life, id: string, cost = effort) {
  s.energy = Math.max(0, s.energy - cost);
  s.used.push(act(id));
  begin(s).tried = s.age;
}

export const canLove = (s: Life) => s.age >= loveAge && s.age < s.end;
export const heartLabel = (s: Life) =>
  s.loveLife?.way ? "Love life · " + ways[s.loveLife.way].name : "Love life";

// Four ways to meet somebody. Each leads to a different person.
const venues = {
  app: ["Try an app", "The photo was from a while ago, and from a height.", 0],
  friends: [
    "Let your friends set you up",
    "Your friends described them as “fine”.",
    1,
  ],
  class: ["Join an evening class", "You’ve both ruined the same vase.", 2],
  bar: [
    "Sit at the bar and look up",
    "You both reached for the last clean glass.",
    3,
  ],
} as const;
type Venue = keyof typeof venues;
const prospect = (s: Life, venue: Venue) => {
  const all = faces(s);
  return all[venues[venue][2] % Math.max(1, all.length)];
};
const wealthy = (s: Life) =>
  faces(s).sort(
    (a, b) => wealth(portrait(s, b.id)) - wealth(portrait(s, a.id)),
  )[0];

function dateOdds(s: Life, id: string) {
  const l = begin(s);
  return percent(
    42 +
      (s.mood - 50) / 5 +
      (s.fitness - 50) / 6 +
      l.hope / 6 -
      l.talk / 4 +
      natures[portrait(s, id).nature].yes / 2,
  );
}
function firstDate(
  s: Life,
  who: { id: string; name: string },
  where: string,
): Choice {
  const p = portrait(s, who.id);
  const l = begin(s);
  const odds = dateOdds(s, who.id);
  return {
    title: `An evening with ${who.name}`,
    text: `${where} ${who.name} ${trades[p.trade][0]}. ${natures[p.nature].first} They want ${wants[p.want].label}, which came up before the bread did.`,
    options: {
      [act("date-yes:" + who.id)]: `Ask to see them again · ${odds}%`,
      ...(l.way === "breaker"
        ? {
            [act("date-break:" + who.id)]:
              `Make them fall for you, then stop calling · ${percent(odds + 12)}%`,
          }
        : {}),
      ...(s.nsfw
        ? { [act("date-night:" + who.id)]: "One night, and you both know it" }
        : {}),
      [act("date-no:" + who.id)]: "Say goodnight and mean goodbye",
    },
  };
}
function dated(s: Life, how: string, id: string) {
  const who = faces(s).find((p) => p.id === id);
  if (!who || s.dating) return false;
  const l = begin(s);
  const odds = dateOdds(s, id);
  switch (how) {
    case "date-yes":
      if (wins(s, "date:" + id, odds)) {
        take(s, who, 42);
        so(
          s,
          { cheer: 10, hope: 6 },
          vary(s, [
            `${who.name} said yes before you’d got to the end. You’re seeing each other. You walked home and couldn’t remember any of the streets.`,
            `“I was going to ask you,” said ${who.name}, “but I was enjoying watching you try.” You’re seeing each other.`,
            `${who.name} said yes, and then, at the bus stop, came back and said it again. You’re seeing each other.`,
          ]),
        );
      } else {
        deed(s, "passed over", who.name);
        so(
          s,
          { cheer: -6, hope: -5 },
          vary(s, [
            `“I’ve had a lovely time,” said ${who.name}, in a voice with a coat on. You haven’t heard since.`,
            `${who.name} said you reminded them of a cousin. You asked which cousin. It wasn’t the good one.`,
            `${who.name} shook your hand. It was a firm, warm, final sort of handshake.`,
          ]),
        );
      }
      return true;
    case "date-break":
      if (l.way !== "breaker") return false;
      if (wins(s, "break:" + id, percent(odds + 12))) {
        l.tally.hearts++;
        deed(s, "broke", who.name);
        so(
          s,
          { cheer: 8, talk: 8, hope: -5 },
          vary(s, [
            `It took ${who.name} six weeks to say it. You were very gentle, and gone by the Friday. ${who.name} still drives past.`,
            `${who.name} learned to cook for you. You had the starter.`,
            `${who.name} wrote you a song. You’ve heard it since, in a shop. It’s not a flattering verse.`,
          ]),
        );
      } else
        so(
          s,
          { cheer: -5, talk: 4, hope: -2 },
          `${who.name} listened to the whole performance. “Does that usually work?” said ${who.name}, and paid for their own drink.`,
        );
      return true;
    case "date-night":
      if (!s.nsfw) return false;
      s.log.push({
        age: s.age,
        text: `You spent one night with ${who.name}, and you’d both said so first. There was toast. Nobody cried or left a sock.`,
        private: "solo",
      });
      s.mood = clamp(s.mood + 7);
      return true;
    case "date-no":
      deed(s, "passed", who.name);
      so(
        s,
        { cheer: 1 },
        vary(s, [
          `You said goodnight to ${who.name} at the corner. ${who.name} waved without turning round, which was quite good.`,
          `You told ${who.name} it had been nice, and it had. You ate the rest of the bread on the bus.`,
        ]),
      );
      return true;
  }
  return false;
}

const known = (s: Life) => {
  const m = them(s);
  const n = m.name;
  const has = (k: Fact) => m.known.includes(k);
  return [
    `${n} ${trades[m.trade][0]}.`,
    has("nature") ? `${n} ${natures[m.nature].learned}.` : "",
    has("want")
      ? content(s, m)
        ? `${n} wanted ${wants[m.want].label}, and that’s settled.`
        : `${n} wants ${wants[m.want].label}.`
      : "",
    has("limit") ? `${n} won’t forgive ${limits[m.limit]}.` : "",
    has("secret") ? `${n} ${secrets[m.secret]}.` : "",
  ].filter(Boolean);
};
const mood = (n: number) =>
  n < 20
    ? "easy together"
    : n < 45
      ? "all right, most days"
      : n < 70
        ? "short with each other"
        : "close to the end of it";
const fearful = (s: Life) =>
  s.dating &&
  them(s).nature === "grip" &&
  (s.loveLife?.seen.some((k) => k.startsWith("grip1")) ?? false);

const gestureCost = 400;
const talkCost = 900;
const cruise = 300;
function gestureOdds(s: Life) {
  const l = s.loveLife;
  return percent(
    45 +
      s.people.peer.closeness / 5 +
      natures[them(s).nature].yes -
      (l?.way === "romantic" ? 8 : 0),
  );
}
const giftOdds = (s: Life) =>
  percent(25 + s.people.peer.closeness / 3 + s.people.peer.trust / 5);
const settleOdds = (s: Life) => percent(them(s).prenup ? 5 : 62);
const nextGiven = (s: Life, side: "gave" | "got") => {
  const list = (Object.keys(given) as Given[]).filter(
    (k) => !them(s)[side].includes(k),
  );
  return list[Math.floor(chance(s, "given:" + side) * list.length)] as
    Given | undefined;
};

// The one thing each way of loving adds to the menu.
function special(s: Life): [id: string, label: string] | null {
  const way = s.loveLife?.way;
  const n = s.people.peer.name;
  // Nothing here should help you stay with somebody you’re afraid of.
  if (fearful(s)) return null;
  switch (way) {
    case "true":
      return s.dating
        ? ready(s, "letter")
          ? [
              "letter",
              `Write down why, and hide it where ${n} will find it · 20 energy`,
            ]
          : null
        : ready(s, "lamp", 0) && past(s).length
          ? ["lamp", `Keep a light on for ${past(s).at(-1)!.name}`]
          : null;
    case "serial":
      return s.dating && faces(s).length && ready(s, "swap") && !married(s)
        ? ["swap", `Leave ${n} before it goes stale · 20 energy`]
        : null;
    case "breaker":
      return s.dating && ready(s, "break", 0) && !married(s)
        ? ["break", `Break it off with ${n} by text`]
        : null;
    case "digger":
      if (!s.dating)
        return wealthy(s) && s.cash >= cruise && ready(s, "money")
          ? ["money", `Go where the money is · ${money(cruise)} · 20 energy`]
          : null;
      if (wealth(them(s)) < 2) return null;
      return married(s) && together(s) >= 2 && ready(s, "settle", 0)
        ? ["settle", `Divorce ${n} for what you can get · ${settleOdds(s)}%`]
        : ready(s, "treat")
          ? [
              "treat",
              `Mention something shiny in a window · ${giftOdds(s)}% · 20 energy`,
            ]
          : null;
    case "open":
      if (!s.dating) return null;
      return s.lovers?.open
        ? ready(s, "terms")
          ? ["terms", "Go over the rules together · 20 energy"]
          : null
        : nightPlan(s).options["love:ask"]
          ? ["open", `Ask ${n} about seeing other people`]
          : null;
    case "single":
      return !s.dating && s.cash >= 250 && ready(s, "treatself")
        ? ["treatself", `Spend it on yourself · ${money(250)} · 20 energy`]
        : null;
    case "runaway":
      if (!s.dating) return null;
      return engaged(s)
        ? ready(s, "date", 0)
          ? ["date", "Set the date, and see · this year"]
          : null
        : !married(s) && establishedCouple(s) && ready(s, "hint")
          ? ["hint", `Get ${n} to propose · 20 energy`]
          : null;
    case "romantic":
      return !s.dating && faces(s).length && ready(s, "declare")
        ? [
            "declare",
            "Tell someone on a bridge that you love them · 15% · 20 energy",
          ]
        : null;
  }
  return null;
}

export function heartPlan(s: Life): Choice {
  sync(s);
  const l = s.loveLife;
  const n = s.people.peer.name;
  const options: Record<string, string> = {};
  const extra = special(s);
  if (fearful(s)) options[act("safe")] = `Get help to leave ${n}`;
  if (extra) options[act(extra[0])] = extra[1];
  if (s.dating) options[go("them")] = `You and ${n}`;
  else if (faces(s).length && ready(s, "look"))
    options[go("look")] = "Look for someone · 20 energy";
  options[go("way")] = l?.way ? "Change how you love" : "Choose how to love";
  if (past(s).length) options[go("past")] = "Everyone you’ve loved";
  const text = s.dating
    ? [
        `You’ve been with ${n} for ${together(s) === 1 ? "a year" : together(s) ? together(s) + " years" : "less than a year"}${married(s) ? " and you’re married" : engaged(s) ? " and you’re engaged" : ""}. These are ${seasons[them(s).season].name}. You’re ${mood(them(s).strain)}.`,
        ...known(s),
        l?.third ? `${l.third.name} lives with you both.` : "",
      ]
    : [
        past(s).length
          ? `You’re on your own. The last one was ${past(s).at(-1)!.name}.`
          : "You’re on your own, so far.",
        (l?.hope ?? 60) < 25
          ? "You’re not sure you’ve got another one in you."
          : (l?.hope ?? 60) > 70
            ? "You’d do it all again tomorrow."
            : "",
        !faces(s).length ? "You’ve met everyone there is to meet." : "",
      ];
  if ((l?.talk ?? 0) >= 50) text.push("People have heard about you.");
  options["heart:back"] = "Close";
  return { title: "Love life", text: text.filter(Boolean).join(" "), options };
}

function lookPage(): Choice {
  return {
    title: "Look for someone",
    text: "It takes 20 energy, a clean shirt and a small amount of hope. You can look once a year.",
    options: {
      ...Object.fromEntries(
        Object.entries(venues).map(([id, [label]]) => [
          act("look-" + id),
          label,
        ]),
      ),
      ...back,
    },
  };
}
function themPage(s: Life): Choice {
  const m = them(s);
  const n = m.name;
  const options: Record<string, string> = {};
  if (fearful(s)) options[act("safe")] = `Get help to leave ${n}`;
  if (m.sulk && ready(s, "sorry", 0))
    options[act("sorry")] = `Say sorry to ${n}`;
  if (m.known.length < 4 && ready(s, "learn", 10))
    options[act("learn")] = `Find out who ${n} really is · 10 energy`;
  if (!m.sulk && !fearful(s)) {
    if (ready(s, "gesture") && s.cash >= gestureCost)
      options[act("gesture")] =
        `Make a grand gesture · ${gestureOdds(s)}% · ${money(gestureCost)} · 20 energy`;
    if (ready(s, "out"))
      options[act("out")] = "Have it out, all of it · 20 energy";
    const mine = nextGiven(s, "gave");
    if (mine && m.gave.length < 5 && ready(s, "give", 0))
      options[act("give")] = `Give up ${given[mine][0]} for ${n}`;
    const theirs = nextGiven(s, "got");
    if (theirs && m.got.length < 5 && ready(s, "ask", 0))
      options[act("ask")] = `Ask ${n} to give up ${given[theirs][1]}`;
  }
  if (m.strain >= 30 && s.cash >= talkCost && ready(s, "help", 0))
    options[act("help")] =
      `See ${cast(s).counsellor} together · ${money(talkCost)}`;
  if (establishedCouple(s) && !married(s) && !engaged(s) && ready(s, "ring"))
    options[act("ring")] = `Plan a proposal ${n} will never forget · 20 energy`;
  options[act("leave")] = married(s) ? "Discuss divorce" : `Break up with ${n}`;
  return {
    title: `You and ${n}`,
    text:
      known(s).join(" ") +
      (m.gave.length
        ? ` You’ve given up ${m.gave.length === 1 ? "one thing" : m.gave.length + " things"} for ${n}.`
        : "") +
      (m.got.length
        ? ` ${n} has given up ${m.got.length === 1 ? "one thing" : m.got.length + " things"} for you.`
        : "") +
      (m.sulk ? ` ${n} isn’t speaking to you.` : ""),
    options: { ...options, ...back },
  };
}
// Some ways of loving only make sense with someone, or without.
const fitsNow = (s: Life, way: Way) => (way === "single" ? !s.dating : true);
function wayPage(s: Life): Choice {
  const l = s.loveLife;
  const options: Record<string, string> = {};
  for (const [id, way] of Object.entries(ways))
    if (l?.way !== id && fitsNow(s, id as Way))
      options[act("way-" + id)] = `${way.name} · ${way.terms}`;
  if (l?.way) options[act("way-none")] = "Stop having a policy";
  return {
    title: "How do you want to love?",
    text:
      (l?.way ? `At the moment: ${ways[l.way].name.toLowerCase()}. ` : "") +
      "It carries on each year until you change it. It decides what happens to you and what people say.",
    options: { ...options, ...back },
  };
}
const endings = {
  ended: "it ended",
  left: "you left",
  leftyou: "they left",
  ran: "you went out of a window",
  jilted: "they never came to the wedding",
  safe: "you got out",
  died: "they died",
};
export const spell = (m: { since: number; to?: number }) => {
  const n = (m.to ?? m.since) - m.since;
  return n ? (n === 1 ? "a year" : n + " years") : "less than a year";
};
function pastPage(s: Life): Choice {
  const list = past(s).slice(-6);
  const old = list
    .filter((m) => m.how !== "died" && m.nature !== "grip")
    .at(-1);
  return {
    title: "Everyone you’ve loved",
    text: list
      .map(
        (m) =>
          `${m.name}, ${spell(m)}. ${endings[m.how!][0].toUpperCase() + endings[m.how!].slice(1)}.`,
      )
      .join(" "),
    options: {
      ...(old && ready(s, "write", 0)
        ? { [act("write")]: `Write to ${old.name}, after all this time` }
        : {}),
      ...back,
    },
  };
}

function menu(s: Life, id: string): boolean {
  const l = begin(s);
  const n = s.people.peer.name;
  const m = them(s);
  if (id.startsWith("way-")) {
    const way = id.slice(4);
    if (way === "none") {
      delete l.way;
      note(
        s,
        "You’ve stopped having a policy about love. It never read it anyway.",
      );
      return true;
    }
    if (!Object.hasOwn(ways, way)) return false;
    l.way = way as Way;
    note(
      s,
      {
        true: "You’ve decided there’s one person. You’re going to be extremely thorough about it.",
        serial: "You’ve decided to be good at beginnings.",
        breaker:
          "You practised a look in the bus window. The driver missed a stop.",
        digger: "You’ve bought one very good coat. It’s an investment.",
        open: "You’ve read a book about it. It had a lot of diagrams of tables.",
        single:
          "You gave away the second pillow. You bought it back, because of your neck.",
        romantic:
          "You’ve started carrying a clean handkerchief in case somebody cries.",
        runaway:
          "You looked up which registry offices have ground-floor windows.",
      }[l.way],
    );
    return true;
  }
  if (id.startsWith("look-")) {
    const venue = id.slice(5) as Venue;
    if (!Object.hasOwn(venues, venue)) return false;
    const who = prospect(s, venue);
    spend(s, "look");
    s.choice = firstDate(s, who, venues[venue][1]);
    return true;
  }
  switch (id) {
    case "safe":
      escape(
        s,
        `You rang the number on the strip of paper. They’d done it hundreds of times. There was a day, a bag, a person with a car and somewhere to go. ${n} came home to a set of keys.`,
      );
      return true;
    case "learn": {
      spend(s, "learn", 10);
      const order: Fact[] = ["nature", "want", "limit", "secret"];
      const next = order.find((k) => !m.known.includes(k))!;
      if (next === "secret" && !wins(s, "learn", 45)) {
        so(
          s,
          { trust: -3, cheer: -1 },
          `You asked ${n} if there was anything you ought to know. “About what?” said ${n}, slightly too soon.`,
        );
        return true;
      }
      m.known.push(next);
      so(
        s,
        { close: 4, trust: 3, strain: -3 },
        {
          nature: `You’ve been watching ${n}. You’ve worked something out. ${n} ${natures[m.nature].learned}.`,
          want: `You asked ${n} what they wanted, and then you kept quiet, which is the trick. ${n} wants ${wants[m.want].label}.`,
          limit: `You were on a bridge. “There’s only one thing I couldn’t live with,” said ${n}. It’s ${limits[m.limit]}.`,
          secret: `${n} told you at four in the morning, facing the wall. ${n} ${secrets[m.secret]}. Then ${n} slept like a stone.`,
        }[next],
      );
      return true;
    }
    case "gesture": {
      const odds = gestureOdds(s);
      const romantic = l.way === "romantic";
      spend(s, "gesture");
      if (wins(s, "gesture", odds)) {
        l.tally.gestures++;
        so(
          s,
          {
            cash: -gestureCost,
            cheer: romantic ? 14 : 8,
            close: romantic ? 18 : 12,
            strain: -12,
          },
          vary(s, [
            `You filled the hall with lemons, because of the thing ${n} said in the first week. ${n} stood in the lemons and couldn’t speak. You’re both still finding lemons.`,
            `You hired a brass band to walk past the window. ${n} looked out, looked at you and put on a coat to follow it.`,
            `You learned ${n}’s grandmother’s soup, from ${n}’s grandmother, by post, over five months. ${n} had one spoonful and went to stand in the yard.`,
            `You got the cinema to put your names up instead of the film. Eleven people wanted their money back. ${n} has the letters.`,
          ]),
        );
      } else
        so(
          s,
          {
            cash: -gestureCost,
            cheer: romantic ? -10 : -5,
            talk: 5,
            strain: 5,
          },
          vary(s, [
            `The doves were pigeons, and there were forty of them, and they’d been fed. ${n} says it’s fine. ${n} is washing a hat.`,
            `You wrote it across the sky. The wind was from the west. It said something about a lorry by the time ${n} looked up.`,
            `You surprised ${n} at work with a cellist. ${n} was being told off at the time. The cellist played on.`,
          ]),
        );
      return true;
    }
    case "out": {
      spend(s, "out");
      const good = wins(
        s,
        "out",
        percent(
          48 +
            s.people.peer.trust / 5 +
            (m.nature === "loud" ? 20 : 0) -
            (m.nature === "loner" ? 12 : 0) -
            (m.nature === "grip" ? 60 : 0),
        ),
      );
      if (good)
        so(
          s,
          { strain: -20, trust: 6, cheer: 3 },
          vary(s, [
            `You had it out. It started with a spoon and ended up in 2009. By one in the morning you were both eating cereal and laughing about the spoon.`,
            `You and ${n} said everything, in order. It took two pots of tea. Neither of you had realised how much of it was about a holiday.`,
          ]),
        );
      else {
        m.sulk = true;
        so(
          s,
          {
            strain: m.nature === "grip" ? 4 : 10,
            close: -6,
            cheer: m.nature === "grip" ? -14 : -6,
          },
          m.nature === "grip"
            ? `You tried to say it. ${n} turned it round until you were the one apologising, and then didn’t speak to you for nine days. ${s.people.friend.name} has rung twice.`
            : vary(s, [
                `You had it out. ${n} put it back in, and shut the door. You’re being spoken to through the dog next door.`,
                `“I see,” said ${n}. ${n} has said “I see” to you eleven times since Sunday, and nothing else.`,
              ]),
        );
      }
      return true;
    }
    case "sorry":
      s.used.push(act(id));
      delete m.sulk;
      so(
        s,
        { strain: -5, close: 4 },
        `You said sorry. “For what?” said ${n}. You’d prepared for that. ${n} let you get to the third item.`,
      );
      return true;
    case "give": {
      const k = nextGiven(s, "gave")!;
      s.used.push(act(id));
      l.tried = s.age;
      m.gave.push(k);
      so(
        s,
        { strain: -12, trust: 7, close: 5, cheer: -5 },
        `You gave up ${given[k][0]}. ${n} said you didn’t have to. You said you knew. ${m.gave.length >= 3 ? "You’ve noticed you’re keeping a list." : "It felt good, and then on the Thursday it felt like something else."}`,
      );
      return true;
    }
    case "ask": {
      const k = nextGiven(s, "got")!;
      s.used.push(act(id));
      l.tried = s.age;
      const odds = percent(
        35 +
          s.people.peer.closeness / 3 +
          natures[m.nature].yes -
          m.got.length * 8,
      );
      if (wins(s, "give", odds)) {
        m.got.push(k);
        so(
          s,
          { cheer: 4, strain: 7, trust: -2 },
          `${n} gave up ${given[k][1]}. It took ${n} a week to say yes and a morning to do it. ${n} hasn’t brought it up. You keep waiting for ${n} to bring it up.`,
        );
      } else so(s, { strain: 5, close: -3 }, fill(natures[m.nature].refuse, n));
      return true;
    }
    case "help": {
      s.used.push(act(id));
      l.tried = s.age;
      const who = cast(s).counsellor;
      if (m.nature === "grip") {
        if (!m.known.includes("nature")) m.known.push("nature");
        if (!l.seen.some((k) => k.startsWith("grip1")))
          l.seen.push("grip1@" + m.id);
        so(
          s,
          { cash: -talkCost, cheer: 2 },
          `${n} was charming for the whole hour. As you left, ${who} dropped a pen, and when you both bent down for it, put a card in your hand. “This isn’t what I do,” said ${who} quietly. “They’re very good.” You can ask for help to leave under Love life.`,
        );
      } else {
        delete m.sulk;
        so(
          s,
          { cash: -talkCost, strain: -18, trust: 6, close: 3 },
          vary(s, [
            `${who} asked you each to say one kind thing. There was a pause you could’ve parked in. Then ${n} said something so exact that you had to look at the plant.`,
            `You told ${who} that you never argue. ${who} wrote that down, and underlined it, and waited.`,
            `${who} made you swap chairs. ${n} did an impression of you that was, you had to admit, mostly about the bins.`,
          ]),
        );
      }
      return true;
    }
    case "ring":
      spend(s, "ring");
      if (s.people.peer.closeness < 40) {
        so(
          s,
          { strain: 6, cheer: -4 },
          `You’d got as far as the jeweller’s. ${n} saw the bag. “Oh, don’t,” said ${n}, quite kindly. “Not this year.”`,
        );
        return true;
      }
      s.choice = present(s, "oops");
      return true;
    case "leave":
      return interactRomance(s, "peer:breakup");
    case "write": {
      const old = past(s)
        .filter((x) => x.how !== "died" && x.nature !== "grip")
        .at(-1)!;
      s.used.push(act(id));
      const warm = old.how !== "ran" && wins(s, "write", 55);
      so(
        s,
        warm ? { cheer: 8, hope: 8 } : { cheer: -4, hope: -2 },
        warm
          ? vary(
              s,
              [
                `You wrote to ${old.name}. You got four pages back. “I’ve still got your scissors,” it began. By the end you were both sorry about the same week.`,
                `You wrote to ${old.name}. There was a postcard by return, of a dam. It said, “Better now. You?” You’ve had it on the fridge since, facing in.`,
                `You wrote to ${old.name}, and ${old.name} rang, which you hadn’t planned for. You talked about the letter as if somebody else had sent it.`,
                `You wrote to ${old.name}. You got a recipe back, for the soup you used to say you liked. At the bottom it said, “I knew.”`,
              ],
              0,
            )
          : vary(
              s,
              [
                `You wrote to ${old.name}. Your letter came back with the spelling corrected.`,
                `You wrote to ${old.name}. It was three weeks before you found it, stamped, in your own coat. You left it there.`,
                `You wrote to ${old.name}. ${old.name} has moved. The people there now have read it, and they’re on your side.`,
              ],
              0,
            ),
      );
      return true;
    }
    // What each way of loving adds.
    case "letter":
      spend(s, id);
      so(
        s,
        { close: 12, trust: 6, strain: -10, cheer: 5 },
        vary(s, [
          `You wrote it down and put it in ${n}’s winter coat. It was found in May. ${n} rang you from a car park, and couldn’t say why.`,
          `You hid it in the flour. ${n} didn’t mention it. There was a cake, though, and it said “SAME”.`,
          `You put it inside the boiler cover, where only ${n} ever looks. ${n} came in with oil on both hands and held your face anyway.`,
        ]),
      );
      return true;
    case "lamp":
      s.used.push(act(id));
      l.tried = s.age;
      so(
        s,
        { hope: 5, cheer: -4 },
        vary(s, [
          `You left the porch light on for ${past(s).at(-1)!.name}. There are a great many moths now. They seem devoted.`,
          `You kept ${past(s).at(-1)!.name}’s mug at the front of the shelf. Nobody else is allowed it. Nobody else has asked.`,
        ]),
      );
      return true;
    case "swap": {
      spend(s, id);
      const next = faces(s)[0];
      part(
        s,
        vary(s, [
          `You and ${n} had a very nice last breakfast. “It was about to get boring, wasn’t it?” said ${n}. You’d both seen it coming, like weather.`,
          `You told ${n} while it was still good. ${n} said that was the cruellest thing about it.`,
        ]),
        "left",
      );
      l.talk = clamp(l.talk + 4);
      if (next)
        s.choice = firstDate(
          s,
          next,
          "You’d swapped numbers a while ago, for later. It’s later.",
        );
      return true;
    }
    case "break":
      s.used.push(act(id));
      l.tally.hearts++;
      deed(s, "broke", n);
      part(
        s,
        vary(s, [
          `You sent it at lunch. It had a spelling mistake in it. ${n} read it out to a whole canteen, and the canteen has opinions.`,
          `You texted ${n}. ${n} rang. You watched it ring.`,
        ]),
        "left",
      );
      so(
        s,
        { talk: 10, hope: -5, cheer: 5 },
        "You slept well. You usually do, the first night.",
      );
      return true;
    case "money": {
      spend(s, id);
      s.cash -= cruise;
      const who = wealthy(s);
      s.choice = firstDate(
        s,
        who,
        "It was a yacht show. You’d borrowed the shoes.",
      );
      return true;
    }
    case "treat": {
      const odds = giftOdds(s);
      spend(s, id);
      if (wins(s, "treat", odds)) {
        const sum = [0, 0, 1800, 4500][wealth(m)];
        l.tally.gifts += sum;
        so(
          s,
          { cash: sum, cheer: 6, trust: -3, strain: 3 },
          vary(s, [
            `You stopped at a window and sighed, not too much. ${n} went back for it. You wore it once and sold it for ${money(sum)}.`,
            `You said you’d never had a proper watch, growing up. ${n} bought you one the size of a plate. It fetched ${money(sum)}.`,
          ]),
        );
      } else
        so(
          s,
          { trust: -9, strain: 9, talk: 4, cheer: -3 },
          `“You looked at the price before you looked at it,” said ${n}. You both walked on. You’d thought ${n} was watching the road.`,
        );
      return true;
    }
    case "settle": {
      const odds = settleOdds(s);
      const sum = m.prenup ? 4000 : [0, 0, 25000, 70000][wealth(m)];
      s.used.push(act(id));
      const won = wins(s, "settle", odds);
      part(
        s,
        won
          ? `Your lawyer had a better suit than ${n}’s. ${n} looked at you across the table as if trying to remember a word.`
          : `${n}’s lawyer read out your messages to a friend. You’d used the phrase “two more years, tops”.`,
        "left",
      );
      if (won) l.tally.gifts += sum;
      so(
        s,
        won
          ? {
              cash: sum,
              cheer: 5,
              talk: 14,
              hope: -8,
              deed: "settled",
              name: n,
            }
          : {
              cash: -Math.min(4000, Math.max(0, s.cash)),
              cheer: -14,
              talk: 18,
              hope: -8,
              deed: "settled badly",
              name: n,
            },
        won
          ? `You came out with ${money(sum)} and the good luggage. You’ve got nowhere in particular to take it.`
          : "You came out with your own coat and a bill.",
      );
      return true;
    }
    case "open":
      l.tried = s.age;
      return loveAction(s, "love:ask");
    case "terms":
      spend(s, id);
      so(
        s,
        { strain: -12, trust: 6, close: 4 },
        vary(s, [
          `You and ${n} went over the rules with a bottle of wine. You added one about Sundays. You took out the one about musicians, by a vote.`,
          `You each said one thing you’d minded. ${n}’s was a scarf. Yours was a laugh. It was a good evening, and you both went to bed early.`,
        ]),
      );
      return true;
    case "treatself":
      spend(s, id);
      so(
        s,
        { cash: -250, cheer: 6, shape: 3, hope: 2 },
        vary(s, [
          "You had the tasting menu, by yourself, with a book. The waiter brought an extra course because, he said, you were the only one enjoying it.",
          "You took the train to the end of the line because you liked the name. Nobody asked where you’d been. You told a seagull.",
          "You bought the big bath towel. The one that’s for people who are staying in hotels. You wore it until noon.",
          "You learned to tango from a man who counts in Portuguese. You go on Tuesdays, and lead.",
        ]),
      );
      return true;
    case "date":
      s.used.push(act(id));
      s.choice = present(s, "eve");
      return true;
    case "hint": {
      spend(s, id);
      if (
        wins(
          s,
          "hint",
          percent(35 + s.people.peer.closeness / 2 + natures[m.nature].yes),
        )
      ) {
        engage(s);
        so(
          s,
          { cheer: 14, close: 6, deed: "asked", name: n },
          `You admired a cake in a window for slightly too long. ${n} asked you that night, with a curtain ring. You said yes. You love this part. You can set the date under Love life.`,
        );
      } else
        so(
          s,
          { cheer: -4, strain: 5 },
          `You left a magazine open at the page. ${n} did the crossword on the other side of it.`,
        );
      return true;
    }
    case "declare": {
      spend(s, id);
      const who = faces(s)[0];
      if (wins(s, "declare", 15)) {
        l.tally.gestures++;
        take(s, who, 68, { strain: 10 });
        so(
          s,
          { cheer: 24, hope: 20, deed: "bridge", name: who.name },
          `“All right,” said ${who.name}, who’d only stopped to do up a shoe. “I’ve had worse Tuesdays.” You’ve been together since. ${who.name} tells it better than you do.`,
        );
      } else
        so(
          s,
          { cheer: -5, hope: 2, talk: 6 },
          vary(s, [
            "You told somebody on a bridge that you loved them. They gave you directions to the station. They were very clear directions.",
            "You told somebody on a bridge that you loved them. “Which one of us?” said the man beside them.",
            "You told somebody on a bridge that you loved them. They said it back, and you both stood there, and then their bus came.",
          ]),
        );
      return true;
    }
  }
  return false;
}

export function pageOf(s: Life, page: string): Choice | null {
  switch (page) {
    case "home":
      return heartPlan(s);
    case "look":
      return s.dating || !faces(s).length ? null : lookPage();
    case "them":
      return s.dating ? themPage(s) : null;
    case "way":
      return wayPage(s);
    case "past":
      return past(s).length ? pastPage(s) : null;
  }
  return null;
}
export function menuAction(s: Life, id: string): boolean {
  const [, verb, rest = "", arg = ""] = id.split(":");
  if (verb === "back") return true;
  if (!canLove(s)) return false;
  if (verb === "go") {
    s.choice = pageOf(s, rest);
    return !!s.choice;
  }
  if (verb !== "do") return false;
  begin(s);
  sync(s);
  const done = arg ? dated(s, rest, arg) : menu(s, rest);
  sync(s);
  return done;
}
