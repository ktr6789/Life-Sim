import type { Choice, Life } from "../life";
import { establishedCouple } from "./commitment";
import { coParent } from "./connections";
import { clamp } from "./shared";
import { away } from "../crime/state";
import { vary } from "../wording";
import { roll } from "../storyMix";
import { silent } from "../raising/state";

const shared = 350;
const schooldays = 550;
const arrival = "child:arrival:";
const application = "adopt:since:";
// Continuing as a parent keeps the name their child already had.
const givenName = ":name:";
const childName = (s: Life, id: ChildId = "child") =>
  s.memories
    .find((k) => k.startsWith(id + givenName))
    ?.slice((id + givenName).length) ??
  ["Kit", "Noor", "Ari"][(s.seed + (id === "second" ? 1 : 0)) % 3];
const pool = [
  "Pearl",
  "Tomas",
  "Edie",
  "Femi",
  "Noor",
  "Hugo",
  "Mika",
  "Bea",
  "Ravi",
  "Juno",
  "Ari",
  "Kit",
];
// Names a new arrival. Nobody they'd share a table with has it already.
export function nameChild(s: Life, id: ChildId) {
  if (!s.missing || s.memories.some((k) => k.startsWith(id + givenName)))
    return;
  const taken = [
    s.name.split(" ")[0],
    s.sibling?.name,
    childName(s, id === "child" ? "second" : "child"),
    ...Object.values(s.people).map((p) => p.name),
  ];
  const from = Math.floor(roll(s.seed, "name:" + id) * pool.length);
  const name = [...pool.slice(from), ...pool.slice(0, from)].find(
    (n) => !taken.includes(n),
  );
  s.memories.push(id + givenName + name);
}
const adoptionAge = (s: Life) => (s.seed % 2 === 0 ? 6 : 13);
const later = { "child:later": "Decide later" };

export type ChildId = "child" | "second";
export function childInfo(s: Life, id: ChildId = "child") {
  const prefix = id + ":arrival:";
  const key = s.memories.find((k) => k.startsWith(prefix));
  if (!key) return null;
  const born = Number(key.slice(prefix.length));
  if (!Number.isInteger(born) || born < 1 || born > s.age + 1) return null;
  const age = s.age - born;
  const name = childName(s, id);
  const soloAdoption = id === "child" && s.memories.includes("adopt:solo");
  const adopted =
    soloAdoption || (id === "child" && s.memories.includes("adopt:joint"));
  const solo = soloAdoption || s.memories.includes(id + ":alone");
  const maintenance = s.memories.includes(id + ":maintenance");
  const primary = s.memories.includes(id + ":schooldays");
  const monthly =
    age < 0 || age >= 18
      ? 0
      : maintenance
        ? 500
        : primary || solo
          ? schooldays
          : shared;
  const stories = s.memories.filter((k) =>
    k.startsWith(id + ":stories:"),
  ).length;
  const projects = s.memories.filter((k) =>
    k.startsWith(id + ":build:"),
  ).length;
  const path =
    stories > projects
      ? "a community radio traineeship"
      : projects > stories
        ? "a boatbuilding apprenticeship"
        : "a place studying marine biology";
  return {
    id,
    name,
    field:
      stories > projects
        ? ("radio" as const)
        : projects > stories
          ? ("boats" as const)
          : ("marine" as const),
    age,
    born,
    monthly,
    primary,
    maintenance,
    stories,
    projects,
    path,
    solo,
    adoptedAt: adopted ? born + adoptionAge(s) : null,
  };
}
export function children(s: Life) {
  return [childInfo(s), childInfo(s, "second")].filter((c) => c !== null);
}
export function careCost(s: Life) {
  return children(s).reduce((sum, c) => sum + c.monthly, 0);
}

function appliedAt(s: Life) {
  const key = s.memories.find((key) => key.startsWith(application));
  return key ? Number(key.slice(application.length)) : null;
}

