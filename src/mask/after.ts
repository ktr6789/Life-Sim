import { a, bet, type Context, type Scene, type Story } from "./events";
import { first } from "./state";
import type { MarkWay } from "./kinds";

const them = (c: Context, way: MarkWay) => c.met(way)?.mark ?? "somebody";
const ago = (c: Context, n?: number) => {
  const y = c.s.age - (n ?? c.s.age);
  return y <= 1 ? "a year" : `${y} years`;
};

// Years later, when you’d thought that it was only you who remembered.
export const afterStories: Record<string, Story> = {
  "after-grift": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The mine",
      text: `You sold shares in a mine once. It was ${ago(c, c.was("grift")?.to)} ago, and there wasn’t a mine. They’ve found something under it. It’s in the paper. It’s the grey stuff that goes in telephones. There are two hundred people with your certificates in their attics, and they’re all rich, and they’re looking for ${c.was("grift")?.name ?? "you"}, to say thank you.`,
      answers: {
        dinner: a(
          "Go to the dinner",
          { cheer: 15, warm: 6, deed: "mine" },
          "They sang. They gave you a gold pickaxe. An old man took you to one side and said, “I always knew that you were a crook. I bought two.” You’d kept no shares yourself. You’d told everybody that they were worthless, and you’d believed it.",
        ),
        claim: bet(
          "Say that you’d kept some back",
          c.lie(40),
          {},
          [
            { cash: 30000, gift: 5, cheer: 6 },
            "You made one that night, with a biro and some tea. It was the last one you ever did, and it’s the only one that was ever paid out in full.",
          ],
          [
            { cheer: -8, close: 10 },
            "It had a postcode on it. They didn’t have postcodes. They were so sorry about it. You’d have been a hero if you’d only stayed for the soup.",
          ],
        ),
      },
    }),
  },
  "after-doctor": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const chart = c.did("chart");
      return {
        title: chart ? "A three and an eight" : "The baby from the lift",
        text: chart
          ? `Mrs Quennell’s granddaughter has written to you. She’s found the chart. She’s an accountant, and she says that the eight isn’t like your other eights. She doesn’t want money. She’d like you to write down what the number was.`
          : `There’s a person at the door, who’s about to be a doctor. You delivered them, they say, in a lift, ${ago(c, c.was("doctor")?.to)} ago. You remember the lift. You’d told the mother that you’d done hundreds. You’d fainted, and she’d told you what to do. They’ve been named after ${c.was("doctor")?.name ?? "you"}.`,
        answers: chart
          ? {
              three: a(
                "Write “3”",
                { cheer: 4, deed: "three" },
                "It’s the smallest thing that you’ve ever posted. She wrote back to say thank you. It was all she wrote. You slept, and then you didn’t for a bit, and then you did.",
              ),
              eight: a(
                "Write “8”",
                { cheer: -12, deed: "eight" },
                "She sent it back. She’d put it beside the other one, on tracing paper, and drawn a small neat ring round the place where they didn’t meet.",
              ),
            }
          : {
              tell: a(
                "Tell them who you really were",
                { cheer: 8, deed: "lift" },
                "They thought about it. “So she did it herself,” they said. “She’s never told me that.” They rang her, from your step. You could hear her laughing from where you stood.",
              ),
              nod: a(
                "Shake their hand, and say that you’re proud of them",
                { cheer: 5, gift: 2 },
                "You went to the graduation. They’ve got a real certificate, in a frame. You had a good look at the frame. It’s the same one as yours.",
              ),
            },
      };
    },
  },
  "after-pilot": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Would anybody on board",
      text: `You’re in row twenty-two, with a blanket, as yourself. It’s ${ago(c, c.was("pilot")?.to)} since you wore the hat. The steward’s come down the aisle, bent over, and is whispering to people. He’s got to you. “You haven’t by any chance ever flown a plane?” he says.`,
      answers: {
        no: a(
          "“No”",
          { cheer: 11, deed: "row twenty-two" },
          "It’s the first time that you’ve ever said it. He moved on. There was a farmer in thirty-one who does crops, and he put it down like an egg. You’d have gone up there once. You think about that.",
        ),
        hands: a(
          "Say that you know how to sit very still and hold on",
          { cheer: 8, tire: 10, deed: "row twenty-two" },
          "They put you next to the farmer. You did the talking. You told two hundred people that there was a little bit of weather, and all of them did up their belts.",
        ),
      },
    }),
  },
  "after-heir": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The real one",
      text: `There’s somebody in your kitchen with a wooden duck. They’re about your age. They were never in the lake. They’d gone off with a circus, at four, and had a lovely time, and have only just read about it. They’ve got the ears. “I hear that you were me,” they say. “What was it like?”`,
      answers: {
        tell: a(
          "Tell them everything about their mother",
          { cheer: 13, tire: 10, deed: "real heir" },
          "It took all night. You did the voices. You told them about the soup, and the twenty-six presents. They cried, and you did, and it was hard to say which of you had lost what. You’ve got a card from them every birthday. It’s their birthday, and they send it to you.",
        ),
        sell: a(
          "Offer to show them how it’s done, for a share",
          { cash: 12000, cheer: -4, gift: 3 },
          "You taught the real one how to be the real one. You had to correct them on the nanny. They passed, just, and the family’s said since that the other one was more convincing.",
        ),
      },
    }),
  },
  "after-forger": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "They’d like you to authenticate it",
      text: `There’s a harbour scene come up for sale, and there’s a doubt about it. They’ve heard that you’ve got an eye. You’re standing in front of it with a glass. It’s one of yours. It’s from ${ago(c, c.was("forger")?.to)} ago. It’s better than you remember, and you’ve got to say something, and there are nine people with notebooks.`,
      answers: {
        real: a(
          "“It’s genuine”",
          { cash: 6000, cheer: 5, gift: 4 },
          "They paid you $6,000 for the opinion. You’d had $4,000 for the picture. You asked to be left alone with it for a minute, and everybody understood.",
        ),
        mine: a(
          "“It’s one of mine”",
          { cheer: 14, warm: 8, deed: "mine all along" },
          "There was some shouting. It was withdrawn. Then it was sold again, in the spring, with your name under it, spelled right, for a bit more than the first time.",
        ),
        fake: a(
          "“It’s a fake, and not a good one”",
          { cheer: -7, cash: 1500 },
          "They thanked you, and turned it to face the wall. You’ve never been so rude to anybody.",
        ),
      },
    }),
  },
  "after-seer": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The man with the boat",
      text: `A woman’s stopped you in the street. You did her cards once, in a booth on the pier. You told her that she’d meet a man with a boat. She waited for him. She’s been waiting for ${ago(c, c.was("seer")?.to)}. She’s turned down two with vans. “Is it soon?” she says.`,
      answers: {
        van: a(
          "Tell her that it was always a van",
          { cheer: 6, deed: "van" },
          "She stood there, working it out. She went off up the road so fast that she left her umbrella. You had a wedding invitation in June. It had an anchor on it, with a line through it.",
        ),
        truth: a(
          "Tell her that you made it up",
          { cheer: -6 },
          "“You didn’t make it up,” she said. She was very gentle about it. “You had a scarf on.” You told her four times. She patted your arm, and went off home to wait.",
        ),
      },
    }),
  },
  "after-guru": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "They’re still doing it",
      text: `You went for a walk, and there they were on a hill, at dawn, forty of them, shaking jars. It’s ${ago(c, c.was("guru")?.to)} since you stopped. They’ve got your face on a banner. They’ve got the nose wrong. One of them’s seen you, and has come down through the wet grass, and has told you that you’re holding yourself all wrong.`,
      answers: {
        join: a(
          "Let them show you",
          { cheer: 10, shape: 5, deed: "banner" },
          `They were very patient. “You’ll get there,” said a girl of about sixty. They think that ${c.was("guru")?.name ?? "the founder"} went up into the sky. You didn’t like to say that it was Swindon.`,
        ),
        stop: a(
          "Tell them that it’s gravel",
          { cheer: -5 },
          "“It’s all gravel,” said the one with the beard, and everybody nodded. You’d said it yourself, apparently. It’s on page ninety. It’s on the tea towel.",
        ),
      },
    }),
  },
  "after-suitor": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The committee",
      text: `There’s a table booked in your name, at a hotel that you used to work in. There are seven of them at it. They’ve all still got the ring. They found each other, and they’ve met here every spring for ${ago(c, c.was("suitor")?.to)}, to compare, and they’ve ended up being the best friends that any of them’s got. They’ve voted. It was four to three, to ask you to join them for the pudding.`,
      answers: {
        sit: a(
          "Sit down, and take whatever’s coming",
          { cheer: 9, deed: "committee" },
          "Each of them had one question. You answered seven questions. The last was, “Was any of it true?” and you told her about the train and the sandwich. They let you pay. They’ve made you honorary treasurer, as a joke, and you’ve never been so careful with anything.",
        ),
        waiter: a(
          "Send over champagne, and go out through the kitchen",
          { cost: 400, cheer: -4 },
          "It came back to you, in the street, with a waiter running. “They say they know how you’ll have paid for it,” he said.",
        ),
      },
    }),
  },
  "after-spy": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const p = c.was("spy");
      const railway = c.did("railway");
      return {
        title: "They’ve opened the files",
        text: `They’ve opened the files. Anybody can go in now, and ask, and sit at a little desk. ${p?.mark ?? "Somebody"} went on Monday. Every page of it was about them, and every page was signed with a number, and the number had written that they were kind. ${railway ? "The last page says “railway”. " : ""}They’ve worked out whose number it was. They’re at your gate.`,
        answers: {
          out: a(
            "Go down to the gate",
            {
              cheer: railway ? -4 : 7,
              tire: 10,
              deed: "gate opened",
              who: p?.mark,
            },
            railway
              ? `“Fourteen months,” said ${first(p?.mark ?? "somebody")}. You said yes. “I’ve got a grandson who does trains.” You said that you were sorry, and it was a very small word, and it lay about on the path between you. They came again the next year. They didn’t say why.`
              : `“It says that I made good biscuits,” said ${first(p?.mark ?? "somebody")}. “Nobody’s ever put that in writing.” You had a cup of tea, on the wall. It was the last meeting. There was no other business.`,
          ),
          curtain: a(
            "Stay behind the curtain",
            { cheer: -10 },
            "They stood there for forty minutes. You wrote down the time that they came, and the time that they went. You don’t know who for.",
          ),
        },
      };
    },
  },
  "after-double": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Look",
      text: `There’s a tall man at the door, with a tea towel. He’s called Wystan. You were nearly his stepfather, or his stepmother, or something that there isn’t a card for. He’s ${c.s.age - (c.was("double")?.to ?? c.s.age) + 9}. He’s getting married. “Mum says you’re not to come,” he says. “I’ve come to say what time it is.”`,
      answers: {
        go: a(
          "Go, and stand at the back",
          { cheer: 13, deed: "wilf" },
          `He saw you. He only said one word that wasn’t in the service, and he said it across the whole church, to somebody by the font. It was “Look.”`,
        ),
        gift: a(
          "Give him something for it, and say that it’s best not",
          { cost: 1000, cheer: -5 },
          "He took it. He folded the tea towel into four, and put it down on your step, and said that he’d thought you’d say that. You’ve still got it. You use the other ones.",
        ),
      },
    }),
  },
  "after-loves": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const p = c.met("loves");
      const m = first(them(c, "loves"));
      return {
        title: "The one who loved you",
        text: `You’ve had a letter from ${them(c, "loves")}. It’s addressed to ${p?.name ?? "nobody"}, care of you. It’s ${ago(c, p?.to)} old, some of it. There’s a bit added on every year. ${m} isn’t angry now. ${m} was, from about page three to page eleven. ${m} only wants to know which bits to keep.`,
        answers: {
          list: a(
            "Write back with a list",
            { cheer: 10, tire: 10, deed: "list", who: p?.mark },
            `You put: the soup, the song in the car, and the time with the wasp. You left off everything that you’d said about yourself. It came to more than you’d thought. ${m} sent it back with one added, in pencil. You’d forgotten it. It had been real.`,
          ),
          money: a(
            "Send back what you can",
            { cost: 5000, cheer: 5, deed: "paid back", who: p?.mark },
            `The cheque was cashed. There was a receipt. It said “with thanks”, and it had been signed by a solicitor, and under that in ${m}’s writing it said, “You did hate wasps, though?”`,
          ),
          none: a(
            "Don’t answer it",
            { cheer: -7 },
            "There’s another page every year. You’ve started to look out for it. You read them in the garage.",
          ),
        },
      };
    },
  },
  "after-deserves": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const p = c.met("deserves");
      const name = them(c, "deserves");
      return {
        title: "How the mighty",
        text: `${name} is in the paper again. It isn’t for the bungalows. ${first(name)} lives in one now. ${first(name)} is very old, and the boiler’s gone, and it’s January, and the council have said that it’ll be March. You took ${p && p.taken ? "a good deal of money" : "nothing in the end"} from ${first(name)} once, and you’ve never been sorry.`,
        answers: {
          fix: a(
            "Pay for the boiler, and don’t say who it’s from",
            { cost: 1800, cheer: 9, deed: "boiler", who: p?.mark },
            `The man who put it in said that ${first(name)} had been horrible to him from start to finish. You’d have been disappointed otherwise.`,
          ),
          read: a(
            "Read it out loud, in the voice",
            { cheer: 4 },
            "You did the voice, for the old people. You were quite good at it. You stopped before the end, because of how good at it you were.",
          ),
          cut: a(
            "Cut it out, and send it to the ones who are left",
            { cheer: 6, old: 2 },
            "There were four. One of them wrote back. She’d been round with a blanket. “Somebody’s got to,” she’d put. “It doesn’t say much for you, dear, does it?”",
          ),
        },
      };
    },
  },
  "after-alone": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const p = c.met("alone");
      const m = first(them(c, "alone"));
      return {
        title: "Next of kin, again",
        text: `A hospital’s rung up. They’ve got ${them(c, "alone")} in, and there’s only one name on the form. It’s ${p?.name ?? "somebody"}. There’s no address, but ${m} had kept a number, in a purse, for ${ago(c, p?.to)}. They know that it’s probably nothing. They only wondered if you knew where to find that person.`,
        answers: {
          go: a(
            "Go, and be that person",
            { cheer: 11, tire: 20, deed: "sat with", who: p?.mark },
            `You’d kept the glasses. You did the voice. ${m} knew you at once. “You’re late,” said ${m}. You went every day for nine days. On the last one ${m} said, “You needn’t do the voice, you know. I never minded.”`,
          ),
          self: a(
            "Go as yourself",
            { cheer: 6, tire: 10, deed: "sat with", who: p?.mark },
            `${m} looked at you for some time. “You’ve got a look of somebody,” said ${m}. “They were ever so good to me.” You said that you’d heard a lot about them.`,
          ),
          no: a(
            "Say that you’ve never heard the name",
            { cheer: -14, deed: "wrong number" },
            "“No,” said the nurse. “It was a long shot.” You could hear the ward behind her. There was somebody asking whether that was for them.",
          ),
        },
      };
    },
  },
  "after-sharp": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The list",
      text: `${them(c, "sharp")} has published it. It’s called “Four Hundred Things That Didn’t Add Up”, and it’s about you, and it’s very funny. It’s number three in the country. There’s a chapter on shellfish. The dedication says, “To whoever it was.”`,
      answers: {
        queue: a(
          "Queue up to have it signed",
          {
            cheer: 12,
            deed: "four hundred",
            who: c.met("sharp")?.mark,
          },
          "“Who shall I make it out to?” You said your name. It was the first time. The pen went back to the top of the page, crossed out the four hundred, and wrote four hundred and one.",
        ),
        sue: bet(
          "Have a solicitor write to them",
          25,
          { cost: 1500 },
          [
            { cash: 9000, cheer: 3 },
            "They settled, for $9,000. It’s in the paperback, as an appendix.",
          ],
          [
            { cheer: -8, old: -4 },
            "You’d have had to say in court that it was you. Everybody who knew you had been very good about not mentioning it, and now they’re not.",
          ],
        ),
      },
    }),
  },
  again: {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const name = c.name("conned", them(c, "copies"));
      return {
        title: "Superb, otherwise",
        text: `${name} is sitting on your wall. They’ve got old, and they’ve kept the hatbox. “I’ve got one left in me,” they say. “I need somebody who doesn’t blink.” It’s been ${ago(c, c.did("conned") ? c.c.deeds.filter((d) => d.key === "conned").at(-1)!.age : undefined)}. You’ve practised.`,
        answers: {
          one: bet(
            "One last one, together",
            c.lie(58),
            { tire: 20 },
            [
              {
                cash: 26000,
                cheer: 14,
                gift: 6,
                deed: "last dance",
                who: name,
              },
              "It was a casino, a goat-hair wig and a priest. It took nine minutes. You split it on the harbour wall. They counted your half out, and then, because you were watching, they put back what they’d palmed.",
            ],
            [
              { cash: -4000, cheer: 3, deed: "last dance", who: name },
              "There was no casino. It cost you $4,000. They’d left you the hatbox. You were so proud of them that you’ve told everybody.",
            ],
          ),
          no: a(
            "Shut the door, and check your pockets",
            { cheer: 2, gift: 3 },
            "It was all there. There was something extra, even. It was your own watch, from last time.",
          ),
        },
      };
    },
  },
  retired: {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Not here on business",
      text: `${c.hunter} has retired, and has brought you the file. It’s eleven inches thick. There’s a leaving clock on top of it. ${c.h} doesn’t know anybody who isn’t in prison or in the police. “I thought,” says ${c.h}, “that we might go and look at some bus stations.”`,
      answers: {
        go: a(
          "Get your coat",
          {
            cheer: 14,
            warm: 20,
            tire: 10,
            deed: "bus stations",
            who: c.hunter,
          },
          `You’ve done sixty-one. ${c.h} brings the eggs. You read bits of the file out, in lay-bys, and argue about it. ${c.h} says that you were never as good as you thought you were. You say that ${c.h} was never as close.`,
        ),
        file: a(
          "Take the file, and burn it",
          { warm: -10, cheer: -2, close: -20 },
          `${c.h} stood in your garden and watched it go. “That was my working life,” said ${c.h}. You said that it was yours, as well. Neither of you’d got anywhere to be.`,
        ),
        ask: a(
          c.did("met") ? "Ask who told them where you lived" : null,
          { cheer: 3, warm: 6 },
          `“You did,” said ${c.h}. “In the sleet. The first day. You brought the tea out in your own mug, and it had your name on.”`,
        ),
      },
    }),
  },
  film: {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Based on a true story",
      text: `They’re making a film about ${c.alias}. They don’t know that it was you. They’ve asked you, as a local, to be an extra. You’re to walk past in a hat. The actor who’s being you is standing on a box. He’s got your voice wrong. He’s got it so wrong that you can feel it in your teeth.`,
      answers: {
        show: bet(
          "Show him how it’s done",
          c.lie(66),
          {},
          [
            { cheer: 14, cash: 2500, gift: 4, deed: "film" },
            "You did the scene. Nobody breathed. The director said that you’d got something. She paid you $2,500 to do his voice, all the way through, in a booth. It won something for him.",
          ],
          [
            { cheer: -5, deed: "film" },
            "You did the scene. “A bit much,” said the director. “It’s not believable.” You walked past, in the hat, eleven times.",
          ],
        ),
        walk: a(
          "Walk past in the hat",
          { cash: 90, cheer: 6, deed: "film" },
          "It was $90 and lunch. If you stop it at an hour and four minutes there’s somebody going by at the back, who’s looking straight at the camera and very nearly smiling.",
        ),
      },
    }),
  },
  pupil: {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "You owe me an umbrella",
      text: `Somebody of about twenty has just sold you your own umbrella. It took you until the corner. You went back. They’ve got a dreadful accent and a lovely left hand. “I didn’t think that anybody’d come back,” they say. They’ve got nowhere to sleep. You can see where it goes from here. You could draw it.`,
      answers: {
        teach: a(
          "Teach them",
          {
            cheer: 6,
            gift: 5,
            deed: "taught",
            who: "Bonny Marlpit",
            due: ["pupil-back", 9],
          },
          "They’re called Bonny Marlpit, or they were that day. You did elbows on Monday, and blinking on Tuesday. They were better than you by the spring. It’s an odd feeling. It’s mostly in the pockets.",
        ),
        bed: a(
          "Give them the spare room, and tell them how it ends",
          {
            cost: 600,
            cheer: 9,
            deed: "warned off",
            who: "Bonny Marlpit",
            due: ["pupil-back", 9],
          },
          "You told Bonny Marlpit all of it, with the bits that you leave out. It got light. “So you’re just sorry, now?” said Bonny. You said that it wasn’t “just”. Bonny did the washing-up, and nothing was missing after it. You did look.",
        ),
        keep: a(
          "Buy the umbrella back, and wish them luck",
          { cost: 10, cheer: 2 },
          "It came to $10. It wasn’t your umbrella.",
        ),
      },
    }),
  },
  "pupil-back": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const good = c.did("warned off");
      return {
        title: "Bonny Marlpit",
        text: good
          ? "Bonny Marlpit teaches maths now. There’s a class of thirty, and they’re doing probability, with cups and a pea. You’ve been asked in to do the talk. The poster says, “A Life of Crime?” and somebody’s added, “(no)”."
          : `Bonny Marlpit has come in a long car with a driver. Bonny’s got eleven names and a house with a moat, and hasn’t slept since May. “You never told me that you’d get tired,” says Bonny. There’s a very good coat over the arm, and an envelope in the coat.`,
        answers: good
          ? {
              talk: a(
                "Do the talk",
                { cheer: 13, deed: "bonny good" },
                "You told them that it’s lonely, and that the food’s good. Somebody asked if you’d ever been caught. You said, “Every day.” Bonny had the pea, all the time. You never saw it go.",
              ),
              watch: a(
                "Sit at the back, and watch the cups",
                { cheer: 9, deed: "bonny good" },
                "You got it wrong four times out of four. A child of eleven patted you on the arm.",
              ),
            }
          : {
              take: a(
                "Take the envelope",
                { cash: 15000, cheer: -5 },
                "It was $15,000 and a train ticket. The ticket was in one of your old names. You’d told Bonny it once, on a Tuesday, while you were doing blinking.",
              ),
              sleep: a(
                "Make up the spare bed",
                { cheer: 10, deed: "bonny good" },
                "Bonny slept for thirty hours. You sat outside with your feet on the driver’s sandwiches. When Bonny came down there was one name left, and it was a new one, and neither of you could think where it had come from.",
              ),
            },
      };
    },
  },
  "chum-out": {
    forced: true,
    at: "after",
    scene: (c): Scene => {
      const name = c.name("sold chum");
      const k = first(name);
      return {
        title: "Time off for good behaviour",
        text: `${name} is out. It was five years, and then a bit more for something with a spoon. You gave them ${k}’s real name. ${k} has come to your door, with one bag, and isn’t doing any of the voices. “I just want to know,” says ${k}. “Was it hard?”`,
        answers: {
          hard: a(
            "“Not very. That’s what was wrong with it”",
            {
              cheer: 3,
              deed: "chum told",
              who: name,
            },
            `${k} thought about it. “That’s the first true thing you’ve ever told me,” said ${k}, and picked up the bag, and went. It was a while before you saw that your clock had gone, and you were glad.`,
          ),
          pay: a(
            "Give them half of everything you’ve got to hand",
            {
              cost: Math.max(1, Math.round(Math.max(0, c.s.cash) / 2)),
              cheer: 8,
              deed: "chum paid",
              who: name,
            },
            `${k} counted it, on your step. “Half’s a half,” said ${k}. There’s a bench in the park where the two of you go now. You don’t talk. ${k} reads you out the deaths.`,
          ),
          door: a(
            "Shut the door",
            { cheer: -9, close: 14 },
            `You stood behind it. So did ${k}. You could hear breathing, and you both knew whose it was. Then there was the gate.`,
          ),
        },
      };
    },
  },
  child: {
    forced: true,
    at: "after",
    scene: () => ({
      title: "The mouse under the boat",
      text: "The new head of the gallery has asked to see you. She’s about thirty. You sat next to her once, on a school trip, when she was ten, and told her a secret. She’s had the lamp on it. She’s found the mouse. “I took this job,” she says, “so that nobody else would.”",
      answers: {
        stay: a(
          "Ask her to leave it up",
          { cheer: 13, deed: "mouse" },
          "It’s still in Room nine. The label’s been changed. It says, “Attributed to”, and then there’s a very small mouse.",
        ),
        down: a(
          "Tell her that it ought to come down",
          { cheer: 5, deed: "mouse" },
          "It’s in her office now. The brass plate’s been unscrewed. She brings children in to see it, one at a time, and says, “Prove it.”",
        ),
      },
    }),
  },
  captain: {
    forced: true,
    at: "after",
    scene: () => ({
      title: "This is your captain speaking",
      text: "You’re in a seat by the wing. “This is your captain speaking,” it says, and it’s a woman’s voice, and she says that there’s a little bit of weather. She’s come back to see you, once they’re up. She’s still got the small aeroplane round her neck. You filled the forms in with her, in a bank, when you’d gone in there to rob her.",
      answers: {
        tell: a(
          "Tell her that you were never a pilot",
          { cheer: 12, deed: "real captain" },
          "“I know,” she said. “You’d got your wings on upside down.” She’d let you do the form anyway. She let you ring the bell for landing. There isn’t a bell. She’d brought one.",
        ),
        salute: a(
          "Salute",
          { cheer: 9, deed: "real captain" },
          "She saluted back. Hers was better. It turns out that your thumb goes in.",
        ),
      },
    }),
  },
  // Quieter ones, that don’t depend on much.
  called: {
    at: "after",
    odds: 0.7,
    scene: (c) => ({
      title: "Somebody’s calling that name",
      text: `You’re in a supermarket, by the peas. “${c.alias}!” somebody’s shouted, two aisles over. You’ve turned round. It’s been ${ago(c, c.c.past.at(-1)?.to)}, and you’ve turned round like a dog.`,
      answers: {
        go: a(
          "Go and see who it is",
          { cheer: 5, gift: 2 },
          "It was a woman, shouting at her son. It’s just somebody’s name. He’s about seven. He’d opened some crisps. You told him that it was a good name, and to look after it.",
        ),
        freeze: a(
          "Look at the peas until they’ve gone",
          { cheer: -3, close: -2 },
          "You read the whole packet, and then the one next to it. You had peas for a month.",
        ),
      },
    }),
  },
  wardrobe: {
    at: "after",
    odds: 0.6,
    scene: (c) => ({
      title: "At the back of the wardrobe",
      text: `You’ve found the coat. It’s ${c.alias}’s. There’s a theatre ticket in it, a boiled sweet and a phone number with no name. You’ve put it on. It’s a very good coat, and it still stands up straighter than you do.`,
      answers: {
        out: a(
          "Go out in it, just to the corner",
          { cheer: 8, gift: 5, tire: 10 },
          "You were called “sir or madam” by a policeman. You gave a tourist directions to somewhere that isn’t there. You were back within the hour, with your heart going like a sewing machine.",
        ),
        shop: a(
          "Give it to the charity shop",
          { cheer: 4, gift: -5 },
          "You saw it go by last week, on a bus driver. He was getting up to give somebody his seat, and he was the driver.",
        ),
      },
    }),
  },
  itch: {
    at: "after",
    odds: 0.65,
    when: (c) => !c.on && c.s.age < 85,
    scene: (c) => ({
      title: "Hypothetically",
      text: `You’re at a dull dinner. The man next to you has told you what his watch cost, and where he keeps the others. You hadn’t asked. Your hand’s gone to your collar all by itself. You’ve been good for ${ago(c, c.c.past.at(-1)?.to)}.`,
      answers: {
        nod: a(
          "Ask about the watches",
          { cash: 3500, gift: 7, cheer: 8, close: 7 },
          "He gave you one to look at. He’s forgotten that he did. You sold it for $3,500, and walked home on the wall instead of the pavement, with your arms out.",
        ),
        salt: a(
          "Ask him to pass the salt",
          { cheer: 3, gift: -3 },
          "He passed it. You looked at your hand until it went back down. It took until the cheese.",
        ),
      },
    }),
  },
  advice: {
    at: "after",
    odds: 0.6,
    when: (c) =>
      c.c.past.some((p) =>
        ["caught", "prison", "exposed", "clean"].includes(p.how),
      ),
    scene: (c) => ({
      title: "Set a thief",
      text: "A bank’s been in touch. They’ve read all about you. They’d like you to come and tell them how they’d be robbed, and they’ve asked if you’d mind being paid in advance.",
      answers: {
        do: a(
          "Tell them the truth, with diagrams",
          { cash: 5000, cheer: 9, skill: 4, tire: 10 },
          "You did an hour and a half. They’ve changed all of the locks and two of the directors. On the way out you were given a pass, and you gave it back, and everybody in the room wrote that down.",
        ),
        no: a(
          "Say that you’d rather not be in a bank",
          { cheer: 2 },
          "They quite understood. They sent a pen. It’s on a chain.",
        ),
      },
    }),
  },
  honest: {
    at: "after",
    odds: 0.55,
    when: (c) => !c.on,
    scene: (c) => ({
      title: "Nobody believes you",
      text: `You’ve found a wallet. It’s got $900 in it and a photograph of a whippet. You’ve taken it to the police station. They’ve got you up on the screen. There are three of them reading it. “And what’s the catch?” says the one with the biscuit.`,
      answers: {
        sit: a(
          "Sit there until they believe you",
          { cheer: 7, warm: 6, tire: 10 },
          "It was five hours. The man came for his wallet. He gave you a whippet’s paw to shake. The sergeant’s kept the form, with your signature on it, because nobody’s ever seen that one before.",
        ),
        post: a(
          "Push it back through their letterbox and run",
          { cheer: 6, shape: 2 },
          "They chased you. You’re quite sure that you’re the only person who’s ever been chased for it. You had to give up at the park, and it was in the paper, and it was nearly nice.",
        ),
      },
    }),
  },
};
