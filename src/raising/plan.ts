import { away } from "../crime/state";
import type { Choice, Life } from "../life";
import { familyParents, money } from "../relationships/shared";
import { vary } from "../wording";
import { apply, show, type Change } from "./events";
import { reconcile } from "./grown";
import { fosterAge } from "./guests";
import {
  apart,
  became,
  begin,
  bond,
  brood,
  coName,
  did,
  find,
  isOwn,
  lucky,
  mend,
  minor,
  near,
  note,
  percent,
  portrait,
  sibling,
  sore,
  styles,
  welcome,
  wounds,
  years,
  type Ctx,
  type Style,
} from "./state";
import { chances, turns, type Turn } from "./turns";
import { schoolFee } from "./year";
import { children } from "../relationships/parenting";
import { current as overseas } from "../abroad/state";
import { communal } from "../belief/state";

const canFoster = (s: Life) =>
  s.age >= 25 &&
  s.age < 62 &&
  s.age + 2 < s.end &&
  !s.dropout &&
  // The agency places a child in this city, in a home that’s yours to share.
  !overseas(s) &&
  !communal(s) &&
  !s.late?.place &&
  !s.raising?.kids.foster;
// The agency checks, and it reads the papers.
const refused = (s: Life) =>
  !!s.crime?.record.length ||
  s.raising?.kids.child?.gone !== undefined ||
  (["drink", "drugs", "gambling"] as const).some((k) => s.habits?.[k]?.hooked);
const family = (s: Life) => brood(s).filter(near);

export function raisingLabel(s: Life): string | null {
  if (s.age < 18 || s.age >= s.end || away(s)) return null;
  const own = children(s).filter((c) => c.age >= 0);
  const guests = family(s).filter((c) => c.kid.guest);
  const small = [
    ...own.filter((c) => c.age < 18),
    ...guests.filter((c) => c.age < 18),
  ].map((c) => c.name);
  if (small.length)
    return (
      "Raising " +
      (small.length > 1
        ? small.slice(0, -1).join(", ") + " and " + small.at(-1)
        : small[0])
    );
  if (own.length || guests.length) return "Your grown children";
  return canFoster(s) ? "Offer a child a home" : null;
}
const back = { "kid:back": "Back to life" };
export function raisingPlan(s: Life): Choice {
  begin(s);
  const list = family(s);
  const options: Record<string, string> = {};
  for (const c of list)
    options["kid:go:" + c.id] =
      c.age < 18 ? `Bring up ${c.name}` : `${c.name}, grown up`;
  const text = list.map((c) => portrait(s, c));
  if (canFoster(s)) {
    if (refused(s))
      text.push(
        "The fostering agency did its checks and wrote you a short letter.",
      );
    else options["kid:agency"] = "Offer a room to a foster child";
  }
  return {
    title: "Raising them",
    text: text.join(" ") || "The spare room has got a bicycle in it.",
    options: { ...options, ...back },
  };
}
function agency(s: Life): Choice {
  const age = fosterAge(s.seed);
  return {
    title: "The agency",
    text: `It takes months of forms, and a woman looks inside your fridge. There’s a ${age}-year-old who needs somewhere. It might be for a few weeks and it might be for good, and it isn’t up to you. The agency covers what they cost.`,
    options: {
      ...(s.energy >= 20
        ? { "kid:apply": "Clear out the spare room · 20 energy" }
        : {}),
      "kid:home": "Not now",
    },
  };
}

type Deal = { label: string; run: () => string };
// Someone who’d take them in for a while.
const taker = (s: Life) => {
  if (s.sibling && !s.sibling.rift) return s.sibling.name;
  const id = familyParents(s).find((id) => s.people[id].lostAt > s.age + 1);
  return id ? s.people[id].name : null;
};
const mendable: Turn[] = ["nest", "lost", "con", "crook", "drifter", "comic"];

