import { onChef } from "../chef/state";
import { onOdd } from "../odd/state";
import { onRounds } from "../medic/state";
import { onTv } from "../tv/state";
import type { Choice, Life } from "../life";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import { children } from "../relationships/parenting";
import { begin, brood, present, shift } from "../raising/state";
import { loseJob } from "../justice";
import { changeHome } from "../neighbours";
import { canSwap } from "../mask/state";
import { retirementAge } from "../retirementWork";
import { startAfresh } from "../working/state";
import { fieldsOf } from "../land/state";
import { serving } from "../politics/state";
import { offWorld, onStaff, whereabouts } from "../orbit/state";
import { yearRoll } from "../storyMix";
import { vary } from "../wording";
import { answer, customs, damage } from "./events";
import {
  berths,
  canSail,
  crew,
  finish,
  kinds,
  note,
  post,
  ranks,
  ship,
  type Berth,
  type Sea,
} from "./state";
export { atSea, canSail, type Sea } from "./state";
export { seaBirthday, reconcileSea } from "./events";

function voyage(q: Sea, long: boolean) {
  const energy = long ? 30 : 12;
  const wear = berths[q.kind][5] + (long ? 8 : 0);
  const risk = long ? 32 : 12;
  const base = pay(q, long);
  const terms =
    energy +
    " energy · −" +
    wear +
    " hull · " +
    risk +
    "% storm risk · " +
    money(base) +
    (q.kind === "fish" ? " estimated" : " base pay");
  return { energy, wear, risk, base, terms };
}
function pay(q: Sea, long: boolean) {
  if (q.kind === "run" && !q.trips) return 0;
  const base = berths[q.kind][4];
  // Nine months has to replace a year’s wages. Six weeks goes on top of them.
  return long
    ? base * (q.kind === "freight" ? 5 : 4) +
        [0, 5000, 13000, 24000, 36000][q.rank]
    : base + [0, 800, 2000, 3500, 5000][q.rank];
}
const relief = 4000;
const worth = (q: Sea) => 400 * q.hull;
// A soldier’s year belongs to somebody else.
const drafted = (s: Life) => s.track === "army" && s.pay > 0;
// Whatever already has your year. You can’t be on the bridge and there as well.
function ashore(s: Life) {
  if (s.crime?.case) return "You can’t leave the country with a case open.";
  if (serving(s)) return "Parliament won’t let you go for nine months.";
  if (offWorld(s))
    return `You’ve been ${whereabouts(s)} for most of this year.`;
  if (onStaff(s) || onChef(s) || onOdd(s) || onRounds(s) || onTv(s))
    return "Your job won’t keep for nine months. Hand in your pass first.";
  if (s.age >= 75) return "No doctor will sign you off for nine months.";
  if (s.good && !s.good.end && s.good.worked === s.age)
    return "Your cause rules out nine months away.";
  if (s.eye?.file?.count && s.eye.file.year === s.age)
    return "Your case rules out nine months away.";
  if (s.quest?.on?.last === s.age)
    return "Your life’s work rules out nine months away.";
  return null;
}
const leavesRoom = (s: Life) =>
  !s.dating &&
  s.mortgage === undefined &&
  ["Studio", "Rented room"].includes(s.home) &&
  !children(s).some((c) => c.age < 18) &&
  !brood(s).some((c) => present(s, c));
