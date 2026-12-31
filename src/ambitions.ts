import type { Choice, Life } from "./life";
import { assignmentStories } from "./assignments";
import { raceMemory } from "./running";
import { retirementStory } from "./retirementWork";
import { clamp } from "./relationships/shared";

const ambitions = [
  {
    id: "aim:games",
    title: "Put on a games festival",
    next(s: Life) {
      if (!s.memories.includes("friend:release"))
        return "Work on your game until you release it.";
      if (
        !s.memories.includes("dinner:first") &&
        !s.connections?.others.some((r) => r.memories.includes("dinner:first"))
      )
        return "Plan a group dinner from age 19 to find your first players.";
    },
    scene:
      "Your friends have tested every level. Someone has offered you a room at the local library for a day.",
    friends: [
      "Host a living room tournament",
      "Your games festival filled the sofa. The youngest player beat you using a shortcut you had forgotten.",
    ],
    public: [
      "Turn the library into an arcade",
      "You ran a free arcade at the library. The queue wound through the cookbooks and out the door.",
    ],
    follow:
      "The librarian sent you a picture of a new shelf labelled Games by Local Makers.",
  },
  {
    id: "aim:club",
    title: "Start a running club",
    next(s: Life) {
      if (!raceMemory(s))
        return "Train and take part in the community 5K. Volunteering counts too.";
    },
    scene:
      "Two people from the 5K ask if you'll meet them next Saturday. One wants to walk. The other is training for a half marathon.",
    friends: [
      "Meet friends for a weekly loop",
      "Your running club met at the same bench each Saturday. Everyone picked a pace and finished together over breakfast.",
    ],
    public: [
      "Mark out a route for all paces",
      "You opened a running club with short and long routes. On the way back, the fastest runners carried the water.",
    ],
    follow:
      "Someone added a third route to your map. It had a bench every hundred metres.",
  },
  {
    id: "aim:workshop",
    title: "Teach a neighbourhood workshop",
    next(s: Life) {
      if (!assignmentStories(s).length && !retirementStory(s))
        return "Lead a work assignment after promotion or return to work after retirement.";
    },
    scene:
      "A community centre has an empty room on Thursdays. Your old colleagues offer to lend equipment for a practical class.",
    friends: [
      "Coach a few friends",
      "You ran a workshop around the kitchen table. Your friends kept asking the questions you were once afraid to ask.",
    ],
    public: [
      "Open the class to neighbours",
      "You taught a neighbourhood workshop. The noticeboard filled with offers to teach the next class.",
    ],
    follow:
      "A former student invited you to their first class. You sat in the front row.",
  },
];

function available(s: Life) {
  return ambitions.filter(
    (a) =>
      !s.memories.includes(a.id + ":friends") &&
      !s.memories.includes(a.id + ":public"),
  );
}
export function activeAmbition(s: Life) {
  return available(s).find((a) => s.memories.includes(a.id));
}
export function ambitionOptions(s: Life) {
  const options: Record<string, string> = {};
  if (s.age < 18 || s.age >= s.end || s.choice || !available(s).length)
    return options;
  const goal = activeAmbition(s);
  options.ambition = goal ? "Change ambition" : "Choose an ambition";
  if (goal && !goal.next(s) && s.energy >= 20) options.launch = goal.title;
  return options;
}
export function ambitionChoice(s: Life, id: string): Choice | null {
  if (!ambitionOptions(s)[id]) return null;
  const options: Record<string, string> = {};
  const active = activeAmbition(s);
  if (id === "launch" && active) {
    options["aim:friends"] = active.friends[0] + " (20 energy)";
    if (s.energy >= 40)
      options["aim:public"] = active.public[0] + " (40 energy)";
    options["aim:later"] = "Decide later";
    return {
      title: active.title,
      text:
        active.scene +
        " A smaller event builds trust with your friend. Opening it up brings a follow-up next year." +
        (s.energy < 40 ? " A public event needs 40 energy." : ""),
      options,
    };
  }
  for (const goal of available(s)) {
    if (goal !== active)
      options[goal.id] = goal.title + (goal.next(s) ? "" : " · Ready");
  }
  if (active) options["aim:drop"] = "Leave my plans open";
  options["aim:later"] = "Decide later";
  return {
    title: "What would you like to do?",
    text: "Choose one ambition or leave your plans open. Earlier achievements count, even if you change your mind. Planning costs no energy.",
    options,
  };
}

export function finishAmbition(s: Life, id: string) {
  if (id === "aim:later") return true;
  const launch = id === "aim:friends" || id === "aim:public";
  const choice = ambitionChoice(s, launch ? "launch" : "ambition");
  if (!choice || !Object.hasOwn(choice.options, id)) return false;
  const active = activeAmbition(s);
  if (active) s.memories = s.memories.filter((key) => key !== active.id);
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (launch && active) {
    const route = id === "aim:friends" ? "friends" : "public";
    s.energy -= route === "friends" ? 20 : 40;
    s.memories.push(active.id + ":" + route);
    if (route === "friends")
      s.people.friend.trust = clamp(s.people.friend.trust + 10);
    s.mood = clamp(s.mood + 8);
    note(active[route][1]);
  } else if (id === "aim:drop") note("You decided to leave your plans open.");
  else {
    s.memories.push(id);
    const goal = activeAmbition(s)!;
    note(
      `You set yourself a goal to ${goal.title.toLowerCase()}. ${goal.next(s) ?? "You can start in Things to do."}`,
    );
  }
  return true;
}

export function ambitionYear(s: Life) {
  for (const goal of ambitions) {
    if (
      !s.memories.includes(goal.id + ":public") ||
      s.memories.includes(goal.id + ":reply")
    )
      continue;
    s.memories.push(goal.id + ":reply");
    s.log.push({ age: s.age, text: goal.follow });
  }
}

export function ambitionStories(s: Life) {
  const stories: string[] = [];
  for (const goal of ambitions) {
    for (const route of ["friends", "public"] as const)
      if (s.memories.includes(goal.id + ":" + route))
        stories.push(goal[route][1]);
  }
  const active = activeAmbition(s);
  if (active)
    stories.push("You still hoped to " + active.title.toLowerCase() + ".");
  return stories;
}
