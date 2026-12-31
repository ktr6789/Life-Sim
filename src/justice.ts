import type { Life, Choice } from "./life";
import { clamp, familyParents, money } from "./relationships/shared";
import { seated } from "./parliament";
import { leaveOffice } from "./politics/state";
import { inOffice } from "./publicLife";

const amount = 4800;
const stages = [
  "pending",
  "returned",
  "order",
  "dismissed",
  "sentence",
  "contact",
  "routine",
  "released",
] as const;
export type Incident = {
  age: number;
  stage: (typeof stages)[number];
  appealed?: boolean;
  releaseAge?: number;
};
export function validIncident(s: Life) {
  const c = s.incident;
  return (
    c === undefined ||
    (!!c &&
      Number.isInteger(c.age) &&
      c.age >= 24 &&
      c.age <= Math.min(59, s.age) &&
      stages.includes(c.stage) &&
      (c.releaseAge === undefined ||
        (Number.isInteger(c.releaseAge) &&
          c.releaseAge > c.age &&
          c.releaseAge <= s.age)))
  );
}
export function caseDue(s: Life) {
  return s.incident?.stage === "pending" && s.age > s.incident.age;
}
export function caseAvailable(s: Life) {
  return s.incident
    ? s.incident.stage === "pending"
    : s.age >= 24 &&
        s.age <= 59 &&
        s.energy >= 20 &&
        !s.memories.includes("hall:helped");
}
function contact(s: Life) {
  return familyParents(s).find((id) => s.people[id].lostAt > s.age) ?? "friend";
}
const back = { "case:back": "Walk away" };
export function casePlan(s: Life, confirm = false): Choice | null {
  const c = s.incident;
  if (!c) {
    if (!caseAvailable(s)) return null;
    return confirm
      ? {
          title: "Take the hall money?",
          text: "Taking $4,800 from the community hall could cost you your job and lead to custody. The hall would lose its accessible stage. This choice goes on your record if convicted.",
          options: { "case:take": "Confirm theft · 20 energy", ...back },
        }
      : {
          title: "A community fundraiser",
          text: "You’re looking after the proceeds of a show for a wheelchair lift at the local hall. The treasurer asks you to bring the money over tomorrow.",
          options: {
            "case:honest": "Hand it over tonight",
            "case:consider": "Consider taking the money",
            ...back,
          },
        };
  }
  const options: Record<string, string> = {};
  switch (c.stage) {
    case "pending":
      if (!caseDue(s)) {
        if (s.cash >= amount)
          options["case:return"] = "Return the full " + money(amount);
        return {
          title: "The missing lift fund",
          text: "The stage is still out of reach for some performers. The hall needs the full $4,800 before its next meeting.",
          options: { ...options, "case:back": "Leave for now" },
        };
      }
      if (s.energy >= 40)
        options["case:order"] =
          "Accept restitution and community work · 40 energy";
      return {
        title: "The hall reports the loss",
        text: "The treasurer reported the missing funds. A duty solicitor explains the theft charge and a community order. Conviction means repaying $4,800, even if that leaves a debt. A hearing could lead to six months in custody and loss of work.",
        options: {
          ...options,
          "case:hearing": "Have the solicitor present my case",
        },
      };
    case "sentence":
      if (!c.appealed) options["case:appeal"] = "Ask for a sentence review";
      return {
        title: "Six months in custody",
        text:
          "The court accepted the treasurer’s records and convicted you. The hall received restitution. " +
          (c.appealed ? "The sentence was upheld. " : "") +
          "Custody ends your job and any elected term. Your property and savings stay with you.",
        options: { ...options, "case:serve": "Begin the sentence" },
      };
    case "contact":
      return {
        title: "Visiting day",
        text: "Your first month inside is nearly over. The officer at the desk has a visiting slot and a stack of envelopes.",
        options: {
          "case:visit": "Arrange a visit with " + s.people[contact(s)].name,
          "case:letter": "Write to " + s.people.friend.name,
        },
      };
    case "routine":
      return {
        title: "The months before release",
        text: "There is a place in the workshop and another on the grounds crew. Your sentence ends this year. Apply for work after release.",
        options: {
          "case:study": "Study in the workshop · +20 skills",
          "case:grounds": "Join the grounds crew · +10 fitness",
        },
      };
    default:
      return null;
  }
}

