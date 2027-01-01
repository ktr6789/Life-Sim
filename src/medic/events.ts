import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import { quietYear } from "../storyMix";
import { scenes } from "./scenes";
import { chance, here, home, leave, note, queue, type Medic } from "./state";

const acquittal = (m: Medic) =>
  m.route === "fake" ? 0 : clamp(72 + Math.floor(m.board / 3) - m.risk);
const hearing = (s: Life) => s.medic!.due.find((d) => d.age <= s.age)?.key;
export function round(s: Life) {
  const m = s.medic!;
  if (m.told === s.age) return;
  const due = hearing(s);
  if (due) return due;
  const possible = Object.keys(scenes).filter((key) => {
    if (m.seen.some((d) => d.key === key)) return false;
    const [when] = scenes[key];
    if (typeof when === "function") return when(s, m);
    if (when === "old") return m.years > 0 && s.age >= 65;
    if (m.end) return false;
    if (when === "school") return !!m.route && m.blocks < 6;
    if (when === "work")
      return !!m.post && m.post !== "back" && m.post !== "chief";
    return when === m.post;
  });
  return possible[Math.floor((chance(s, "round") * possible.length) / 100)];
}
export function scene(s: Life, key: string): Choice {
  const [, title, text, a, b] = scenes[key];
  const options: Record<string, string> = {};
  for (const [i, [label, , fx]] of [a, b].entries()) {
    const { cash = 0 } = fx;
    if (cash < 0 && s.cash < -cash) continue;
    const cost = Object.entries({
      trust: "ward trust",
      board: "board",
      risk: "complaints",
      fatigue: "exhaustion",
      mood: "mood",
      home: "trust at home",
    } as const)
      .flatMap(([k, name]) => {
        const n =
          fx[k as "trust" | "board" | "risk" | "fatigue" | "mood" | "home"];
        return n &&
          (k !== "home" || s.dating) &&
          (k === "risk" || k === "fatigue" ? n > 0 : n < 0)
          ? [" · " + name + " " + (n > 0 ? "+" : "") + n]
          : [];
      })
      .join("");
    const fee = cash
      ? " · " + (cash > 0 ? "earn " : "") + money(Math.abs(cash))
      : "";
    const odds =
      key === "inquiry" && i ? " · " + acquittal(s.medic!) + "% cleared" : "";
    options[`medic:event:${key}:${i}`] = label + cost + fee + odds;
  }
  if (s.medic!.barred && ["fraud", "original", "inquiry"].includes(key)) {
    return {
      title: "The evidence box",
      text: "Your file is still open despite the ban. A clerk wants the original papers for an exhibition on medical fraud.",
      options: {
        [`medic:event:${key}:0`]: "Lend them",
        [`medic:event:${key}:1`]: "Refuse",
      },
    };
  }
  return { title, text, options };
}
export function answer(s: Life, key: string, i: number) {
  const m = s.medic!;
  const [, , , a, b] = scenes[key];
  const [, line, fx] = i ? b : a;
  m.seen.push({ key, age: s.age, answer: i });
  m.told = s.age;
  m.due = m.due.filter((d) => d.key !== key);
  if (m.barred && ["fraud", "original", "inquiry"].includes(key)) {
    note(
      s,
      i
        ? "The museum settled for a photocopy."
        : "Your paperwork went on display behind glass.",
      i ? 0 : -4,
    );
    return;
  }
  s.cash += fx.cash ?? 0;
  note(s, line, fx.mood);
  for (const k of ["board", "risk", "fatigue", "trust"] as const)
    m[k] = clamp(m[k] + (fx[k] ?? 0));
  if (fx.home) home(s, fx.home);
  if (fx.split && s.dating)
    endRelationship(s, `You and ${s.people.peer.name} separated.`);
  if (fx.leave && !m.end) leave(s);
  if (fx.next) queue(s, ...fx.next);
  if (
    !m.barred &&
    (fx.bar || (key === "inquiry" && chance(s, "hearing") >= acquittal(m)))
  ) {
    m.barred = true;
    leave(s);
    note(
      s,
      m.route === "fake"
        ? "Your name went on a public list of impostors."
        : "You were struck off. Your name came off the register before lunch.",
      -12,
    );
  } else if (key === "inquiry") {
    m.risk = 0;
    note(s, "The panel cleared you by one vote.");
  }
  audit(s);
}
export function audit(s: Life) {
  const m = s.medic!;
  if (!m.barred && m.risk >= 50) {
    if (!m.seen.some((d) => d.key === "inquiry")) queue(s, "inquiry", 1);
    else {
      m.barred = true;
      leave(s);
      note(s, "A second finding ended your registration.", -12);
    }
  }
}
export function medicBirthday(s: Life): Choice | null {
  const m = s.medic;
  if (
    !m ||
    !here(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length
  )
    return null;
  const mine = !!m.post || (!!m.route && !m.end && m.blocks < 6);
  if (
    !hearing(s) &&
    (quietYear(s, mine) || chance(s, "visit") >= (mine ? 11 : 1.5))
  )
    return null;
  const key = round(s);
  return key ? scene(s, key) : null;
}
