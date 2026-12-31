import type { Choice, Life } from "../life";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import { retirementAge } from "../retirementWork";
import { fedByMarket } from "../habits";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { atSea } from "../sea/state";
import { offWorld, whereabouts } from "../orbit/state";
import { current as overseas } from "../abroad/state";
import { roll } from "../storyMix";
import { vary } from "../wording";
import { charge, exposed, owing, reply } from "./events";
import { items, kindName, type ItemId } from "./items";
import {
  inText,
  nameOf,
  board,
  chatter,
  clues,
  crashed,
  homes,
  homesClues,
  nature,
  outcome,
  type Offer,
} from "./prices";
import {
  atStake,
  believe,
  canMarket,
  cast,
  chance,
  cutOff,
  deed,
  did,
  finish,
  first,
  mentorAge,
  mentorHere,
  mixed,
  most,
  mostClients,
  note,
  profit,
  rate,
  remember,
  sendClientsHome,
  since,
  sizes,
  withdraw,
  type End,
  type Market,
  type Size,
  type Way,
} from "./state";
export { marketBirthday } from "./events";
export {
  canMarket,
  marketEstate,
  marketWorth,
  reconcileMarket,
  type Market,
} from "./state";

const legacy = 3000;
const wage = 6000;
const deskEnergy = 20;
const setup = 40000;
const lookEnergy = 15;
const rent = 25000;
const fee = (m: Market) => Math.floor(m.clients / (m.dull ? 150 : 100));
const bills = (m: Market) =>
  m.rank === 2 ? rent + Math.floor(m.clients / 500) : 0;
const signed = (n: number) => (n < 0 ? "down " : "up ") + money(Math.abs(n));

const starts: Record<Way, (s: Life) => string | null> = {
  room: (s) =>
    s.cash >= 1000 ? "From the end of your bed · put in $1,000" : null,
  floor: (s) =>
    s.age < 60 && !overseas(s)
      ? `Take the night desk at Ravel & Copperplate · ${money(wage)} a year · ${deskEnergy} energy, on top of your day`
      : null,
  legacy: (s) =>
    s.missing !== undefined && roll(s.seed, "market:uncle") < 0.4
      ? `Open your great-uncle’s account · he left you ${money(legacy)} in it`
      : null,
  tip: (s) =>
    s.cash >= 500 && s.people.friend.trust >= 50
      ? `Try ${s.people.friend.name}’s tip · put in $500`
      : null,
  craze: (s) =>
    s.cash >= 1000 ? "Join the thing everybody’s in · put in $1,000" : null,
};
const opened: Record<Way, (s: Life) => string> = {
  room: () =>
    "You opened a trading account in bed. The form asked if you understood the risks. You ticked the box without reading it, and then went back and read it.",
  floor: () =>
    "You took the night desk at Ravel & Copperplate. There are forty telephones and one kettle. Somebody has written “NOT YOU” on the good chair.",
  legacy: () =>
    "Your great-uncle left you a trading account and a filing cabinet. You’d met him twice. The bottom drawer was all biscuits.",
  tip: (s) =>
    `${s.people.friend.name} leaned over the table and told you the name of a firm. You opened an account on the bus home.`,
  craze: () =>
    "Everybody you know was in it, so you got in too. The website had a rocket on it.",
};
function begin(s: Life, way: Way) {
  const own = { room: 1000, floor: 0, legacy, tip: 500, craze: 1000 }[way];
  if (way !== "legacy") s.cash -= own;
  s.market = {
    from: s.age,
    way,
    pot: own,
    // A present isn’t a stake, but losing it is still losing it.
    put: own,
    took: 0,
    short: 0,
    rank: 0,
    clients: 0,
    trust: 50,
    name: way === "floor" ? 15 : 5,
    fees: 0,
    desk: way === "floor",
    dull: false,
    hole: 0,
    looked: [],
    asked: false,
    bets: [],
    calls: [],
    deeds: [],
    charged: false,
    end: null,
    to: 0,
  };
  const { mentor, rival } = cast(s);
  note(s, opened[way](s));
  note(
    s,
    `${mentor} has done this for forty years and has the cardigan to prove it. “Read the second page. Nobody reads the second page.” On your first day somebody called ${rival} bet against you before you’d sat down.`,
  );
}

