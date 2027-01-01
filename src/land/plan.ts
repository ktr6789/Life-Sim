import { changeCareer } from "../careers";
import type { Choice, Life } from "../life";
import { loseJob } from "../justice";
import { canSwap, employed } from "../mask/state";
import { children, type ChildId } from "../relationships/parenting";
import { clamp, farmhouse, money } from "../relationships/shared";
import { roll } from "../storyMix";
import { vary } from "../wording";
import { lookFor, so, around, years } from "./events";
import {
  bankWays,
  baronWays,
  beastWays,
  farmer,
  farming,
  grudges,
  hands,
  handWays,
  type Kind,
} from "./kinds";
import {
  add,
  available,
  begin,
  charge,
  coax,
  deed,
  did,
  equity,
  farmCost,
  finish,
  first,
  handOver,
  heirs,
  helped,
  keenness,
  landless,
  mixed,
  mostOwed,
  nextFarm,
  note,
  offend,
  percent,
  plans,
  start,
  wage,
  willing,
  wins,
  worth,
  type Plan,
  type Way,
} from "./state";
import {
  drivesOut,
  interest,
  livingOff,
  manners,
  outlook,
  principal,
} from "./year";

export type Appoint = (s: Life) => void;
const go = (page: string) => "land:go:" + page;
const act = (id: string) => "land:do:" + id;
const back = { [go("home")]: "Back" };
const ready = (s: Life, id: string, energy = 0, cost = 0) =>
  s.energy >= energy && (!cost || s.cash >= cost) && !s.used.includes(act(id));
function spend(s: Life, id: string, energy = 0, cost = 0) {
  s.energy -= energy;
  s.cash -= cost;
  s.used.push(act(id));
}

export const canFarm = available;
export const landLabel = (s: Life) =>
  s.land?.on ? "On the land · " + s.land.on.name : "On the land";

const fields = (s: Life) => !!s.land?.on && !landless(s.land.on);
// Whether it’s yours to sell, borrow against or burn.
const owns = (s: Life) =>
  fields(s) && !["squat", "married"].includes(s.land!.on!.way);
export const buildOdds = (s: Life) => {
  const l = s.land!;
  const o = l.on!;
  return percent(
    farmer(o.kind).steps[o.step][1] +
      (l.craft - 40) * 0.3 +
      (helped(s) ? 6 : 0) +
      (["truffle", "small"].includes(o.kind) && o.beast.gone === undefined
        ? (o.beast.love - 40) / 8
        : 0),
  );
};
export const cardOdds = 18;
export const blockPrice = 34000;
export const mineTimes = 1.5;
export const baronTimes = 1.12;
export const burnOdds = (s: Life) => percent(40 + s.land!.craft * 0.2);
const clear = (s: Life, times: number) => {
  const o = s.land!.on!;
  return Math.max(0, Math.round(worth(s) * times) - o.debt - o.owed);
};
export const mendOdds = (s: Life) => percent(88 - s.land!.foe.feud * 0.6);
export const lendOdds = (s: Life) => percent(84 - s.land!.foe.feud);

// Who lets you have a place, and what for.
const doors: Partial<
  Record<
    Way,
    { cost: number; debt: number; soil: number; open: (s: Life) => boolean }
  >
> = {
  bought: { cost: 14000, debt: 58000, soil: 40, open: () => true },
  earned: {
    cost: 2000,
    debt: 48000,
    soil: 45,
    open: (s) => s.land!.seasons >= 3 && !did(s, "earned it"),
  },
  left: {
    cost: 0,
    debt: 44000,
    soil: 30,
    open: (s) =>
      s.age >= 25 &&
      roll(s.seed, "land:hesper") < 0.3 &&
      !["aunt", "aunt sold"].some((k) => did(s, k)),
  },
  married: {
    cost: 0,
    debt: 0,
    soil: 55,
    open: (s) =>
      s.dating &&
      s.people.peer.trust >= 60 &&
      roll(s.seed, "land:folks:" + s.people.peer.name) < 0.4,
  },
  squat: { cost: 0, debt: 0, soil: 35, open: () => true },
};
const doorLabel = (s: Life, way: Way) =>
  ({
    bought: `Buy ${nextFarm(s)}, which is falling down · $14,000, and $58,000 on a loan`,
    earned:
      "Take on the place where you’ve been labouring · $2,000, and $48,000 on a loan",
    left: "Write back to the solicitor about Great-aunt Hesper’s farm · $44,000 of debt comes with it",
    married: `Go in with ${s.people.peer.name}’s family, who farm · free, and it’s never yours`,
    squat: `Climb in at the window of ${nextFarm(s)} · free, and somebody may turn up`,
  })[way as "bought"];

const mood = (n: number, words: [string, string, string, string]) =>
  n >= 70 ? words[0] : n >= 45 ? words[1] : n >= 20 ? words[2] : words[3];
