import type { Choice, Life } from "./life";
import { clamp, familyParents, parentLabel } from "./relationships/shared";
import { siblingInfo } from "./relationships/siblings";

const books = [
  "You patted the shiny red bus on every page of a board book.",
  "You pointed to the red bus and made a very convincing engine noise.",
  "You decided the driver needed a lunch break and tucked toast inside the book.",
  "You drew a new stop for the red bus outside the penguin enclosure.",
  "You made a paper timetable. Every bus went straight to the beach.",
];
const balls = [
  "You reached for a soft striped ball. It rolled back and tickled your nose.",
  "You rolled the striped ball under the sofa and waited for its return.",
  "You kicked the striped ball through a goal made of shoes.",
  "You lined up the washing baskets and invented indoor bowling.",
  "You timed a lap of the garden by counting bounces of the striped ball.",
];

export function playOptions(s: Life): Record<string, string> {
  if (s.age >= 5 || s.energy < 20 || s.used.includes("play")) return {};
  const options: Record<string, string> = {
    "play:book": "Read the red bus book · Skills",
    "play:ball": "Play with the striped ball · Fitness",
  };
  if (s.age >= 3) options["play:group"] = "Join a playgroup · Making friends";
  return options;
}

export function playTogether(s: Life, id: string) {
  s.used.push("play");
  s.energy -= 20;
  s.memories.push(id + ":" + s.age);
  let text: string;
  if (id === "play:group") {
    text =
      s.age === 3
        ? "At playgroup you saved a chair for a child hiding behind the coats."
        : "At playgroup you taught the new kids to make a train out of chairs.";
    s.mood = clamp(s.mood + 5);
  } else {
    const book = id === "play:book";
    if (book) s.skill = clamp(s.skill + 2);
    else s.fitness = clamp(s.fitness + 2);
    const parents = familyParents(s);
    const players: string[] = parents.map((id) => parentLabel(s, id));
    for (const parent of parents)
      s.people[parent].closeness = clamp(s.people[parent].closeness + 3);
    if (s.sibling && siblingInfo(s)) {
      players.push(s.sibling.name);
      s.sibling.bond = clamp(s.sibling.bond + 3);
    }
    text =
      (book ? books : balls)[s.age] +
      " " +
      players.join(" and ") +
      " joined in.";
  }
  s.log.push({ age: s.age, text });
}

function repetitions(s: Life, game: string) {
  return s.memories.filter((key) => key.startsWith("play:" + game + ":"))
    .length;
}
function familiar(s: Life, choice: "map" | "race") {
  return repetitions(s, choice === "map" ? "book" : "ball") >= 2;
}
export function shareGame(s: Life, choice: "map" | "race") {
  if (!familiar(s, choice)) return;
  const f = s.people.friend;
  f.trust = clamp(f.trust + 5);
  s.log.push({
    age: s.age,
    text:
      choice === "map"
        ? f.name +
          " drew a red bus on your route and asked where you wanted to sit."
        : "You taught " +
          f.name +
          " how to count a lap in bounces. You both lost count laughing.",
  });
}

const milestones: Record<number, string> = {
  1: "You took your first steps towards the cat. The cat moved.",
  2: "You learnt to say “again” and used it six times on the same bedtime story.",
  3: "You insisted on wearing gumboots to the beach. They came home full of sand.",
  4: "You practised writing your name on the kitchen wall.",
  6: "You lost a front tooth in the pool. Your note to the tooth fairy included a diagram.",
  7: "Your class took the ferry to the zoo. You spent the whole trip looking for sharks.",
  8: "You borrowed the same library book so often the librarian let you stamp it yourself.",
  10: "You slept in a tent at school camp. By sunrise, you knew six new ways to scare yourself.",
  11: "On your last day of primary school, everyone signed your shirt. Even the principal.",
  13: "You figured out which bus got you to school just as the bell rang.",
  14: "You gave a speech without looking at your notes. They were still on the kitchen bench.",
};