// People who already know about a thing find out more for less.
function lookCost(s: Life, id: ItemId): [cost: number, why: string] {
  const { kind } = items[id];
  if (kind === "crop" && s.land?.on)
    return [3, "You grow things. You can tell by the ditches."];
  if ((kind === "crop" || id === "ferries") && s.sea)
    return [3, "You still know people on the wharf."];
  if (kind === "firm" && s.eye)
    return [
      5,
      "You’ve looked through better letterboxes than this for a living.",
    ];
  if ((kind === "firm" || kind === "bond") && s.track === "finance")
    return [5, "You read accounts all day anyway."];
  if (kind === "craze" && s.con)
    return [3, "You know what one of these looks like from the inside."];
  return [lookEnergy, ""];
}
// Why there’s no betting this year, if there isn’t.
function idle(s: Life) {
  const m = s.market!;
  if (atSea(s))
    return "You’ve been at sea for most of this year. The prices went on without you.";
  if (offWorld(s))
    return `You’ve been ${whereabouts(s)} for most of this year. The prices went on without you.`;
  if (m.short)
    return `Nobody will take a bet from you until you’ve settled the ${money(m.short)}.`;
  if (since(s, "default") >= 0 && since(s, "default") < 3)
    return `You walked away from a debt, so nobody will take your bets until you’re ${did(s, "default")!.age + 3}.`;
  if (m.dull)
    return "The fund holds a bit of everything and does nothing. There’s nothing to bet on, which is the idea.";
  return null;
}
const free = (m: Market) => 100 - m.bets.reduce((n, b) => n + b.share, 0);

function people(s: Life) {
  const m = s.market!;
  const { mentor, rival, client } = cast(s);
  const lines = [
    mentorHere(s)
      ? `${mentor} still comes in on Tuesdays.`
      : `${first(mentor)}’s chair is by the window. Nobody sits in it.`,
  ];
  if (m.rank)
    lines.push(
      m.trust >= 60
        ? `${client} sends you marmalade.`
        : m.trust >= 35
          ? `${client} rings on Mondays to ask how it’s going.`
          : `${client} rings every day now, and doesn’t say hello.`,
    );
  if (did(s, "hired"))
    lines.push(`${rival} works for you, and disagrees with you for a salary.`);
  return lines.join(" ");
}
export function marketPlan(s: Life): Choice {
  const m = s.market;
  const options: Record<string, string> = {};
  if (!m) {
    for (const way of Object.keys(starts) as Way[]) {
      const label = starts[way](s);
      if (label) options["market:start:" + way] = label;
    }
    options["market:close"] = "Back to life";
    return {
      title: "Playing the markets",
      text: "Bet on what things will be worth in a year. You’ll get two or three a year, with whatever can be found out about them. The facts are always true. What people say is only what people say. A careful reader is right more often than not, and never always. The Harbour Fund in Money is the sensible version of this, and it’ll still be there.",
      options,
    };
  }
  const debt = owing(s);
  if (debt) return debt;
  const why = idle(s);
  if (!why) {
    for (const id of board(s, m)) {
      const b = m.bets.find((x) => x.id === id);
      if (!b)
        options["market:see:" + id] =
          `${nameOf(id)} · ${id === "homes" ? "a bet against the crowd" : kindName[items[id].kind]}`;
    }
  }
  if (!m.dull && m.rank === 0) {
    for (const amount of [1000, 5000, 20000])
      if (s.cash >= amount)
        options["market:put:" + amount] = `Put in ${money(amount)}`;
  }
  if (m.pot - atStake(m) > 0)
    options["market:take"] = `Take out ${money(m.pot - atStake(m))}`;
  if (
    m.rank === 0 &&
    !m.desk &&
    s.age - m.from >= 4 &&
    m.name >= 25 &&
    !why &&
    !overseas(s)
  )
    options["market:rank:1"] =
      `Look after ${cast(s).client}’s money · 1% a year and a twentieth of the gains`;
  if (
    m.rank === 1 &&
    m.name >= 60 &&
    since(s, "clients") >= 3 &&
    !m.hole &&
    !why &&
    !overseas(s)
  )
    if (s.cash >= setup)
      options["market:rank:2"] =
        `Start a fund with your name on the door · ${money(setup)}, then at least ${money(rent)} a year in rent and wages`;
  if (m.rank && !m.hole)
    options["market:dull"] = m.dull
      ? "Start making bets with it again"
      : "Run it as the dull fund · hold everything, promise nothing";
  if (m.rank && !m.hole)
    options["market:shut"] =
      m.rank === 2
        ? "Close the fund and go back to your own money"
        : "Give the clients their money back and carry on alone";
  options["market:out"] = "Ways out";
  options["market:close"] = "Back to life";
  const open = m.bets
    .map(
      (b) =>
        `${inText(b.id)} to ${b.side > 0 ? "rise" : "fall"} with ${b.stake ? money(b.stake) : b.share + "% of the clients’ money"}${b.lev > 1 ? " and twice that borrowed" : ""}`,
    )
    .join(", ");
  const result = profit(m);
  return {
    title: "Playing the markets",
    text: [
      `You have ${money(m.pot)} in the account.`,
      result ? `Overall you’re ${signed(result)}.` : "",
      m.rank
        ? `You look after ${money(m.clients)} for ${m.rank === 2 ? "the fund’s clients" : "other people"}.`
        : "",
      m.rank === 2
        ? `Rent and wages come to ${money(bills(m))} a year, and the fee brings in ${money(fee(m))}.`
        : "",
      m.hole ? `${money(m.hole)} of that is only on the statements.` : "",
      m.desk ? `The night desk pays ${money(wage)} a year.` : "",
      open
        ? `This year you’ve bet on ${open}. You’ll know by your birthday.`
        : "",
      why ?? "",
      inOffice(s) || seated(s)
        ? "A reporter has asked why somebody who votes on prices is betting on them."
        : "",
      people(s),
    ]
      .filter(Boolean)
      .join(" "),
    options,
  };
}

