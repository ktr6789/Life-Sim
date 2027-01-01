import type { Life, Choice } from "../life";
import { inside } from "../crime/state";
import { giveUpWork } from "../orbit/effects";
import { money, clamp, faraway } from "../relationships/shared";
import { quietYear, yearRoll } from "../storyMix";
import { married } from "../relationships/romance";
import {
  appoint,
  canChef,
  here,
  job,
  leave,
  loseStar,
  note,
  pay,
  rooms,
  rents,
  styles,
  dishes,
  signature,
  type Chef,
} from "./state";
import { scenes, echoes, type Scene } from "./scenes";

type Fx = Partial<
  Record<
    | "skill"
    | "heat"
    | "crew"
    | "regulars"
    | "pupil"
    | "mood"
    | "bond"
    | "fitness"
    | "cash",
    number
  >
>;
function effect(s: Life, fx: Fx, apply = false) {
  const m = s.chef!;
  let label = "";
  for (const [key, n] of Object.entries(fx) as [keyof Fx, number][]) {
    if (key === "bond" && !s.dating) continue;
    const old =
      key === "bond"
        ? s.people.peer.closeness
        : key === "cash" || key === "fitness" || key === "mood"
          ? s[key]
          : m[key];
    const delta = key === "cash" ? n : clamp(old + n) - old;
    if (!delta) continue;
    label +=
      " · " +
      (key === "cash"
        ? (n > 0 ? "earn " : "") + money(Math.abs(n))
        : (key === "pupil" ? "Pip" : key) +
          " " +
          (delta > 0 ? "+" : "") +
          delta);
    if (apply) {
      if (key === "bond") s.people.peer.closeness += delta;
      else if (key === "cash" || key === "fitness" || key === "mood")
        s[key] += delta;
      else m[key] += delta;
    }
  }
  return label;
}
const entries: Record<string, [string, number, number, number, string]> = {
  pots: [
    "Wash pots",
    0,
    0,
    0,
    "Chef Val threw a pan at your head. You washed that one too.",
  ],
  school: [
    "Cooking school",
    1,
    8000,
    30,
    "You put the tuition on credit. Your first sauce held.",
  ],
  stall: [
    "Family market stall",
    1,
    450,
    20,
    "You made dumplings from the family recipe. The last customer brought his own vinegar.",
  ],
  army: [
    "Army mess cook",
    1,
    0,
    20,
    "Eighty eggs. One square pan. A corporal taught you fractions.",
  ],
  lie: [
    "Fake a diploma",
    2,
    0,
    15,
    "You invented a school in Lyon. Val wants to visit.",
  ],
  prison: [
    "Prison kitchen",
    0,
    0,
    15,
    "You cut the bread thick for the wing. The officer counted twice.",
  ],
};
const costs = [8500, 900, 3200, 0];
function shifts(m: Chef): Record<string, [string, Fx, string]> {
  return {
    star: [
      m.star ? "Defend the star" : "Chase the star",
      { skill: 12, heat: 21, crew: -12, bond: -4 },
      "You sent back eleven perfect pears. Nobody spoke on the last bus.",
    ],
    feed: [
      "Feed regulars",
      { regulars: 14, crew: 5, skill: 5, cash: m.regulars * 15 },
      "The lunch queue started saving a seat for the widower.",
    ],
    cut: [
      "Cut corners",
      { cash: 1800, heat: 15, crew: -20 },
      "You rubbed yesterday’s date off the labels. Pip kept one.",
    ],
    train: [
      "Teach Pip",
      { pupil: 18, crew: 12, skill: 6 },
      "Pip put down the scrubber and turned a trout without breaking the skin.",
    ],
    home: [
      "Go home",
      { heat: -30, bond: 9, mood: 5 },
      "You saw the kitchen window from outside while it was still light.",
    ],
  };
}
function odds(m: Chef) {
  return m.rank === 3 && m.dish !== undefined && !m.star
    ? Math.floor(m.skill / 2) + Math.floor(m.crew / 4)
    : 0;
}
export function chefPlan(s: Life): Choice {
  const m = s.chef,
    options: Record<string, string> = {};
  let text = m
    ? "Replace your job. You keep your skill and your recipes."
    : "Replace your job. Pick a style and a dish. Work one special shift each year. Skill gets you promoted at 20, 40 and 60. At 100 heat you lose your taste. At zero crew everyone walks.";
  if (inside(s))
    text =
      "Spend your prison routine learning to cook. Keep the skill when you get out.";
  if (!m?.active) {
    for (const [id, [name, rank, fee, gain]] of Object.entries(entries)) {
      if (
        inside(s) !== (id === "prison") ||
        s.energy < 20 ||
        (!inside(s) && m?.moved === s.age) ||
        (id === "stall" && s.cash < fee)
      )
        continue;
      const skill = Math.min(gain, 100 - (m?.skill ?? 0));
      options["chef:join:" + id] = [
        name,
        inside(s) ? "" : money(pay(s, rank)) + "/month",
        skill ? "skill +" + skill : "",
        fee ? (id === "school" ? "on credit " : "") + money(fee) : "",
        id === "lie" ? "18% fired/year" : "",
        "20 energy",
      ]
        .filter(Boolean)
        .join(" · ");
    }
    if (s.energy < 20) text += " You need 20 energy.";
    else if (!inside(s) && m?.moved === s.age) text += " Try again next year.";
  } else {
    text =
      job(m) +
      " · Skill " +
      m.skill +
      " · Crew " +
      m.crew +
      " · Heat " +
      m.heat +
      " · Pip " +
      m.pupil +
      " · Regulars " +
      m.regulars +
      ".";
    if (m.style !== undefined)
      text +=
        " " +
        styles[m.style] +
        (signature(m) ? " / " + signature(m) : "") +
        ".";
    if (m.star) text += " One star. Keep crew at 30 and heat below 85.";
    if (m.heat >= 75) text += " At 100 you lose your taste.";
    if (m.crew <= 25) text += " At zero the crew walks.";
    if (m.rank < 3) text += " Next job at " + 20 * (m.rank + 1) + " skill.";
    if (m.style === undefined) options["chef:style"] = "Choose your style";
    else if (m.dish === undefined)
      options["chef:dish"] = "Pick a signature dish";
    if (m.shift !== s.age && s.energy >= 10)
      options["chef:shift"] = "Work a special shift · 10 energy";
    if (m.rank === 3 && m.dish !== undefined && m.room === undefined)
      options["chef:open"] = "Open your own place";
    if (m.room !== undefined) {
      text += " Rent " + money(m.rent) + "/year.";
      if (!m.insured && s.cash >= 1000)
        options["chef:insure"] = "Cover a fire · $12,000 payout · $1,000";
      if (m.pupil >= 80) options["chef:pupil"] = "Give Pip the keys · leave";
      if (m.regulars >= 80)
        options["chef:regulars"] = "Sell to table six · earn $25,000 · leave";
    }
    options["chef:leave"] = m.star ? "Leave at the top" : "Leave the kitchen";
  }
  options["chef:close"] = "Back";
  return { title: "Kitchens", text, options };
}
function sub(s: Life, key: string): Choice {
  const m = s.chef!,
    options: Record<string, string> = {};
  let title = "Make your name",
    text = "This will follow you for life.";
  if (key === "shift") {
    title = "One more service";
    text =
      m.rank < 3 || m.dish === undefined
        ? "Only a head chef with a signature dish can win a star. Pip washes dishes and wants to learn."
        : "Someone in a borrowed coat orders tap water. Is that the critic?";
    for (const [k, [label, fx]] of Object.entries(shifts(m)))
      options["chef:do:" + k] =
        label +
        effect(s, fx) +
        (k === "star" && odds(m) ? " · " + odds(m) + "% star" : "") +
        (k === "cut" && m.star ? " · lose star" : "");
  } else if (key === "open") {
    title = "Your own place";
    text =
      "Rent rises $3,000 every four years. If it puts you below zero, you go bankrupt. The grand room comes with dirty money.";
    rooms.forEach((name, i) => {
      if (s.cash >= costs[i] || !costs[i])
        options["chef:room:" + i] = [
          name,
          money(pay(s, 3, i)) + "/month",
          money(rents[i]) + " rent/year",
          i === 2 ? "12% raid/year" : i === 3 ? "14% takeover/year" : "",
          costs[i] ? money(costs[i]) : "",
        ]
          .filter(Boolean)
          .join(" · ");
    });
  } else
    (key === "style" ? styles : dishes[m.style!]).forEach(
      (name, i) => (options["chef:" + key + ":" + i] = name),
    );
  if (key !== "shift") options["chef:back"] = "Back";
  return { title, text, options };
}
export function chefAction(s: Life, id: string) {
  const [, key, arg] = id.split(":");
  if (key === "event") return answer(s, id);
  if (!canChef(s)) return false;
  if (key === "back" && s.chef?.active) {
    s.choice = chefPlan(s);
    return true;
  }
  if (!arg && !chefPlan(s).options[id]) return false;
  if (key === "close") return true;
  if (key === "join") {
    if (!chefPlan(s).options[id]) return false;
    const [, rank, fee, gain, line] = entries[arg];
    const m: Chef = (s.chef ??= {
      from: s.age,
      moved: s.age,
      active: false,
      rank: 0,
      skill: 0,
      crew: 60,
      heat: 0,
      regulars: 0,
      pupil: 0,
      rent: 0,
      lie: false,
      dirty: false,
      insured: false,
      star: false,
      seen: [],
      exits: [],
    });
    m.skill = clamp(m.skill + gain);
    s.cash -= fee;
    s.energy -= 20;
    if (inside(s)) s.used.push("in:routine");
    else {
      giveUpWork(s);
      m.active = true;
      m.rank = rank;
      m.crew = 60;
      m.heat = 0;
      m.moved = s.age;
      m.lie = arg === "lie";
      appoint(s);
    }
    note(s, line);
    return true;
  }
  const m = s.chef;
  if (!m?.active) return false;
  if (!arg && ["shift", "style", "dish", "open"].includes(key)) {
    if (key === "shift") {
      s.energy -= 10;
      m.shift = s.age;
    }
    s.choice = sub(s, key);
    return true;
  }
  if (key === "do") {
    if (m.shift !== s.age || !Object.hasOwn(shifts(m), arg)) return false;
    const [, fx, line] = shifts(m)[arg];
    const chance = odds(m);
    effect(s, fx, true);
    note(s, line);
    if (arg === "cut") loseStar(s);
    if (arg === "star" && yearRoll(s, "chef:guide") * 100 < chance) {
      m.star = true;
      note(
        s,
        "The diner in the borrowed coat gave you a star for " +
          signature(m) +
          ". Pip bought every copy in the station.",
      );
    }
    if (m.pupil >= 80 && m.pupil < 98 && arg === "train")
      note(
        s,
        "You tasted Pip’s sauce twice. Better than yours. You asked for the recipe.",
      );
  } else if (key === "style" || key === "dish") {
    if (
      m[key] !== undefined ||
      (key === "dish" && m.style === undefined) ||
      !sub(s, key).options[id]
    )
      return false;
    m[key] = Number(arg);
    note(s, "They’ll know you for " + (signature(m) || styles[m.style!]) + ".");
  } else if (key === "room") {
    if (!chefPlan(s).options["chef:open"] || !sub(s, "open").options[id])
      return false;
    m.room = Number(arg);
    m.rent = rents[m.room];
    m.moved = s.age;
    m.dirty = m.room === 3;
    s.cash -= costs[m.room];
    appoint(s);
    note(
      s,
      "You opened the " + rooms[m.room].toLowerCase() + ". Val sent salt.",
    );
  } else if (key === "insure") {
    m.insured = true;
    s.cash -= 1000;
    note(s, "You put the fire policy in a biscuit tin at home.");
  } else if (key === "regulars") {
    s.cash += 25000;
    leave(s, "regulars");
  } else if (key === "pupil") leave(s, "pupil");
  else if (key === "leave") leave(s, m.star ? "star" : "left");
  else return false;
  return true;
}

