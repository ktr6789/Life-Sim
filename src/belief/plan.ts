import { current as overseas } from "../abroad/state";
import type { Choice, Life } from "../life";
import { away } from "../crime/state";
import { children } from "../relationships/parenting";
import { endRelationship } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { vary } from "../wording";
import { show } from "./events";
import { handOver } from "./group";
import {
  asks,
  been,
  begin,
  beliefIncome,
  cast,
  chance,
  cheer,
  communal,
  cores,
  deed,
  depart,
  did,
  due,
  first,
  fund,
  gather,
  gift,
  kids,
  kidsAt,
  lucky,
  moveIn,
  note,
  obstacle,
  on,
  percent,
  raise,
  roadName,
  roads,
  rules,
  setOut,
  shift,
  takes,
  takeUp,
  yearsOn,
  type Creed,
  type Road,
} from "./state";

type Act = {
  label: string | null;
  // Most things take the one real effort you’ve got each year.
  tire?: number;
  cash?: number;
  free?: boolean;
  run: () => void;
};
const turn = "faith:turn";
const set = "faith:set";
const n = (x: number) => x.toLocaleString("en-AU");

export const beliefOpen = (s: Life) =>
  s.age >= 18 && !!s.track && s.age < s.end && !away(s) && !overseas(s);
export function beliefLabel(s: Life) {
  if (!beliefOpen(s)) return null;
  const { road } = s.belief ?? {};
  if (!road) return "Something to believe in";
  if (road === "quiet" || road === "against") return roads[road].name;
  const name = roadName(s);
  return name[0].toUpperCase() + name.slice(1);
}

// How many people it takes before it’s something else.
const sizes: Partial<Record<Road, number[]>> = {
  stage: [150, 2500, 40000],
  own: [25, 150, 1500],
};
const grown: Partial<Record<Road, string[]>> = {
  stage: [
    "You’ve bought a tent and a van. The tent came from a circus and still smells, faintly, of horse.",
    "You’ve got your own hall. It used to be a bingo hall. Every so often somebody at the back still shouts.",
    "You’re on national television. Your mother’s dentist has asked for a photograph.",
  ],
  own: [
    "You’ve run out of kitchen. There’s a hired hall now, on Thursdays, after the karate.",
    "There are people in it now that you’ve never met. One of them stopped you at the door and asked if you were new.",
    "It’s got branches. There’s one in a town you’ve never been to, and they’ve got you slightly wrong.",
  ],
};
export function grade(s: Life) {
  const b = s.belief!;
  const steps = b.road && sizes[b.road];
  if (!steps) return;
  while (b.rank < steps.length && b.crowd >= steps[b.rank]) {
    raise(s, b.rank + 1);
    note(s, grown[b.road!]![b.rank - 1]);
  }
}
// How far a voice carries. Most people’s would fill a hall, and a few would fill a stadium.
const reach = (s: Life) =>
  (s.belief!.road === "stage" ? 900 : 60) * 400 ** (gift(s) - 0.5);
// Growth nearly stops once everybody who’d like you has heard of you.
export function grow(s: Life, by: number, least = 0) {
  const { crowd } = s.belief!;
  const slow = crowd > reach(s) ? 0.1 : 1;
  gather(
    s,
    by < 0
      ? Math.min(-1, crowd * by)
      : Math.max(least * slow, crowd * by * gift(s) * slow),
  );
  grade(s);
}
const estimate = (s: Life) => {
  const b = s.belief!;
  const was = b.full;
  b.full = true;
  const pay = beliefIncome(s);
  if (was) b.full = was;
  else delete b.full;
  return pay;
};

