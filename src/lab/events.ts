import type { Life, Choice } from "../life";
import { quietYear } from "../storyMix";
import { clamp } from "../relationships/shared";
import { fields, here, note, roll, finish, type Lab } from "./state";
import { visits } from "./fields";

type Effect = Partial<Record<"funds" | "team" | "evidence", number>>;
type Answer = [string, string, Effect];
type Scene = [string, string, Answer, Answer];
export function available(m: Lab) {
  const [, , , boss, rival, tech, student] = fields[m.field];
  const all: Record<string, Scene> = {};
  if (m.end || m.retired) {
    all.album = [
      "The group photo",
      `${tech} finds the old lab photo. Somebody has folded the supervisor out of it.`,
      ["Frame it folded", "It fitted the cheap frame.", {}],
      ["Smooth it out", "The crease went right through a smile.", {}],
    ];
    all.drawer = [
      "Left behind",
      "A caretaker finds your old mug with a tiny cactus in it.",
      ["Bring it home", "It flowered in the taxi.", {}],
      ["Leave it there", "The caretaker sent annual pictures.", {}],
    ];
  } else {
    if (m.due && !m.sealed && !m.dirty)
      all.insurer = [
        "A tick box",
        "An insurer wants to use your unfinished findings to refuse cover. The fee would keep the cleaners on.",
        [
          "License the paper",
          "The first refusal came on blue paper.",
          { funds: 20 },
        ],
        ["Refuse", "The cleaners took jobs across town.", { team: 5 }],
      ];
    visits[m.field].forEach(([title, text, a, b, x, y], i) => {
      all[m.field + i] = [
        title,
        text,
        [a, x, { evidence: 4, team: -2 }],
        [b, y, i % 3 === 1 ? { funds: 5 } : { team: 6 }],
      ];
    });
    all.credit = [
      "The first name",
      `Your supervisor ${boss} has put your work under one name. Theirs. ${tech} has a dated copy.`,
      [
        "Let it stand",
        "The supervisor found you a bigger room.",
        { funds: 18 },
      ],
      ["Challenge it", "The dean asked for the original.", { team: 8 }],
    ];
    all.student = [
      "Small print",
      `Your student ${student} found the missing page. There’s one speaking place in Vienna.`,
      ["Send the student", "The talk ran long. Nobody left.", { team: 15 }],
      [
        "Take the slides",
        "The office was empty when you got back.",
        { evidence: 10, team: -12 },
      ],
    ];
    if (m.seen.student === 1)
      all.chair = [
        "The last slide",
        `${student} now runs a lab. They have a copy of the slides you took to Vienna and a slot at the same meeting. They want you in the front row.`,
        ["Go and apologise", "You stood up before the questions.", { team: 8 }],
        [
          "Stay home",
          "They put your empty seat on the last slide.",
          { team: -8 },
        ],
      ];
    if (m.seen.student === 0)
      all.chair = [
        "The other chair",
        `${student} has a lab now. They offer you a desk under the stairs.`,
        ["Share the work", "You got the larger drawer.", { evidence: 12 }],
        ["Stay independent", "Your team painted the door.", { team: 8 }],
      ];
    all.rival = [
      "A red circle",
      `${rival} has circled a mistake in your sums. The letter ends with a kiss. It might be a multiplication sign.`,
      [
        "Check together",
        "The mistake was real. So was the kiss.",
        { team: 10, evidence: -4 },
      ],
      [
        "Race to print",
        "The printer saved your place.",
        { evidence: 6, team: -5 },
      ],
    ];
    all.keys = [
      "Spare keys",
      `${tech} knows every fault in the building. The board wants a cheaper technician.`,
      [
        "Keep the expert",
        "Another flood quietly failed to happen.",
        { team: 10 },
      ],
      [
        "Cut the hours",
        "The freezer started humming again.",
        { funds: 10, team: -5 },
      ],
    ];
    all.trial = [
      "Human volunteers",
      "A company wants to test its new alertness badge on your night crew. The consent form says a refusal goes on their work record.",
      [
        "Demand a free choice",
        "Two volunteers stayed. The rest went home.",
        { team: 10 },
      ],
      [
        "Sign as written",
        "Every badge lit up green. One worker fainted.",
        { funds: 20, team: -15 },
      ],
    ];
    if (m.seen.trial === 1)
      all.inquest = [
        "The fainting spell",
        "The worker has lost three shifts. The company says nobody reported a fall.",
        ["Give evidence", "The worker got back pay.", { team: 12 }],
        [
          "Keep quiet",
          "The empty locker went to a temp.",
          { funds: 8, team: -10 },
        ],
      ];
    if (m.dirty)
      all.copy = [
        "The copy",
        "A junior team has spent its whole grant trying to repeat your invented figures. They want to sell their van to keep going.",
        ["Confess and retract", "They kept the van.", {}],
        ["Let them sell", "The van went for very little.", { team: -15 }],
      ];
    all.lunch = [
      "Lunch money",
      `${boss} wants to put a lobster lunch down as fieldwork. There was a short discussion about tides.`,
      ["Refuse", "The lobster went on a personal card.", { team: 4 }],
      ["Approve", "You got the small claw.", { funds: -2 }],
    ];
    if (m.seen.credit === 0)
      all.speech = [
        "The acceptance speech",
        `${boss} has won a small prize for your work. They want you to write the speech.`,
        [
          "Write your name in",
          "They read it aloud before they noticed.",
          { team: 8 },
        ],
        [
          "Send a blank sheet",
          "The applause lasted longer than the speech.",
          { team: 4 },
        ],
      ];
    if (m.seen.keys === 1)
      all.fault = [
        "The hum",
        `${tech} was off the clock when the freezer failed. The board wants someone to blame.`,
        [
          "Take the blame",
          "The board docked your next grant.",
          { funds: -5, team: 8 },
        ],
        ["Blame the technician", "The union took a dim view.", { team: -10 }],
      ];
    all.desk = [
      "One desk",
      "The department has one desk for two new parents. Both want mornings.",
      ["Buy another", "The babies met under it.", { team: 12, funds: -3 }],
      ["Split the week", "Wednesday became a long argument.", { team: -2 }],
    ];
    all.letter = [
      "Dear occupant",
      `${rival} offers a box of records in exchange for a joint byline.`,
      ["Accept", "The bottom sheet changed everything.", { evidence: 8 }],
      ["Pass", "Your team voted to go it alone.", { team: 7 }],
    ];
  }
  return all;
}
const labels = (fx: Effect) =>
  Object.entries(fx)
    .map(([k, v]) => " · " + k + " " + (v > 0 ? "+" : "") + v)
    .join("");
