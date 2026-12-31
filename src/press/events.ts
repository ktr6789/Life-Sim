import type { Life, Choice } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { begin } from "../crime/state";
import { imprison } from "../crime/law";
import { briefs } from "./briefs";
import { leads } from "./leads";
import {
  available,
  buried,
  finish,
  note,
  onPaper,
  wrong,
  type Event,
} from "./state";

type Answer = [
  label: string,
  line: string,
  fee: number,
  reach: number,
  effect?: () => void,
];
type Scene = [Event | string, string, string, Answer, Answer];

function next(s: Life, pending: boolean): Scene | null {
  const q = s.press;
  if (
    !q ||
    !available(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length
  )
    return null;
  const owed = (k: Event) => !q.seen.includes(k);
  const bad = q.clips.find((r) => wrong(s, r));
  const prize = q.clips.find((r) => r.prize);
  const first = q.clips[0];
  const leak = q.clips.find(
    (r) => !buried(r) && r.method !== "burn" && r.accuse && !wrong(s, r),
  );
  const dated = (age: number, delay: number) => s.age >= age + delay;
  if (bad && owed("wrong") && dated(bad.age, 1)) {
    const name = leads[bad.id].subject;
    return [
      "wrong",
      "The same size type",
      name +
        " sends back your piece, ‘" +
        leads[bad.id].title +
        "’, with a ruler. “If you correct it I want the same size type. My name, too.”",
      [
        "Run a full correction",
        "You gave " +
          name +
          " the same space. They used half of it for a photograph of the people they work with.",
        0,
        6,
        () => {
          q.corrected = true;
        },
      ],
      [
        "Stand by it",
        "The next letter from " + name + " was addressed to your insurer.",
        0,
        -8,
      ],
    ];
  }
  if (prize && owed("award") && dated(prize.age, 1))
    return [
      "award",
      "The brass nib",
      "You’ve won the Brass Nib for ‘" +
        leads[prize.id].title +
        "’. The organisers want to play an extract at dinner.",
      [
        "Give the speech",
        "The applause began while you were still thanking the people who spoke to you.",
        0,
        5,
      ],
      ["Post it straight home", "The nib came in a box marked CUTLERY.", 0, 1],
    ];
  if (
    prize &&
    wrong(s, prize) &&
    !owed("award") &&
    owed("audit") &&
    dated(prize.age, 3)
  )
    return [
      "audit",
      "Bring the box",
      "The prize committee has compared your story with the record. They’ve sent a prepaid envelope with little air bubbles inside.",
      [
        "Give the nib back",
        "The committee left an empty line between two winners. You know exactly how long your name is.",
        0,
        -6,
        () => {
          q.returned = true;
        },
      ],
      [
        "Keep it · lose readers",
        "You kept the nib. The committee published the correspondence.",
        0,
        -15,
      ],
    ];
  if (
    leak &&
    q.source === "in" &&
    owed("court") &&
    dated(leak.age, 3) &&
    !s.crime?.case
  )
    return [
      "court",
      "State the name",
      "The court wants the name behind ‘" +
        leads[leak.id].title +
        "’. Sol, the records clerk, has put the phone down beside the radio so you can hear the verdict together. Refusal means a year inside, loss of paid work, rented housing and public office.",
      [
        "Identify Sol",
        "Sol heard you say the surname before the radio did. The line went dead.",
        0,
        -4,
        () => {
          q.source = "out";
        },
      ],
      [
        "Keep silent · 1 year in prison",
        "You kept Sol’s name out of the transcript.",
        0,
        9,
        () => {
          q.source = "safe";
          begin(s).record.push({ age: s.age, kind: "contempt", years: 1 });
          imprison(s, "contempt", 1);
        },
      ],
    ];
  if (bad && !owed("wrong") && owed("return") && dated(bad.age, 12)) {
    const name = leads[bad.id].subject;
    return [
      "return",
      "The first result",
      name +
        " sends a printout of a search for their name. Your story still comes first. " +
        (q.corrected
          ? "The correction is on page nine."
          : "There’s still no correction."),
      [
        "Put their account first",
        name + " sent back the link. “Look. It fits on one screen.”",
        0,
        3,
        () => {
          q.corrected = true;
        },
      ],
      [
        "Leave the archive alone",
        "Every year another employer asks " + name + " about the story.",
        0,
        -4,
      ],
    ];
  }
  if (first && owed("box") && dated(first.age, 24))
    return [
      "box",
      "Box 41",
      "A researcher opens a folder marked ‘" +
        leads[first.id].title +
        "’. " +
        (buried(first)
          ? "There’s a blank space where your story might have gone."
          : "There’s your first paragraph, cut out with pinking shears.") +
        " They ask what else was in your notebook.",
      [
        "Read the missing lines",
        "The researcher stopped you twice to check a date. They were right the second time.",
        0,
        3,
      ],
      [
        "Close the folder",
        "You asked for another twenty years. The archivist wrote it down in pencil.",
        0,
        0,
      ],
    ];
  if (
    q.end ||
    (!pending && quietYear(s, true)) ||
    yearRoll(s, "newsroom:call") >= 0.31
  )
    return null;
  if (onPaper(q)) {
    if (owed("cuts") && q.years >= 4)
      return [
        "cuts",
        "Eight pages thinner",
        q.paper +
          " is dropping the Saturday section. Dot Fane is dividing a map of the suburbs with scissors. Pay on the desk will fall.",
        [
          "Take the outer suburbs",
          "You acquired a stretch of coast and both sides of a notorious roundabout.",
          0,
          4,
        ],
        [
          "Go freelance",
          "You took your contacts and a cardboard tube of maps.",
          0,
          1,
          () => {
            q.desk = "tip";
          },
        ],
      ];
    if (owed("buyer") && q.years >= 11)
      return [
        "buyer",
        "The new proprietor",
        "The Tallow chain has bought " +
          q.paper +
          ". They want every town to have the same front page. A picture of a different fountain in each edition will do.",
        [
          "Take the bonus · earn $3,000",
          "The fountain in your edition had been demolished eight years earlier.",
          3000,
          -7,
        ],
        [
          "Keep a local page",
          "You saved one page by agreeing to set the crossword yourself.",
          0,
          5,
        ],
      ];
    if (owed("stop") && q.years >= 20)
      return [
        "stop",
        "Hold the last train",
        q.paper +
          " is folding. There’s one train left that can carry the last edition out to the country.",
        [
          "Stay to the end",
          "You helped load the bundles. The guard asked for a copy to sit on.",
          0,
          0,
          () => finish(s, "closed"),
        ],
        [
          "Take the subscriber list",
          "Your first independent edition went out in envelopes. Seven hundred people wrote back.",
          0,
          8,
          () => {
            q.desk = "independent";
          },
        ],
      ];
  }
  if (q.desk === "war" && owed("war"))
    return [
      "war",
      "Two seats to the border",
      "The driver has room for you and the camera case. Your interpreter is standing in the road with a bag of oranges. The pictures would pay for the trip.",
      [
        "Leave the case",
        "You ate oranges together until the lights of the checkpoint disappeared.",
        0,
        4,
      ],
      [
        "Send the pictures · earn $6,000",
        "You got a wire transfer and a message asking if you’d heard anything from the interpreter.",
        6000,
        -5,
      ],
    ];
  if (q.desk === "tv" && owed("screen"))
    return [
      "screen",
      "Seven seconds",
      "The producer wants tears. The interviewee says they can manage a second take if somebody turns off the fan.",
      [
        "Cut away",
        "For seven seconds the country looked at a very ordinary kitchen clock.",
        0,
        3,
      ],
      [
        "Run it twice · earn $800",
        "The second take went into the trailer. The interviewee sent a bill for acting.",
        800,
        -3,
      ],
    ];
  if (q.desk === "editor" && owed("staff"))
    return [
      "staff",
      "Your blue pencil",
      "Nix Peel has applied to work for you. The sample article makes a persuasive case for abolishing editors.",
      [
        "Hire Nix",
        "The first argument was about a comma. It lasted until the printers rang.",
        0,
        6,
      ],
      [
        "Sell the article · earn $900",
        "Nix sold the sequel to somebody else.",
        900,
        -2,
      ],
    ];
  if (q.source !== "out" && owed("client") && q.years >= 2)
    return [
      "client",
      "Three rings",
      "Sol rings three times, hangs up and rings again. “Have you got a minute? It isn’t a story. My kettle’s making a noise.”",
      [
        "Stay on the line",
        "You heard a click. Sol laughed. “I miss having somebody here for that bit.”",
        0,
        3,
      ],
      [
        "Ask for a tip",
        "Sol sent you the directory of public offices with your own number underlined.",
        0,
        -2,
      ],
    ];
  if (s.age >= 68 && owed("old"))
    return [
      "old",
      "The cub",
      "A young reporter has brought a recorder. They want to know how you got started. Five minutes in, you realise they’re writing your obituary.",
      [
        "Check the spelling",
        "You dictated a list of people who should get a mention.",
        0,
        2,
      ],
      [
        "Offer to write it · earn $250",
        "You billed by the word and left the date blank.",
        250,
        1,
      ],
    ];
  const left = briefs.map((_, i) => i).filter((i) => !q.briefs.includes(i));
  if (!left.length) return null;
  const i = left[Math.floor(yearRoll(s, "newsroom:brief") * left.length)];
  const [title, text, a, b] = briefs[i];
  return [String(i), title, text, a, b];
}
export function pressBirthday(
  s: Life,
  pending = false,
  answer?: string,
): Choice | null {
  const scene = next(s, pending);
  if (!scene) return null;
  const [key, title, text, a, b] = scene;
  const id = "newsroom:event:" + key + ":";
  if (answer) {
    if (answer !== id + "a" && answer !== id + "b") return null;
    const [, line, fee, reach, effect] = answer === id + "a" ? a : b;
    if (Number.isInteger(Number(key))) s.press!.briefs.push(Number(key));
    else s.press!.seen.push(key);
    s.cash += fee;
    note(s, line, Math.sign(reach) * 2, reach);
    effect?.();
  }
  return { title, text, options: { [id + "a"]: a[0], [id + "b"]: b[0] } };
}