const entry: Record<Exclude<Road, "own">, { label: string; line: string }> = {
  flock: {
    label: "Go to the Ninth Bell on Sunday",
    line: "They ring eight bells and then everybody waits. You’d meant to sit by the door. An old man had saved you the seat by the radiator, and had warmed the book.",
  },
  cloister: {
    label: "Knock at the Quiet House · give up your job, home and savings",
    line: "",
  },
  stage: {
    label: "Hire a room above a pub and lay your hands on somebody",
    line: "Sixty people came, for a room that holds forty. You hadn’t planned what to say. You put up your hands to quieten them down and somebody burst into tears.",
  },
  group: {
    label: "Go to supper with the people in yellow",
    line: "There was bread, there was singing, and everybody wanted to know about you. They call it the Bright Field. You were hugged eleven times. They’ve given you a jar of beans and a date.",
  },
  against: {
    label: "Argue against all of it",
    line: "You’ve started writing letters. You’ve bought a book of other people’s logical mistakes, and have been asked not to bring it to dinner.",
  },
  quiet: {
    label: "Keep it to yourself",
    line: "You’ve decided there’s something. You don’t know what, and you’re not going to say. It’s like carrying an egg about.",
  },
};
// Nobody’s surprised by the room the second time.
const returns: Partial<Record<Road, string>> = {
  flock:
    "You went back to the Ninth Bell. You’d thought there’d be a conversation about it. Somebody moved along, and somebody else passed you the book, open at the right page.",
  stage:
    "You hired the same room above the same pub. There was still one of your posters in the toilets. Some of them had come back to see if it had worked.",
  group:
    "You went back to supper with the people in yellow. They weren’t surprised, and you’d have liked them to be. Your jar still had your name on it.",
  against:
    "You’ve started writing letters again. The editor sent a card that said “At last”. You’ve found your old pen, and you’d been right about everything.",
  quiet:
    "It’s come back. You hadn’t told anybody that it had gone, so there was nobody to tell.",
};
function stop(s: Life, road: Road) {
  if (road !== "cloister") return "";
  const wall = obstacle(s, true);
  if (wall) return wall;
  if (s.cash < 0) return "Clear what you owe first.";
  if (children(s).some((c) => c.age >= 0 && c.age < 18))
    return "Your children need you at home until they’re 18.";
  return "";
}
function entrances(s: Life): Record<string, Act> {
  const acts: Record<string, Act> = {};
  if (s.used.includes(set)) return acts;
  for (const road of Object.keys(entry) as (keyof typeof entry)[]) {
    if (road === "stage" && s.age < 21) continue;
    if (stop(s, road)) continue;
    acts["join:" + road] = {
      free: true,
      label: entry[road].label,
      run: () => {
        if (road === "cloister") {
          s.choice = poverty(s);
          return;
        }
        s.used.push(set);
        const back = been(s, road) && returns[road];
        setOut(s, road);
        shift(s, { faith: road === "against" ? -25 : 4 });
        note(s, back || entry[road].line);
      },
    };
  }
  if (s.age >= 21)
    acts.own = {
      free: true,
      label: "Say what you think is true, at your own kitchen table",
      run: () => {
        s.choice = creedPlan();
      },
    };
  return acts;
}

// Three questions make a movement.
function creedPlan(core?: Creed["core"], rule?: Creed["rule"]): Choice {
  const list = (table: Record<string, string>, id: string) =>
    Object.fromEntries(
      Object.entries(table).map(([k, text]) => [`faith:own:${id}${k}`, text]),
    );
  return !core
    ? {
        title: "What’s true?",
        text: "Three people have come round for soup and one of them has asked what you really think. You hadn’t planned on being asked. This is the one thing you can’t change later.",
        options: { ...list(cores, ""), "faith:back": "Talk about the soup" },
      }
    : !rule
      ? {
          title: "What do they have to do?",
          text: `“${cores[core]},” you said. Nobody laughed. Now they’d like to know what to do about it. People want something to do.`,
          options: {
            ...list(rules, core + ":"),
            "faith:back": "Talk about the soup",
          },
        }
      : {
          title: "What does it cost?",
          text: `${rules[rule]}. They nodded. Then somebody asked, quite shyly, where they should put the money. The more you ask for, the more closely other people will look.`,
          options: {
            ...list(asks, core + ":" + rule + ":"),
            "faith:back": "Talk about the soup",
          },
        };
}
const names: Record<Creed["core"], string[]> = {
  lost: ["the Lost Property", "the Kept Things"],
  guests: ["the Welcoming Committee", "the Spare Room"],
  end: ["the Last Tuesday", "the Final Arrangements"],
  me: ["the Way of ", "the Friends of "],
};
export function nameFor(s: Life, core: Creed["core"]) {
  const name = names[core][s.seed % 2];
  return core === "me" ? name + first(s.name).slice(0, 40) : name;
}
function found(s: Life, parts: string[]) {
  const [core, rule, ask] = parts as [
    Creed["core"],
    Creed["rule"],
    Creed["ask"],
  ];
  if (s.belief?.road || s.age < 21 || s.used.includes(set)) return false;
  if (!Object.hasOwn(cores, core)) return false;
  if (rule === undefined) {
    s.choice = creedPlan(core);
    return true;
  }
  if (!Object.hasOwn(rules, rule)) return false;
  if (ask === undefined) {
    s.choice = creedPlan(core, rule);
    return true;
  }
  if (!Object.hasOwn(asks, ask)) return false;
  s.used.push(set);
  setOut(s, "own");
  s.belief!.creed = { name: nameFor(s, core), core, rule, ask };
  shift(s, { faith: 10, standing: 20 });
  note(
    s,
    `You said, “${cores[core]}.” There was a silence, and then somebody asked if they could come back next Thursday. They’re calling it ${nameFor(s, core)}. You hadn’t called it anything.`,
  );
  return true;
}

