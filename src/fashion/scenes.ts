import type { Life } from "../life";
import { arrest } from "../crime/law";
import { begin as beginCrime, remember } from "../crime/state";
import { city, clamp, faraway, money } from "../relationships/shared";
import {
  cast,
  chance,
  crooked,
  did,
  first,
  leave,
  nameLost,
  titled,
  type Cast,
  type Fashion,
  type Who,
} from "./state";

export type Fx = Partial<
  Record<"book" | "craft" | "name" | "mood" | "love" | Who, number>
>;
export type Reply = {
  label: string;
  line: string;
  // Negative costs you. Anything you can’t afford isn’t offered.
  cash?: number;
  energy?: number;
  fx?: Fx;
  // Shown as a percentage. The second half is what happens when it doesn’t come off.
  odds?: number;
  lose?: { line: string; cash?: number; fx?: Fx };
  hide?: boolean;
  do?: () => void;
};
type View = { title: string; text: string; answers: Reply[] };
export type Scene = {
  // The share of lives it can turn up in.
  odds: number;
  when: (s: Life, f: Fashion) => unknown;
  // Follows an earlier scene by this many years.
  after?: [key: string, years: number, answer?: number];
  // Still arrives once you’ve given the whole thing up.
  late?: true;
  // Happens in the middle of something you chose to do, and never on a birthday.
  now?: true;
  scene: (s: Life, f: Fashion, c: Cast) => View;
};
const modelling = (_: Life, f: Fashion) => !!f.model?.on;
const signed = (_: Life, f: Fashion) =>
  !!f.model?.on && f.model.agency !== "none";
const sewing = (_: Life, f: Fashion) => !!f.place || !!f.label;
const trading = (_: Life, f: Fashion) => !!f.label;
const agency = (f: Fashion, c: Cast) =>
  f.model?.agency === "glass" ? c.glass : c.agent;
const show = (s: Life, f: Fashion) =>
  f.label?.last?.size === "show" && f.label.last.age === s.age;

