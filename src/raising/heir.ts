import type { Story } from "./events";
import { brood, cheer, gifts, retell, wounds } from "./state";

// Scenes for anyone who carries on as the child of a life you’ve already lived.
export const heirStories: Record<string, Story> = {
  boxes: {
    forced: true,
    self: true,
    when: (s) => !!s.raising?.past,
    scene: (s) => {
      const p = s.raising!.past!;
      const near = p.warm >= 50;
      return {
        title: "The second drawer down",
        text: near
          ? `You’re clearing ${p.parent}’s place. In the second drawer, under the takeaway menus, is every drawing you ever did. They’re dated on the back. ${p.gift ? `One of them is of the time ${p.parent} ${retell(gifts[p.gift], "they")}. You’d forgotten you drew it.` : "Some of them are terrible. Those are dated too."}`
          : `You’re clearing ${p.parent}’s place. In the second drawer, under the takeaway menus, is one envelope with your name on it. It’s sealed. ${
              p.wound
                ? `You think it might be about the time ${p.parent} ${retell(wounds[p.wound], "they")}.`
                : "It’s quite thin."
            }`,
        answers: {
          open: [
            near ? "Sit on the floor and look at every one" : "Open it",
            { cheer: near ? 10 : -3 },
            near
              ? `It took all afternoon. The last one was from the week before the funeral. It was a shopping list. ${p.parent} had drawn a small bin in the corner, and dated it.`
              : `It said, “I didn’t know how to do it, and I could tell that you could tell.” It wasn’t signed. You’ve read it more than you’d admit.`,
          ],
          keep: [
            near
              ? "Take one and leave the rest"
              : "Put it in your coat, sealed",
            { cheer: 4 },
            near
              ? `You took one. The skip came at four. You were quite firm about it, until about ten past.`
              : `You haven’t opened it. It’s gone from coat to coat. You like that there’s still something they haven’t said.`,
          ],
          burn: [
            near ? null : "Bin it",
            { cheer: 5 },
            `You put it in the bin, shut the lid and felt marvellous. At three in the morning you were in the street in a coat and no shoes, with a torch. They’d been.`,
          ],
        },
      };
    },
  },
  voice: {
    self: true,
    odds: 0.9,
    yearly: 0.3,
    when: (s) =>
      !!s.raising?.past && brood(s).some((c) => c.age >= 3 && c.age < 18),
    scene: (s) => {
      const p = s.raising!.past!;
      const kid = brood(s).find((c) => c.age >= 3 && c.age < 18)!;
      const hard = p.warm < 50 || p.style === "strict" || p.style === "push";
      return {
        title: "Whose voice was that?",
        text: hard
          ? `${kid.name} has spilled something. You’ve said a thing about it, a whole sentence, with a finger. It wasn’t your sentence. It was ${p.parent}’s. ${kid.name} is looking at you exactly the way you used to look.`
          : `${kid.name} can’t sleep. You’re on the edge of the bed, telling a story that you’ve never told before, and you know how it goes. It’s ${p.parent}’s. You’re doing the voices in the same order.`,
        answers: {
          stop: [
            hard ? "Get down on the floor and say sorry" : "Tell it to the end",
            { cheer: 5 },
            () => {
              kid.kid.warm = Math.min(100, kid.kid.warm + 8);
              kid.kid.trust = Math.min(100, kid.kid.trust + 6);
              return hard
                ? `You got down on the floor, in it. “That was somebody else,” you said. ${kid.name} asked who. You said it was a long story, and ${kid.name} said there was time, and moved over.`
                : `You told it to the end. ${kid.name} was asleep by the bear. You did the bear anyway.`;
            },
          ],
          carry: [
            hard
              ? "Finish the sentence. It worked on you"
              : "Change the ending",
            { cheer: hard ? -6 : 3 },
            () => {
              kid.kid.warm = Math.max(
                0,
                Math.min(100, kid.kid.warm + (hard ? -8 : 4)),
              );
              return hard
                ? `You finished it. ${kid.name} cleaned it up very quickly and very well. So had you.`
                : `You let the bear live. You’d always wanted the bear to live. ${kid.name} said that wasn’t how it went. “It is now,” you said.`;
            },
          ],
        },
      };
    },
  },
  asked: {
    self: true,
    odds: 0.75,
    yearly: 0.2,
    when: (s) => !!s.raising?.past,
    scene: (s) => {
      const p = s.raising!.past!;
      const fact = p.wound ?? p.gift;
      return {
        title: `What was ${p.parent} like?`,
        text: `Someone you’ve only just met has asked it, over the starters, to be nice. ${s.people.friend.name} has stopped chewing. You’ve got several answers to that. ${fact ? "One of them takes about four hours." : "None of them is short."}`,
        answers: {
          true: [
            "Tell the true one",
            { cheer: p.warm >= 50 ? 8 : -2 },
            () => {
              s.people.friend.trust = Math.min(100, s.people.friend.trust + 5);
              return p.warm >= 50
                ? `You told it, and it got away from you, and you ended up laughing with your eyes streaming. ${s.people.friend.name} passed you a napkin without looking. “I wish I’d met them,” said the someone.`
                : `You told it. The starters went cold. “I’m so sorry,” said the someone. “Don’t be,” you said. “They were very funny.” It’s the worst part, that. They were.`;
            },
          ],
          short: [
            "Say “Tall”",
            { cheer: 4 },
            `“Tall,” you said. They hadn’t been especially tall. ${s.people.friend.name} laughed so hard they had to go outside.`,
          ],
          good: [
            p.warm < 50 ? "Tell the version for other people" : null,
            {},
            () => {
              cheer(s, -4);
              return `You told the version for other people. It’s got a boat in it. You’ve told it so often now that you can smell the boat.`;
            },
          ],
        },
      };
    },
  },
};
