import type { Choice, Life } from "../life";
import { children, type ChildId } from "../relationships/parenting";
import { clamp, money } from "../relationships/shared";
import { roll } from "../storyMix";
import { bond, find } from "../raising/state";
import { arrest } from "./law";
import { legacies, shadow, type Legacy } from "./shadow";
import {
  arises,
  begin,
  cast,
  chance,
  funds,
  goStraight,
  note,
  rackets,
  remember,
  shift,
  spend,
  worst,
  type Racket,
} from "./state";

const roles = ["in", "knows", "refused", "inside", "boss"] as const;
export type Kin = {
  id: ChildId;
  role: (typeof roles)[number];
  since: number;
  until?: number;
  rackets?: Racket[];
};
export function validKin(s: Life) {
  const list = s.crime?.kin;
  if (list === undefined) return true;
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  return (
    Array.isArray(list) &&
    list.length <= 2 &&
    new Set(list.map((k) => k?.id)).size === list.length &&
    list.every(
      (k) =>
        !!k &&
        (k.id === "child" || k.id === "second") &&
        roles.includes(k.role) &&
        whole(k.since) &&
        k.since <= s.age &&
        (k.until === undefined || whole(k.until)) &&
        (k.rackets === undefined ||
          (Array.isArray(k.rackets) &&
            k.rackets.every(
              (r) => typeof r === "string" && Object.hasOwn(rackets, r),
            ))),
    )
  );
}
const lawyer = 20000;
const cut = 8000;
const grown = (s: Life) => children(s).filter((k) => k.age >= 18);
const kinOf = (s: Life, id: string) => s.crime?.kin?.find((k) => k.id === id);
const nameOf = (s: Life, id: string) =>
  children(s).find((k) => k.id === id)?.name ?? "Your child";
function join(s: Life, id: ChildId, role: Kin["role"]) {
  const c = s.crime!;
  c.kin = [
    ...(c.kin ?? []).filter((k) => k.id !== id),
    { id, role, since: s.age },
  ];
}
// Children have their own minds. A lie at school makes them harder to win over.
const willing = (s: Life, id: string) => {
  const raised = find(s, id);
  return Math.round(
    15 +
      roll(s.seed, "kin:" + id) * 50 +
      s.crime!.rank * 5 -
      (s.crime!.seen.includes("child:denied") ? 10 : 0) +
      (raised ? (bond(s, raised) - 50) / 5 + raised.kid.load / 10 : 0),
  );
};

export function kinOptions(s: Life): Record<string, string> {
  const c = s.crime;
  const options: Record<string, string> = {};
  if (!c || c.left !== undefined || (c.jobs < 3 && !c.rank)) return options;
  for (const k of grown(s)) {
    const kin = kinOf(s, k.id);
    if (!kin || kin.role === "knows")
      options["crime:kin:talk:" + k.id] =
        `Talk to ${k.name} about the business`;
    else if (kin.role === "in") {
      if (c.rank === 3)
        options["crime:kin:hand:" + k.id] =
          `Hand ${cast(s).crew} to ${k.name} and retire`;
      options["crime:kin:free:" + k.id] = `Send ${k.name} away from all this`;
    }
  }
  return options;
}
function talk(s: Life, id: string): Choice {
  const name = nameOf(s, id);
  return {
    title: `${name} at the kitchen table`,
    text: `${name} is old enough to work out where the money comes from. If they work with you, they can be arrested like anyone else.`,
    options: {
      ["crime:kin:join:" + id]:
        `Ask ${name} to work with you · ${willing(s, id)}% chance`,
      ["crime:kin:warn:" + id]:
        "Tell the truth and tell them to stay out of it",
      "crime:back": "Talk about the football instead",
    },
  };
}
export function kinLines(s: Life) {
  return (s.crime?.kin ?? []).flatMap((k) =>
    k.role === "in"
      ? [
          `${nameOf(s, k.id)} works with you and brings in about ${money(cut)} a year.`,
        ]
      : k.role === "inside"
        ? [`${nameOf(s, k.id)} is in prison.`]
        : [],
  );
}

