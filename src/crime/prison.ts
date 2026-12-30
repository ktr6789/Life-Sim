import type { Choice, Life } from "../life";
import { vary } from "../wording";
import { changeHome } from "../neighbours";
import { children } from "../relationships/parenting";
import { endRelationship } from "../relationships/romance";
import { city, clamp, familyParents, money } from "../relationships/shared";
import { escapeOptions, wayOut } from "./run";
import { arises, cast, chance, goStraight, note, shift } from "./state";

const left = (s: Life) => s.crime!.inside!.until - s.age;
const span = (n: number) => n + (n === 1 ? " year" : " years");
const living = (s: Life) =>
  familyParents(s).filter((id) => s.people[id].lostAt > s.age);

export function prisonActions(s: Life): Record<string, string> {
  return s.used.includes("in:routine") && s.used.includes("in:contact")
    ? {}
    : { prison: "Prison life" };
}
export function prisonPlan(s: Life): Choice | null {
  const c = s.crime;
  if (!c?.inside) return null;
  const options: Record<string, string> = {};
  if (!s.used.includes("in:routine")) {
    if (s.skill < 100)
      options["crime:in:study"] = "Take classes · +8 work skill";
    options["crime:in:work"] = "Work in the laundry · $900";
    options["crime:in:gym"] = "Train in the yard · +12 fitness";
    if (c.rank)
      options["crime:in:crew"] = "Run errands for the crew · more respect";
  }
  if (!s.used.includes("in:contact"))
    options["crime:in:home"] = "Write home and book a visit";
  Object.assign(options, escapeOptions(s));
  const conduct = c.inside.conduct;
  return {
    title: "Prison life",
    text:
      `${span(left(s))} to go. Each year you can pick one routine and keep in touch with home. ` +
      (conduct >= 60
        ? "The staff say good things about you."
        : conduct >= 35
          ? "The staff have no strong opinion of you."
          : "The staff have you down as trouble.") +
      " Good behaviour helps at a parole hearing halfway through a long sentence.",
    options: { ...options, "crime:back": "Back to your cell" },
  };
}
function behave(s: Life, by: number) {
  const i = s.crime!.inside!;
  i.conduct = clamp(i.conduct + by);
}

