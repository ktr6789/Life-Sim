import type { Context, Effect, Story } from "./events";
import {
  bond,
  hire,
  mainWay,
  move,
  part,
  who,
  type Aim,
  type Way,
} from "./state";

// The best thing anybody could make in each trade, and how it comes together.
type Work = { name: string; steps: [string, string]; done: string };
export const works: Record<string, Work> = {
  nursing: {
    name: "a ward where people sleep",
    steps: [
      "You measured the ward at night. The loudest thing on it was a bin. You bought a different bin.",
      "You got the lights turned down, the trolleys oiled and a surgeon to take off his clogs.",
    ],
    done: "At three in the morning there’s no sound at all on the ward. Then somebody snores. Two other hospitals have come to listen to it.",
  },
  planning: {
    name: "a square people sit in",
    steps: [
      "You spent a month counting where people actually sat. It was a wall by the bins.",
      "You got rid of a car park. Forty people wrote to you, thirty-nine of them in capitals.",
    ],
    done: "There’s a square where the car park was. An old man has brought his own chair, though there are chairs. You go and sit there and nobody knows.",
  },
  law: {
    name: "the Millbank Laundry case",
    steps: [
      "You found eleven women who’d breathed the same air in the same laundry for twenty years. Nobody had ever put them in one room.",
      "You read nine thousand pages. On page six thousand somebody had written “do we tell them?”",
    ],
    done: "Eleven women won. The judge asked for a glass of water halfway through. They’re using your name in textbooks, as a verb.",
  },
  radio: {
    name: "an hour of silence that people listened to",
    steps: [
      "You recorded a lighthouse, a chess club and a man not answering a question.",
      "You cut out every word that wasn’t needed. There were eleven left.",
    ],
    done: "You broadcast an hour of a lighthouse. Lorries pulled over. One listener rang to say it was the first time his house had felt quiet since the funeral, and then he didn’t hang up for a while.",
  },
  boats: {
    name: "a boat with no nails in it",
    steps: [
      "You found the drawings in a hymn book. They were for a boat nobody’s made for ninety years.",
      "You steamed forty planks. Thirty-one broke. You talked to the other nine.",
    ],
    done: "She went into the water without a sound. An old man on the slipway took off his hat. Nobody’s sure who he was.",
  },
  marine: {
    name: "a new kind of jellyfish",
    steps: [
      "Something in the net didn’t have a name. You drew it for eleven hours, until it dissolved.",
      "You went back forty nights in a row. On the forty-first there were two.",
    ],
    done: "It’s a new species. It glows when it’s annoyed. You get to name it.",
  },
  finance: {
    name: "accounts anybody can read",
    steps: [
      "You wrote the whole year on one page. Three departments said that it was impossible, and one said that it was dangerous.",
      "You found the seven million that had been called “other” since 1998.",
    ],
    done: "A cleaner read the annual report at the bus stop, laughed at the right place and asked a question at the big meeting that nobody could answer. There’s been a small panic at every other firm.",
  },
  education: {
    name: "a school play that got out of hand",
    steps: [
      "You cast everyone who’d never been picked for anything. The lead can’t be in a room with doors.",
      "You moved it outdoors. The council thinks that it’s a drain inspection.",
    ],
    done: "Six hundred people stood in a field in the rain and watched a boy who doesn’t speak do eleven minutes on his own. It’s still what people mean, round there, when they say “that night”.",
  },
  tech: {
    name: "a program that’s finished",
    steps: [
      "You deleted nine thousand lines. It worked better. You deleted some more.",
      "Somebody asked for a chat button. You looked at them until they went away.",
    ],
    done: "It’s finished. It does one thing and it’ll never need an update. Nobody’s seen one before. People come and look at it as if it’s a white deer.",
  },
  trade: {
    name: "the Orpheum’s lights",
    steps: [
      "The old theatre has been dark for thirty years. You traced four miles of wire by hand, with a pencil behind each ear.",
      "You found the board. Someone had labelled every switch, in 1931, with what the audience did.",
    ],
    done: "You threw the last switch, the one marked “gasp”. They did.",
  },
  food: {
    name: "the soup",
    steps: [
      "You made it two hundred times. The two-hundredth was worse. The hundred-and-sixtieth had been the one, and you hadn’t written it down.",
      "You worked out what had been different. The spoon.",
    ],
    done: "There’s a queue round the corner for soup. A critic cried in it. You’ve been asked for the recipe and you’ve said onions, which is true.",
  },
  academic: {
    name: "the book on nearly",
    steps: [
      "You read everything that had ever been written about “nearly”. It took four years, and there was nearly enough.",
      "You wrote it in a shed. You came out in April with six hundred pages and a beard of some kind.",
    ],
    done: "It’s a book, and people have bought it on purpose. A woman was reading it on the tram. She missed her stop, and swore, and turned back a page.",
  },
  security: {
    name: "the building nobody’s ever broken into",
    steps: [
      "You broke into your own building nine times. The ninth time you were dressed as a plant.",
      "You learned the name of everybody who comes through the door. There are eleven hundred of them.",
    ],
    done: "A retired burglar wrote to say he’d tried four times and had been wished good evening, by name, on each of them. He’s enclosed a small gift. It’s your watch.",
  },
};
export const masterpiece = (track: string) => works[track] ?? works.tech;

