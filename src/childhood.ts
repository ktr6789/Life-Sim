import type { Choice, Life } from "./life";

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
    return {
      text: `On your first day of school, you met ${friend} under the big fig tree.`,
      choice: {
        title: "The lunch bell",
        text: `${friend} has a stick of chalk. You have the whole playground and twenty minutes before class.`,
        options: {
          map: "Draw a treasure map together",
          race: "Mark out a race track",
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