function deals(s: Life, c: Ctx) {
  const list = new Map<string, Deal>();
  const { name, kid } = c;
  const offer = (
    key: string,
    label: string,
    change: Change,
    run: () => string,
    ok = true,
  ) => {
    const id = `kid:do:${c.id}:${key}`;
    if (!ok || s.used.includes(id) || (change.tire ?? 0) > s.energy) return;
    if (change.cash && change.cash < 0 && s.cash < -change.cash) return;
    list.set(id, {
      label:
        label +
        (change.cash && change.cash < 0 ? ` · ${money(-change.cash)}` : "") +
        (change.tire ? ` · ${change.tire} energy` : ""),
      run: () => {
        s.used.push(id);
        apply(s, c, change);
        return run();
      },
    });
  };
  const wins = (tag: string, odds: number) =>
    lucky(s, "do:" + tag + ":" + c.id, odds);
  const key = sore(c);
  const sorry = () => {
    const good = wins("sorry", percent(40 + kid.trust / 2));
    if (!good) {
      apply(s, c, { warm: -2, trust: 1 });
      return `You said sorry. “What for?” said ${name}, and waited to see if you knew. You got the year wrong.`;
    }
    mend(s, c);
    apply(s, c, { warm: 8, trust: 9, load: -5 });
    return vary(s, [
      `You said sorry for the time you ${wounds[key!]}. ${name} shrugged, and then followed you round the house all evening.`,
      `You told ${name} you were sorry you ${wounds[key!]}. “I’d forgotten,” said ${name}, and told you the date.`,
    ]);
  };
  const apology = key
    ? `Say sorry for the time you ${wounds[key]} · ${percent(40 + kid.trust / 2)}%`
    : "";

  if (minor(c)) {
    if (kid.place) {
      offer("home", `Bring ${name} home`, { warm: 6, trust: 2 }, () => {
        delete kid.place;
        return `You brought ${name} home. ${name} knocked before coming into the kitchen, and you both noticed.`;
      });
      return list;
    }
    const co = coName(s, c);
    const odds = percent(
      28 +
        5 * (years(c, "push") + years(c, "through")) +
        (["boss", "mule", "charmer"].includes(c.nature) ? 12 : 0),
    );
    offer(
      "enter",
      `Enter them for something · ${odds}%`,
      { tire: 20 },
      () => {
        const what = [
          "the diving",
          "the spelling",
          "the chess",
          "the talent night",
        ][(s.seed + s.age) % 4];
        if (wins("enter", odds)) {
          apply(s, c, { cheer: 9, warm: 3, load: 1 });
          return vary(s, [
            `${name} won ${what}. You screamed so loudly that a man moved his chair. ${name} held the cup up, and then looked for you, and then pretended not to know you.`,
            `${name} came first in ${what}. There’s a cup. You’ve cleared a shelf for it. It’s quite a long shelf.`,
          ]);
        }
        apply(s, c, { warm: -2, load: 3 });
        return vary(s, [
          `${name} came eleventh in ${what}. You said it was the taking part. ${name} said, “Then why did you say that to the judge?”`,
          `${name} was out of ${what} in the first round and was thrilled, because there was a bouncy castle.`,
        ]);
      },
      c.age >= 6,
    );
    offer(
      "truant",
      "Ring the school, say it’s a cough and take the day off together",
      { tire: 20, cash: -120, warm: 7, trust: 4, free: 3, cheer: 7 },
      () =>
        vary(s, [
          `You and ${name} went to the sea on a Tuesday. There was nobody there. ${name} said it was like being the only people who’d been told.`,
          `You took ${name} to the airport to watch the planes and eat chips. The school rang to ask after the cough. ${name} coughed.`,
          `You and ${name} rode the ferry back and forth for six hours. The man stopped asking for tickets.`,
        ]),
      c.age >= 5,
    );
    offer(
      "talk",
      "Ask what’s really going on",
      { tire: 10 },
      () => {
        if (!wins("talk", percent(25 + kid.trust * 0.65))) {
          return vary(s, [
            `You asked ${name} what was going on. “Nothing,” said ${name}, in the voice that means there’s a list.`,
            `“Fine,” said ${name}. You asked if it was a good fine. ${name} asked if there was more than one.`,
          ]);
        }
        apply(s, c, { trust: 5, load: -6, warm: 3 });
        const [likely] = chances(s, c).sort((a, b) => b[1] - a[1])[0];
        return `${name} talked for an hour, looking at something else. You had a strange feeling halfway through. If nothing changes, you thought, ${name} is going to be ${turns[likely].as}.`;
      },
      c.age >= 5,
    );
    offer(
      "treat",
      "Buy them the big thing in the window",
      { cash: -1500, warm: 4 },
      () => {
        if (years(c, "spoil") >= 3) {
          apply(s, c, { warm: -3 });
          return `You bought ${name} the big thing in the window. “Is it the old one?” said ${name}.`;
        }
        apply(s, c, { cheer: 4 });
        return `You bought ${name} the big thing in the window. It takes up most of the hall. ${name} slept next to it for a week, holding on to a corner.`;
      },
      c.age >= 3,
    );
    offer(
      "turn",
      `Tell them what ${co} is really like · 60% they believe you`,
      { load: 8, deed: "poisoned" },
      () => {
        if (wins("turn", 60)) {
          apply(s, c, { warm: 6, trust: -3 });
          return `You told ${name} a few things about ${co}. Some were true. ${name} asked to stay with you at the weekend, and said it to the floor.`;
        }
        apply(s, c, { warm: -7, trust: -8 });
        return `You told ${name} a few things about ${co}. ${name} rang ${co} and asked if they were true. ${co} said, very fairly, that one of them was.`;
      },
      apart(s, c) && c.age >= 4,
    );
    offer(
      "school",
      `Send them away to boarding school · ${money(schoolFee)} a year`,
      { warm: -8, trust: -6, cheer: 4, deed: "sentaway" },
      () => {
        kid.place = "school";
        delete kid.style;
        return `You sent ${name} away to school, with a trunk and a list. The house is very tidy. On Sundays you get a letter that somebody else has clearly read first.`;
      },
      c.age >= 9 && s.cash >= schoolFee,
    );
    const kin = taker(s);
    offer(
      "family",
      `Send them to live with ${kin} for a while`,
      { warm: -7, trust: -6, cheer: 3, deed: "sentaway" },
      () => {
        kid.place = "family";
        delete kid.style;
        return `${name} has gone to live with ${kin}. You said it was for the summer. ${name} asked which one.`;
      },
      !!kin && isOwn(c) && c.age >= 5,
    );
    offer("sorry", apology, {}, sorry, !!key && c.age >= 5);
    return list;
  }

  if (kid.gone !== undefined) {
    const kind = brood(s).length > 1 ? 10 : 0;
    const search = (odds: number, no: string) => {
      if (!wins("look", odds)) return no;
      s.choice = show(s, "found", c);
      return `You’ve got an address for ${name}. You’ve had it in your hand since Tuesday.`;
    };
    offer(
      "look",
      `Go and look for them · ${35 + kind}%`,
      { tire: 30 },
      () =>
        search(
          35 + kind,
          `You spent nine days in three towns with an old photograph of ${name}. Somebody thought they’d served them a sandwich. You sat where they’d have sat.`,
        ),
      !s.choice,
    );
    offer("hire", "Pay someone to find them · 65%", { cash: -3000 }, () =>
      search(
        65,
        `The man you paid sent a report. ${name} had been at two addresses and left both of them tidy. He’d put in a photograph of a front door, in case it helped.`,
      ),
    );
    offer("letter", `Write to ${name}, care of anybody`, {}, () => {
      if (wins("letter", 14)) {
        reconcile(s, c);
        if (key) mend(s, c);
        return `You wrote to ${name}, care of an old flatmate. Six weeks later there was a voice on the phone. “You spelled my middle name wrong,” it said, and didn’t hang up.`;
      }
      apply(s, c, { warm: 2 });
      return vary(s, [
        `You wrote to ${name}, care of an old address. You told them about the weather and the neighbour’s extension. You left a gap where the other thing would go.`,
        `You wrote to ${name} again. The post office has started to recognise you. The woman holds the letter a second longer than she needs to.`,
        `Your letter to ${name} came back opened and taped shut again. Somebody had read it, anyway.`,
      ]);
    });
    return list;
  }
  const now = became(s, c);
  offer("ring", `Ring ${name}`, { tire: 10, warm: 4, cheer: 2 }, () =>
    vary(s, [
      `You rang ${name}. You talked about a cupboard for twenty-five minutes. It was lovely.`,
      `You rang ${name}, who was in the middle of something and said so, and then told you what it was, and then all of it.`,
      `You rang ${name} by accident and stayed on by accident until ten.`,
      `You rang ${name}. ${name} put you on speaker while they cooked. You could hear that the pan was too hot. You said nothing. You’re very proud of that.`,
    ]),
  );
  const welcomeOdds = percent(25 + bond(s, c) * 0.7);
  offer(
    "drop",
    `Turn up without ringing · ${welcomeOdds}% it goes well`,
    { tire: 20 },
    () => {
      if (wins("drop", welcomeOdds)) {
        apply(s, c, { warm: 8, cheer: 8 });
        return `You turned up at ${name}’s without ringing. ${name} looked at you, and then behind you, and said, “Who’s died?” You stayed until the last bus, and then missed it.`;
      }
      apply(s, c, { warm: -5, cheer: -6 });
      return `You turned up at ${name}’s without ringing. There were eight people at the table. They all knew who you were. That was the thing. They all put their forks down.`;
    },
  );
  offer(
    "gift",
    `Give ${name} some money`,
    { cash: -5000, warm: 6, other: -4 },
    () => {
      const o = sibling(s, c);
      return `You gave ${name} ${money(5000)} and said not to tell anyone. ${
        o && o.age >= 18
          ? `${o.name} rang on Thursday to ask how you were, twice, in a particular way.`
          : `${vary(
              s,
              [
                `${name} said, “Are you ill?”`,
                `${name} has told everyone, and says it was a loan, and says so fondly.`,
                `${name} spent it on a boiler and sent you a photograph of the boiler.`,
                `${name} gave it back in your coat pocket. You found it in March, and gave it again.`,
                `${name} didn’t ask this time. You both looked at the envelope as though it had come in by itself.`,
              ],
              0,
            )}`
      }`;
    },
  );
  offer(
    "meddle",
    `Sort their life out for them · 35%`,
    { tire: 20 },
    () => {
      if (wins("meddle", 35)) {
        kid.turn = "plain";
        apply(s, c, { warm: 3, trust: -2, cheer: 8 });
        return `You got ${name} an interview, a haircut and a shirt. It’s an office that sells carpet to other offices. ${name} has a mug there. You’re not allowed to mention it.`;
      }
      apply(s, c, { warm: -9, trust: -7 });
      return `You got ${name} an interview. ${name} didn’t go. The man rang you, and that’s how ${name} found out you’d sent him a photograph from when they were eleven.`;
    },
    !!kid.turn && kid.turn === now && mendable.includes(kid.turn),
  );
  const o = sibling(s, c);
  offer(
    "stir",
    `Tell ${name} what ${o?.name} said about them · 55% it works`,
    {},
    () => {
      if (wins("stir", 55)) {
        apply(s, c, { warm: 6, other: -9 });
        return `You told ${name} what ${o!.name} had said. ${o!.name} had said it about a jacket. ${name} rings you every night now, and it isn’t about a jacket.`;
      }
      apply(s, c, { warm: -8, trust: -9, other: -8 });
      return `You told ${name} what ${o!.name} had said. ${name} said, “Hang on,” and put ${o!.name} on. They’d been having lunch.`;
    },
    !!o && o.age >= 18 && o.kid.gone === undefined,
  );
  offer("sorry", apology, {}, sorry, !!key);
  offer(
    "cut",
    `Stop speaking to ${name}`,
    { warm: -22, trust: -12, cheer: -5, deed: "cutoff" },
    () => {
      kid.gone = s.age;
      return `You’ve stopped speaking to ${name}. You told ${s.people.friend.name}, the neighbours and the woman at the dry cleaner’s. ${name} found out from the woman at the dry cleaner’s.`;
    },
    isOwn(c),
  );
  return list;
}
function page(s: Life, c: Ctx): Choice {
  const options: Record<string, string> = {};
  if (minor(c) && !c.kid.place)
    options[`kid:way:${c.id}`] = "What kind of parent to be";
  for (const [id, deal] of deals(s, c)) options[id] = deal.label;
  const style = c.kid.style && styles[c.kid.style].name.toLowerCase();
  const co = coName(s, c);
  return {
    title: c.name,
    text: [
      portrait(s, c),
      c.kid.place === "school"
        ? "Away at boarding school."
        : c.kid.place
          ? "Living with family for now."
          : style
            ? `Your plan is to ${style.replace("their other parent", co ?? "their other parent")}.`
            : minor(c)
              ? "You’re taking it as it comes."
              : "",
      did(c, "barred") && c.kid.gone === undefined && barredNow(c)
        ? "You’re not allowed to see your grandchild."
        : "",
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, "kid:home": "Back" },
  };
}
const barredNow = (c: Ctx) =>
  [...c.kid.deeds]
    .reverse()
    .find((d) => d.key === "barred" || d.key === "let in")?.key === "barred";