type AimInfo = {
  name: (c: Context) => string;
  text: (c: Context) => string;
  odds: (c: Context) => number;
  help: Partial<Record<Way, number>>;
  // What a good year looks like, twice, and what a bad one looks like, twice.
  steps: (c: Context) => [string, string];
  slips: (c: Context) => [string, string];
  fail: (c: Context) => Effect;
};
export const goals: Record<Aim, AimInfo> = {
  feud: {
    name: ({ rival }) => `Finish ${rival}`,
    text: ({ rival }) =>
      `One of you is going to have to leave. ${rival} thinks so too.`,
    odds: ({ w }) => 50 + (w.standing - 50) * 0.35,
    help: { snake: 14, climber: 6, saint: -12 },
    steps: ({ rival }) => [
      `You got ${rival}’s parking space moved to the other side of the river. There’s a ferry. It’s seasonal.`,
      `You let ${rival} present your numbers. You’d left one wrong. It was the one with the most noughts.`,
    ],
    slips: ({ rival, boss }) => [
      `You put a fish in ${rival}’s ceiling. It was your ceiling. The plans were upside down.`,
      `${rival} sent you flowers, on a day when ${boss} was watching. You threw them in the bin. ${boss} was watching.`,
    ],
    fail: ({ s, rival, boss }) => ({
      say: `${boss} called you both in. ${rival} had a folder. You had a fish. You’ve been moved to a desk in the basement next to a pump, and ${rival} waves at you through the grating.`,
      standing: -22,
      spark: -14,
      mood: -14,
      did: ["feud:lost", "RIVAL"],
      then: () => bond(s, "rival", -20),
    }),
  },
  great: {
    name: ({ s }) => `Make ${masterpiece(s.track).name}`,
    text: () =>
      "Your best work, done properly, once. Nobody’s asked for it. It won’t help you get promoted.",
    odds: ({ s, w }) => 26 + s.skill * 0.35 + (w.spark - 50) * 0.15,
    help: { craft: 14, workaholic: 6, coaster: -14, climber: -5 },
    steps: ({ s }) => masterpiece(s.track).steps,
    slips: ({ boss, mate }) => [
      `${boss} asked what it was for. You opened your mouth and nothing came out. You lost a year to not having had an answer.`,
      `You threw it all away and started again. ${mate} fished most of it out of the skip, just in case.`,
    ],
    fail: ({ mate }) => ({
      say: `It didn’t come. You put it in a box, wrote “MISC” on the box, and put the box on a high shelf. ${mate} helped you lift it. Neither of you said what it was.`,
      spark: -18,
      mood: -14,
      skill: 4,
      did: "great:lost",
    }),
  },
  corner: {
    name: () => "Get the corner office",
    text: ({ boss }) =>
      `It’s got two windows and a door that shuts. ${boss} has said that it’s “not really about the office”. It is.`,
    odds: ({ s, w }) =>
      34 + (w.standing - 50) * 0.5 + Math.max(-10, (s.skill - 60) * 0.25),
    help: { climber: 12, snake: 10, workaholic: 6, coaster: -18, union: -10 },
    steps: ({ rival, boss }) => [
      `You learned golf for this. You let ${boss} win by exactly two, which takes much more skill than winning.`,
      `You had lunch with the one person who decides, and didn’t mention it. ${rival} mentioned it. That was that for ${rival}.`,
    ],
    slips: ({ boss, mate }) => [
      `You were caught measuring the curtains. You said they were for ${mate}. ${mate} hasn’t got windows.`,
      `You said “when I’m in there” to ${boss}, who’s in there.`,
    ],
    fail: ({ rival }) => ({
      say: `They’ve knocked the corner office through and made it a “collaboration space”. There’s a beanbag. ${rival} is in it.`,
      standing: -8,
      mood: -16,
      spark: -8,
      did: "corner:lost",
    }),
  },
  mutiny: {
    name: ({ boss }) => `Get rid of ${boss}`,
    text: ({ boss }) =>
      `You’d need everybody, all at once, and nobody telling. If it goes wrong, you’ll be the only one standing up. ${boss} can count.`,
    odds: ({ bond: close }) =>
      40 + (close("mate") - 50) * 0.3 - (close("boss") - 45) * 0.1,
    help: { union: 16, saint: 8, snake: 4, climber: -8, coaster: -6 },
    steps: ({ mate, rival }) => [
      `You met in ${mate}’s kitchen. Nine people came. Somebody had brought minutes from the last mutiny, in 1994.`,
      `${rival} came in and everybody stopped talking. “I want to sign it,” said ${rival}. It’s the only thing you’ve ever agreed on.`,
    ],
    slips: ({ mate, boss }) => [
      `The letter got as far as the third signature. That one said “No thank you”.`,
      `${mate} printed the letter. It came out in ${boss}’s office. ${mate} got to it with about a second to spare.`,
    ],
    fail: ({ boss }) => ({
      say: `“If anybody has anything to say,” said ${boss}, and you stood up. It was very quiet. You looked round. Eleven people had found something interesting in the carpet. You collected your coat.`,
      out: "sacked",
      shunned: 3,
      spark: 5,
      mood: -18,
      stress: 1,
      did: ["mutiny:lost", "BOSS"],
    }),
  },
  exit: {
    name: () => "Plan the perfect exit",
    text: () =>
      "Money, a reference, a cake with your own name on it, and out of the door before anyone finds the thing in the drawer.",
    odds: ({ w }) => 52 + (w.standing - 50) * 0.3,
    help: { hopper: 12, saint: 6, snake: 4, craft: 4 },
    steps: ({ boss, kid, has }) => [
      `You taught ${has("kid") ? kid : "somebody"} to do your job without telling them that was what you were doing.`,
      `You had ${boss} write down how good you are, “for the file”. You’ve got the file.`,
    ],
    slips: ({ mate, boss }) => [
      `You told ${mate}, who told nobody, except ${boss}’s sister.`,
      `${boss} gave you a five-year project. It’s got your name in the title.`,
    ],
    fail: ({ mate }) => ({
      say: `Somebody else left on the same Friday. There was one cake. It said “GOOD LUCK STEVE”. ${mate} had scraped off what they could. You’ve decided to stay, because you couldn’t go through it again.`,
      mood: -12,
      standing: -5,
      did: "exit:lost",
    }),
  },
  walkout: {
    name: () => "Walk out in front of everybody",
    text: () =>
      "There’s a speech. You’ve been working on it in the shower. It’ll cost you the job and maybe the next one.",
    odds: ({ w }) => 62 + (50 - w.spark) * 0.2,
    help: { union: 6, workaholic: 4, climber: -8, saint: -6 },
    steps: ({ boss }) => [
      "You’ve cut the speech from forty minutes to four. The bit about the biscuits stays in.",
      `You found out when the whole company would be in one room, with a microphone. ${boss} asked you to put the chairs out.`,
    ],
    slips: ({ mate }) => [
      `You practised it in the lift. The lift stopped at every floor. ${mate} said the ending needed work.`,
      "You stood up at the big meeting, and somebody thought you were volunteering. You’ve got to run the raffle now.",
    ],
    fail: ({ boss }) => ({
      say: `${boss} had found the speech in the printer. ${boss} said it was very moving, fixed two of the things in it and gave you $1,200. You’ve got nothing to walk out about. You’re furious.`,
      cash: 1200,
      standing: 4,
      mood: -4,
      did: "walkout:lost",
    }),
  },
  nothing: {
    name: () => "Do nothing at all for ten years",
    text: () =>
      "Carry a folder. Walk quickly. Sigh. It takes ten years and there’s a chance each year that somebody looks in the folder.",
    odds: () => 0,
    help: {},
    steps: () => ["", ""],
    slips: () => ["", ""],
    fail: () => ({ say: "" }),
  },
};
// How likely a year of doing nothing is to be noticed.
export const noticed = (c: Context) =>
  Math.round(
    Math.max(4, 11 + (c.w.standing - 50) * 0.08 - (c.bond("mate") - 60) * 0.06),
  );
