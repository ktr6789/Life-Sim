import type { Life, Choice } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { begin } from "../crime/state";
import { imprison } from "../crime/law";
import { candidates, type Answer } from "./features";
import { briefs } from "./briefs";
import { leads } from "./leads";
import {
  available,
  buried,
  finish,
  features,
  run,
  type Feature,
  note,
  onPaper,
  wrong,
  type Event,
} from "./state";

type Scene = [Event | string, string, string, Answer, Answer];

function next(s: Life, pending: boolean, key?: string): Scene | null {
  const q = s.press;
  if (
    !q ||
    !available(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length
  )
    return null;
  // A saved decision owns its turn, even after a pace change or a game update.
  if (key && features.some((k) => k === key))
    return candidates(s).find((row) => row[0] === key) ?? null;
  const owed = (k: Event) => !q.seen.includes(k);
  const bad = q.clips.find((r) => wrong(s, r));
  const prize = q.clips.find((r) => r.prize);
  const first = q.clips[0];
  const leak = q.clips.find(
    (r) => !buried(r) && r.method !== "burn" && r.accuse && !wrong(s, r),
  );
  const dated = (age: number, delay: number) => s.age >= age + delay;
  const delay = bad?.method === "quote" && !bad.sued && !bad.prize ? 15 : 1;
  if (bad && owed("wrong") && dated(bad.age, key === "wrong" ? 1 : delay)) {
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
        "’. Merritt Foy, the records clerk, is listening to the live broadcast. Refusal means a year inside and can cost you paid work, a rented home and public office.",
      [
        "Identify Merritt",
        "Merritt heard you say the surname. That night the number went out of service.",
        0,
        -4,
        () => {
          q.source = "out";
        },
      ],
      [
        "Keep silent · 1 year in prison",
        "You kept Merritt’s name out of the transcript.",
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
  if (leak && q.source === "safe" && owed("promise") && dated(leak.age, 15))
    return [
      "promise",
      "A kettle boiling",
      "Three rings. A pause. Three rings. Merritt has retired from the records office. “You gave them a year of your life. I got to keep the rest of mine. Would you like to come round?”",
      [
        "Go round",
        "Merritt had laid the table for two. You talked about the neighbours until the tea went cold.",
        0,
        4,
      ],
      [
        "Stay on the line",
        "For an hour neither of you gave the other a reason to hang up.",
        0,
        2,
      ],
    ];
  const buriedStory = q.clips.find(buried);
  if (buriedStory && owed("invoice") && dated(buriedStory.age, 18))
    return [
      "invoice",
      "The carbon copy",
      "Yolande Crisp has found the missing file on ‘" +
        leads[buriedStory.id].title +
        "’. " +
        (buriedStory.method === "friend"
          ? "Your friend has already talked."
          : "There’s a payment of $5,000 beside your name.") +
        " “I’m giving you until lunch.”",
      [
        "Tell Yolande everything",
        "Yolande quoted you exactly. It took half a page.",
        0,
        -4,
      ],
      [
        "Say nothing",
        "Under your photograph ran the three words you used to hate. Declined to comment.",
        0,
        -10,
      ],
    ];
  const march = q.clips.find((r) => r.method === "crusade" && !wrong(s, r));
  if (march && owed("march") && dated(march.age, 2))
    return [
      "march",
      "The petition",
      "The petition over ‘" +
        leads[march.id].title +
        "’ is now too heavy for one person to lift. The organisers want you to lead the march. A broadcaster wants exclusive access.",
      [
        "Take the front handle",
        "You got as far as the corner before somebody fetched a shopping trolley. The council agreed to a hearing.",
        0,
        8,
      ],
      [
        "Sell access · earn $3,000",
        "At the first bend the march turned down a side street to get away from the cameras.",
        3000,
        -6,
      ],
    ];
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
  if (!pending && quietYear(s, true)) return null;
  const draw = yearRoll(s, "newsroom:call");
  if (!key) {
    if (draw >= (q.end ? 0.065 : 0.235)) return null;
    const pool = candidates(s);
    const urgent = pool.find(([k]) =>
      ["ledger", "cub", "hostage", "camera", "cost", "fog"].includes(k),
    );
    if (urgent) return urgent;
    if (pool.length && (q.end || yearRoll(s, "newsroom:feature") < 0.73)) {
      // Let the current assignment lead without crowding out people at home.
      const desk = pool.filter(
        ([k]) => features.indexOf(k) < features.indexOf("nix"),
      );
      const options =
        desk.length && yearRoll(s, "newsroom:desk") < 0.6 ? desk : pool;
      return options[Math.floor(yearRoll(s, "newsroom:pick") * options.length)];
    }
  }
  if (q.end) return null;
  if (onPaper(q)) {
    if (owed("cuts") && q.years >= 4)
      return [
        "cuts",
        "Eight pages thinner",
        q.paper +
          " is dropping the Saturday section. " +
          (q.run?.answers.pencil ? "The news desk" : "Dot Fane") +
          " is dividing a map of the suburbs with scissors." +
          (q.desk === "editor" ? "" : " Pay on the desk will fall."),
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
  if (q.desk === "independent" && owed("weekly"))
    return [
      "weekly",
      "Ink on credit",
      "The printer wants cash up front. A chain of funeral parlours will cover the next six issues if you stop asking who owns the crematorium.",
      [
        "Run a thinner paper",
        "You printed on one side. Readers folded it into hats for the picket outside the crematorium.",
        0,
        5,
      ],
      [
        "Take the subsidy · earn $4,500",
        "The funeral notices swallowed the gardening column. Both kept the heading In the Ground.",
        4500,
        -8,
      ],
    ];
  if (q.source === "in" && !owed("client") && owed("phone") && q.years >= 7)
    return [
      "phone",
      "Three rings again",
      "Merritt says somebody has been asking who checks the files for you. In the background a door opens. “Yes, the blue ones,” says Merritt. The line goes dead.",
      [
        "Stay away",
        "For a month you worked from public records. Then the phone rang three times.",
        0,
        2,
      ],
      [
        "Go to the office · lose your source",
        "The receptionist recognised you. Merritt rang once more, to ask you never to call again.",
        0,
        -5,
        () => {
          q.source = "out";
        },
      ],
    ];
  if (q.desk === "war" && (q.run?.trips || key === "war") && owed("war"))
    return [
      "war",
      "Two seats to the border",
      "The driver has room for you and the camera case. Seli Venn, your interpreter, is standing in the road with a bag of oranges. The pictures would pay for the trip.",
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
  if (q.desk === "editor" && owed("staff") && !q.run?.answers.peace)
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
      "Merritt rings three times, hangs up and rings again. “Have you got a minute? It isn’t a story. My kettle’s making a noise.”",
      [
        "Stay on the line",
        "You heard a click. Merritt laughed. “I miss having somebody here for that bit.”",
        0,
        3,
      ],
      [
        "Ask for a tip",
        "Merritt sent you the directory of public offices with your own number underlined.",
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
  const left = briefs
    .map((_, i) => i)
    .filter(
      (i) =>
        !q.briefs.includes(i) &&
        !(q.run?.answers.peace && [0, 6, 18].includes(i)) &&
        !(q.run?.answers.pencil && i === 2),
    );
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
  const scene = next(s, pending, answer?.split(":")[2]);
  if (!scene) return null;
  const [key, title, text, a, b] = scene;
  const id = "newsroom:event:" + key + ":";
  if (answer) {
    if (answer !== id + "a" && answer !== id + "b") return null;
    const [, line, fee, reach, effect] = answer === id + "a" ? a : b;
    if (Number.isInteger(Number(key))) s.press!.briefs.push(Number(key));
    else if (features.some((f) => f === key))
      run(s.press!).answers[key as Feature] = {
        age: s.age,
        first: answer === id + "a",
      };
    else s.press!.seen.push(key);
    s.cash += fee;
    note(s, line, Math.sign(reach) * 2, reach);
    effect?.();
  }
  const label = ([name, , fee]: Answer) =>
    fee && !name.includes("$")
      ? name + " · earn $" + fee.toLocaleString("en-AU")
      : name;
  return {
    title,
    text,
    options: { [id + "a"]: label(a), [id + "b"]: label(b) },
  };
}
