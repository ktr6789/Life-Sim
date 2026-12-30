import type { Life } from "../life";
import { atHome } from "../homeLife/state";
import { closeMoney } from "../relationships/sharedMoney";
import { married } from "../relationships/romance";
import { clamp, currentHousing, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { hireCarer } from "./family";
import type { Story } from "./events";
import {
  begin,
  careAge,
  cast,
  chance,
  cheer,
  deed,
  did,
  due,
  forgetful,
  free,
  grown,
  inCare,
  kin,
  movePlace,
  note,
  placeRate,
  shift,
  tire,
  warm,
} from "./state";

// Losing a partner to old age, for anyone the home life stories don’t already cover.
export function bereave(s: Life) {
  const peer = s.people.peer;
  const name = peer.name;
  const wed = married(s);
  if (currentHousing(s) === "together") s.home = "Studio";
  closeMoney(s, "loss");
  s.dating = false;
  s.memories = s.memories.filter(
    (k) => !/^peer:(apart\d|promise|ritual)$/.test(k) && k !== "will:partner",
  );
  s.memories.push("peer:lost:" + s.age);
  peer.closeness = 0;
  if (s.lovers) {
    delete s.lovers.open;
    s.lovers.risk = 0;
  }
  if (wed) s.cash += 20000;
  cheer(s, -25);
  const mind = (s.mind ??= {
    stress: 0,
    struggling: false,
    waiting: false,
    reason: "grief",
  });
  mind.reason = "grief";
  mind.stress = Math.min(10, mind.stress + 4);
  deed(s, "widowed", name);
  return name;
}

// Each old friend goes in their own year, and each goes differently.
const goodbye = (
  who: "driver" | "hands" | "talker",
  title: string,
  text: (name: string, s: Life) => string,
  told: [string, string][],
  odds: number,
  yearly: number,
  from: number,
): Story => ({
  odds,
  yearly,
  when: (s) => s.age >= from,
  scene: (s) => {
    const name = cast(s)[who];
    const first = name.split(" ")[0];
    const lost = () => {
      deed(s, "lost", name);
      if (s.late?.job) s.late.job.ready = Math.max(0, s.late.job.ready - 1);
    };
    const [speak, sit, skip] = told;
    return {
      title,
      text: text(name, s),
      answers: {
        speak: [
          speak[0].replaceAll("@", first),
          () => {
            lost();
            tire(s, 10);
            cheer(s, 2);
            note(s, speak[1].replaceAll("@", first));
          },
        ],
        sit: [
          sit[0].replaceAll("@", first),
          () => {
            lost();
            cheer(s, -6);
            note(s, sit[1].replaceAll("@", first));
          },
        ],
        skip: [
          skip[0].replaceAll("@", first),
          () => {
            lost();
            cheer(s, -10);
            note(s, skip[1].replaceAll("@", first));
          },
        ],
      },
    };
  },
});

export const declineStories: Record<string, Story> = {
  fall: {
    odds: 0.85,
    yearly: 0.2,
    when: (s) => s.age >= 71 && begin(s).body < 72 && !inCare(s),
    scene: (s) => {
      const k = kin(s);
      return {
        title: "The view from the kitchen floor",
        text: "You’ve been on the kitchen floor for two hours. Nothing’s broken, you think. There’s a pea under the cooker that must be from Christmas. You’ve had time to decide what you’re going to tell people.",
        answers: {
          tell: [
            `Tell ${k.name} the truth`,
            () => {
              shift(s, { say: -12, body: 4 });
              warm(s, 6);
              due(s, "brochures");
              note(
                s,
                `You told ${k.name}. There was a silence, and then a sort of organised kindness. You now own a rubber mat, a whistle and a button on a string.`,
              );
            },
          ],
          help: [
            s.late?.carer || s.late?.place ? null : "Get somebody in to help",
            () => {
              due(s, "carerask");
              shift(s, { say: 2 });
              note(
                s,
                "You rang an agency before you could change your mind. They asked how urgent it was. You looked at the pea and said, “Medium.”",
              );
            },
          ],
          hide: [
            "Tell nobody, and move the kettle lower",
            () => {
              shift(s, { body: -10, say: 4 });
              cheer(s, -4);
              deed(s, "hid fall");
              note(
                s,
                "You said the bruise was from gardening. You don’t have a garden. The kettle’s on the floor now, which is where you do your thinking.",
              );
            },
          ],
        },
      };
    },
  },
  brochures: {
    forced: true,
    when: (s) => s.age >= careAge && !inCare(s),
    scene: (s) => {
      const c = cast(s);
      const k = kin(s);
      return {
        title: "Everyone in the photographs is laughing",
        text: `${k.name} has left two brochures where you’d find them. ${c.home} House has a cinema and a waiting list that money shortens. The ${c.home} council home has a budgerigar. In both of them, a grey-haired person is laughing at a salad.`,
        answers: {
          private: [
            s.cash >= 60000
              ? `Choose ${c.home} House · ${money(placeRate(s, "private"))}/mo`
              : null,
            () => {
              movePlace(s, "private");
              shift(s, { body: 10, say: -8 });
              deed(s, "care", c.home);
              note(
                s,
                `You moved into ${c.home} House with two suitcases and the good lamp. There’s a pillow menu. You’re the third-youngest person here, and it’s gone to your head.`,
              );
            },
          ],
          council: [
            `Choose the council home · ${money(placeRate(s, "council"))}/mo from your pension`,
            () => {
              movePlace(s, "council");
              shift(s, { body: 6, say: -10 });
              deed(s, "care", c.home);
              note(
                s,
                `You moved into the ${c.home} council home. The carpet is loud and the tea is strong. The budgerigar said something to you that you won’t be repeating.`,
              );
            },
          ],
          no: [
            "Recycle both of them",
            () => {
              shift(s, { say: 6, body: -3 });
              warm(s, -5);
              deed(s, "stayed put");
              note(
                s,
                `You put them in the recycling. They were back on the table on Sunday. You put them in ${k.name}’s car.`,
              );
            },
          ],
        },
      };
    },
  },
  kettle: {
    odds: 1,
    yearly: 0.4,
    when: (s) => forgetful(s) && begin(s).fog >= 10,
    scene: (s) => ({
      title: "The kettle is in the fridge",
      text: "The milk is on the windowsill, steaming slightly. You stand there with the fridge door open and work it out backwards, like a detective. You’re the only suspect.",
      answers: {
        lists: [
          "Start writing things down",
          () => {
            shift(s, { fog: -4, say: 3 });
            deed(s, "lists");
            note(
              s,
              "You wrote it all down. There’s a list by the door, one by the bed and one on the list by the door saying where the other one is. It works better than you’d expect.",
            );
          },
        ],
        doctor: [
          "See the doctor before you forget to",
          () => {
            shift(s, { fog: -6 });
            due(s, "test");
            deed(s, "asked doctor");
            note(
              s,
              "You made the appointment and wrote it on your hand. The doctor saw your hand. “Well, that’s a system,” she said, and she meant it.",
            );
          },
        ],
        laugh: [
          "Make cold tea and tell nobody",
          () => {
            shift(s, { fog: 4 });
            cheer(s, 2);
            deed(s, "hid fog");
            note(
              s,
              "You drank it cold and called it a recipe. That night you checked the oven four times. Then you got up and checked that you’d checked.",
            );
          },
        ],
      },
    }),
  },
  test: {
    odds: 0.9,
    yearly: 0.35,
    when: (s) => forgetful(s) && begin(s).fog >= 18,
    scene: (s) => {
      const p = s.politics?.best === 4;
      const crook = (s.crime?.rank ?? 0) >= 3;
      return {
        title: "Who is the prime minister?",
        text: `The doctor is young and kind and has a clipboard. She asks the day, the season and the floor you’re on. Then she asks you who the prime minister is. ${p ? "You say it used to be you. She writes something down." : crook ? "You ask who’s asking. It’s an old habit. She writes something down." : "You say you didn’t vote for them, which you feel answers it. She writes something down."}`,
        answers: {
          honest: [
            p ? "Ask her to look it up" : "Tell her which ones you guessed",
            () => {
              shift(s, { fog: -5, say: -4 });
              cheer(s, p ? 12 : -4);
              deed(s, p ? "looked up" : "diagnosed");
              note(
                s,
                p
                  ? "She looked it up. She went quite pink. She crossed out “confused”, and then, after thinking about it, wrote it in again a bit smaller."
                  : "You told her. She put down the clipboard. She said it had a name, it would be slow, and you’d likely be you for a good while yet. You asked her to write down that last part.",
              );
            },
          ],
          cheat: [
            "Read the answers off the calendar behind her",
            () => {
              shift(s, { fog: 4, say: 8 });
              cheer(s, 8);
              deed(s, "cheated test");
              note(
                s,
                "You got twenty-nine out of thirty. The calendar was behind her head. It was last month’s, which is where the other mark went.",
              );
            },
          ],
          walk: [
            "Put your coat on",
            () => {
              shift(s, { fog: 3 });
              cheer(s, -2);
              note(
                s,
                "You put your coat on and left with great dignity. You left through the cupboard first. She waited until you came out and didn’t say anything about it.",
              );
            },
          ],
        },
      };
    },
  },
  names: {
    odds: 1,
    yearly: 0.35,
    when: (s) => forgetful(s) && begin(s).fog >= 38,
    scene: (s) => {
      const lost = did(s, "widowed")?.name ?? did(s, "lost")?.name;
      const k = kin(s);
      return {
        title: lost ? `Is ${lost} back yet?` : "The other house",
        text: lost
          ? `You laid the table for ${lost} tonight. You’d got as far as the fork when you saw ${k.name}’s face. ${lost} died. You’ve been told before. You can tell you’ve been told before.`
          : `You told ${k.name} you were ready to go home now, please. You were in your own kitchen. The home you meant had a green gate and somebody calling you in for tea.`,
        answers: {
          sit: [
            lost
              ? "Leave the place set"
              : `Tell ${k.name} about the green gate`,
            () => {
              warm(s, 10);
              cheer(s, 6);
              shift(s, { fog: 2 });
              deed(s, "place set", lost ?? "the green gate");
              note(
                s,
                lost
                  ? `You left it set. ${k.name} sat down at it after a while and asked what ${lost} was like. You knew all of it. You were word-perfect.`
                  : `You described the gate, the step, the smell of the hall. ${k.name} had never heard any of it. ${k.name} drew it while you talked, and it’s on the wall now, so you can go when you like.`,
              );
            },
          ],
          joke: [
            "Say you were testing them",
            () => {
              shift(s, { say: 4, fog: 3 });
              cheer(s, -4);
              note(
                s,
                `You said it was a test. ${k.name} laughed too quickly. You both washed up, and you kept getting handed the same plate.`,
              );
            },
          ],
          plan: [
            free(s) ? "Decide things now, while it’s you deciding" : null,
            () => {
              shift(s, { say: 14 });
              deed(s, "planned ahead");
              note(
                s,
                `You wrote four pages headed “Instructions for Me”. No cardigans with animals on. Radio on, never the television. If I’m rude, I probably mean it. ${k.name} signed each page.`,
              );
            },
          ],
        },
      };
    },
  },
  walk: {
    odds: 0.8,
    yearly: 0.35,
    when: (s) => forgetful(s) && begin(s).fog >= 55 && !inCare(s),
    scene: (s) => {
      const k = kin(s);
      return {
        title: "First bell",
        text: "It’s five in the morning and you’re at the gates of your old school in a dressing gown, early, for once. A constable is sitting next to you on the wall. She’s called you by your first name twice. She’s given you her gloves.",
        answers: {
          car: [
            "Get in the car, in the front",
            () => {
              shift(s, { say: -18 });
              warm(s, 4);
              cheer(s, -4);
              due(s, "brochures");
              deed(s, "wandered");
              note(
                s,
                `She let you do the siren, once, on the ring road. ${k.name} was at the door in odd shoes. You kept the gloves by mistake. She came back for them on her day off and stayed for tea.`,
              );
            },
          ],
          show: [
            "Show her where you used to sit",
            () => {
              shift(s, { say: -14 });
              cheer(s, 10);
              due(s, "brochures");
              deed(s, "wandered");
              note(
                s,
                `The caretaker let you both in. You found your desk, or its grandchild. You told the constable about ${s.people.friend.name} and the fair and got every bit of it right. She rang ${k.name} after that, not before.`,
              );
            },
          ],
        },
      };
    },
  },
  lost1: goodbye(
    "talker",
    "Family flowers only",
    (name) =>
      `${name} has died, in the middle of a sentence, which everyone agrees is how it had to be. The family would like someone to say a few words. They’ve asked you to keep it to three minutes. ${name.split(" ")[0]} never kept anything to three minutes.`,
    [
      [
        "Say a few words, and go over",
        "You went to eleven minutes. You told the one about the canoe. @’s daughter laughed so hard she had to be taken outside, and she wrote to thank you for it.",
      ],
      [
        "Sit at the back",
        "You sat at the back and read the hymn numbers. The vicar got the name nearly right. You said it properly, out loud, on the bus.",
      ],
      [
        "Send a wreath and stay in",
        "You sent a wreath and stayed in with the curtains open. At three o’clock you found you were telling the canoe story to the budgie from next door.",
      ],
    ],
    0.75,
    0.22,
    70,
  ),
  lost2: goodbye(
    "driver",
    "The last stop",
    (name) =>
      `${name} rang last night to say goodnight, which wasn’t like ${name.split(" ")[0]}, and died before it got light. The hearse has been told to take the old number 14 route. Two drivers have already pulled their buses over.`,
    [
      [
        "Ride up front in the hearse",
        "You rode up front and called out the stops. At every one of them there was somebody standing with their hat off. You hadn’t known @ knew that many people. Neither had @.",
      ],
      [
        "Wait at a stop on the route",
        "You waited at the stop by the baths, on your own, in the good coat. The hearse slowed down for you. You put your arm out, like you would.",
      ],
      [
        "Go in the pub instead",
        "You went in the pub and ordered two halves. You drank yours. At closing time the landlord moved the other one to the shelf behind the bar. It’s still there.",
      ],
    ],
    0.75,
    0.22,
    74,
  ),
  lost3: goodbye(
    "hands",
    "The one who remembered",
    (name, s) =>
      `${name} is in the hospice, propped up, doing a crossword in pen. “You do realise,” says ${name.split(" ")[0]}, “that after me there’s nobody left who can prove any of it.” ${did(s, "job:won") ? "You both look at the door. Then you both start laughing." : "You’d not thought of that."}`,
    [
      [
        "Go every day and get it all written down",
        "You went every day for five weeks with a notebook. You argued about the dates. @ died on a Wednesday with seven across still blank. You did it for them. It was “encore”.",
      ],
      [
        "Hold a hand and talk rubbish",
        "You talked rubbish, on purpose, until visiting ended and then after that. The nurse went round you. @ said, “That’ll do,” and you’ve decided it was a compliment.",
      ],
      [
        "Say you’ll come back tomorrow",
        "You said tomorrow. You meant it. The bed was made when you got there. Someone had put the pen in an envelope with your name on it.",
      ],
    ],
    0.7,
    0.22,
    79,
  ),
  widow: {
    odds: 0.5,
    yearly: 0.14,
    when: (s) => s.age >= 72 && s.dating && !atHome(s),
    scene: (s) => {
      const peer = s.people.peer;
      const name = peer.name;
      const wed = married(s);
      return {
        title: `${name} has stopped arguing`,
        text: `${name} has stopped arguing with the radio, and that’s how you know. The doctor says weeks. ${name} would like to be at home, with the window open, and would like you not to do the voice you do in hospitals.`,
        answers: {
          home: [
            `Bring ${name} home · 40 energy`,
            () => {
              tire(s, 40);
              shift(s, { body: -5 });
              bereave(s);
              cheer(s, 10);
              deed(s, "nursed", name);
              note(
                s,
                `You did it all yourself, badly and then better. ${name} died on a Sunday morning with the window open and the radio on, halfway through disagreeing with it.${wed ? ` There was ${money(20000)} put by for you, in an envelope marked “Don’t be sensible”.` : ""}`,
              );
            },
          ],
          ward: [
            "Let the hospital do it, and visit every day",
            () => {
              bereave(s);
              note(
                s,
                `You went every day and did the crossword out loud. ${name} died at ten past four, while you were getting a sandwich. The nurse said it often happens like that. You still can’t eat egg.${wed ? ` ${name} left you ${money(20000)}.` : ""}`,
              );
            },
          ],
          say: [
            s.lovers?.affair || s.lovers?.flings
              ? `Bring ${name} home, and tell the truth about the affair`
              : null,
            () => {
              const kind = chance(s, "deathbed") < 0.6;
              if (s.lovers) delete s.lovers.affair;
              deed(s, "told:affair", name);
              bereave(s);
              cheer(s, kind ? 12 : -10);
              note(
                s,
                kind
                  ? `You told ${name} about it on the second night. “I know,” said ${name}. “I’ve known for years. I was waiting to see if you’d make me die first.” ${name} died on the Friday, holding your sleeve.`
                  : `You told ${name} about it on the second night. ${name} turned to face the wall and asked for the nurse instead of you. That was the last thing ${name} asked for.`,
              );
            },
          ],
        },
      };
    },
  },
  nurseoffer: {
    odds: 0.45,
    yearly: 0.18,
    when: (s) =>
      s.age >= 74 &&
      begin(s).body < 60 &&
      !s.late?.carer &&
      !s.late?.place &&
      s.cash >= 5000,
    scene: (s) => {
      const c = cast(s);
      return {
        title: "The jar",
        text: `It’s only a jar. It’s been winning since breakfast. You’ve tried the tea towel, the hot tap and the door. Now you’re standing on the landing with it, listening for a neighbour with good hands. A leaflet on the mat says, “Need a little help?”`,
        answers: {
          leaflet: [
            "Ring the number · $1,100/mo",
            () => {
              hireCarer(s);
              note(
                s,
                `${c.carer} came on the Tuesday, opened the jar with two fingers and asked where you kept everything else you couldn’t open. It took the afternoon.`,
              );
            },
          ],
          hammer: [
            "Hit it with a hammer",
            () => {
              cheer(s, 9);
              shift(s, { say: 3 });
              note(
                s,
                "You hit it with a hammer. You had plums on the ceiling and glass in the plums. You were extremely happy for about a minute and a half.",
              );
            },
          ],
          swap: [
            "Knock on the neighbour’s door",
            () => {
              cheer(s, 6);
              shift(s, { body: 2 });
              deed(s, "jar deal");
              note(
                s,
                "The boy next door does your jars. You do his tax. Neither of you is qualified. It’s the best arrangement you’ve ever had.",
              );
            },
          ],
        },
      };
    },
  },
  bequest: {
    odds: 0.5,
    yearly: 0.2,
    when: (s) =>
      s.age >= retirementAge && !s.dating && !grown(s).length && s.cash > 15000,
    scene: (s) => {
      const c = cast(s);
      return {
        title: "In the event of",
        text: `The form has a box for next of kin. You’ve filled in every other box. The receptionist says you can put a friend. She says a lot of people put a neighbour. Desmond has, it turns out, already rung to ask if you’ve “put anyone”.`,
        answers: {
          friend: [
            `Put ${s.people.friend.name}`,
            () => {
              s.people.friend.closeness = clamp(s.people.friend.closeness + 10);
              cheer(s, 8);
              deed(s, "next of kin", s.people.friend.name);
              note(
                s,
                `You put ${s.people.friend.name}. ${s.people.friend.name} had put you, years ago, and had been waiting for you to bring it up.`,
              );
            },
          ],
          crew: [
            `Put ${c.driver}, ${c.hands} and ${c.talker}, in tiny writing`,
            () => {
              cheer(s, 10);
              deed(s, "found family");
              note(
                s,
                "You got all three of them in the box. The hospital rang them once by mistake, over a mix-up with a toe. They were there in eleven minutes with a flask.",
              );
            },
          ],
          blank: [
            "Leave it blank",
            () => {
              shift(s, { say: 5 });
              deed(s, "blank box");
              cheer(s, -3);
              note(
                s,
                "You left it blank and drew a small line through it so that nobody could fill it in for you.",
              );
            },
          ],
        },
      };
    },
  },
};