export const scenes: Record<string, Scene> = {
  measure: {
    odds: 0.9,
    when: modelling,
    scene: (_, f, c) => ({
      title: "Come back smaller",
      text: "The client has made the dress too small. Somebody with a clipboard has turned this into a question about you. “Could you come back smaller?” Behind you, eleven other models have stopped talking.",
      answers: [
        {
          label: "Say that the dress is wrong and you aren’t",
          line: "Nobody spoke. Then a seamstress at the back said, “Thank you,” and let it out in four minutes. It had always been a four-minute job.",
          fx: { name: 4, mood: 5 },
        },
        {
          label: "Walk out, and hold the door",
          line: "Seven of them came out past you. The show went ahead with three people in it, going round and round.",
          fx: { book: -4, name: 6, rival: 12, mood: 4 },
        },
        {
          label: `Ring ${c.agent}`,
          line: `${c.agent} sent one line on headed paper. The clipboard had to read it out. You were paid for the day, and for the apology.`,
          fx: { agent: 8, book: 3, mood: 3 },
          cash: 600,
          hide: f.model?.agency !== "larch",
        },
      ],
    }),
  },
  plaque: {
    odds: 1,
    late: true,
    after: ["measure", 12],
    when: () => true,
    scene: () => ({
      title: "A tape measure, framed",
      text: "One of the eleven runs a casting office now. There’s a tape measure on the wall in a frame, with “IN CASE OF EMERGENCY, DO NOT” underneath. You’re invited to the opening. There’s cake, and it’s a large one.",
      answers: [
        {
          label: "Go, and say a few words",
          line: "You said that the dress had been too small. It got a bigger laugh than it deserved. People had been waiting twelve years to laugh at it.",
          fx: { mood: 8, name: 3 },
        },
        {
          label: "Ask for the tape measure",
          line: "It’s in your kitchen. You use it for shelves.",
          fx: { mood: 5 },
        },
      ],
    }),
  },
  exposure: {
    odds: 0.7,
    when: modelling,
    scene: (_, f) => ({
      title: "Paid in exposure",
      text: "A glossy magazine would like nine hours of you on a wet roof. The fee is exposure. There’s also a bag. It’s a good bag, they say, and you can keep it.",
      answers: [
        {
          label: "Do it",
          line: "You were exposed from eight until five. The bag has the magazine’s name on it, so you’re now advertising them for nothing as well.",
          energy: 10,
          fx: { book: 7 },
        },
        {
          label: "Go, and leave an invoice in the bag",
          line: "They paid it by return. It turned out that there was a budget, and it had been nobody’s job to mention it.",
          cash: 1100,
          energy: 10,
          odds: f.model?.rules.includes("paid") ? 85 : 45,
          fx: { book: 4, name: 2 },
          lose: {
            line: "They sent the invoice back, in another bag. You’ve got two bags.",
            fx: { book: 2 },
          },
        },
        {
          label: "Stay at home",
          line: "It rained on somebody else. You watched it from the window with real pleasure.",
          fx: { mood: 3 },
        },
      ],
    }),
  },
  bill: {
    odds: 1,
    when: (_, f) =>
      f.model?.on && f.model.agency === "glass" && f.model.debt >= 1500,
    scene: (_, f, c) => ({
      title: "Smiling, instruction in",
      text: `${c.glass} has sent you a bill for ${money(f.model!.debt)}. It lists photographs, a taxi you never took, and “Smiling, instruction in, $240”. At the bottom it says that ${c.glass} believes in you.`,
      answers: [
        {
          label: "Pay it",
          line: `${c.glass} rang to say thank you. The call was on the next bill.`,
          cash: -f.model!.debt,
          do: () => (f.model!.debt = 0),
        },
        {
          label: "Send it back with corrections",
          line: "You’d corrected the spelling as well. It was the spelling that broke them. The debt was cancelled by an accountant who signed it “Sorry”.",
          odds: f.model!.rules.includes("paper") ? 80 : 45,
          do: () => (f.model!.debt = 0),
          lose: {
            line: "It came back with a charge for correspondence.",
            fx: { mood: -3 },
          },
        },
        {
          label: "Show it to everybody else on the books",
          line: `There were thirty-one of you in the back room of a café, all reading aloud. Everybody had been in the same taxi. You all left ${c.glass} on the same Monday.`,
          energy: 10,
          fx: { name: 5, rival: 8, book: -5, mood: 6 },
          do: () => {
            f.model!.debt = 0;
            f.model!.agency = "none";
          },
        },
      ],
    }),
  },
  exhibit: {
    odds: 1,
    late: true,
    after: ["bill", 6],
    when: () => true,
    scene: (s, _, c) => ({
      title: "Exhibit C",
      text: `${c.glass} is in court at last. Exhibit C is the taxi. ${did(s, "bill") === 2 ? "All thirty-one of you have been asked to come." : "Your name’s on the books too, next to a photograph of somebody else."} The judge would like to hear about the smiling.`,
      answers: [
        {
          label: "Give evidence",
          line: `You were asked to demonstrate what you’d been taught. You smiled. ${first(c.glass)} got two years, and the clerk said it was the smile.`,
          cash: 1800,
          fx: { name: 4, mood: 6 },
        },
        {
          label: "Send a written statement",
          line: "It was read out by a man with no idea how to pause. It did the job. A cheque came, with nothing on it about belief.",
          cash: 900,
          fx: { mood: 2 },
        },
      ],
    }),
  },
  stairs: {
    odds: 0.85,
    when: modelling,
    scene: (_, __, c) => ({
      title: "Two people, one coat",
      text: `There’s one job left and there are two of you on the stairs. ${c.rival} offers you half a sandwich and says that there’s nothing to be nervous about. ${first(c.rival)} has now said it nine times.`,
      answers: [
        {
          label: "Eat the sandwich and run through it together",
          line: `${c.rival} got the coat. ${first(c.rival)} came back down to tell you, with the other half of the sandwich.`,
          fx: { rival: 20, book: 2 },
        },
        {
          label: `Say that it’s been cancelled`,
          line: `${c.rival} thanked you for letting them know, and went home. You got the coat. It was itchy.`,
          cash: 1500,
          fx: { rival: -35, book: 7, mood: -2 },
        },
      ],
    }),
  },
  cancelled: {
    odds: 1,
    late: true,
    after: ["stairs", 10],
    when: () => true,
    scene: (s, _, c) =>
      did(s, "stairs") === 0
        ? {
            title: "The other half",
            text: `${c.rival} has a whole building now, with a lift. There’s a job in it with your name on. ${first(c.rival)} sent the letter in a sandwich box.`,
            answers: [
              {
                label: "Take the job for a season",
                line: `It was the easiest money you’ve ever made. At lunch ${c.rival} sat with you on the stairs, although there were chairs.`,
                cash: 6000,
                energy: 10,
                fx: { rival: 8, name: 4 },
              },
              {
                label: "Say no, and come for lunch",
                line: `You ate on the stairs. ${c.rival} told everybody who went past that they’d been nervous.`,
                fx: { rival: 12, mood: 6 },
              },
            ],
          }
        : {
            title: "It’s been cancelled",
            text: `You’ve got the meeting of your life at ten. At nine you get a message to say that it’s been cancelled. It’s signed by ${c.rival}, and it hasn’t been.`,
            answers: [
              {
                label: "Go anyway, and say that you deserved it",
                line: `${c.rival} laughed until they had to sit on the stairs. “Ten years,” said ${first(c.rival)}. “I’ve had that ready for ten years.” You got half the job.`,
                cash: 3000,
                fx: { rival: 40, mood: 4 },
              },
              {
                label: "Believe it",
                line: "You had a nice morning. You found out at the weekend, from a photograph. Everybody in it was looking at an empty chair.",
                fx: { rival: 5, mood: -4, name: -3 },
              },
            ],
          },
  },
  hands: {
    odds: 0.35,
    when: modelling,
    scene: () => ({
      title: "It’s your hands they want",
      text: "You went in for a coat. It turns out that it’s your hands they want. A washing-up liquid would like to insure them for $40,000. You’d have to give up jars, cats and tennis.",
      answers: [
        {
          label: "Sign, and put the gloves on",
          line: "You wore cotton gloves from March to June. People opened doors for you. In the advert, the hands belong to somebody called Linda.",
          cash: 5000,
          fx: { book: 3 },
        },
        {
          label: "Keep the jars",
          line: "You went home and opened one, slowly, in front of the window.",
          fx: { mood: 4 },
        },
      ],
    }),
  },
  card: {
    odds: 0.8,
    when: (s, f) => signed(s, f) && s.age >= 29 && s.age < 45,
    scene: (s, f, c) => ({
      title: "You’re twenty-four",
      text: `${agency(f, c)} has had new cards printed for you. It’s a good photograph. It says underneath that you’re twenty-four. You were twenty-four when you were twenty-four, and that was ${s.age - 24} years ago.`,
      answers: [
        {
          label: "Ask for the real one",
          line: "The new cards say how old you are, in quite large type. Two clients stopped ringing. One started, and said that it was a relief.",
          fx: { name: 6, book: -4, mood: 4 },
        },
        {
          label: "Be twenty-four",
          line: "You’ve had to learn what people your age like. It turns out to be staying in.",
          fx: { book: 8 },
        },
      ],
    }),
  },
  birthday: {
    odds: 1,
    after: ["card", 7, 1],
    when: () => true,
    scene: (_, __, c) => ({
      title: "Many happy returns",
      text: `${c.critic} has counted up. By the cards, you’ve been twenty-four for seven years, and once, for a campaign in Newcastle, you were twenty-two. ${first(c.critic)} is printing all of them in a row, with candles.`,
      answers: [
        {
          label: "Send in a photograph of the real cake",
          line: "It was quite a lot of candles. The kitchen looked like an accident. It was the best picture anybody’s ever taken of you.",
          fx: { name: 8, critic: 12, mood: 6 },
        },
        {
          label: "Say that it’s a printing error",
          line: "“Seven times,” wrote the paper. People still send you cards on the wrong day.",
          fx: { name: -5, critic: -10, book: -5 },
        },
      ],
    }),
  },
  dummy: {
    odds: 0.45,
    when: (s, f) => modelling(s, f) && f.model!.book >= 30,
    scene: () => ({
      title: "Ninety of you",
      text: "A department store would like to make a mannequin of you. You’d be in ninety windows. You don’t get to choose what you wear, or who moves your arms.",
      answers: [
        {
          label: "Hold still",
          line: "They covered you in plaster and told you to relax. You walk past yourself quite often now. You look as if you’re waiting for somebody who’s late.",
          cash: 3500,
          fx: { name: 5 },
        },
        {
          label: "Say that one of you is enough",
          line: "They used a man from accounts. He’s very good.",
          fx: { mood: 2 },
        },
      ],
    }),
  },
  skip: {
    odds: 1,
    late: true,
    after: ["dummy", 18, 0],
    when: () => true,
    scene: (s) => ({
      title: "You, in a skip",
      text: `The department store in ${city(s)} has closed. There’s a skip outside, and you’re in it. You’ve got one arm and no wig. You’re the age you were. Somebody has given you a traffic cone.`,
      answers: [
        {
          label: "Take yourself home on the bus",
          line: "You paid for two seats. You stand in the hall now, and hold the umbrellas. Visitors say sorry to you.",
          fx: { mood: 8 },
        },
        {
          label: "Straighten the cone",
          line: "It looked better on the younger one. You left the two of you there together, you and the cone.",
          fx: { mood: 3 },
        },
      ],
    }),
  },
  water: {
    odds: 0.75,
    when: modelling,
    scene: () => ({
      title: "Hour fourteen",
      text: "It’s hour fourteen. There are forty models backstage, one toilet and a locked fridge. Somebody has passed you a card for a union that doesn’t quite exist yet. There are two names on it, and one’s a joke.",
      answers: [
        {
          label: "Sign it, and open the fridge",
          line: "The fridge had water in it, and sandwiches with a sign saying NOT FOR MODELS. There were thirty-eight more names by midnight. They wrote them on the sign.",
          fx: { name: 4, rival: 10, book: -3, mood: 5 },
        },
        {
          label: "Say you need the work",
          line: "Nobody blamed you. They passed the card round you, quite gently, as if you were a pillar.",
          fx: { book: 5, mood: -4 },
        },
      ],
    }),
  },
  chairs: {
    odds: 1,
    late: true,
    after: ["water", 14],
    when: () => true,
    scene: (s) => ({
      title: "Chairs",
      text: `There are chairs backstage now. There’s water, and a clock, and somebody who points at it. ${did(s, "water") === 0 ? "The union has sent you your own card back, framed. You’re number three." : "The union’s written to everybody who was there that night. Yours says, “We kept you a place.”"}`,
      answers: [
        {
          label: "Hang it up",
          line: "It’s in the downstairs toilet, which felt right. There’d only been the one.",
          fx: { mood: 6 },
        },
        {
          label: "Go back and sit on a chair",
          line: "You sat backstage for an hour while forty people half your age complained about the biscuits. It was wonderful.",
          fx: { mood: 7, name: 1 },
        },
      ],
    }),
  },
  shoulders: {
    odds: 0.8,
    when: (s, f) =>
      modelling(s, f) && f.model!.book >= 20 && !f.label && f.craft < 60,
    scene: (_, __, c) => ({
      title: "Somebody’s muse",
      text: `${c.sant} says that you’ve changed how they think about shoulders. They’d like you in the workroom every day, standing still. There’s no fee. There’s a word for it instead, and the word is “muse”.`,
      answers: [
        {
          label: "Stand there, and watch how it’s done · craft +15",
          line: `${c.sant} looked at your shoulders for five months. You looked at the scissors. At the end you could cut a sleeve, and ${first(c.sant)} had a cold.`,
          energy: 15,
          fx: { craft: 15, name: 3 },
        },
        {
          label: "Send a day rate",
          line: `${c.sant} said that it had killed something, and paid it. You were inspiring from nine to five, with an hour for lunch.`,
          cash: 4200,
          energy: 10,
          fx: { book: 4 },
        },
        {
          label: "Say that your shoulders are busy",
          line: `${c.sant} found another muse by Thursday. It’s a hat stand. They’re very happy.`,
          fx: { mood: 3 },
        },
      ],
    }),
  },
  poster: {
    odds: 0.7,
    when: (s, f) =>
      modelling(s, f) && s.dating && !faraway(s) && f.model!.book >= 30,
    scene: (s) => {
      const p = s.people.peer.name;
      return {
        title: "Forty feet of you",
        text: `There’s a poster of you on the building opposite ${p}’s work. It’s forty feet high. ${p} says that it’s like being watched by somebody who knows about the washing-up.`,
        answers: [
          {
            label: "Ask to have it moved",
            line: `It’s outside your mother’s dentist now. ${p} quite misses it, and has a small one in their wallet.`,
            fx: { love: 10, book: -3 },
          },
          {
            label: "Say that it’s only a job",
            line: `${p} has moved desks. They’ve got the lift shaft now. They say the lift shaft asks how their day was.`,
            fx: { love: -12, name: 4 },
          },
        ],
      };
    },
  },
  nan: {
    odds: 0.8,
    when: (s, f) => modelling(s, f) && s.age >= 45,
    scene: (s) => ({
      title: "Somebody’s grandparent",
      text: `They’d like you for an advert about soup. You’re the grandparent. You’re ${s.age}. The actor playing your grandchild is thirty-four and has a beard.`,
      answers: [
        {
          label: "Ladle the soup",
          line: "It ran for six years. Strangers tell you that you remind them of somebody. He sends you a card at Christmas, and signs it “your loving grandson, Craig”.",
          cash: 7000,
          fx: { name: 4, mood: 3 },
        },
        {
          label: "Offer to play the grandchild",
          line: "They thought about it for longer than you’d expected. It won an award. You’re in a bib.",
          cash: 4000,
          fx: { name: 8, book: 5, mood: 5 },
        },
      ],
    }),
  },
  daughter: {
    odds: 1,
    when: (s, f) =>
      !f.label &&
      s.age >= 46 &&
      f.ties.agent >= 65 &&
      f.model?.on &&
      f.model.agency === "larch",
    scene: (_, __, c) => ({
      title: "There isn’t a daughter",
      text: `${c.agent} is retiring from Larch and Daughter. There isn’t a daughter. There never was. ${first(c.agent)} put it on the door because it sounded like a family. ${first(c.agent)} would like to know if you want to be it.`,
      answers: [
        {
          label: "Be the daughter · give up everything else in fashion",
          line: `${c.agent} handed you the keys and a tin of tape measures. The tin went out of the window. You’ve got sixty people on the books, and every one of them has read the contract.`,
          cash: 15000,
          fx: { mood: 10 },
        },
        {
          label: "Tell them that you’d rather stand still",
          line: `${c.agent} sold the name to a cousin. It’s Larch and Gary now.`,
          fx: { agent: -10 },
        },
      ],
    }),
  },

  // With a needle in your hand.
  credit: {
    odds: 1,
    when: (_, f) => f.place === "house" && !f.label && f.craft >= 20,
    scene: (_, f, c) => ({
      title: "Four minutes of applause",
      text: `${c.sant} has just had four minutes of applause for a coat. You drew that coat, on a bus, on the back of a parking fine. Raimundo is still bowing. They’ve asked you to hold their water.`,
      answers: [
        {
          label: "Say whose coat it is · lose your place",
          line: `You said it into the last of the clapping. ${first(c.sant)} drank the water and asked who you were. You’re back on the market. People come over to look at the one who said it.`,
          fx: { name: 12, critic: 8, mood: 3 },
          do: () => (f.place = "stall"),
        },
        {
          label: "Hold the water, and sew your initials in the lining",
          line: "They’re very small. They’re under the left arm, where nobody looks unless they’re hugging somebody.",
          fx: { craft: 8, mood: -2 },
        },
      ],
    }),
  },
  lining: {
    odds: 1,
    late: true,
    after: ["credit", 15, 1],
    when: () => true,
    scene: (_, __, c) => ({
      title: "Under the left arm",
      text: `An auction house is selling the coat as the best thing ${c.sant} ever made. Somebody has hugged somebody in it, and found your initials. They’d like to know if you can prove that you’re you.`,
      answers: [
        {
          label: "Send in the parking fine",
          line: "The drawing was still on the back. The coat went for nine times the estimate, and they gave you a share. You finally paid the fine.",
          cash: 14000,
          fx: { name: 12, mood: 8 },
        },
        {
          label: "Let it stay a mystery",
          line: "The catalogue says “initials, unknown hand”. You’ve read it out to several people.",
          fx: { mood: 4 },
        },
      ],
    }),
  },
  seams: {
    odds: 1,
    when: (s, f) => sewing(s, f) && f.craft >= 8,
    scene: (_, __, c) => ({
      title: "“No,” said Bettany",
      text: `${c.cutter} has cut patterns for forty years, and has come over to look at your seams. “No,” says ${first(c.cutter)}. They turn one inside out. “No.” They find another. “Oh,” they say. “That one’s all right. Who did that one?”`,
      answers: [
        {
          label: "Ask to be shown the rest · craft +10",
          line: `${c.cutter} unpicked everything you’d made since March. It took a weekend. They said “no” four hundred times, and then, once, nothing at all.`,
          energy: 12,
          fx: { craft: 10, cutter: 20 },
        },
        {
          label: "Say that it’s supposed to look like that",
          line: `“Is it?” said ${c.cutter}. They bought one. It’s in their kitchen, and they’re very kind about it. It holds pegs.`,
          fx: { cutter: -8, name: 3 },
        },
      ],
    }),
  },
  widower: {
    odds: 0.7,
    when: (_, f) => f.place === "stall" || f.place === "shop",
    scene: () => ({
      title: "Her good coat",
      text: "An old man has brought in his wife’s good coat. He’d like it taken in, so that it’ll fit him. It’s green. He says that she’d have laughed. He’s got the money ready in his hand, in coins.",
      answers: [
        {
          label: "Do it for nothing · 8 energy",
          line: "You left the pockets as they were, because there was a bus ticket in one. He wears it on Thursdays. He’s told you what Thursdays were.",
          energy: 8,
          fx: { craft: 4, mood: 6 },
        },
        {
          label: "Tell him to wear it as it is",
          line: "He stood in front of the mirror for a while. “She always said it was big on her,” he said. He left the coins on the counter for the advice.",
          cash: 40,
          fx: { mood: 4, craft: 1 },
        },
      ],
    }),
  },
  thursdays: {
    odds: 1,
    late: true,
    after: ["widower", 6],
    when: () => true,
    scene: () => ({
      title: "A green coat",
      text: "A parcel has come. It’s the green coat. There’s a note from a niece. He’d left instructions, and the instructions say, “Back to the one who did the pockets. They’ll know who wants it next.”",
      answers: [
        {
          label: "Keep it until somebody comes in who needs it",
          line: "It was eleven months. Then a girl came in out of the rain, and it fitted her, and it’s green. You told her about Thursdays.",
          fx: { mood: 8, name: 1 },
        },
        {
          label: "Wear it yourself",
          line: "It’s big on you. Everybody says so. You say that it’s supposed to be.",
          fx: { mood: 7 },
        },
      ],
    }),
  },
  bride: {
    odds: 0.65,
    when: (_, f) => f.place === "shop" || f.place === "stall",
    scene: () => ({
      title: "The wrong dress",
      text: "You’ve taken up a wedding dress by eleven inches. You’ve just noticed the ticket. It’s the other bride’s. The one who wanted a short dress is outside, parking. The one who didn’t is getting married at two.",
      answers: [
        {
          label: "Put the eleven inches back",
          line: "You made it out of both hems and a tablecloth. She cried. She said that it was the lace she’d remembered from her gran’s. It was from the café.",
          energy: 15,
          fx: { craft: 9, name: 2 },
        },
        {
          label: "Tell her that it’s what people are wearing",
          line: "She looked at it for a long time, and then at her shoes, which were very good shoes. Four guests have been in since, asking for the same.",
          odds: 40,
          fx: { name: 7, mood: 4 },
          lose: {
            line: "“Who?” she said. “Which people?” You gave her the money back, and your own curtains.",
            cash: -300,
            fx: { name: -4, mood: -4 },
          },
        },
      ],
    }),
  },
  receipt: {
    odds: 0.5,
    when: (_, f) => !!f.label || f.place === "stall",
    scene: () => ({
      title: "Four hundred coats",
      text: "A man in a good hat would like to buy four hundred coats, in cash. He doesn’t want the coats. He’s quite relaxed about the coats. What he’d like is the receipt.",
      answers: [
        {
          label: "Write him a receipt · fraud",
          line: "You wrote “400 coats” and he counted the money twice. He asked if you did trousers. The police may hear about this one day.",
          cash: 9000,
          fx: { mood: -2 },
        },
        {
          label: "Say he can have one coat, and measure him for it",
          line: "Nobody had ever measured him before. He stood very straight. He paid for one coat, and he wears it, and he sends people.",
          cash: 450,
          fx: { craft: 3, name: 3, mood: 3 },
        },
      ],
    }),
  },
  calendar: {
    odds: 0.7,
    when: (s, f) => sewing(s, f) && s.dating && !faraway(s),
    scene: (s) => {
      const p = s.people.peer.name;
      return {
        title: "A hundred and twelve buttons",
        text: `It’s ${p}’s birthday. You’ve remembered. It’s ten to midnight, and you’re at the workroom, and you’ve got a hundred and twelve buttons to go. ${p} has rung to ask whether it’s one of the important ones.`,
        answers: [
          {
            label: "Go home with the buttons",
            line: `${p} did fifty-six of them, badly, with cake. Those are the ones that fall off. You’ve never told anybody why.`,
            fx: { love: 12, mood: 5 },
          },
          {
            label: "Say that it’s nearly done",
            line: `You finished at four. ${p} had left your slice out with a button on it. It was quite a neat way of putting it.`,
            fx: { love: -12, craft: 5 },
          },
        ],
      };
    },
  },
  uniform: {
    odds: 0.6,
    when: (_, f) => sewing(_, f) && f.craft >= 25,
    scene: (s) => {
      const served = s.crime?.record.some((r) => r.years > 0);
      return {
        title: "For the guests",
        text: `The prison service wants a new uniform. It’s for the guests. ${served ? "You know a good deal about the old one. It rides up." : "They’d like it hard-wearing, grey and “not encouraging”."} They’re offering $8,000.`,
        answers: [
          {
            label: "Do it, and put in a decent pocket",
            line: "There was a meeting about the pocket. You said that it was structural. Three thousand people have got somewhere to put a letter.",
            cash: 8000,
            energy: 10,
            fx: { craft: 4, mood: 4 },
          },
          {
            label: "Turn it down",
            line: "They gave it to a firm that does horse blankets. You hear the blankets are very good.",
            fx: { mood: 1 },
          },
        ],
      };
    },
  },

  // With your own door to lock.
  weather: {
    odds: 0.9,
    when: trading,
    scene: (_, __, c) => ({
      title: "Eleven million people",
      text: `${c.client} reads the weather to eleven million people. Tonight ${first(c.client)} will do it in your coat, if it’s free. ${first(c.client)} has never paid for a coat. They’re not sure how it’s done.`,
      answers: [
        {
          label: "Give it to them",
          line: `${c.client} stood in front of a large storm in your coat, and turned round, twice, to point at Wales. You sold out by the morning.`,
          fx: { name: 12, mood: 5 },
        },
        {
          label: "Send an invoice",
          line: `${c.client} paid. They rang up to tell you about it, as if they’d been abroad. They’ve told all their friends how it’s done.`,
          cash: 1800,
          fx: { name: 4, critic: 5 },
        },
      ],
    }),
  },
  button: {
    odds: 1,
    after: ["weather", 3],
    when: trading,
    scene: (_, __, c) => ({
      title: "Scattered showers",
      text: `A button has come off ${c.client} live on air. It hit Scotland. ${first(c.client)} looked at it, looked at the camera and said your name, slowly, and then “scattered showers”. It’s been watched nine million times.`,
      answers: [
        {
          label: "Sell the button",
          line: "You sold four thousand of them, on their own, in little boxes. There isn’t a coat. Nobody’s asked about the coat.",
          cash: 8000,
          fx: { name: 7 },
        },
        {
          label: "Turn up at the studio with a needle",
          line: `You sewed it back on during the long-range forecast, in the corner of the shot. ${c.client} has asked you to make a wedding dress. It’ll be their third, and they said you could reuse the buttons.`,
          energy: 8,
          fx: { name: 10, craft: 4, mood: 6 },
        },
      ],
    }),
  },
  chain: {
    odds: 0.9,
    when: (_, f) => !!f.label && f.label.hits >= 1,
    scene: (s, f, c) => ({
      title: "Twenty-nine dollars",
      text: "Pennyworth’s has your coat in four hundred windows. It’s $29. They’ve copied everything, including the mistake in the collar. You were rather proud of having got away with that.",
      answers: [
        {
          label: "Sue them · $4,000 if you lose",
          line: "You proved it with the collar. A judge turned it over in his hands and said, “That’s definitely wrong.” They paid up, and had to burn the collars.",
          cash: 26000,
          odds: 45,
          fx: { name: 6, mood: 6 },
          lose: {
            line: "Their lawyer said that nobody would make that collar on purpose. It went in the official record.",
            cash: -4000,
            fx: { mood: -6 },
          },
          hide: s.cash < 4000,
        },
        {
          label: "Write it up in the paper yourself",
          line: "You’ve never enjoyed a deadline more. It ran across two pages, with arrows. Pennyworth’s took the coat down, and somebody’s written to ask where they can get the collar.",
          fx: { name: 12, mood: 7 },
          hide: !s.press || !!s.press.end,
        },
        {
          label: "Wear theirs to your own show",
          line: `You sat in the front row in the $29 one. ${c.critic} wrote nine hundred words about it. Nobody’s ever been so looked at in so much polyester.`,
          fx: { name: 8, critic: 10, mood: 4 },
        },
        {
          label: "Sell them the pattern",
          line: `They were delighted. They’ve asked what else you’ve got wrong. ${c.cutter} hasn’t said anything, and has been doing it quite loudly.`,
          cash: 12000,
          fx: { name: -6, cutter: -12 },
        },
      ],
    }),
  },
  tolley: {
    odds: 1,
    when: (_, f) => !!f.label && f.name >= 20,
    scene: (s, f, c) => ({
      title: "It’s got a second pocket",
      text: `${c.fake} has a stall on the market, selling copies of your coat. The label says “${titled(s, f.label!)}”, spelt wrong. You’ve bought one. It’s better than yours. It’s got a second pocket, and the lining doesn’t pull.`,
      answers: [
        {
          label: `Offer ${first(c.fake)} a job`,
          line: `${c.fake} thought that it was a trap, and came anyway. They’ve fixed the lining. They still do the market on Saturdays, as a hobby, and you’ve decided not to have heard.`,
          cash: -1500,
          fx: { craft: 10, cutter: 6 },
        },
        {
          label: "Ask for a cut, and correct the spelling",
          line: `${c.fake} pays on the first of the month, in an envelope, with your name on the front. It’s spelt right. You’re probably the only person who’s ever been paid to be forged.`,
          cash: 3000,
          fx: { mood: 4 },
        },
        {
          label: "Report the stall",
          line: `They took away two hundred coats and a folding table. ${c.fake} tipped his hat to you. “No hard feelings,” said the hat. It was one of yours, sort of.`,
          fx: { name: 3, mood: -3 },
        },
      ],
    }),
  },
  unit9: {
    odds: 1,
    when: (_, f) => f.label?.factory === "unit" && f.label.seasons >= 1,
    scene: (_, f, c) => ({
      title: "The window’s painted on",
      text: `A reporter has been inside Unit 9. There are forty people in there and one window, and the window’s painted on. ${c.amara} has sewn your label into two thousand coats. The reporter’s asked her what you’re like. She’d never heard of you.`,
      answers: [
        {
          label: "Go in, and get everybody out · move to the co-op",
          line: `${c.amara} looked you over at the door. “You’re the label,” she said. By spring there were forty people in a building with eleven windows. She counted them in front of you.`,
          cash: -6000,
          fx: { name: 3, cutter: 15, mood: 3 },
          do: () => (f.label!.factory = "coop"),
        },
        {
          label: "Say that you didn’t know",
          line: "It was true, and it sounded terrible. You’d had it in writing that nobody had been inside. It was in the price list.",
          fx: { name: -12, cutter: -20, mood: -6 },
        },
      ],
    }),
  },
  door: {
    odds: 1,
    after: ["unit9", 3, 1],
    when: (_, f) => f.label?.factory === "unit",
    scene: (_, f, c) => ({
      title: "The other door",
      text: `There’s been a fire at Unit 9. The second door was locked, from the outside, to stop people going home. ${c.amara} broke it down with a sewing machine. Everybody lived. Nine are in hospital. It was your coats that were burning.`,
      answers: [
        {
          label: "Pay for all nine, and move the work to the co-op",
          line: `${c.amara} took the cheque and read it twice. “It’s the right amount,” she said. She didn’t say anything else. She’s in charge of the doors now.`,
          cash: -18000,
          fx: { name: -6, cutter: 15 },
          do: () => (f.label!.factory = "coop"),
        },
        {
          label: "Shut the label",
          line: "You stood up in front of the cameras and said that it was your coat, your price and your door. Nobody had a question ready for that.",
          fx: { name: -10, mood: -12 },
        },
        {
          label: "Let the lawyers handle it",
          line: "They handled it. It was settled without anybody being at fault, which took four years. You’ve started checking the doors in restaurants.",
          fx: { name: -25, cutter: -40, critic: -25, mood: -14 },
        },
      ],
    }),
  },
  lunch: {
    odds: 0.85,
    when: trading,
    scene: (_, __, c) => ({
      title: "There’s no lunch",
      text: `It’s the day before your show. Your assistant has told the models that there’s no lunch, because of the samples. ${c.muse} has come to ask you, politely and in front of everybody, whether that was you.`,
      answers: [
        {
          label: "Order lunch for forty, and start late",
          line: `${c.muse} had two puddings and ran the rehearsal. The assistant was given the samples to let out, and some time to think.`,
          cash: -400,
          fx: { muse: 20, name: 3, mood: 4 },
        },
        {
          label: "Recut the samples to fit whoever walks in · craft +6",
          line: `You cut all night, round people, which is where people are. ${c.cutter} said it was how they’d done it before anybody had sizes.`,
          energy: 15,
          fx: { craft: 6, muse: 15, cutter: 10 },
        },
        {
          label: "Leave it to the assistant",
          line: `${c.muse} ate a sandwich in your finale. It was an egg sandwich, and they took their time. It’s the only photograph that anybody used.`,
          fx: { muse: -25, name: -4, critic: -6 },
        },
      ],
    }),
  },
  ask: {
    odds: 0.9,
    when: trading,
    scene: (_, __, c) => ({
      title: "What does it pay?",
      text: `${c.muse} has been told that they’re your muse. It was in an interview. They’d like to know what it pays, and whether it’s monthly.`,
      answers: [
        {
          label: "Put it in writing",
          line: `${c.muse} comes in on Tuesdays and tells you what people are going to want. It’s always right, which is quite irritating. “I just look out of the window,” says ${first(c.muse)}.`,
          cash: -2500,
          fx: { muse: 30, name: 3 },
        },
        {
          label: "Say that it’s an honour",
          line: `“Oh, good,” said ${c.muse}. “For which of us?” They left their chair exactly where it was. Nobody’s liked to move it.`,
          fx: { muse: -30, mood: -3 },
        },
      ],
    }),
  },
  chair: {
    odds: 1,
    after: ["ask", 4, 1],
    when: trading,
    scene: (_, __, c) => ({
      title: "Tuesdays",
      text: `${c.muse} is at the other end of town now, on Tuesdays, for ${c.rival}. Everything on their rails looks like something you were about to think of.`,
      answers: [
        {
          label: "Write, and say that you were wrong",
          line: `${c.muse} wrote back on the back of your letter. “It was monthly,” it said. They’ve come in every other Tuesday since.`,
          cash: -3000,
          fx: { muse: 45, mood: 4 },
        },
        {
          label: "Sit in the chair yourself",
          line: "You looked out of the window for a whole Tuesday. People were mostly wearing coats.",
          fx: { craft: 4, name: -3 },
        },
      ],
    }),
  },
  review: {
    odds: 0.85,
    when: trading,
    scene: (_, __, c) => ({
      title: "In a medium, for review",
      text: `${c.critic} writes the only column that anybody’s afraid of. ${first(c.critic)} would like one of your coats, “for review”, in a medium. ${first(c.critic)} is a medium. It’s getting cold.`,
      answers: [
        {
          label: "Send the coat",
          line: `The column called you “generous in the shoulder”. ${c.critic} has been seen in the coat at three funerals.`,
          cash: -300,
          fx: { critic: 15, name: 3 },
        },
        {
          label: "Send the coat and the bill",
          line: `${c.critic} paid the bill, in the column, to the cent. They’ve never forgiven you, and they’ve never taken it off.`,
          cash: 350,
          fx: { critic: -8, name: 6, mood: 3 },
        },
        {
          label: "Sew a review of the column into the lining",
          line: `It said, “Long, and sags in the middle.” ${c.critic} found it in February. They rang you up, and there was a noise, and it was laughing.`,
          energy: 6,
          odds: 60,
          fx: { critic: 25, name: 4, mood: 5 },
          lose: {
            line: `${c.critic} found it in February. They’ve hung it in the hall, for the burglars.`,
            fx: { critic: -25 },
          },
        },
      ],
    }),
  },
  reviewed: {
    odds: 1,
    when: (s, f) =>
      !!f.label?.last && !f.label.last.hit && f.label.last.age >= s.age - 1,
    scene: (s, f, c) => ({
      title: "“Is it a tent?”",
      text: `${c.critic} has reviewed the collection in three words, and one of them’s “tent”. It’s on a poster outside the newsagent’s. You’ve got ${f.label!.last!.size === "small" ? "a small" : "an enormous"} pile of it left.`,
      answers: [
        {
          label: "Sell the lot as tents",
          line: "A scout troop took the lot. They’ve been up a mountain in it. They say that it breathes.",
          cash: 2600,
          odds: 60,
          fx: { name: 5, mood: 7 },
          lose: {
            line: "It isn’t waterproof. You’ve had some letters from a mountain.",
            fx: { name: -4, mood: -2 },
          },
        },
        {
          label: "Read it aloud to the workroom",
          line: `${c.cutter} said that it wasn’t a bad tent. Somebody laughed, and then it was all right. You were all back at it by two.`,
          fx: { cutter: 12, craft: 4, mood: 2 },
        },
        {
          label: `Write back`,
          line: `You wrote six pages. ${c.critic} printed them, under “Letters”, next to one about a cat.`,
          fx: { critic: -12, name: 2, mood: -3 },
        },
      ],
    }),
  },
  vess: {
    odds: 1,
    when: (_, f) => f.label?.title === "own" && f.name >= 30,
    scene: (s, _, c) => ({
      title: "You could keep the rest of yourself",
      text: `${c.vess} buys names, for the Ostrander Group. They’d like “${s.name}”. They’d own it, for anything with a hem. You could go on using it at the doctor’s. “You could keep the rest of yourself,” says ${first(c.vess)}.`,
      answers: [
        {
          label: "Ask what it’s worth · a better price if you ever sell",
          line: `${c.vess} wrote a number on a napkin, and you said, “Is that a phone number?” He crossed it out and wrote a better one. You’ve kept the napkin.`,
          fx: { mood: 3 },
        },
        {
          label: "Say that it’s in use",
          line: `“For now,” said ${c.vess}, quite nicely, and paid for lunch. They’ve bought everybody else who was in the restaurant.`,
          fx: { name: 2, cutter: 8 },
        },
      ],
    }),
  },
  mats: {
    odds: 1,
    when: (s, f) => nameLost(f) && s.age >= f.sold!.age + 2,
    scene: (s, _, c) => ({
      title: "Your name on a car mat",
      text: `You’re in a petrol station. There’s a set of car mats by the till, and it says “${s.name}” on them, in your handwriting. They come with an air freshener. That’s called “${s.name}” as well. It’s pine.`,
      answers: [
        {
          label: "Buy them",
          line: "You wipe your feet on yourself every morning. It’s quite good for you. The mats are hard-wearing, you’ll give them that.",
          cash: -30,
          fx: { mood: 2 },
        },
        {
          label: `Ring ${c.vess}`,
          line: `${c.vess} was very nice about it. He asked who was calling. You told him, and there was a pause, and he said that you couldn’t, actually.`,
          fx: { mood: -6 },
        },
      ],
    }),
  },
  cushion: {
    odds: 0.9,
    when: (s, f) => nameLost(f) && s.age >= f.sold!.age + 1,
    scene: () => ({
      title: "Signed by the maker",
      text: "You made a cushion for the school raffle and signed it. A letter’s come from the Ostrander Group. The cushion has a hem. The signature’s theirs. They’d like it back by Friday, and they’d like the cushion unstuffed.",
      answers: [
        {
          label: "Sign everything with a cross from now on",
          line: "People have started asking for the cross. You’ve seen somebody with it on a bag. You didn’t make the bag.",
          fx: { name: 5, mood: 4 },
        },
        {
          label: "Sign it again, bigger",
          line: "They fined you $1,500. The cushion went for two thousand. The school’s got a new roof on the bike shed, and it’s got your name on it, and it hasn’t got a hem.",
          cash: -1500,
          fx: { name: 10, mood: 8 },
        },
        {
          label: "Send them the cushion",
          line: "They unstuffed it and sent you the stuffing.",
          fx: { mood: -5 },
        },
      ],
    }),
  },
  boat: {
    odds: 1,
    when: (s, f) => !!f.label?.partner && s.age >= f.label.partner.from + 2,
    scene: (s, _, c) => ({
      title: "The Petty Cash",
      text: `${c.partner} does your books, and has bought a boat. It’s called The Petty Cash. ${first(c.partner)} says that it’s a joke. They’d like you to come and break a bottle on it.`,
      answers: [
        {
          label: "Break the bottle",
          line: `It took three goes. ${c.partner} winced each time, like somebody who knew what a bottle cost.`,
          fx: { partner: 10, mood: 3 },
        },
        {
          label: "Ask where the boat came from",
          line: crooked(s)
            ? `“An aunt,” said ${c.partner}. Then, when you asked her name, “Aunt.” You might want a look at those books.`
            : `“An aunt,” said ${c.partner}, and showed you a photograph of her, at the wheel of it, in a hat. It’s a real aunt. There’s been a bit of a silence since.`,
          fx: { partner: crooked(s) ? -5 : -18 },
        },
      ],
    }),
  },
  quiet9: {
    odds: 0.85,
    when: (_, f) => !!f.label && f.label.seasons >= 2,
    scene: (_, __, c) => ({
      title: "All nine machines",
      text: `The workroom has stopped. It’s all nine machines. You hadn’t known that there was a noise until it wasn’t there. ${c.cutter} has a list for you. There’s one thing on it, and it’s Friday afternoons.`,
      answers: [
        {
          label: "Give everybody Fridays",
          line: `${c.cutter} nodded and crossed it off. The machines started up again one at a time. You get more done in four and a half days than you did in five, and nobody’s allowed to mention it.`,
          cash: -2000,
          fx: { cutter: 25, craft: 3, mood: 4 },
        },
        {
          label: "Say that it’s a bad time",
          line: "They went back to work. Every coat you sold that season had one sleeve a quarter of an inch longer. You’ll never prove it.",
          fx: { cutter: -25, name: -4 },
        },
      ],
    }),
  },
  ducks: {
    odds: 0.7,
    when: (_, f) => f.label?.factory === "boyle" && f.label.seasons >= 1,
    scene: (_, __, c) => ({
      title: "This year’s mauve",
      text: `The river behind Boyle’s mill is mauve. It’s this year’s mauve. It’s your mauve. ${c.boyle} has worked there since they were fifteen, and says the ducks don’t mind. The ducks are mauve as well.`,
      answers: [
        {
          label: "Pay for the filters",
          line: `The river came back grey and then, one morning, clear. ${c.boyle} said they’d never seen the bottom of it. There was a bicycle. It was theirs.`,
          cash: -4500,
          fx: { name: 4, mood: 7 },
        },
        {
          label: "Change the colour",
          line: "You went to beige. Nobody can tell. The ducks have gone in with the landscape, and two have been sat on.",
          fx: { name: -3, mood: -4 },
        },
      ],
    }),
  },
  heron: {
    odds: 1,
    late: true,
    after: ["ducks", 9],
    when: () => true,
    scene: (s, _, c) => ({
      title: "News from the river",
      text:
        did(s, "ducks") === 0
          ? `${c.boyle} has written. There’s a kingfisher at the mill. Nobody there had seen one outside a book. They’ve sent a photograph, and it’s of some water and a thumb.`
          : `The council has dug up the river bed behind the mill. It’s striped, like a cake, and your mauve’s in the middle. ${c.boyle} has sent you a slice in a jar. They want to know who’s paying.`,
      answers:
        did(s, "ducks") === 0
          ? [
              {
                label: "Go and look",
                line: `You sat on the wall with ${c.boyle} for three hours and didn’t see it. It was there, they said. It’s just quick.`,
                fx: { mood: 8 },
              },
              {
                label: "Put the thumb on a shirt",
                line: "It sold very well. Nobody’s asked what it is. You’d tell them it was a river.",
                cash: 1500,
                fx: { mood: 5, name: 2 },
              },
            ]
          : [
              {
                label: "Pay your stripe of it",
                line: "You paid for an inch and a half of river. It’s the only thing you’ve ever bought by the inch that wasn’t cloth.",
                cash: -3500,
                fx: { mood: 3, name: 3 },
              },
              {
                label: "Keep the jar, and say nothing",
                line: "It’s on the windowsill. It’s still a very good mauve.",
                fx: { mood: -5, name: -4 },
              },
            ],
    }),
  },
  tabitha: {
    odds: 0.8,
    when: (_, f) => !!f.label,
    scene: (_, __, c) => ({
      title: "Under the cutting table",
      text: `There’s somebody asleep under your cutting table. It’s ${c.tabitha}, from the school up the road. Tabitha is fifteen, and has been coming in at night for a month. They’ve been fixing your buttonholes. You’d thought that was you.`,
      answers: [
        {
          label: "Cut them a key",
          line: `${c.tabitha} comes at four now, through the door, and does their homework on your samples. There’s algebra in several of your linings.`,
          fx: { craft: 3, cutter: 8, mood: 6 },
        },
        {
          label: "Send them home with a machine",
          line: `You carried it to the bus stop between you. ${c.tabitha}’s mother has written to say thank you, and that it’s extremely loud.`,
          cash: -250,
          fx: { mood: 5 },
        },
      ],
    }),
  },
  algebra: {
    odds: 1,
    late: true,
    after: ["tabitha", 14],
    when: () => true,
    scene: (s, f, c) => ({
      title: "Algebra",
      text: `${c.tabitha} didn’t go into clothes. ${first(c.tabitha)} reads contracts for the Ostrander Group, and still does their own buttonholes. ${nameLost(f) ? "They’ve been looking at the contract with your name in it." : "They’ve been reading contracts, and thinking of you."} They say that there’s a mistake in the algebra.`,
      answers: [
        {
          label: "Ask them to show you",
          line:
            did(s, "tabitha") === 0
              ? `${c.tabitha} put your old key on the table, and then a page with one line underlined. If Ostrander ever has your name, you could get it back for a good deal less than they’d say.`
              : `${c.tabitha} drew it on a napkin. It was a very small mistake, and they’d mended it by Monday. They did send you a hat.`,
          fx: { mood: 7 },
        },
        {
          label: "Ask how the machine is",
          line: "Still loud. You talked about buttonholes until the café shut. There was one in the briefcase to show you.",
          fx: { mood: 7, craft: 2 },
        },
      ],
    }),
  },
  audit: {
    odds: 1,
    after: ["ledger", 5, 2],
    when: (s) => !s.crime?.case,
    scene: (s, _, c) => ({
      title: "Two sets of books",
      text: `There’s an auditor at the door with a small wheeled suitcase. ${c.partner} has gone out of the back with the other set of books. You’ve got the set that adds up. It adds up rather too well.`,
      answers: [
        {
          label: "Hand over everything you took",
          line: `The auditor gave you a receipt. ${c.partner} sent a postcard of a boat.`,
          cash: -16000,
          fx: { name: -6, mood: -2 },
          do: () => dropPartner(s),
        },
        {
          label: `Say that it was all ${first(c.partner)}`,
          line: `It was mostly ${first(c.partner)}. The auditor looked at the handwriting, and looked at you, and zipped up the suitcase.`,
          odds: 50,
          fx: { mood: -3 },
          do: () => dropPartner(s),
          lose: {
            line: "The auditor turned the book round. It was your handwriting. It was quite neat, you’d always thought.",
            fx: { name: -12 },
          },
        },
      ],
    }),
  },
  // For afterwards.
  charity: {
    odds: 0.85,
    late: true,
    when: (s, f) => s.age >= 55 && !f.label && f.exits.length && sold(f),
    scene: () => ({
      title: "Four dollars",
      text: "There’s a girl in the charity shop in one of your coats. It’s from the second year. It’s four dollars. She’s looking in the mirror with her head on one side. She hasn’t found the inside pocket.",
      answers: [
        {
          label: "Tell her about the pocket",
          line: "She put her hand in, and there was a glove in there. “How did you know?” she said. You said that they used to make them like that.",
          fx: { mood: 9 },
        },
        {
          label: "Let her find it",
          line: "You were still in the shop, pretending to read a jigsaw, when she did. She laughed out loud. She bought it.",
          fx: { mood: 9 },
        },
      ],
    }),
  },
  drawer: {
    odds: 0.8,
    late: true,
    when: (s, f) =>
      s.age >= 62 && f.ties.cutter >= 55 && did(s, "seams") !== undefined,
    scene: (s, _, c) => ({
      title: "“That one’s all right”",
      text: `${c.cutter} has died, at ninety-four, with a pin in their cardigan. They’ve left you a drawer. It’s patterns, and under the patterns there’s ${did(s, "seams") === 0 ? "one of your first seams, mounted on card" : "your peg bag"}. On the back it says, “This one was all right.”`,
      answers: [
        {
          label: "Put it over the sewing machine",
          line: "You’ve looked at it quite hard. It is all right. It’s very slightly crooked, and it’s held for forty years.",
          fx: { mood: 7 },
        },
        {
          label: "Show it to somebody who’s just starting",
          line: "They turned it over and over. “No,” they said, and then, “Oh.”",
          fx: { mood: 8 },
        },
      ],
    }),
  },
  rivals: {
    odds: 0.8,
    late: true,
    when: (s) =>
      s.age >= 60 &&
      did(s, "stairs") !== undefined &&
      did(s, "cancelled") !== undefined,
    scene: (_, f, c) => ({
      title: "Front row, aisle seat",
      text: `${c.rival} has sent a car for you. There’s a show, and there are two seats, and it’s just so the two of you can be rude about it. ${f.ties.rival >= 50 ? "There’s a sandwich on your seat." : "You haven’t spoken in years. There’s half a sandwich on your seat."}`,
      answers: [
        {
          label: "Be rude about it",
          line: `You were asked to leave before the hats. ${c.rival} said that it was the best show they’d ever been thrown out of.`,
          fx: { rival: 20, mood: 9 },
        },
        {
          label: "Say that it was rather good",
          line: `“I know,” said ${c.rival}. “Isn’t it awful?” You held the other end of the sandwich until the lights came up.`,
          fx: { rival: 15, mood: 8 },
        },
      ],
    }),
  },

  // In the middle of your own show.
  blackout: {
    odds: 1,
    now: true,
    when: show,
    scene: (_, __, c) => ({
      title: "The lights have gone",
      text: `The lights have gone, in the whole street. There are three hundred people out there in the dark, and ${c.critic} is one of them. ${c.cutter} has found a box of bicycle lamps.`,
      answers: [
        {
          label: "Pin a lamp on everybody, and go",
          line: "They came out one at a time, like very well-dressed cyclists. People were still talking about it in the chip shop. Several of them thought it was the idea.",
          fx: { name: 12, critic: 12, cutter: 6, mood: 7 },
          odds: 70,
          lose: {
            line: "The third one met the fourth one. You could hear it all the way down.",
            fx: { name: -4, mood: -4 },
          },
        },
        {
          label: "Send everybody home with a coat",
          line: "They walked back through the dark in your whole collection. You got about half of it back. The other half’s still out there, working.",
          cash: -2500,
          fx: { name: 9, mood: 5 },
        },
        {
          label: "Wait for the electricity",
          line: "It was two hours. You had a good audience at the end of it, in the sense that they were kind people.",
          fx: { name: -4, critic: -8 },
        },
      ],
    }),
  },
  goat: {
    odds: 1,
    now: true,
    when: show,
    scene: (_, __, c) => ({
      title: "There’s a goat",
      text: `There’s a goat on your runway. Nobody booked a goat. It’s got to the end, and it’s posing. ${c.muse} is standing behind it in the last coat, waiting to go on.`,
      answers: [
        {
          label: `Send ${first(c.muse)} out with the goat`,
          line: `They walked back together, quite slowly. It was the closing picture in nine countries. The goat has an agent now. It’s ${c.agent}.`,
          fx: { name: 12, muse: 10, mood: 8 },
        },
        {
          label: "Get the goat off",
          line: "You were in the photograph after all, from behind, pulling. The goat ate the cue cards and most of a hat.",
          fx: { name: 4, critic: -4, mood: -2 },
        },
      ],
    }),
  },
  shoes: {
    odds: 1,
    now: true,
    when: show,
    scene: (_, __, c) => ({
      title: "Forty left shoes",
      text: `The shoes have come. There are forty of them, and they’re all left. It’s nine minutes to eight. ${c.cutter} says that in the war they’d have been glad of a left shoe, and ${first(c.cutter)} isn’t that old.`,
      answers: [
        {
          label: "Send everybody out barefoot",
          line: "You could hear the clothes. Nobody had ever heard the clothes before. It was very quiet, and then it wasn’t.",
          fx: { name: 9, critic: 8, mood: 5 },
        },
        {
          label: "Buy the front row’s shoes off them",
          line: `${c.critic} wrote the whole review in their socks. They’ve never mentioned it. They got the wrong pair back.`,
          cash: -800,
          fx: { name: 7, critic: 5, mood: 6 },
        },
      ],
    }),
  },
  ledger: {
    odds: 1,
    now: true,
    when: (s, f) =>
      !!f.label?.partner && f.label.partner.skim > 0 && crooked(s),
    scene: (_, f, c) => {
      const skim = f.label!.partner!.skim;
      return {
        title: "Thread, miscellaneous",
        text: `You’ve found it. It’s under “Thread, miscellaneous”, and it comes to ${money(skim)}. You don’t get through that much thread. ${c.partner} is in the doorway, with two coffees.`,
        answers: [
          {
            label: "Take it back, and show them the door",
            line: `${c.partner} wrote you a cheque for half and said that the rest was mostly boat. They left both coffees. You’re on your own now.`,
            cash: Math.floor(skim / 2),
            fx: { partner: -50, mood: 2 },
            do: () => delete f.label!.partner,
          },
          {
            label: "Ring the police",
            line: `They took ${c.partner} away past the workroom. Nobody looked up. ${c.cutter} had known since March, and had been waiting for you to ask. Most of it came back.`,
            cash: Math.floor(skim * 0.8),
            fx: { partner: -50, name: -3, cutter: 5 },
            do: () => delete f.label!.partner,
          },
          {
            label: "Ask for half · fraud",
            line: `${c.partner} looked at you with real respect, and it was horrible. You’ve got your own line now. It’s “Buttons, miscellaneous”.`,
            cash: skim,
            fx: { partner: 20, mood: -6 },
          },
        ],
      };
    },
  },
};
const sold = (f: Fashion) =>
  f.exits.some((e) => !["dropped", "lastwalk", "modelled"].includes(e.how));
