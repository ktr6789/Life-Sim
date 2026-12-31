import type { Life } from "../life";
import { a, bet, type Story } from "./events";
import {
  bond,
  deed,
  join,
  near,
  odd,
  old,
  onTerms,
  pals,
  rift,
  room,
  strangers,
  tie,
} from "./state";

// Whoever this life would bump into next.
const next = (s: Life) => strangers(s)[0];
const few = (s: Life) => room(s) && pals(s).length < 5;

export const meetStories: Record<string, Story> = {
  wash: {
    ages: [19, 45],
    odds: 0.7,
    yearly: 0.3,
    when: few,
    scene: (s) => {
      const p = next(s);
      return {
        title: "Those are my socks",
        text: `The machine at the laundrette has eaten your coins and somebody else’s. You’ve both been hitting it. “Hit it lower,” says ${p.name}. You do. It opens, and it’s the wrong one, and you’re now holding a stranger’s wet sheets.`,
        answers: {
          fold: a(
            "Fold them. They’re halfway to you now",
            {
              lone: -12,
              cheer: 6,
              name: p.name,
              deed: "socks",
              do: () => void join(s, p, 52),
            },
            `You did the thing with the corners, walking towards each other like a slow dance. ${p.name} said nobody had ever met them in the middle before. You’ve got each other’s numbers and at least two of each other’s socks.`,
          ),
          coins: a(
            "Hit it again, harder",
            { cheer: -2, name: p.name, do: () => void join(s, p, 38) },
            `You broke it properly. You and ${p.name} spent an hour explaining to a man called Des that you’d never seen each other before. By the end it wasn’t true.`,
          ),
          leave: a(
            "Put the sheets down and move seats",
            { lone: 4 },
            `You read a leaflet about fabric softener, twice. ${p.name} left with a wave you pretended to miss.`,
          ),
        },
      };
    },
  },
  waiting: {
    ages: [24, 66],
    odds: 0.65,
    yearly: 0.2,
    when: few,
    scene: (s) => {
      const p = next(s);
      return {
        title: "Four in the morning, plastic chairs",
        text: `You’ve got something in your eye. ${p.name} is waiting for somebody who’s behind the double doors and won’t say who. The vending machine only has soup. “Is it always soup?” says ${p.name}, to nobody, in a voice that’s about to go.`,
        answers: {
          stay: a(
            "Stay, even after they’ve fixed your eye",
            {
              tire: 10,
              lone: -14,
              name: p.name,
              deed: "chairs",
              do: () => void join(s, p, 66),
            },
            `They did your eye at five. You stayed until nine. It turned out all right, behind the doors. ${p.name} has never told you what it was, and has never once forgotten your birthday.`,
          ),
          soup: a(
            "Buy two soups",
            { cheer: 4, lone: -8, name: p.name, do: () => void join(s, p, 48) },
            `It was tomato, in theory. You did an impression of it. ${p.name} laughed so hard that a nurse came, and then rang you a week later to say so.`,
          ),
          eye: a(
            "Look at the poster about hands",
            { cheer: -4, lone: 3 },
            "You know a great deal about hands now. You still think about the voice.",
          ),
        },
      };
    },
  },
  wrongwake: {
    ages: [26, 74],
    odds: 0.6,
    yearly: 0.16,
    when: few,
    scene: (s) => {
      const p = next(s);
      return {
        title: "You’re at the wrong funeral",
        text: `It’s chapel B. You wanted chapel A. You realised during the second hymn, and by then somebody had given you a candle. The person next to you leans over. “I’m a caterer,” whispers ${p.name}. “I came in to ask about the van. I’ve been here forty minutes.”`,
        answers: {
          speak: bet(
            "Get up and say a few words",
            55,
            {},
            [
              {
                cheer: 14,
                lone: -12,
                name: p.name,
                deed: "wrong funeral",
                do: () => void join(s, p, 64),
              },
              `You said that he’d been a private man, and that you’d never felt you really knew him. There was a murmur of agreement. The widow held your hand. ${p.name} had to go and stand behind a pillar. You’ve been friends ever since.`,
            ],
            [
              {
                cheer: -8,
                lone: -6,
                name: p.name,
                deed: "wrong funeral",
                do: () => void join(s, p, 54),
              },
              `You said he’d been a lovely man. He’d been called Margaret. ${p.name} got you out through the vestry, by the sleeve, and bought you a drink with both hands shaking.`,
            ],
          ),
          sit: a(
            "Hold the candle and wait for a gap",
            {
              cheer: 5,
              lone: -8,
              name: p.name,
              do: () => void join(s, p, 46),
            },
            `There wasn’t a gap. You both went to the graveside. You both threw some earth. ${p.name} did the sandwiches afterwards and gave you a tray of them, for the shock.`,
          ),
          run: a(
            "Blow out the candle and go",
            { cheer: -3 },
            "You got to chapel A as they were stacking the hymn books. You’ve missed one funeral and half attended another. Nobody has a card for that.",
          ),
        },
      };
    },
  },
  bus: {
    ages: [19, 60],
    odds: 0.65,
    yearly: 0.2,
    when: few,
    scene: (s) => {
      const p = next(s);
      return {
        title: "Eleven hours at Nyngan",
        text: `The coach has died and the driver has walked off along the road with his hat on. There are nineteen of you, one shop and a very big sky. ${p.name} has already been elected leader by the others and looks sick about it.`,
        answers: {
          help: a(
            "Be the deputy",
            {
              tire: 20,
              lone: -12,
              cheer: 6,
              name: p.name,
              deed: "nyngan",
              do: () => void join(s, p, 60),
            },
            `You rationed crisps. You settled a dispute about shade. By dusk there was a constitution. ${p.name} still has it, on the back of a timetable, with your signature on it next to the word “toilets”.`,
          ),
          coup: a(
            "Start an opposition",
            {
              cheer: 9,
              lone: -6,
              name: p.name,
              deed: "nyngan",
              do: () => void join(s, p, 48),
            },
            `You had nine votes by sunset and ${p.name} had ten. You shook hands over a bonnet. Neither of you has ever fully conceded the shade question.`,
          ),
          book: a(
            "Read your book until it’s over",
            { cheer: 2, lone: 5 },
            "You finished the book. When the new coach came they were all singing, and they all knew each other’s names. Somebody had saved you a seat, on the aisle, on your own.",
          ),
        },
      };
    },
  },
  bench: {
    ages: [60, 84],
    places: ["home", "care"],
    odds: 0.8,
    yearly: 0.25,
    when: room,
    scene: (s) => {
      const p = next(s);
      return {
        title: "The walking group doesn’t walk",
        text: `There’s a walking group. You bought the shoes. It turns out they go as far as the bench. “We used to go to the second bench,” says ${p.name}. It’s a long time since you made a new friend. You can’t remember which part comes first.`,
        answers: {
          sit: a(
            "Sit down and ask who used to sit here",
            {
              lone: -20,
              cheer: 10,
              name: p.name,
              deed: "late friend",
              do: () => void join(s, p, 58),
            },
            `${p.name} told you. It took until the lamps came on. It’s strange, making a friend who’ll only ever know you old. ${p.name} thinks you’ve always had that knee.`,
          ),
          second: a(
            "Suggest the second bench",
            {
              tire: 15,
              shape: 4,
              lone: -14,
              cheer: 8,
              name: p.name,
              deed: "late friend",
              do: () => void join(s, p, 52),
            },
            `There was a vote. You went on a Tuesday, with flasks. ${p.name} stood at the second bench with their hands on their hips like somebody who’d found the sea.`,
          ),
          home: a(
            "Walk home. You’ve got the shoes",
            { shape: 2, lone: 8 },
            "You walked home. It’s four streets. You told the radio about it, and the radio told you about grain prices.",
          ),
        },
      };
    },
  },
  numbers: {
    ages: [28, 80],
    odds: 0.8,
    yearly: 0.3,
    when: (s) => (s.friends?.lone ?? 30) >= 55 && !s.dating,
    scene: (s) => {
      const p = next(s);
      const first = old(s).name;
      return {
        title: "In case of emergency",
        text: `The form wants somebody to ring. You’ve filled in your name, your allergies and the name of your childhood doctor. The pen’s been over that one box for so long it’s made a dot. The receptionist says you can leave it, quite kindly, the way they must say it to people.`,
        answers: {
          old: a(
            onTerms(s) ? `Put ${first}, and then ring and own up` : null,
            { old: 8, lone: -14, cheer: 6 },
            `“You’re mine as well,” said ${first}. “I put you down in March. I didn’t know how to bring it up.” You were on the phone for so long that they called your name twice.`,
          ),
          new: a(
            p ? "Ask the receptionist what they put" : null,
            {
              lone: -10,
              cheer: 5,
              name: p?.name,
              deed: "emergency",
              do: () => p && void join(s, p, 44),
            },
            `“My sister,” said ${p?.name}, “and she’s in Perth.” There was a bit of a silence. ${p?.name} wrote a number in your box. “There,” they said. “Don’t have one before Thursday.”`,
          ),
          blank: a(
            "Leave the dot",
            { lone: 8, cheer: -8, deed: "dot" },
            "You left the dot. They fixed the knee. On the way out a machine asked you how your visit had been today, and you told it.",
          ),
        },
      };
    },
  },
  secondchat: {
    ages: [22, 70],
    odds: 0.7,
    yearly: 0.2,
    when: (s) => near(s).length >= 2,
    who: () => true,
    scene: (s, { n, on }) => ({
      title: "There are two group chats",
      text: `${n} has sent you something meant for ${on}. It says “haha NOT in the big one”. So there’s a big one, which you’re in, and there’s another one. You go back through the big one. It’s mostly you, and thumbs.`,
      answers: {
        ask: bet(
          "Ask what’s in it",
          50,
          {},
          [
            { cheer: 7, bond: 8, all: 3, lone: -5 },
            `${n} went the colour of a brick and showed you. It was called “Surprise”. It had a spreadsheet for your birthday and a long argument about whether you like marzipan. You don’t. You’ve said you do.`,
          ],
          [
            { cheer: -14, bond: -8, sore: 6, lone: 15 },
            `It was called “The Nice One”. ${n} said it wasn’t what it looked like, and then couldn’t think of a second sentence.`,
          ],
        ),
        third: a(
          `Start a third one with ${on}`,
          { all: -4, bond: -6, cheer: 5, deed: "third chat" },
          `It’s called “The Real One”. By the end of the month there were five, and nobody could remember where they’d said what. ${on} accidentally told everybody everything on a Wednesday.`,
        ),
        thumb: a(
          "Put a thumb on it",
          { lone: 8, cheer: -5 },
          `You put a thumb. ${n} put a thumb on your thumb. You looked at the two thumbs for some time.`,
        ),
      },
    }),
  },
  replaced: {
    ages: [24, 65],
    odds: 0.65,
    yearly: 0.16,
    who: (s, m) => bond(s, m) >= 45,
    when: room,
    scene: (s, { m, n }) => {
      const p = next(s);
      return {
        title: `${n} has a new best friend`,
        text: `It’s ${p.name} this and ${p.name} that. ${p.name} has a canoe. ${n} never liked canoes. ${n} used to do an impression of people who liked canoes. Now there’s a photo of them both, in helmets, and somebody’s written “finally!” under it.`,
        answers: {
          canoe: a(
            "Get in the canoe",
            {
              tire: 20,
              bond: 8,
              lone: -10,
              cheer: 6,
              do: () => void join(s, p, 46),
            },
            `You went in twice. ${p.name} fished you out both times with the flat of the paddle and was so nice about it that you had to give in. There are three of you in the photo now. You’re the wet one.`,
          ),
          sulk: a(
            "Be very busy whenever they ring",
            { bond: -12, sore: 8, lone: 10, cheer: -4 },
            `You were busy for five weeks. ${n} stopped ringing in the third. You’d told yourself you’d pick up at ten rings, and then they never let it get past six.`,
          ),
          say: a(
            "Say you’re jealous, in those words",
            { bond: 12, cheer: 3, do: () => deed(s, "jealous", n) },
            `“Of the canoe?” said ${n}. “Of all of it,” you said. ${n} thought about that. “${p.name} doesn’t know about the thing with the swan,” said ${n}. “Nobody’s getting the swan.”`,
          ),
          stir: a(
            `Tell ${n} what you’ve heard about ${p.name}`,
            { bond: 4, sore: 12, cheer: -3, deed: "stirred" },
            `You hadn’t heard anything. You had to build it as you went. The canoe’s for sale. ${n} comes round more now, and is quieter, and once asked who’d told you.`,
          ),
        },
      };
    },
  },
  oldguard: {
    ages: [21, 60],
    odds: 0.7,
    yearly: 0.2,
    who: (s, m) => bond(s, m) >= 40 && s.age - m.met >= 1 && !odd(s, m, old(s)),
    when: (s) => onTerms(s) && s.people.friend.closeness >= 35,
    scene: (s, { m, n }) => {
      const first = old(s);
      const f = first.name;
      return {
        title: "The old one and the new one",
        text: `You’d wanted ${f} and ${n} to meet for ages. They’ve met. ${f} is telling a story about you at school, with voices. ${n} is telling one about you last week. Neither’s listening. They’re both looking at you, like two dogs who’ve found the same stick.`,
        answers: {
          old: a(
            `Laugh harder at ${f}’s`,
            { old: 6, bond: -8, sore: 6, do: () => rift(s, m, first) },
            `${f} won, and was unbearable. ${n} left early to feed something. Afterwards ${n} said ${f} seemed “like a lot of fun if you’d been there”.`,
          ),
          new: a(
            `Laugh harder at ${n}’s`,
            { old: -8, bond: 8, do: () => rift(s, m, first) },
            `${f} put their coat on slowly. “You’ve changed your laugh,” said ${f}, at the door. You hadn’t noticed. You’ve been trying to find the old one.`,
          ),
          drop: bet(
            "Fall off your chair",
            62,
            {},
            [
              {
                cheer: 10,
                bond: 8,
                old: 6,
                lone: -8,
                deed: "both of them",
                do: () => tie(s, first, 5),
              },
              `You went over backwards with a bowl of olives. They both said “typical” at exactly the same time, and turned and looked at each other. That was that. They go to the football now. You don’t like football.`,
            ],
            [
              { cheer: -6, shape: -4 },
              `You went over properly. ${f} and ${n} took you to the hospital in separate cars.`,
            ],
          ),
        },
      };
    },
  },
};