function ways(s: Life, c: Ctx): Choice {
  const options: Record<string, string> = {};
  for (const [key, x] of Object.entries(styles) as [
    Style,
    { name: string; terms: string; cost?: number; energy?: number },
  ][]) {
    if (key === c.kid.style || (key === "poison" && !apart(s, c))) continue;
    options[`kid:be:${c.id}:${key}`] =
      `${key === "poison" ? `Turn them against ${coName(s, c)}` : x.name} · ${x.terms}${x.cost ? ` · ${money(x.cost)} a year` : ""}${x.energy ? ` · ${x.energy} energy a year` : ""}`;
  }
  if (c.kid.style) options[`kid:be:${c.id}:none`] = "Just take it as it comes";
  return {
    title: "What kind of parent to be",
    text: `You can change your mind any year. ${c.name} will remember all of them.`,
    options: { ...options, ["kid:go:" + c.id]: "Back" },
  };
}
const starts: Record<Style, (n: string) => string> = {
  steady: (n) =>
    `You’ve decided to be there. You told ${n}, who said, “Where?”`,
  friend: (n) =>
    `You’ve decided to be ${n}’s friend. You’ve asked what music they like, and it’s awful.`,
  strict: (n) =>
    `You’ve decided on rules. You read them out. ${n} asked if there’d be questions.`,
  push: (n) =>
    `You’ve decided ${n} could be extraordinary. You’ve bought a whiteboard.`,
  through: (n) =>
    `You’ve signed ${n} up for the thing you never got to do. You’ve bought yourself the jacket.`,
  spoil: (n) =>
    `You’ve decided ${n} will never hear “no”. ${n} asked if that was a promise.`,
  ignore: (n) =>
    `You’ve decided ${n} will work it out. You’ve shown them where the can opener is.`,
  poison: (n) =>
    `You’ve started mentioning things to ${n}. Only small things. Only in passing.`,
};