export const nothingYears = 10;

const payout = (c: Context, months: number) => Math.round(c.s.pay * months);

// How each of them ends, if it gets that far.
export const aimStories: Record<string, Story> = {
  "aim-feud": {
    forced: true,
    scene: ({ s, rival, boss }) => ({
      title: `${rival} has nothing left`,
      text: `You’ve got it all in one envelope. The ferry, the noughts, and an email in which ${rival} calls ${boss} “the big potato”. ${rival} knows. ${rival} is sitting at the next desk with both hands flat on it, waiting for you to get up.`,
      answers: {
        send: [
          "Get up",
          {
            say: `You got up. By four the desk was empty, apart from a very neat rectangle where the calendar had been. You’d won. You kept looking over to see how ${rival} was taking it.`,
            standing: 12,
            mood: 10,
            spark: -10,
            did: ["feud:won", "RIVAL"],
            next: ["n:empty", 4],
            then: () => part(s, "rival", "sacked"),
          },
        ],
        burn: [
          "Put the envelope in the shredder, where they can see",
          {
            say: `${rival} watched it go in. It took a while, since it was a thick envelope. Then ${rival} got another envelope out of a drawer and shredded that. You’ve never asked. You have lunch on Thursdays.`,
            spark: 18,
            mood: 14,
            rival: 60,
            did: ["feud:peace", "RIVAL"],
          },
        ],
        sell: [
          `Sell it back to ${rival}`,
          {
            say: `${rival} paid $4,000 for it, in an underpass, in tens. You both wore hats. It was the best afternoon either of you had had in years.`,
            cash: 4000,
            spark: -6,
            mood: 8,
            rival: -10,
            did: ["feud:sold", "RIVAL"],
          },
        ],
      },
    }),
  },
  "aim-great": {
    forced: true,
    scene: (c) => {
      const { s, boss, rival, kid, has } = c;
      const work = masterpiece(s.track);
      const line = work.done;
      return {
        title: "It’s finished",
        text: `${line} There’s only one form to fill in. It asks whose it is. ${boss} has already written “the department” on it, in pencil.`,
        answers: {
          name: [
            "Rub it out and put your name",
            {
              say: `You put your name to ${work.name}. ${rival} came over, looked at it for a long time and said, “Well, I couldn’t have done that.” You’ve thought about having it framed.`,
              skill: 6,
              standing: 14,
              spark: 30,
              mood: 24,
              did: ["great:won", work.name],
            },
          ],
          share: [
            has("kid")
              ? `Put ${kid}’s name first`
              : "Put everybody’s name on it",
            {
              say: has("kid")
                ? `${kid} got a letter from a stranger about it, and carries it around. You’re second on ${work.name}. You know, and ${kid} knows, and that’s turned out to be plenty.`
                : `There are nineteen names on ${work.name}. One of them’s the man who fixes the lift. He’s shown his mother.`,
              skill: 6,
              standing: 5,
              spark: 34,
              mood: 20,
              kid: 35,
              mate: 14,
              did: ["great:shared", work.name],
            },
          ],
          sell: [
            "Leave the pencil. Ask for a bonus",
            {
              say: `The department made ${work.name}. The department got an award, and somebody from the department you’d never met went up to collect it. You got $9,000. It went on a boiler.`,
              cash: 9000,
              skill: 6,
              spark: -14,
              mood: -4,
              did: ["great:sold", work.name],
            },
          ],
        },
      };
    },
  },
  "aim-corner": {
    forced: true,
    scene: ({ boss, mate, rival }) => ({
      title: "Two windows and a door",
      text: `${boss} has handed you the key. You’re in. There’s the desk, the carpet and both the windows. One of them looks out on a wall. The other one looks into the room where ${mate} and everybody else is, and they’ve all stopped talking.`,
      answers: {
        shut: [
          "Shut the door and get on with it",
          {
            say: `You shut the door. It makes a very expensive sound. People knock now, even ${mate}. You used to know what they were laughing at.`,
            promote: true,
            standing: 14,
            mood: 10,
            mate: -14,
            spark: -4,
            did: "corner:won",
          },
        ],
        open: [
          "Take the door off",
          {
            say: `You took it off its hinges on the first morning. It’s a very heavy door. ${mate} helped. People wander in and tell you things you’d rather not know, and it’s going better than it did under anybody. The door’s a table now.`,
            promote: true,
            energy: -10,
            mood: 12,
            mate: 14,
            spark: 8,
            did: "corner:open",
          },
        ],
        give: [
          `Give the key to ${rival}`,
          {
            say: `You looked at the wall for a bit. Then you went out and gave ${rival} the key. ${rival} has been trying ever since to work out what’s wrong with it. You went home at five and cut the grass, and it was still light.`,
            mood: 16,
            spark: 20,
            rival: 25,
            standing: -4,
            did: ["corner:gave", "RIVAL"],
          },
        ],
      },
    }),
  },
  "aim-mutiny": {
    forced: true,
    scene: ({ s, mate, boss }) => ({
      title: "All of you, at once",
      text: `Everybody’s signed. It’s nine in the morning and there are thirty-one of you outside ${boss}’s door, and somebody’s got hiccups. ${mate} is holding the letter. ${boss} opens the door a crack, sees all of you, and looks straight at you. “Can I have a word?” says ${boss}. “Just us?”`,
      answers: {
        together: [
          "“No,” you say. “All of us”",
          {
            say: `It took nine minutes. ${boss} came out with a coat and a cactus. Nobody cheered. Somebody held the lift. Then you were all standing there, in charge, and ${mate} said, “What do we do now?” and it turned out people wanted the good chairs.`,
            mood: 20,
            spark: 24,
            standing: 10,
            mate: 20,
            did: ["mutiny:won", "BOSS"],
            next: ["n:cactus", 5],
            then: () => part(s, "boss", "sacked"),
          },
        ],
        chair: [
          `Go in. Come out as the new ${boss}`,
          55,
          {
            say: `You went in alone and came out with ${boss}’s job, ${boss}’s mug and, a bit later, ${boss}’s parking space. They’d all signed a letter saying things had to change. ${mate} read it again, slowly.`,
            promote: true,
            standing: 16,
            mate: -45,
            spark: -20,
            did: ["mutiny:sold", "BOSS"],
            next: ["n:letter", 6],
            then: () => part(s, "boss", "sacked"),
          },
          {
            say: `You went in alone. ${boss} made you an offer, and you took it. Then ${boss} opened the door so that they could all hear you taking it.`,
            mate: -45,
            standing: -20,
            spark: -20,
            mood: -20,
            did: ["mutiny:sold", "BOSS"],
          },
        ],
      },
    }),
  },
  "aim-exit": {
    forced: true,
    scene: (c) => {
      const { s, boss, mate, w } = c;
      const cash = Math.min(24000, payout(c, 3));
      return {
        title: "The perfect exit",
        text: `It’s all lined up. There’s the money and the reference. There’s a cake, and you’ve seen it, and it’s your name. ${boss} is about to say that you’ll be “impossible to replace”, and there’s somebody at the back who’s already sitting in your chair. You only have to walk out.`,
        answers: {
          go: [
            "Walk out, and don’t look round",
            {
              say: `You didn’t look round. ${mate} told you that everybody had been waiting for you to look round. The cake was carrot. You’ve got ${boss}’s reference, and it makes you sound like somebody you’d love to meet.`,
              cash,
              mood: 22,
              spark: 26,
              out: "quit",
              did: "exit:won",
              then: () => {
                w.word = s.age;
              },
            },
          ],
          drawer: [
            "Walk out, and leave the drawer unlocked",
            {
              say: `They found the drawer on the Monday. ${mate} rang you to describe it. You could hear shouting, and then something falling over, and then ${boss} asking who that was on the phone. You’ve never been so happy. There’s no reference.`,
              cash: Math.round(cash / 2),
              mood: 30,
              spark: 20,
              out: "quit",
              mate: 10,
              boss: -40,
              did: "exit:drawer",
            },
          ],
          stay: [
            "Eat the cake and stay",
            {
              say: `You had two slices and said you’d changed your mind. ${boss} had to do the whole speech backwards. You kept the reference in your desk. You read it sometimes, before meetings.`,
              mood: 8,
              standing: 8,
              boss: 14,
              did: "exit:stayed",
              then: () => move(s, 0, 8),
            },
          ],
        },
      };
    },
  },
  "aim-walkout": {
    forced: true,
    scene: ({ mate, boss, rival }) => ({
      title: "Any other business?",
      text: `Four hundred people, one microphone. ${boss} has done forty minutes on “resilience”, and the chairs are the kind that make you need the toilet. “Any other business?” says ${boss}, already closing the laptop. The microphone’s about a yard from your hand.`,
      answers: {
        full: [
          "Do all four minutes, including the biscuits",
          {
            say: `You did all four minutes. At the biscuits, somebody stood up. By the end they were on chairs. You dropped the microphone, and it was on a lead, so it swung back and hit ${boss}. You walked out into the sunshine with no job and no coat, and nobody in the trade will touch you.`,
            mood: 34,
            spark: 45,
            stress: -4,
            out: "quit",
            shunned: 3,
            did: "walkout:full",
            next: ["n:speech", 5],
          },
        ],
        line: [
          "Say one sentence and go",
          {
            say: `“I’ve worked here all this time,” you said, “and I still don’t know what any of you do.” Then you left. ${mate} says there was a long silence, and then ${rival} said, “Nor do I.”`,
            mood: 24,
            spark: 34,
            stress: -3,
            out: "quit",
            did: "walkout:line",
          },
        ],
        pass: [
          "Move the microphone somewhere safe",
          {
            say: `You wound up the lead and put the chairs away. ${mate} didn’t say anything about it for the whole of the drive home. You’ve still got the speech. The bit about the biscuits is really very good.`,
            mood: -14,
            spark: -18,
            standing: 5,
            did: "walkout:swallowed",
          },
        ],
      },
    }),
  },
  "aim-nothing": {
    forced: true,
    scene: ({ boss, mate, firm }) => ({
      title: "Ten years of nothing",
      text: `It’s ten years today. You haven’t done anything. You’ve carried the same folder up and down ${firm} since you started, and there’s a takeaway menu in it. ${boss} has just announced that this year’s prize for Quiet Dedication goes to you. Everybody’s clapping. ${mate} can’t look at you. ${mate}’s shoulders are going.`,
      answers: {
        accept: [
          "Go up and get it",
          {
            say: `You thanked the team. You said you couldn’t have done it without them, which was the exact truth. The prize is a glass teardrop and $2,500. You had to be shown where to put it, since you hadn’t known that you had an office.`,
            cash: 2500,
            mood: 26,
            standing: 12,
            mate: 14,
            did: "nothing:won",
          },
        ],
        confess: [
          "Open the folder in front of everybody",
          {
            say: `You held up the menu. There was a terrible silence, and then a man from the second floor held up his. By lunch it was eleven people. ${boss} went back upstairs very quietly, and you’ve since heard there’s nothing in that folder either.`,
            mood: 30,
            spark: 24,
            out: "sacked",
            did: "nothing:told",
            next: ["n:folder", 4],
          },
        ],
        work: [
          "Feel sick, and start doing the job",
          {
            say: `You opened the real files. It turned out to be quite interesting, and people had been dying to have it done. You’ve never told anyone what you felt when you worked out how long it takes. It takes about a day a week.`,
            skill: 5,
            spark: 30,
            standing: 8,
            mood: -4,
            did: "nothing:stopped",
          },
        ],
      },
    }),
  },
  "aim-caught": {
    forced: true,
    scene: ({ w, boss, mate, liked }) => ({
      title: "What do you do here?",
      text: `${boss} isn’t cross. That’s what’s frightening. ${boss} is going round with a list, filling in a column, and has come to you. “This is silly,” says ${boss}. “But what is it you actually do?” You’ve had ${w.aim ? Math.max(1, w.aim.steps) : 3} year${w.aim && w.aim.steps < 2 ? "" : "s"} to think of an answer.`,
      answers: {
        long: [
          "Talk for eleven minutes without a verb",
          liked(58),
          {
            say: `“Cross-functional alignment, ongoing, in terms of the pipeline.” ${boss} wrote it down and thanked you. There’s somebody else doing it now as well. You’ve been asked to train them.`,
            mood: 16,
            standing: 4,
            did: "nothing:bluffed",
          },
          {
            say: `Around minute six ${boss} put down the pen. “So, nothing,” ${boss} said. You said it was more complicated than that. It wasn’t.`,
            out: "sacked",
            mood: -12,
            did: "nothing:caught",
          },
        ],
        truth: [
          "“Nothing,” you say. “It’s lovely”",
          {
            say: `${boss} laughed until ${boss} had to hold on to the desk. Then ${boss} gave you nine people’s jobs. You’re on them now. ${mate} brings you soup.`,
            energy: -20,
            stress: 2,
            standing: 6,
            did: "nothing:caught",
            then: () => {
              delete w.aim;
              delete w.way;
              delete w.since;
            },
          },
        ],
      },
    }),
  },

  // How you work, over years, catches up with you.
  climbed: {
    odds: 0.8,
    yearly: 0.14,
    when: ({ s }) => mainWay(s)?.[0] === "climber",
    scene: ({ s, mate, boss }) => ({
      title: "Table one",
      text: `${boss} has put you on table one for the big dinner. It’s the table everybody looks at. ${mate} is on table nineteen, by the kitchen door, with an empty chair that’s got your name on it. ${mate} wrote the card weeks ago.`,
      answers: {
        one: [
          "Sit at table one",
          {
            say: `You sat between a director and a director’s knee. Every time the kitchen door swung you could see ${mate}, laughing. They’d put a coat on your chair.`,
            standing: 12,
            nod: true,
            mate: -18,
            spark: -8,
            did: ["table one", "MATE"],
          },
        ],
        nineteen: [
          "Take your plate to nineteen",
          {
            say: `You carried your plate the whole length of the room. It took about a year. ${mate} moved the coat without looking up and said, “You’re late.”`,
            standing: -8,
            mate: 25,
            spark: 16,
            mood: 12,
            did: ["nineteen", "MATE"],
          },
        ],
      },
    }),
  },
  saintly: {
    odds: 0.8,
    yearly: 0.16,
    when: ({ s }) => mainWay(s)?.[0] === "saint",
    scene: ({ s, mate, boss, rival }) => ({
      title: "Could you just",
      text: `It’s your day off. ${boss} has rung to ask if you could just. ${mate} has rung to ask if you’d mind. ${rival} has rung, crying, and it’s about a photocopier. You’ve got eleven people’s birthdays in your phone. It was yours on Tuesday.`,
      answers: {
        just: [
          "Go in",
          {
            say: `You went in. You did all of it. On the way out you found a cake in the bin that had been for somebody else, and it was still good.`,
            energy: -20,
            standing: 10,
            mate: 8,
            rival: 10,
            stress: 2,
            mood: -6,
            did: "could you just",
          },
        ],
        off: [
          "Put the phone in the fridge",
          {
            say: `You put it in the fridge and had a bath. Nobody died. On Monday they’d all done it themselves, badly, and there was a card. It said “Sorry”. Forty people had signed it, including the photocopier man.`,
            energy: 15,
            mood: 16,
            spark: 14,
            stress: -2,
            did: "the fridge",
          },
        ],
      },
    }),
  },
  snaked: {
    odds: 0.85,
    yearly: 0.18,
    when: ({ s, w }) => (w.years.snake ?? 0) >= 4 && !!who(s, "mate"),
    scene: ({ s, mate, rival, boss, able }) => ({
      title: "They’ve all been given the same secret",
      text: `You told ${mate} one thing, ${rival} another and ${boss} a third. They’ve just been stuck in the lift together for two hours. The doors have opened. All three of them are looking at you.`,
      answers: {
        fourth: [
          "Tell them a fourth thing",
          able(42),
          {
            say: `It was the best thing you’ve ever made up. It explained everything. ${mate} apologised. You had to write it down afterwards, in case anybody asks.`,
            standing: 10,
            mood: 12,
            spark: -12,
            did: "the fourth thing",
          },
          {
            say: `You got as far as “the thing is”. ${rival} finished it for you. ${rival} did your voice.`,
            out: "sacked",
            shunned: 2,
            mood: -16,
            did: "the lift",
          },
        ],
        stairs: [
          "Go down the stairs, quite fast",
          {
            say: `You took a week’s leave from the bottom of the stairs. When you came back your desk faced the wall. Nobody tells you anything now, which is fair, and also makes it extremely hard to work.`,
            standing: -20,
            mate: -30,
            rival: -15,
            boss: -20,
            did: "the lift",
          },
        ],
        sorry: [
          "Tell them the truth, in order",
          {
            say: `It took as long as the lift had. ${mate} had to sit down. When you’d finished, ${boss} said, “Is that all of it?” and you said there was one about the raffle. You’ve felt lighter since. You’ve also felt watched.`,
            standing: -12,
            spark: 20,
            mate: -8,
            did: "came clean",
            then: () => {
              s.working!.way = "craft";
              s.working!.since = s.age;
            },
          },
        ],
      },
    }),
  },
  lived: {
    odds: 0.85,
    yearly: 0.2,
    when: ({ s, w }) => (w.years.workaholic ?? 0) >= 4 && s.age < 63,
    scene: ({ s, partner, boss, friend, mate }) => ({
      title: "The cleaner knows your birthday",
      text: `It’s ten at night. The cleaner has brought you a cupcake with a candle in it, because it’s your birthday, and she’s the only one who’s here. ${
        partner
          ? `There are four messages from ${partner}. The last one just says “ok”.`
          : `There’s a message from ${friend}, from March.`
      } ${boss} has just emailed. It says “quick one”.`,
      answers: {
        quick: [
          "Do the quick one",
          {
            say: `It was done by two. ${boss} said “great”, with no capital. The cleaner had left the other half of the cupcake, under a cup, so it wouldn’t dry out.`,
            standing: 12,
            cash: 2000,
            stress: 2,
            partner: -12,
            friend: -8,
            mood: -8,
            did: "quick one",
          },
        ],
        home: [
          "Share the cupcake and go home",
          {
            say: partner
              ? `Her name’s Marisol, and it’s hers next week. You got in at eleven. ${partner} was still up, with the lights off and a whole cake. You’re trying to be in for dinner. ${mate} has started a chart.`
              : `Her name’s Marisol, and it’s hers next week. You rang ${friend} from the bus. It was late, and they were pleased, and you talked until the bus terminated.`,
            mood: 14,
            spark: 14,
            stress: -3,
            partner: 14,
            friend: 10,
            standing: -5,
            did: "Marisol",
            then: () => {
              delete s.working!.way;
              delete s.working!.since;
            },
          },
        ],
      },
    }),
  },
  crafted: {
    odds: 0.8,
    yearly: 0.14,
    when: ({ s }) => mainWay(s)?.[0] === "craft",
    scene: ({ s, boss, kid, has, rival }) => ({
      title: "Someone has noticed",
      text: `A stranger has come in and asked who did it. She’s got a photo of something you did nine years ago, on a Wednesday, that nobody’s ever mentioned. She’s been going round the country looking at them. “It’s the back,” she says. “Nobody does the back.” ${boss} has no idea what she’s talking about.`,
      answers: {
        show: [
          "Show her the rest",
          {
            say: `You showed her all of it. It took until dark. She only said “yes”, now and then. ${rival} says you floated for a month.`,
            mood: 22,
            spark: 28,
            skill: 3,
            did: "the back",
          },
        ],
        pass: [
          has("kid")
            ? `Say ${kid} does the backs now`
            : "Say anybody would have",
          {
            say: has("kid")
              ? `${kid} went red to the elbows. That night you went past the workshop, and the light was on. ${kid} was redoing a back.`
              : "“No,” she said. “They wouldn’t.” She left you the photo.",
            mood: 14,
            spark: 18,
            kid: 25,
            did: "the back",
            then: () => {
              if (!who(s, "kid") && s.age < 60) hire(s, "kid");
            },
          },
        ],
      },
    }),
  },
  hopped: {
    odds: 0.8,
    yearly: 0.2,
    when: ({ s, w }) => (w.years.hopper ?? 0) >= 6 && s.age < 63,
    scene: ({ s, boss, liked }) => ({
      title: "You’ve worked here before",
      text: `It’s your first day. ${boss} is showing you round. Here’s the kitchen, here are the toilets, and here, on the wall, is a photo from a Christmas party nine years ago, with you in it, in a hat. You’ve worked here before. You’d forgotten. So had they.`,
      answers: {
        hat: [
          "Say nothing and stand in front of the photo",
          liked(60),
          {
            say: "You stood in front of it for most of the first week. On the Friday you took it home. There’s a pale square now, and people think that it’s art.",
            mood: 14,
            did: "the hat",
          },
          {
            say: `“That’s funny,” said ${boss}. They’ve still got your file. It says why you left.`,
            standing: -14,
            mood: -8,
            did: "the hat",
          },
        ],
        stay: [
          "Take it as a sign, and stay put for once",
          {
            say: `You bought a plant. You’ve never had a plant at work. It’s called Desk. ${boss} waters it when you’re ill.`,
            spark: 16,
            mood: 10,
            boss: 12,
            standing: 6,
            did: "the plant",
            then: () => {
              delete s.working!.way;
              delete s.working!.since;
            },
          },
        ],
      },
    }),
  },
  repped: {
    odds: 0.85,
    yearly: 0.2,
    when: ({ w }) => (w.years.union ?? 0) >= 3,
    scene: ({ s, boss, rival, mate, able }) => ({
      title: `${rival} needs a rep`,
      text: `There’s a hearing at three. Somebody’s been accused of taking a kettle. They’re entitled to have the union rep sit next to them, and that’s you, and it’s ${rival}. ${rival} has voted against every strike, called you “Comrade Clipboard” and definitely took the kettle.`,
      answers: {
        best: [
          "Do it properly",
          able(60),
          {
            say: `You found rule 44. It’s about kettles. It’s from 1961. ${boss} read it twice and had to let ${rival} off with an apology and the kettle. ${rival} joined the union the same day and is now unbearable about it.`,
            standing: 6,
            rival: 40,
            mate: 6,
            spark: 14,
            mood: 14,
            did: ["the kettle", "RIVAL"],
          },
          {
            say: `You did it properly. It was an extremely good defence. Then the kettle whistled, in ${rival}’s bag.`,
            rival: 20,
            mood: 8,
            did: ["the kettle", "RIVAL"],
            then: () => part(s, "rival", "sacked"),
          },
        ],
        sit: [
          "Sit next to them. Say nothing. You’re only required to sit",
          {
            say: `You sat. Rule 9 says that you have to be “present”. ${rival} turned round once to look at you. ${mate} says that everybody would’ve done the same. Nobody’s asked you to be their rep since.`,
            spark: -16,
            mate: -10,
            standing: 6,
            did: ["sat there", "RIVAL"],
            next: ["sued", 4],
            then: () => part(s, "rival", "sacked"),
          },
        ],
      },
    }),
  },
};