export function loseJob(s: Life) {
  if (s.workload) s.workload.hours = 40;
  s.pay = 0;
  s.job = "Unemployed";
  s.memories = s.memories.filter((key) => key !== "review:pending");
}

export function resolveCase(s: Life, id: string, confirm: boolean) {
  if (!Object.hasOwn(casePlan(s, confirm)?.options ?? {}, id)) return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (id === "case:back") return true;
  if (id === "case:consider") {
    s.choice = casePlan(s, true);
    return true;
  }
  if (id === "case:honest") {
    s.memories.push("hall:helped");
    s.mood = clamp(s.mood + 5);
    note(
      "You handed over the fundraiser money. The first performer on the new lift was the drummer.",
    );
    return true;
  }
  if (id === "case:take") {
    s.cash += amount;
    s.energy -= 20;
    s.incident = { age: s.age, stage: "pending" };
    note(
      "You took $4,800 from the hall fund. You can still return it in Things to do.",
    );
    return true;
  }
  const c = s.incident!;
  switch (id) {
    case "case:return":
      s.cash -= amount;
      c.stage = "returned";
      note(
        "You returned the missing $4,800. The treasurer asked you not to volunteer again.",
      );
      break;
    case "case:order":
      s.cash -= amount;
      s.energy -= 40;
      c.stage = "order";
      note(
        "You repaid the hall and completed a community order sorting donated furniture.",
      );
      break;
    case "case:hearing":
      if ((s.seed + c.age) % 7 === 0) {
        c.stage = "dismissed";
        note(
          "The evidence was inconclusive. The charge was dismissed. The hall still had no lift.",
        );
      } else {
        s.cash -= amount;
        c.stage = "sentence";
        note("The court ordered $4,800 returned to the hall.");
      }
      break;
    case "case:appeal":
      c.appealed = true;
      if ((s.seed + c.age) % 3 === 0) {
        c.stage = "order";
        s.energy = Math.max(0, s.energy - 40);
        note(
          "A review replaced custody with community work. You spent weekends sorting donations.",
        );
      }
      break;
    case "case:serve":
      if (seated(s) && s.parliament) s.parliament.resigned = true;
      if (inOffice(s) && s.civic) s.civic.resigned = true;
      leaveOffice(s);
      loseJob(s);
      c.stage = "contact";
      note("You entered custody. Your employer filled your role.");
      break;
    case "case:visit":
    case "case:letter": {
      const visitor = s.people[id === "case:visit" ? contact(s) : "friend"];
      visitor.trust = clamp(visitor.trust + 10);
      note(
        id === "case:visit"
          ? visitor.name +
              " visited. You spent half the time talking about ordinary things."
          : "You wrote to " +
              visitor.name +
              " and got a letter back with a photo from home.",
      );
      c.stage = "routine";
      break;
    }
    case "case:study":
    case "case:grounds":
      if (id === "case:study") s.skill = clamp(s.skill + 20);
      else s.fitness = clamp(s.fitness + 10);
      c.stage = "released";
      c.releaseAge = s.age;
      note(
        "You finished your sentence and walked out with a bus pass. Look for a new role in Work.",
      );
      break;
  }
  if (["sentence", "contact", "routine"].includes(c.stage))
    s.choice = casePlan(s);
  return true;
}
export function caseStory(s: Life) {
  switch (s.incident?.stage) {
    case "returned":
      return "You returned the money you took from a community hall.";
    case "order":
      return "You completed a community order and repaid the hall.";
    case "released":
      return (
        "You served six months in custody." +
        (s.memories.includes("hall:rehired")
          ? " You found work again after release."
          : "")
      );
    default:
      return null;
  }
}