function seePlan(s: Life, id: Offer): Choice {
  const m = s.market!;
  const options: Record<string, string> = {};
  let text: string;
  if (id === "homes") {
    text = homes.pitch + " " + homesClues(s, s.age).join(" ");
    options["market:side:homes:down"] = "Bet that they’ll fall within a year";
  } else {
    const looked = m.looked.includes(id);
    const facts = clues(s, id, s.age, looked);
    const before = m.calls.filter((c) => c.id === id).at(-1);
    text = [
      items[id].pitch,
      m.way === "tip" && s.age === m.from && board(s, m)[0] === id
        ? `This is the one ${s.people.friend.name} told you about.`
        : "",
      ...(facts.length
        ? facts.map((c) => c.text)
        : ["There’s nothing solid to go on."]),
      chatter(s, id, s.age),
      before
        ? `You’ve been here before. At ${before.age} you ${before.gain < 0 ? "lost" : "made"} ${money(Math.abs(before.gain))} on it.`
        : "",
    ]
      .filter(Boolean)
      .join(" ");
    options[`market:side:${id}:up`] = "Bet that it’ll rise";
    options[`market:side:${id}:down`] = "Bet that it’ll fall";
    if (!looked) {
      const [cost, why] = lookCost(s, id);
      if (why) text += " " + why;
      if (s.energy >= cost)
        options["market:look:" + id] =
          `Go and find out one more thing · ${cost} energy`;
    }
    if (mentorHere(s) && !m.asked)
      options["market:ask"] =
        `Ask ${first(cast(s).mentor)} which one to leave alone · once a year`;
  }
  const empty = !m.pot && !m.clients;
  if (empty || !free(m)) {
    for (const key of Object.keys(options))
      if (key.startsWith("market:side:")) delete options[key];
    text += empty
      ? " Your account is empty, so put some money in first."
      : " You’ve already bet everything you’ve got this year.";
  }
  options["market:home"] = "Back";
  return { title: nameOf(id), text, options };
}
const stakeOf = (m: Market, share: number) =>
  Math.min(most, m.pot - atStake(m), Math.floor((m.pot * share) / 100));