export function seaPlan(s: Life): Choice {
  const q = s.sea;
  const options: Record<string, string> = {};
  let text = "";
  if (!q) {
    text =
      "Captain Vale hires at the fish steps. Wenna, the mate, checks your hands. Skeggs would like your bunk. Keziah from the café will keep a light on for you. Choose a ship for your life at sea.";
    for (const k of kinds) {
      if (k === "contraband" && s.age < 18) continue;
      const [role, name, , terms] = berths[k];
      options["sea:join:" + k] = role + " · " + name + ". " + terms;
    }
  } else {
    const [, name, past, terms] = berths[q.kind];
    text =
      name +
      ". " +
      (q.trips ? "" : past + " " + terms + " ") +
      "You’re " +
      post(q.rank) +
      (q.stay ? " by choice" : "") +
      (q.trips
        ? `, after ${q.trips} ${q.trips === 1 ? "trip" : "trips"}`
        : ". Vale commands, Wenna’s the mate and Skeggs wants your place") +
      `. Out of 100, the hull’s at ${q.hull}${q.shore ? "," : " and"} the crew’s support ${q.crew}` +
      (q.shore
        ? ` and Keziah’s patience ${q.shore}.`
        : ". Keziah has stopped waiting.");
    if (q.last && s.age - q.last >= 5)
      text +=
        " You haven’t sailed for " +
        (s.age - q.last) +
        " years. Skeggs has been telling people you drowned.";
    if (q.last !== s.age) {
      // The rules come with the first trip, and again when the hull’s thin.
      if (!q.trips)
        text +=
          " You can make one trip or one repair a year. A storm takes another 22 off the hull, and at zero you sink.";
      else if (q.hull <= 50)
        text += " A storm would take another 22, and at zero you sink.";
      const coast = voyage(q, false),
        long = voyage(q, true);
      if (drafted(s)) text += " The army has other plans for you this year.";
      else if (s.energy >= coast.energy)
        options["sea:short"] = "Sail the coast · " + coast.terms;
      else text += " Rest before sailing.";
      const busy = ashore(s);
      if (busy) text += " " + busy;
      else if (
        s.age >= 18 &&
        (s.age >= retirementAge || canSwap(s)) &&
        s.energy >= long.energy
      )
        options["sea:long"] =
          "Nine months away · " +
          long.terms +
          " · " +
          (s.age < retirementAge ? "shore job paused, " : "") +
          (fieldsOf(s) ? money(relief) + " relief hand, " : "") +
          (leavesRoom(s) ? "lease given up, " : "$1,200 upkeep, ") +
          "family strain";
      if (q.hull < 100)
        options["sea:yard"] =
          "Year in dry dock · $2,000 · restore hull and see family";
      if (q.trips && q.shore < 100)
        options["sea:leave"] = q.shore
          ? "Take shore leave · see family and help at the café"
          : "Take shore leave · make time for family";
      if (s.age >= 18 && !q.stay && q.rank < 3) {
        if (q.trips >= 2 * (q.rank + 1) && q.crew >= 50) {
          options["sea:up"] = "Accept promotion to " + ranks[q.rank + 1];
          options["sea:stay"] = "Refuse promotion for good · gain crew support";
        } else
          text +=
            " Promotion takes " +
            2 * (q.rank + 1) +
            " trips and 50 crew support.";
      }
      if (q.rank === 3) {
        text += " The owners want $60,000 for the ship.";
        if (s.cash >= 60000) options["sea:buy"] = "Buy " + name + " · $60,000";
      }
      if (q.rank === 4) {
        text +=
          " Two sister ships need 70 support, cost $180,000 and return about $9,000 yearly.";
        if (q.crew >= 70 && s.cash >= 180000)
          options["sea:fleet"] = "Run a fleet from shore · $180,000";
      }
    } else text += " You’ve had your turn this year.";
    const sale = q.rank === 4 ? " · sell the ship for " + money(worth(q)) : "";
    if (q.trips && s.dating)
      options["sea:love"] = "Stay ashore for " + s.people.peer.name + sale;
    if (q.trips && s.age >= 55)
      options["sea:harbour"] = "Retire to the harbour" + sale;
    options["sea:quit"] = "Leave the sea for good" + sale;
  }
  options["sea:close"] = "Close";
  return { title: "At sea", text, options };
}

