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
import { yearRoll } from "../storyMix";
import { answer, customs, damage } from "./events";
import {
  berths,
  canSail,
  crew,
  finish,
  kinds,
  note,
  ranks,
  ship,
  type Berth,
  type Sea,
} from "./state";
export { canSail, type Sea } from "./state";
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
  const base = berths[q.kind][4] + [0, 1500, 4000, 8000, 14000][q.rank];
  if (q.kind === "run" && !q.trips) return 0;
  return base * (long ? (q.kind === "freight" ? 8 : 4) : 1);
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
      past +
      " " +
      terms +
      " You’re " +
      ranks[q.rank] +
      (q.stay ? " by choice" : "") +
      ". Trips " +
      q.trips +
      ". Hull " +
      q.hull +
      "/100. Crew support " +
      q.crew +
      "/100. " +
      (q.shore
        ? "Keziah’s patience " + q.shore + "/100. "
        : "Keziah has stopped waiting. ") +
      (q.rank < 3 ? "Captain Vale has the bridge. " : "You have the bridge. ") +
      "Wenna is your mate. Skeggs wants your place. At zero hull you lose the ship.";
    if (q.last !== s.age) {
      text +=
        " One trip a year. Repairs take the season. A storm can cost another 22 hull.";
      const coast = voyage(q, false),
        long = voyage(q, true);
      if (s.energy >= coast.energy)
        options["sea:short"] = "Sail the coast · " + coast.terms;
      else text += " Rest before sailing.";
      if (
        s.age >= 18 &&
        (s.age >= retirementAge || canSwap(s)) &&
        s.energy >= long.energy
      )
        options["sea:long"] =
          "Nine months away · " +
          long.terms +
          " · " +
          (s.age < retirementAge ? "leave shore work, " : "") +
          (leavesRoom(s) ? "give up your lease, " : "pay $1,200 for upkeep, ") +
          "strain family ties";
      if (q.hull < 100)
        options["sea:yard"] =
          "Spend the year in dry dock · $2,000 · restore the hull and see family";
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
            " For promotion you need " +
            2 * (q.rank + 1) +
            " trips and 50 crew support.";
      }
      if (q.rank === 3) {
        text += " The owners want $60,000 for the ship.";
        if (s.cash >= 60000) options["sea:buy"] = "Buy " + name + " · $60,000";
      }
      if (q.rank === 4) {
        text +=
          " Two sister ships cost $180,000. You need 70 support to crew them.";
        if (q.crew >= 70 && s.cash >= 180000)
          options["sea:fleet"] = "Run a fleet from shore · $180,000";
      }
    } else text += " You’ve had your turn this year.";
    if (q.trips && s.dating)
      options["sea:love"] = "Stay ashore for " + s.people.peer.name;
    if (q.trips && s.age >= 55)
      options["sea:harbour"] = "Retire to the harbour";
    options["sea:quit"] = "Leave the sea for good";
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
  for (const c of brood(s).filter((c) => present(s, c))) {
    shift(s, c, away ? { warm: -12, trust: -8 } : { warm: 8, trust: 5 });
    note(
      s,
      away
        ? c.name + " had to be reminded which day you were coming back."
        : "You let " + c.name + " steer the tender round the pier.",
    );
  }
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
  ties(s, true);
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
      if (luck < 0.27) wages *= 3;
      break;
    case "yacht":
      if (q.hull >= 85) wages += 4000;
      break;
  }
  if (long) leave(s);
  q.sailed = s.age;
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
      finish(
        s,
        "harbour",
        "You took a bench by the harbour. Every afternoon you bring two mugs. Someone always comes.",
        8,
      );
      break;
    case "quit":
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
