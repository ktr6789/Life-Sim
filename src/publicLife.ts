import type { Choice, Life } from "./life";
import { hearingsWon } from "./clinic";
import { city, clamp } from "./relationships/shared";
import {
  nationalWait,
  nationalOption,
  nationalStatus,
  nationalPlan,
  nationalAction,
  nationalStory,
  pendingVote,
} from "./parliament";
export type Policy = "pitch" | "library";
export type Civic = {
  age: number;
  place: string;
  share: number;
  pledge: Policy;
  project?: Policy;
  resigned?: boolean;
};
const projects = {
  pitch: "floodlights for the local pitch",
  library: "evening classes at the library",
};
export function validCivic(s: Life) {
  const c = s.civic;
  return (
    c === undefined ||
    (!!c &&
      Number.isInteger(c.age) &&
      c.age >= 18 &&
      c.age <= s.age &&
      ["Newcastle", "Sydney", "Wellington"].includes(c.place) &&
      Number.isInteger(c.share) &&
      c.share >= 0 &&
      c.share <= 100 &&
      Object.hasOwn(projects, c.pledge) &&
      (c.project === undefined || Object.hasOwn(projects, c.project)) &&
      (c.resigned === undefined || typeof c.resigned === "boolean"))
  );
}
export function inOffice(s: Life) {
  const c = s.civic;
  return (
    !!c &&
    c.share > 50 &&
    !c.resigned &&
    s.age < c.age + 4 &&
    c.place === city(s)
  );
}
export function pendingBudget(s: Life) {
  return inOffice(s) && !s.civic?.project;
}
export function profile(s: Life) {
  const known =
    (s.books?.catalogue.length ?? 0) +
    Math.floor((s.pen?.name ?? 0) / 20) +
    (s.studio
      ? Math.min(
          5,
          s.studio.licenses +
            s.studio.streams +
            Math.floor(s.studio.followers / 500),
        )
      : 0) +
    Math.floor((s.channel?.followers ?? 0) / 300) +
    (s.basketball?.titles ?? 0) +
    Math.min(3, hearingsWon(s)) +
    (s.football?.seasons ?? 0) +
    Math.floor((s.muse?.name ?? 0) / 25) +
    (s.music?.catalogue.length ? 1 + Math.floor(s.music.fans / 500) : 0) +
    (s.football?.nationalSeasons ?? 0) * 2 +
    Math.floor((s.pitch?.name ?? 0) / 25) +
    Math.floor((s.tv?.name ?? 0) / 20) +
    s.memories.filter((m) => m.startsWith("aim:") && m.endsWith(":public"))
      .length *
      3 +
    (s.memories.includes("friend:release") ? 2 : 0) +
    (s.memories.includes("news:volunteer") ? 1 : 0) +
    (s.memories.includes("race:help") ? 2 : 0);
  return Math.min(
    10,
    known +
      (s.memories.includes("civic:kits")
        ? 4
        : s.memories.includes("civic:ad")
          ? 1
          : 0) +
      (s.memories.includes("civic:kept") ? 3 : 0),
  );
}
export function civicStories(s: Life) {
  const lines: string[] = [];
  if (s.memories.includes("civic:kits"))
    lines.push("You turned a sponsorship into kits for junior teams.");
  if (s.memories.includes("civic:ad"))
    lines.push("You appeared in an advert for Harbour Thread.");
  if (s.memories.includes("civic:lost"))
    lines.push(
      "You lost a council election and carried on with life outside the chamber.",
    );
  if (s.memories.includes("civic:won"))
    lines.push("You won a council election as an independent.");
  for (const project of ["pitch", "library"] as const)
    if (s.memories.includes("civic:built:" + project))
      lines.push("You secured " + projects[project] + ".");
  return [...lines, ...nationalStory(s)];
}
const back = { "civic:back": "Back to life" };
function priority(s: Life): Policy {
  return city(s) === "Sydney" ? "library" : "pitch";
}
export function civicPlan(s: Life, stage?: Choice["campaign"]): Choice {
  const options: Record<string, string> = {};
  if (stage === "national" || pendingVote(s)) return nationalPlan(s);
  if (stage === "run" || pendingBudget(s)) {
    const running = stage === "run";
    return {
      title: running ? "Stand as an independent" : "One grant, two projects",
      text: running
        ? "Local groups are calling for " +
          projects[priority(s)] +
          ". Choose your pledge."
        : "You promised " +
          projects[s.civic!.pledge] +
          ". The council can fund one project. Keeping your pledge builds recognition. Benefits start next year.",
      campaign: running ? "run" : undefined,
      options: {
        "civic:pitch": running
          ? "Pledge pitch lights"
          : "Fund floodlights · +5 fitness yearly",
        "civic:library": running
          ? "Pledge library classes"
          : "Fund classes · +5 skills yearly",
        ...back,
      },
    };
  }
  if (stage === "pitch" || stage === "library") {
    if (s.energy >= 40) options["civic:doors"] = "Knock on doors · 40 energy";
    if (s.energy >= 20 && s.cash >= 500)
      options["civic:forum"] = "Hire a hall · $500 · 20 energy";
    return {
      title: "Campaign for council",
      campaign: stage,
      text:
        "Your pledge is " +
        projects[stage] +
        ". A public forum reaches more voters. Local recognition helps, but a majority is never guaranteed.",
      options: { ...options, ...back },
    };
  }
  const recognition = profile(s);
  const c = s.civic;
  const wait = c ? c.age + 4 - s.age : 0;
  const citizen =
    city(s) !== "Wellington" || s.memories.includes("city:citizen");
  if (
    citizen &&
    !s.politics?.role &&
    !nationalWait(s) &&
    wait <= 0 &&
    (s.energy >= 40 || (s.energy >= 20 && s.cash >= 500))
  )
    options["civic:run"] = "Run for council";
  if (nationalOption(s)) options["civic:national"] = "Run for parliament";
  const deal =
    recognition > 0 &&
    !s.memories.includes("civic:ad") &&
    !s.memories.includes("civic:kits");
  if (deal && s.energy >= 20) {
    options["civic:ad"] = "Film a local advert · earn $900 · 20 energy";
    options["civic:kits"] = "Give kits to junior teams · 20 energy";
  }
  return {
    title: "Public life in " + city(s),
    text:
      "Local recognition " +
      recognition +
      "/10. " +
      nationalStatus(s) +
      (!citizen
        ? "Take dual citizenship in Compare cities to run for council. "
        : nationalWait(s)
          ? ""
          : wait > 0
            ? "Next campaign at " + (c!.age + 4) + ". "
            : "An independent campaign takes 40 energy or $500 and 20 energy. ") +
      (inOffice(s) && c?.project
        ? "Your council funded " + projects[c.project] + ". "
        : "") +
      (deal
        ? "Harbour Thread has one sponsorship offer. Take the fee or help juniors and build recognition. "
        : recognition === 0
          ? "Build recognition through football, a public ambition, releasing a book, single, film or game, or volunteering at the 5K. "
          : ""),
    options: { ...options, ...back },
  };
}
function remember(s: Life, key: string) {
  if (!s.memories.includes(key)) s.memories.push(key);
}
export function civicAction(s: Life, id: string, stage?: Choice["campaign"]) {
  if (s.age < 18 || !Object.hasOwn(civicPlan(s, stage).options, id))
    return false;
  if (id === "civic:back") return true;
  const action = id.slice(6);
  const log = (text: string) => s.log.push({ age: s.age, text });
  if (action === "national" || stage === "national" || pendingVote(s))
    return nationalAction(s, id, profile(s));
  if (action === "run") s.choice = civicPlan(s, "run");
  else if (action === "ad" || action === "kits") {
    s.energy -= 20;
    remember(s, id);
    if (action === "ad") {
      s.cash += 900;
      log("Harbour Thread paid you $900 for a local advert.");
    } else {
      s.people.friend.trust = clamp(s.people.friend.trust + 5);
      log(
        s.people.friend.name +
          " helped you deliver sponsored kits to three junior teams.",
      );
    }
  } else if (action === "pitch" || action === "library") {
    if (stage === "run") s.choice = civicPlan(s, action);
    else if (s.civic && pendingBudget(s)) {
      s.civic.project = action;
      if (action === s.civic.pledge) remember(s, "civic:kept");
      log("You voted to fund " + projects[action] + ".");
    } else return false;
  } else if (stage === "pitch" || stage === "library") {
    if (nationalWait(s) || (s.civic && s.age < s.civic.age + 4)) return false;
    const forum = action === "forum";
    s.energy -= forum ? 20 : 40;
    if (forum) s.cash -= 500;
    const base = 33 + ((s.seed * 7 + s.age * 13) % 24);
    const share =
      base + profile(s) + (forum ? 7 : 3) + (stage === priority(s) ? 4 : 0);
    s.civic = { age: s.age, place: city(s), share, pledge: stage };
    const won = share > 50;
    remember(s, won ? "civic:won" : "civic:lost");
    const text =
      "You received " +
      share +
      "% of the vote. " +
      (won
        ? "You won a four-year term. Open Public life to allocate the grant."
        : "You fell short of a majority. You can stand again in four years.");
    log(text);
    s.choice = { title: "Election night", text, options: back };
  } else return false;
  return true;
}
export function councilYear(s: Life) {
  const c = s.civic;
  if (!c || c.resigned || c.place !== city(s) || c.share <= 50) return;
  const elapsed = s.age - c.age;
  if (elapsed > 4) return;
  if (c.project) {
    if (c.project === "pitch") s.fitness = clamp(s.fitness + 5);
    else s.skill = clamp(s.skill + 5);
    const key = "civic:built:" + c.project;
    if (!s.memories.includes(key)) {
      remember(s, key);
      s.log.push({
        age: s.age,
        text:
          c.project === "pitch"
            ? "The floodlights came on. You joined a game after sunset."
            : "Your evening class at the library filled every seat.",
      });
    }
  }
  if (elapsed === 4)
    s.log.push({
      age: s.age,
      text: "Your council term ended. You can stand again in Public life.",
    });
}
