import { loseJob } from "../justice";
import type { Choice, Life } from "../life";
import { vary } from "../wording";
import { changeHome } from "../neighbours";
import { seated } from "../parliament";
import { leaveOffice } from "../politics/state";
import { inOffice } from "../publicLife";
import { children } from "../relationships/parenting";
import { endRelationship } from "../relationships/romance";
import { clamp, familyParents, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { roll } from "../storyMix";
import { chargeSheet } from "./law";
import {
  arises,
  cast,
  chance,
  note,
  offences,
  shift,
  type Offence,
} from "./state";

const bases = {
  city: {
    label: "A room above a laundrette in a bigger city",
    place: "a room above a laundrette",
    cost: 9000,
    pay: 15000,
    hunt: 0,
    fare: 0,
    arrived:
      "You took a room above a laundrette. The floor was warm until ten at night.",
    work: "You washed pans in a kitchen where nobody used surnames.",
  },
  coast: {
    label: "A fishing town with one road in",
    place: "a fishing town with one road in",
    cost: 7000,
    pay: 11000,
    hunt: -10,
    fare: 0,
    arrived:
      "You got off the bus where the road stopped. A dog followed you to the only guesthouse.",
    work: "You gutted fish for cash. The smell kept people from sitting near you, which helped.",
  },
  abroad: {
    label: "Pay for a place on a boat",
    place: "a port where nobody speaks your language",
    cost: 8000,
    pay: 12000,
    hunt: -30,
    fare: 30000,
    arrived:
      "You spent four days in a container ship’s laundry room. When the door opened, it was a different season.",
    work: "You loaded lorries at night and learned to swear in another language.",
  },
};
type Base = keyof typeof bases;
export type Run = {
  since: number;
  kind: Offence;
  // Prison years still to serve. None if you left before a trial.
  left: number;
  evidence: number;
  name: string;
  base: Base;
  papers: boolean;
  hunt: number;
};
const effort = 20;
const papersFee = 15000;
const moveFee = 4000;
const hush = 10000;
const pocket = 20000;
const longGone = 15;

export function validRun(s: Life) {
  const c = s.crime;
  if (!c) return true;
  const whole = (n: unknown) => Number.isSafeInteger(n) && (n as number) >= 0;
  const past = (n: unknown) => whole(n) && (n as number) <= s.age;
  const name = (x: unknown) =>
    typeof x === "string" && x.length > 0 && x.length <= 40;
  const r = c.run;
  const plan = c.inside?.plan;
  return (
    (r === undefined ||
      (!!r &&
        s.age >= 18 &&
        !c.inside &&
        !c.case &&
        past(r.since) &&
        typeof r.kind === "string" &&
        Object.hasOwn(offences, r.kind) &&
        whole(r.left) &&
        whole(r.evidence) &&
        r.evidence <= 100 &&
        name(r.name) &&
        typeof r.base === "string" &&
        Object.hasOwn(bases, r.base) &&
        typeof r.papers === "boolean" &&
        whole(r.hunt) &&
        r.hunt <= 100)) &&
    (c.runs === undefined ||
      (Array.isArray(c.runs) &&
        c.runs.every(
          (x) =>
            !!x &&
            past(x.from) &&
            past(x.until) &&
            x.until >= x.from &&
            name(x.name),
        ))) &&
    (c.case?.held === undefined || typeof c.case.held === "boolean") &&
    (plan === undefined ||
      (!!plan &&
        ["alone", "cell", "crew"].includes(plan.help) &&
        whole(plan.ready) &&
        plan.ready <= 3))
  );
}

// Getting out of prison takes years of small preparation, or one bad idea.
const left = (s: Life) => s.crime!.inside!.until - s.age;
const helpers = { alone: 0, cell: 15, crew: 25 };
function escapeOdds(s: Life) {
  const p = s.crime!.inside!.plan!;
  return Math.min(
    85,
    Math.round(15 + helpers[p.help] + p.ready * 15 + s.fitness / 10),
  );
}
export function escapeOptions(s: Life): Record<string, string> {
  return left(s) >= 2 && !s.used.includes("in:escape")
    ? {
        "crime:run:think": s.crime!.inside!.plan
          ? "Go over the escape plan"
          : "Think about escaping",
      }
    : {};
}
function escapePlan(s: Life): Choice {
  const c = s.crime!;
  const { cell, crew } = cast(s);
  const p = c.inside!.plan;
  const back = { "crime:back": "Back to your cell" };
  if (!p)
    return {
      title: "The way the van leaves",
      text: "You’ve started noticing which doors are slow to close. Getting caught adds two years. Who knows about this?",
      options: {
        "crime:run:with:alone": "Nobody",
        "crime:run:with:cell": `${cell} · better odds · 25% chance they tell`,
        ...(c.rank && c.loyalty >= 40
          ? {
              "crime:run:with:crew": `Ask ${crew} to have a car waiting · much better odds`,
            }
          : {}),
        ...back,
      },
    };
  return {
    title: "The way the van leaves",
    text:
      [
        "You have an idea and nothing else.",
        "You know the routine.",
        "You know the routine and who gets bored.",
        "You’re as ready as anyone gets.",
      ][p.ready] +
      " Each year of preparation adds 15% and uses that year’s routine. Getting caught adds two years. If it works, you leave everyone behind.",
    options: {
      "crime:run:out": `Go now · ${escapeOdds(s)}% chance`,
      ...(p.ready < 3 && !s.used.includes("in:routine")
        ? { "crime:run:ready": "Watch and wait another year · +15%" }
        : {}),
      "crime:run:drop": "Forget the whole idea",
      ...back,
    },
  };
}
export function wayOut(s: Life): Choice {
  const { cell } = cast(s);
  return {
    title: "Sunday, after chapel",
    text: `${cell} leans over the table. “There’s a door on Sunday. There’s room for one more. I won’t ask twice.” Getting caught adds two years.`,
    options: {
      "crime:run:join": "Go with them · 45% chance",
      "crime:run:warn": "Tell an officer · one year off",
      "crime:run:pass": "Say you never heard it",
    },
  };
}
function breakOut(s: Life, odds: number) {
  const c = s.crime!;
  const i = c.inside!;
  s.used.push("in:escape");
  delete i.plan;
  if (chance(s, "escape") * 100 >= odds) {
    i.until += 2;
    i.conduct = 0;
    s.fitness = clamp(s.fitness - 10);
    s.mood = clamp(s.mood - 15);
    note(
      s,
      "You got as far as the second gate. They added two years and took the window.",
    );
    return;
  }
  note(
    s,
    "You were in the back of a laundry van, under other people’s sheets. It stopped twice. The second time, you got out.",
  );
  flee(s, i.kind, i.until - s.age, 0, 70);
}
function talked(s: Life) {
  const i = s.crime!.inside!;
  if (i.plan?.help !== "cell" || roll(s.seed, "talks:" + i.from) >= 0.25)
    return false;
  delete i.plan;
  i.until++;
  i.conduct = clamp(i.conduct - 25);
  s.used.push("in:escape");
  note(
    s,
    `${cast(s).cell} was moved to a better wing on the Tuesday. On the Wednesday they searched your cell. You got another year.`,
  );
  return true;
}

export function bailOption(s: Life): Record<string, string> {
  const c = s.crime!.case;
  return c && !c.held && offences[c.kind].years > 1 && c.kind !== "killing"
    ? {
        "crime:run:bail": `Run before the hearing · take ${money(carry(s))} and leave everything`,
      }
    : {};
}
const carry = (s: Life) => Math.min(pocket, Math.max(0, s.cash));

const names = [
  "Robin Hale",
  "Casey Marsh",
  "Drew Linton",
  "Frankie Moss",
  "Lee Aldous",
  "Pat Rowan",
  "Terry Quill",
];
// Nobody goes into hiding under their own first name.
const aliases = (s: Life) => {
  const own = s.name.trim().split(" ")[0].toLowerCase();
  const list = names.filter((n) => n.split(" ")[0].toLowerCase() !== own);
  return [0, 1, 2].map(
    (i) => list[(s.seed + i + 3 * (s.crime!.runs?.length ?? 0)) % list.length],
  );
};
function flee(
  s: Life,
  kind: Offence,
  years: number,
  evidence: number,
  hunt: number,
) {
  const c = s.crime!;
  delete c.inside;
  delete c.case;
  delete c.scheme;
  delete c.out;
  c.seen = c.seen.filter((k) => !k.startsWith("run:"));
  c.run = {
    since: s.age,
    kind,
    left: years,
    evidence,
    name: aliases(s)[0],
    base: "city",
    papers: false,
    hunt,
  };
  // The same losses as a sentence. Nobody holds a post open for a fugitive.
  if (seated(s) && s.parliament) s.parliament.resigned = true;
  if (inOffice(s) && s.civic) s.civic.resigned = true;
  leaveOffice(s);
  if (s.pay && s.age < retirementAge) loseJob(s);
  if (s.course) delete s.course;
  if (s.degree) s.degree.paused = true;
  if (s.mortgage === undefined && s.home !== "Temporary room") {
    s.home = "Temporary room";
    changeHome(s);
  }
  s.mood = clamp(s.mood - 10);
  s.choice = {
    title: "Which way?",
    text: "You have a coat, a bag and a few hours. Your bank account is frozen. From here on you live on hidden cash.",
    options: Object.fromEntries(
      (Object.keys(bases) as Base[])
        .filter((b) => c.stash >= bases[b].fare)
        .map((b) => [
          "crime:run:to:" + b,
          bases[b].label + (bases[b].fare ? " · " + money(bases[b].fare) : ""),
        ]),
    ),
  };
}
const comes = (s: Life) =>
  Math.max(5, Math.round(s.people.peer.closeness * 0.7));
function farewell(s: Life): Choice {
  const { name } = s.people.peer;
  return {
    title: "The call you shouldn’t make",
    text: `${name} picks up on the first ring and doesn’t say your name. “Where are you?”`,
    options: {
      "crime:run:ask": `Ask ${name} to come · ${comes(s)}% chance`,
      "crime:run:bye": "Say goodbye",
      "crime:run:hang": "Hang up without speaking",
    },
  };
}
const naming = (s: Life): Choice => ({
  title: "What do people call you?",
  text: "The landlord has a pen out. You’ll have to answer to this one, so pick something you’d turn round for.",
  options: Object.fromEntries(
    aliases(s).map((n, i) => ["crime:run:as:" + i, n]),
  ),
});

// Someone may recognise you each birthday. The hub shows this number.
const found = (r: Run) =>
  Math.max(1, Math.round(r.hunt * (r.papers ? 0.22 : 0.38)));
const wage = (r: Run) => Math.round(bases[r.base].pay * (r.papers ? 1.5 : 1));
const dodge = (s: Life) =>
  Math.round(Math.min(85, 45 + s.fitness / 4 - s.crime!.run!.hunt / 5));
const exposed = (r: Run) => Math.min(90, 15 + r.hunt * 2);
function contact(s: Life): { name: string; id?: "mum" | "dad" | "friend" } {
  const child = children(s).find((k) => k.age >= 6);
  if (child) return { name: child.name };
  const id =
    familyParents(s).find((p) => s.people[p].lostAt > s.age) ?? "friend";
  return { name: s.people[id].name, id };
}
const span = (n: number) => n + (n === 1 ? " year" : " years");
function terms(s: Life) {
  const r = s.crime!.run!;
  return r.left
    ? `You’d go back for ${span(r.left + 1)}.`
    : `You’d face the charge of ${offences[r.kind].charge}.`;
}

export function runActions(s: Life): Record<string, string> {
  return {
    "crime:run": "Life on the run",
    crime: "Street life",
    ...(s.energy >= effort && !s.used.includes("run")
      ? { run: "Go running" }
      : {}),
  };
}
export function runPlan(s: Life): Choice | null {
  const c = s.crime;
  const r = c?.run;
  if (!r) return null;
  const { police } = cast(s);
  const base = bases[r.base];
  const free = (id: string) => !s.used.includes("run:" + id);
  const options: Record<string, string> = {};
  if (s.energy >= effort) {
    if (free("work"))
      options["crime:run:work"] =
        `Work for cash · ${money(wage(r))} · ${effort} energy`;
    if (free("low"))
      options["crime:run:low"] =
        `Keep out of sight · less risk · ${effort} energy`;
    if (free("meet"))
      options["crime:run:meet"] =
        `${r.base === "abroad" ? "Ring" : "Meet"} ${contact(s).name} · more risk · ${effort} energy`;
    if (free("move") && c.stash >= moveFee)
      options["crime:run:move"] =
        `Move on · ${money(moveFee)} · much less risk · ${effort} energy`;
  }
  if (!r.papers && c.stash >= papersFee)
    options["crime:run:papers"] =
      `Buy good papers · ${money(papersFee)} · better pay and less risk`;
  const years = s.age - r.since;
  if (years >= longGone)
    options["crime:run:real"] =
      `Use your real name again · ${exposed(r)}% chance of arrest`;
  options["crime:run:surrender"] = "Think about giving yourself up";
  return {
    title: "Life on the run",
    text:
      `You’re ${r.name}. You live in ${base.place}${years ? ` and you’ve been gone ${span(years)}` : ""}. ` +
      (r.hunt >= 50
        ? `${police} is still looking hard. `
        : r.hunt >= 20
          ? `${police} rings round every few months. `
          : "Hardly anyone is looking. ") +
      `About ${found(r)}% chance of being recognised next year. ` +
      `You have ${money(c.stash)} in cash and living costs about ${money(base.cost)} a year. There’s no legal job, no bank and no doctor who asks for a card.` +
      (years < longGone
        ? ` After ${longGone} years you could try your real name.`
        : "") +
      (s.energy < effort ? " You’re worn out until next year." : ""),
    options: { ...options, "crime:back": "Carry on" },
  };
}

// Ends the run and hands over whatever the courts are owed.
export function captured(s: Life, gaveUp: boolean, extra?: Offence) {
  const c = s.crime!;
  const r = c.run!;
  finish(s);
  if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 10);
  if (!r.left) {
    const kind =
      extra && offences[extra].years > offences[r.kind].years ? extra : r.kind;
    c.case = {
      kind,
      evidence: Math.min(
        95,
        Math.max(15, r.evidence + (gaveUp ? -10 : 15) + (extra ? 10 : 0)),
      ),
      held: true,
    };
    s.choice = chargeSheet(s);
    return;
  }
  const added = (gaveUp ? 1 : 3) + (extra ? offences[extra].years : 0);
  if (c.stash)
    note(s, `They found ${money(c.stash)} in the lining of your coat.`);
  c.stash = 0;
  c.heat = 10;
  c.open = c.open.filter((o) => o.kind === "killing");
  c.record.push({ kind: extra ?? "escape", age: s.age, years: added });
  c.inside = {
    from: s.age,
    until: s.age + r.left + added,
    kind: r.kind,
    conduct: gaveUp ? 40 : 10,
  };
  c.seen = c.seen.filter((k) => !k.startsWith("in:"));
  s.mood = clamp(s.mood - 15);
  note(
    s,
    `You went back inside with ${span(r.left + added)} to serve. An officer remembered how you took your tea.`,
  );
}
function finish(s: Life) {
  const c = s.crime!;
  (c.runs ??= []).push({ from: c.run!.since, until: s.age, name: c.run!.name });
  delete c.run;
}

