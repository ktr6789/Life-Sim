import type { Life } from "../life";
import { a, bet, type Story } from "./events";
import {
  befriend,
  canHate,
  circle,
  dead,
  did,
  hate,
  near,
  nextFoe,
  old,
  onTerms,
  percent,
  settle,
  type Foe,
} from "./state";

// What the next enemy will be called, before you’ve admitted that’s what they are.
const coming = (s: Life) => {
  const name = nextFoe(s)!;
  return { name, n: name.split(" ")[0] };
};
const free = (s: Life) => canHate(s);
const old5 = (e: Foe, s: Life) => s.age - e.since;
const how = (e: Foe) =>
  ({
    space: "the parking space",
    job: "the job",
    envy: "the curtains",
    lover: "what was said",
    betray: "the end of a friendship",
    crime: "the statement",
  })[e.why];

export const foeStories: Record<string, Story> = {
  "f-space": {
    ages: [21, 82],
    odds: 0.5,
    yearly: 0.14,
    when: free,
    scene: (s) => {
      const { name, n } = coming(s);
      return {
        title: "The space outside your building",
        text: `It’s your space. It hasn’t got your name on it. ${name} is in it. ${name} moved in on Monday and has now been in it for four days, at an angle, so that it’s really two. When you knocked, ${n} looked past you at the car, fondly, and said, “Is it?”`,
        answers: {
          cone: a(
            "Buy a traffic cone",
            {
              cost: 30,
              cheer: 9,
              deed: "cone",
              name,
              do: () => void hate(s, "space"),
            },
            `You put the cone out at five in the morning. By six there was a car on it. That’s how it began. It cost $30. You’ll add up the rest later, one day, on a bench, and go quite pale.`,
          ),
          note: a(
            "Leave a polite note",
            {
              cheer: 3,
              deed: "polite note",
              name,
              do: () => void hate(s, "space"),
            },
            `${n} sent it back with the grammar corrected. ${n} was right about the comma. You’ve never forgiven either of them.`,
          ),
          walk: a(
            "Park round the corner and let it go",
            { cheer: 2, shape: 2 },
            `It’s ninety metres. You counted. You think about ${n} for all ninety of them, and then you’re home, and you don’t. Some people would call that winning.`,
          ),
        },
      };
    },
  },
  "f-job": {
    ages: [22, 62],
    odds: 0.55,
    yearly: 0.16,
    when: (s) => free(s) && s.pay > 0,
    scene: (s) => {
      const { name, n } = coming(s);
      return {
        title: "They’ve given it to somebody else",
        text: `You were promised it. There was a handshake. There was very nearly a cake. It’s gone to ${name}, who started in April and used your slide. It’s still got your initials in the corner. “No hard feelings,” says ${n}, holding out a hand, with the other already on your stapler.`,
        answers: {
          war: a(
            "Shake it, and remember it",
            {
              cheer: 4,
              deed: "handshake",
              name,
              do: () => void hate(s, "job"),
            },
            `You held on a moment too long. ${n} noticed. You went back to your desk and opened a new document and called it “N”, for “notes”. It’s got page numbers.`,
          ),
          say: bet(
            "Point out the initials, in front of everybody",
            50,
            {},
            [
              {
                cash: 1800,
                cheer: 12,
                deed: "initials",
                name,
                do: () => {
                  hate(s, "job").score = 62;
                },
              },
              `There was a hush. There was a meeting. You got $1,800 and an apology in the passive voice. ${n} got the job anyway. ${n} looks at you now the way you look at a wasp on a window.`,
            ],
            [
              {
                cheer: -10,
                deed: "initials",
                name,
                do: () => {
                  hate(s, "job").score = 36;
                },
              },
              `They’re also ${n}’s initials. You’d not thought of that. Neither, it was clear from ${n}’s face, had ${n}, until just then.`,
            ],
          ),
          go: a(
            "Say well done, and mean about half of it",
            { cheer: -3 },
            `${n} was so relieved that ${n} told you the pay. It wasn’t much more than yours, and there was a lot more shouting. You’ve still got the stapler. You went back for it.`,
          ),
        },
      };
    },
  },
  "f-envy": {
    ages: [26, 74],
    odds: 0.45,
    yearly: 0.12,
    when: free,
    scene: (s) => {
      const { name, n } = coming(s);
      return {
        title: "Somebody’s got your life",
        text: `${name} has your haircut, but on purpose. ${n} has a house like the one you drew when you were nine. ${n} runs. ${n} remembers your birthday. People say, “You’d love ${n},” and then tell you why, at length. You’ve met ${n} six times. Each time, ${n} has been warm, generous and interested in you. You can’t stand it.`,
        answers: {
          hate: a(
            "Give in, and hate them properly",
            {
              cheer: 7,
              lone: 4,
              deed: "gave in",
              name,
              do: () => void hate(s, "envy"),
            },
            `It was like taking off a tight shoe. You’ve got a hobby now. You found an old photo of ${n} with a really terrible fringe, and it kept you going until the weekend.`,
          ),
          near: a(
            onTerms(s) ? `Confess to ${old(s).name}` : null,
            { cheer: 8, old: 6, lone: -5 },
            `“Oh, thank God,” said ${old(s).name}. “I thought it was only me.” You did ${n} for two hours, with the walk and the warm interested face. It left you feeling dreadful and about ten years younger.`,
          ),
          copy: a(
            "Take up running",
            { shape: 6, tire: 10, cheer: 2 },
            `You ran. ${n} caught you up by the pond and said how brilliant you were doing. You ran faster, to get away. You’re really quite fit now.`,
          ),
        },
      };
    },
  },
  "f-lover": {
    ages: [21, 70],
    odds: 0.5,
    yearly: 0.14,
    when: (s) => free(s) && s.dating,
    scene: (s) => {
      const { name, n } = coming(s);
      const p = s.people.peer.name;
      return {
        title: "Just thought you ought to know",
        text: `Somebody has sent ${p} a letter about you. It’s typed. It’s about the thing at the wedding. It’s mostly true. ${p} has read it twice and has asked you to sit down. It’s signed “a well-wisher”, but only ${name} spells “regretably” like that.`,
        answers: {
          both: a(
            `Tell ${p} the rest of it yourself`,
            {
              peer: 6,
              cheer: -4,
              deed: "regretably",
              name,
              do: () => void hate(s, "lover"),
            },
            `You said there’d been a horse as well. ${p} hadn’t known about the horse. It took until two in the morning and in the end it was ${p} who said, “Right. What do we do about ${n}?”`,
          ),
          deny: bet(
            "Deny it, all of it",
            44,
            {},
            [
              {
                cheer: 2,
                deed: "regretably",
                name,
                do: () => void hate(s, "lover"),
              },
              `${p} believed you. It was awful. You’d been so ready not to be believed. You’ve saved some of what you’d have felt about yourself, and you’re spending it on ${n}.`,
            ],
            [
              {
                peer: -18,
                cheer: -10,
                deed: "regretably",
                name,
                do: () => {
                  hate(s, "lover").score = 34;
                },
              },
              `There was a second page. It had a photograph on it. ${p} slid it across the table without saying anything, and it was, you had to admit, a very good likeness of the horse.`,
            ],
          ),
          correct: a(
            "Correct the spelling and send it back",
            { cheer: 8, peer: -4 },
            `You used a red pen. Seven out of ten. ${n} has never written again, and crosses the road when you’re carrying a bag of any kind.`,
          ),
        },
      };
    },
  },
  "f-crime": {
    ages: [20, 78],
    odds: 0.8,
    yearly: 0.25,
    when: (s) => free(s) && (s.crime?.jobs ?? 0) >= 2,
    scene: (s) => {
      const { name, n } = coming(s);
      return {
        title: "Somebody’s being helpful",
        text: `The police had your name before you’d got your gloves off. It’s ${name}, from the corner shop, who sees everything, and has a notebook, and waves the notebook at you. “I’m not frightened of you,” says ${n}. It’s true. It’s the first time anybody’s ever said that to you and it’s been true.`,
        answers: {
          war: a(
            "Smile, and buy a paper",
            {
              cheer: 3,
              deed: "notebook",
              name,
              do: () => {
                hate(s, "crime");
                if (s.crime) s.crime.heat = Math.min(100, s.crime.heat + 6);
              },
            },
            `You bought a paper. ${n} wrote down which. The police know you do the crossword now. It’s going to be a long one, this. You can tell from the size of the notebook.`,
          ),
          pay: a(
            "Ask what it would cost for them to look the other way",
            {
              cost: 2000,
              cheer: -3,
              do: () => {
                if (s.crime) s.crime.heat = Math.max(0, s.crime.heat - 10);
              },
            },
            `${n} took the $2,000 and gave it to the lifeboats, in your name, with a plaque. The police don’t know what to make of you now. Nor do the lifeboats.`,
          ),
          stop: a(
            "Use another street",
            { cheer: -2 },
            `You use another street. It’s a worse street. You’ve been moved on by a person in a tabard, with a biro.`,
          ),
        },
      };
    },
  },
  "f-wedding": {
    foe: true,
    ages: [22, 84],
    odds: 0.8,
    yearly: 0.25,
    scene: (s, { en }) => ({
      title: `You’re on table six. So is ${en}`,
      text: `Somebody made a seating plan who either didn’t know or knew exactly. There’s one empty chair, and it’s between you and ${en}. The bride has asked, with her eyes, for one day. ${en} has already moved your name card to face the wall. The band’s starting.`,
      answers: {
        dance: bet(
          `Ask ${en} to dance`,
          40,
          {},
          [
            { heat: -22, cheer: 12, deed: "danced" },
            `${en} was so surprised that ${en} said yes. You hissed at each other through the whole of a slow one. People cried, it looked so lovely. ${en} leads. You might’ve known.`,
          ],
          [
            { heat: 14, score: -8, cheer: -7, deed: "cake fight" },
            `${en} said yes, danced you backwards as far as the cake, and let go.`,
          ],
        ),
        speech: a(
          "Offer to say a few words",
          { heat: 16, score: 14, cheer: 10, deed: "table six speech" },
          `You told a story about somebody, naming nobody, and by the end the whole room was looking at ${en}. The bride hasn’t rung since. It was worth it. You’ve told yourself so on several evenings.`,
        ),
        truce: a(
          "Turn your own card to the wall as well",
          { heat: -10, cheer: 4, lone: -3 },
          `So there were two people with no names. ${en} passed you the salt without being asked. You didn’t say thank you. But you passed it back.`,
        ),
      },
    }),
  },
  "f-plea": {
    foe: true,
    ages: [24, 86],
    odds: 0.7,
    yearly: 0.22,
    scene: (s, { e, en }) => ({
      title: "Please could you stop",
      text: `It’s ${en}’s sister. She’s come without telling anybody. ${en} isn’t sleeping. ${en} has a board, with string on it, and you’re in the middle, in a photo you didn’t know existed. “I don’t care who started it,” she says. “I know it was ${how(e)}. I just want to have dinner with my own family and talk about something that isn’t you.”`,
      answers: {
        stop: a(
          "Say you’ll stop if they will",
          { heat: -26, cheer: 3, deed: "said stop" },
          `She shook your hand with both of hers. It was very quiet for months. You kept starting to do something about ${en} and finding you’d promised. You hadn’t realised how many of your evenings had been ${en}’s.`,
        ),
        board: a(
          "Ask what else is on the board",
          { heat: 8, score: 10, cheer: 7, deed: "the board" },
          `She told you. She’d been wanting to tell someone. There’s a whole section on your bins. You went home feeling famous, and bought some string.`,
        ),
        dinner: bet(
          "Ask if you can come to dinner",
          36,
          {},
          [
            { heat: -30, cheer: 8, lone: -5, deed: "came to dinner" },
            `You came with a pudding. ${en} opened the door, looked at you, looked at the pudding, and said, “Is that lemon?” That was all anybody said for the first hour. It was lemon. There was only one slice left.`,
          ],
          [
            { heat: 10, cheer: -5 },
            `${en} opened the door, took the pudding, and closed the door.`,
          ],
        ),
      },
    }),
  },
  "f-court": {
    foe: true,
    ages: [24, 86],
    odds: 0.8,
    yearly: 0.3,
    when: (s) => (s.friends?.foes.at(-1)?.heat ?? 0) >= 40 && s.cash >= 500,
    scene: (s, { e, en }) => {
      const odds = percent(
        38 + (e.score - 50) / 2 + (s.cash >= 50000 ? 12 : 0),
      );
      return {
        title: `${en} v you`,
        text: `It’s a real court, with a crest. ${en} is suing you over ${how(e)}, and also over a hedge, a cat and the word “allegedly”. The judge has read all four hundred pages and looks like somebody who once had hopes. ${en}’s side of the room has a model of your street. It’s to scale. There’s a little you.`,
        answers: {
          fight: bet(
            "Fight it, all the way",
            odds,
            { cost: 6000 },
            [
              {
                cash: 22000,
                score: 30,
                cheer: 18,
                deed: "won in court",
                do: () => settle(s, "court"),
              },
              `You won. The judge gave you $22,000, and said that in thirty years she’d never met two people who deserved each other more. ${en} has to stay forty metres away. You sleep like a child. You’ve kept the little you.`,
            ],
            [
              {
                cash: -9000,
                score: -30,
                cheer: -18,
                deed: "lost in court",
                do: () => settle(s, "court"),
              },
              `You lost, and it was $9,000 more, and you’re not allowed to say the word “hedge” in public. ${en} was very gracious. It was the cruellest thing they’ve ever done to you.`,
            ],
          ),
          settle: a(
            "Settle in the corridor",
            { cost: 4000, heat: -30, score: -6, cheer: -2, deed: "settled" },
            `It cost $4,000. You signed on a radiator. “I’d have taken two,” said ${en}. “I’d have paid eight,” you said. It’s the most honest conversation you’ve ever had with anyone.`,
          ),
          self: bet(
            "Defend yourself, with a folder",
            odds - 14,
            {},
            [
              {
                cash: 5000,
                score: 26,
                cheer: 22,
                deed: "won in court",
                do: () => settle(s, "court"),
              },
              `You called the cat. It was carried in, and it walked across the whole room and sat on you. The judge had to go out. You got $5,000 and a round of applause from the ushers.`,
            ],
            [
              {
                cash: -7000,
                score: -20,
                cheer: -12,
                deed: "lost in court",
                do: () => settle(s, "court"),
              },
              `You objected to your own question. It was sustained. It cost you $7,000. There’s a transcript. They use it at the law school.`,
            ],
          ),
        },
      };
    },
  },
  "f-cake": {
    foe: true,
    ages: [23, 90],
    places: ["home", "care"],
    odds: 0.7,
    yearly: 0.24,
    scene: (s, { en }) => ({
      title: `${en} has sent you a cake`,
      text: `It came by courier. It’s got your name on it, spelled right, and the right number of candles. There’s a card. “Many happy returns. ${en}.” That’s all. You’ve held it up to the light. You’ve sniffed it. ${near(s)[0] ? `${near(s)[0].name} says to ring somebody.` : "You’ve had it on the balcony for two days."} It smells absolutely wonderful.`,
      answers: {
        eat: bet(
          "Eat it",
          62,
          {},
          [
            { heat: -14, cheer: 12, deed: "ate the cake" },
            `It was a cake. It was only a cake. You ate it standing up, slice after slice, waiting for whatever it was, and it never came, and it’s bothered you more than anything ${en} has ever done.`,
          ],
          [
            { heat: 12, score: -8, shape: -4, cheer: -8, deed: "ate the cake" },
            `It was all right until the third layer. Then you were in the bathroom from Sunday until about Tuesday, and at one point, through the wall, you were sure you heard a party horn.`,
          ],
        ),
        back: a(
          "Send it back with one slice missing",
          { cost: 25, heat: 4, score: 8, cheer: 9, deed: "one slice" },
          `They’ll never know. Did you eat it? Did somebody else? Is somebody ill? You’ve heard that ${en} rang two hospitals. It was, for the price of a courier, exquisite.`,
        ),
        thank: a(
          "Write a thank you card, and mean it",
          { heat: -20, cheer: 3, deed: "thank you card" },
          `You wrote four of them. In the end it just said, “It was a lovely cake.” There was no answer. But somebody took your bins in on the Wednesday, and it wasn’t next door.`,
        ),
      },
    }),
  },
  "f-mirror": {
    foe: true,
    ages: [28, 88],
    places: ["home", "care"],
    odds: 0.8,
    yearly: 0.22,
    when: (s) => circle(s).length > 0,
    scene: (s, { e, en }) => {
      const pal = circle(s)[0].name;
      const spent = e.cost;
      return {
        title: "You’d get on, you know",
        text: `${pal} has said it. ${pal} hadn’t meant to. You’d been going for forty minutes about ${en}, with the voice, and ${pal} said, “You know who you sound like?” and then looked at the exit. ${spent >= 1000 ? `You’ve spent $${spent.toLocaleString("en-AU")} on ${en}. You’ve never spent that on ${pal}.` : `You know what ${en} has for breakfast. You don’t know what ${pal} has.`} Nobody’s said anything for a while.`,
        answers: {
          think: a(
            "Think about it, on the way home",
            { heat: -20, cheer: -3, lone: -3, deed: "thought about it" },
            `You both count stairs. You both can’t eat with people watching. You both, you happen to know, cry at the same bit of the same film about a horse. You stood in your hall for some time with one shoe off.`,
          ),
          drop: a(
            `Say what you know about ${pal}`,
            { heat: 6, cheer: -6, lone: 9, all: -8, deed: "turned on them" },
            `You said it, and it was accurate. ${pal} put some money on the table and left. So that’s one fewer. You can hear ${en} not having had to do anything.`,
          ),
          ask: a(
            `Ask ${pal} what they have for breakfast`,
            { all: 9, cheer: 5, heat: -8, lone: -6, deed: "breakfast" },
            `“Toast,” said ${pal}, warily. You asked what on. It went on from there. It was half past one before either of you remembered you’d been talking about anybody else.`,
          ),
        },
      };
    },
  },
  "f-bench": {
    foe: true,
    ages: [35, 94],
    places: ["home", "care"],
    odds: 0.85,
    yearly: 0.25,
    when: (s) => old5(s.friends!.foes.at(-1)!, s) >= 6,
    scene: (s, { e, en }) => ({
      title: `${en}, in a paper gown`,
      text: `You’re both waiting for the same results, on the same bench. ${en} is in a paper gown. It doesn’t do up. It’s ${old5(e, s)} years since ${how(e)}. You’ve imagined ${en} in a great many situations, and several of them had a gown in, and in none of them did ${en} have such thin ankles. “If you laugh,” says ${en}, “I’ll understand.”`,
      answers: {
        forgive: a(
          "Give them your coat",
          {
            cheer: 10,
            lone: -6,
            deed: "the coat over",
            do: () => settle(s, "peace"),
          },
          `${en} put it on. “I’ve hated you since I was young,” said ${en}. “It’s kept me ever so fit.” Your names got called one after the other. It was fine. It was fine for both of you. ${en} posted the coat back, cleaned, with a mint in the pocket.`,
        ),
        friends: bet(
          "Ask what they’re doing afterwards",
          46 - e.heat / 4,
          {},
          [
            {
              cheer: 18,
              lone: -18,
              deed: "best of enemies",
              do: () => befriend(s),
            },
            `You went for soup. It lasted until they put the lights out. Nobody’s ever known you so well. Nobody else has done the reading. ${en} finished your sentences, all of them, correctly, and with footnotes. You’re best friends. It’s been a shock to everyone.`,
          ],
          [
            { cheer: -4, heat: -15 },
            `“Going home,” said ${en}, “to think about this.” ${en} did think about it. You got a letter. It said, “No.” It was signed, though, which they’ve never done before.`,
          ],
        ),
        laugh: a(
          "Laugh",
          {
            score: 20,
            heat: 8,
            cheer: 4,
            lone: 6,
            deed: "laughed at the gown",
          },
          `You laughed. ${en} nodded, as if you’d handed over something that was owed. Then your own name was called, and you stood up, and remembered what you were wearing.`,
        ),
      },
    }),
  },
  "foe-ruin": {
    forced: true,
    foe: true,
    places: ["home", "care"],
    scene: (s, { e, en }) => ({
      title: `${en} has lost everything`,
      text: `It’s in the paper. The house, the firm, the other house. There’s a photo of ${en} on a pavement with a lamp. It’s what you’ve wanted for ${Math.max(1, old5(e, s))} ${old5(e, s) > 1 ? "years" : "year"}. You’ve read it four times. You keep looking at the lamp. ${e.score >= 60 ? "Some of it was you. You could say which parts." : "None of it was you. You find you’re quite hurt."}`,
      answers: {
        drink: a(
          "Open the good bottle",
          {
            cheer: 9,
            lone: 8,
            score: 30,
            deed: "good bottle",
            do: () => settle(s, "ruin"),
          },
          `You’d been saving it for this. It was corked. You drank it anyway, on your own, at the window, and at the bottom of it was the question of what you’d do now, on Thursdays.`,
        ),
        help: a(
          "Send some money, with no name on it",
          {
            cost: 2000,
            cheer: 8,
            heat: -40,
            deed: "no name on it",
            do: () => settle(s, "peace"),
          },
          `$2,000, in a plain envelope. It came back the next day, in a different plain envelope. “I know your sevens,” it said. A week after that, it went out again, and stayed out. Neither of you has ever admitted to any of it.`,
        ),
        lamp: a(
          "Go down there and carry the lamp",
          {
            tire: 10,
            cheer: 12,
            lone: -12,
            deed: "best of enemies",
            do: () => befriend(s),
          },
          `You took one end. It didn’t need two people. “Is this you gloating?” said ${en}. You said you’d thought it would be. You walked eleven streets with that lamp. ${en} had your sofa for a month, and criticised it.`,
        ),
      },
    }),
  },
  "foe-tired": {
    forced: true,
    foe: true,
    places: ["home", "care"],
    scene: (s, { e, en }) => ({
      title: "You forgot to be angry",
      text: `You saw ${en} in the chemist’s, and you’d got as far as the toothpaste before you remembered. You went back to feel it. It wasn’t there. You tried ${how(e)}. You tried the voice. It was like putting your hand in a coat pocket for something you’ve carried for years, and finding the lining.`,
      answers: {
        nod: a(
          "Nod at them",
          { cheer: 9, lone: 3, deed: "nodded", do: () => settle(s, "tired") },
          `${en} nodded back. ${en} had a basket with a hot-water bottle in it, and a tin of soup for one. That was it. That was the whole of the end of it. There ought to have been a bugle.`,
        ),
        stoke: a(
          "Go home and read your notes",
          { heat: 45, cheer: 2, deed: "read the notes" },
          `By page nine you’d got it back. It was a relief. You rang ${en}’s doorbell at three in the morning, and ran. You’re ${s.age}.`,
        ),
        ask: a(
          "Ask if they still feel it",
          {
            cheer: 11,
            lone: -8,
            deed: "the chemist’s",
            do: () => settle(s, "peace"),
          },
          `“Not since about March,” said ${en}. “I didn’t like to say.” You stood by the plasters for a bit. You’ve been to the same number of funerals, it turns out, and mostly the same ones.`,
        ),
      },
    }),
  },
  "foe-dead": {
    forced: true,
    places: ["home", "care", "adrift"],
    when: (s) => did(s, "foe:died") !== undefined,
    scene: (s, { e, en }) => ({
      title: `${en} is dead, and you’ve won`,
      text: `Somebody’s told you, carefully, as though you’d be pleased. You’d thought you would be. You’ve had the outfit picked out for ${Math.max(1, old5(e, s))} ${old5(e, s) > 1 ? "years" : "year"}. You went to the window and looked at where ${en} would be, and wasn’t, and you had something to say about it, and there was only one person who’d have understood how good it was.`,
      answers: {
        go: a(
          "Go to the funeral, and sit at the back",
          { cheer: -4, lone: 4, deed: "went to theirs" },
          `There were ${dead(s).length > 2 ? "eight" : "eleven"} people. The vicar said ${en} was “a determined person”, and you laughed, and so did somebody in the front row, who turned round. It was the sister. She’d kept you a seat. It had a card on it with your name, facing the wall.`,
        ),
        wear: a(
          "Wear the outfit",
          { cheer: 5, lone: 7, deed: "wore the outfit" },
          `It’s yellow. You wore it to the shops. You wore it on the bus. You were going to wear it past the church, and you got as far as the gate, and sat down on the wall in it until everybody had gone home.`,
        ),
        notes: a(
          "Put your notes in with them",
          { cheer: 3, lone: -3, deed: "buried the notes" },
          `All of it, in three carrier bags. The undertaker said it wasn’t the oddest. ${en} had left you something, as it happens. It was ${en}’s notes. They’re better than yours. They go right back. There’s a drawing of you on the first page, laughing.`,
        ),
      },
    }),
  },
};
