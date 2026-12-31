import { cast as street } from "../crime/state";
import { familyParents } from "../relationships/shared";
import type { Story } from "./events";
import {
  apart,
  bond,
  cheer,
  coName,
  did,
  hooked,
  lucky,
  percent,
  shift,
  sibling,
  years,
} from "./state";

export const earlyStories: Record<string, Story> = {
  hallway: {
    ages: [0, 1],
    odds: 0.65,
    yearly: 0.55,
    scene: (s, { name }) => ({
      title: "Four in the morning",
      text: `${name} has been crying since one. You’ve tried the song, the other song and the extractor fan. You’re standing in the hall, and you notice you don’t feel anything at all. It’s been like that for a few weeks.`,
      answers: {
        say: [
          "Tell the nurse on Thursday, in those words",
          { cheer: 8, warm: 8, trust: 3 },
          `You said it out loud on Thursday. The nurse shut the door and moved the tissues closer. It took until spring. In April ${name} sneezed and you laughed, and then you had to sit down.`,
        ],
        fine: [
          "Say you’re fine. Everyone’s tired",
          { cheer: -12, warm: -8 },
          "You said you were fine. You said it to the nurse, the neighbour and a man at the chemist. It wore off by itself in the end, and took most of the year with it.",
        ],
        ring: [
          `Ring ${s.people.friend.name}, now, at four in the morning`,
          { cheer: 5, warm: 5 },
          `${s.people.friend.name} came round in a coat over pyjamas and walked ${name} up and down until it was light. You slept for five hours on the bathroom mat. It was the nicest thing anyone had done for you.`,
        ],
      },
    }),
  },
  firstword: {
    ages: [1, 2],
    odds: 0.6,
    yearly: 0.4,
    guests: false,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c);
      return {
        title: "The first word",
        text: `${name} has said a word. You’ve been leaning over the cot for months saying your own. ${name} looked you in the eye and said “bin”.`,
        answers: {
          claim: [
            "Tell everyone it was you",
            { warm: 2, cheer: 5 },
            `You told everyone it was you. ${name} said “bin” at the family lunch, clearly, four times, pointing. You said it was a nickname.`,
          ],
          bin: [
            `Introduce ${name} to the bin`,
            { warm: 7, cheer: 6 },
            `You carried ${name} out to meet it. There was a lot of joy on both sides. For a year you weren’t allowed past a bin without stopping.`,
          ],
          work: [
            "Start flash cards. Tonight",
            { warm: -4, trust: -2, load: 3, deed: "cards" },
            `You bought two hundred cards with pictures on them. ${co ? `${co} found you at midnight, holding up a yak.` : "You held up a yak at midnight, on your own."} ${name} ate the giraffe.`,
          ],
        },
      };
    },
  },
  biter: {
    ages: [2, 4],
    odds: 0.7,
    yearly: 0.3,
    scene: (s, { name }) => ({
      title: "The biter",
      text: `The nursery has a form for it. There’s a small outline of a child, and somebody has put a cross on the left arm. “We don’t say who was bitten,” they tell you. Behind them a boy called Rufus is holding his left arm.`,
      answers: {
        sorry: [
          `Make ${name} say sorry to Rufus`,
          { trust: 3, warm: -1, load: 1 },
          `${name} said sorry to Rufus, very beautifully, and then asked him if it had hurt. You didn’t like how interested ${name} was in the answer.`,
        ],
        why: [
          "Ask what Rufus did first",
          { warm: 5, trust: 4, deed: "defended" },
          `Rufus had taken the good digger. “So,” ${name} said, and spread both hands. You said biting was wrong. You also thought about the digger.`,
        ],
        proud: [
          "Say Rufus should’ve moved his arm",
          { warm: 4, free: 6, cheer: 3, deed: "defended" },
          `You said it as a joke. Nobody at the nursery has made eye contact with you since, and ${name} has been moved to a table on their own. ${name} calls it the office.`,
        ],
      },
    }),
  },
  pocket: {
    ages: [3, 5],
    odds: 0.65,
    yearly: 0.35,
    scene: (s, { name, kid }) => ({
      title: "Mr Pocket",
      text: `${name} has a friend called Mr Pocket. He’s a hundred, he lives behind the boiler and nobody else can see him. “Mr Pocket says ${kid.load > 40 ? "it’s too loud here when you two talk about money" : "you look at your phone when I’m telling you things"},” ${name} says, and goes on eating.`,
      answers: {
        place: [
          "Lay a place for him",
          { warm: 7, trust: 6, deed: "place" },
          `You laid a place. Mr Pocket doesn’t like peas either. He came to dinner for two years, and then one night ${name} said he’d got a job, and passed you his fork.`,
        ],
        ask: [
          "Ask what else Mr Pocket has noticed",
          { trust: 9, load: -5, cheer: -4 },
          "He’d noticed quite a lot. You wrote some of it down. Mr Pocket is a very fair man, and you’ve started putting the phone in a drawer at six.",
        ],
        moved: [
          "Say Mr Pocket has moved to another boiler",
          { warm: -4, trust: -7 },
          `${name} looked at you for a while. “He says he hasn’t,” said ${name}. After that ${name} still laughed behind the boiler sometimes, but stopped when you came in.`,
        ],
      },
    }),
  },
  lost: {
    ages: [3, 6],
    odds: 0.6,
    yearly: 0.25,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c);
      return {
        title: "Eleven minutes",
        text: `You let go to find your ticket, and then ${name} wasn’t there. It was eleven minutes. They’ve just read out a description of ${name} over the ferry terminal speakers, and here ${name} comes, holding a stranger’s hand and a bun.`,
        answers: {
          hold: [
            "Hold on and don’t say anything",
            { warm: 6, trust: 5, deed: "held" },
            `You held on. You held on to ${name}’s hand for about a week, including at dinner. ${name} said it was fine, but could you swap sides.`,
          ],
          shout: [
            "Shout",
            { warm: -7, trust: -7, load: 4, cheer: -5, deed: "shouted" },
            `It came out as shouting. The whole terminal went quiet. ${name} hadn’t been frightened until then. The stranger said, “They were very brave,” and didn’t say it to you.`,
          ],
          bury: [
            co && !apart(s, c)
              ? `Ask ${name} not to tell ${co}`
              : `Agree with ${name} that it never happened`,
            { trust: -3, load: 7, peer: -4, deed: "accomplice" },
            `${name} promised, and told ${co && !apart(s, c) ? co : "the whole of the nursery"} at teatime, in the first sentence, with the bun as evidence.`,
          ],
        },
      };
    },
  },
  fringe: {
    ages: [4, 7],
    odds: 0.55,
    yearly: 0.2,
    scene: (s, { name }) => ({
      title: "The morning of the photograph",
      text: `${name} has cut their own hair with the kitchen scissors. It’s two centimetres long at the front and hasn’t been touched at the back. The school photographer comes at ten.`,
      answers: {
        laugh: [
          "Laugh until you have to hold the sink",
          { warm: -4, trust: -5, cheer: 7, deed: "laughed" },
          `You couldn’t help it. ${name} waited for you to finish. In the photograph ${name} is looking straight at the camera, like someone who’ll remember this.`,
        ],
        level: [
          "Even it up",
          { warm: 1, trust: 1 },
          `You evened it up. Then you evened it up again. ${name} went to school looking like a very small bishop.`,
        ],
        same: [
          "Cut yours to match",
          { warm: 9, trust: 5, cheer: 3 },
          `You cut yours to match, in the same mirror. People at work were kind about it. ${name} told the photographer you were going to be next, and he took one of you both, for nothing.`,
        ],
      },
    }),
  },
  toothbrush: {
    ages: [4, 12],
    odds: 0.85,
    yearly: 0.45,
    when: apart,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c)!;
      return {
        title: "Two toothbrushes",
        text: `${name} keeps a bag packed now. It has a toothbrush and a list in it. The list says what’s allowed at your house and what’s allowed at ${co}’s. ${co} allows more. “Which one’s the real house?” ${name} asks.`,
        answers: {
          both: [
            "Say they both are, and buy a second toothbrush",
            { warm: 4, trust: 6, load: -8 },
            `You bought another toothbrush, the same one in the same green. ${name} unpacked the bag. It took a month, one thing at a time.`,
          ],
          mine: [
            `Say this one is. ${co}’s is just a flat`,
            { warm: 3, trust: -4, load: 9, deed: "poisoned" },
            `${name} nodded and changed something on the list. The next week ${co} rang. “I hear I live in just a flat,” ${co} said.`,
          ],
          match: [
            `Allow everything ${co} allows, and more`,
            { warm: 5, free: 14, cash: -600 },
            `By June ${name} was allowed the television, the good biscuits and the roof. ${co} matched you on the biscuits. ${name} had never known a market like it.`,
          ],
        },
      };
    },
  },
  meeting: {
    ages: [6, 11],
    odds: 0.8,
    yearly: 0.3,
    adrift: true,
    guests: true,
    scene: (s, c) => {
      const { name } = c;
      const seen = s.crime?.rank
        ? "a man behind a fence, waving. You’re not a man. You’re not usually behind a fence."
        : hooked(s)
          ? "somebody asleep on a sofa, with a sun over them."
          : s.dropout
            ? "a rucksack with legs."
            : (s.politics?.role ?? 0) > 0
              ? "a television with your hair."
              : c.kid.style === "push" || c.kid.style === "through"
                ? "a very large mouth, and a stopwatch."
                : s.pay
                  ? "the back of a head, and a laptop."
                  : "somebody standing at a sink with no face.";
      return {
        title: "The small chairs",
        text: `You’ve been asked in to talk about ${name}. You’re on a chair made for a six-year-old. The teacher slides a drawing over. It’s called “My Family”. You’re ${seen} “We’re not worried about ${name},” she says.`,
        answers: {
          listen: [
            "Ask her what she’d do",
            { warm: 8, trust: 6, cheer: -6, load: -5 },
            `She told you, and it wasn’t much. Dinner, mostly. In the summer ${name} drew you again. You had arms this time, and one of them was a normal length.`,
          ],
          blame: [
            `Say ${name}’s always been difficult`,
            { warm: -8, trust: -10, load: 5, deed: "blamed" },
            `You blamed ${name}. ${name} was outside on another small chair, and the door was the kind that has a gap under it.`,
          ],
          art: [
            "Criticise the drawing",
            { warm: -2, trust: -2, cheer: 4 },
            "You said the perspective was off. The teacher wrote something down. It’s in a file, and it’s one word long, and you’ve thought about which word a great deal.",
          ],
        },
      };
    },
  },
  tin: {
    ages: [7, 12],
    odds: 0.75,
    yearly: 0.28,
    adrift: true,
    scene: (s, { name }) => ({
      title: "The tin",
      text: `The school’s charity tin has gone. There was $43 in it. It was for owls. You’ve just found it in ${name}’s wardrobe, and the head teacher is on the phone asking if you know anything about a tin.`,
      answers: {
        lie: [
          "Say you picked it up by mistake",
          { warm: 6, trust: 2, free: 5, deed: "covered" },
          `You said it had got into your bag. The head said that was quite a mistake. ${name} listened from the stairs and learnt something, and you’re not sure it was what you meant.`,
        ],
        march: [
          `Walk ${name} back in with it`,
          { warm: -3, trust: 4, load: 2 },
          `${name} put the tin on the head’s desk and said it all in one breath. On the way home you both had an ice cream and neither of you mentioned why. There’s an owl certificate on the fridge.`,
        ],
        quiet: [
          "Put it back yourself, after dark",
          { warm: 2, trust: 1, cheer: 2, deed: "covered" },
          "You climbed through a school window at nine at night with a tin full of coins. It turns out you can’t do that quietly. The caretaker held the torch for you and said it wasn’t his first.",
        ],
        cut: [
          s.crime ? "Ask why there’s only $43" : null,
          { warm: 5, trust: -3, free: 8, load: 9, deed: "cut" },
          `${name} said the school counts it on Fridays, so you’d want to go on a Thursday. You were halfway through being impressed when you saw your own face in the wardrobe mirror.`,
        ],
      },
    }),
  },
  party: {
    ages: [6, 10],
    odds: 0.55,
    yearly: 0.22,
    scene: (s, { name }) => ({
      title: "Fourteen party bags",
      text: `It’s twenty past three. The party started at two. There’s a cake in the shape of a digger, fourteen party bags in a row and nobody else in the room. ${name} has gone to stand by the window again. “They might’ve got the day wrong,” ${name} says.`,
      answers: {
        hats: [
          "Put on two hats and start the first game",
          { warm: 12, trust: 6, load: -3, deed: "hats" },
          `You played pass the parcel with two people. It goes very fast. ${name} won eleven times, and you ate a digger, and at the end ${name} gave you a party bag and thanked you for coming.`,
        ],
        street: [
          "Knock on every door in the street",
          { warm: 8, cheer: 6, tire: 10 },
          "You came back with a retired bus driver, two students, a woman called Pat and a dog. The bus driver did a handstand. It’s still talked about, on your street, as the good party.",
        ],
        parents: [
          "Ring the other parents, one after another",
          { warm: -2, trust: -3, load: 6, cheer: 3, deed: "raged" },
          `You rang nine of them and you didn’t hold back. ${name} heard all nine. On Monday everybody at school knew that nobody had come, and also about your language.`,
        ],
      },
    }),
  },
  bully: {
    ages: [7, 12],
    odds: 0.6,
    yearly: 0.2,
    guests: true,
    scene: (s, { name, kid }) => ({
      title: "It’s yours",
      text: `There’s a child in ${name}’s class who’s stopped coming in. You’ve read the letter twice, looking for the part where ${name} is the one it’s happening to. It isn’t there. ${name} is the one doing it.`,
      answers: {
        round: [
          `Take ${name} round there, tonight`,
          { warm: -4, trust: 3, load: 3, tire: 10 },
          `A woman opened the door and didn’t ask you in. ${name} said it to the carpet, and then again, to a boy on the stairs. Nobody said it was all right. ${name} was quiet for a long time after that and didn’t do it again.`,
        ],
        why: [
          "Ask where they learnt to talk like that",
          { trust: 8, load: -4, cheer: -9 },
          kid.styles.strict || kid.styles.poison || s.mood < 50
            ? `${name} told you exactly where. ${name} did the voice. It was yours, and it was word for word.`
            : `It took an hour. There’s an older boy at the bus stop who does it to ${name}. It gets passed down, like a coat. You went to the bus stop.`,
        ],
        kids: [
          "Say children are like that",
          { warm: 2, trust: -4, free: 9, load: 2, deed: "shrugged" },
          `You said children are like that. The other family moved away in the spring. ${name} got the good seat by the radiator.`,
        ],
      },
    }),
  },
  favourite: {
    ages: [6, 13],
    odds: 0.75,
    yearly: 0.25,
    when: (s, c) => !!sibling(s, c) && sibling(s, c)!.age >= 4,
    scene: (s, c) => {
      const { name } = c;
      const other = sibling(s, c)!.name;
      return {
        title: "The favourite",
        text: `You’re driving. ${other} is asleep in the back, or doing a good impression of it. “Which of us do you like best?” says ${name}. “You can say. I won’t mind.” There are eleven more kilometres.`,
        answers: {
          dodge: [
            "Say you love them both the same",
            { warm: -1, trust: -3 },
            `“That’s what people say when it’s not me,” said ${name}, and looked out of the window for eleven kilometres.`,
          ],
          you: [
            `Whisper that it’s ${name}`,
            { warm: 11, trust: -1, load: 4, deed: "secretfav", other: -3 },
            `You whispered it. ${name} smiled all the way home. In the mirror, ${other}’s eyes were shut, and shut quite tightly.`,
          ],
          them: [
            `Say that this week it’s ${other}`,
            { warm: -9, trust: 3, other: 8, load: 5, deed: "favourite" },
            `You meant it as a joke about the homework. ${name} said, “OK.” You’ve explained the joke four times now. It’s never once been funny.`,
          ],
          rank: [
            "Say it’s the dog next door",
            { warm: 5, trust: 2, cheer: 4 },
            `${name} thought about it and said that was fair. ${other}, who’d been awake the whole time, said it was a really good dog.`,
          ],
        },
      };
    },
  },
  hamster: {
    ages: [5, 10],
    odds: 0.6,
    yearly: 0.22,
    scene: (s, { name }) => ({
      title: "Biscuit",
      text: `It was ${name}’s turn to bring the class hamster home. His name is Biscuit. On Saturday he was fine. It’s Sunday night, thirty children are expecting him in the morning, and Biscuit is as flat as a glove.`,
      answers: {
        swap: [
          "Buy another one before school",
          { warm: 3, trust: -2, cash: -40, deed: "biscuit" },
          `The new one was a bit bigger and a girl. Nobody noticed except ${name}, who looked into the cage and then up at you, and never said a word. In March Biscuit had nine babies.`,
        ],
        truth: [
          `Go in with ${name} and tell the class`,
          { warm: 4, trust: 7, deed: "truth" },
          "You told thirty children about death at ten past nine in the morning. There were good questions. One of them asked when it’d be your turn. You had to be fetched a chair.",
        ],
        escape: [
          "Bury him and say he escaped",
          { trust: -5, load: 5, cheer: 2, free: 3, deed: "biscuit" },
          `You said he’d got out. The class put up posters. For a month ${name} had to help put up posters. ${name} drew most of them, and they were very good.`,
        ],
      },
    }),
  },
  volcano: {
    ages: [8, 12],
    odds: 0.6,
    yearly: 0.22,
    scene: (s, { name }) => ({
      title: "First prize",
      text: `${name} did the label. You did the volcano. You did it over three nights, and there’s a pump in it. Now there’s a rosette on it that says FIRST, and a judge is asking ${name} how the pump works.`,
      answers: {
        whisper: [
          `Mouth the answer at ${name}`,
          { warm: 2, trust: -2, free: 3, load: 2, deed: "homework" },
          `${name} said “hydraulics”, loudly, and the judge was delighted. The rosette’s in ${name}’s room. Sometimes you go in and look at it.`,
        ],
        own: [
          "Own up",
          { trust: 5, warm: -2, cheer: -3 },
          `You owned up. The rosette went to a girl with some cress. “You could’ve let me do it,” ${name} said in the car. “It would’ve been rubbish. But I could’ve told them how it worked.”`,
        ],
        proud: [
          "Explain the pump yourself, at length",
          { warm: -7, trust: -4, cheer: 9, load: 3, deed: "homework" },
          `You explained the pump for a quarter of an hour. There was a small crowd. When you looked round ${name} was over by the cress, asking the girl about it.`,
        ],
      },
    }),
  },
  recital: {
    ages: [6, 12],
    odds: 0.75,
    yearly: 0.28,
    guests: true,
    scene: (s, c) => {
      const { name } = c;
      const busy = s.pay > 0;
      return {
        title: "Four o’clock on Thursday",
        text: `${name} is playing third tree in something. It’s at four on Thursday. ${busy ? "So is the one meeting you can’t miss." : "So is the one appointment you’ve waited five months for."} “It’s fine,” says ${name}, who’s been practising standing still in the hall for a fortnight.`,
        answers: {
          go: [
            busy ? "Lose a day’s pay and go" : "Give up the appointment and go",
            {
              warm: 10,
              trust: 9,
              ...(busy ? { cash: -400 } : { cheer: -3 }),
              deed: "came",
            },
            `You ran from the car. You came in at the back in your work shoes just as the lights went down. ${name} was the only tree that waved.`,
          ],
          send: [
            `Send ${s.people.friend.name} with a camera`,
            { warm: -3, trust: -3 },
            `${s.people.friend.name} filmed the whole thing. For most of it the camera’s on ${name}, who’s looking along the rows, one at a time.`,
          ],
          next: [
            "Say you’ll be at the next one",
            { warm: -9, trust: -12, deed: "missedshow" },
            `There wasn’t a next one. ${name} said trees weren’t really their thing. You found the costume in the outside bin, folded.`,
          ],
        },
      };
    },
  },
  lender: {
    ages: [8, 13],
    odds: 0.45,
    yearly: 0.2,
    when: (_, c) => ["boss", "charmer", "watcher"].includes(c.nature),
    scene: (s, { name }) => ({
      title: "Interest",
      text: `${name} has been lending other children their lunch money. There’s an exercise book. It’s ruled in two colours. A boy called Aldous owes ${name} $310, and he’s seven.`,
      answers: {
        stop: [
          "Cancel every debt and burn the book",
          { warm: -5, trust: 2, load: -2 },
          `You wrote off the whole playground. Aldous’s mother cried on the phone. ${name} watched the book burn and said, “I’ve got a copy,” and then, “Joking,” and you didn’t know which of those was the lie.`,
        ],
        rate: [
          "Ask what the rate is",
          { warm: 5, trust: 3, free: 6, deed: "cut" },
          `It was ten per cent a day, compounding. ${name} had to explain compounding to you. ${name} was patient about it, and used a diagram.`,
        ],
        charity: [
          "Make them lend it for nothing for a term",
          { trust: 5, warm: 1 },
          `${name} ran it at a loss for a term. Everybody paid it back. Aldous paid it back in marbles. “That’s interesting,” ${name} said, and wrote it down.`,
        ],
      },
    }),
  },
  search: {
    ages: [6, 15],
    odds: 0.7,
    yearly: 0.3,
    when: (s) => !!s.crime && s.crime.left === undefined && s.crime.heat >= 25,
    scene: (s, { name }) => ({
      title: "Six in the morning",
      text: `${street(s).police} has a warrant and very clean shoes. There are eight of them, and they’re being polite. ${name} is on the landing in pyjamas while somebody looks through the toy box, one toy at a time.`,
      answers: {
        true: [
          `Sit ${name} down and tell them the truth`,
          { trust: 10, load: 12, warm: 2, deed: "truth" },
          `You told ${name} on the bottom step. ${name} asked if you were a baddie. You said that some people thought so. ${name} asked which people, and looked round at all of them.`,
        ],
        drill: [
          "Say it’s a drill, for work",
          { trust: -9, load: 9, deed: "hidden" },
          `${name} was very good at the drill. ${name} held somebody’s torch. At school that day it was news time.`,
        ],
        out: [
          `Send ${name} next door with a coat on`,
          { load: 6, trust: -2 },
          `Next door gave ${name} toast. ${name} watched from their window until the vans left, and then came home and put the toy box back in the right order.`,
        ],
      },
    }),
  },
  sink: {
    soon: true,
    ages: [6, 16],
    odds: 0.95,
    yearly: 0.5,
    guests: true,
    when: (s) => !!s.habits?.drink?.hooked || !!s.habits?.drugs?.hooked,
    scene: (s, { name }) => ({
      title: "The kitchen sink",
      text: `You’ve looked where you keep it, and where you keep the other one. ${name} is standing at the sink with the tap running. ${name} has rinsed everything, and lined it up on the draining board, and is waiting to see what you’ll do.`,
      answers: {
        thank: [
          "Say thank you, and ring somebody who can help",
          { warm: 12, trust: 10, load: -6, cheer: -4, deed: "thanked" },
          () => {
            const kind = s.habits!.drink?.hooked ? "drink" : "drugs";
            s.habits![kind]!.help ??= "group";
            return `You rang from the hall while ${name} stood there. You’ve got a group on Tuesdays now. ${name} walks you as far as the corner, then waits until you’ve gone in.`;
          },
        ],
        shout: [
          "Shout",
          { warm: -14, trust: -14, load: 14, cheer: -12, deed: "poured" },
          `You shouted. ${name} didn’t move, and didn’t look surprised, which was worse. Afterwards you found that the back door had been unlocked, and ${name}’s shoes were next to it.`,
        ],
        hide: [
          "Say nothing and find a better place to keep it",
          { warm: -6, trust: -12, load: 12, deed: "poured" },
          `You found a better place. ${name} found it on the Wednesday. Neither of you has ever mentioned it. It’s the most either of you has ever known about the other.`,
        ],
      },
    }),
  },
  gate: {
    ages: [5, 15],
    odds: 0.8,
    yearly: 0.35,
    when: (s) => (s.politics?.role ?? 0) >= 1,
    scene: (s, { name }) => ({
      title: "The good photograph",
      text: `There’s a photographer at the school gate. He’s got a lovely one of you and ${name}, with ${name} looking up at you. Your office rings to say it’s worth two points. They’d like to put it on the leaflet.`,
      answers: {
        use: [
          "Put it on the leaflet",
          { warm: -5, trust: -6, load: 7, deed: "photographed" },
          () => {
            if (s.politics)
              s.politics.voice = Math.min(100, s.politics.voice + 5);
            return `It went through ninety thousand letterboxes. Somebody at school drew on all of them. ${name} had been looking up at you to ask if it was nearly over.`;
          },
        ],
        kill: [
          "Ring the paper and have it pulled",
          { warm: 5, trust: 6 },
          `You used up a favour you’d been saving. ${name} never knew. You’ve got the only print. It’s in the drawer with your passport.`,
        ],
        ask: [
          `Ask ${name}`,
          { trust: 5, warm: 2, free: 4 },
          `${name} wanted to know what two points were, and whether ${name} would get one of them. You settled on a bicycle. It’s a good leaflet.`,
        ],
      },
    }),
  },
  scholarship: {
    ages: [10, 12],
    odds: 0.55,
    yearly: 0.4,
    scene: (s, c) => {
      const { name } = c;
      const odds = percent(
        45 + years(c, "push") * 5 + (c.nature === "worrier" ? 5 : 0),
      );
      return {
        title: "The school with the clock",
        text: `There’s a school across town with a clock tower, a rowing lake and a Latin motto about winning. It gives away one free place a year. ${name}’s teacher thinks ${name} could get it. ${name} has asked if they’d have to leave their friends.`,
        answers: {
          push: [
            `Put ${name} in for it, and hire a tutor · ${odds}%`,
            { cash: -1200, warm: -5, trust: -3, load: 5, deed: "clock" },
            () => {
              if (lucky(s, "clock", odds)) {
                cheer(s, 9);
                c.kid.styles.push = Math.min(18, years(c, "push") + 1);
                return `${name} got the place. You’ve had the motto translated. It’s “Even so”. ${name} comes home on a longer bus now, with a longer vowel.`;
              }
              shift(s, c, { warm: -4 });
              return `${name} came second. They sent a letter to say how close it had been. ${name} hadn’t wanted it until then.`;
            },
          ],
          ask: [
            `Let ${name} decide`,
            { trust: 8, warm: 4, free: 6 },
            `${name} went to look at it, and counted the children who were laughing. “Two,” said ${name}. You went home on the short bus.`,
          ],
          no: [
            "Say people like you don’t go to places like that",
            { warm: -1, trust: -4, load: 3, deed: "clipped" },
            `You said it wasn’t for people like you. ${name} said, “What are we like?” and you’ve been working on the answer.`,
          ],
        },
      };
    },
  },
  origins: {
    ages: [8, 16],
    odds: 0.85,
    yearly: 0.3,
    guests: true,
    when: (s, c) =>
      c.id === "foster" ||
      (c.id === "child" &&
        s.memories.some((k) => k === "adopt:solo" || k === "adopt:joint")),
    scene: (s, { name }) => ({
      title: "The other one",
      text: `${name} has been doing a family tree for school and has stopped at the first branch. “What was she like?” ${name} says. “My other mum. You read the file.” You did read the file. It’s eleven pages long, and nine of them aren’t good.`,
      answers: {
        gentle: [
          "Tell them the two good pages",
          { warm: 6, trust: 2 },
          `You said she sang, and that she’d once walked nineteen kilometres in the snow to bring ${name} a hat. ${name} asked where the hat was. You’d kept it. ${name} wore it to bed.`,
        ],
        all: [
          "Tell them all eleven",
          { trust: 12, load: 9, warm: 3, deed: "truth" },
          `You told ${name} all of it, slowly, over a weekend. ${name} asked if any of it was catching. Then ${name} drew the tree with two trunks and got a B, because the teacher said that trees don’t.`,
        ],
        dodge: [
          `Say ${name}’s got a family, and it’s this one`,
          { warm: -4, trust: -9, load: 5, deed: "dodged" },
          `${name} said, “I know,” and went back to the tree, and left a gap. The gap’s still there. You signed the homework.`,
        ],
      },
    }),
  },
  swear: {
    ages: [5, 11],
    odds: 0.45,
    yearly: 0.18,
    when: (s) => familyParents(s).some((id) => s.people[id].lostAt > s.age),
    scene: (s, c) => {
      const who =
        s.people[familyParents(s).find((id) => s.people[id].lostAt > s.age)!];
      const { name } = c;
      return {
        title: "How it was done in my day",
        text: `${who.name} has had ${name} for the weekend. ${name} has come home with a side parting and has started saying “pardon”. “You were just the same,” says ${who.name}. “You needed a firm hand.” You remember the hand.`,
        answers: {
          line: [
            "Say that isn’t how you do it",
            { warm: 5, trust: 6, load: -3, cheer: 3 },
            () => {
              who.closeness = Math.max(0, who.closeness - 6);
              return `You said it in the driveway, with your voice going. ${who.name} looked at the car. “Well,” ${who.name} said at last. “You’re braver than I was.”`;
            },
          ],
          thanks: [
            "Say thanks, and mean the free weekend",
            { warm: -2, trust: -4, free: -8, cheer: 5 },
            `You said thank you and booked the next one. ${name} folded the napkins at dinner without being asked. You should’ve liked that more.`,
          ],
          parting: [
            `Take ${name} outside and ruin the parting`,
            { warm: 6, cheer: 4 },
            `You turned the hose on, and it was an accident for about four seconds. ${bond(s, c) > 50 ? `${name} got you back with a bucket.` : `${name} said “pardon”, and then laughed, and seemed surprised by it.`}`,
          ],
        },
      };
    },
  },
  owed: {
    soon: true,
    ages: [5, 12],
    odds: 0.9,
    yearly: 0.5,
    when: (s, c) =>
      !!s.crime?.out && s.age - s.crime.out <= 3 && !did(c, "homecoming"),
    scene: (s, { name }) => ({
      title: "The visitor",
      text: `You’ve been out for a few weeks. ${name} calls you by your first name, passes you things politely and has shown you where the cups are. Tonight ${name} asked how long you’re staying.`,
      answers: {
        stay: [
          "Say for good, and turn up for breakfast every day",
          { warm: 11, trust: 9, load: -5, tire: 10, deed: "homecoming" },
          `You made breakfast every day for three months. Most of it was bad. In the thirteenth week ${name} put a cup out for you without being asked, and it was the one with your name on.`,
        ],
        gifts: [
          "Buy everything you missed",
          { warm: 5, trust: -3, cash: -1500, deed: "homecoming" },
          `You bought all the birthdays at once. ${name} said thank you for each one. They’re stacked in the wardrobe with the labels on, in case you have to go back.`,
        ],
        honest: [
          "Say you don’t know",
          { trust: 5, load: 6, warm: -2, deed: "homecoming" },
          `You said you didn’t know. ${name} nodded. “They told me not to ask,” ${name} said. “I thought I would, though.”`,
        ],
      },
    }),
  },
};
