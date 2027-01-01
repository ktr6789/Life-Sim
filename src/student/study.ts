import { a, bet, type Context, type Story } from "./events";
import { who } from "./state";

const practice: Record<Context["track"], [string, string, string]> = {
  tech: [
    "Your bridge is made of spaghetti and has to hold up a brick. The brick is in a man’s hand. The man is a famous bridge engineer, and one of his is on the news this week for the wrong reason.",
    "It held. It held the brick, then two, then the famous engineer’s briefcase. He took a photograph of it from underneath, and he didn’t look well.",
    "It went with a noise like a small forest. The brick landed on his foot. He said, “Yes,” in a faraway voice, “that’s how it goes.”",
  ],
  nursing: [
    "The patient is a rubber man called Kelvin. He’s had a heart attack. He’s having it on a trolley with one bad wheel, in front of the whole year, and he’s started to roll.",
    "You brought Kelvin back, jogging alongside. The instructor said that nobody ever had. Kelvin’s been given a small round of applause, and the afternoon off.",
    "You lost Kelvin. He went through the double doors and down the ramp, and he was resuscitated by a man delivering bread.",
  ],
  planning: [
    "You’ve built a model of a new town out of balsa. The mayor has come to look at it. So has a spaniel.",
    "The spaniel lay down across the shopping district and went to sleep. The mayor said it was the first plan he’d seen with a proper park. They’ve built it. There’s a hill shaped like that.",
    "The spaniel ate the hospital. The mayor asked if there was a second hospital. There’d been one, a moment ago.",
  ],
  law: [
    "It’s a practice trial. The accused is a coat stand. You’re defending it. The judge is a real one, retired, who’s been brought in by taxi and thinks that he’s been brought out of retirement.",
    "Not guilty. The judge told the coat stand it left without a stain on its character. It’s been in the lobby ever since, and people nod to it.",
    "He gave it eleven years. He was very hard on it. You asked for bail and he had you taken down as well, and a porter had to.",
  ],
};

