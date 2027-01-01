import { campus, ownClass, places, type Extra } from "./school";
import { echo, echoes, fate, grown, lessons } from "./pupils";
import type { Life } from "../life";
import { quietYear, yearRoll, roll } from "../storyMix";
import {
  delay,
  employed,
  here,
  isPupil,
  cohort,
  record,
  staff,
  type Event,
  type Pupil,
  type Teach,
} from "./state";

export type Answer = [
  label: string,
  line: string,
  changes?: {
    home?: number;
    child?: number;
    trust?: number;
    results?: number;
    mood?: number;
    cash?: number;
    energy?: number;
  },
];
export type Scene = [title: string, text: string, a: Answer, b: Answer];
const classes: Record<Pupil, Scene> = {
  ...lessons,
  Kit: [
    "The front desk",
    "Kit is your favourite. She knows it. You’ve only got one microscope that works. She’s already put her bag on the stool.",
    [
      "Give Kit the whole hour",
      "Kit drew a blood cell so carefully you could see the dent. Behind her, six children drew the back of her head.",
      { results: 2, trust: -1 },
    ],
    [
      "Set a kitchen timer",
      "Kit got three minutes. She spent two of them adjusting the stool.",
      { trust: 1 },
    ],
  ],
  Bo: [
    "Six empty pages",
    "Bo brings in a blank exercise book again. He can quote the price of every house on your street. You ask what a quarter is. He shuts up.",
    [
      "Give up on fractions",
      "You put Bo on pencil duty for the rest of term. He counted the pencils twice a day.",
      { trust: -1 },
    ],
    [
      "Teach him in rent money",
      "By tea Bo had split a house four ways. He charged extra for the room with light.",
      { energy: 10, trust: 2 },
    ],
  ],
  Ida: [
    "The last bus",
    "Ida missed the scholarship test. She was waiting for somebody to take over at her dad’s shop. A late bus would get her a second sitting. The bus was early.",
    [
      "Sign a false delay slip",
      "You gave the bus a flat tyre in blue ink. Ida got the scholarship.",
      { results: 2 },
    ],
    [
      "Tell the panel about the shop",
      "They turned Ida down. She kept the letter with all six signatures.",
      { trust: 1 },
    ],
  ],
  Sol: [
    "Half a lock",
    "Sol hands you the broken end of a bicycle lock. He took the bike to get home. The owner walked five miles looking for it.",
    [
      "Report the theft",
      "Sol spent the rest of term at another school. His gran brought back the bike.",
      { trust: -1 },
    ],
    [
      "Arrange a repair",
      "Sol bought a lock with his Saturday wages. The owner wouldn’t shake his hand.",
      { energy: 10, trust: 1 },
    ],
  ],
  May: [
    "The reading chair",
    "May reads the lunch menu aloud without a hitch. In the reading chair she can barely get her name out. The class has started timing her.",
    [
      "Take the chair away",
      "You grew beans in the seat. May read to you by the sink.",
      { energy: 5, trust: 2 },
    ],
    [
      "Keep the daily reading test",
      "May learnt each passage the night before. Her score doubled.",
      { results: 2, trust: -1 },
    ],
  ],
};
export const roles = {
  Kit: "doctor",
  Bo: "landlord",
  Ida: "MP",
  Sol: "robber",
  May: "parent",
};
export function encounter(s: Life, id: Pupil): Scene {
  const e = record(s.teach!, id)!;
  if (e.again) return echo(id, e);
  const adult = fate(id, e.first);
  if (adult) return grown(s.age, id, e, adult);
  const years = s.age - e.age + " years later. ";
  switch (id) {
    default:
      throw new Error("Missing pupil encounter");
    case "Kit":
      return [
        "Dr Kit",
        years +
          "Your doctor rolls a stool up to the bed. " +
          (e.first
            ? "“I was your favourite. I thought you’d be disappointed if I did anything else.”"
            : "“Three minutes each, remember? I give my patients twenty.”"),
        [
          "Ask what she wanted",
          "“To mend clocks.” Kit shows you the tiny brass screwdriver on her key ring.",
          { mood: 3 },
        ],
        [
          "Ask for another doctor",
          "Kit nods. She sends in a man who calls you by your first name.",
        ],
      ];
    case "Bo":
      return [
        "Room to let",
        years +
          "You rent a room above the hospital while a friend recovers. Your landlord is Bo. " +
          (e.first
            ? "“You can count the towels if you like.”"
            : "“I still charge extra for light.”"),
        [
          "Pay for another week",
          "Bo takes a quarter off. He does the sum on the back of your receipt.",
          { cash: -300, mood: 4 },
        ],
        ["Take the night bus home", "Bo leaves a pencil on your suitcase."],
      ];
    case "Ida":
      return [
        "Your MP",
        years +
          "Ida opens her constituency office on a Sunday. " +
          (e.first
            ? "She wants you to tell a reporter about the flat tyre. Again."
            : "On the wall is a framed rejection with six signatures. She wants a witness at a hearing on young carers."),
        [
          "Go on the record",
          e.first
            ? "You tell the truth about the bus. Ida loses her committee seat."
            : "You read out the letter. Ida knows every word.",
          { mood: e.first ? -4 : 4 },
        ],
        [
          "Decline",
          "Ida shows you out through the shop. Her dad still does Sundays.",
        ],
      ];
    case "Sol":
      return [
        "The night bus",
        years +
          "A man grabs your wallet. It’s Sol. " +
          (e.first
            ? "“Go on then. Report me.”"
            : "He recognises you and drops it. The notes are gone."),
        [
          "Give his name to police",
          "You spell Sol’s surname twice. His gran used to do that.",
          { mood: -3 },
        ],
        [
          "Let him go",
          "You get home on a ticket a stranger buys you.",
          { mood: -2 },
        ],
      ];
    case "May":
      return [
        "A new pupil",
        years +
          "May brings her son in for his first day. " +
          (employed(s) && !s.teach!.end
            ? "He’s in your class. "
            : "You meet them outside the gates. ") +
          (e.first
            ? "“Tell him about the beans.”"
            : "“Tell him he won’t have to read in front of them.”"),
        [
          "Sit with them",
          "He reads the fire exit sign to you. May waits until he finishes.",
          { mood: 5 },
        ],
        [
          "Leave them to it",
          "May takes him in by the hand. He comes back out for his bag.",
        ],
      ];
  }
}
export function scene(s: Life, id: Event): Scene {
  const t = s.teach!;
  if (isPupil(id)) return classes[id];
  if (Object.hasOwn(campus, id)) {
    const [title, text, a, b] = campus[id as Extra];
    const kid = ownClass(s);
    return [
      title,
      kid && places.child.some((k) => k === id)
        ? kid.name + " · " + text
        : text,
      a,
      b,
    ];
  }
  const cheat = record(t, "exam")?.first;
  const ally = record(t, "rival")?.first;
  switch (id) {
    default:
      throw new Error("Missing school scene");
    case "rival":
      return [
        "Two sets of initials",
        "Fran Tick has put her initials on your lesson plans. You’re both after the same office. She has the only key to the copier.",
        [
          "Share the credit",
          "Fran cuts you a key. It works on the stationery cupboard too.",
          { trust: 2 },
        ],
        [
          "Take it to the board",
          "Fran has to withdraw her application. Your copies start coming out sideways.",
          { results: 1, trust: -1 },
        ],
      ];
    case "parent":
      return [
        "Parents’ night",
        t.school === "hall"
          ? "A father offers a new science wing if his son gets moved up a set."
          : t.school === "yard"
            ? "A mother comes straight from a double shift. Her boy has been sleeping in the laundry since the windows went in. She asks for a quiet desk."
            : "A father ties his boat to the school rail. His daughter needs a later start until the tide turns.",
        [
          "Change the timetable",
          "You move the first lesson. Three other parents want an appointment.",
          { trust: 1, energy: 10 },
        ],
        [
          "Keep the sets as they are",
          "You finish on time. The parent asks for Fran next term.",
          { trust: -1 },
        ],
      ];
    case "strike":
      return [
        "The empty crossing",
        "The crossing guard’s job has gone. Staff vote to walk out. Fran is painting stripes on a bedsheet.",
        [
          "Join the picket",
          "The council puts the guard back on mornings. You lose a day’s pay.",
          { cash: -240, trust: 2 },
        ],
        [
          "Cover two classes",
          "You teach long division to a room divided down the middle.",
          { trust: -2, results: 1 },
        ],
      ];
    case "exam":
      return [
        "Inspection week",
        "Two papers short of the pass target. You have the answer key and a rubber. The inspector has asked for a sample.",
        [
          "Change two answers · dismissal at inquiry",
          "You rub out two crosses. The inspector asks for the original scans.",
          { results: 3 },
        ],
        [
          "Submit the marks",
          "You sign every page. The inspector takes the box away.",
          { results: -1, trust: 1 },
        ],
      ];
    case "inquiry":
      return [
        "The original scans",
        "A parent says you altered marks. You’re on paid leave. An independent panel has the scans. " +
          (ally
            ? "Fran offers her dated copies."
            : "Fran gives evidence in private.") +
          (cheat ? " Two answers differ." : " Every answer matches."),
        [
          cheat ? "Admit it · lose your job" : "Submit the scans",
          "The panel " +
            (cheat
              ? "finds you changed the marks. The pupils get fresh sittings."
              : "clears you. The chair reads the correction to every family."),
          { mood: cheat ? -8 : 3 },
        ],
        [
          cheat ? "Contest it · lose your job" : "Request a hearing",
          "The panel compares each sheet in public. " +
            (cheat
              ? "Both changes are yours. A union rep helps you pack."
              : "You’re cleared. The parent asks for a copy of the findings."),
          { mood: -5 },
        ],
      ];
    case "heat":
      return [
        "A hot Tuesday",
        "The thermometer in the lab tops out at forty. Fran puts it in the fridge to see if it’s broken. It isn’t.",
        [
          "Send everyone home",
          "You spend the afternoon ringing families.",
          { trust: 1, results: -1 },
        ],
        [
          "Hire fans",
          "The essays have to be weighed down with shoes.",
          { cash: -120, results: 1 },
        ],
      ];
    case "bus":
      return [
        "The wrong museum",
        "The coach has brought you to a museum of surgical appliances. Your class is studying the wool trade.",
        [
          "Stay for the tour",
          "A guide produces a wooden leg with a knitted sock.",
          { mood: 4 },
        ],
        [
          "Pay to turn back",
          "You get to the mill in time to see the last loom stop.",
          { cash: -90, results: 1 },
        ],
      ];
    case "bench":
      return [
        "A small brass plate",
        "A family wants a bench for a pupil who died last winter. His friends want the dent he kicked in the fence left where it is.",
        [
          "Keep the dent",
          "Each winter somebody puts a daffodil through the gap.",
          { trust: 1 },
        ],
        [
          "Buy the bench",
          "His little brother eats lunch there every day.",
          { cash: -200, mood: 2 },
        ],
      ];
    case "farewell":
      return [
        "Fran’s last day",
        ally
          ? "Fran hands back your plans. Both sets of initials are still there."
          : "Fran has invited everyone except you to tea. There’s a spare cup.",
        [
          "Go to tea",
          "Fran tells you she always wanted the office because it had a window.",
          { mood: 3 },
        ],
        [
          "Take her last lesson",
          "You find her name carved under the desk. She went here too.",
          { trust: 1 },
        ],
      ];
  }
}
export function due(t: Teach, age: number) {
  return t.history.find(
    (e) =>
      isPupil(e.id) &&
      (e.again
        ? e.id in echoes && !e.later && age >= e.again + 7
        : age >= e.age + delay[e.id]) &&
      age <= e.age + 35,
  );
}
export function nextEvent(s: Life, pending = false) {
  const t = s.teach;
  if (
    !t ||
    t.studying ||
    !here(s) ||
    s.seed === 42 ||
    s.missing === undefined ||
    s.late?.due.length ||
    (!pending && quietYear(s, true)) ||
    s.age >= s.end
  )
    return;
  const working = !t.end && employed(s);
  const unseen = (id: Event) => !record(t, id);
  if (working && record(t, "exam") && unseen("inquiry")) return "inquiry";
  if (
    working &&
    t.route === "permit" &&
    s.age >= t.from + 2 &&
    unseen("licence")
  )
    return "licence";
  if (yearRoll(s, "teach:bell") >= (working ? 0.23 : 0.065)) return;
  if (
    working &&
    t.route === "fake" &&
    s.age >= t.from + 3 &&
    unseen("reference")
  )
    return "reference";

  const back = due(t, s.age);
  const vale = t.vale ?? t.tutored;
  const twins =
    vale === undefined
      ? undefined
      : places.vale.find(
          (k, i) => unseen(k) && s.age - vale >= [1, 4, 7, 12, 19][i],
        );
  const pick = (ids: readonly Event[]) =>
    ids
      .filter(unseen)
      .sort(
        (a, b) => roll(s.seed, "teach:" + a) - roll(s.seed, "teach:" + b),
      )[0];
  if (!working)
    return back?.id || twins || (s.age >= 65 ? pick(places.old) : undefined);
  const child = cohort(s).find(unseen);
  const other = pick([
    ...places[t.school],
    ...staff.filter(
      (k) => k !== "inquiry" && (k !== "farewell" || record(t, "rival")),
    ),
    ...(t.head ? places.head : []),
    ...(s.dating ? places.partner : []),
    ...(ownClass(s) ? places.child : []),
  ]);
  const rollCall = yearRoll(s, "teach:roll");
  if (back && rollCall < 0.56) return back.id;
  if (twins && yearRoll(s, "teach:twins") < 0.4) return twins;
  if (child && (!other || t.history.length === 0 || rollCall < 0.4))
    return child;
  return other ?? back?.id ?? twins;
}