// Everything goes. Who gets it is the last thing you decide by yourself.
function poverty(s: Life): Choice {
  const have = Math.max(0, s.cash) + (s.bank?.balance ?? 0);
  const heirs = kidsAt(s, 18, 60);
  const options: Record<string, string> = {
    "faith:poor:house": `Give the house what you’ve got · ${money(have)}`,
  };
  if (heirs.length) options["faith:poor:kids"] = "Give it to your children";
  options["faith:poor:friend"] = `Give it to ${s.people.friend.name}`;
  options["faith:back"] = "Go home";
  return {
    title: "The Quiet House at Sallow Point",
    text:
      `There’s a hatch in the door. Nobody speaks before supper, and supper is short. You’d give up your job, your home and your savings, and they’d feed you for the rest of your life. Shares, pensions and anything with wheels wait outside in your name. After two years they’ll ask if you’re staying.` +
      (s.dating
        ? ` ${s.people.peer.name} would be on the other side of the hatch.`
        : ""),
    options,
  };
}
function enter(s: Life, to: string) {
  if (s.belief?.road || stop(s, "cloister") || s.used.includes(set))
    return false;
  if (!Object.hasOwn(poverty(s).options, "faith:poor:" + to)) return false;
  s.used.push(set);
  if (s.dating)
    endRelationship(
      s,
      `You told ${s.people.peer.name} at the kitchen table. ${s.people.peer.name} asked if there was somebody else, and you said not exactly.`,
    );
  setOut(s, "cloister");
  const gone = handOver(s, 1);
  moveIn(s);
  shift(s, { faith: 14, standing: to === "house" ? 18 : 4 });
  if (to === "kids") kids(s, 6);
  if (to === "friend") {
    const { friend } = s.people;
    friend.trust = clamp(friend.trust + 10);
  }
  due(s, "vows", 2);
  note(
    s,
    `You gave away ${money(gone)} and knocked. The hatch opened, somebody looked at you for a while, and it shut. Then the door opened. You were given a bowl, a stool and a place next to somebody who hums.`,
  );
  return true;
}

// Going up a step in a bellhouse. Odds are shown, and you can try again.
function step(s: Life): Act {
  const b = s.belief!;
  const held = s.age - b.step;
  const none = { label: null, run: () => {} };
  if (b.rank === 0)
    return b.standing < 30
      ? none
      : {
          label: "Put your name on the rota",
          run: () => {
            raise(s, 1);
            note(
              s,
              "You put your name on the rota. It’s in pen. Somebody’s given you a key to a cupboard, and you’ve been told, twice, about the good cups.",
            );
          },
        };
  if (b.rank === 1) {
    if (s.age < 24 || s.age >= 75 || yearsOn(s) < 3 || obstacle(s, false))
      return none;
    const odds = percent(b.standing * 0.95);
    return {
      label: `Ask to be Keeper · ${odds}% chance · ${money(2900)}/mo before tax, and you give up your job`,
      run: () => {
        if (!lucky(s, "keeper", odds)) {
          shift(s, { standing: 3 });
          note(
            s,
            vary(s, [
              "They’ve gone with somebody else. They said it was very close, and that he’s got his own ladder.",
              "The committee would like you to wait a year. They’d also like you to do the gutters.",
              "They thanked you for asking. One of them had written “too keen” and hadn’t covered it with his hand.",
            ]),
          );
          return;
        }
        raise(s, 2);
        takeUp(s);
        note(
          s,
          "You’re the Keeper. You’ve got a coat, a bell and forty-one people. You left your job on the Friday. On the Saturday somebody rang at six in the morning to say that their brother had died, and could you come, and you could.",
        );
      },
    };
  }
  if (!b.full) {
    if (obstacle(s, false)) return none;
    return {
      label: "Take the coat back full-time · you give up your job",
      run: () => {
        takeUp(s);
        note(
          s,
          "You’ve got the coat back. They’d let out the shoulders for somebody else.",
        );
      },
    };
  }
  if (b.rank === 2) {
    if (held < 5 || b.standing < 50) return none;
    const odds = percent((b.standing - 35) * 0.7);
    return {
      label: `Put in for area keeper · ${odds}% chance · ${money(4300)}/mo before tax`,
      run: () => {
        if (lucky(s, "area", odds)) {
          raise(s, 3);
          note(
            s,
            "You’ve got nineteen bellhouses, a car with a heater and a lot of roofs. You haven’t rung a bell for months. You sit in on other people’s, at the back, and they get nervous.",
          );
        } else
          note(
            s,
            vary(s, [
              "You didn’t get the area. The letter said you were “deeply valued where you are”.",
              "They gave the area to somebody younger. You were asked to do the reading.",
            ]),
          );
      },
    };
  }
  // The First Keeper is chosen every four years, by people with long memories.
  if (b.rank === 3) {
    if (held < 4 || b.standing < 65 || s.age >= 78 || (s.age + s.seed) % 4)
      return none;
    const odds = percent((b.standing - 60) * 0.3);
    return {
      label: `Let them put your name forward for First Keeper · ${odds}% chance`,
      run: () => {
        if (lucky(s, "first", odds)) {
          raise(s, 4);
          note(
            s,
            "It took eleven votes. You’re the First Keeper of the Ninth Bell, and have a ring, a car and a very small balcony. You stood on it and waved. A man in the crowd shouted, “Who’s that?” It’s what you’d been thinking.",
          );
        } else
          note(
            s,
            "You came second. The winner said that you’d be in their thoughts. They’ve sent you a pen.",
          );
      },
    };
  }
  return none;
}

