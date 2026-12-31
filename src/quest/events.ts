import type { Life, Choice } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { clamp } from "../relationships/shared";
import { available, cast, note, patience, finish, endings } from "./state";
import { projects } from "./projects";
import { scenes } from "./scenes";

function eligible(s: Life, key: string) {
  const scene = scenes[key],
    q = s.quest!,
    o = q.on;
  if (q.seen.some((d) => d.key === key || d.age === s.age)) return false;
  if (scene.when === "later")
    return q.past.some(
      (h) => h.kind === scene.kind && h.last && s.age >= h.age + 20,
    );
  if (
    !o ||
    o.from === s.age ||
    o.step === 5 ||
    (!o.help && scene.text.includes("@a"))
  )
    return false;
  if (scene.when !== "people") return scene.when === o.kind;
  switch (key) {
    case "deadline":
    case "rights":
      return o.strings === 50;
    case "proof":
      return o.doubt > 0;
    case "truce":
      return !o.stole;
    case "crank":
      return o.viral;
    case "family":
      return s.dating;
    default:
      return true;
  }
}
function fill(s: Life, key: string, line: string) {
  const people = cast(s, scenes[key].kind ?? s.quest!.on!.kind);
  return line.replace(/@([rap])/g, (_, k: keyof typeof people) => people[k]);
}
// `back` only asks about old projects that have come round again.
export function questBirthday(s: Life, back = false): Choice | null {
  const q = s.quest;
  if (
    !q ||
    s.seed === 42 ||
    s.missing === undefined ||
    !available(s) ||
    s.late?.due.length
  )
    return null;
  const pool = Object.keys(scenes).filter((k) => eligible(s, k));
  let key = pool.find((k) => scenes[k].when === "later");
  if (!key) {
    if (
      back ||
      !pool.length ||
      quietYear(s, !!q.on) ||
      yearRoll(s, "quest:pace") >= 0.73
    )
      return null;
    key = pool[Math.floor(yearRoll(s, "quest:pick") * pool.length)];
  }
  const scene = scenes[key];
  const old = q.past.find((h) => h.kind === scene.kind);
  const memory = old
    ? `You were ${old.age} when you ${endings[old.end]}. ` +
      (old.stole && ["won", "bluff", "sold"].includes(old.end)
        ? `${cast(s, old.kind).r} still wants the credit. `
        : "")
    : "";
  return {
    title: scene.kind ? "Twenty years on" : projects[q.on!.kind].title,
    text: memory + fill(s, key, scene.text),
    options: Object.fromEntries(
      scene.answers.map(([label, , effect], i) => [
        "quest:ev:" + key + ":" + i,
        fill(s, key!, label) +
          (["buy", "keep"].includes(effect)
            ? " · pay $250"
            : effect === "cash"
              ? " · earn $300"
              : effect === "bind"
                ? " · $1,500 for another 25%"
                : effect === "anger"
                  ? " · repay $2,000"
                  : effect === "retract"
                    ? " · lose all progress"
                    : effect === "lie"
                      ? " · +15 suspicion"
                      : ""),
      ]),
    ),
  };
}
export function answer(s: Life, id: string) {
  if (!Object.hasOwn(questBirthday(s)?.options ?? {}, id)) return false;
  const [, , key, index] = id.split(":"),
    scene = scenes[key],
    q = s.quest!,
    o = q.on!;
  const [, line, effect] = scene.answers[Number(index)];
  q.seen.push({
    age: s.age,
    key,
    answer: Number(index),
    kind: scene.kind ?? o.kind,
  });
  note(s, fill(s, key, line), effect === "rest" ? 5 : 1);
  switch (effect) {
    case "rest":
      s.energy = clamp(s.energy + 8);
      break;
    case "cash":
      s.cash += 300;
      break;
    case "buy":
      s.cash -= 250;
      if (!scene.kind) o.bonus = Math.min(25, o.bonus + 8);
      break;
    case "learn":
      o.bonus = Math.min(25, o.bonus + 6);
      break;
    case "delay":
      o.race = Math.min(99, o.race + 9);
      break;
    case "bond":
      o.help = clamp(o.help + 20);
      break;
    case "share":
      o.race = Math.min(99, o.race + 6);
      o.bonus = Math.min(25, o.bonus + 12);
      break;
    case "noise":
      o.viral = true;
      o.bonus = Math.min(25, o.bonus + 4);
      o.help = Math.max(0, o.help - 10);
      break;
    case "lie":
      o.doubt = clamp(o.doubt + 15);
      break;
    case "anger":
      s.cash -= 2000;
      o.strings = 25;
      note(
        s,
        cast(s, o.kind).p +
          " called in half the advance. You paid back $2,000.",
        -4,
      );
      break;
    case "bind":
      s.cash += 1500;
      o.strings = 75;
      break;
    case "keep":
      s.cash -= 250;
      o.help = 100;
      break;
    case "leave":
      o.help = 0;
      o.race = Math.min(99, o.race + 12);
      break;
    case "retract":
      o.doubt = 0;
      o.step = 0;
      break;
    case "home":
      patience(s, 12);
      o.race = Math.min(99, o.race + 5);
      break;
    case "push":
      patience(s, -12);
      o.bonus = Math.min(25, o.bonus + 8);
      break;
  }
  if (!scene.kind && s.cash <= -10000)
    finish(
      s,
      "broke",
      "The bills closed the project. You still owe the money.",
      -10,
    );
  return true;
}
