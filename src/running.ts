import type { Choice, Life } from "./life";
import { clamp } from "./relationships/shared";
import { vary } from "./wording";

export function raceMemory(s: Life) {
  const time = s.memories.find((key) => key.startsWith("race:time:"));
  if (time)
    return `You finished the community 5K in ${time.split(":")[2]} minutes.`;
  if (s.memories.includes("race:pair"))
    return `You finished the community 5K alongside ${s.people.friend.name}.`;
  if (s.memories.includes("race:help"))
    return "You volunteered at the community 5K finish line.";
  return null;
}

export function trainingYears(s: Life) {
  if (s.memories.includes("athletics") || s.memories.includes("run:trained"))
    return 2;
  return s.memories.includes("run:first") ? 1 : 0;
}

export function canRace(s: Life) {
  return (
    s.age >= 18 &&
    !s.used.includes("run") &&
    !raceMemory(s) &&
    trainingYears(s) === 2
  );
}

export function raceDay(s: Life): Choice {
  const options: Record<string, string> = { "race:time": "Run for a time" };
  if (s.people.friend.trust >= 45)
    options["race:pair"] = "Run together with " + s.people.friend.name;
  options["race:help"] = "Volunteer at the finish line";
  options["race:cancel"] = "Decide later";
  const invite = s.memories.includes("athletics")
    ? "Your old relay team is back together for a community run."
    : "Your running group is organising a community run.";
  return {
    title: "Five kilometres by the bay",
    text:
      invite +
      " It’s this year’s run, and it takes 20 energy whether you race or help out.",
    options,
  };
}

export function finishRace(s: Life, id: string) {
  if (id === "race:cancel") return true;
  if (!canRace(s) || s.energy < 20 || !Object.hasOwn(raceDay(s).options, id))
    return false;
  s.used.push("run");
  s.energy -= 20;
  if (id !== "race:time") s.memories.push(id);
  const friend = s.people.friend;
  let text: string;
  if (id === "race:help") {
    s.mood = clamp(s.mood + 8);
    text =
      "You stayed at the finish line until the last walker came in. They took a bow and you nearly dropped the stopwatch applauding.";
  } else {
    if (id === "race:pair") {
      friend.closeness = clamp(friend.closeness + 8);
      text = `You and ${friend.name} swapped the lead at every kilometre marker and crossed the line together.`;
    } else {
      const minutes = 46 - Math.floor(s.fitness / 5) + ((s.seed + s.age) % 3);
      s.memories.push("race:time:" + minutes);
      text = `You finished the community 5K in ${minutes} minutes. You pinned your race number to the fridge.`;
    }
    s.fitness = clamp(s.fitness + (id === "race:pair" ? 5 : 10));
  }
  s.log.push({ age: s.age, text });
  return true;
}

export function goRunning(s: Life) {
  s.fitness = clamp(s.fitness + 10);
  let text: string;
  if (raceMemory(s) && !s.memories.includes("run:returned")) {
    s.memories.push("run:returned");
    text =
      "You ran the bay loop again. Without the crowd, the only sign of the finish line was a faint chalk mark.";
  } else if (!s.memories.includes("run:first") && !raceMemory(s)) {
    s.memories.push("run:first");
    text = "You joined a running group in the park.";
  } else {
    if (!s.memories.includes("run:trained")) s.memories.push("run:trained");
    const routes = [
      "You took the long loop around the park and still had enough breath to chat on the way back.",
      "You reached the oval just as the sprinklers came on. Everyone voted for another lap.",
      "You stopped at the footbridge to watch a family of ducklings make the crossing.",
      "You ran in the rain because you’d already put your shoes on.",
      "A dog joined you for two kilometres, then went home without a word.",
    ];
    text = vary(s, routes);
  }
  s.log.push({ age: s.age, text });
}