export function runAction(s: Life, id: string): boolean {
  const c = s.crime;
  if (!c) return false;
  const [, , verb, arg = ""] = id.split(":");
  const { cell, police } = cast(s);
  const i = c.inside;
  if (i) {
    switch (verb) {
      case "think":
        s.choice = escapePlan(s);
        return true;
      case "with":
        if (!Object.hasOwn(helpers, arg)) return false;
        i.plan = { help: arg as keyof typeof helpers, ready: 0 };
        s.choice = escapePlan(s);
        return true;
      case "ready":
        if (!i.plan || i.plan.ready >= 3 || s.used.includes("in:routine"))
          return false;
        s.used.push("in:routine");
        if (talked(s)) return true;
        i.plan.ready++;
        note(
          s,
          [
            "You volunteered for the laundry and learned what day everything happens.",
            "You found out which officer reads on shift, and how long the chapters are.",
            "You gave away your radio. Nobody asked why.",
          ][i.plan.ready - 1],
        );
        return true;
      case "drop":
        delete i.plan;
        note(s, "You let the idea go. You slept better, which annoyed you.");
        return true;
      case "out":
        if (!i.plan) return false;
        if (!talked(s)) breakOut(s, escapeOdds(s));
        return true;
      case "join":
        breakOut(s, 45);
        return true;
      case "warn":
        i.until--;
        i.conduct = clamp(i.conduct + 20);
        shift(c, { respect: -20 });
        note(
          s,
          `You told an officer about Sunday. ${cell} was gone by Monday, to a prison with no chapel. You got a year off and ate alone.`,
        );
        return true;
      case "pass":
        note(
          s,
          `On Sunday you stayed in your seat and sang all the verses. ${cell} was back in a week with a broken wrist.`,
        );
        return true;
    }
    return false;
  }
  if (verb === "bail") {
    if (!c.case || !bailOption(s)[id]) return false;
    const { kind, evidence } = c.case;
    const cash = carry(s);
    s.cash -= cash;
    c.stash += cash;
    note(
      s,
      `The hearing was on Tuesday. On Sunday night you took ${money(cash)} and a bag, and left the lights on.`,
    );
    flee(s, kind, 0, evidence, 60);
    return true;
  }
  const r = c.run;
  if (!r) return false;
  const peer = s.people.peer;
  switch (verb) {
    case "to": {
      const base = bases[arg as Base];
      if (!base || c.stash < base.fare) return false;
      c.stash -= base.fare;
      r.base = arg as Base;
      r.hunt = clamp(r.hunt + base.hunt);
      note(s, base.arrived);
      s.choice = s.dating ? farewell(s) : naming(s);
      return true;
    }
    case "ask":
    case "bye":
    case "hang":
      if (!s.dating) return false;
      if (verb === "ask" && chance(s, "come") * 100 < comes(s)) {
        peer.closeness = clamp(peer.closeness + 10);
        note(
          s,
          `${peer.name} arrived nine days later with one suitcase and your good shoes.`,
        );
      } else
        endRelationship(
          s,
          verb === "ask"
            ? `“I can’t,” ${peer.name} said. “I’ve got work on Monday.” You both laughed, and then they hung up.`
            : verb === "bye"
              ? `You told ${peer.name} not to wait. They asked if you’d taken your tablets.`
              : `You listened to ${peer.name} breathe for a minute and put the phone down.`,
        );
      s.choice = naming(s);
      return true;
    case "as":
      r.name = aliases(s)[Number(arg)] ?? r.name;
      note(s, `You signed the rent book as ${r.name}. Your hand hardly shook.`);
      return true;
    case "bolt":
      if (chance(s, "bolt") * 100 < dodge(s)) {
        r.hunt = Math.max(r.hunt, 40);
        s.mood = clamp(s.mood - 5);
        note(
          s,
          "You left dinner on the stove and went out through the yard. By morning you were two towns away with a new coat.",
        );
      } else {
        note(
          s,
          "You made it to the end of the road. There was a car at each end.",
        );
        captured(s, false);
      }
      return true;
    case "hush":
      if (c.stash < hush) return false;
      c.stash -= hush;
      if (chance(s, "hush") < 0.7) {
        r.hunt = clamp(r.hunt - 5);
        note(
          s,
          `They counted ${money(hush)} and said you had one of those faces.`,
        );
      } else {
        note(
          s,
          `They took the ${money(hush)} and then they took the reward as well.`,
        );
        captured(s, false);
      }
      return true;
    case "give":
      note(
        s,
        "You sat on the wall outside the police station until it opened. You said your own name out loud.",
      );
      captured(s, true);
      return true;
    case "stand":
    case "watch":
    case "skip": {
      if (verb === "skip") {
        s.mood = clamp(s.mood - 12);
        note(
          s,
          "You read about the funeral on somebody else’s phone. They’d spelled your name right in the list of family.",
        );
        return true;
      }
      const risk = verb === "stand" ? 0.35 : 0.1;
      if (chance(s, "funeral") < risk) {
        note(s, `${police} let you finish the hymn.`);
        captured(s, false);
        return true;
      }
      s.mood = clamp(s.mood + (verb === "stand" ? 6 : -4));
      r.hunt = clamp(r.hunt + 10);
      note(
        s,
        verb === "stand"
          ? "You stood at the back in borrowed glasses. An aunt squeezed your hand and never said a word to anyone."
          : "You watched from the car park across the road. It was over in twenty-five minutes.",
      );
      return true;
    }
    case "tell": {
      const { friend } = s.people;
      s.used.push("run:told");
      if (chance(s, "tell") * 100 < loyal(s)) {
        friend.trust = clamp(friend.trust + 5);
        c.stash += 5000;
        note(
          s,
          `${friend.name} never said a word. ${money(5000)} came inside a birthday card with a cat on it.`,
        );
      } else {
        r.hunt = clamp(r.hunt + 30);
        friend.trust = clamp(friend.trust - 20);
        note(
          s,
          `${friend.name} told their sister, who told the police. You were out of the back window by the time they knocked.`,
        );
      }
      return true;
    }
    case "alone":
      s.mood = clamp(s.mood - 6);
      note(
        s,
        "You told nobody. It was the safest thing and the longest winter.",
      );
      return true;
    case "coach":
      s.mood = clamp(s.mood + 12);
      r.hunt = clamp(r.hunt + 15);
      note(
        s,
        "You ran the raffle. The local paper printed a photo of you holding a ham. You bought every copy in the shop.",
      );
      return true;
    case "decline":
      s.mood = clamp(s.mood - 5);
      note(s, "You said you were busy. They stopped asking after that.");
      return true;
    case "stitch":
      s.fitness = clamp(s.fitness - 12);
      note(
        s,
        "A retired vet sorted you out on a kitchen table. You walked home holding the bannister all the way down.",
      );
      return true;
    case "ward":
      r.hunt = clamp(r.hunt + 20);
      note(
        s,
        "You gave the ward a made-up address and left before the paperwork. You felt better. The hospital had a camera.",
      );
      return true;
    case "surrender":
      s.choice = {
        title: "Give yourself up?",
        text: `${terms(s)} Being caught costs more than walking in. The police would take any cash you have left.`,
        options: {
          "crime:run:give": "Walk into a police station",
          "crime:back": "Not today",
        },
      };
      return true;
  }
  if (!Object.hasOwn(runPlan(s)!.options, id)) return false;
  switch (verb) {
    case "papers":
      c.stash -= papersFee;
      r.papers = true;
      r.hunt = clamp(r.hunt - 10);
      note(
        s,
        `You paid ${money(papersFee)} for a birth certificate. ${r.name} turned out to be a Capricorn.`,
      );
      return true;
    case "real":
      if (chance(s, "real") * 100 < exposed(r)) {
        note(
          s,
          "You gave your real name at a bank. The clerk went to check something and was gone a long time.",
        );
        captured(s, false);
        return true;
      }
      finish(s);
      c.out = s.age;
      if (!c.rank) c.left = s.age;
      c.open = c.open.filter((o) => o.kind === "killing");
      c.seen.push("free");
      s.mood = clamp(s.mood + 20);
      note(
        s,
        `You gave your real name at a bank and they asked if you wanted a savings account. The file had been lost in an office move. You sat in the car and said your name ${span(s.age - r.since).replace(" years", "")} times, once for each year.`,
      );
      return true;
  }
  s.energy -= effort;
  s.used.push("run:" + verb);
  switch (verb) {
    case "work":
      c.stash += wage(r);
      note(s, `${bases[r.base].work} It paid ${money(wage(r))}.`);
      return true;
    case "low":
      r.hunt = clamp(r.hunt - 15);
      s.mood = clamp(s.mood - 3);
      note(
        s,
        vary(s, [
          "You bought food at odd hours and got to know the ceiling. Nobody asked where you were from.",
          "You had the curtains shut from June to September. You learned the neighbours by their footsteps.",
          "You did nothing memorable for a year, on purpose.",
        ]),
      );
      return true;
    case "move":
      c.stash -= moveFee;
      r.hunt = clamp(r.hunt - 30);
      note(
        s,
        vary(s, [
          `You packed before dawn and started again three hundred kilometres away. ${r.name} had moved for work, if anyone asked.`,
          "You left the key under the mat and a week’s rent on the table. The next town had a better bakery.",
          "You moved again. Everything you own fits in one bag and you’ve stopped unpacking it.",
        ]),
      );
      return true;
    case "meet": {
      const who = contact(s);
      r.hunt = clamp(r.hunt + 12);
      s.mood = clamp(s.mood + 10);
      if (who.id) s.people[who.id].trust = clamp(s.people[who.id].trust + 8);
      note(
        s,
        r.base === "abroad"
          ? vary(s, [
              `You rang ${who.name} from a payphone by the docks. Most of it was about the weather.`,
              `You rang ${who.name} on a borrowed phone. The line dropped before either of you said goodbye.`,
              `You sent ${who.name} a postcard with no name on it. They’d know the handwriting.`,
            ])
          : vary(s, [
              `You met ${who.name} at a motorway service station. You shared a tray of chips and sat facing the door.`,
              `You and ${who.name} sat in the back row of an afternoon film. Neither of you could say what it was about.`,
              `You met ${who.name} at a garden centre two hours from anywhere. You left separately, with a fern each.`,
            ]),
      );
      return true;
    }
  }
  return false;
}
const loyal = (s: Life) => Math.min(95, 20 + s.people.friend.trust);