function sizePlan(s: Life, id: Offer, side: "up" | "down"): Choice {
  const m = s.market!;
  const options: Record<string, string> = {};
  const room = free(m);
  const labels: Record<Size, string> = {
    little: "A tenth",
    third: "A third",
    all: room === 100 ? "All of it" : "All that’s left",
  };
  for (const lev of id === "homes" ? [1] : [1, 3])
    for (const size of Object.keys(sizes) as Size[]) {
      if (id === "homes" && size === "all") continue;
      const share = size === "all" ? room : sizes[size];
      if (share > room) continue;
      const stake = stakeOf(m, share);
      if (!stake && !m.clients) continue;
      if (lev > 1 && !stake) continue;
      options[`market:bet:${id}:${side}:${size}:${lev}`] =
        `${labels[size]} · ${stake ? money(stake) : "the clients’ money"}` +
        (lev > 1 ? ` · and borrow ${money(stake * 2)} more` : "");
    }
  options["market:see:" + id] = "Think again";
  return {
    title: nameOf(id),
    text:
      `You think it’ll ${side === "up" ? "rise" : "fall"}. ` +
      (id === "homes"
        ? "This is four times back or nothing."
        : (items[id].kind === "bond"
            ? "Bonds move a little, five or six per cent. That’s less than it costs to borrow."
            : items[id].kind === "currency"
              ? "Currencies move about a tenth in a year."
              : items[id].kind === "craze"
                ? "A craze can go up by three quarters or lose half."
                : "This sort of thing moves about a quarter in a year.") +
          " Borrowing makes it three times that, either way. The lender can sell you out half way through the year, even if you turn out to be right, and you can end up owing more than you had.") +
      (m.pot
        ? ` You have ${money(m.pot - atStake(m))} left to bet with.`
        : "") +
      (m.rank
        ? " The clients’ money goes in alongside yours, in the same share."
        : ""),
    options,
  };
}
function outPlan(s: Life): Choice {
  const m = s.market!;
  const { rival } = cast(s);
  const options: Record<string, string> = {};
  if (m.hole) {
    options["market:own"] =
      "Tell the clients and the police what you did · a fraud charge";
    if (m.pot >= m.hole)
      options["market:fill"] =
        `Put it back out of your own account · ${money(m.hole)}`;
  } else {
    if (!m.pot && did(s, "default"))
      options["market:end:blown"] = "Never do this again";
    else options["market:end:quit"] = "Close the account and stop looking";
    if (did(s, "famous") && !m.bets.length)
      options["market:end:legend"] = "Stop now, having been right once";
    if (did(s, "student"))
      options["market:end:taught"] = "Teach it instead of doing it";
    if (m.rank && m.dull && since(s, "dull") >= 8)
      options["market:end:loved"] = "Retire from the dull fund";
    if (m.rank === 2)
      options["market:end:sold"] =
        `Sell the fund to ${rival} · ${money(Math.floor(m.clients / 100))}`;
  }
  options["market:home"] = "Back";
  return {
    title: "Ways out",
    text: m.hole
      ? `${money(m.hole)} of your clients’ money doesn’t exist. You can’t retire from that. You can keep going, and you know how that ends, because it’s how it always ends.`
      : "Whatever’s in the account goes back to your savings, and any open bets are called off at what you paid. Clients get their money back. There’s no coming back in.",
    options,
  };
}

