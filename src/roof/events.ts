import type { Choice, Life } from "../life";
import { clamp } from "../relationships/shared";
import { quietYear, roll, yearRoll } from "../storyMix";
import type { Pass } from "../turns";
import {
  available,
  begin,
  leave,
  locals,
  note,
  people,
  record,
  reconcileRoof,
  squat,
  tenant,
} from "./state";
import { scenes, type Effect } from "./scenes";

function former(s: Life) {
  return s.roof?.history.find((d) => d.key === "left" && d.age <= s.age - 20);
}
export function fitsScene(s: Life, key: string) {
  const r = s.roof,
    t = scenes[key]?.when;
  if (!t || !available(s) || r?.seen.some((d) => d.key === key)) return false;
  if (t === "street") return true;
  if (t === "tenant") return tenant(s);
  if (!r) return false;
  if (t.startsWith("after:"))
    return r.seen.some(
      (d) => d.key === t.slice(6) && d.answer === 0 && s.age - d.age >= 20,
    );
  switch (t) {
    case "former":
      return !!former(s);
    case "lost":
    case "case":
    case "union":
    case "print":
      return r.history.some(
        (d) =>
          d.key ===
            { lost: "lost", case: "fence", union: "strike", print: "squat" }[
              t
            ] &&
          s.age - d.age >= 20 &&
          (t !== "print" || s.home !== squat),
      );
    case "mate":
      return !!r.mate && (key !== "cover" || r.mate.debt < 1800);
    case "owed":
      return !!r.mate?.debt;
    case "secret":
      return !!r.mate?.known;
    case "squat":
      return s.home === squat;
    case "paid":
      return s.mortgage === 0 && r.active;
    case "chair":
    case "slum":
    case "museum":
    case "fence":
      return r.won.includes(t);
    default:
      return r.way === t;
  }
}
// Puts this life’s names into a line.
function filler(s: Life) {
  const { next, other, agent } = locals(s);
  const names: Record<string, string> = {
    next,
    other,
    agent,
    mate: people[s.roof?.mate?.id ?? 0][0],
    old: people[former(s)?.who ?? 0][0],
  };
  return (v: string) => v.replace(/@(\w+)/g, (_, k) => names[k]);
}
export function present(s: Life, key: string): Choice {
  begin(s);
  const { title, text, answers } = scenes[key];
  const fill = filler(s);
  return {
    title,
    text: fill(text),
    options: Object.fromEntries(
      answers.map(([label], i) => ["roof:ev:" + key + ":" + i, fill(label)]),
    ),
  };
}
function apply(s: Life, e: Effect) {
  const r = s.roof!,
    m = r.mate!;
  switch (e) {
    case "stand":
      r.good = clamp(r.good + 8);
      break;
    case "row":
      r.good = clamp(r.good - 8);
      r.heat = clamp(r.heat + 6);
      break;
    case "warn":
      r.heat = clamp(r.heat + 15);
      break;
    case "clear":
      r.heat = clamp(r.heat - 18);
      r.good = clamp(r.good + 3);
      break;
    case "gift":
      s.cash -= 50;
      r.good = clamp(r.good + 12);
      break;
    case "cash":
      s.cash += 50;
      break;
    case "health":
      s.fitness = clamp(s.fitness + 3);
      break;
    case "trust":
      s.people.friend.trust = clamp(s.people.friend.trust + 4);
      break;
    case "bond":
      m.bond = clamp(m.bond + 12);
      break;
    case "distance":
      m.bond = clamp(m.bond - 18);
      break;
    case "exit":
      leave(s);
      break;
    case "debt":
      m.debt += 300;
      s.cash -= 300;
      m.bond = clamp(m.bond + 6);
      break;
    case "rest":
      s.energy = Math.min(100, s.energy + 5);
      break;
  }
}
export function answer(s: Life, id: string) {
  const [, , key, reply] = id.split(":");
  if (
    !s.roof ||
    !Object.hasOwn(scenes, key) ||
    !fitsScene(s, key) ||
    !["0", "1"].includes(reply)
  )
    return false;
  const [, line, e] = scenes[key].answers[Number(reply)];
  // The housemate may be gone by the time the answer has happened.
  const after = filler(s)(line);
  s.roof.seen.push({ age: s.age, key, answer: Number(reply) });
  if (key.startsWith("old")) record(s, "return");
  apply(s, e);
  note(s, after, e === "row" || e === "warn" ? -1 : e === "rest" ? 3 : 1);
  return true;
}
export function roofBirthday(s: Life, pass?: Pass) {
  if (
    s.missing === undefined ||
    s.seed === 42 ||
    (!s.roof?.active && s.age < 21) ||
    !available(s) ||
    s.late?.due.length ||
    (!pass && quietYear(s, !!s.roof?.active))
  )
    return null;
  reconcileRoof(s);
  const r = s.roof,
    last = r?.seen.at(-1);
  if (
    last?.age === s.age ||
    yearRoll(s, "roof:pace") >=
      (r?.active ? (last?.age === s.age - 1 ? 0.35 : 0.76) : 0.22)
  )
    return null;
  const pool = Object.keys(scenes).filter(
    (k) =>
      fitsScene(s, k) &&
      roll(s.seed, "roof:life:" + k) < (k.startsWith("old") ? 0.9 : 0.81),
  );
  const special = pool.filter((k) => scenes[k].when !== "street");
  const choices = special.length ? special : pool;
  return choices.length
    ? present(s, choices[Math.floor(yearRoll(s, "roof:pick") * choices.length)])
    : null;
}
