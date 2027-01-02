import type { Choice, Life } from "../life";
import { quietYear, roll } from "../storyMix";
import { note as say, chance, here } from "./state";
import { apply, consequence, fits, offered, scenes, view, won } from "./scenes";
import { choose, fashionPlan, scenePage } from "./plan";
export { fashionPlan } from "./plan";
export { canFashion, fashionYear, type Fashion } from "./state";

// Which page a button belongs to, so an old or invented one is never obeyed.
const homes: Record<string, string[]> = {
  close: ["home"],
  again: ["home"],
  job: ["model"],
  larch: ["agency"],
  glass: ["agency"],
  drop: ["agency"],
  payoff: ["agency"],
  bolt: ["agency"],
  rule: ["rules"],
  work: ["sew"],
  own: ["sew"],
  place: ["place"],
  open: ["found"],
  cut: ["label"],
  factory: ["factory"],
  books: ["partner"],
  buyout: ["partner"],
  sell: ["sell"],
};
export function fashionAction(s: Life, id: string): boolean {
  if (!here(s)) return false;
  const [, key, arg, n] = id.split(":");
  if (key === "scene") return answer(s, id, arg, n);
  if (key === "go") {
    if (!fashionPlan(s, arg)) return false;
  } else {
    const [page] =
      key === "make"
        ? ["run-" + arg]
        : Object.hasOwn(homes, key)
          ? homes[key]
          : ["ways"];
    const plan = fashionPlan(s, page);
    if (!plan || !Object.hasOwn(plan.options, id)) return false;
  }
  return choose(s, id);
}
function answer(s: Life, id: string, key: string, n: string) {
  const f = s.fashion;
  const i = Number(n);
  if (
    !f ||
    !Object.hasOwn(scenes, key) ||
    id !== `fashion:scene:${key}:${i}` ||
    !fits(s, key)
  )
    return false;
  const r = view(s, key).answers[i];
  if (!r || !offered(s, r)) return false;
  const lucky = won(s, key, i, r.odds);
  const got = lucky ? r : r.lose!;
  f.deeds.push({ key, age: s.age, answer: i });
  s.energy -= r.energy ?? 0;
  s.cash += got.cash ?? 0;
  apply(s, got.fx);
  say(s, got.line);
  if (lucky) r.do?.();
  consequence(s, key, i, lucky);
  return true;
}

export function fashionBirthday(s: Life): Choice | null {
  const f = s.fashion;
  if (
    !f ||
    !here(s) ||
    s.missing === undefined ||
    s.seed === 42 ||
    s.late?.due.length ||
    f.from === s.age ||
    f.deeds.some((d) => d.age === s.age)
  )
    return null;
  const ready = Object.keys(scenes).filter(
    (k) =>
      !scenes[k].now &&
      roll(s.seed, "fashion:" + k) < scenes[k].odds &&
      fits(s, k),
  );
  // Whatever you did comes back when it’s due. Everything else waits its turn.
  const owed = ready.filter((k) => scenes[k].after);
  if (owed.length && chance(s, "owed") < 60) return scenePage(s, owed[0]);
  if (quietYear(s, true) || chance(s, "visit") >= (f.end ? 8 : 30)) return null;
  const pool = ready.filter((k) => !scenes[k].after);
  return pool.length
    ? scenePage(s, pool[Math.floor((chance(s, "pick") * pool.length) / 100)])
    : null;
}