export function landPlan(s: Life): Choice {
  const l = begin(s);
  const o = l.on;
  const options: Record<string, string> = {};
  const lines: string[] = [];
  if (o) {
    const k = farmer(o.kind);
    lines.push(
      `${landless(o) ? k.name : `${o.name}: ${k.short}`}, for ${s.age === o.from ? "less than a year" : years(s.age - o.from)}. ${o.step} of 4 built up.`,
    );
    if (!landless(o))
      lines.push(
        `The ground’s ${mood(o.soil, ["the best in the valley", "in good heart", "tired", "dust"])}. ${o.dry ? `It hasn’t rained properly for ${years(o.dry)}.` : "There’s been rain."}`,
        o.debt || o.owed
          ? `You owe ${[o.debt ? `the bank ${money(o.debt)}` : "", o.owed ? `next door ${money(o.owed)}` : ""].filter(Boolean).join(", and ")}.`
          : "You don’t owe anybody anything.",
      );
    lines.push(
      `Prices are at ${o.price}% of an ordinary year’s. So far it’s ${o.made >= 0 ? `made you ${money(o.made)}` : `cost you ${money(-o.made)}`}.`,
    );
    options[go("year")] = "The year ahead";
    if (!landless(o)) options[go("money")] = "Land and money";
    options[go("people")] = "Who’s up here";
    options[go("out")] = "Ways out";
    if (mixed(s) && ready(s, "look", 10) && around(s).length)
      options[act("look")] =
        `${landless(o) ? "Go out and see what’s about" : "Walk the boundary"} · 10 energy`;
  } else {
    lines.push(
      l.past.length
        ? "No land now. You still check the sky before putting on a coat."
        : "Two hours out, the buses turn round in a valley. People go there to grow things, be left alone or inherit trouble.",
      "Most places include a rent-free house. Poaching and shooting don’t.",
      "Each year, weigh the odds and money. The weather decides the rest.",
    );
    options[go("find")] = "Find some land, or do without";
    if (ready(s, "season", 25))
      options[act("season")] =
        "Labour for a season on somebody else’s · pays $2,600 · 25 energy";
    if (l.past.length && l.craft >= 35 && s.track !== "trade" && canSwap(s))
      options[act("job")] =
        "Get a job mending other people’s machines · changes your job";
    if (l.seasons)
      lines.push(
        `You’ve worked ${l.seasons} ${l.seasons === 1 ? "season" : "seasons"} for other people.${l.seasons < 3 ? " After three, you might get a place." : ""}`,
      );
  }
  return {
    title: "On the land",
    text: lines.filter(Boolean).join(" "),
    options: { ...options, "land:back": "Close" },
  };
}
const open = (s: Life, way: Way) => {
  const d = doors[way];
  return !!d && !s.land!.on && d.open(s) && s.cash >= d.cost;
};
function findPage(s: Life): Choice {
  return {
    title: "Find some land, or do without",
    text: "You’ll need something to put on it as well, which costs extra. You can be in debt up here for your whole life, and people are.",
    options: {
      ...Object.fromEntries(
        (Object.keys(doors) as Way[])
          .filter((w) => open(s, w))
          .map((w) => [go("new-" + w), doorLabel(s, w)]),
      ),
      ...(ready(s, "cards", 5, 4000) && !did(s, "won farm")
        ? {
            [act("cards")]:
              `Play cards for one · ${cardOdds}%, or it costs $4,000 · 5 energy`,
          }
        : {}),
      ...Object.fromEntries(
        (["poach", "guns"] as Kind[])
          .filter((k) => s.cash >= farmer(k).setup)
          .map((k) => [
            act("new-none-" + k),
            `${farmer(k).name} · ${farmer(k).terms} · ${money(farmer(k).setup)}`,
          ]),
      ),
      ...back,
    },
  };
}
const kindsPage = (way: Way) => (s: Life) =>
  open(s, way)
    ? {
        title: "What will you do with it?",
        text: "You can’t change your mind later without starting again. Everything’s small in the first year.",
        options: {
          ...Object.fromEntries(
            farming
              .filter((k) => s.cash >= doors[way]!.cost + farmer(k).setup)
              .map((k) => [
                act(`new-${way}-${k}`),
                `${farmer(k).name} · ${farmer(k).terms} · ${money(doors[way]!.cost + farmer(k).setup)}`,
              ]),
          ),
          [go("find")]: "Back",
        },
      }
    : null;
