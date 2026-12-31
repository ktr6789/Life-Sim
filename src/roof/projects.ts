import type { Life } from "../life";
import { changeHome } from "../neighbours";
import { changeProperty, propertyPlan } from "../property";
import { clamp, currentHousing, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { type Aim, locals, record, reset, note, squat, tenant } from "./state";

type Project = {
  title: string;
  cost: number;
  chance: number;
  steps: [string, string, string];
  end: string;
  miss: string;
  benefit: string;
};
export const projects: Record<Aim, Project> = {
  strike: {
    title: "Rent strike",
    cost: 120,
    chance: 52,
    steps: [
      "Start a tenants’ fund",
      "Get every floor to sign",
      "Put the rent in escrow",
    ],
    end: "The agent signed beside the words ‘without precedent’. You made thirty copies.",
    miss: "The upstairs tenants took a private deal. Your contribution went on legal advice.",
    benefit: "Rent stays budgeted until you win $50 off each month.",
  },
  fence: {
    title: "Fence feud",
    cost: 450,
    chance: 55,
    steps: [
      "Have the boundary surveyed",
      "Send a solicitor’s letter",
      "Take next door to court",
    ],
    end: "The court awarded you eleven centimetres and $900 costs. Too narrow for the mower.",
    miss: "The surveyor measured from the wrong drain. Next door sent you a photograph of the right one.",
    benefit: "Win $900 in costs. Lose in court and pay $1,800.",
  },
  works: {
    title: "The load-bearing wall",
    cost: 1800,
    chance: 42,
    steps: [
      "Commission a sunken lounge",
      "Get the floor opened up",
      "Risk the final inspection",
    ],
    end: "The engineer signed off. You ate dinner in the pit, wearing hard hats for old times’ sake.",
    miss: "The builder has vanished. The only working tap is on the balcony.",
    benefit:
      "Gain 3 mood a year. Fail inspection and pay $18,000 for shoring or lose the flat in a forced sale if you can’t cover it.",
  },
  squat: {
    title: "Occupy the old printworks",
    cost: 80,
    chance: 61,
    steps: [
      "Join the housing collective",
      "Pool money for utilities",
      "Give up your room and move in",
    ],
    end: "You moved into the old printworks. Somebody had already labelled a shelf in the fridge for you.",
    miss: "The collective split over who counted as a resident. Both halves kept the minutes.",
    benefit:
      "Share bills at the temporary room rate. Each year there’s a 24% chance of clearance.",
  },
  chair: {
    title: "Take over the residents’ committee",
    cost: 60,
    chance: 48,
    steps: ["Get on the agenda", "Count the proxy votes", "Stand for chair"],
    end: "You took the chair by one vote. The outgoing secretary took the actual chair.",
    miss: "You lost the room at ‘point of order’. The room went to the pub.",
    benefit: "Gain standing every year and better odds on other campaigns.",
  },
  slum: {
    title: "Become the local slum landlord",
    cost: 200,
    chance: 56,
    steps: [
      "Find the cheapest contractor",
      "Cut the maintenance round",
      "Put your name on the block",
    ],
    end: "You won a business award. A tenant sent a photograph of a mushroom growing out of a power point.",
    miss: "A tenant brought a bucket of ceiling to the meeting. You had to pay for the room.",
    benefit:
      "Skim $900 when a self-managed lease has time left at year end. Lose a year of the lease and risk a $4,500 fine (27%).",
  },
  museum: {
    title: "Make a museum of failed inventions",
    cost: 550,
    chance: 60,
    steps: [
      "Buy a left-handed kettle",
      "Fit display cases in the hall",
      "Open to paying visitors",
    ],
    end: "Your first visitor recognised the self-folding deckchair. You let him in free on account of the limp.",
    miss: "The insurer asked whether the exhibits worked. You couldn’t give a straight answer.",
    benefit: "Door takings cover $80 of bills each month.",
  },
  evict: {
    title: "Get yourself evicted",
    cost: 0,
    chance: 45,
    steps: [
      "Collect written warnings",
      "Demand a hearing",
      "Hand the agent the keys in public",
    ],
    end: "You got the order framed. It was the only thing that fitted in the temporary room.",
    miss: "The agent would rather have the rent. Another year of each other.",
    benefit: "Lose the lease and move into a temporary room.",
  },
};
export const letting = (s: Life) =>
  s.rentals?.units.find((u) => !u.managed && u.term > 0);
export function fits(s: Life, a: Aim) {
  const r = s.roof!;
  if (r.won.includes(a) || (r.aim && r.aim !== a)) return false;
  switch (a) {
    case "strike":
      return tenant(s);
    case "works":
      return s.mortgage !== undefined;
    case "slum":
      return !!letting(s);
    case "squat":
      return (
        s.age >= 24 &&
        !s.used.includes("move") &&
        ["studio", "temporary", "stay"].includes(currentHousing(s)) &&
        s.home !== squat
      );
    case "evict":
      return currentHousing(s) === "studio";
    case "museum":
      return s.mortgage !== undefined || s.home === squat;
    default:
      return currentHousing(s) !== "temporary" || s.home === squat;
  }
}
export function odds(s: Life, a: Aim) {
  const r = s.roof!;
  const support =
    a === "evict"
      ? r.heat / 2
      : (r.good - 45) / 3 + (r.mate && r.mate.bond >= 60 ? 8 : 0);
  return Math.max(
    15,
    Math.min(
      95,
      Math.round(
        projects[a].chance +
          support +
          (a === "strike" ? locals(s).leverage : 0) +
          (r.won.includes("chair") ? 10 : 0) +
          (a === "works" && r.way === "build" ? 20 : 0) -
          r.step * 5,
      ),
    ),
  );
}
export function displace(s: Life, home = "Temporary room") {
  s.home = home;
  if (!s.used.includes("move")) s.used.push("move");
  changeHome(s);
  reset(s);
  if (home !== squat) record(s, "out");
}
export const effort = (s: Life, a: Aim) =>
  a === "squat" && s.roof!.step === 2 ? 20 : 10;
export function attempt(s: Life, a: Aim) {
  const r = s.roof!,
    p = projects[a],
    last = r.step === 2;
  const energy = effort(s, a);
  if (
    !fits(s, a) ||
    s.used.includes("roof:try") ||
    s.cash < p.cost ||
    s.energy < energy
  )
    return false;
  s.cash -= p.cost;
  s.energy -= energy;
  s.used.push("roof:try");
  const win = yearRoll(s, "roof:try:" + a) * 100 < odds(s, a);
  const stage = p.steps[r.step];
  if (win && !last) {
    r.aim = a;
    r.step++;
    note(
      s,
      "You ticked off ‘" +
        stage +
        "’. Next year you can " +
        p.steps[r.step].toLowerCase() +
        ".",
      2,
    );
    return true;
  }
  if (!win) {
    note(s, p.miss.replace("The agent", locals(s).agent), -3);
    r.good = clamp(r.good - 4);
    if (a === "strike" || a === "evict") r.heat = clamp(r.heat + 12);
    if (!last) return true;
    if (a === "works") {
      record(s, "collapse");
      if (s.cash < 18000) {
        changeProperty(s, "unit:sell", 0, propertyPlan(s, 0));
        record(s, "lost");
        note(
          s,
          "The shoring bill forced you to sell. The bank got its money first.",
          -12,
        );
      }
      s.cash -= 18000;
      note(s, "Emergency shoring cost you " + money(18000) + ".");
    } else if (a === "fence") {
      s.cash -= 1800;
      note(s, "The court ordered you to pay $1,800. The fence stayed.");
    }
  } else {
    if (a === "squat") displace(s, squat);
    else if (a === "evict") displace(s);
    else r.won.push(a);
    if (a === "fence") s.cash += 900;
    record(s, a);
    note(s, p.end.replace("The agent", locals(s).agent), 5);
  }
  delete r.aim;
  r.step = 0;
  return true;
}