export function prisonAction(s: Life, id: string) {
  const c = s.crime;
  if (!c?.inside) return false;
  const { cell, police, boss } = cast(s);
  const peer = s.people.peer;
  switch (id) {
    case "crime:in:study":
    case "crime:in:work":
    case "crime:in:gym":
    case "crime:in:crew":
      if (s.used.includes("in:routine") || (id.endsWith("crew") && !c.rank))
        return false;
      s.used.push("in:routine");
      if (id.endsWith("study")) {
        s.skill = clamp(s.skill + 8);
        behave(s, 10);
        note(
          s,
          vary(s, [
            "You took classes in a room with no window. The teacher marked your work as if it mattered.",
            "You passed an exam at a desk bolted to the floor. They posted the certificate to your last address.",
            "You helped the man at the next desk write to his daughter. It took both of you a month.",
          ]),
        );
      } else if (id.endsWith("work")) {
        s.cash += 900;
        behave(s, 10);
        note(
          s,
          vary(
            s,
            [
              "You folded sheets for a dollar an hour and saved most of it.",
              "You ran the big dryer all year. It was the only warm room in the building.",
              "You found a love letter in a pillowcase and folded it back in.",
            ],
            0,
          ),
        );
      } else if (id.endsWith("gym")) {
        s.fitness = clamp(s.fitness + 12);
        s.mood = clamp(s.mood + 4);
        note(
          s,
          vary(s, [
            "You trained every day. It used up an hour.",
            "You did press-ups until the officer on nights started counting for you.",
            "You walked the yard until you knew it in steps. It’s two hundred and six.",
          ]),
        );
      } else {
        shift(c, { respect: 8, loyalty: 6 });
        behave(s, -12);
        note(
          s,
          "You carried messages for the crew. People moved over for you at lunch.",
        );
      }
      return true;
    case "crime:in:home":
      if (s.used.includes("in:contact")) return false;
      s.used.push("in:contact");
      s.people.friend.trust = clamp(s.people.friend.trust + 4);
      for (const who of living(s))
        s.people[who].trust = clamp(s.people[who].trust + 6);
      if (s.dating) {
        s.used.push("peer:chat");
        peer.closeness = clamp(peer.closeness + 6);
        note(
          s,
          `${peer.name} came on visiting day. You had forty minutes and spent ten of them on the parking.`,
        );
      } else if (living(s).length)
        note(
          s,
          `${s.people[living(s)[0]].name} came on visiting day with a bag of coins for the vending machine.`,
        );
      else
        note(
          s,
          `You wrote to ${s.people.friend.name}. The reply took a month and ran to six pages.`,
        );
      return true;
    case "crime:in:hide":
      shift(c, { respect: 12 });
      if (chance(s, "search") < 0.4) {
        c.inside.until++;
        behave(s, -25);
        note(
          s,
          `They searched your cell and found ${cell}’s phone behind the pipe. You got another year. You didn’t say whose it was.`,
        );
      } else {
        c.seen.push("cell:owes");
        note(s, `Nobody looked behind the pipe. ${cell} owes you one.`);
      }
      return true;
    case "crime:in:refuse":
      behave(s, 5);
      s.fitness = clamp(s.fitness - 10);
      note(
        s,
        `You said no to ${cell}. Two of ${cell}’s friends found you in the showers. You told the nurse you’d slipped.`,
      );
      return true;
    case "crime:in:wait":
      peer.trust = clamp(peer.trust + 5);
      note(
        s,
        `“Then I’ll wait,” ${peer.name} said. “Don’t make me look stupid.”`,
      );
      return true;
    case "crime:in:release":
      s.mood = clamp(s.mood - 15);
      endRelationship(
        s,
        `You told ${peer.name} to go and have a life. They cried, and then they did.`,
      );
      return true;
    case "crime:in:names":
      c.inside.until = Math.max(s.age + 1, c.inside.until - 3);
      c.rank = 0;
      c.rackets = [];
      shift(c, { respect: -60, loyalty: -60 });
      c.seen = c.seen.filter((k) => k !== "grass:paid");
      c.seen.push("grass");
      note(
        s,
        `You gave ${police} four names. They moved you to another wing that night, and took time off your sentence.`,
      );
      return true;
    case "crime:in:silent":
      shift(c, { respect: 10, loyalty: 10 });
      note(
        s,
        `You asked ${police} for a coffee and said nothing else. ${boss} sent word that it was noticed.`,
      );
      return true;
    case "crime:in:sorry":
    case "crime:in:innocent": {
      const odds =
        id === "crime:in:sorry" ? (c.inside.conduct + 10) / 100 : 0.15;
      if (chance(s, "parole") < odds) {
        c.inside.until = s.age;
        note(s, "The board granted parole. You asked them to say it again.");
        s.choice = release(s);
      } else
        note(
          s,
          "The board turned you down in four lines. You read them until the lights went off.",
        );
      return true;
    }
    case "crime:in:see":
      s.mood = clamp(s.mood + 5);
      note(
        s,
        "Your child wore a school shirt you hadn’t seen before. You asked about everything except this place.",
      );
      return true;
    case "crime:in:hidden":
      s.mood = clamp(s.mood - 10);
      note(
        s,
        "You told your family to say you were working overseas. The postcards were hard to write.",
      );
      return true;
  }
  return false;
}