function forecast(s: Life, p: Plan) {
  const x = outlook(s, p);
  return p === "rest"
    ? "nothing in, nothing out" +
        (landless(s.land!.on!) ? "" : ", and the soil mends")
    : `${x.odds}% of a good year · ${money(x.win)}, or lose ${money(x.lose)}`;
}
function planPage(s: Life): Choice {
  const { plan } = s.land!.on!;
  return {
    title: "How hard to push it",
    text: `At the moment: ${low(manners[plan].label)}. ${forecast(s, plan)[0].toUpperCase() + forecast(s, plan).slice(1)}.`,
    options: {
      ...Object.fromEntries(
        plans
          .filter((p) => p !== plan)
          .map((p) => [
            act("plan-" + p),
            `${manners[p].label} · ${forecast(s, p)}`,
          ]),
      ),
      [go("year")]: "Back",
    },
  };
}
const low = (text: string) => text[0].toLowerCase() + text.slice(1);
function yearPage(s: Life): Choice {
  const l = s.land!;
  const o = l.on!;
  const k = farmer(o.kind);
  const options: Record<string, string> = {};
  const now = forecast(s, o.plan);
  if (o.step < 4) {
    const [name, , cost] = k.steps[o.step];
    if (ready(s, "build", 20, cost))
      options[act("build")] =
        `${name} · ${buildOdds(s)}% · ${money(cost)} · 20 energy`;
  }
  if (ready(s, "graft", 20) && o.plan !== "rest")
    options[act("graft")] =
      "Work every hour there is · 8% better odds this year · 20 energy";
  if (fields(s) && ready(s, "insure", 0, 1200) && o.plan !== "rest")
    options[act("insure")] =
      "Insure against the weather · halves a bad year · $1,200";
  if (employed(s))
    options[act("quit")] =
      "Give up your job, and do nothing but this · better odds, and no wages";
  options[go("plan")] = "Change how hard you push it";
  const due = interest(o.debt) + (o.debt ? principal(o.debt) : 0);
  const next = o.step < 4 ? k.steps[o.step] : null;
  return {
    title: "The year ahead",
    text: [
      `At the moment: ${low(manners[o.plan].label)}. ${now[0].toUpperCase() + now.slice(1)}. It’s settled at your birthday, and carries on until you change it.`,
      l.hand.as === "in" ? `${l.hand.name}’s wages are ${money(wage)}.` : "",
      due ? `The bank takes ${money(due)}.` : "",
      livingOff(s)
        ? `You eat what there is, which saves about ${money(livingOff(s))} a year.`
        : "",
      fields(s) && drivesOut(s)
        ? "You sleep in town, and a farm notices. It makes a good year a bit less likely."
        : "",
      next && !options[act("build")]
        ? s.used.includes(act("build"))
          ? "You’ve built enough for this year."
          : `Next would be to ${low(next[0])}, for ${money(next[2])} and 20 energy.`
        : "",
      employed(s) && !helped(s) && s.workload?.hours !== 30
        ? "Your other job makes a good year less likely. Fewer hours, or a hired hand, would put that right."
        : "",
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, ...back },
  };
}
function debtsPage(s: Life): Choice {
  const l = s.land!;
  const o = l.on!;
  const options: Record<string, string> = {};
  if (
    owns(s) &&
    ready(s, "borrow") &&
    l.bank.faith >= 35 &&
    o.debt + 15000 <= worth(s) * 0.85
  )
    options[act("borrow")] = "Borrow $15,000 from the bank";
  if (l.foe.as === "next" && ready(s, "ask") && o.owed + 5000 <= 20000)
    options[act("ask")] =
      `Ask ${l.foe.name} for $5,000 · ${lendOdds(s)}% · you’ll hear about it`;
  if (o.debt > 0 && s.cash >= Math.min(o.debt, 10000))
    options[act("repay")] =
      `Pay the bank ${money(Math.min(o.debt, 10000))} off the loan`;
  if (o.debt > 10000 && s.cash >= o.debt)
    options[act("clear")] = `Pay off all ${money(o.debt)}`;
  if (o.owed > 0 && s.cash >= o.owed)
    options[act("square")] = `Pay ${l.foe.name} back · ${money(o.owed)}`;
  return {
    title: "What you owe",
    text: [
      o.debt
        ? `You owe the bank ${money(o.debt)}.`
        : "You don’t owe the bank anything.",
      o.owed ? `You owe ${l.foe.name} ${money(o.owed)}.` : "",
      bankMood(s),
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, [go("money")]: "Back" },
  };
}
const bankMood = (s: Life) => {
  const { bank } = s.land!;
  return `${bank.name}, at the bank, ${bankWays[bank.way]}, and ${mood(bank.faith, ["thinks that you’re the only sound one up there", "still picks up the telephone", "has started to use your full name", "has got your file open"])}.`;
};
function moneyPage(s: Life): Choice {
  const l = s.land!;
  const o = l.on!;
  const options: Record<string, string> = {};
  if (Object.keys(debtsPage(s).options).length > 1)
    options[go("debts")] = "Borrow, or pay some back";
  if (ready(s, "muck", 0, 1500) && o.soil < 95)
    options[act("muck")] = "Feed the ground · better soil · $1,500";
  if (owns(s) && o.blocks < 5 && ready(s, "block")) {
    if (s.cash >= blockPrice)
      options[act("block")] =
        `Buy the next farm along · ${money(blockPrice)} · a third more of everything`;
    if (l.bank.faith >= 55 && o.debt + blockPrice <= (worth(s) + 30000) * 0.85)
      options[act("block-loan")] =
        `Buy the next farm along on the bank’s money · ${money(blockPrice)} on the loan`;
  }
  return {
    title: "Land and money",
    text: [
      owns(s)
        ? `It’s worth about ${money(worth(s))}. After what you owe, ${money(equity(s))} of that is yours.`
        : o.way === "squat"
          ? `It isn’t yours. If nobody turns up for twelve years, it will be. That’s ${years(12 - (s.age - o.from))} to go.`
          : `It belongs to ${s.people.peer.name}’s family, and so does two-fifths of whatever you make.`,
      s.home === farmhouse
        ? `You live in the house, so there’s no rent. It takes about ${money(farmCost(s))} a month to run${o.way === "married" ? ", which goes in the jar" : ""}. “Compare homes” has places in town.`
        : s.mortgage !== undefined
          ? "You live in your own flat, and drive out."
          : "You live in town, and drive out. “Compare homes” has the way back to the farmhouse.",
      o.blocks > 1 ? `You’ve joined ${o.blocks} farms together.` : "",
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, ...back },
  };
}
const pupils = (s: Life) => children(s).filter((c) => c.age >= 7);
const visits = (s: Life) => ready(s, "see", 10);
const tired = "You’ve had enough visitors this year, or too little energy.";
function peoplePage(s: Life): Choice {
  const { foe, hand, baron, bank, on } = s.land!;
  const o = on!;
  const options: Record<string, string> = {
    [go("foe")]:
      foe.name +
      (foe.as === "next"
        ? " · next door"
        : foe.as === "friend"
          ? " · next door, and no gate"
          : " · gone"),
    [go("hand")]:
      hand.as === "in"
        ? `${hand.name} · works for you`
        : hand.as === "partner"
          ? `${hand.name} · half of it’s theirs`
          : `${nextHand(s)} · looking for work`,
  };
  if (o.beast.gone === undefined)
    options[go("beast")] = `${o.beast.name} · ${farmer(o.kind).beast}`;
  if (owns(s)) options[go("bank")] = `${bank.name} · at the bank`;
  const young = pupils(s);
  if (young.length)
    options[go("kids")] =
      young.map((c) => c.name).join(", ") + " · might want it one day";
  return {
    title: "Who’s up here",
    text: [
      `${baron.name} ${baronWays[baron.way]}, and owns about ${baron.grip}% of the valley.`,
      o.beast.gone === undefined
        ? ""
        : `${o.beast.name} is buried up by the gate, or thought of there.`,
      visits(s) ? "" : tired,
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, ...back },
  };
}
const someone = (
  title: string,
  text: string,
  options: Record<string, string>,
): Choice => ({ title, text, options: { ...options, [go("people")]: "Back" } });
function foePage(s: Life): Choice {
  const { foe } = s.land!;
  return someone(
    foe.name,
    foe.as === "next"
      ? `${foe.name} lives next door and ${grudges[foe.way]}. ${mood(foe.feud, ["It’s war.", "It’s not friendly.", "It’s been quiet.", "You’d be missed."])}${visits(s) ? "" : " " + tired}`
      : foe.as === "friend"
        ? `There’s no gate between you and ${foe.name} any more.`
        : `${foe.name}’s chimney is cold. You still look.`,
    visits(s) && foe.as === "next"
      ? {
          [act("see-mend")]:
            `Take a peace offering · ${mendOdds(s)}% · 10 energy`,
          [act("see-spite")]: "Get your own back · 10 energy",
        }
      : {},
  );
}
function handPage(s: Life): Choice {
  const { hand } = s.land!;
  const options: Record<string, string> = {};
  if (hand.as === "in") {
    if (ready(s, "raise", 0, 1000))
      options[act("raise")] = `Give ${hand.name} a bonus · $1,000`;
    options[act("sack")] = `Tell ${hand.name} that you can’t keep them on`;
  } else if (hand.as !== "partner")
    options[act("hire")] =
      `Take on ${nextHand(s)} · ${money(wage)} a year · 8% better odds`;
  return someone(
    hand.as === "in" || hand.as === "partner" ? hand.name : nextHand(s),
    hand.as === "none"
      ? `There’s somebody called ${hand.name} looking for work, who ${handWays[hand.way]}.`
      : hand.as === "in"
        ? `${hand.name} works for you, and ${handWays[hand.way]}. ${mood(hand.bond, ["They’d walk into the river if you asked.", "They like it here.", "They’ve been looking at the road.", "They’ve packed."])}`
        : hand.as === "partner"
          ? `Half of it’s ${hand.name}’s, and you’ve never been sorry.`
          : `${hand.name} has gone. ${nextHand(s)} has been asking in the feed store.`,
    options,
  );
}
function beastPage(s: Life): Choice {
  const o = s.land!.on!;
  const { beast } = farmer(o.kind);
  return someone(
    o.beast.name,
    `${o.beast.name}, ${/^[aeiou]/.test(beast) ? "an" : "a"} ${beast}, ${beastWays[o.beast.way]}.${visits(s) ? "" : " " + tired}`,
    visits(s)
      ? {
          [act("see-beast")]:
            `Spend the evening with ${o.beast.name} · 10 energy`,
        }
      : {},
  );
}
const bankPage = (s: Life) =>
  someone(
    s.land!.bank.name,
    bankMood(s) + (visits(s) ? "" : " " + tired),
    visits(s) && s.cash >= 60
      ? { [act("see-bank")]: "Buy a proper lunch · $60 · 10 energy" }
      : {},
  );