const roadActs: Record<Road, (s: Life) => Record<string, Act>> = {
  flock: (s) => {
    const b = s.belief!;
    return {
      help: {
        label: "Do the chairs, the teas and the sick visits",
        tire: 20,
        run: () => {
          shift(s, { standing: 10, faith: 2 });
          cheer(s, 3);
          note(
            s,
            vary(s, [
              "You did the teas. A man you’d never spoken to told you the whole of his life while you looked for the lids.",
              "You put out two hundred chairs and put two hundred chairs away. In between, some people sat on them.",
              "You sat with Mrs Abery on Tuesdays. She thinks you’re the chiropodist. You’ve had a go.",
              "You drove nine people to a hospital, a bus stop and a wedding. One of them got out at the wrong one and had a lovely time.",
            ]),
          );
        },
      },
      give: {
        label: "Give to the roof",
        cash: 1000,
        run: () => {
          shift(s, { standing: 8, faith: 2 });
          note(
            s,
            vary(s, [
              "You gave $1,000 to the roof. The thermometer went up by a finger’s width. A small crowd had gathered.",
              "You gave $1,000. The roof’s got a new corner. You’ve been shown it, from the car park, by eleven people.",
            ]),
          );
        },
      },
      speak: {
        label:
          b.rank >= 2
            ? "Say what you really think on Sunday · 60% chance it lands"
            : null,
        run: () => {
          if (lucky(s, "speak", 60)) {
            shift(s, { standing: 13, faith: 5 });
            cheer(s, 6);
            note(
              s,
              vary(s, [
                "You put down the notes and said it. At the door they held on to your hand a second longer, one after another, like a tide.",
                "You said that you’d been frightened all year. Nobody coughed. The next week there were nine new people, and none of them said why.",
              ]),
            );
          } else {
            shift(s, { standing: -9, heat: 4 });
            note(
              s,
              vary(s, [
                "You said what you thought. There’s been a letter about it, signed by the flower rota.",
                "You said what you really think, and somebody’s aunt walked out. She came back for her umbrella and walked out again.",
              ]),
            );
          }
        },
      },
      step: step(s),
      leave: {
        free: true,
        label:
          b.rank >= 2
            ? "Hang up the coat · you’d be out of work"
            : "Stop going",
        run: () =>
          depart(
            s,
            b.faith < 35 ? "doubt" : "drifted",
            b.rank >= 2
              ? "You hung the coat on the hook and left the key in the pocket. You’d got to the bus stop before you realised you’d nobody to tell."
              : "You missed a Sunday, and then a second one. Somebody rang after the third to say that the rota was fine, and not to worry, and that they’d put a cake in the freezer.",
          ),
      },
    };
  },
  cloister: (s) => {
    const b = s.belief!;
    return {
      garden: {
        label: "Work in the garden",
        tire: 20,
        run: () => {
          shift(s, { standing: 7, faith: 2 });
          cheer(s, 6);
          s.fitness = clamp(s.fitness + 4);
          note(
            s,
            vary(s, [
              "You dug, planted, waited and weeded. In August there were beans. Nobody said anything, and it was the right thing to say.",
              "You moved a wall four feet to the left. The reason for it died in 1950.",
              "You had bees this year. They’re the only ones here who never stop, and nobody’s asked them to.",
              "A robin has taken to you. It sits on the spade. You’ve decided not to read anything into it, and you think about it all day.",
            ]),
          );
        },
      },
      wait: {
        label: "Do the long silence",
        tire: 20,
        run: () => {
          shift(s, { faith: 9, standing: 4 });
          note(
            s,
            vary(s, [
              "Forty days, and not so much as a cough. On the thirty-first you found yourself in the middle of something enormous and then remembered you’d left the hose on.",
              "You did the long silence. For the first week you went through every argument you’ve ever had. You lost most of them.",
              "You did the long silence, and came out of it with nothing to report. You’ve never felt less need to.",
            ]),
          );
        },
      },
      write: {
        label: "Write home",
        run: () => {
          kids(s, 6);
          s.people.friend.trust = clamp(s.people.friend.trust + 8);
          shift(s, { standing: -2 });
          note(
            s,
            vary(s, [
              "You wrote home. You had a whole year to put in it, and it came to a page and a half, mostly beans.",
              `You wrote to ${s.people.friend.name}. You’d forgotten how to end one, and put “Well.”`,
            ]),
          );
        },
      },
      step:
        b.rank === 1
          ? {
              label:
                yearsOn(s) >= 6 && b.standing >= 45
                  ? "Take on the stores and the money"
                  : null,
              run: () => {
                raise(s, 2);
                note(
                  s,
                  "You’re the cellarer. You’ve got the only telephone. It’s rung twice, and one of those was a man who wanted a minicab.",
                );
              },
            }
          : { label: null, run: () => {} },
      leave: {
        free: true,
        label: "Walk out of the gate · with nothing",
        run: () =>
          depart(
            s,
            b.faith < 35 ? "doubt" : "drifted",
            `You walked out of the gate after breakfast${did(s, "sock") ? ", with a sock in your pocket" : ""}. You were ${yearsOn(s) >= 10 ? "older than you’d expected to be, and everything was louder" : "back in the world by lunch, and it had gone up in price"}. They’d given you a coat. It was the coat you’d come in.`,
          ),
      },
    };
  },
  stage: (s) => ({
    ...shows(s),
    night: {
      label: "Hold a big night",
      tire: 20,
      run: () => {
        const before = s.belief!.crowd;
        grow(s, 0.3 + chance(s, "night") * 0.35, 12);
        shift(s, { heat: s.belief!.fraud ? 5 : 2 });
        const more = s.belief!.crowd - before;
        note(
          s,
          vary(s, [
            `A big night. Somebody threw a crutch and it hit somebody else. ${n(more)} more people come now.`,
            `You went on for two hours without a note. At the end nobody would leave, and the caretaker had to do the thing with the lights. ${n(more)} new faces.`,
            `The microphone died in the first minute, so they all had to lean forward. ${n(more)} more of them the week after. You’ve thought about having it die again.`,
          ]),
        );
      },
    },
    air: {
      label:
        s.belief!.rank >= 1
          ? `Buy airtime · ${s.belief!.pot >= 10000 ? "$10,000 of the donations" : "$5,000 of your own"}`
          : null,
      cash: s.belief!.pot >= 10000 ? 0 : 5000,
      run: () => {
        if (s.belief!.pot >= 10000) fund(s, -10000);
        const before = s.belief!.crowd;
        grow(s, 0.45 + chance(s, "air") * 0.3, 40);
        shift(s, { heat: 4 });
        note(
          s,
          vary(s, [
            `You bought an hour on Channel 62, between a knife set and the shipping news. ${n(s.belief!.crowd - before)} people rang. Four of them wanted the knives.`,
            `You bought airtime. A producer has taught you to look slightly to the left of the truth. ${n(s.belief!.crowd - before)} more people have your number.`,
          ]),
        );
      },
    },
    sit: {
      label: "Go and see the ones who can’t get to you",
      tire: 20,
      run: () => {
        shift(s, { heat: -12, standing: 9, faith: 6 });
        cheer(s, 4);
        note(
          s,
          vary(s, [
            "You sat in eleven front rooms with no lights and no music. Nobody got better. Everybody asked if you’d like some cake.",
            "You held a man’s hand for an afternoon while the racing was on. He said that you had cold hands. It isn’t on the posters.",
          ]),
        );
      },
    },
    leave: {
      free: true,
      label: "Take down the tent for good",
      run: () =>
        depart(
          s,
          s.belief!.faith < 30 ? "doubt" : "closed",
          "You did the last night to a full house and didn’t tell them. Afterwards you folded the chairs yourself. Your hands feel like hands.",
        ),
    },
  }),
  group: (s) => {
    const b = s.belief!;
    const { owed } = cast(s);
    const wall = obstacle(s, true);
    return {
      serve: {
        label: b.rank === 4 ? null : "Say yes to everything they ask",
        tire: 20,
        run: () => {
          shift(s, { standing: 11, faith: 5 });
          note(
            s,
            vary(s, [
              "You hoed, washed up, sang and got up at four. You’ve never been so useful. You’ve stopped being able to tell which day it is, and it’s rather a relief.",
              "You were asked to paint the gate. You were asked to paint it again. You were told that it wasn’t about the gate.",
              "You said yes to everything. People touch your arm when they pass. Your clothes come back from the wash and they’re somebody else’s, and fit.",
            ]),
          );
        },
      },
      bring: {
        label:
          b.rank === 4
            ? null
            : did(s, "brought")
              ? "Bring another one to supper"
              : `Bring ${owed} to supper`,
        run: () => {
          const again = !!did(s, "brought");
          if (!again) deed(s, "brought", owed);
          shift(s, { standing: 15, heat: 2, faith: 2 });
          s.people.friend.trust = clamp(s.people.friend.trust - 5);
          note(
            s,
            again
              ? vary(s, [
                  "You brought a man from the bus stop. He was hugged eleven times. You heard yourself laughing at the right moments.",
                  "You brought somebody whose dog had just died. You’d noticed the lead in their hand. You try not to think about having noticed.",
                ])
              : `You told ${owed} that the soup was good. ${first(owed)} looked round at all the faces and then at you, and mouthed, “Thank you.”`,
          );
        },
      },
      step:
        b.rank === 0
          ? {
              label:
                b.standing >= 25 && !wall
                  ? "Move in · you give up your job and your home"
                  : null,
              run: () => {
                raise(s, 1);
                moveIn(s);
                shift(s, { standing: 10, faith: 8 });
                due(s, "named", 1);
                note(
                  s,
                  "You moved in with one bag. They unpacked it for you, all together, holding things up and admiring them. You haven’t seen the bag since. Nothing costs anything here, and nobody’s got any money.",
                );
              },
            }
          : b.rank === 1
            ? {
                label:
                  b.standing >= 50
                    ? "Ask for a table of your own to look after"
                    : null,
                run: () => {
                  raise(s, 2);
                  note(
                    s,
                    "You’ve got a table of nine. You tell them when to sit. The first time, all nine of them sat, and you felt it go right through you, like a drink.",
                  );
                },
              }
            : b.rank === 2
              ? {
                  label:
                    b.standing >= 70 && s.age - b.step >= 2
                      ? `Ask to sit at the inner table · ${percent(b.standing - 35)}% chance`
                      : null,
                  run: () => {
                    if (lucky(s, "inner", percent(b.standing - 35))) {
                      raise(s, 3);
                      note(
                        s,
                        "You’re at the inner table. There’s butter. There’s a television. Everybody at it looks very tired, and talks about the others the way farmers do.",
                      );
                    } else {
                      shift(s, { standing: -5 });
                      note(
                        s,
                        "You were told that asking was the reason why not. You thanked them. You’ve started thanking people for doors.",
                      );
                    }
                  },
                }
              : { label: null, run: () => {} },
      leave: {
        free: true,
        label: b.live
          ? "Go over the wall tonight · 75% chance"
          : b.rank === 4
            ? "Get out of the chair and go"
            : "Stop going to supper",
        run: () => {
          if (!b.live) {
            depart(
              s,
              b.rank === 4 ? "handed on" : "drifted",
              b.rank === 4
                ? "You got up out of the chair and there was a gasp. You’d never seen it from the front. It’s only a dining chair. Somebody was sitting in it before you’d reached the door."
                : "You stopped going to supper. They rang every day for a month, then every week, then there was a card with everybody’s name on it. You ate the beans. They were very good beans.",
            );
            return;
          }
          if (s.used.includes(turn + ":wall")) return;
          s.used.push(turn + ":wall");
          if (lucky(s, "wall", 75)) {
            deed(s, "over the wall");
            const young = children(s).filter((c) => c.age >= 0 && c.age < 18);
            depart(
              s,
              "escaped",
              `You went over the wall behind the bean rows at two in the morning${young.length ? `, and ${young.map((c) => c.name).join(" and ")} went first` : ""}. There was a dog. It turned out to be on your side. At the petrol station a man asked your name and you gave him the right one, and it sounded like somebody you’d been at school with.`,
            );
            return;
          }
          shift(s, { standing: -25, heat: 4 });
          cheer(s, -10);
          note(
            s,
            "You got as far as the beans. There were torches, and then there were people, and then there were blankets. Nobody was angry. They walked you back with an arm on each side and made you cocoa and watched you drink it.",
          );
        },
      },
    };
  },
  own: (s) => ({
    ...shows(s),
    speak: {
      label: "Speak on Thursday",
      tire: 20,
      run: () => {
        const { core, rule } = s.belief!.creed!;
        const pull = { lost: 1, guests: 0.95, end: 1.2, me: 1.05 }[core];
        const ease = { lunch: 1.1, silence: 0.85, hats: 1, none: 0.95 }[rule];
        const before = s.belief!.crowd;
        grow(
          s,
          (0.2 + chance(s, "talk") * 0.35) * pull * ease,
          2 + Math.floor(chance(s, "few") * 5),
        );
        shift(s, { standing: 6, heat: 2 });
        note(
          s,
          vary(s, [
            `You spoke for twenty minutes and lost your thread, and they all leaned in to see where it had gone. ${n(s.belief!.crowd - before)} more came on the Thursday after.`,
            `You said the thing about the coat hanger. You’d thought of it in the car. Somebody’s had it done as a tattoo. ${n(s.belief!.crowd - before)} new people.`,
            `It rained, and the roof leaked on you and nobody else. ${n(s.belief!.crowd - before)} people have joined because of it. You’ve left the roof.`,
            `You said that you didn’t know. They wrote it down. ${n(s.belief!.crowd - before)} more came to hear you not know.`,
          ]),
        );
      },
    },
    pairs: {
      label:
        s.belief!.crowd >= 12
          ? "Send them out in pairs to knock on doors"
          : null,
      run: () => {
        const before = s.belief!.crowd;
        grow(s, 0.22, 3);
        shift(s, { heat: 6, standing: -3 });
        note(
          s,
          vary(s, [
            `They knocked on two thousand doors. ${n(s.belief!.crowd - before)} opened properly. One of the pairs has got married, and one’s still in somebody’s hall.`,
            `They went out in pairs, in the rain, with a leaflet. You wouldn’t have opened the door. ${n(s.belief!.crowd - before)} people did.`,
          ]),
        );
      },
    },
    soup: {
      label: "Do something useful with them all",
      tire: 20,
      run: () => {
        shift(s, { heat: -9, standing: 9, faith: 4 });
        grow(s, 0.06, 1);
        cheer(s, 5);
        note(
          s,
          vary(s, [
            "You cleaned a river. It took all of them four weekends. They found nine bicycles, a safe and, for a while, some peace.",
            "You all did the shopping for everybody over eighty in three streets. The council sent somebody to ask what the catch was.",
            "You painted a school. It’s a bit yellow. The head teacher asked if there was a leaflet, and you hadn’t thought to bring one.",
          ]),
        );
      },
    },
    day: {
      free: true,
      label:
        s.belief!.crowd >= 25 &&
        s.belief!.clock === undefined &&
        !did(s, "theday")
          ? "Talk about when it’s going to happen"
          : null,
      run: () => {
        s.choice = show(s, "date");
      },
    },
    next: {
      free: true,
      label:
        s.age >= 62 && yearsOn(s) >= 5 && !s.used.includes(turn + ":next")
          ? "Decide what happens to it after you"
          : null,
      run: () => {
        s.used.push(turn + ":next");
        s.choice = show(s, "handover");
      },
    },
    leave: {
      free: true,
      label: "Walk away from it",
      run: () => {
        const { crowd } = s.belief!;
        depart(
          s,
          "closed",
          crowd < 25
            ? "You told them you’d run out of things to say. There were a few of them left. They went on meeting for years, at the same table, and it was only about soup."
            : `You walked away from ${n(crowd)} people. They’ve got a theory about where you’ve gone. It’s much better than the truth, which is a flat above a launderette.`,
        );
      },
    },
  }),
  against: (s) => {
    const b = s.belief!;
    return {
      write: {
        label: "Write something that’ll get letters",
        tire: 20,
        run: () => {
          shift(s, { standing: 10, faith: -2 });
          cheer(s, 2);
          note(
            s,
            vary(s, [
              "You wrote nine hundred words about miracles. You had forty letters. Thirty were furious, nine were proposals and one corrected your grammar, in green.",
              "You wrote about bells. A Keeper you’d never met wrote back to say that he agreed with most of it, and had you tried the lunch?",
              "You wrote that nobody’s listening. It was shared by eleven thousand people, all of whom you’ll have to describe as nobody.",
            ]),
          );
        },
      },
      debate: {
        label: "Take somebody on in public · 55% chance you win",
        run: () => {
          const won = lucky(s, "debate", 55);
          shift(s, { standing: won ? 15 : -7 });
          cheer(s, won ? 6 : -5);
          note(
            s,
            won
              ? vary(s, [
                  "You won, on points. The other one shook your hand and held on to it and said, “Are you all right, though?”",
                  "You won. The hall rose. In the car park you couldn’t find anybody to be right at.",
                ])
              : vary(s, [
                  "You lost to a retired dinner lady with one question. You’ve been thinking about it since. You’ve nearly got the answer.",
                  "You lost. She didn’t even argue. She just told the story about the boat again, and everybody looked at you.",
                ]),
          );
        },
      },
      step: {
        label:
          b.rank === 0
            ? b.standing >= 40
              ? "Take a newspaper column · about $350/mo"
              : null
            : b.rank === 1 && b.standing >= 65
              ? "Take it on tour · about $1,500/mo"
              : null,
        run: () => {
          raise(s, b.rank + 1);
          note(
            s,
            b.rank === 1
              ? "You’ve got a column. There’s a drawing of you at the top, with one eyebrow up. You’ve been trying to get it to do that ever since."
              : "You’re on tour with a slide projector and a stool. It’s called “Nobody There”. In some towns that’s also the attendance.",
          );
        },
      },
      leave: {
        free: true,
        label: "Give it a rest",
        run: () =>
          depart(
            s,
            "drifted",
            "You’ve given it a rest. A man at a party said that everything happens for a reason, and you said, “Is there any more of the dip?” You were asked if you were feeling all right.",
          ),
      },
    };
  },
  quiet: (s) => ({
    sink: {
      label: "Stand at the sink for a bit",
      run: () => {
        shift(s, { faith: 4 });
        cheer(s, 5);
        if (s.mind) s.mind.stress = Math.max(0, s.mind.stress - 1);
        note(
          s,
          vary(s, [
            "You stood at the sink with the light off. A moth had got in. You both waited.",
            "You stood at the sink. You’d like to report something. The tap ticked twice.",
            "You went out to the bins and stayed there for ten minutes, looking up. Next door’s curtain moved. You waved.",
            "You sat in the car after you’d parked it. Nobody has ever asked what people do in parked cars, and you’re grateful.",
          ]),
        );
      },
    },
    leave: {
      free: true,
      label: "Let it go",
      run: () =>
        depart(
          s,
          "drifted",
          "You noticed one night that you hadn’t for months. You turned the light off, and on again, and went up to bed.",
        ),
    },
  }),
};
// Money and doing it for a living, which healers and founders share.
function shows(s: Life): Record<string, Act> {
  const b = s.belief!;
  const least = b.road === "own" ? 40 : 400;
  return {
    full: {
      free: true,
      label:
        !b.full && b.crowd >= least && !obstacle(s, false) && s.age < 80
          ? `Do this for a living · about ${money(estimate(s))}/mo${s.age < retirementAge ? ", and you give up your job" : ""}`
          : null,
      run: () => {
        takeUp(s);
        note(
          s,
          "You handed in your notice. Your manager asked what you were leaving to do. You told her, and she asked, very quietly, if you had a card.",
        );
      },
    },
    money: {
      free: true,
      label: b.full ? `What you take · ${takes[b.take].name}` : null,
      run: () => {
        s.choice = takePlan(s);
      },
    },
  };
}
function takePlan(s: Life): Choice {
  const b = s.belief!;
  const was = b.take;
  const options: Record<string, string> = {};
  for (const id of Object.keys(takes) as (typeof was)[]) {
    if (id === was) continue;
    b.take = id;
    options["faith:take:" + id] =
      `${takes[id].name} · about ${money(estimate(s))}/mo`;
  }
  b.take = was;
  options["faith:back"] = "Leave it as it is";
  return {
    title: "Whose money is it?",
    text: `There’s ${money(b.pot)} in the account, and you’re the only one with a card. You take ${takes[was].name.toLowerCase()}. The more you take, the more closely people look.`,
    options,
  };
}