// One thing happens each birthday inside. Release always comes first.
export function prisonBirthday(s: Life): Choice | null {
  const c = s.crime!;
  const i = c.inside!;
  const { cell, police } = cast(s);
  for (const who of familyParents(s))
    if (s.people[who].lostAt === s.age)
      note(
        s,
        `${s.people[who].name}’s funeral was on a Thursday. You watched it on a laptop in the chaplain’s office.`,
      );
  if (s.age >= i.until) return release(s);
  const fresh = (key: string) => {
    if (c.seen.includes("in:" + key)) return false;
    c.seen.push("in:" + key);
    return true;
  };
  // Some situations come up once in a life, however many sentences you serve.
  const once = (key: string, odds: number) => {
    if (!arises(s, "cell:" + key, odds)) return false;
    c.seen.push("cell:" + key);
    return true;
  };
  const total = i.until - i.from;
  if (total >= 4 && (s.age - i.from) * 2 >= total && fresh("parole"))
    return {
      title: "The parole board",
      text: "Three people and a jug of water. They ask what you’d say to the people you hurt.",
      options: {
        "crime:in:sorry": `Take responsibility · ${Math.min(100, i.conduct + 10)}% chance`,
        "crime:in:innocent": "Say you shouldn’t be here · 15% chance",
      },
    };
  if (s.dating && total >= 2 && fresh("wait"))
    return {
      title: "Across the table",
      text: `${s.people.peer.name} has moved the photos off the shelf. “It’s ${span(left(s))}. Tell me what you want me to do.”`,
      options: {
        "crime:in:wait": "Ask them to wait",
        "crime:in:release": "Tell them to move on",
      },
    };
  if (
    children(s).some((child) => child.age >= 4 && child.age < 18) &&
    fresh("child")
  )
    return {
      title: "A visiting form",
      text: "Your child has asked to see you. Someone has to decide what they’re told.",
      options: {
        "crime:in:see": "Let them come",
        "crime:in:hidden": "Say you’re working away",
      },
    };
  if (c.rank && total >= 3 && once("names", 0.7))
    return {
      title: "A visitor in a suit",
      text: `${police} wants names. In return, up to three years off. Everyone on the landing saw you being called.`,
      options: {
        "crime:in:names": "Give up the crew",
        "crime:in:silent": "Say nothing",
      },
    };
  if (once("hide", 0.7))
    return {
      title: "Behind the pipe",
      text: `${cell} from the next cell needs a phone kept safe for a week. ${cell} isn’t really asking. Being caught means another year.`,
      options: {
        "crime:in:hide": "Hide the phone · 40% chance of a search",
        "crime:in:refuse": "Refuse",
      },
    };
  if (left(s) >= 3 && once("door", 0.45)) return wayOut(s);
  const quiet = [
    "A bird nested in the exercise yard. Forty men went quiet for it.",
    "You learned to sleep with the light on.",
    "Someone your age died on the landing below. His cell was full again by Monday.",
    "You started a book with the last page missing and argued about the ending for weeks.",
    "The heating broke in July. Everyone wore everything they had.",
    "A new arrival asked how long you’d been in. You had to work it out.",
    "You won a chess tournament. The prize was a better pillow.",
  ];
  note(s, vary(s, quiet));
  return null;
}

function release(s: Life): Choice {
  const c = s.crime!;
  const i = c.inside!;
  delete c.inside;
  c.out = s.age;
  c.heat = 5;
  if (!c.rank) c.left = s.age;
  const served = s.age - i.from;
  note(
    s,
    `You walked out after ${span(served)}. ` +
      vary(
        s,
        [
          "The gate was smaller than you remembered.",
          "The bus stop had moved. Nobody inside had mentioned it.",
          "The officer said “see you”, then apologised.",
        ],
        0,
      ),
  );
  const options: Record<string, string> = {};
  const family = living(s).find((id) => s.people[id].trust >= 35);
  if (s.mortgage !== undefined) options["crime:out:own"] = "Go home";
  else {
    if (family && city(s) === "Sydney")
      options["crime:out:family"] = "Stay with " + s.people[family].name;
    options["crime:out:room"] = "Take a room at the hostel";
  }
  if (c.rank && c.loyalty >= 20)
    options["crime:out:crew"] = `Get in the crew’s car · ${money(5000)}`;
  return {
    title: "The gate",
    text:
      "You have a plastic bag and a bus pass. " +
      (c.rank && c.loyalty >= 20
        ? "There’s a car across the road with the engine running."
        : "Nobody is parked across the road.") +
      " Employers will ask about your record for years. Look for work when you’re ready.",
    options,
  };
}
export function goHome(s: Life, id: string) {
  const c = s.crime;
  if (!c || c.inside) return false;
  if (id === "crime:out:crew") {
    c.stash += 5000;
    c.last = s.age;
    shift(c, { respect: 5, loyalty: 10, heat: 10 });
    note(
      s,
      `Nobody in the car mentioned the last few years. They’d kept your ${s.mortgage === undefined ? "chair" : "seat"} at the table.`,
    );
    return true;
  }
  if (c.rank && c.rank < 3) {
    goStraight(s);
    note(s, "You kept your head down and walked past the car.");
  }
  if (id === "crime:out:family") {
    s.home = "Family home";
    changeHome(s);
    note(
      s,
      "Your old room had become a sewing room. By evening it had a bed in it.",
    );
  } else if (id === "crime:out:room")
    note(s, "You took a room at the hostel. The door locked from the inside.");
  else if (id === "crime:out:own")
    note(s, "The mail had pushed the front door shut. You had to lean on it.");
  else return false;
  return true;
}