const kidsPage = (s: Life) =>
  someone(
    "Who comes after you",
    pupils(s)
      .map(
        (c) =>
          `${c.name} ${keenness(s, c.id) >= willing ? "wants this" : keenness(s, c.id) >= 35 ? "hasn’t decided about this" : "would rather be anywhere else"}.`,
      )
      .join(" ") + (visits(s) ? "" : " " + tired),
    visits(s)
      ? Object.fromEntries(
          pupils(s).map((c) => [
            act("teach-" + c.id),
            `Take ${c.name} round with you for the day · 10 energy`,
          ]),
        )
      : {},
  );
// Whoever’s looking for work now. Nobody comes back after that.
function nextHand(s: Life) {
  const { hand } = s.land!;
  return ["none"].includes(hand.as)
    ? hand.name
    : hands[(hands.indexOf(hand.name) + 1) % hands.length];
}
function outPage(s: Life): Choice {
  const l = s.land!;
  const o = l.on!;
  const options: Record<string, string> = {};
  if (owns(s)) {
    options[act("sell")] =
      `Sell to whoever comes · you’d clear ${money(clear(s, 0.94))}`;
    if (l.baron.grip >= 25)
      options[act("baron")] =
        `Sell to ${l.baron.name} · you’d clear ${money(clear(s, baronTimes))}`;
    if (did(s, "mine"))
      options[act("mine")] =
        `Sell to the mine · you’d clear ${money(clear(s, mineTimes))}, and there’d be a hole`;
    if (ready(s, "burn", 10) && s.age - o.from >= 1)
      options[act("burn")] =
        `Torch it for insurance · ${burnOdds(s)}%, otherwise charged · clear ${money(clear(s, 1.25))} · 10 energy`;
    for (const c of heirs(s))
      options[act("heir-" + c.id)] =
        `Sign it over to ${c.name}${o.debt ? ", and the debt with it" : ""}`;
    if (helped(s) && l.hand.bond >= 60)
      options[act("gift")] = `Give it to ${l.hand.name}, for nothing`;
  }
  options[act("walk")] = landless(o)
    ? "Hang up the coat"
    : owns(s)
      ? "Shut the door, and walk. The bank can have it"
      : "Shut the door, and walk";
  const grown = children(s).filter((c) => c.age >= 18);
  return {
    title: "Ways out",
    text: [
      landless(o)
        ? "There’s nothing to sell. You’d only have to stop."
        : owns(s)
          ? "Most people leave one of these ways. The others are carried."
          : "It isn’t yours to sell.",
      owns(s) && grown.length && !heirs(s).length
        ? `${grown.map((c) => c.name).join(" and ")} ${grown.length === 1 ? "doesn’t" : "don’t"} want it, not yet. You could take ${grown.length === 1 ? "them" : "one of them"} round with you.`
        : "",
    ]
      .filter(Boolean)
      .join(" "),
    options: { ...options, ...back },
  };
}
const having =
  (page: (s: Life) => Choice, test = (_: Life) => true) =>
  (s: Life) =>
    s.land!.on && test(s) ? page(s) : null;