export function kinYear(s: Life) {
  const c = s.crime;
  for (const k of c?.kin ?? []) {
    if (k.role === "inside" && k.until !== undefined && s.age >= k.until) {
      k.role = "knows";
      delete k.until;
      note(
        s,
        `${nameOf(s, k.id)} came out of prison with a plastic bag and your old way of standing.`,
      );
    } else if (k.role === "in") {
      if (c!.left !== undefined) k.role = "knows";
      else if (!c!.inside && !c!.run) {
        c!.stash += cut;
        c!.earned += cut;
        shift(c!, { loyalty: 3 });
      }
    }
  }
}
export function kinBirthday(s: Life): Choice | null {
  const c = s.crime;
  if (!c) return null;
  const fresh = (key: string, odds: number, yearly: number) => {
    if (!arises(s, key, odds, yearly)) return false;
    c.seen.push(key);
    return true;
  };
  for (const { id, name } of grown(s)) {
    const kin = kinOf(s, id);
    const key = (event: string) => `kin:${event}:${id}`;
    if (!kin) {
      if (
        (c.jobs >= 4 || c.record.length > 0) &&
        fresh(key("finds"), 0.75, 0.3)
      )
        return {
          title: `${name} has been reading`,
          text: `${name} found an old newspaper in the garage, with a photo you’d forgotten. “It says ‘known to police’. I’d like you to tell me before I ask anyone else.”`,
          options: {
            ["crime:kin:warn:" + id]: "Tell them everything",
            ["crime:kin:deny:" + id]: "Say it’s somebody with the same face",
            ...(c.left === undefined
              ? {
                  ["crime:kin:join:" + id]:
                    `Ask ${name} to work with you · ${willing(s, id)}% chance`,
                }
              : {}),
          },
        };
      continue;
    }
    if (c.left !== undefined) continue;
    if (kin.role === "in" && fresh(key("caught"), 0.6, 0.2))
      return {
        title: `They have ${name}`,
        text: `${name} was stopped with a bag that belonged to you. They haven’t said a word, and they’ve asked if you’re eating properly.`,
        options: {
          ["crime:kin:swap:" + id]:
            "Walk in and say it was yours · you’d be charged",
          ...(funds(s) >= lawyer
            ? {
                ["crime:kin:lawyer:" + id]:
                  `Hire the best lawyer in town · ${money(lawyer)} · 60% chance`,
              }
            : {}),
          ["crime:kin:serve:" + id]: `Let ${name} serve the sentence · 3 years`,
        },
      };
    if (kin.role === "in" && fresh(key("out"), 0.6, 0.2))
      return {
        title: `${name} wants something else`,
        text: `“I’ve met someone,” ${name} says. “They think I sell insurance. I’d like to sell insurance.”`,
        options: {
          ["crime:kin:free:" + id]: "Let them go",
          ["crime:kin:keep:" + id]:
            "Say nobody walks away · 40% chance they talk",
        },
      };
    if (kin.role === "refused" && fresh(key("choose"), 0.6, 0.25))
      return {
        title: `${name} has a condition`,
        text: `“You can stop, and come for lunch on Sundays. Or you can carry on, and I’ll tell the police what I know.” ${name} has brought a cake, in case.`,
        options: {
          ["crime:kin:stop:" + id]: "Stop, for good",
          ["crime:kin:dare:" + id]:
            "Tell them to go ahead · 45% chance they do",
        },
      };
  }
  return null;
}