export function marketAction(s: Life, id: string) {
  const [, key, arg = "", side = "", size = "", lev = ""] = id.split(":");
  if (key === "ev") return reply(s, id);
  if (!canMarket(s)) return false;
  if (key === "close") return true;
  if (key === "home") {
    s.choice = marketPlan(s);
    return true;
  }
  if (key === "start") {
    if (s.market || !Object.hasOwn(starts, arg) || !starts[arg as Way](s))
      return false;
    begin(s, arg as Way);
    s.choice = marketPlan(s);
    return true;
  }
  const m = s.market;
  if (!m) return false;
  // Every screen offers only what can be done now, so check against a fresh copy of it.
  const from =
    key === "side" || key === "look" || key === "ask"
      ? null
      : key === "bet"
        ? side === "up" || side === "down"
          ? sizePlan(s, arg as Offer, side)
          : null
        : ["own", "fill", "end"].includes(key)
          ? outPlan(s)
          : key === "see"
            ? null
            : marketPlan(s);
  if (from && !Object.hasOwn(from.options, id)) return false;
  if (["see", "side", "look", "bet"].includes(key)) {
    if (
      idle(s) ||
      !board(s, m).includes(arg as Offer) ||
      m.bets.some((b) => b.id === arg)
    )
      return false;
  }
  switch (key) {
    case "see":
      s.choice = seePlan(s, arg as Offer);
      return true;
    case "side":
      if (side !== "up" && side !== "down") return false;
      if (!Object.hasOwn(seePlan(s, arg as Offer).options, id)) return false;
      s.choice = sizePlan(s, arg as Offer, side);
      return true;
    case "look": {
      if (!Object.hasOwn(seePlan(s, arg as Offer).options, id)) return false;
      spendEnergy(s, lookCost(s, arg as ItemId)[0]);
      m.looked.push(arg);
      note(
        s,
        `${nameOf(arg as Offer)} · You went and found out. ${clues(s, arg as ItemId, s.age, true).at(-1)!.text}`,
      );
      s.choice = seePlan(s, arg as Offer);
      return true;
    }
    case "ask":
      if (m.asked || !mentorHere(s) || idle(s)) return false;
      m.asked = true;
      ask(s);
      return true;
    case "put":
      s.cash -= Number(arg);
      m.pot += Number(arg);
      m.put += Number(arg);
      s.choice = marketPlan(s);
      return true;
    case "take":
      withdraw(s, m.pot - atStake(m));
      s.choice = marketPlan(s);
      return true;
    case "bet": {
      const share = size === "all" ? free(m) : sizes[size as Size];
      m.bets.push({
        id: arg as Offer,
        age: s.age,
        side: side === "up" ? 1 : -1,
        share,
        stake: stakeOf(m, share),
        lev: lev === "3" ? 3 : 1,
      });
      if (lev === "3" || share >= 60) fedByMarket(s, 10);
      s.choice = marketPlan(s);
      return true;
    }
    case "rank":
      climb(s, Number(arg));
      s.choice = marketPlan(s);
      return true;
    case "dull":
      m.dull = !m.dull;
      if (m.dull) {
        // Whatever was open is called off. You don’t get to be dull from Monday.
        m.bets = [];
        deed(s, "dull");
        note(
          s,
          `You sold every clever thing in the fund and bought a bit of everything. ${cast(s).rival} sent a wreath.`,
        );
      } else {
        believe(m, -10);
        note(
          s,
          "You told the clients you’d had an idea. Several of them sat down.",
        );
      }
      s.choice = marketPlan(s);
      return true;
    case "shut":
      sendClientsHome(m);
      m.bets = m.bets.filter((b) => b.stake > 0);
      deed(s, "gave back");
      note(
        s,
        `You gave everybody their money back, with a letter. ${cast(s).client} rang to ask if it was something they’d done.`,
        2,
      );
      s.choice = marketPlan(s);
      return true;
    case "out":
      s.choice = outPlan(s);
      return true;
    case "own":
      confess(s);
      return true;
    case "fill":
      m.pot -= m.hole;
      m.hole = 0;
      // The bets it was backing can’t stand on their own.
      if (atStake(m) > m.pot) m.bets = [];
      deed(s, "filled");
      note(
        s,
        "You put the money back out of your own account, at night, a line at a time. In the morning the statements were true. You’re the only person who’ll ever know, and it’s not as nice as you’d hoped.",
        4,
      );
      s.choice = marketPlan(s);
      return true;
    case "end": {
      if (arg === "sold") {
        const price = Math.floor(m.clients / 100);
        s.cash += price;
        m.fees += price;
      }
      finish(s, arg as End, leaving(s, arg as End));
      return true;
    }
  }
  return false;
}
function leaving(s: Life, end: End) {
  const { mentor, rival, client } = cast(s);
  switch (end) {
    case "sold":
      return `${rival} paid you, took down your sign and kept your chair.`;
    case "loved":
      return `${client} organised the party. There was a cake shaped like a flat line.`;
    case "taught":
      return "Your first class was eleven people in a library. You gave each of them a set of accounts and told them to start at the back.";
    case "legend":
      return `Everybody wanted to know what you thought would happen next. You said you didn’t know. ${rival} framed the quote.`;
    case "blown":
      return "You cut the card in half and then, to be sure, in quarters.";
    default:
      return mentorHere(s)
        ? `${mentor} shook your hand. “Most people don’t get to choose the day.”`
        : "The last statement came in the post. You didn’t open it for a week.";
  }
}
function ask(s: Life) {
  const m = s.market!;
  const { mentor } = cast(s);
  const list = board(s, m).filter((id): id is ItemId => id !== "homes");
  const murky = list.find((id) => nature(s, id, s.age).strength === "murky");
  const plain = list.find((id) => nature(s, id, s.age).strength === "plain");
  s.choice = {
    title: mentor,
    text:
      `${first(mentor)} reads everything twice. ` +
      (murky
        ? `“${nameOf(murky)}? Leave it alone. That isn’t a bet, it’s a coat with nobody in it.”`
        : plain
          ? `“The facts only agree with each other on one of these. ${nameOf(plain)}. I’m not telling you which way. You can read.”`
          : "“I’d leave the lot alone and go for a walk.” The coat’s already on."),
    options: { "market:home": "Back" },
  };
}
function climb(s: Life, rank: number) {
  const m = s.market!;
  const { client, mentor } = cast(s);
  m.rank = rank;
  if (rank === 1) {
    m.clients = 60000;
    m.trust = 60;
    if (!did(s, "clients")) deed(s, "clients");
    note(
      s,
      `${client} gave you ${money(60000)} to look after. It was all of it. It came with a covering letter and a photograph of the shop it used to be.` +
        (mentorHere(s)
          ? ` ${mentor} said, “It’s different now. When it was yours you could sleep.”`
          : ""),
    );
  } else {
    s.cash -= setup;
    m.clients += 800000;
    deed(s, "fund");
    note(
      s,
      `You rented two rooms, hired two people and had your name painted on the door. The painter spelled it right the second time. ${client} was the first to sign.`,
      5,
    );
  }
}
export function confess(s: Life) {
  const m = s.market!;
  const { client } = cast(s);
  deed(s, "confessed");
  deed(s, "ruined");
  const hole = m.hole;
  finish(
    s,
    "banned",
    `You rang ${client} first, and then the police. ${money(hole)} wasn’t there and hadn’t been for years. ${first(client)} said “I see,” and thanked you for ringing.`,
  );
  charge(s, 60);
}

