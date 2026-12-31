import type { Life, Choice } from "../life";
import { roll, yearRoll } from "../storyMix";
import { clamp } from "../relationships/shared";
import { brood, present, shift } from "../raising/state";
import { them } from "../loveLife/state";
import { localStory } from "./districts";
import { setJob } from "./local";
import {
  current,
  parent,
  places,
  prefix,
  scenes,
  note,
  type Scene,
  type Stay,
} from "./state";

type Reply = [
  label: string,
  text: string,
  mood: number,
  effect?: () => void,
  cost?: number,
];
export type SceneData = [title: string, text: string, yes: Reply, no: Reply];
function story(s: Life, a: Stay, k: Scene): SceneData | undefined {
  const p = places[a.place];
  const years = s.age - a.from;
  const id = parent(s);
  const elder = id && s.people[id];
  const roots = (n: number) => () => {
    a.roots = clamp(a.roots + n);
  };
  const speak = () => {
    a.language = clamp(a.language + 8);
  };
  const friend = s.people.friend;
  switch (k) {
    case "stamp":
      if (a.status !== "citizen" && years <= 6)
        return [
          "Proof of arrival",
          "The office wants a photograph of you arriving. You were behind the camera.",
          [
            "Bring the ferry clerk",
            "The clerk brought a photograph of the ferry. That did it.",
            2,
            roots(5),
          ],
          [
            "Pay for a certified copy",
            "You now own an official photograph of an empty doorway.",
            -2,
            undefined,
            80,
          ],
        ];
      break;
    case "rent":
      if (s.mortgage === undefined)
        return [
          "The back room",
          "The landlord has put a bed in the kitchen and advertised it as a warm single.",
          [
            "Get the tenants together",
            "Nine of you sat on the bed. It went back to the shop.",
            4,
            roots(10),
          ],
          [
            "Take cheaper digs",
            "You saved $400. You hear every train change tracks.",
            -4,
            () => {
              s.cash += 400;
              a.roots = clamp(a.roots - 5);
            },
          ],
        ];
      break;
    case "accent":
      if (a.rank)
        return [
          "The front counter",
          "Your supervisor says customers prefer a local accent. They’ve taken you off the counter and cut your hours.",
          [
            "Take the payslips to the union",
            "Three colleagues came with you. The depot paid the missing $700.",
            2,
            () => {
              s.cash += 700;
              roots(8)();
            },
          ],
          [
            "Leave the depot",
            "You gave back the shirt. The name tag went in the bin.",
            -6,
            () => {
              setJob(s, a, 0);
            },
          ],
        ];
      break;
    case "festival":
      return [
        "A public holiday",
        p.festival,
        [
          "Help put it on",
          "At midnight somebody handed you the keys to the hall.",
          7,
          () => {
            a.hall = s.age;
            roots(15)();
          },
        ],
        ["Watch from upstairs", "You saw the whole thing in your socks.", 3],
      ];
    case "call":
      if (elder)
        return [
          "Three missed calls",
          elder.name +
            " left three messages. In the last one you can hear a kettle and somebody saying to leave you alone.",
          [
            "Ring back at four",
            "You talked until the first bus went past.",
            4,
            () => {
              elder.closeness = clamp(elder.closeness + 8);
              s.energy = clamp(s.energy - 10);
            },
          ],
          [
            "Go back to sleep",
            "By morning the news had reached you through a cousin.",
            -3,
            () => {
              elder.closeness = clamp(elder.closeness - 6);
            },
          ],
        ];
      break;
    case "ward":
      if (
        elder &&
        !(a.reunion === 3 && id === a.elder) &&
        elder.lostAt - s.age <= 5
      )
        return [
          "The other end of the ward",
          elder.name +
            " is in hospital. The nurse takes the phone down the corridor on a trolley.",
          [
            "Fly in tonight",
            "You spent six days peeling mandarins into a paper bag.",
            -2,
            () => {
              a.visits++;
              elder.closeness = clamp(elder.closeness + 15);
            },
            900,
          ],
          [
            "Stay on the line",
            "You read the paper aloud until you could hear snoring.",
            -5,
            () => {
              elder.closeness = clamp(elder.closeness + 4);
            },
          ],
        ];
      break;
    case "school": {
      const c = brood(s).find((c) => present(s, c) && c.age >= 6);
      if (c && a.family !== "apart")
        return [
          "Where are you from?",
          c.name +
            " has to colour in one country on a school map. They’ve worn a hole in it with the rubber.",
          [
            "Buy a second copy",
            "Both maps went up on the fridge.",
            5,
            () => shift(s, c, { trust: 8, warm: 4 }),
            5,
          ],
          [
            "Let them decide",
            "They coloured in the sea between the two.",
            2,
            () => shift(s, c, { free: 8 }),
          ],
        ];
      break;
    }
    case "partner":
      if (s.dating && a.family !== "apart") {
        const match = them(s);
        return [
          "One ticket",
          match.name +
            " wants a month back home. They’ve already asked for leave.",
          [
            "See them off",
            "You sent each other photos of dinner. Theirs had people in it.",
            -1,
            () => {
              match.strain = clamp(match.strain - 12);
              s.people.peer.trust = clamp(s.people.peer.trust + 5);
            },
          ],
          [
            "Ask them to stay",
            "They went anyway. They didn’t send the flight number.",
            -6,
            () => {
              match.strain = clamp(match.strain + 18);
              s.people.peer.trust = clamp(s.people.peer.trust - 8);
            },
          ],
        ];
      }
      break;
    case "departure":
      if (a.friend === "close" && years >= 3)
        return [
          "Six months, give or take",
          "Kit’s father has sold the shop. They’re going home to help clear it. You get first pick of the furniture.",
          [
            "Swap addresses",
            "For the first year the letters came on the backs of old invoices.",
            -3,
            () => {
              a.friend = "writing";
            },
          ],
          [
            "Take the pan",
            "There’s a pale circle on the hob where it used to sit.",
            -8,
            () => {
              a.friend = "gone";
              roots(-12)();
            },
          ],
        ];
      break;
    case "letter":
      if (a.friend === "writing" && years >= 9 && s.age - a.last >= 3)
        return [
          "An envelope of screws",
          "Kit has found the rest of your bookcase. There’s an invitation to a wedding tucked in among the screws.",
          [
            "Go to the wedding",
            "Kit introduced you as the person who kept them fed.",
            12,
            roots(8),
            700,
          ],
          [
            "Post a photograph",
            "The bookcase is still leaning. Kit sent a spirit level.",
            4,
          ],
        ];
      break;
    case "snow":
      if (years <= 6 && a.roots < 40)
        return [
          "Sunday afternoon",
          "You’ve walked the length of the supermarket twice to hear the announcements. Nobody has spoken to you since Friday.",
          [
            "Ask about the oranges",
            "The fruiterer gets out a knife. You try all six kinds.",
            4,
            speak,
          ],
          ["Buy the paper from home", "You read the death notices first.", -3],
        ];
      break;
    case "name":
      if (years < 8)
        return [
          "A new name",
          "The café has put the wrong name on your cup for a year. Today someone calls it across the street.",
          [
            "Answer to it",
            "For years afterwards, half the street knew you as Pat.",
            5,
            roots(10),
          ],
          [
            "Introduce yourself",
            "They wrote it down on the till roll.",
            2,
            speak,
          ],
        ];
      break;
    case "table":
      if (a.hall !== undefined && s.age - a.hall >= 8)
        return [
          "The hall keys",
          "The festival committee has lost the keys again. Someone remembers you from years ago.",
          [
            "Run the committee",
            "You put the keys on a chain long enough to reach the pub.",
            7,
            roots(18),
          ],
          ["Hand over the spare", "You kept one Tuesday a month free.", 3],
        ];
      break;
    case "old":
      if (years >= 15)
        return [
          "A visitor",
          friend.name +
            " has come to stay. They’ve brought a tin of biscuits you used to ask for. The factory closed eight years ago.",
          [
            "Open the tin",
            "You each tried one. The rest went into the harbour.",
            5,
            () => {
              friend.trust = clamp(friend.trust + 12);
            },
          ],
          [
            "Leave it sealed",
            "On the bottom, in pencil, was the price of the flight.",
            -2,
          ],
        ];
      break;
    case "keys":
      if (years >= 20 && a.roots >= 40)
        return [
          "First night",
          "Somebody with a case is standing outside your building, reading an address upside down.",
          [
            "Make up the spare bed",
            "You heard them on the phone saying they’d landed on their feet.",
            6,
            roots(8),
          ],
          ["Walk them to the hostel", "You carried the heavy end.", 3, speak],
        ];
      break;
    case "queue":
      if (a.language >= 50)
        return [
          "Window nine",
          "A stranger in the permit queue hands you a form. You can read it upside down now.",
          [
            "Stay and translate",
            "By four you had a queue of your own.",
            5,
            roots(12),
          ],
          ["Write down the help line", "They rang it. Window nine rang.", 2],
        ];
      break;
    case "toast":
      if (a.status === "citizen")
        return [
          "Two passports",
          "The new citizens’ lunch has asked you to say a few words.",
          [
            "Tell them about your first day",
            p.first + " It went down well.",
            7,
            roots(10),
          ],
          [
            "Keep it short",
            "You thanked the people who put out the chairs.",
            3,
          ],
        ];
      break;
    case "radio":
      if (years >= 8)
        return [
          "The shipping forecast",
          "A station from home comes through after midnight. They still play the same three notes before the weather.",
          [
            "Ring the studio",
            "You heard your own voice come back across the water.",
            6,
            () => {
              friend.closeness = clamp(friend.closeness + 5);
            },
          ],
          ["Turn it off", "You lay awake naming the bays in order.", -3],
        ];
      break;
    case "pension":
      if (s.age >= 65)
        return [
          "Still here",
          "The pension office needs proof you’re alive. The letter has taken seven months to find you.",
          [
            "Go in person",
            "The clerk looked you over and ticked PROBABLY.",
            3,
            speak,
          ],
          [
            "Have a witness sign",
            "Your neighbour insisted on taking your pulse.",
            2,
            roots(5),
          ],
        ];
      break;
    case "neighbour":
      if (years >= 25)
        return [
          "The street photograph",
          "The archive wants names for a photograph taken the year you arrived. Even the trees were shorter.",
          [
            "Write down every name you know",
            "You filled the back and both margins.",
            6,
            roots(12),
          ],
          ["Point yourself out", "The archivist asked what became of you.", -1],
        ];
      break;
  }
  return localStory(s, a, k);
}
function display(s: Life, a: Stay, key: Scene) {
  const data = story(s, a, key);
  if (!data) return;
  const [title, text, ...replies] = data;
  const options: Record<string, string> = {};
  const run: Record<string, () => void> = {};
  replies.forEach(([label, line, mood, effect, cost = 0], i) => {
    if (
      (cost && s.cash < cost) ||
      (key === "ward" && a.status === "overstayed" && i === 0)
    )
      return;
    const id = key + i;
    options[prefix + "event:" + id] = label + (cost ? " · $" + cost : "");
    run[id] = () => {
      a.seen.push(key);
      a.last = s.age;
      s.cash -= cost;
      effect?.();
      note(s, line, mood);
    };
  });
  return { choice: { title, text, options }, run };
}
export function sceneFor(s: Life, a: Stay): Choice | null {
  if (s.age - a.last < 2 || yearRoll(s, "emigrate:year") > 0.6) return null;
  const eligible = scenes.filter(
    (k) =>
      !s.abroad?.some((stay) => stay.seen.includes(k)) &&
      roll(s.seed, "emigrate:include:" + k) < 0.76,
  );
  for (const key of eligible.sort(
    (x, y) => yearRoll(s, "emigrate:" + x) - yearRoll(s, "emigrate:" + y),
  )) {
    const offer = display(s, a, key);
    if (offer) return offer.choice;
  }
  return null;
}
export function event(s: Life, id: string) {
  const a = current(s);
  const key = id.slice(0, -1) as Scene;
  if (!a || a.seen.includes(key) || !scenes.includes(key)) return false;
  const fn = display(s, a, key)?.run[id];
  if (!fn) return false;
  fn();
  return true;
}