export function adoptionActions(s: Life): Record<string, string> {
  if (
    s.age < 23 ||
    s.age >= s.end ||
    s.used.includes("adopt") ||
    s.choice ||
    childInfo(s)
  )
    return {};
  const applied = appliedAt(s);
  if (applied !== null)
    return {
      adopt: s.age > applied ? "Review adoption match" : "Review application",
    };
  return s.age < 60 && s.energy >= 20 ? { adopt: "Explore adoption" } : {};
}

export function adoptionPlans(s: Life): Choice {
  const applied = appliedAt(s);
  const options: Record<string, string> = {};
  if (applied === null)
    return {
      title: "Preparing to adopt",
      text: `Take a year to attend workshops and prepare your home for a school-age child or teenager. You can apply on your own. Your monthly share would be $${schooldays} on your own or $${shared} together. You can withdraw before confirming.`,
      options: {
        "adopt:prepare": "Begin preparation (20 energy)",
        "adopt:later": "Decide later",
      },
    };
  const ready = s.age > applied;
  const joint = establishedCouple(s) && !s.memories.includes("peer:promise");
  if (ready && s.energy >= 20) {
    options["adopt:solo"] = `Adopt on your own · $${schooldays}/mo`;
    if (joint)
      options["adopt:joint"] =
        `Adopt with ${s.people.peer.name} · $${shared}/mo`;
  }
  return {
    title: ready ? "A call from the agency" : "Preparing your home",
    text: ready
      ? `You've completed preparation. Your caseworker can introduce you to a ${adoptionAge(s)}-year-old. If you go ahead, you'll spend 20 energy on visits and settling in. Expenses start when they join your family and end at 18.` +
        (joint ? ` ${s.people.peer.name} is ready to join you.` : "") +
        (s.energy < 20 ? " Rest before going ahead." : "")
      : "Your workshops are underway. Check People after your next birthday.",
    options: {
      ...options,
      "adopt:later": "Keep application open",
      "adopt:withdraw": "Withdraw application",
    },
  };
}

export function finishAdoption(s: Life, id: string) {
  if (id === "adopt:later") return true;
  if (!adoptionActions(s).adopt || !Object.hasOwn(adoptionPlans(s).options, id))
    return false;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (id === "adopt:prepare") {
    s.energy -= 20;
    s.memories.push(application + s.age);
    note(
      "You began preparing to adopt. Check People after your next birthday.",
    );
    return true;
  }
  s.memories = s.memories.filter((key) => !key.startsWith(application));
  if (id === "adopt:withdraw") {
    s.used.push("adopt");
    note("You withdrew your application and put the workshop notes away.");
    return true;
  }
  s.energy -= 20;
  const age = adoptionAge(s);
  s.memories.push(arrival + (s.age - age), id);
  const name = childName(s);
  note(
    `After months of visits, you adopted ${name}${id === "adopt:joint" ? " with " + s.people.peer.name : ""}. ` +
      (age === 6
        ? `On the first night, ${name} stuck glow-in-the-dark stars above the bed.`
        : `${name} put a hand-drawn sign on the bedroom door. “Knock twice. Wait for an answer.”`),
  );
  return true;
}

export function canPlanFamily(s: Life, next: ChildId = "child") {
  const first = childInfo(s);
  return (
    establishedCouple(s) &&
    appliedAt(s) === null &&
    s.age < 50 &&
    !s.memories.includes("peer:promise") &&
    (next === "child"
      ? !first
      : !!first &&
        !first.solo &&
        first.age >= 2 &&
        coParent(s) === s.people.peer &&
        !childInfo(s, "second"))
  );
}

export function childActions(s: Life, who: ChildId = "child") {
  const options: Record<string, string> = {};
  const child = childInfo(s, who);
  if (!child || child.age < 0 || s.choice || s.age >= s.end) return options;
  // Someone who has stopped speaking to you doesn’t come to lunch.
  if (silent(s, who)) return options;
  const care = who === "child" ? "care" : "secondCare";
  if (who === "child" && canPlanFamily(s, "second"))
    options.grow = "Plan a second child";
  if (
    !child.solo &&
    (!s.dating || coParent(s) !== s.people.peer) &&
    child.age < 18 &&
    !s.used.includes(care)
  )
    options[care] =
      "Arrange care with " +
      coParent(s).name +
      (childInfo(s, "second") ? " for " + child.name : "");
  if (s.energy >= 20 && !s.used.includes(who))
    options[who] = "Spend time with " + child.name;
  return options;
}