// Runs once each birthday, for the year that’s just gone.
export function marketYear(s: Life) {
  if (mixed(s) && crashed(s) && s.age < s.end && !cutOff(s)) crashNews(s);
  const m = s.market;
  if (!m || m.end) return;
  m.asked = false;
  m.looked = [];
  settle(s, m);
  if (cutOff(s)) {
    if (m.hole) exposed(s);
    else if (m.rank) {
      sendClientsHome(m);
      note(
        s,
        "Your clients moved their money. You weren’t anywhere they could ring.",
      );
    }
    m.desk = false;
    return;
  }
  desk(s, m);
  if (m.rank) runFund(s, m);
  if (s.age === mentorAge(s)) {
    note(
      s,
      `${cast(s).mentor} died in the spring, owning one house, one good coat and nothing that could go down. You were left the magnifying glass.`,
      -5,
    );
  }
}
function settle(s: Life, m: Market) {
  const { rival } = cast(s);
  const lines: string[] = [];
  let moved = 0;
  let yours = 0;
  for (const b of m.bets) {
    const { ratio, won, text } = outcome(s, b);
    // Adding nothing turns a rounded-away loss of −0 into 0, which a save can hold.
    const gain = Math.trunc((b.stake * ratio) / 10000) + 0;
    m.pot += gain;
    yours += gain;
    moved += b.share * ratio;
    remember(m, { id: b.id, age: b.age, side: b.side, won, gain });
    lines.push(
      (text.includes(nameOf(b.id)) ? "" : nameOf(b.id) + " · ") +
        text +
        (b.stake
          ? ` You ${gain < 0 ? "lost" : "made"} ${money(Math.abs(gain))}.`
          : ""),
    );
    if (b.id === "homes" && won) {
      deed(s, "famous");
      rate(m, 40);
    }
    if (m.way === "tip" && b.age === m.from && m.calls.length === 1) {
      const { friend } = s.people;
      friend.trust = clamp(friend.trust + (won ? 4 : -4));
    }
  }
  const played = m.bets.length > 0;
  m.bets = [];
  if (m.pot < 0) {
    m.short += -m.pot;
    m.pot = 0;
  }
  // The year’s return on the whole account, out of a million.
  const year = moved;
  if (played) {
    if (chance(s, "rival") < 0.3)
      lines.push(
        yours < 0
          ? vary(s, [
              `${rival} had taken the other side, and sent you a fruit basket.`,
              `${rival} had taken the other side. The invoice for lunch came to you.`,
              `${rival} had taken the other side, and has named a boat after the idea.`,
            ])
          : vary(s, [
              `${rival} had taken the other side, and has stopped waving.`,
              `${rival} had taken the other side, and told everybody it was luck.`,
              `${rival} had taken the other side. You sent the fruit basket back.`,
            ]),
      );
    note(s, lines.join(" "), yours > 0 ? 2 : yours < 0 ? -2 : 0);
    rate(m, Math.max(-8, Math.min(6, Math.round(year / 40000))));
  }
  if (m.rank && !m.dull) {
    const change = Math.max(
      -m.clients,
      Math.trunc((m.clients * Math.max(-1000000, year)) / 1000000),
    );
    m.clients += change;
    believe(m, played ? Math.max(-30, Math.min(10, year / 10000)) : -4);
    if (change > 0 && !m.hole)
      pay(s, m, Math.min(50000, Math.floor(change / 20)));
    if (year <= -150000) deed(s, "bad");
    if (year <= -250000 && !did(s, "burned")) deed(s, "burned");
  } else if (m.desk && year <= -150000) deed(s, "bad");
}
function pay(s: Life, m: Market, amount: number) {
  s.cash += amount;
  m.fees += amount;
}
function desk(s: Life, m: Market) {
  if (!m.desk) return;
  if (
    s.age >= retirementAge ||
    overseas(s) ||
    atSea(s) ||
    offWorld(s) ||
    (since(s, "bad") === 0 && chance(s, "desk") < 0.5)
  ) {
    m.desk = false;
    note(
      s,
      since(s, "bad") === 0
        ? "Ravel & Copperplate let you go. A man with a radio held the box while you put your mug in it."
        : "You gave up the night desk. Somebody was in the chair before it had stopped turning.",
    );
    return;
  }
  spendEnergy(s, deskEnergy);
  pay(s, m, wage);
  rate(m, 1);
}
function runFund(s: Life, m: Market) {
  const { client } = cast(s);
  if (m.dull) {
    const fall = crashed(s);
    const move = fall ? -9 : 1 + Math.floor(chance(s, "dull") * 6);
    m.clients += Math.trunc((m.clients * move) / 100);
    m.pot += Math.trunc((m.pot * move) / 100);
    believe(m, fall ? -4 : 4);
    rate(m, 1);
    if (since(s, "dull") % 4 === 0)
      note(
        s,
        vary(s, [
          "The dull fund had a dull year. Two clients wrote to say how much they’d enjoyed it.",
          "You held the annual meeting. It took nine minutes, and there were scones.",
          "A client asked what the plan was. You said it was the same as last year. They cried a bit, with relief.",
          "A newspaper listed the ten most exciting funds in the country. Four have closed. You weren’t on it.",
        ]),
      );
  }
  // Clients come for the name and stay for the trust.
  const cap = mostClients[m.rank];
  if (m.trust > 45 && m.clients < cap)
    m.clients = Math.min(
      cap,
      m.clients +
        Math.round(
          (m.trust - 40) *
            m.name *
            (m.rank === 2 ? 50 : 5) *
            (m.hole ? 1.5 : 1),
        ),
    );
  if (m.trust < 30) {
    const gone = Math.round(m.clients * 0.35);
    m.clients -= gone;
    note(
      s,
      vary(s, [
        `The clients panicked. ${money(gone)} left in a week, some of it in person.`,
        `${money(gone)} of clients’ money walked out. One of them took the plant.`,
        `Clients pulled out ${money(gone)}. You learned what the telephone sounds like when it’s all of them.`,
      ]),
      -4,
    );
    believe(m, 6);
  } else if (m.trust > 60 && !m.dull) believe(m, -1);
  // Money that isn’t there has to pay interest too. The statements say so.
  if (m.hole) {
    m.hole += Math.round(m.hole * 0.15);
    m.trust = Math.max(m.trust, 60);
  } else if (m.rank === 1 && m.clients < 15000) {
    sendClientsHome(m);
    note(
      s,
      `There was nobody left to look after. ${client} was the last, and apologised.`,
      -5,
    );
    return;
  }
  pay(s, m, fee(m));
  s.cash -= bills(m);
  if (m.rank === 2 && !m.hole && s.cash < -20000) {
    sendClientsHome(m);
    deed(s, "locked out");
    note(
      s,
      "You couldn’t pay the rent on the fund. The landlord changed the locks and kept the plant. The clients got everything back, and a card.",
      -6,
    );
    return;
  }
  spendEnergy(s, m.rank === 2 ? 15 : 5);
  if (overseas(s)) believe(m, -5);
}
function crashNews(s: Life) {
  const { friend } = s.people;
  const mine = s.market && !s.market.end;
  const work = s.pay > 0 && s.age < retirementAge && !cutOff(s);
  const lines = s.empire?.firm
    ? [
        "Everything fell in one week in October. Three of your firm’s customers stopped answering the telephone.",
        "The markets fell off a shelf again. Your firm’s biggest customer paid in instalments, and then in apologies.",
      ]
    : s.land?.on
      ? [
          "Everything fell in one week in October. The cows, or whatever you’ve got up there, didn’t notice.",
          "The markets came down in the spring. It took the news a week to get up your lane, and it left again when it saw the mud.",
        ]
      : s.mortgage !== undefined
        ? [
            "Everything fell in one week in October. The flat next door has been for sale ever since, in smaller and smaller print.",
            "The markets came down over a long weekend. Two houses on your road have signs up, and both signs say “reduced”.",
          ]
        : s.age >= retirementAge
          ? [
              "Everything fell in one week in October. The man on the news stood in front of a red arrow. You’ve seen that arrow before.",
              "The markets came down again. The bank sent a leaflet about staying calm, with a photo of a heron.",
            ]
          : work
            ? [
                "Everything fell in one week in October. There were four empty desks at work by Christmas, and nobody ate the biscuits.",
                "The markets came down again. Somebody at work was asked to bring a box in, and then so was the person who’d lent them the tape.",
              ]
            : [
                "Everything fell in one week in October. The café on the corner stopped doing the good sandwiches.",
                "The markets came down again. Three shops on the high street are now the same shop, and it sells phone covers.",
              ];
  note(s, vary(s, lines, 0));
  if (!mine) return;
  s.mood = clamp(s.mood - 3);
  if (work) {
    s.cash -= 900;
    note(s, "The bonus was a card this year. It was $900 last year.");
  }
  if (!s.market!.rank && s.people.friend.trust >= 40)
    note(
      s,
      `${friend.name} rang to ask if you’d known. Everybody you’ve ever met rang to ask if you’d known.`,
    );
}