export function scene(m: Lab, key: string): Choice {
  const [title, text, a, b] = available(m)[key];
  return {
    title,
    text,
    options: {
      [`lab:event:${key}:0`]: a[0] + labels(a[2]),
      [`lab:event:${key}:1`]: b[0] + labels(b[2]),
    },
  };
}
export function answer(s: Life, key: string, i: 0 | 1) {
  const m = s.lab!;
  const [, , a, b] = available(m)[key];
  const [, line, fx] = i ? b : a;
  m.seen[key] = i;
  m.told = s.age;
  if (key === "student") m.vienna = s.age;
  for (const k of ["funds", "team", "evidence"] as const)
    m[k] = clamp(m[k] + (fx[k] ?? 0));
  note(s, line);
  if (key === "copy" && !i) finish(s, "fraud");
}
export function labBirthday(s: Life) {
  const m = s.lab;
  if (
    !m ||
    !here(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length ||
    m.told === s.age ||
    quietYear(s, true) ||
    roll(s, "visit") >= (m.end || m.retired ? 4 : 25)
  )
    return null;
  const keys = Object.keys(available(m)).filter(
    (k) =>
      !Object.hasOwn(m.seen, k) && (k !== "chair" || s.age >= m.vienna! + 8),
  );
  const key =
    ["copy", "insurer", "inquest", "chair"].find((k) => keys.includes(k)) ??
    keys[Math.floor((roll(s, "which") * keys.length) / 100)];
  return key ? scene(m, key) : null;
}
