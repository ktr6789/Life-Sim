import type { Life } from "../life";
import { inside } from "../crime/state";
import { habit } from "../habits";
import { shift, serving } from "../politics/state";
import { brood, shift as raise } from "../raising/state";
import { money } from "../relationships/shared";
import { part, them } from "../loveLife/state";
import { branches, isBranch } from "../service/state";
import { a, bet, type Story } from "./events";
import {
  bond,
  canHate,
  circle,
  drop,
  hate,
  mark,
  near,
  old,
  onTerms,
  pals,
  tie,
} from "./state";

const heat = (s: Life, by: number) => {
  if (s.crime)
    s.crime.heat = Math.min(100, Math.max(0, Math.round(s.crime.heat + by)));
};
const firm = (s: Life) => {
  const f = s.empire?.firm;
  return f &&
    !f.heir &&
    !f.ousted &&
    f.stage === "private" &&
    // A firm that’s already in trouble has its own scenes for that.
    !f.issue &&
    f.cash >= 12000
    ? f
    : undefined;
};
const hooked = (s: Life) =>
  (["drink", "drugs", "gambling"] as const).find((k) => s.habits?.[k]?.hooked);
const teen = (s: Life) => brood(s).find((c) => c.age >= 12 && c.age <= 19);

// Where the circle runs into the rest of your life.
export const tieStories: Record<string, Story> = {
  crew: {
    odds: 0.95,
    yearly: 0.35,
    when: (s) => !!s.crime && s.crime.jobs >= 3 && s.crime.heat >= 20,
    who: (s, m) => bond(s, m) >= 20,
    scene: (s, { m, n }) => ({
      title: `They’ve been to see ${n}`,
      text: `Two of them, in good shoes. They asked ${n} about a Thursday. ${n} was driving for you that Thursday. It was only the once, and only as far as the bridge, and ${n} thought it was a sofa. They’ve offered ${n} a piece of paper. “If I sign it,” says ${n}, “I go home, and you don’t.”`,
      answers: {
        sofa: bet(
          "Tell them to say it was a sofa",
          30 + bond(s, m) / 2,
          {},
          [
            { bond: 10, cheer: 2, deed: "sofa", do: () => heat(s, -10) },
            `${n} said it was a sofa for six hours, in a room without a window. By the end ${n} could’ve told them the fabric. They let ${n} go. ${n} can’t sit on one now.`,
          ],
          [
            {
              bond: -30,
              sore: 20,
              cheer: -12,
              deed: "testified",
              do: () => heat(s, 35),
            },
            `${n} signed at ten past nine. ${n} had asked for a different pen, twice. The police know your middle name now, and what you take in your tea.`,
          ],
        ),
        sign: a(
          "Tell them to sign it. It’s your Thursday",
          {
            bond: 26,
            cheer: -4,
            deed: "own thursday",
            do: () => {
              heat(s, 25);
              mark(s, m, "saved");
            },
          },
          `${n} looked at you as if you’d taken a bullet out of the air. The police interest’s gone up, and there’s a van outside most evenings. ${n} takes them soup, and asks them, every time, if they’re ashamed.`,
        ),
        warn: a(
          "Say it’d be a shame about their windows",
          {
            bond: -45,
            sore: 40,
            cheer: -8,
            deed: "windows",
            do: () => {
              heat(s, -5);
              drop(s, m, "row");
            },
          },
          `You said it in the voice. ${n} had heard you do the voice, as a joke, at parties. ${n} didn’t sign. ${n} doesn’t do anything where you’re concerned now. It’s remarkable how quiet a person can be.`,
        ),
      },
    }),
  },
  leak: {
    odds: 0.95,
    yearly: 0.35,
    when: serving,
    who: () => true,
    scene: (s, { m, n }) => ({
      title: "A source close to you",
      text: `“A source close to the member” has told a newspaper about the karaoke. Only four people were at the karaoke. ${n} was one, and has a new roof. ${m.cash >= 2 ? `${n} is also your second-biggest donor, which is going to make it a strange conversation.` : `${n} has been meaning to do that roof for years.`}`,
      answers: {
        ask: a(
          "Ask how the roof is",
          { bond: -4, sore: 4, cheer: -2, deed: "the roof" },
          `“Dry,” said ${n}, and burst into tears. It was $4,000 a paragraph. ${n} hadn’t told them about the second song. You found you were grateful, and then found you were furious about being grateful.`,
        ),
        feed: bet(
          "Tell them something false and see if it’s printed",
          60,
          {},
          [
            {
              cheer: 9,
              bond: -12,
              deed: "trapped the source",
              do: () => shift(s.politics!, { voice: 6 }),
            },
            `You said you’d been raised by a circus. It ran on page four, with a diagram. ${n} rang to say, “Fair enough.” You’ve had eleven letters from acrobats, and you’re two points up.`,
          ],
          [
            {
              cheer: -8,
              bond: -14,
              sore: 14,
              do: () => shift(s.politics!, { standing: -8, voice: -3 }),
            },
            `It wasn’t ${n}. It was your own press office. ${n} had saved up for the roof. ${n} did like the circus thing, though, and asked, politely, why nobody else had been told it.`,
          ],
        ),
        job: a(
          "Give them a job, where you can see them",
          {
            bond: 12,
            cheer: 2,
            deed: "special adviser",
            do: () => {
              m.cash = Math.max(2, m.cash);
              shift(s.politics!, { standing: -4 });
            },
          },
          `${n} is a special adviser now. ${n} has a pass, and advises you that you look tired. The party isn’t pleased. The leaks have stopped. The karaoke hasn’t.`,
        ),
      },
    }),
  },
  hired: {
    odds: 0.95,
    yearly: 0.35,
    when: (s) => !!firm(s),
    who: (s, m) => bond(s, m) >= 30,
    scene: (s, { m, n }) => {
      const f = firm(s)!;
      return {
        title: `${n} works for you now`,
        text: `It seemed such a good idea. ${n} needed a job and you had one. ${n} calls you “boss” in a special voice. ${n} has been late for nineteen days, does an impression of you at lunch, and has told the new starters about the swan. Today a customer asked for “whoever’s actually in charge”, and ${n} came out.`,
        answers: {
          sack: a(
            "Let them go, over a proper lunch",
            {
              cost: 90,
              bond: -24,
              sore: 22,
              cheer: -7,
              deed: "sacked a friend",
              do: () => {
                f.quality = Math.min(3, f.quality + 1);
                m.cash = Math.max(0, m.cash - 1);
              },
            },
            `You ordered the fish. ${n} knew when you ordered the fish. “Do it in the voice,” said ${n}. “Do it like a boss.” You couldn’t. ${n} had to say it for you, and did you very well.`,
          ),
          promote: bet(
            "Promote them. People do listen to them",
            48,
            {},
            [
              {
                bond: 16,
                cheer: 9,
                deed: "promoted a friend",
                do: () => {
                  f.cash += 15000;
                  m.cash = Math.min(3, m.cash + 1);
                },
              },
              `It turned out ${n} had only been late because there was nothing worth being early for. The firm’s $15,000 up on it. ${n} has stopped calling you boss. The new starters call ${n} it.`,
            ],
            [
              {
                bond: -8,
                sore: 6,
                cheer: -8,
                do: () => {
                  f.cash -= 12000;
                },
              },
              `${n} ordered nine thousand of something, in the wrong size. It cost the firm $12,000. ${n} cried in the stockroom, among them, and you ended up saying it was your fault, because you were the boss.`,
            ],
          ),
          swan: a(
            "Tell the new starters the swan story yourself",
            { bond: 9, cheer: 5, deed: "swan" },
            `You did it better, with the walk. They gave you a round of applause. ${n} was on time the next morning, and said it had taken the fun out of it.`,
          ),
        },
      };
    },
  },
  across: {
    odds: 0.6,
    yearly: 0.2,
    when: (s) => !!firm(s) && firm(s)!.years >= 2,
    who: (s, m) => m.cash >= 1 && bond(s, m) < 75,
    scene: (s, { m, n }) => {
      const f = firm(s)!;
      const loss = Math.max(2000, Math.round(Math.max(0, f.cash) / 2000) * 100);
      return {
        title: "It’s across the road, with a nicer sign",
        text: `${n} always said you’d been lucky. Now ${n} has opened exactly what you do, across the road from where you do it. It has your colours, but better. There’s a queue. ${n} waves from the window, and seems to think you’ll be pleased.`,
        answers: {
          war: a(
            canHate(s) ? "Cut your prices until one of you dies of it" : null,
            {
              cheer: 5,
              deed: "price war",
              do: () => {
                f.cash -= loss;
                hate(s, "job", m);
              },
            },
            `It cost the firm ${money(loss)} in the first month. ${n} put a smiley face next to every price. You’ve stopped calling it a business. It’s a front.`,
          ),
          buy: a(
            "Walk over and offer to put both signs together",
            {
              tire: 10,
              bond: 6,
              cheer: 4,
              deed: "merged",
              do: () => {
                f.cash += 6000;
                m.cash = Math.min(3, m.cash + 1);
              },
            },
            `“I only wanted to see if I could,” said ${n}. ${n} could. You put the signs together. It reads oddly. The firm’s $6,000 better off, and you share a bin.`,
          ),
          queue: a(
            "Join the queue",
            { bond: 4, cheer: -3 },
            `You got to the front. ${n} served you themselves and wouldn’t take your money. It was better than yours. You said so. You’ve not slept well.`,
          ),
        },
      };
    },
  },
  uniform: {
    odds: 0.9,
    yearly: 0.3,
    when: (s) => isBranch(s.track) && s.rank > 0 && s.pay > 0,
    who: () => true,
    scene: (s, { m, n }) => ({
      title: "It would have to be them",
      text: `You’re on shift with ${isBranch(s.track) ? branches[s.track].name : "the crew"}, and the car upside down in the fountain is ${n}’s. ${n} is sitting on the edge with wet shoes, holding the steering wheel. ${n} smells of lunch. Your partner’s walking over with the notebook. “Oh, brilliant,” says ${n}. “It’s you.”`,
      answers: {
        book: a(
          "Do it properly, like anybody else",
          { bond: -16, sore: 16, cheer: -4, deed: "by the book" },
          `You spelled ${n}’s name out loud for the notebook, as if you’d never written it on a birthday cake. ${n} lost the licence, and looked at you as though the fountain had been your idea. ${n} gets the bus. It may be why ${n} is alive.`,
        ),
        fox: bet(
          "Say there was a fox",
          58,
          {},
          [
            { bond: 16, cheer: 2, deed: "the fox" },
            `You described the fox. Your partner wrote it down, and drew it. There’s been a notice up in the station about it ever since, and people have started seeing it.`,
          ],
          [
            {
              bond: 8,
              cheer: -12,
              cash: -1500,
              deed: "the fox",
            },
            `There was a camera on the bank. It showed the fountain very clearly, and no fox. You were fined $1,500 and moved to the desk until spring. ${n} sent you a toy fox. You both knew it was the wrong moment, and both kept it.`,
          ],
        ),
        shoes: a(
          "Get them warm, then let your partner do the talking",
          { tire: 10, bond: 5, cheer: 1, do: () => mark(s, m, "saved") },
          `You put your coat round ${n} and went and looked at the water. You could hear ${n} telling the truth, badly. Afterwards ${n} gave you the steering wheel. It’s in your shed.`,
        ),
      },
    }),
  },
  yourturn: {
    soon: true,
    odds: 1,
    yearly: 0.5,
    when: (s) => !!hooked(s) && circle(s).length >= 2,
    scene: (s) => {
      const k = hooked(s)!;
      const list = circle(s);
      const [x, y] = [list[0].name, list[1].name];
      const ease = (by: number) => () => {
        const h = habit(s, k);
        h.urge = Math.max(0, h.urge - by);
      };
      return {
        title: "There’s a chair with your name on it",
        text: `You’d been told it was dinner. It’s a circle of chairs. ${x} has a letter. ${y} has a letter and a cheese plant, for support. There’s a box of tissues, and you can see from here that they’ve all agreed who goes first. ${x} says, “I remember when,” and stops.`,
        answers: {
          stay: a(
            "Sit in the chair",
            {
              tire: 15,
              cheer: 4,
              all: 10,
              lone: -12,
              deed: "sat in the chair",
              do: ease(30),
            },
            `You heard all of it. The worst was ${y}’s, because it was mostly nice. It isn’t fixed. It’s got smaller, and it’s got witnesses. ${x} rings at ten every night, and says it’s about the cricket.`,
          ),
          laugh: a(
            "Ask which of them’s paying for the chairs",
            { cheer: -5, all: -8, lone: 8, deed: "laughed at the chairs" },
            `Nobody laughed. ${x} folded the letter up. You did ten more minutes of it, on your feet, to a room of people looking at their knees, and got yourself out of the door on a round of silence.`,
          ),
          go: a(
            "Walk out, and walk round the block, and see",
            { cheer: -2, all: 3, deed: "round the block", do: ease(14) },
            `You went round four times. They’d all stayed where they were. ${y} was asleep on the cheese plant. You stood in the doorway, and said, “Go on, then, one of you,” and they all began at once.`,
          ),
        },
      };
    },
  },
  sofa: {
    places: ["adrift"],
    odds: 0.95,
    yearly: 0.4,
    pool: pals,
    who: (s, m) => m.place !== "inside" && bond(s, m) >= 15,
    scene: (s, { n }) => ({
      title: `${n} drove past, and then reversed`,
      text: `You’d know that car anywhere. It went by, stopped, and came all the way back along the kerb with the hazards on. ${n} has wound down the window. You haven’t got a mirror, but you’ve got ${n}’s face. “You look terrible,” says ${n}. “Get in. Or don’t. I’m not going to be able to drive off, though, so you’ll have to pick.”`,
      answers: {
        bath: a(
          "Get in, for a bath and a night",
          { shape: 6, cheer: 12, bond: 10, lone: -14, deed: "the bath" },
          `You were in there for two hours. ${n} kept coming to the door to ask if you wanted more hot. Your clothes were on the chair in the morning, clean, with a sandwich in every pocket. Neither of you said the word “stay”. You could hear it, walking about the house.`,
        ),
        sit: a(
          "Get in, and just sit there with the heater on",
          { cheer: 7, bond: 12, lone: -10 },
          `You did the whole of a cassette. ${n} told you all the news as if you’d been on holiday. When the windows had steamed up, ${n} drew the heads of everybody you knew, one by one, with a finger.`,
        ),
        no: a(
          "Say you’re fine, and wave them on",
          { bond: -4, cheer: -8, lone: 10 },
          `${n} didn’t go. ${n} sat at the kerb with the hazards ticking until it got dark. You could hear it from round the corner, where you’d gone so ${n} could leave.`,
        ),
      },
    }),
  },
  visit: {
    soon: true,
    places: ["inside"],
    odds: 1,
    yearly: 0.5,
    pool: pals,
    who: (s, m) => m.place !== "inside" && bond(s, m) >= 15,
    when: inside,
    scene: (s, { n, on }) => ({
      title: `${n} has dressed up`,
      text: `${n} has come to see you in a suit. ${n} thought there might be a dress code. ${n} has brought you a cake, and it’s been in the scanner, and it’s been cut into sixteen by a man in gloves. “There isn’t anything in it,” says ${n}. “I just want you to know I thought about it.”`,
      answers: {
        news: a(
          "Ask for all the news, even the boring news",
          { cheer: 12, bond: 10, lone: -14, deed: "prison cake" },
          `${n} told you about a bin dispute for forty minutes. You’ve never wanted anything to go on so long. ${on} says hello. ${on} would have come, said ${n}, and then looked at the clock, and then said it again.`,
        ),
        away: a(
          "Tell them not to come again",
          { cheer: -9, bond: 6, lone: 8, deed: "sent them off" },
          `You said it was for their sake. ${n} nodded, and straightened the tie. ${n} was back the next month in the same suit. “I forgot,” said ${n}.`,
        ),
        favour: bet(
          "Ask them to bring something in next time",
          45,
          {},
          [
            { cash: 1500, bond: -6, cheer: 4, deed: "brought it in" },
            `It was only a phone. You rented it out by the minute and made $1,500. ${n} had carried it past three dogs in a pork pie, and says they’ve never felt so alive, or been so frightened of a sausage roll.`,
          ],
          [
            { bond: -26, sore: 24, cheer: -10, deed: "got them banned" },
            `The dog sat down in front of ${n} like an old friend. ${n} is banned, and has a caution. ${n} still writes. The letters are about the bin dispute, and the handwriting’s smaller.`,
          ],
        ),
      },
    }),
  },
  heart: {
    ages: [22, 74],
    odds: 0.45,
    yearly: 0.14,
    when: (s) =>
      s.dating && s.age - them(s).since >= 2 && them(s).nature !== "grip",
    who: (s, m) => !m.spouse,
    scene: (s, { m, n }) => {
      const p = s.people.peer.name;
      const leaves = (how: string) => () => {
        part(s, how, "leftyou");
        m.spouse = p;
        mark(s, m, "wed");
      };
      return {
        title: "They both stopped talking when you came in",
        text: `${p} and ${n} are doing the crossword. They’re not doing it, you notice. They’ve both got a pencil, and nobody’s written anything. It’s been like this since the summer. They’re extremely polite to each other. ${n} has started bringing back your tins washed.`,
        answers: {
          ask: bet(
            "Ask them both, now, at the table",
            35 + s.people.peer.trust / 3 + s.people.peer.closeness / 6,
            {},
            [
              { bond: -8, peer: 8, cheer: -3, deed: "seven across" },
              `“Yes,” said ${p}. “And nothing’s happened, and it isn’t going to.” It was very quiet. “Seven across is ‘adultery’, though,” said ${n}, “and we didn’t know how to bring it up.” It’s taken a year. You do the crossword in pen now, all three of you.`,
            ],
            [
              {
                cheer: -20,
                lone: 16,
                deed: "lost both",
                do: () => {
                  leaves(
                    `${p} said, “I’m so sorry,” and ${n} said it at the same time, and then they looked at each other, pleased. They left together. They’d left the crossword. It was finished.`,
                  )();
                  drop(s, m, "row");
                },
              },
              `You’d only wanted them to say you were being silly.`,
            ],
          ),
          hate: a(
            canHate(s) ? `Go after ${n}` : null,
            {
              cheer: -6,
              lone: 6,
              peer: -8,
              deed: "went after them",
              do: () => void hate(s, "lover", m),
            },
            `You didn’t say a word to ${p}. You said several to ${n}, in a car park, holding a trolley. ${n} said it was only ever a crossword. ${p}’s still here. ${p} does the crossword alone, with the door open, so you can see.`,
          ),
          wait: a(
            "Do the crossword with them, and say nothing",
            { cheer: -8, peer: 3, bond: -5, deed: "said nothing" },
            `You did it with them every night for five months. You put your chair in the middle. In the end it wore off, or out, or down. ${n} got a dog. ${p} has never mentioned it. You’ve become incredibly good at crosswords.`,
          ),
        },
      };
    },
  },
  kid: {
    odds: 0.8,
    yearly: 0.25,
    when: (s) => !!teen(s),
    who: (s, m) => s.age - m.met >= 2,
    scene: (s, { m, n }) => {
      const c = teen(s)!;
      return {
        title: `${c.name} told ${n} first`,
        text: `${n} has known for three weeks. ${c.name} went round there after school, sat on the washing machine and said it. ${n} promised not to tell you. ${n} is now telling you that there’s something they can’t tell you. “It’s nothing bad,” says ${n}. “It’s just that you’d make the face.” You’re making it.`,
        answers: {
          trust: a(
            `Say you’re glad ${c.name} had somebody`,
            {
              bond: 14,
              cheer: -2,
              deed: "had somebody",
              do: () => raise(s, c, { trust: 8, warm: 4 }),
            },
            `You had to say it through your teeth, but you said it. ${c.name} told you a fortnight later, in the car, looking straight ahead. You did a completely different face. You’d been practising in the bathroom.`,
          ),
          press: a(
            "Get it out of them",
            {
              bond: -8,
              sore: 8,
              cheer: -4,
              do: () => raise(s, c, { trust: -10, warm: -4 }),
            },
            `It took ten minutes. ${n} isn’t made for it. ${c.name} saw your face at the school gate, went white, and looked past you to see who was with you. It was ${n}. ${c.name} doesn’t go round there after school now. You don’t know where it is they go.`,
          ),
          ban: a(
            `Tell ${n} to stay out of it`,
            {
              bond: -14,
              sore: 12,
              do: () => raise(s, c, { free: -6, warm: -6 }),
            },
            `“I never went into it,” said ${n}. “They came and sat on my washing machine.” The washing machine’s empty now, most days. ${n} says it sounds different.`,
          ),
        },
      };
    },
  },
  corridor: {
    places: ["care"],
    odds: 1,
    yearly: 0.5,
    when: (s) => pals(s).length > 0 || onTerms(s),
    scene: (s) => {
      const m = near(s)[0] ?? old(s);
      const n = m.name;
      return {
        title: `Room nine’s got a new name on it`,
        text: `${n} has moved in. Down the corridor, past the fish. ${n} had a choice of four places and says the food was better here, and you’ve both tasted the food. ${n} has brought one suitcase, a lamp, and a bell. “What’s the bell for?” you ask. “You,” says ${n}.`,
        answers: {
          wall: a(
            "Ask to be moved next door",
            {
              cheer: 14,
              lone: -24,
              deed: "room nine",
              name: n,
              do: () => tie(s, m, 14),
            },
            `They moved you. You knock on the wall at nine. ${n} knocks back. You’ve got a whole language now. The night staff think it’s the pipes. Most of it’s filthy.`,
          ),
          bell: a(
            "Get a louder bell",
            {
              cost: 40,
              cheer: 12,
              lone: -18,
              deed: "room nine",
              name: n,
              do: () => tie(s, m, 9),
            },
            `The manager has asked for both bells. You’ve each handed over a bell. Neither of them was the bell.`,
          ),
          quiet: a(
            "Say you were rather enjoying the quiet",
            { cheer: -4, lone: 4, do: () => tie(s, m, -10) },
            `${n} said of course. ${n} hasn’t rung it once. You lie there at night, and you can hear ${n} not ringing it.`,
          ),
        },
      };
    },
  },
};