// Lectures, exams and the people who mark them.
export const studyStories: Record<string, Story> = {
  wrong: {
    odds: 0.7,
    scene: ({ subject, t }) => ({
      title: "Week seven",
      text: `You’ve been going to the wrong lectures. You’ve got seven weeks of notes, and you’d wondered when they’d get round to ${subject}. It’s Medieval Drainage. You’re top of the class.`,
      answers: {
        stay: a(
          "Stay for the end. It was getting good",
          {
            mark: -7,
            cheer: 8,
            skill: 4,
            deed: "drainage",
            due: ["drains", 19],
          },
          `You stayed. You found out what happened to the monks. ${t} marked you absent for the whole term, and the drainage man gave you a prize.`,
        ),
        swap: a(
          "Catch up on seven weeks in four nights",
          { tire: 20, mark: 5, cheer: -4 },
          "You did it, on coffee and a kind of fury. You know everything about week three. Week four has gone. You can feel the hole where it was.",
        ),
        both: a(
          "Hand in the drainage essay and see if anyone notices",
          { mark: 2, tutor: 6, trouble: 3 },
          `${t} gave it sixty-one, and wrote “refreshing” on it, and “see me about the monks”.`,
        ),
      },
    }),
  },
  group: {
    odds: 0.8,
    scene: ({ r, g, clever, t, ways }) => ({
      title: "Group work",
      text: `There are four of you in the group. ${g} has done the title page. ${r}, who ${ways.r}, has done nothing and has offered to present it. The fourth is a name on an email. It’s due at noon and the only one who’s written a word of it is you.`,
      answers: {
        all: a(
          "Do the whole thing, and let them share it",
          { tire: 20, mark: 8, rival: 4, cheer: -6 },
          `You did all of it. ${r} presented it beautifully, and answered a question with “we struggled with that as a team”. You all got the same mark. The email name turned up, in a blazer.`,
        ),
        names: a(
          "Put only your own name on it",
          { mark: 6, rival: -20, other: -14, name: -5 },
          `You took three names off and printed it. There was a complaint. ${t} asked who’d written page nine, and three people looked at the ceiling.`,
        ),
        sink: bet(
          `Let ${r} present it without telling ${r} what’s in it`,
          clever(50),
          {},
          [
            { mark: 3, rival: -22, name: 8, cheer: 9, deed: "group" },
            `${r} clicked to the first slide, and it was in Welsh. ${r} did eleven minutes on it. You’ll have it for ever, that eleven minutes. Nobody can take it off you.`,
          ],
          [
            { mark: -9, rival: 3 },
            `${r} was superb. ${r} made it up from start to finish, and it was better than what you’d written. ${r} got seventy-four. You got “uneven”.`,
          ],
        ),
      },
    }),
  },
  paper: {
    odds: 0.8,
    scene: ({ clever, subject, h }) => ({
      title: "You may turn over your papers",
      text: `You turned over your paper. You don’t know any of it. You read it again, in case, and it’s got worse. There are three hours to go, and four hundred people are writing. The clock’s got a loud sort of tick, and it seems to be saying your name.`,
      answers: {
        write: bet(
          "Write everything you’ve ever known about anything",
          clever(48),
          {},
          [
            { mark: 7, cheer: 6 },
            "You wrote nineteen pages. There was a good deal in there about your grandmother. They gave you sixty-three, and one of the markers has asked how she is.",
          ],
          [
            { mark: -11, cheer: -8 },
            `Nineteen pages, and at the bottom of the last one a single red word: “No”. ${h} says it’s character-forming. ${h} did well.`,
          ],
        ),
        leave: a(
          "Get up and walk out at eleven minutes past",
          { mark: -16, cheer: 7, name: 10, deed: "walked out" },
          "You put the lid on your pen, thanked the invigilator and went. People think you’d finished. There’s a rumour that you got a hundred. You got nought, and an odd sort of glow about it.",
        ),
        faint: bet(
          "Slide off the chair",
          45,
          {},
          [
            { mark: 3, trouble: 3 },
            "You were carried out by a hockey team. You sat it again in August, on your own, with a fan and a biscuit, and it was a completely different paper.",
          ],
          [
            { mark: -13, name: 4, trouble: 6 },
            `The invigilator had done nineteen years in the ambulance service. She looked down at you and said, “Up you get.” You got up. You still didn’t know any ${subject}.`,
          ],
        ),
      },
    }),
  },
  dawn: {
    odds: 0.75,
    scene: ({ g, clever }) => ({
      title: "Four in the morning",
      text: `Three thousand words by nine. You’ve got a title. The title’s good. ${g} has come in with a cup of tea and something in a twist of paper that “everyone’s having”, which would see you through until Thursday.`,
      answers: {
        tea: bet(
          "Have the tea",
          clever(56),
          { tire: 15 },
          [
            { mark: 7, other: 4 },
            "You finished at 8.51 and ran. You don’t know what you wrote. It had the word “moreover” in it fourteen times. It’s the best thing you’ve ever done, and it frightens you a bit.",
          ],
          [
            { mark: -7, cheer: -4 },
            "You put your head down for one minute. When you picked it up there was a keyboard on it, and forty pages of the letter g. You handed them in.",
          ],
        ),
        paper: a(
          "Have what everyone’s having",
          { mark: 9, shape: -9, cheer: -5, trouble: 6 },
          "You wrote eleven thousand words, cleaned the oven and rang somebody you hadn’t spoken to since school. You got a very good mark. Your hands were odd for a week. On the Sunday you cried at an advert for grout.",
        ),
        bed: a(
          "Go to bed",
          { mark: -9, cheer: 4, shape: 3 },
          "You slept for eight hours. You handed in a title. They gave it four, and wrote “good title”.",
        ),
      },
    }),
  },
  seminar: {
    odds: 0.7,
    scene: ({ t, r, ways }) => ({
      title: "Nobody’s read it",
      text: `Nine people round a table and none of them has read the book. ${t}, who ${ways.t}, has worked this out, and has sat back to enjoy it. It’s been silent for four minutes. ${r} is turning pages with great feeling. The book’s upside down.`,
      answers: {
        bluff: bet(
          "Say that you found it “problematic, in the best sense”",
          54,
          {},
          [
            { mark: 5, name: 5, tutor: 6 },
            `It ran for an hour on that. ${r} agreed with you, and then disagreed with you. At the end ${t} said it was the best class in years, and that there’s no such book.`,
          ],
          [
            { mark: -5, tutor: -8 },
            `“In what way?” said ${t}. You said, “In the way that it’s written.” “Which way’s that?” You said, “Down.” It’s been put on a mug in the staff room.`,
          ],
        ),
        own: a(
          "Say that you haven’t read it",
          { tutor: 11, name: -2, deed: "honest" },
          `There was a sort of gasp. ${t} took off a pair of glasses you’d never seen come off. “Finally,” said ${t}, and gave you a different book, to keep.`,
        ),
        wait: a(
          "Outlast them",
          { cheer: 2, skill: 1 },
          "You all sat there for fifty minutes. It got quite peaceful. Somebody knitted. You’ve been closer to those eight people than to most of the ones you’ve talked to.",
        ),
      },
    }),
  },
  manuscript: {
    odds: 0.7,
    when: (c) => c.bond("tutor") >= 30,
    scene: ({ t, clever }) => ({
      title: "Shut the door, would you",
      text: `${t} has been crying. There’s been a letter from a solicitor, and nine hundred pages have come back from a publisher with a compliments slip. ${t} pushes the nine hundred pages across the desk. “Be honest,” says ${t}. It’s a novel. There’s a horse in it who narrates.`,
      answers: {
        lie: a(
          "Say that you couldn’t put it down",
          {
            tutor: 20,
            mark: 5,
            trouble: 2,
            deed: "horse novel",
            who: t,
            due: ["novel", 14],
          },
          `${t} held your hand for quite a long time. You’ve been marked with great tenderness ever since. There’s going to be a sequel, and you’re in it, as a mare.`,
        ),
        truth: bet(
          "Say that it’s the horse",
          50,
          {},
          [
            {
              tutor: 16,
              skill: 5,
              deed: "horse cut",
              who: t,
              due: ["novel", 14],
            },
            `${t} went very white, and then took out a pencil. “Without the horse,” said ${t}. You were there until ten at night, taking out a horse.`,
          ],
          [
            { tutor: -26, mark: -8 },
            `“I see,” said ${t}. You’d never had an essay back with that many commas circled.`,
          ],
        ),
        run: a(
          "Say you’ve got a dentist",
          { tutor: -7, cheer: 1 },
          `You backed out with a hand over one cheek. ${t} has asked after your teeth every week since, and there’s a look that goes with it.`,
        ),
      },
    }),
  },
  copied: {
    odds: 0.75,
    scene: ({ r, rival, t, clever }) => ({
      title: "You recognise the semicolons",
      text: `${rival} won the essay prize. They’ve pinned it up by the lifts. You read the first line, and you know the second, because you wrote it. It’s yours. It’s yours down to the semicolons. ${r} is standing next to you, reading it too. “It’s good, isn’t it?” says ${r}.`,
      answers: {
        report: bet(
          "Take your draft to the office",
          clever(52),
          {},
          [
            {
              mark: 9,
              rival: -30,
              cash: 400,
              deed: "copied",
              who: rival,
              due: ["ashes", 28],
            },
            `They laid them side by side. You got the prize, which was $400 and a paperweight. ${r} was sent down for a year. ${r}’s father has written to say that he won’t forget it.`,
          ],
          [
            { trouble: 18, rival: -14, cheer: -11 },
            `${r} had a draft as well. It was dated a day before yours. The office thanked you both, and opened a file, and it’s got your name on it.`,
          ],
        ),
        price: a(
          `Tell ${r} what it’s going to cost`,
          {
            cash: 900,
            rival: -12,
            trouble: 6,
            deed: "bought off",
            who: rival,
            due: ["ashes", 28],
          },
          `${r} paid you $900, in an envelope with a crest on it. You had it valued. You’d never been paid for writing before.`,
        ),
        fix: a(
          "Get out a red pen and mark it, there on the wall",
          { name: 9, rival: -10, cheer: 8, tutor: 4 },
          `You gave it fifty-eight, and put “derivative” at the bottom. ${t} stood behind you for a while, and then added a question mark.`,
        ),
      },
    }),
  },
  practice: {
    odds: 0.85,
    scene: ({ track, clever, t }) => ({
      title: "The practical",
      text: practice[track][0],
      answers: {
        go: bet(
          "Go for it",
          clever(52),
          { tire: 10 },
          [
            { mark: 9, name: 5, skill: 5, cheer: 7, deed: "practical" },
            practice[track][1],
          ],
          [{ mark: -5, name: 5, cheer: -2 }, practice[track][2]],
        ),
        sick: a(
          "Say that you’re feeling faint",
          { mark: -8, cheer: -2 },
          `You watched from a chair. Somebody else had your turn and was all right at it. ${t} said it was a pity, and wrote down “chair”.`,
        ),
      },
    }),
  },
  prize: {
    odds: 0.7,
    when: (c) => c.st.mark >= 52,
    scene: ({ r, rival, clever, ways }) => ({
      title: "The Pargeter Prize",
      text: `There’s a prize. It’s $1,000 and your name in gold on a board by the toilets. It’s down to you and ${rival}, who ${ways.r}. There’s an interview tomorrow. ${r} has just asked you, very sweetly, what time it is, because ${r}’s heard that the time’s been changed.`,
      answers: {
        straight: bet(
          "Tell the truth, and beat them fairly",
          clever(44),
          { tire: 10 },
          [
            { cash: 1000, mark: 6, rival: 3, deed: "prize" },
            `You won. ${r} shook your hand, and held it slightly too long, and said “well played”, and it hadn’t been a game until then.`,
          ],
          [
            { rival: 5, cheer: -7 },
            `${r} won, and mentioned you in the speech. “Without whom,” said ${r}. You’ve gone over that “without whom” a good deal.`,
          ],
        ),
        late: a(
          "Say it’s been moved to four o’clock",
          {
            cash: 1000,
            rival: -32,
            trouble: 5,
            cheer: -5,
            deed: "prize",
          },
          `${r} came at four, in a suit. You’d had the $1,000 since eleven. ${r} looked at the empty room and then at you, and didn’t say anything at all. You go to a different toilet now.`,
        ),
        withdraw: a(
          "Drop out of it and go to the beach",
          { cheer: 9, mark: -2, rival: 6 },
          `You had chips. ${r} won it unopposed, and by all accounts was furious.`,
        ),
      },
    }),
  },
  dinner: {
    odds: 0.45,
    ages: [18, 30],
    scene: ({ h }) => ({
      title: "Dinner, again",
      text: `Dr Loomis teaches the course you need. Dr Loomis has asked you to dinner again, “to go through the essay”. The first time there was no essay. There were candles. ${h} says the same thing happened to somebody last year, and that somebody isn’t here any more. Dr Loomis is.`,
      answers: {
        report: bet(
          "Report it, with dates",
          45,
          {},
          [
            {
              name: 5,
              cheer: 4,
              trouble: -5,
              deed: "loomis",
              due: ["loomis", 17],
            },
            "Eleven others came forward in a week. One of them was fifty. Dr Loomis is “spending more time with family”. You got a form to say how satisfied you’d been with the process, one to five.",
          ],
          [
            { mark: -8, cheer: -13, deed: "loomis quiet", due: ["loomis", 17] },
            "They thanked you for your courage and moved you to another class. Dr Loomis was given a prize for teaching. You’d been asked to sign something, and you’ve kept your copy.",
          ],
        ),
        move: a(
          "Drop the course, and tell anyone who’ll listen why",
          { mark: -5, name: 4, deed: "loomis quiet", due: ["loomis", 17] },
          "You wrote it on the wall of the third-floor toilets, small. When you went back in June there were nine more underneath, in different pens.",
        ),
        bring: a(
          `Go, and bring ${h}, and ${h}’s whole rowing team`,
          { mate: 12, name: 7, cheer: 6, mark: -2 },
          "Nine rowers sat down to dinner for two. They ate everything, including the candles. Dr Loomis hasn’t asked again. Dr Loomis has gone back to asking somebody else.",
        ),
      },
    }),
  },
  revenge: {
    odds: 1,
    yearly: 1,
    when: ({ s }) => !!who(s, "tutor")?.was,
    scene: ({ s, t, clever }) => {
      const was = who(s, "tutor")!.was!;
      return {
        title: "You know that clap",
        text: `The professor came in, put down a fountain pen and looked along the rows, and stopped. It’s ${was}. The last time you were a student together you were rivals. Now it’s ${t}, with a chair named after somebody, and you’re in the third row with a new pencil case. ${t} has got the register out. ${t} is taking a very long time over it.`,
        answers: {
          peace: a(
            "Stay behind and say hello",
            { tutor: 22, cheer: 6, deed: "peace", who: was },
            `“I was frightened of you,” said ${t}. You’d been frightened too. You had a coffee. It turned out that neither of you could remember who’d won.`,
          ),
          war: bet(
            "Put your hand up and correct the first slide",
            clever(44),
            {},
            [
              { mark: 8, tutor: -12, name: 9, cheer: 8, deed: "war", who: was },
              `You were right. There was a hum. ${t} went back a slide, and smiled for the first time in twenty years, with nearly all the teeth. “There you are,” said ${t}.`,
            ],
            [
              { mark: -9, tutor: -10, name: 3 },
              `${t} let you finish. Then ${t} clapped, slowly, and said that it was how they clapped.`,
            ],
          ),
          hide: a(
            "Get down behind the person in front",
            { mark: -4, cheer: -3 },
            `You spent the term behind a tall boy called Trevor. In June your essay came back with a tick on it, and “Hello.”`,
          ),
        },
      };
    },
  },
  skint: {
    odds: 0.8,
    when: ({ s }) => s.cash < 6000,
    scene: ({ h, partner, friend }) => ({
      title: "Eleven dollars until Thursday",
      text: `You’ve got eleven dollars, half an onion and a jar with something in it that ${h} says was always that colour. It’s Friday. The card machine in the shop said “declined”, and then, you’re nearly sure, sighed.`,
      answers: {
        event: a(
          "Go to every talk that has a buffet",
          { skill: 4, shape: -3, cheer: 4, deed: "buffets" },
          "You went to six talks in six days, and ate at all of them. You’ve got four canapés in a sock, and you know a great deal about the future of zinc.",
        ),
        borrow: a(
          "Put $600 more on the loan",
          { cash: 600, debt: 600, cheer: -2 },
          "It came through in nine seconds, with a picture of a jumping person. You bought a cheese. You’ll be paying for that cheese for a good while.",
        ),
        ring: a(
          `Ring ${partner || friend}`,
          {
            cash: 100,
            old: partner ? 0 : -3,
            peer: partner ? -2 : 0,
            cheer: 2,
          },
          `${partner || friend} sent a hundred, and didn’t ask. Then ${partner || friend} asked. You said that it was for books.`,
        ),
        onion: a(
          "Eat the onion",
          { shape: -5, cheer: -5, mark: 2 },
          "You ate it slowly, like an apple, reading. By Tuesday you’d opened the jar. You don’t talk about the jar.",
        ),
      },
    }),
  },
  gown: {
    at: "final",
    odds: 0.8,
    yearly: 0.8,
    scene: ({ s, st, h, t, subject }) => {
      const how = st.past.at(-1)!.how;
      return {
        title: "Everyone in the hats",
        text:
          (how === "first"
            ? `A first. You’ve got a first in ${subject}. `
            : how === "third"
              ? `A third. You’ve got a third in ${subject}, and a letter saying “congratulations” that sounds surprised. `
              : `It’s a second. It’s exactly in the middle, like a thumb held sideways. `) +
          `There’s a ceremony, and it’s $180 to hire the gown. A man you’ve never seen will shake your hand and say your name wrong.`,
        answers: {
          hire: a(
            "Hire the gown and go up",
            { cost: 180, cheer: 9, deed: "gown", old: 3 },
            `He called you “Joan of Arc”. You don’t know how. Your people stood up at the back, all of them, too early, and shouted. ${s.people.friend.name} has it on film. ${t} winked, or has got something in one eye.`,
          ),
          climb: bet(
            "Make a gown out of bin bags and go up anyway",
            58,
            {},
            [
              { name: 10, cheer: 9, deed: "bin bags" },
              "It rustled. It had a train. The man shook your hand and told you that it was very good quality, and in the official photograph you’re the only one who looks waterproof.",
            ],
            [
              { cheer: -3, name: 6 },
              "You were stopped at the door by a porter, on grounds of drainage. They posted it. It’s got a boot print on it.",
            ],
          ),
          post: a(
            "Have it sent",
            { cheer: -1 },
            `It came in a tube, on a Wednesday. ${h} put the tube on and was a unicorn for a bit. Then you went to work.`,
          ),
        },
      };
    },
  },
  last: {
    at: "final",
    odds: 0.8,
    yearly: 0.8,
    when: ({ s }) =>
      s.student!.deeds.some(
        (d) => d.key.startsWith("lived:") && d.age === s.age,
      ),
    scene: ({ h, g }) => ({
      title: "Boxes in the hall",
      text: `It’s the last night. It’s all in boxes, and there’s a square on the wall where the poster was. ${h} has found your other glove. ${g} is asleep on a roll of carpet. The deposit depends on nobody noticing the door, the oven or the stairs.`,
      answers: {
        swear: a(
          "Swear that you’ll all meet here every year",
          {
            mate: 14,
            other: 12,
            cheer: 5,
            deed: "swore",
            who: h,
            due: ["reunion", 21],
          },
          `You swore on the carpet. ${g} woke up and swore as well, without asking what it was. You met the next year, and it rained, and then there was a year when somebody couldn’t.`,
        ),
        clean: a(
          "Scrub it until dawn and get the money",
          { cash: 500, tire: 15, mate: 3 },
          "You got $500 back. You painted the oven. You didn’t paint inside the oven. You painted the oven shut.",
        ),
        out: a(
          "Slip out before they’re up",
          { mate: -14, other: -10, cheer: -5, deed: "slipped out", who: h },
          `You left your key in the butter. ${h} was at the window when the taxi came. ${h} had one hand up. It could have been a wave, or the curtain.`,
        ),
      },
    }),
  },
  goodbye: {
    at: "final",
    odds: 0.7,
    yearly: 0.7,
    when: (c) => c.bond("tutor") >= 25,
    scene: ({ t, rival, r }) => ({
      title: "A word before you go",
      text: `${t} has asked you in. There’s sherry, in lab beakers. “You could stay on, you know,” says ${t}, looking out at the car park. “Do a doctorate. It’s terrible. I’d recommend it to nobody.” ${rival} was in here before you. There’s still a warm beaker.`,
      answers: {
        flattered: a(
          "Say you’ll think about it",
          { tutor: 12, mark: 3, skill: 2, deed: "asked to stay", who: t },
          `${t} nodded for some time. “They all say that,” said ${t}, “and some of them do.” You were given a reading list. It’s fourteen pages long. It had your name on it, spelled right.`,
        ),
        free: a(
          "Say that you’re never reading another book",
          { cheer: 9, tutor: -4 },
          "You went out into the sun and put your notes in a bin. You went back for them. Then you put them in the bin.",
        ),
        ask: a(
          `Ask if ${r} got the same speech`,
          { tutor: 4, rival: -3, cheer: 3 },
          `“Word for word,” said ${t}. “${r} cried.” You’ve had a good deal of quiet pleasure out of that.`,
        ),
      },
    }),
  },
};