function ties(s: Life, away: boolean) {
  const q = s.sea!;
  if (q.shore) {
    q.shore = clamp(q.shore + (away ? -25 : 18));
    if (!q.shore)
      note(
        s,
        "Keziah sent your spare key back with the sugar bill. Someone else gets the seat by the window now.",
        -8,
      );
  }
  if (s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust + (away ? -18 : 8));
    if (away && p.trust < 20)
      endRelationship(
        s,
        p.name + " stopped meeting the boat. “I want someone who lives here.”",
      );
  }
  if (children(s).length) begin(s);
  const kids = brood(s).filter((c) => present(s, c));
  for (const c of kids)
    shift(s, c, away ? { warm: -12, trust: -8 } : { warm: 8, trust: 5 });
  if (kids.length) note(s, vary(s, childLines(s, kids, away)));
}
function childLines(
  s: Life,
  kids: { name: string; age: number }[],
  away: boolean,
) {
  const names = kids.map((c) => c.name).join(" and ");
  const [one] = [...kids].sort((a, b) => b.age - a.age);
  if (away) {
    const minded = s.dating
      ? []
      : [
          names +
            " stayed with " +
            s.people.friend.name +
            " while you were gone, and came home with somebody else’s jokes.",
        ];
    if (one.age < 4)
      return [
        ...minded,
        one.name + " had learned to walk away from you by the time you docked.",
        one.name + " cried when you came in, and then cried when you went out.",
      ];
    return [
      ...minded,
      names + " had to be reminded which day you were coming back.",
      "You’d brought " +
        names +
        (kids.length > 1 ? " a jumper each. They’d" : " a jumper. They’d") +
        " grown out of it on the way.",
      names + " kept a chart of where you were. It was two oceans out.",
      "There was a school concert. You’ve seen the back of it, on somebody’s phone.",
    ];
  }
  if (one.age < 4)
    return [
      one.name + " fell asleep on you every afternoon. You didn’t move.",
      "You learned " + one.name + "’s whole bedtime. There were eleven parts.",
    ];
  return [
    "You let " + names + " steer the tender round the pier.",
    "You did the school run for a term. " +
      one.name +
      " asked if you’d been sacked.",
    "You taught " + names + " a bowline. It’s been used on the cat flap.",
    "You were home for a whole birthday, including the washing up.",
  ];
}
function leave(s: Life) {
  if (s.age < retirementAge) {
    if (s.working) {
      startAfresh(s);
      s.working.due = [];
      s.working.out = { since: s.age, how: "quit" };
    }
    if (s.living) {
      delete s.living.role;
      delete s.living.cut;
    }
    loseJob(s);
    delete s.workload;
  }
  if (leavesRoom(s)) {
    s.home = "Temporary room";
    delete s.inspection;
    changeHome(s);
    note(
      s,
      "You handed back the keys. You had to find a temporary room when you got back.",
    );
  } else s.cash -= 1200;
  if (fieldsOf(s)) s.cash -= relief;
  ties(s, true);
}

function sellShip(s: Life, q: Sea) {
  if (q.rank < 4) return;
  s.cash += worth(q);
  note(
    s,
    "You sold " +
      ship(q) +
      " for " +
      money(worth(q)) +
      ". The new owner asked what the noise was. You said, “Which one?”",
  );
}
// A fleet sends its money home every five years, with a letter.
export function seaYear(s: Life) {
  const q = s.sea;
  if (q?.end !== "fleet" || s.missing === undefined || s.seed === 42) return;
  const years = s.age - q.until;
  if (!years || years % 5) return;
  s.cash += 45000;
  note(
    s,
    vary(s, [
      "Five years of your fleet came to $45,000. Wenna had taken the biscuits off it, itemised.",
      "Your fleet sent home $45,000. Skeggs had signed the letter “the management”.",
      "The three ships made you $45,000 in five years. One of them had also won a raffle.",
      "The fleet’s money came in, all $45,000. Wenna writes that nobody’s sunk, and to stop asking.",
    ]),
    3,
  );
}

