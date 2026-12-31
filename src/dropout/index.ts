import type { Life, Choice } from "../life";
import { away } from "../crime/state";
import { loseJob } from "../justice";
import { changeHome } from "../neighbours";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import { serving } from "../politics";
import { careCost, children } from "../relationships/parenting";
import { clamp, currentHousing, money } from "../relationships/shared";
import { vary } from "../wording";
import { retirementAge } from "../retirementWork";
import { leftOut, yearRoll } from "../storyMix";
import { street, road, hill, land, type Offer } from "./paths";
import {
  balance,
  demanding,
  home,
  labels,
  landValue,
  leave,
  mark,
  mate,
  note,
  occurs,
  parent,
  remembers,
  type Dropout,
} from "./state";
export { reconcile, landValue, type Dropout } from "./state";

function obstacle(s: Life) {
  if (s.mortgage !== undefined) return "Sell your flat in Money before you go.";
  if (s.business || s.empire?.firm)
    return "Sell or close your business first. Staff still need paying.";
  if (inOffice(s) || seated(s) || serving(s))
    return "Finish your term in office first.";
  if (s.course || (s.degree && !s.degree.paused))
    return "Finish college or pause your degree first.";
  return "";
}
function reason(s: Life) {
  if (s.crime?.out !== undefined && s.age - s.crime.out <= 1)
    return "Your release papers list the prison as your last address.";
  if (
    s.habits?.drink?.hooked ||
    s.habits?.drugs?.hooked ||
    s.habits?.gambling?.hooked
  )
    return "You meant to put the rent aside first. By Monday it was gone.";
  if (!s.dating && s.memories.includes("peer:end"))
    return "Two names on the old lease. Just yours on the bills.";
  if (currentHousing(s) === "stay" && !parent(s))
    return "There’s nobody at home who can keep a room for you.";
  if (s.cash < 0) return "The arrears letter has a date underlined twice.";
  return "";
}
// Housing pressure can arrive before the player visits Things to do.
export function notice(s: Life) {
  if (
    s.age < 24 ||
    s.dropout ||
    away(s) ||
    s.missing === undefined ||
    leftOut(s, "notice") ||
    obstacle(s) ||
    remembers(s, "notice") ||
    !reason(s) ||
    s.cash + (s.bank?.balance ?? 0) > 2000 ||
    yearRoll(s, "notice") >= 0.35
  )
    return null;
  return {
    title: "The last set of keys",
    text:
      reason(s) +
      " A housing worker can help you stay or go through the other options.",
    options: {
      "drift:look": "Look at life without a lease",
      "drift:stay": "Ask for help to stay · keep current costs",
    },
  };
}
export function reviewOptions(s: Life, short: number): Choice {
  return {
    title: "Bills from home",
    text:
      "There’s no rent to pay. Your other commitments leave you " +
      money(short) +
      " short this year.",
    options: {
      arrears: "Carry another " + money(short) + " in debt",
      "drift:exit": returnLabel(s),
      reviewBudget: "Review my budget",
    },
  };
}
function returnLabel(s: Life) {
  return (
    (s.dropout?.path === "land"
      ? "Sell for " + money(landValue(s)) + " and return"
      : "Return to town") + " · temporary room · $650/mo before support"
  );
}
export function canDrift(s: Life) {
  return s.age >= 24 && s.age < s.end && !away(s);
}
export function dropoutOptions(s: Life, options: Record<string, string>) {
  if (!canDrift(s)) return options;
  options.drift = s.dropout
    ? labels[s.dropout.path] + " · Dropping out"
    : "Dropping out";
  if (s.dropout) {
    for (const id of [
      "jobs",
      "retrain",
      "university",
      "team",
      "weekend",
      "returnWork",
      "move",
      "property",
      "relocate",
      "neighbour",
      "business",
      "empire",
      "athome",
      "politics",
      "publicLife",
      "rentals",
      "apply",
      "raise",
      "hours",
      "speciality",
      "apprentice",
      "menu",
      "festival",
      "classroom",
      "nightShow",
      "corner",
      "houseboat",
      "oldProgram",
      "patient",
      // There’s no desk out here, no course and no cinema that would have you.
      "game",
      "practice",
      "deliver",
      "groupDinner",
      "assignment",
    ])
      delete options[id];
    if (s.rentals?.units.length) options.rentals = "Rental properties";
  }
  return options;
}