export function planAction(s: Life, id: string): boolean {
  const [, verb, who = "", key = ""] = id.split(":");
  if (verb === "home") {
    s.choice = raisingPlan(s);
    return true;
  }
  if (verb === "agency") {
    if (!canFoster(s) || refused(s)) return false;
    s.choice = agency(s);
    return true;
  }
  if (verb === "apply") {
    if (!canFoster(s) || refused(s) || s.energy < 20) return false;
    s.energy -= 20;
    welcome(s, "foster", fosterAge(s.seed));
    const c = find(s, "foster")!;
    note(
      s,
      `You cleared out the spare room, filled in forms until August and showed a stranger your fridge. ${c.name} is coming on Thursday.`,
    );
    s.choice = show(s, "bag", c);
    return true;
  }
  const c = find(s, who);
  if (!c || !near(c)) return false;
  if (verb === "go") {
    s.choice = page(s, c);
    return true;
  }
  if (verb === "way") {
    if (!minor(c) || c.kid.place) return false;
    s.choice = ways(s, c);
    return true;
  }
  if (verb === "be") {
    if (!minor(c) || c.kid.place || !Object.hasOwn(ways(s, c).options, id))
      return false;
    if (key === "none") {
      delete c.kid.style;
      note(s, `You stopped having a theory about ${c.name}.`);
    } else {
      c.kid.style = key as Style;
      note(s, starts[key as Style](c.name));
    }
    return true;
  }
  if (verb === "do") {
    const deal = deals(s, c).get(id);
    if (!deal) return false;
    const text = deal.run();
    if (text) note(s, text);
    return true;
  }
  return false;
}