export function schoolYear(s: Life): { text: string; choice?: Choice } {
  const friend = s.people.friend.name;
  if (s.age === 5) {
    s.job = "Primary school";
    const visits = repetitions(s, "group");
    s.people.friend.closeness = clamp(s.people.friend.closeness + visits * 5);
    return {
      text:
        `On your first day of school, you met ${friend} under the big fig tree.` +
        (visits ? " You remembered playgroup and made room beside you." : ""),
      choice: {
        title: "The lunch bell",
        text: `${friend} has a stick of chalk. You have the whole playground and twenty minutes before class.`,
        options: {
          map: familiar(s, "map")
            ? "Draw a treasure map with the red bus from home"
            : "Draw a treasure map together",
          race: familiar(s, "race")
            ? "Mark out a race track for the ball from home"
            : "Mark out a race track",
        },
      },
    };
  }
  if (s.age === 9) {
    const idea = s.memories.includes("map") ? "treasure map" : "race track";
    return {
      text: "Your teacher asked for ideas for the school fête.",
      choice: {
        title: "A bigger playground",
        text: `${friend} wants to bring back your chalk ${idea} for the whole school. Who will run it?`,
        options: {
          team: `Share the job with ${friend}`,
          lead: "Take the lead and recruit helpers",
        },
      },
    };
  }
  if (s.age === 12) {
    s.job = "High school";
    return {
      text: `You started high school. ${friend} was in a different class for the first time.`,
      choice: {
        title: "Tuesday afternoons",
        text: "Two clubs meet on the same afternoon. Both put on an event at the Year 12 fair.",
        options: {
          coding: "Make games in coding club",
          athletics: "Train with the relay team",
        },
      },
    };
  }
  if (s.age === 13 && s.people.friend.trust >= 45) {
    const shared = s.memories.find((key) => key.startsWith("playground:"));
    if (shared) {
      const trail = shared === "playground:trail";
      const race = shared === "playground:sprint";
      const idea = trail
        ? "I found another bottle cap for a medal. Your turn to hide the clues?"
        : race
          ? "I found a track behind the library. Fancy a rematch?"
          : "I brought a mandarin each. Longest unbroken peel wins.";
      return {
        text: milestones[13],
        choice: {
          title: "The lunch break",
          text: `${friend} catches you outside your classroom. "We hardly see each other now. Got lunch plans? ${idea}"`,
          options: {
            [trail ? "hideClues" : race ? "raceAgain" : "peelContest"]: trail
              ? "Set a treasure hunt"
              : race
                ? "Race to the library steps"
                : "Take the mandarin challenge",
            passLunch: "Keep your own plans",
          },
        },
      };
    }
  }
  if (s.age === 15) {
    return {
      text: "Your family agreed you could spend Saturday mornings away from home.",
      choice: {
        title: "Your first offer",
        text: "The corner bakery needs help for two years. Your old primary school needs a volunteer to coach younger kids.",
        options: {
          shifts: "Work at the bakery · save $1,200 a year",
          tutor: "Coach the kids · build your skills",
        },
      },
    };
  }
  if (s.age === 16 || s.age === 17) {
    const working = s.memories.includes("shifts");
    if (working) s.cash += 1200;
    if (s.age === 16)
      return {
        text: working
          ? "You saved your first $1,200 packing bread before breakfast."
          : "One of the kids you coached asked if you’d be back next term.",
      };
    const coding = s.memories.includes("coding");
    return {
      text: working
        ? "Your last shift brought your bakery savings to $2,400."
        : "Your pupils made you a thank-you card. They spelt your name three different ways.",
      choice: {
        title: "The Year 12 fair",
        text: `${friend} needs a hand with the food stall. Your ${coding ? "coding club" : "relay team"} wants you to run its final event the same day.`,
        options: coding
          ? {
              fairGame: "Show your game",
              fairFood: `Help ${friend} serve lunch`,
            }
          : {
              fairRun: "Organise the relay",
              fairFood: `Help ${friend} serve lunch`,
            },
      },
    };
  }
  return { text: milestones[s.age] };
}