function eligible(s: Life, k: string) {
  const m = s.chef!;
  if (k.startsWith("old")) return !m.active;
  if (k === "dish") return m.dish !== undefined;
  if (!m.active) return false;
  switch (k) {
    case "vows":
      return s.dating && !faraway(s) && married(s);
    case "date":
      return s.dating && !faraway(s);
    case "school":
      return m.lie;
    case "uninsured":
      return m.room !== undefined && !m.insured;
    case "fire":
      return m.insured;
    case "investor":
      return m.dirty;
    case "rent":
      return m.room !== undefined;
    case "rival":
    case "copy":
    case "tattoo":
      return m.dish !== undefined;
    case "guide":
    case "rivalStar":
      return m.star;
    case "pip":
      return m.pupil >= 50;
    case "strike":
      return m.crew < 40;
    case "van":
    case "flat":
    case "club":
    case "grand":
      return m.room === ["van", "flat", "club", "grand"].indexOf(k);
    default:
      return true;
  }
}
function scene(m: Chef, k: string): Scene {
  if (!k.startsWith("again:")) return scenes[k];
  const first = k.slice(6),
    [, a, b, title, ...choices] = echoes[first];
  return [
    title,
    m.seen.find((x) => x.key === first)!.answer ? b : a,
    ...choices,
    "memory",
  ];
}
const stakes: Record<string, [Fx, Fx]> = {
  crew: [{ crew: 8 }, { crew: -8, skill: 4 }],
  deal: [{ crew: 5 }, { cash: 400, heat: 6 }],
  love: [{ bond: 10 }, { bond: -12, skill: 4 }],
  wages: [{ cash: -900, crew: 15 }, { crew: -20 }],
  bully: [
    { crew: 10, heat: 4 },
    { crew: -15, heat: 8 },
  ],
  drink: [{ fitness: 4 }, { fitness: -7, mood: 4 }],
  craft: [{ skill: 6 }, { skill: 3, mood: 3 }],
  guest: [{ regulars: 8 }, { heat: -5 }],
  memory: [{ mood: 5 }, { mood: 2 }],
  uninsured: [{ cash: -900, crew: 12 }, { crew: -20 }],
  fire: [{}, { cash: 12000 }],
  dirty: [{}, { cash: 6000, heat: 12 }],
  rent: [{ crew: -5 }, {}],
  fake: [{}, { heat: 20 }],
};
function visit(s: Life, k: string, answer?: number): Choice {
  const m = s.chef!,
    [title, text, a, one, b, two, kind = "crew"] = scene(m, k);
  const options: Record<string, string> = {};
  for (const [i, label] of [a, b].entries()) {
    const apply = answer === i;
    const end =
      kind === "fire" || kind === "uninsured"
        ? "fire"
        : kind === "dirty" && !i
          ? "debt"
          : kind === "fake" && !i
            ? "fake"
            : undefined;
    options["chef:event:" + k + ":" + i] =
      label +
      effect(s, stakes[kind][i], apply) +
      (end ? " · lose kitchen" : "") +
      (kind === "rent" && i ? " · rent +$2,000/year" : "");
    if (apply) {
      note(s, i ? two : one);
      m.seen.push({ key: k, age: s.age, answer: i });
      if (kind === "rent" && i) m.rent += 2000;
      if (end) leave(s, end);
    }
  }
  const named = (str: string) => str.replaceAll("DISH", signature(m));
  return { title: named(title), text: named(text), options };
}
export function chefBirthday(s: Life): Choice | null {
  const m = s.chef;
  if (
    !m ||
    !here(s) ||
    s.seed === 42 ||
    s.missing === undefined ||
    s.late?.due.length ||
    m.seen.at(-1)?.age === s.age
  )
    return null;
  const fresh = (k: string) => !m.seen.some((x) => x.key === k);
  for (const { key, age } of m.seen)
    if (echoes[key] && age + echoes[key][0] <= s.age && fresh("again:" + key))
      return visit(s, "again:" + key);
  if (
    quietYear(s, m.active) ||
    yearRoll(s, "chef:visit") >= (m.active ? 0.215 : 0.058)
  )
    return null;
  const pool = Object.keys(scenes).filter((k) => fresh(k) && eligible(s, k));
  if (!pool.length) return null;
  return visit(s, pool[Math.floor(yearRoll(s, "chef:which") * pool.length)]);
}
function answer(s: Life, id: string) {
  if (!chefBirthday({ ...s, pace: "busy" })?.options[id]) return false;
  visit(s, id.slice(11, -2), Number(id.at(-1)));
  return true;
}