export function kinAction(s: Life, id: string): boolean {
  const [, group, verb, arg = ""] = id.split(":");
  if (group === "heir") return heirAction(s, verb);
  const c = s.crime;
  const kid = grown(s).find((k) => k.id === arg);
  if (!c || !kid) return false;
  const { name } = kid;
  const who = kid.id;
  const kin = kinOf(s, who);
  switch (verb) {
    case "talk":
      if (!kinOptions(s)[id]) return false;
      s.choice = talk(s, who);
      return true;
    case "join":
      if (chance(s, "kin:join:" + who) * 100 < willing(s, who)) {
        join(s, who, "in");
        note(
          s,
          `${name} asked three good questions and then where to park. You were proud, and you didn’t sleep.`,
        );
      } else {
        join(s, who, "refused");
        s.mood = clamp(s.mood - 10);
        note(
          s,
          `“No,” ${name} said. “And you shouldn’t have asked me.” They washed their own cup before they left.`,
        );
      }
      return true;
    case "warn":
      join(s, who, "knows");
      s.mood = clamp(s.mood + 3);
      note(
        s,
        `You told ${name} all of it. They asked who else knew, and then whether their school fees had been stolen. You said some of them.`,
      );
      return true;
    case "deny":
      join(s, who, "refused");
      s.mood = clamp(s.mood - 6);
      note(
        s,
        `${name} folded the newspaper along its old creases and put it back where they’d found it.`,
      );
      return true;
    case "hand": {
      if (!kin || !kinOptions(s)[id]) return false;
      const owned = [...c.rackets];
      goStraight(s);
      kin.role = "boss";
      kin.rackets = owned;
      c.seen.push("handed");
      note(
        s,
        `You gave ${name} the keys, the book and the chair. They moved the chair. You went home and read a whole newspaper.`,
      );
      return true;
    }
    case "free":
      if (!kin) return false;
      kin.role = "knows";
      s.mood = clamp(s.mood + 5);
      note(
        s,
        `You told the crew ${name} was off limits. ${name} sells insurance now. You’ve bought some.`,
      );
      return true;
    case "keep":
      if (!kin) return false;
      if (chance(s, "kin:keep") < 0.4) {
        kin.role = "refused";
        shift(c, { heat: 35, loyalty: -10 });
        note(
          s,
          `${name} nodded, and was gone by the weekend. ${cast(s).police} knew the name of every street you used by Tuesday.`,
        );
      } else {
        s.mood = clamp(s.mood - 6);
        note(s, `${name} stayed. They don’t bring anyone home any more.`);
      }
      return true;
    case "swap":
      if (!kin) return false;
      kin.role = "knows";
      c.seen.push("swap");
      note(
        s,
        `You walked in and said the bag was yours. They let ${name} out through the same door. There wasn’t time to say much.`,
      );
      arrest(s, "supply", 92);
      return true;
    case "lawyer":
      if (!kin || funds(s) < lawyer) return false;
      spend(s, lawyer);
      if (chance(s, "kin:lawyer") < 0.6) {
        note(
          s,
          `Marguerite Vale found a mistake on page two. ${name} was home for dinner and ate standing up.`,
        );
        return true;
      }
      jail(s, kin, name);
      return true;
    case "serve":
      if (!kin) return false;
      s.mood = clamp(s.mood - 15);
      jail(s, kin, name);
      return true;
    case "stop":
      goStraight(s);
      if (kin) kin.role = "knows";
      s.mood = clamp(s.mood + 8);
      note(
        s,
        `You stopped. ${name} makes a dry roast and you’ve never enjoyed anything more. The old files are still open.`,
      );
      return true;
    case "dare": {
      const target = worst(c);
      if (target && chance(s, "kin:dare") < 0.45) {
        note(
          s,
          `${name} did it. They sat with ${cast(s).police} for two hours and cried in the car.`,
        );
        arrest(s, target.kind, 82);
      } else {
        s.mood = clamp(s.mood - 8);
        note(s, `${name} took the cake home again. They haven’t rung since.`);
      }
      return true;
    }
  }
  return false;
}
function jail(s: Life, kin: Kin, name: string) {
  kin.role = "inside";
  kin.until = s.age + 3;
  note(
    s,
    `${name} got three years. They looked for you in the gallery, and you made yourself wave.`,
  );
}

// Called when play continues as a child. What they inherit depends on what the parent did.
export function inheritCrime(parent: Life, s: Life, id: string) {
  const c = parent.crime;
  if (!c || s.age >= s.end) return;
  const kin = c.kin?.find((k) => k.id === id);
  const old = cast(parent);
  const worked = !!kin && ["in", "boss", "inside"].includes(kin.role);
  const ran = c.rank === 3;
  const pending: Legacy[] = [];
  if (ran) pending.push("crew");
  else if (c.stash >= 5000) pending.push("box");
  const killed = c.seen.includes("killing");
  if (killed || c.seen.includes("grass") || c.rank >= 2)
    pending.push("enemies");
  if (!worked && (c.record.length || c.seen.includes("boss")))
    pending.push("shame");
  if (!pending.length && !worked) return;
  shadow(s).house = {
    parent: parent.name,
    cast: {
      crew: old.crew,
      rival: killed ? "Dana " + old.rival.split(" ").at(-1) : old.rival,
      mate: old.mate,
      police: old.police,
    },
    due: s.age + 1,
    pending,
    rackets: ran ? [...c.rackets] : [],
    money: ran || c.stash >= 5000 ? c.stash : 0,
    seen: [],
  };
  if (!worked) return;
  const own = begin(s);
  Object.assign(own, {
    craft: 25,
    respect: 30,
    loyalty: 50,
    jobs: 2,
    last: s.age,
  });
  own.seen.push("heir");
  if (kin!.role === "inside")
    own.record.push({ kind: "supply", age: Math.max(18, s.age - 1), years: 3 });
  if (kin!.role === "boss") {
    own.rank = 3;
    own.rackets = [...(kin!.rackets ?? [])];
    own.seen.push("boss");
    note(
      s,
      `${old.crew[0].toUpperCase() + old.crew.slice(1)} has been yours for a while. ${parent.name} came by most Fridays to say they weren’t checking.`,
    );
  } else {
    if (kin!.role === "in" && c.rank) own.rank = 1;
    note(s, `You worked with ${parent.name}. Everyone at the funeral knew it.`);
  }
}
const talksFor = (s: Life) =>
  Math.min(80, 40 + Math.round((s.crime?.respect ?? 0) / 2));