export function familyPlans(s: Life, id: string): Choice {
  if (id === "grow")
    return {
      title: "A sibling for " + childInfo(s)!.name,
      text:
        "You and " +
        s.people.peer.name +
        " have been talking about another child. Your share of costs would rise by $" +
        shared +
        " a month from next birthday. Each child has their own time, care schedule and interests.",
      options: {
        "second:welcome": "Welcome a second child next year",
        ...later,
      },
    };
  if (id === "second" || id === "secondCare") {
    const plan = childPlan(s, id === "secondCare" ? "care" : "child", "second");
    return {
      ...plan,
      options: Object.fromEntries(
        Object.entries(plan.options).map(([key, value]) => [
          key.replace("child:", "second:"),
          value,
        ]),
      ),
    };
  }
  return childPlan(s, id, "child");
}
function childPlan(s: Life, id: string, who: ChildId): Choice {
  const peer = id === "care" ? coParent(s).name : s.people.peer.name;
  if (id === "family")
    return {
      title: "Room for one more?",
      text: `${peer} folds the spare blanket. "I'd like to raise a child with you. How do you feel?" You'll welcome a child next year. Your share will be $${shared} a month until they turn 18, even if you separate and share care.`,
      options: { "child:welcome": "Start a family together", ...later },
    };
  const { name, age, primary } = childInfo(s, who)!;
  if (id === "care")
    return {
      title: "Two homes",
      text: `You and ${peer} compare calendars. Where will ${name} spend most nights? Your share of expenses changes with the schedule. You can change it once each year.`,
      options:
        primary || childInfo(s, who)?.maintenance
          ? {
              "child:shared": `Share nights equally · $${shared} a month`,
              ...later,
            }
          : {
              "child:schooldays": `Keep weekdays with you · $${schooldays} a month`,
              ...later,
            },
    };
  const [read, build] =
    age < 5
      ? ["Read a picture book", "Build a blanket fort"]
      : age < 13
        ? ["Record a bedtime serial", "Make a model ferry"]
        : age < 18
          ? ["Help edit a podcast", "Fix an old dinghy"]
          : ["Swap stories over lunch", "Repair a garden bench"];
  return {
    title: "Time with " + name,
    text: `${name} is ${age ? age + " years old" : "a baby"}. ${s.memories.includes(who + ":missed") ? "You missed your last visit. Spend today making it up." : "You have a free afternoon."} Pick one activity for 20 energy.`,
    options: { "child:stories": read, "child:build": build, ...later },
  };
}