export function runYear(s: Life) {
  const c = s.crime;
  const r = c?.run;
  if (!r) return;
  const { cost } = bases[r.base];
  if (c.stash >= cost) c.stash -= cost;
  else {
    c.stash = 0;
    s.fitness = clamp(s.fitness - 8);
    s.mood = clamp(s.mood - 8);
    note(
      s,
      vary(s, [
        "The money ran out in winter. You slept in a car, then in the doorway where the car had been.",
        "You ran out of money again. A church gave you soup and didn’t ask for a name.",
        "You spent the cold months in a railway waiting room, dressed as somebody with a train to catch.",
        "There was no money. You ate what the market left behind and got good at pears.",
      ]),
    );
  }
  r.hunt = clamp(r.hunt - (r.papers ? 12 : 8));
  // You share one room. Nobody drifts apart in it by accident.
  if (s.dating) s.used.push("peer:chat");
}
export function runBirthday(s: Life): Choice | null {
  const c = s.crime!;
  const r = c.run!;
  const { police } = cast(s);
  const fresh = (key: string, odds = 1, yearly = 0.5) => {
    if (!arises(s, "run:" + key, odds, yearly)) return false;
    c.seen.push("run:" + key);
    return true;
  };
  const lost = familyParents(s).find((id) => s.people[id].lostAt === s.age);
  if (lost && r.base !== "abroad")
    return {
      title: "A funeral on Thursday",
      text: `${s.people[lost].name}’s funeral is in the church you grew up near. ${police} will know that too.`,
      options: {
        "crime:run:stand": "Stand at the back · 35% chance of arrest",
        "crime:run:watch": "Watch from across the road · 10% chance",
        "crime:run:skip": "Stay away",
      },
    };
  if (lost)
    note(
      s,
      `You were on the wrong side of an ocean when they buried ${s.people[lost].name}.`,
    );
  if (chance(s, "found") * 100 < found(r))
    return {
      title: "Someone knows your face",
      text: `A customer has been looking from you to their phone and back again. “You’re not called ${r.name.split(" ")[0]}, are you?”`,
      options: {
        "crime:run:bolt": `Get out now · ${dodge(s)}% chance`,
        ...(c.stash >= hush
          ? {
              "crime:run:hush": `Pay them to forget · ${money(hush)} · 70% chance`,
            }
          : {}),
        "crime:run:give": "Stop running and give yourself up",
      },
    };
  if (s.age === retirementAge) return null;
  if (fresh("tell"))
    return {
      title: "Someone should know you’re alive",
      text: `You still know ${s.people.friend.name}’s number by heart. The police have offered a reward, and they’ll have asked.`,
      options: {
        "crime:run:tell": `Send word · ${loyal(s)}% chance it stays secret`,
        "crime:run:alone": "Tell nobody",
      },
    };
  if (s.age - r.since >= 3 && fresh("coach", 0.75, 0.3))
    return {
      title: `“We need someone like ${r.name.split(" ")[0]}”`,
      text: "The street wants you to run the summer raffle. You’ve been useful, quiet and good at fixing gutters. There’ll be a photographer.",
      options: {
        "crime:run:coach": "Say yes · more risk",
        "crime:run:decline": "Make an excuse",
      },
    };
  if (fresh("ill", 0.6, 0.15))
    return {
      title: "No card, no name",
      text: "The pain in your side has kept you up for three nights. A hospital would want a name, a card and somewhere to send the bill.",
      options: {
        "crime:run:ward": "Go to hospital · more risk",
        "crime:run:stitch": "Find someone who doesn’t ask · −12 fitness",
      },
    };
  if (s.age - r.since >= 12 && fresh("police", 1, 0.3)) {
    r.hunt = clamp(r.hunt - 20);
    note(
      s,
      `${police} retired. The paper ran a photo of the cake. Your name came up in the ninth paragraph.`,
    );
    return null;
  }
  const quiet = [
    `Somebody called your old name in the street. You kept walking. They were calling a dog.`,
    `You’ve been ${r.name} long enough to have a favourite chair.`,
    "A police car stopped outside. The officer wanted directions, and you gave them.",
    "You celebrated your birthday two months early, on the date you’d told people.",
    "Someone asked where you grew up. You described a street from a television programme.",
    "You read your home town’s news on a library computer, then cleared the screen.",
    "You had a tooth out and paid in cash. The dentist said you must be brave. You said you were busy.",
  ];
  note(s, vary(s, quiet));
  return null;
}

export function runStories(s: Life) {
  const c = s.crime;
  if (!c) return [];
  const lines = (c.runs ?? []).map((r) =>
    r.until === r.from
      ? `At ${r.from} you ran, and lasted less than a year as ${r.name}.`
      : `You spent ${span(r.until - r.from)} on the run as ${r.name}.`,
  );
  if (c.run)
    lines.push(
      s.age >= s.end
        ? `You were never caught. You were ${c.run.name} until the end.`
        : `You’re living as ${c.run.name}.`,
    );
  if (c.seen.includes("free"))
    lines.push("You took your own name back and nobody came.");
  return lines;
}