const looks = (s: Life) => {
  const b = s.belief!;
  const lines: string[] = [];
  const role = roads[b.road!].ranks[b.rank];
  lines.push(
    b.road === "own"
      ? `${cores[b.creed!.core]}. ${rules[b.creed!.rule]}. ${asks[b.creed!.ask]}.`
      : b.road === "quiet"
        ? "Nobody knows, and it’s nobody’s business."
        : `${role}.`,
  );
  if (b.road === "stage" || b.road === "own")
    lines.push(
      `${n(b.crowd)} people would cross a road to hear you. There’s ${money(b.pot)} in the account.`,
    );
  if (b.clock !== undefined)
    lines.push(
      b.clock > s.age
        ? `You’ve said it’ll happen when you’re ${b.clock}.`
        : "It was meant to have happened by now.",
    );
  lines.push(
    b.faith >= 75
      ? "You’re sure."
      : b.faith >= 45
        ? "You mostly believe it."
        : b.faith >= 20
          ? "You’re not certain you believe it."
          : "You don’t believe a word of it.",
  );
  if (["flock", "cloister", "group", "own"].includes(b.road!))
    lines.push(
      b.standing >= 70
        ? "They’d follow you off the end of a pier."
        : b.standing >= 40
          ? "They think well of you."
          : "They’re still making up their minds about you.",
    );
  if (b.heat >= 60) lines.push("Somebody’s asking questions about you.");
  else if (b.heat >= 35)
    lines.push("One or two people have started taking notes.");
  if (communal(s))
    lines.push("Food, bed and bills are covered, and you’ve got no wage.");
  return lines.join(" ");
};
function acts(s: Life): Record<string, Act> {
  const { road } = s.belief ?? {};
  return road ? roadActs[road](s) : entrances(s);
}
const ready = (s: Life, a: Act) =>
  a.label !== null &&
  (a.free || !s.used.includes(turn)) &&
  (a.tire ?? 0) <= s.energy &&
  (!a.cash || s.cash >= a.cash);