function begin(s: Life, d: Dropout, text: string) {
  if (s.age < retirementAge) {
    loseJob(s);
    s.job = labels[d.path];
  }
  s.dropout = d;
  s.home = "Temporary room";
  changeHome(s);
  mark(s, d.path);
  note(s, text);
}
function choices(s: Life, appoint?: (life: Life) => void) {
  const options: Record<string, string> = {};
  const effects = new Map<string, () => void>();
  const add: Offer = (key, label, run) => {
    options["drift:" + key] = label;
    effects.set("drift:" + key, run);
  };
  const used = s.used.includes("drift:turn");
  const offer: Offer = (key, label, run) => {
    if (!used)
      add(key, label, () => {
        s.used.push("drift:turn");
        run();
      });
  };
  const d = s.dropout;
  const since = s.age;
  const parts: string[] = [];
  if (!d) {
    const stop = obstacle(s);
    if (stop) parts.push(stop);
    else {
      parts.push(
        reason(s),
        "You give up your lease and regular job. Meals and shelter come from odd jobs, shared kitchens or relief. Pensions, debts and other bills carry on. Return to town before moving cities or taking a job.",
      );
      const enter = (key: string, label: string, run: () => void) => {
        if (!s.used.includes("drift:left")) add(key, label, run);
      };
      if (s.used.includes("drift:left"))
        parts.push("You can head out again next year.");
      enter("street", "Go without a room", () =>
        begin(
          s,
          { path: "street", bed: "street", papers: 0, mate: "alone", since },
          "You left the key on the counter. The station lights stayed on all night.",
        ),
      );
      if (
        !remembers(s, "sold") &&
        currentHousing(s) !== "temporary" &&
        Number.isSafeInteger(s.cash + 1200)
      )
        enter(
          "sell",
          "Sell the contents of your home for $1,200 and hitch out",
          () => {
            balance(s, 1200);
            mark(s, "sold");
            begin(
              s,
              { path: "road", ride: "hitch", seasons: 0, since },
              "The last thing to go was the bed. You took $1,200 and a lift with a florist.",
            );
          },
        );
      enter(
        "road",
        "Take to the road" +
          (s.vehicle?.model === "Van" ? " in your van" : " with a backpack"),
        () =>
          begin(
            s,
            {
              path: "road",
              ride: s.vehicle?.model === "Van" ? "van" : "hitch",
              seasons: 0,
              since,
            },
            "You took the coast road with no date to come back.",
          ),
      );
      if (!remembers(s, "expose"))
        enter("hill", "Join the Long Table on the hill", () =>
          begin(
            s,
            {
              path: "hill",
              role: "member",
              years: 0,
              friend: false,
              phone: false,
              proof: 0,
              since,
            },
            "You climbed the hill at supper. Everyone set a place for tomorrow. They said it made tomorrow more likely.",
          ),
        );
      if (s.cash >= 18000)
        enter(
          "land",
          "Buy a bush block · $18,000 · bare land resells for $14,000",
          () => {
            s.cash -= 18000;
            begin(
              s,
              { path: "land", build: 0, crops: 0, since },
              "You paid $18,000 for the block. The agent’s photograph had been taken in the only week the creek ran.",
            );
          },
        );
      else parts.push("A bush block costs $18,000.");
    }
  } else {
    parts.push(
      home(s) + " · since " + d.since + ".",
      d.path === "street"
        ? street(s, d, offer, appoint)
        : d.path === "road"
          ? road(s, d, offer)
          : d.path === "hill"
            ? hill(s, d, offer)
            : land(s, d, offer),
    );
    if (used) parts.push("You can do more next year.");
    add("exit", returnLabel(s), () => {
      leave(s);
      note(
        s,
        s.age - d.since >= 10
          ? "You came back to town. Your old bus stop was inside a supermarket."
          : vary(
              s,
              [
                "You picked up the key to a temporary room. You can compare homes in Money.",
                "You’ve got a temporary room, with a door that locks from the inside. You checked four times.",
                "You came in. The temporary room has a kettle on a chain, and a view of where you’d been.",
                "They gave you a temporary room, a towel and a form. You slept on the floor for the first week, out of habit.",
                "You’re back under a roof. It’s a temporary room, and it hums.",
              ],
              0,
            ),
        4,
      );
    });
  }
  if (s.rentals?.units.length)
    parts.push("Your tenants and loans stay with you.");
  if (careCost(s))
    parts.push(
      "Care still costs " +
        money(careCost(s)) +
        "/mo. Family services can arrange a room for the children.",
    );
  if (s.dating)
    parts.push(
      "Make time for " + s.people.peer.name + " or you may drift apart.",
    );
  add("back", "Back to life", () => {});
  return {
    plan: {
      title: d ? labels[d.path] : "Dropping out",
      text: parts.filter(Boolean).join(" "),
      options,
    },
    effects,
  };
}
export const dropoutPlan = (s: Life) => choices(s).plan;
export function dropoutAction(
  s: Life,
  id: string,
  appoint: (life: Life) => void,
) {
  if (!canDrift(s)) return false;
  if (id === "drift:look" || id === "drift:stay") {
    if (!notice(s)) return false;
    mark(s, "notice");
    if (id === "drift:look") s.choice = dropoutPlan(s);
    else note(s, "The housing worker got you another year on the same terms.");
    return true;
  }
  if (id === "drift:budget") {
    if (s.dropout) return false;
    s.choice = dropoutPlan(s);
    return true;
  }
  const run = choices(s, appoint).effects.get(id);
  if (!run) return false;
  run();
  if (!s.dropout && id !== "drift:back") s.used.push("drift:left");
  return true;
}
export function dropoutYear(s: Life) {
  const d = s.dropout;
  if (!d || away(s)) return;
  if (s.age === s.end) {
    if (landValue(s) && balance(s, landValue(s)))
      note(
        s,
        "Your estate received " + money(landValue(s)) + " for the block.",
      );
    return;
  }
  const friend = s.people.friend;
  const years = s.age - d.since;
  if (years === 1 && children(s).some((c) => c.monthly))
    note(
      s,
      "You put the school calendar in your pocket. You still had dates to keep.",
    );
  if (s.age >= retirementAge && !remembers(s, "late:" + d.path)) {
    mark(s, "late:" + d.path);
    note(
      s,
      {
        street:
          "The outreach nurse kept your place in the queue while you sat down. You knew them when they were a trainee.",
        hill: "You saw your name on the list of elders. It was your turn to decide who got the easy chairs.",
        road: "The driver who picked you up showed you a photograph. You’d picked fruit with their dad.",
        land: "You moved the woodpile closer to the door. Every winter it came a little nearer.",
      }[d.path],
    );
  }
  switch (d.path) {
    case "street":
      if (d.bed === "street") {
        s.fitness = clamp(s.fitness - 2);
        s.mood = clamp(s.mood - 3);
      }
      if (d.mate === "here" && occurs(s, "lost", 0.65, 0.19)) {
        d.mate = "gone";
        mark(s, "lost");
        note(
          s,
          mate(s) +
            " stopped coming to the library. The desk couldn’t tell you where they’d gone. You still took two chairs.",
          -8,
        );
      }
      if (
        d.bed === "sofa" &&
        (friend.trust < 30 || yearRoll(s, "sister") < 0.55)
      ) {
        d.bed = "street";
        note(
          s,
          friend.name +
            " needed the sofa for their sister. They kept your bag in the hall.",
          -4,
        );
      } else if (d.bed === "hostel" && occurs(s, "beds", 0.7, 0.25)) {
        d.bed = "street";
        note(
          s,
          "The hostel closed a floor for repairs. You kept the address for mail.",
          -3,
        );
      }
      break;
    case "road":
      if (!s.used.includes("drift:visit"))
        friend.trust = clamp(friend.trust - 3);
      if (d.ride === "boat" && occurs(s, "drydock", 0.8, 0.25)) {
        d.ride = "hitch";
        note(
          s,
          "The skipper sold the boat. A deckhand found you a lift out of port.",
        );
      } else if (occurs(s, "lift", 0.6, 0.2))
        note(
          s,
          "A stranger recognised you at a roadhouse. You’d spent a summer sorting pears together. They still had the hat.",
          4,
        );
      break;
    case "hill":
      if (d.role === "closed" && balance(s, 6000))
        note(
          s,
          "The kitchen paid your $6,000 allowance. The cook put the receipt under your plate.",
        );
      if (
        d.friend &&
        demanding(s) &&
        d.role !== "open" &&
        occurs(s, "run", 0.85, 0.4)
      ) {
        d.friend = false;
        friend.trust = clamp(friend.trust - 25);
        note(
          s,
          friend.name +
            " left before breakfast. “You said I could ring home whenever I wanted.”",
          -8,
        );
      }
      if (d.phone) {
        friend.trust = clamp(friend.trust - 3);
        if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 3);
      }
      break;
    case "land":
      if (d.build === 1 && occurs(s, "wind", 0.6, 0.14)) {
        d.build = 0;
        note(
          s,
          "The shed roof landed in the next paddock. The block was bare again.",
          -6,
        );
      } else if (d.build === 2 && occurs(s, "swap", 0.7, 0.17))
        note(
          s,
          "You swapped a jar of pickles for a weather report. The pickles were better.",
          4,
        );
  }
}
