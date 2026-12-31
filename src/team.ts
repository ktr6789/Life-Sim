import type { Life, Choice } from "./life";
import { canSchedule } from "./workload";
import { clamp } from "./relationships/shared";
import { first, who, workplace } from "./working/state";

export const teams: Record<string, [string, string, string]> = {
  food: [
    "Inez",
    "Drew",
    "a second pickup shelf that halved the lunchtime queue",
  ],
  tech: ["Vik", "Greta", "a test that caught a checkout bug before launch"],
  trade: ["Beth", "Denis", "a colour chart for keeping the parts van stocked"],
  finance: ["Bea", "Anton", "a travel budget for a touring puppet show"],
  education: ["Omar", "Robin", "an evening class for learners who work shifts"],
  radio: ["Pia", "Luis", "a call-in show that reunited two old neighbours"],
  boats: ["Ren", "Tessa", "a folding seat for a tiny fishing boat"],
  marine: ["Hugo", "Selma", "a map of the bay’s disappearing seagrass"],
  planning: ["Nadia", "Bo", "a walking route linking three isolated parks"],
  law: ["Marta", "Col", "a one-page guide to signing a first lease"],
  nursing: ["Adele", "Fin", "a picture guide to the new ward"],
};
function key(s: Life, stage: string) {
  return "team:" + stage + ":" + s.track;
}
export function mentorReference(s: Life) {
  for (let i = s.memories.length - 1; i >= 0; i--) {
    const memory = s.memories[i];
    if (memory.startsWith("team:mentor:")) {
      const name = teams[memory.slice("team:mentor:".length)]?.[0];
      if (name) return name;
    }
  }
}
export function mentored(s: Life) {
  return s.memories.includes(key(s, "mentor"));
}
export function hasTeam(s: Life) {
  return (
    canSchedule(s) &&
    Object.hasOwn(teams, s.track) &&
    !s.used.includes("team") &&
    s.age < s.end
  );
}
export function teamPlan(s: Life): Choice | null {
  if (!hasTeam(s)) return null;
  const [peer, manager, project] = teams[s.track];
  // Bosses come and go. See working/.
  const now = s.working?.track === s.track ? who(s, "boss") : undefined;
  const boss = now ? first(now.name) : manager;
  const options: Record<string, string> = {};
  let text = "You report to " + boss + " at " + workplace(s) + ". ";
  if (mentored(s)) {
    text +=
      peer +
      " will recommend you for jobs. Your promotion target here is 5 points lower. A new hire is struggling with their first week.";
    options["team:coach"] = "Coach the new hire · +3 skill and +5 mood";
  } else if (s.memories.includes(key(s, "shared"))) {
    text +=
      peer +
      " remembers you giving credit. “I could show you how I got started here.” A mentor lowers your promotion target here by 5 and provides a reference even after you move on.";
    options["team:mentor"] = "Ask " + peer + " for mentoring";
  } else if (s.memories.includes(key(s, "rift"))) {
    text +=
      peer +
      " stopped inviting you to lunch. Your manager still thinks the whole idea was yours. You can correct the record and rebuild trust.";
    options["team:repair"] = "Give " + peer + " credit at the staff meeting";
  } else {
    text +=
      "You and " +
      peer +
      " came up with " +
      project +
      ". " +
      boss +
      " asks whose idea it was. Sharing credit opens a path to mentoring. Claim it and you get a $600 bonus but lose " +
      peer +
      "’s trust.";
    options["team:share"] = "Share credit with " + peer;
    options["team:claim"] = "Take sole credit · $600";
  }
  return {
    title: "Workplace team",
    text: text + " Each action takes 20 energy.",
    options: {
      ...(s.energy >= 20 ? options : {}),
      "team:later": "Back to work",
    },
  };
}
export function finishTeam(s: Life, id: string) {
  if (!teamPlan(s)?.options[id]) return false;
  if (id === "team:later") return true;
  const [peer, boss] = teams[s.track];
  s.energy -= 20;
  s.used.push("team");
  let text: string;
  if (id === "team:claim") {
    s.cash += 600;
    s.memories.push(key(s, "rift"));
    text =
      boss +
      " gave you a $600 bonus. " +
      peer +
      " quietly took their notes home.";
  } else if (id === "team:mentor") {
    s.memories.push(key(s, "mentor"));
    text =
      peer +
      " marked up your first review with a red pen. “Keep my number. I’ll be your reference.”";
  } else if (id === "team:coach") {
    s.skill = clamp(s.skill + 3);
    s.mood = clamp(s.mood + 5);
    text =
      "You passed on " +
      peer +
      "’s tips. By Friday the new hire was showing you a shortcut.";
  } else {
    s.memories.push(key(s, "shared"));
    text =
      id === "team:repair"
        ? "You corrected the record in front of " +
          boss +
          ". " +
          peer +
          " saved you a seat at lunch."
        : "You named " +
          peer +
          " first. They made sure " +
          boss +
          " knew what you did too.";
  }
  s.log.push({ age: s.age, text });
  return true;
}