export function finishFamily(s: Life, command: string) {
  const who = command.startsWith("second:") ? "second" : "child";
  const care = who === "child" ? "care" : "secondCare";
  const id = command.replace("second:", "child:");
  if (id === "child:later") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (id === "child:welcome" && canPlanFamily(s, who)) {
    s.memories.push(who + ":arrival:" + (s.age + 1));
    nameChild(s, who);
    note(
      `You and ${s.people.peer.name} made plans to welcome a child next year. The first name on both your lists was the same.`,
    );
    return true;
  }
  const child = childInfo(s, who);
  if (!child) return false;
  const { age, name } = child;
  const options = childActions(s, who);
  if (options[care] && (id === "child:shared" || id === "child:schooldays")) {
    s.used.push(care);
    s.memories = s.memories.filter(
      (key) => key !== who + ":schooldays" && key !== who + ":maintenance",
    );
    if (id === "child:schooldays") s.memories.push(command);
    note(
      id === "child:schooldays"
        ? `${name} will stay with you on weekdays and with ${coParent(s).name} on weekends.`
        : `You and ${coParent(s).name} agreed to share nights with ${name} equally.`,
    );
    return true;
  }
  if (!options[who] || (id !== "child:stories" && id !== "child:build"))
    return false;
  s.energy -= 20;
  s.used.push(who);
  if (s.memories.includes(who + ":missed")) {
    s.memories = s.memories.filter((k) => k !== who + ":missed");
    note(
      `${name} kept checking the time. “I thought you’d forget again.” You stayed until dark.`,
    );
    return true;
  }
  s.mood = clamp(s.mood + 5);
  if (age < 18) s.memories.push(command + ":" + age);
  const stage = age < 5 ? 0 : age < 13 ? 1 : age < 18 ? 2 : 3;
  note(
    vary(
      s,
      [
        (id === "child:stories"
          ? [
              `You gave the pelican a squeaky voice. ${name} laughed so hard you had to start the page again.`,
              `${name} invented a detective who only solved crimes after bedtime. You recorded the first episode under a quilt.`,
              `${name} cut your introduction down to six seconds. "Now they'll stay for the interview."`,
              `Over lunch ${name} told you about a disastrous first day at work. You traded a story of your own.`,
            ]
          : [
              `Two chairs, a blanket and a torch turned the kitchen into a lighthouse. ${name} was in charge of the beam.`,
              `The model ferry listed to port until ${name} moved the passengers to the other side.`,
              `You held the dinghy steady while ${name} patched the hull. It made it across the bay without taking on water.`,
              `${name} replaced the last slat. You sat on the bench together until the streetlights came on.`,
            ])[stage],
        ...ordinary[stage].map((text) => text.replaceAll("NAME", name)),
      ],
      0,
    ),
  );
  return true;
}

// Days that weren't the first time for anything, by age group.
const ordinary = [
  [
    "NAME wanted the same page eleven times. You can still recite it.",
    "NAME fell asleep on your arm. You didn’t move for two hours.",
  ],
  [
    "You and NAME looked for a lost shoe for most of Saturday. It was on NAME.",
    "NAME beat you at cards and explained afterwards where you’d gone wrong.",
  ],
  [
    "NAME talked in the car, facing forwards, for forty minutes. You drove past the turning.",
    "You taught NAME to cook one thing. They’ve made it every night since.",
  ],
  [
    "NAME came over to use the washing machine and stayed for dinner.",
    "You and NAME moved a sofa between flats. You’re still both speaking.",
  ],
];
export function childMilestone(s: Life) {
  if (appliedAt(s) === s.age - 1)
    return "Your adoption preparation is complete. Open People to review the match when you're ready.";
  const all = children(s);
  const gone = away(s);
  return (
    all
      .map(({ age, name, path, id, solo }) => {
        const other = all.find((c) => c.id !== id && c.monthly);
        // Milestones happen without you when you're in prison or under another name.
        const missed: Record<number, string> = {
          0: `${name} was born. You weren’t there.`,
          5: `${name} started school. You worked out which day it was and thought about it until lunch.`,
          13: `${name} turned thirteen. You weren’t there to be ignored.`,
        };
        const moments: Record<number, string> = {
          0: solo
            ? `You welcomed ${name}. By dawn you knew which floorboards creaked. Find ${name} in People.`
            : `You welcomed ${name}. At three in the morning, you and ${coParent(s).name} took turns walking the hallway. Find ${name} in People.`,
          5: `${name} started school. The first drawing on the fridge was a map of the way home.`,
          13: `${name} turned thirteen and asked for a key. You stayed by the window until you heard it in the lock.`,
          18:
            `${name} chose ${path}. ` +
            (gone
              ? "You heard about it afterwards. "
              : '"I wanted you to hear it from me first." ') +
            (other
              ? other.name + "’s care expenses continue."
              : "Your monthly care expenses have ended."),
        };
        return (gone && missed[age]) || moments[age];
      })
      .filter(Boolean)
      .join(" ") || undefined
  );
}