const pages: Record<string, (s: Life) => Choice | null> = {
  home: landPlan,
  find: (s) => (s.land!.on ? null : findPage(s)),
  ...Object.fromEntries(
    (Object.keys(doors) as Way[]).map((w) => ["new-" + w, kindsPage(w)]),
  ),
  year: having(yearPage),
  money: having(moneyPage, fields),
  plan: having(planPage),
  debts: having(debtsPage, fields),
  people: having(peoplePage),
  foe: having(foePage),
  hand: having(handPage),
  beast: having(beastPage, (s) => s.land!.on!.beast.gone === undefined),
  bank: having(bankPage, owns),
  kids: having(kidsPage, (s) => !!pupils(s).length),
  out: having(outPage),
};

const seasons = [
  "You picked apples for nine weeks. You see them when you shut your eyes. You’ve been told that you’ve got the wrists.",
  "You sheared four hundred sheep, and one hat. Somebody threw you a beer without being asked, and it was the best review you’ve ever had.",
  "You dug potatoes in the rain with ten people whose names you never learned. You’d know their backs anywhere.",
  "You were put on turnips. By the end of it there was a rhythm, and you’d stopped thinking about anything at all, and then somebody rang a bell.",
  "You drove the slow tractor, with forty cars behind you, and learned what everybody thought of you, one at a time.",
];
const spites = [
  "You painted a face on the side of your barn that looks over the fence. It’s only a face. It isn’t doing anything. It’s caused a great deal of upset.",
  "You taught a crow to say their name, a bit wrong.",
  "You’ve planted sunflowers right along the boundary. They all face you. All that anybody next door will ever see is the backs of their heads.",
  "You rang the parish council about the smell, and did the voice. They rang back to say that they’d had the same complaint about you, in the same voice.",
];

