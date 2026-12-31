import type { Life } from "../life";
import { brood, shift, present } from "../raising/state";
import { married } from "../relationships/romance";
import { clamp, familyParents } from "../relationships/shared";
import { serving } from "../service/state";
import { did, scores, wins } from "./state";

type Effect =
  | "friend"
  | "partner"
  | "mood"
  | "skill"
  | "cash"
  | "heat"
  | "standing"
  | "voice"
  | "child";
type Reply = [string, string, Effect, number];
export type Echo = {
  key: string;
  when: (s: Life) => boolean;
  prompt: string;
  answers: [Reply, Reply];
};
export const echoes: Echo[] = [
  {
    key: "hiring",
    when: (s) =>
      s.cash >= 180 && !!(s.empire?.firm || s.business) && did(s, "fence"),
    prompt:
      "Darcy, who called you Bin Breath for a term, has applied for work. The reference says good with people.",
    answers: [
      [
        "Offer a paid trial · $180",
        "Darcy finished the shift, took the pay and declined the job.",
        "cash",
        -180,
      ],
      [
        "Explain the gap in the reference",
        "Darcy remembered the fence. “I thought you’d forgotten.” You hadn’t.",
        "mood",
        4,
      ],
    ],
  },
  {
    key: "detective",
    when: (s) => !!s.crime?.heat && did(s, "rival") && !did(s, "peace"),
    prompt:
      "Detective C has your file. The last time you sat opposite each other there was a prize for first place.",
    answers: [
      [
        "Try the old rivalry",
        "C asked for another month to go through the figures. Thorough as ever.",
        "heat",
        12,
      ],
      [
        "Ask for a different detective",
        "C declared the connection. The replacement had six other cases.",
        "heat",
        -6,
      ],
    ],
  },
  {
    key: "wedding",
    when: (s) => married(s) && did(s, "secret", 0) && !did(s, "cover"),
    prompt:
      "In the wedding video F starts to tell the motel story. The picture cuts to cake. Your spouse wants the rest.",
    answers: [
      [
        "Ask F first",
        "F came over with photographs. You watched the rest together.",
        "partner",
        8,
      ],
      [
        "Keep the old promise",
        "Your spouse watched the cake go round once more in silence.",
        "partner",
        -4,
      ],
    ],
  },
  {
    key: "campaign",
    when: (s) =>
      !!s.politics && s.politics.party !== "none" && scores(s).thorn >= 2,
    prompt:
      "Your party has found your school reports. One says “a danger to orderly meetings”.",
    answers: [
      [
        "Print it on the leaflets",
        "The first box went in an hour. The head asked for a copy.",
        "voice",
        8,
      ],
      [
        "Deny it",
        "The school released the minutes. You’d moved to abolish Tuesday.",
        "voice",
        -9,
      ],
    ],
  },
  {
    key: "uniform",
    when: (s) => serving(s) && scores(s).rock >= 2,
    prompt:
      "A recruit asks for you by name. F said you were good at sitting with people on bad days.",
    answers: [
      [
        "Stay after duty",
        "You missed dinner. The recruit came back in the morning.",
        "standing",
        7,
      ],
      [
        "Send them up the chain",
        "The boss wanted to know why the first friendly face had sent them away.",
        "standing",
        -4,
      ],
    ],
  },
  {
    key: "kid",
    when: (s) =>
      brood(s).some((k) => present(s, k) && k.age >= 5 && k.age < 18) &&
      scores(s).star >= 2,
    prompt:
      "Your child comes home with 92. You can hear yourself about to ask what happened to the eight.",
    answers: [
      [
        "Put it on the fridge",
        "In the morning yours was beside it. Someone had kept both.",
        "child",
        8,
      ],
      [
        "Ask about the eight",
        "Next term you had to ask to see the report.",
        "child",
        -6,
      ],
    ],
  },
  {
    key: "chips",
    when: (s) => s.dating && did(s, "crush"),
    prompt:
      "Darcy is serving chips. Your partner wants to know why you’ve gone bright red.",
    answers: [
      [
        "Tell the whole story",
        "Darcy supplied the parts you’d polished up. Your partner ordered another portion.",
        "partner",
        6,
      ],
      [
        "Pretend you’ve never met",
        "Darcy used your school nickname. The walk home took ages.",
        "partner",
        -7,
      ],
    ],
  },
  {
    key: "shop",
    when: (s) => wins(s, "hustle") >= 2,
    prompt:
      "A padded envelope arrives from Darcy. Inside is your old tuckshop ledger and a final dividend of $240.",
    answers: [
      [
        "Bank it",
        "The bank asked for a business name. You gave them your locker number.",
        "cash",
        240,
      ],
      [
        "Buy the class lunch",
        "F ordered everything on the menu except sweets.",
        "friend",
        10,
      ],
    ],
  },
  {
    key: "opening",
    when: (s) => wins(s, "plan") === 3,
    prompt:
      "Your school is naming the quiet room after you. They want a speech.",
    answers: [
      [
        "Accept in silence",
        "Six people sat together for a minute. The caretaker timed it.",
        "mood",
        10,
      ],
      [
        "Ask for another room instead",
        "You learnt how to write a grant application. They got the room.",
        "skill",
        5,
      ],
    ],
  },
  {
    key: "stove",
    when: (s) =>
      s.age < s.people[familyParents(s)[0]].lostAt && did(s, "home", 1),
    prompt:
      "P sends the old soup recipe. The last instruction reads “Let the kid go out sometimes.”",
    answers: [
      ["Make a pot", "For once it tasted the way you remembered.", "mood", 8],
      [
        "Send back a correction",
        "P rang, laughing. You talked until the bottom caught.",
        "skill",
        3,
      ],
    ],
  },
  {
    key: "mural",
    when: (s) => did(s, "fence"),
    prompt:
      "A school mural is going over the fence where Darcy used to call you names. There’s an invitation to paint.",
    answers: [
      [
        "Take a brush",
        "You covered the last letter with a very large fish.",
        "mood",
        9,
      ],
      [
        "Send F instead",
        "F sent a picture. You could just make out a green fin.",
        "friend",
        6,
      ],
    ],
  },
  {
    key: "reference",
    when: (s) => s.pay > 0 && scores(s).star >= 3,
    prompt:
      "T wants someone to take a student for a day at work. “A bit like you. Sorry.”",
    answers: [
      [
        "Make room",
        "By lunch the kid had found a quicker way to do your paperwork.",
        "skill",
        5,
      ],
      [
        "Suggest F",
        "F called to thank you. The student had fixed the printer.",
        "friend",
        5,
      ],
    ],
  },
  {
    key: "story",
    when: (s) => scores(s).bluff >= 2,
    prompt:
      "F is writing up the class history. Your contributions have been filed under Fiction.",
    answers: [
      [
        "Supply footnotes",
        "F moved three stories to Possibly True.",
        "friend",
        7,
      ],
      [
        "Demand a correction",
        "F sent the book back with a new section called Litigation.",
        "friend",
        -6,
      ],
    ],
  },
  {
    key: "receipt",
    when: (s) => scores(s).dealer >= 2,
    prompt:
      "The reunion committee wants you on the till. “You were always good with small change.”",
    answers: [
      [
        "Run the door",
        "You balanced the box to a cent and earned $80.",
        "cash",
        80,
      ],
      [
        "Go as a guest",
        "You spent all night on the floor with F looking for an earring.",
        "friend",
        8,
      ],
    ],
  },
  {
    key: "table",
    when: (s) => scores(s).rock >= 3,
    prompt:
      "F has put you down as emergency contact again. The form is for a walking club in another country.",
    answers: [
      [
        "Leave your number",
        "At three in the morning you learnt the word for blister.",
        "friend",
        9,
      ],
      [
        "Ask to come off the list",
        "F crossed it out. Your phone stayed quiet all weekend.",
        "mood",
        4,
      ],
    ],
  },
  {
    key: "reckoning",
    when: (s) => scores(s).thorn >= 3,
    prompt:
      "The deputy has retired. The class wants you to deliver a box of everything ever confiscated.",
    answers: [
      [
        "Take it round",
        "You stayed for tea. The deputy still knew your address.",
        "mood",
        6,
      ],
      ["Auction the contents", "The whistle alone fetched $60.", "cash", 60],
    ],
  },
];
export function effect(s: Life, [, , field, value]: Reply) {
  switch (field) {
    case "cash":
      s.cash += value;
      break;
    case "heat":
      s.crime!.heat = clamp(s.crime!.heat + value);
      break;
    case "voice":
      s.politics!.voice = clamp(s.politics!.voice + value);
      break;
    case "standing":
      s.service!.standing = clamp(s.service!.standing + value);
      break;
    case "child": {
      const child = brood(s).find(
        (k) => present(s, k) && k.age >= 5 && k.age < 18,
      )!;
      shift(s, child, { warm: value });
      break;
    }
    case "partner":
    case "friend": {
      const person = field === "friend" ? s.people.friend : s.people.peer;
      person.trust = clamp(person.trust + value);
      break;
    }
    default:
      s[field] = clamp(s[field] + value);
  }
}
