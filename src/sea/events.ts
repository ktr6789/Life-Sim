import type { Choice, Life } from "../life";
import { quietYear, yearRoll } from "../storyMix";
import { arrest } from "../crime/law";
import { begin, remember, inside } from "../crime/state";
import { clamp } from "../relationships/shared";
import { elsewhere } from "../land/state";
import { effects, scenes } from "./scenes";
import { crew, ends, finish, note, ship, type Sea } from "./state";

export function customs(s: Life) {
  remember(begin(s), "fraud", s.age);
  if (yearRoll(s, "sea:customs") < 0.35) {
    s.sea!.charged = true;
    note(
      s,
      "Customs had a copy in your handwriting. Even the little boat you drew in the margin.",
    );
    arrest(s, "fraud", 85);
  }
}
export function reconcileSea(s: Life) {
  const q = s.sea!;
  if (!q.charged || s.crime?.case) return;
  q.charged = false;
  if (inside(s))
    finish(
      s,
      "prison",
      "Wenna sent your kit to the prison. They kept the compass at the gate.",
      -6,
    );
}
export function damage(s: Life, wear: number) {
  const q = s.sea!;
  q.hull = clamp(q.hull - wear);
  if (q.hull) return;
  if (yearRoll(s, "sea:rescue") < 0.25)
    finish(
      s,
      "ghost",
      "The stern went under first. You spent months on a weather station with a broken radio. Back home you had to stand in a queue to explain that you were alive. They’d already named a seat after you.",
      -15,
    );
  else
    finish(
      s,
      "wreck",
      ship(q) +
        " broke up on the bar. You came ashore in a dinghy with the ship’s clock still going. You couldn’t bear the ticking.",
      -12,
    );
}
function eligible(s: Life, q: Sea, key: string) {
  const scene = scenes[key];
  if (q.seen.some((d) => d.key === key || d.age === s.age)) return false;
  if (q.end)
    return (
      scene.group === "later" &&
      key === q.end &&
      s.age >= q.until + 20 &&
      !!q.trips
    );
  if (q.sailed !== s.age - 1 || scene.group === "later") return false;
  if (
    scene.group !== "port" &&
    scene.group !== "crew" &&
    scene.group !== q.kind
  )
    return false;
  if ((key === "mutiny" || key === "offer") && (q.rank >= 3 || q.stay))
    return false;
  if (key === "voteout" && q.rank !== 3) return false;
  if (!q.shore && scene.answers.some((a) => a[2] === "home")) return false;
  return (
    s.age >= 18 ||
    !scene.answers.some((a) => a[2] === "fraud" || a[2] === "rise")
  );
}
export function seaBirthday(s: Life): Choice | null {
  const q = s.sea;
  if (
    !q ||
    s.seed === 42 ||
    s.missing === undefined ||
    s.age >= s.end ||
    elsewhere(s) ||
    s.late?.due.length
  )
    return null;
  const pool = Object.keys(scenes).filter((k) => eligible(s, q, k));
  if (!pool.length) return null;
  // The long-promised return gets first refusal, even in a quiet year.
  const key = q.end;
  if (!key) {
    if (quietYear(s, true) || yearRoll(s, "sea:pace") >= 0.8) return null;
    const local = pool.filter((k) => scenes[k].group === q.kind);
    const draw = local.length && yearRoll(s, "sea:berth") < 0.45 ? local : pool;
    const picked = draw[Math.floor(yearRoll(s, "sea:pick") * draw.length)];
    return question(q, picked);
  }
  return question(q, key);
}
function question(q: Sea, key: string) {
  const scene = scenes[key];
  return {
    title: q.end ? "Twenty years on" : ship(q),
    text:
      (q.end ? "At " + q.until + " you " + ends[q.end] + ". " : "") +
      scene.text.replace("@", ship(q)),
    options: Object.fromEntries(
      scene.answers.map(([label, , effect], i) => [
        "sea:ev:" + key + ":" + i,
        label + effects[effect],
      ]),
    ),
  };
}
export function answer(s: Life, id: string) {
  const q = s.sea;
  const [, , key, n] = id.split(":");
  if (
    !q ||
    !Object.hasOwn(scenes, key) ||
    !["0", "1"].includes(n) ||
    !eligible(s, q, key) ||
    id !== "sea:ev:" + key + ":" + n
  )
    return false;
  const [, line, effect] = scenes[key].answers[Number(n)];
  q.seen.push({ key, age: s.age, answer: Number(n) });
  note(s, line, effect === "joy" ? 8 : 1);
  switch (effect) {
    case "cash":
      s.cash += 900;
      break;
    case "spend":
      s.cash -= 600;
      break;
    case "safe":
      q.hull = clamp(q.hull + 12);
      break;
    case "home":
      q.shore = clamp(q.shore + 20);
      break;
    case "crew":
      crew(s, 15);
      break;
    case "cold":
      crew(s, -20);
      break;
    case "strike":
      s.cash -= 1200;
      crew(s, 25);
      break;
    case "wear":
      s.cash += 3000;
      damage(s, 20);
      break;
    case "fraud":
      s.cash += 8000;
      customs(s);
      break;
    case "rise":
      q.rank++;
      break;
    case "down":
      q.rank--;
      q.crew = Math.min(35, q.crew);
      break;
  }
  return true;
}