export function menuAction(s: Life, id: string, appoint: Appoint) {
  if (id === "land:back") return true;
  if (!available(s)) return false;
  const [, verb, key = ""] = id.split(":");
  begin(s);
  if (verb === "go") {
    if (!Object.hasOwn(pages, key)) return false;
    s.choice = pages[key](s);
    return !!s.choice;
  }
  if (verb !== "do") return false;
  // Only something that’s on one of the pages right now can be done.
  if (
    !Object.keys(pages).some((p) =>
      Object.hasOwn(pages[p](s)?.options ?? {}, id),
    )
  )
    return false;
  return perform(s, key, appoint);
}
function perform(s: Life, id: string, appoint: Appoint): boolean {
  const l = s.land!;
  const o = l.on!;
  const [verb, arg = "", more = ""] = id.split("-");
  const say = (text: string) => note(s, text);
  const f = first(l.foe.name);
  switch (verb) {
    case "season":
      spend(s, "season", 25);
      l.seasons = Math.min(120, l.seasons + 1);
      so(s, { craft: 9, cash: 2600, shape: 3, cheer: 2 });
      say(
        seasons[(s.seed + s.age) % seasons.length] +
          " It came to $2,600." +
          (l.seasons === 3
            ? " On the last night the old farmer said that there was nobody to leave it to, and looked at you, and looked at the fire."
            : ""),
      );
      return true;
    case "job":
      s.used.push("careerChange");
      say(
        "The feed merchant’s taken you on, for the machines. You put your ear to a tractor and told them what was wrong with it, and they gave you a locker.",
      );
      changeCareer(s, "trade", appoint);
      return true;
    case "cards": {
      spend(s, "cards", 5);
      if (!wins(s, "cards", cardOdds)) {
        s.cash -= 4000;
        so(s, { cheer: -5 });
        say(
          "You’d got three kings. The other person had got the ace, and your coat. You walked home, and it was a clear night, and you could see everybody else’s fields.",
        );
        return true;
      }
      const kind =
        farming[Math.floor(roll(s.seed, "land:cards") * farming.length)];
      start(s, kind, "won", { debt: 50000, soil: 35 });
      deed(s, "won farm");
      so(s, { cheer: 12 });
      say(
        `You won ${s.land!.on!.name} on a pair of fours. It does ${farmer(kind).short}. There’s $50,000 owing on it, which nobody had thought to mention until you’d put your hat on.`,
      );
      s.choice = yearPage(s);
      return true;
    }
    case "new": {
      const way = arg as Way;
      const kind = more as Kind;
      const d = doors[way];
      s.cash -= (d?.cost ?? 0) + farmer(kind).setup;
      const x = start(s, kind, way, d ? { debt: d.debt, soil: d.soil } : {});
      if (way === "left") deed(s, "aunt");
      if (way === "earned") deed(s, "earned it");
      say(
        {
          bought: `You’ve bought ${x.name}. The agent called it “honest”. You signed on the bonnet of the car, and the agent drove off quite fast.`,
          left: `Great-aunt Hesper left you ${x.name}. There was one egg in the rack, with a date on it, in pencil. It was the day that she’d died.`,
          married: `You’ve gone in with ${s.people.peer.name}’s family at ${x.name}. There are nine of them. You’ve been shown where not to sit.`,
          squat: `You’ve moved in to ${x.name}, through the pantry window. You’ve swept, and lit the stove. You wave at people as if you’d always been there, and one of them’s waved back.`,
          earned: `They’ve let you take on ${x.name}. The old farmer walked you round it, and said goodbye to each of the gates.`,
          won: "",
          none:
            kind === "poach"
              ? "You’ve bought a very large coat. It’s got a smell, and you’ve decided that it was somebody happy."
              : "You’ve been given a gun, a hat and a list of nineteen farms. You’ve put the gun in a cupboard, with a blanket over it, and a chair against the door.",
        }[way],
      );
      say(
        `There’s ${/^[aeiou]/.test(farmer(kind).beast) ? "an" : "a"} ${farmer(kind).beast}. You’ve called it ${x.beast.name}. ${l.past.length ? "This one" : "It"} ${beastWays[x.beast.way]}.`,
      );
      s.choice = yearPage(s);
      return true;
    }
    case "look":
      spend(s, "look", 10);
      s.choice = lookFor(s);
      return true;
    case "plan":
      o.plan = arg as Plan;
      s.choice = yearPage(s);
      return true;
    case "build": {
      const [, , cost, good, bad] = farmer(o.kind).steps[o.step];
      const odds = buildOdds(s);
      spend(s, "build", 20, cost);
      if (wins(s, "build" + o.step, odds)) {
        so(s, { step: 1, craft: 6, cheer: 6 });
        say(good);
        if (o.step === 4) deed(s, "built it", o.name);
      } else {
        so(s, { craft: 5, cheer: -4 });
        say(bad);
      }
      return true;
    }
    case "graft":
      spend(s, "graft", 20);
      so(s, { craft: 3, shape: 1, peer: -3 });
      say(
        vary(
          s,
          [
            "You worked every hour that there was, and then a few that you’d borrowed. You fell asleep in your soup. When you woke up somebody had taken away the soup.",
            "You did the whole of the bottom field by hand, because of something somebody had said in a shop.",
            "You were out so late, and up so early, that you met yourself at the gate. Neither of you had anything to add.",
            "You mended everything. By the end you were mending things that worked.",
          ],
          0,
        ),
      );
      return true;
    case "insure":
      spend(s, "insure", 0, 1200);
      say(
        vary(
          s,
          [
            "You insured against hail, flood, fire, frost and “visitation”. You asked what that was. They said that you’d know.",
            "You paid for farm insurance. The agent took a long look at the sky before signing.",
            "The policy came in a waterproof envelope. You hoped that wasn’t the extent of the flood cover.",
            "You bought another year of cover. The small print took up both sides of the kitchen table.",
          ],
          0,
        ),
      );
      return true;
    case "quit":
      loseJob(s);
      so(s, { cheer: 8, keen: 3 });
      deed(s, "quit for it");
      say(
        "You gave up your job. They asked what you’d be doing instead, and you said “getting up”.",
      );
      return true;
    case "borrow":
      spend(s, "borrow");
      s.cash += 15000;
      so(s, { debt: 15000, faith: -4 });
      say(
        `You borrowed $15,000. ${l.bank.name} counted it out loud, for the pleasure of it.`,
      );
      return true;
    case "ask": {
      const odds = lendOdds(s);
      spend(s, "ask");
      if (wins(s, "ask", odds)) {
        s.cash += 5000;
        o.owed = Math.min(mostOwed, o.owed + 5000);
        so(s, { feud: 5 });
        say(
          `${l.foe.name} lent you $5,000, in a biscuit tin, and made you say what it was for in front of the whole of the feed store.`,
        );
      } else {
        so(s, { feud: 7, cheer: -4 });
        say(
          `${l.foe.name} let you get right to the end of it. “No,” said ${f}, and asked if you’d mind saying it again, for ${f}’s cousin.`,
        );
      }
      return true;
    }
    case "repay":
    case "clear": {
      const sum = verb === "clear" ? o.debt : Math.min(o.debt, 10000);
      s.cash -= sum;
      so(s, { debt: -sum, faith: 5 });
      say(
        o.debt
          ? `You paid ${money(sum)} off the loan. ${l.bank.name} looked nearly sorry.`
          : `You’ve paid off ${o.name}. They gave you the deeds. You’d thought that they’d be bigger.`,
      );
      return true;
    }
    case "square":
      s.cash -= o.owed;
      say(
        `You paid ${l.foe.name} back the ${money(o.owed)}, in the same biscuit tin. ${f} counted the biscuits.`,
      );
      o.owed = 0;
      so(s, { feud: -12, cheer: 3 });
      return true;
    case "muck":
      spend(s, "muck", 0, 1500);
      so(s, { soil: 12 });
      say(
        "Eight loads of it went on. You can be smelled from the chapel. The worms came up to look, as if somebody had rung a gong.",
      );
      return true;
    case "block": {
      spend(s, "block");
      if (arg === "loan") so(s, { debt: blockPrice, faith: -6 });
      else s.cash -= blockPrice;
      o.blocks++;
      so(s, { grip: -9, cheer: 5 });
      if (l.foe.as === "next" && o.blocks === 3) {
        l.foe.as = "gone";
        deed(s, "bought out", l.foe.name);
        say(
          `It was ${l.foe.name}’s. ${f} signed, and capped the pen, and gave you the key to the gate that you’d been fighting over. “You’ll want to move it,” said ${f}. You haven’t.`,
        );
      } else
        say(
          "You’ve bought the next one along. They’d left the kettle. You took down the fence between you, and it’s a thing that you keep walking round anyway.",
        );
      if (o.blocks === 5) {
        deed(s, "valley");
        say(
          `You own five farms. It’s more than ${l.baron.name} started with. Somebody took their hat off to you at the feed store, and it was a moment before you understood that they were afraid of you.`,
        );
      }
      return true;
    }
    case "see":
      return see(s, arg);
    case "teach": {
      const child = children(s).find((c) => c.id === arg)!;
      spend(s, "see", 10);
      coax(s, arg as ChildId, 9);
      o.heir = arg as ChildId;
      so(s, { cheer: 5 });
      if (!did(s, "taught")) deed(s, "taught", child.name);
      say(
        child.age >= 18
          ? `You had ${child.name} up for the day. You didn’t say anything about the future. You both stood and looked at a field, and didn’t say it.`
          : `You took ${child.name} round with you. There was a dead crow, a rope, and a calf’s tongue, or something like one, and ${child.name} told everybody at supper, in that order.`,
      );
      return true;
    }
    case "raise":
      spend(s, "raise", 0, 1000);
      so(s, { hand: 14, cheer: 1 });
      say(
        `You gave ${l.hand.name} $1,000 over. ${l.hand.name} looked at it, and said that the roof of your porch wanted doing, and did it.`,
      );
      return true;
    case "sack":
      l.hand.as = "gone";
      so(s, { cheer: -5 });
      say(
        `You told ${l.hand.name} that you couldn’t keep them on. ${l.hand.name} said that it was all right, and finished the row.`,
      );
      return true;
    case "hire": {
      const name = nextHand(s);
      if (name !== l.hand.name) {
        const at = hands.indexOf(name);
        l.hand = {
          name,
          way: (at + s.seed) % handWays.length,
          bond: 50,
          as: "in",
        };
      } else l.hand.as = "in";
      deed(s, "hired", name);
      say(
        `You’ve taken on ${name}, who ${handWays[l.hand.way]}. ${name} walked round the yard once, and picked up a spanner that you’d lost in the spring.`,
      );
      return true;
    }
    case "sell":
    case "baron":
    case "mine": {
      const times = { sell: 0.94, baron: baronTimes, mine: mineTimes }[verb];
      const got = clear(s, times);
      const { name, beast } = o;
      s.cash += got;
      so(s, {
        cheer: verb === "sell" ? -3 : -6,
        grip: verb === "baron" ? 12 : 0,
        feud: verb === "mine" ? 20 : 0,
        keen: -6,
      });
      finish(s, verb === "sell" ? "sold" : verb);
      say(
        {
          sell: `You sold ${name}. They’d brought a tape measure, and a very clean child. You showed them how the tap works, and you’d got to the road before you remembered that you hadn’t told them about ${beast.name}.`,
          baron: `You sold ${name} to ${l.baron.name}, who was so sorry. The pencil was already on the table. You watched it being coloured in.`,
          mine: `You sold ${name} to the mine. They were very pleasant. They asked you to leave everything just as it was, and you thought that was kind, until you saw the machine.`,
        }[verb] +
          (got
            ? ` It left you ${money(got)}.`
            : " There was nothing left over."),
      );
      return true;
    }
    case "burn": {
      const odds = burnOdds(s);
      const got = clear(s, 1.25);
      const { name } = o;
      spend(s, "burn", 10);
      deed(s, "burned it", name);
      so(s, { cheer: -8 });
      if (wins(s, "burn", odds)) {
        s.cash += got;
        say(
          `${name} burned down on a Thursday. You stood in the lane in your pyjamas with everybody else. Somebody put a blanket round you. They’ve paid out ${got ? `, and it left you ${money(got)}` : "to the bank"}. You’d moved the animals the day before, and nobody’s asked you about that, yet.`.replace(
            "out ,",
            "out,",
          ),
        );
        finish(s, "burned");
        offend(s, "fraud", 12);
      } else {
        say(
          `${name} burned down on a Thursday. A very polite person walked round it with a stick, turning things over, and then turned over one thing twice. “Were these yours?” they said.`,
        );
        charge(s, "fraud", 62);
      }
      return true;
    }
    case "heir": {
      const child = children(s).find((c) => c.id === arg)!;
      handOver(s, child.id, child.name);
      so(s, { cheer: 8 });
      return true;
    }
    case "gift": {
      const { name } = l.hand;
      deed(s, "gave to", name);
      say(
        `You gave ${o.name} to ${name}. ${name} read the paper twice, and folded it up, and gave it back, and you gave it back again. This went on until it got dark. Then ${name} asked what you’d like for your supper.`,
      );
      so(s, { cheer: 13, hand: 30 });
      finish(s, "gave");
      return true;
    }
    case "walk": {
      const none = landless(o);
      const { name, kind } = o;
      finish(s, "walked");
      so(s, { cheer: none ? 1 : -4 });
      say(
        none
          ? kind === "poach"
            ? "You’ve hung up the coat. It stood by itself for a moment."
            : "You’ve given back the gun. They checked it over. “It’s hardly been used,” they said."
          : `You shut the door of ${name}, and put the key under the stone, and walked down to the road. There was a bus. You hadn’t known that there was a bus.`,
      );
      return true;
    }
  }
  return false;
}
function see(s: Life, who: string) {
  const l = s.land!;
  const o = l.on!;
  const f = first(l.foe.name);
  const say = (text: string) => note(s, text);
  const odds = mendOdds(s);
  spend(s, "see", 10, who === "bank" ? 60 : 0);
  if (who === "mend") {
    if (wins(s, "mend", odds)) {
      so(s, { feud: -14, cheer: 4 });
      say(
        `You took ${l.foe.name} a jar of something. ${f} held it up to the light, and said that it looked like last year’s. It was. You were asked in as far as the mat.`,
      );
    } else {
      so(s, { feud: 5, cheer: -2 });
      say(
        `You took ${l.foe.name} a jar of something. It was on your own step again in the morning, with a label on it, and the label said “No”.`,
      );
    }
  } else if (who === "spite") {
    so(s, { feud: 12, cheer: 7 });
    say(spites[(s.seed + s.age) % spites.length]);
  } else if (who === "beast") {
    o.beast.love = add(o.beast.love, 14);
    s.mood = clamp(s.mood + 5);
    say(
      [
        `You sat with ${o.beast.name} until it got dark. You did most of the talking. It isn’t won over, but it’s stopped leaving when you arrive.`,
        `You and ${o.beast.name} watched the sun go down. You’d gone out there to think something through, and you never got round to it.`,
        `You spent an evening with ${o.beast.name}. It put you right about one or two things, without a word.`,
      ][o.beast.way],
    );
  } else {
    so(s, { faith: 9, cheer: 2 });
    say(
      `You took ${l.bank.name} to lunch. You talked about everything except it. Over the pudding, ${first(l.bank.name)} said, “I can’t promise, you know,” and you both felt better for having got that far.`,
    );
  }
  return true;
}