export function beliefPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const all = acts(s);
  for (const [id, a] of Object.entries(all))
    if (ready(s, a))
      options["faith:do:" + id] =
        a.label +
        (a.tire ? ` · ${a.tire} energy` : "") +
        (a.cash && id === "give" ? ` · ${money(a.cash)}` : "");
  options["faith:back"] = "Back to life";
  const { road } = s.belief ?? {};
  const wall = road ? "" : stop(s, "cloister");
  return {
    title: beliefLabel(s) ?? "Something to believe in",
    text: road
      ? looks(s) +
        (s.used.includes(turn) ? " You’ve done what you can this year." : "")
      : s.used.includes(set)
        ? "You’ve only just stopped. Give it until next year."
        : "People give their lives to things nobody can prove, and some of them seem to sleep very well. You could sit at the back, shut the door on the world, fill a tent, eat somebody’s beans, start your own, or spend forty years telling everybody that it’s nonsense." +
          (wall ? ` The Quiet House won’t have you yet. ${wall}` : ""),
    options,
  };
}
export function beliefDo(s: Life, id: string) {
  const all = acts(s);
  if (!Object.hasOwn(all, id) || !ready(s, all[id])) return false;
  const a = all[id];
  begin(s);
  if (!a.free) s.used.push(turn);
  if (a.cash) s.cash -= a.cash;
  if (a.tire) s.energy = Math.max(0, s.energy - a.tire);
  a.run();
  return true;
}
export function beliefTake(s: Life, id: string) {
  const b = s.belief;
  if (
    !b?.full ||
    !Object.hasOwn(takes, id) ||
    (!on(s, "stage") && !on(s, "own"))
  )
    return false;
  b.take = id as keyof typeof takes;
  if (id === "lots") shift(s, { heat: 6 });
  note(
    s,
    {
      little:
        "You’ve cut what you take to what you need. The accountant asked if everything was all right at home.",
      fair: "You’ve put yourself on a proper salary, with a payslip. It’s got your title on it, in capitals.",
      lots: "You take what you like now. You bought a watch. Then you bought long sleeves.",
    }[b.take],
  );
  return true;
}
export { found, enter };