const dropPartner = (s: Life) => {
  if (s.fashion!.label) delete s.fashion!.label.partner;
};
export const troubles = ["blackout", "goat", "shoes"] as const;

// What an answer changes that isn’t a number on your own page.
export function consequence(
  s: Life,
  key: string,
  answer: number,
  won: boolean,
) {
  if (key === "daughter" && !answer) leave(s, "daughter");
  if (key === "door" && answer === 1) leave(s, "scandal");
  if (
    (key === "receipt" && !answer) ||
    (key === "ledger" && answer === 2) ||
    (key === "audit" && answer === 1 && !won)
  )
    remember(beginCrime(s), "fraud", s.age);
  // Last, because the charge sheet is the next thing you see.
  if (key === "audit" && answer === 1 && !won) {
    dropPartner(s);
    arrest(s, "fraud", 60);
  }
}
const cost = (r: Reply) => Math.max(0, -(r.cash ?? 0));
export const offered = (s: Life, r: Reply) =>
  !r.hide &&
  (!cost(r) || cost(r) <= s.cash) &&
  (r.energy ?? 0) <= Math.max(0, s.energy);
export const fits = (s: Life, key: string) => {
  const f = s.fashion!,
    q = scenes[key];
  if (did(s, key) !== undefined || (f.end && !q.late)) return false;
  if (q.after) {
    const d = f.deeds.find((x) => x.key === q.after![0]);
    if (
      !d ||
      s.age < d.age + q.after[1] ||
      (q.after[2] !== undefined && d.answer !== q.after[2])
    )
      return false;
  }
  return !!q.when(s, f);
};
export const view = (s: Life, key: string) =>
  scenes[key].scene(s, s.fashion!, cast(s));
export const won = (s: Life, key: string, i: number, odds?: number) =>
  odds === undefined || chance(s, "reply:" + key + i) < odds;
export function apply(s: Life, fx: Fx = {}) {
  const f = s.fashion!;
  for (const [key, by] of Object.entries(fx) as [keyof Fx, number][]) {
    if (key === "craft" || key === "name") f[key] = clamp(f[key] + by);
    else if (key === "mood") s.mood = clamp(s.mood + by);
    else if (key === "book") {
      if (f.model) f.model.book = clamp(f.model.book + by);
    } else if (key === "love") {
      if (!s.dating) continue;
      const p = s.people.peer;
      p.trust = clamp(p.trust + by);
      p.closeness = clamp(p.closeness + Math.round(by / 2));
    } else f.ties[key] = clamp(f.ties[key] + by);
  }
}