export function heirBirthday(s: Life): Choice | null {
  const h = s.shadow?.house;
  if (!h || !h.pending.length || h.due > s.age) return null;
  // Asked once each, in this order, with time to breathe between them.
  const next = legacies.find((k) => h.pending.includes(k))!;
  h.pending = h.pending.filter((k) => k !== next);
  h.due = s.age + 2;
  const { crew, rival, police, mate } = h.cast;
  const Crew = crew[0].toUpperCase() + crew.slice(1);
  switch (next) {
    case "crew":
      return {
        title: `${h.parent}’s chair`,
        text: `${mate} has kept it empty. ${Crew} wants to know who’s in charge, and half of them think it should be you. ${h.rackets.length ? `There’s a book with ${h.rackets.length === 1 ? "one business" : h.rackets.length + " businesses"} in it. ` : ""}${h.money ? `There’s ${money(h.money)} behind a radiator.` : "There’s nothing left behind the radiator."}`,
        options: {
          "crime:heir:take": `Sit down and run ${crew}`,
          "crime:heir:sell": `Let ${mate} have it · ${money(price(s))} in hidden cash`,
          "crime:heir:police": `Give the book to ${police} · you’d make enemies`,
          "crime:heir:leave": "Push the chair in and go home",
        },
      };
    case "box":
      return {
        title: "Behind the bath panel",
        text: `You’re clearing out ${h.parent}’s things and one panel is newer than the others. There’s ${money(h.money)} behind it in freezer bags. Each one is dated.`,
        options: {
          "crime:heir:keep": "Keep it hidden · this is a crime",
          "crime:heir:hand": "Hand it to the police",
          "crime:heir:give": "Post it to a hospice, a bag at a time",
        },
      };
    case "enemies":
      return {
        title: `${rival} remembers ${h.parent}`,
        text: `${rival} is waiting by your car. They have ${h.parent}’s name written on a list, and yours under it. “Somebody still owes us for what your parent did.”`,
        options: {
          ...(s.cash >= 15000
            ? { "crime:heir:pay": `Pay what they ask · ${money(15000)}` }
            : {}),
          "crime:heir:listen": `Ask them what happened · ${talksFor(s)}% chance it ends there`,
          "crime:heir:report": `Ring ${police}`,
        },
      };
    case "shame":
      return {
        title: "They looked you up",
        text: `Someone at a party typed your surname into their phone. The room has gone quiet around a photo of ${h.parent} on the court steps.`,
        options: {
          "crime:heir:own": "Say yes, that was my parent",
          "crime:heir:lie": "Say it’s a common name",
          "crime:heir:story": `Sell the story to a magazine · ${money(12000)}`,
        },
      };
  }
}
const price = (s: Life) => 20000 + s.shadow!.house!.rackets.length * 25000;
function heirAction(s: Life, verb: string): boolean {
  const h = s.shadow?.house;
  if (!h) return false;
  const { crew, mate, rival, police } = h.cast;
  const collect = () => {
    const c = begin(s);
    c.stash += h.money;
    h.money = 0;
    return c;
  };
  if (!["report", "own", "lie", "leave", "listen"].includes(verb))
    h.seen.push(verb);
  switch (verb) {
    case "take": {
      const c = collect();
      c.rank = 3;
      c.rackets = [...new Set([...c.rackets, ...h.rackets])];
      delete c.left;
      c.last = s.age;
      c.respect = Math.max(c.respect, 35);
      c.loyalty = Math.max(c.loyalty, 50);
      c.seen.push("boss");
      if (!c.seen.includes("heir")) c.seen.push("heir");
      remember(c, "racket", s.age);
      note(
        s,
        `You sat in ${h.parent}’s chair. It had been set for someone taller. ${mate} passed you the book.`,
      );
      return true;
    }
    case "sell": {
      const c = collect();
      c.stash += price(s);
      if (c.rank) goStraight(s);
      note(
        s,
        `You sold ${crew} to ${mate} for ${money(price(s))}, in a shoebox with ${h.parent}’s size on it.`,
      );
      return true;
    }
    case "police":
      h.money = 0;
      if (s.crime?.rank) goStraight(s);
      if (!h.pending.includes("enemies")) h.pending.push("enemies");
      s.mood = clamp(s.mood + 3);
      note(
        s,
        `You gave ${police} the book. Eleven people were arrested before breakfast. Two of them had carried ${h.parent}’s coffin.`,
      );
      return true;
    case "leave":
      h.money = 0;
      if (s.crime?.rank) goStraight(s);
      note(
        s,
        `You pushed the chair in. ${mate} was sitting in it before you reached the stairs.`,
      );
      return true;
    case "keep": {
      const amount = h.money;
      const c = collect();
      c.last = s.age;
      remember(c, "theft", s.age);
      note(s, `You put the ${money(amount)} back and bought a matching panel.`);
      return true;
    }
    case "hand":
    case "give":
      h.money = 0;
      s.mood = clamp(s.mood + 6);
      note(
        s,
        verb === "hand"
          ? `You put the freezer bags on ${police}’s desk. You got a receipt.`
          : "You posted it all to a hospice, a bag at a time. They named a bench after “A Friend”.",
      );
      return true;
    case "pay":
      if (s.cash < 15000) return false;
      s.cash -= 15000;
      note(
        s,
        `You paid ${rival} ${money(15000)} for something that happened before you could drive. They crossed out both names.`,
      );
      return true;
    case "listen":
      if (chance(s, "heir:listen") * 100 < talksFor(s)) {
        s.mood = clamp(s.mood + 5);
        note(
          s,
          `${rival} talked for an hour. You hadn’t known any of it. They left without shaking hands, and you’ve never seen the car again.`,
        );
      } else {
        s.fitness = clamp(s.fitness - 20);
        s.mood = clamp(s.mood - 8);
        note(
          s,
          `${rival} hadn’t come to talk. You told the nurse it was the stairs, and heard ${h.parent} say it.`,
        );
      }
      return true;
    case "report":
      s.mood = clamp(s.mood - 4);
      note(
        s,
        `${police} knew the car. They put a patrol on your road for a month and asked you a lot about ${h.parent}.`,
      );
      return true;
    case "own":
      s.mood = clamp(s.mood + 4);
      s.people.friend.trust = clamp(s.people.friend.trust + 6);
      note(
        s,
        `You said yes, that was your parent, and that ${h.parent} made very good soup. ${s.people.friend.name} started talking about something else, loudly.`,
      );
      return true;
    case "lie":
      s.mood = clamp(s.mood - 6);
      s.people.friend.trust = clamp(s.people.friend.trust - 4);
      note(
        s,
        `You said it’s a common name. ${s.people.friend.name} looked at you and then at the floor.`,
      );
      return true;
    case "story":
      s.cash += 12000;
      note(
        s,
        `The magazine paid ${money(12000)} and used the worst photo. The headline had a pun in it.`,
      );
      return true;
  }
  return false;
}

export function kinStories(s: Life) {
  const lines = (s.crime?.kin ?? []).flatMap((k) => {
    const name = nameOf(s, k.id);
    return {
      in: [`${name} worked with you.`],
      boss: [`You handed the crew to ${name}.`],
      inside: [`${name} went to prison for something that was yours.`],
      refused: [`${name} wanted nothing to do with it.`],
      knows: [],
    }[k.role];
  });
  const h = s.shadow?.house;
  if (h) {
    lines.push(`Your parent ${h.parent} left you more than furniture.`);
    if (h.seen.includes("take"))
      lines.push(`You took over ${h.cast.crew} after ${h.parent} died.`);
    if (h.seen.includes("police"))
      lines.push(`You gave ${h.parent}’s records to the police.`);
    if (h.seen.includes("story"))
      lines.push(`You sold ${h.parent}’s story to a magazine.`);
  }
  return lines;
}