export function rebuilding(s: Life): Choice | null {
  const c = s.incident;
  if (!c || !["released", "order"].includes(c.stage) || s.age >= s.end)
    return null;
  const has = (key: string) => s.memories.includes("repair:" + key);
  const repaired = has("meet") || has("elsewhere");
  const options: Record<string, string> = {};
  const years = s.age - (c.releaseAge ?? c.age + 1);
  const lines = [
    "The neighbourhood workshop offers paid placements and trains mentors. Each step takes 20 energy.",
  ];
  if (!has("placement"))
    options["repair:placement"] =
      "Repair donated furniture · earn $900 and a reference";
  if (!repaired) {
    if (has("waiting"))
      lines.push("The facilitator will contact you next birthday.");
    else {
      if (has("invited")) {
        lines.push("The hall committee agreed to meet with a facilitator.");
        options["repair:meet"] = "Attend the meeting";
      } else if (has("declined"))
        lines.push("The hall asked for no further contact.");
      else
        options["repair:ask"] =
          "Ask a facilitator about meeting the hall committee";
      options["repair:elsewhere"] = "Improve access at another venue";
    }
  }
  if (!has("review")) {
    lines.push(
      "The workshop can review your mentor application two years after court or release. A placement or access work is enough. Meeting the committee is optional.",
    );
    if (years >= 2 && (repaired || has("placement")))
      options["repair:review"] = "Apply for mentor training";
  } else if (!has("mentor"))
    options["repair:mentor"] = "Mentor a new starter · earn $1,200";
  if (!Object.keys(options).length && has("mentor")) return null;
  if (s.energy < 20) {
    lines.push("Come back with 20 energy.");
    return {
      title: "Rebuilding after court",
      text: lines.join(" "),
      options: { "repair:back": "Back to life" },
    };
  }
  return {
    title: "Rebuilding after court",
    text: lines.join(" "),
    options: { ...options, "repair:back": "Back to life" },
  };
}
export function rebuild(s: Life, id: string) {
  if (!Object.hasOwn(rebuilding(s)?.options ?? {}, id)) return false;
  if (id === "repair:back") return true;
  let text = "";
  switch (id) {
    case "repair:placement":
      s.cash += 900;
      text =
        "You earned $900 making library chairs steady again. The workshop supervisor offered to be a reference for your return to work.";
      break;
    case "repair:ask":
      text =
        "A facilitator agreed to ask the committee privately whether they wanted to meet. You left your phone number with the facilitator.";
      id = "repair:waiting";
      break;
    case "repair:meet":
      text =
        "You met the hall committee and listened to a drummer describe missing a season of shows. You helped test the new lift before the next rehearsal.";
      s.mood = clamp(s.mood + 5);
      break;
    case "repair:elsewhere":
      text =
        "You joined an access project at another venue. The team widened the backstage doorway and moved a row of seats.";
      s.mood = clamp(s.mood + 5);
      break;
    case "repair:review":
      text =
        "The workshop accepted your application. You spent an afternoon learning how to teach a skill without taking over.";
      break;
    case "repair:mentor":
      s.cash += 1200;
      text =
        "You mentored a new starter and earned $1,200. On Friday they brought in the first chair they had fixed alone.";
      break;
    default:
      return false;
  }
  s.energy -= 20;
  s.memories.push(id);
  s.log.push({ age: s.age, text });
  return true;
}
export function mediationReply(s: Life) {
  const i = s.memories.indexOf("repair:waiting");
  if (i < 0 || !s.incident) return;
  const invite = (s.seed + s.incident.age) % 2 === 0;
  s.memories[i] = invite ? "repair:invited" : "repair:declined";
  s.log.push({
    age: s.age,
    text: invite
      ? "The facilitator called. The hall committee would like to meet. You can respond in Things to do."
      : "The committee declined a meeting. The facilitator suggested an access project at another venue instead.",
  });
}
export function recoveryStory(s: Life) {
  const stories: Record<string, string> = {
    "repair:placement": "You earned a reference at a furniture workshop.",
    "repair:meet": "You met the hall committee and helped test the new lift.",
    "repair:elsewhere": "You improved access at another venue.",
    "repair:mentor": "You mentored a new starter at the workshop.",
  };
  return s.memories.flatMap((k) =>
    Object.hasOwn(stories, k) ? [stories[k]] : [],
  );
}