function trip(s: Life, q: Sea, long: boolean) {
  const route = voyage(q, long);
  spendEnergy(s, route.energy);
  let wages = route.base;
  const luck = yearRoll(s, "sea:haul");
  switch (q.kind) {
    case "fish":
      wages = Math.round(wages * (0.45 + luck * 1.4));
      break;
    case "liner":
      wages += q.crew * 35;
      break;
    case "dive":
      if (luck < 0.2) wages *= 3;
      break;
    case "yacht":
      if (q.hull >= 85) wages += 4000;
      break;
  }
  q.sailed = s.age;
  if (long) q.away = s.age;
  q.trips++;
  const storm = yearRoll(s, "sea:storm") * 100 < route.risk;
  const wear = route.wear + (storm ? 22 : 0);
  note(
    s,
    (long ? "Nine months away" : "Six weeks on the coast") +
      " aboard " +
      ship(q) +
      ". " +
      (storm ? "A sea came over the bow and took both anchors. " : "") +
      "You earned " +
      money(wages) +
      ". Hull −" +
      wear +
      ".",
    storm ? -5 : 3,
  );
  s.cash += wages;
  if (long) leave(s);
  damage(s, wear);
  if (q.end) return;
  crew(s, storm ? -10 : 5);
  if (!q.end && q.kind === "contraband") customs(s);
}
export function seaAction(s: Life, id: string) {
  if (id.startsWith("sea:ev:")) return answer(s, id);
  if (!canSail(s) || !Object.hasOwn(seaPlan(s).options, id)) return false;
  const [, key, arg] = id.split(":");
  if (key === "close") return true;
  if (key === "join") {
    const kind = arg as Berth;
    s.sea = {
      kind,
      from: s.age,
      last: 0,
      sailed: 0,
      trips: 0,
      rank: 0,
      hull: kind === "run" ? 62 : 95,
      crew: kind === "run" ? 25 : 55,
      shore: 100,
      stay: false,
      charged: false,
      end: null,
      until: 0,
      seen: [],
    };
    note(
      s,
      kind === "run"
        ? "Wenna found you asleep in a piano crate on Spare Penny. You owed her a voyage."
        : "You signed on aboard " +
            ship(s.sea) +
            ". Skeggs had already written a name on your locker. You rubbed it off.",
    );
    return true;
  }
  const q = s.sea!;
  switch (key) {
    case "up":
      q.rank++;
      note(
        s,
        "You made " +
          ranks[q.rank] +
          ". Skeggs shook your hand without getting up.",
        5,
      );
      break;
    case "stay":
      q.stay = true;
      crew(s, 25);
      note(
        s,
        "You passed the gold braid down the table. Wenna poured you another tea.",
        6,
      );
      break;
    case "buy":
      s.cash -= 60000;
      q.rank = 4;
      note(
        s,
        "You bought " +
          ship(q) +
          ". The first letter addressed to you was a bill for the old name.",
        8,
      );
      break;
    case "fleet":
      s.cash -= 180000;
      finish(
        s,
        "fleet",
        "You bought two more ships. Wenna took the first. You gave Skeggs the other and a very good reason to come back.",
        12,
      );
      break;
    case "love":
      sellShip(s, q);
      ties(s, false);
      finish(
        s,
        "love",
        "You unpacked. " +
          s.people.peer.name +
          " stood in the doorway until the bag was empty.",
        10,
      );
      break;
    case "harbour":
      sellShip(s, q);
      finish(
        s,
        "harbour",
        "You took a bench by the harbour. Every afternoon you bring two mugs. Someone always comes.",
        8,
      );
      break;
    case "quit":
      sellShip(s, q);
      finish(
        s,
        "quit",
        "You handed over the key. On the bus you kept one foot braced against the seat in front.",
        0,
      );
      break;
    case "yard":
    case "leave":
      q.last = s.age;
      if (key === "yard") {
        s.cash -= 2000;
        q.hull = 100;
        note(
          s,
          "You spent $2,000 in dry dock. The new boards are a shade lighter than the rest.",
        );
      } else
        note(
          s,
          "You spent a season ashore. You stopped waking up for the four o’clock watch.",
          6,
        );
      ties(s, false);
      crew(s, 12);
      break;
    default:
      q.last = s.age;
      trip(s, q, key === "long");
  }
  return true;
}
