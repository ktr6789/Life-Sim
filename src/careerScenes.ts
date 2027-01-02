import type { Choice, Life } from "./life";
import { here, partner } from "./common";
import { clamp, money } from "./relationships/shared";
import { quietYear, roll, yearRoll } from "./storyMix";

// Runs the birthday scenes of a life in football, music or writing.
// Each one brings its own scenes, and says what they change.

export type SceneFx = {
  cash?: number;
  energy?: number;
  mood?: number;
  fit?: number;
  // How close you are to your partner, if you have one, and your friend’s trust.
  love?: number;
  friend?: number;
  do?: () => void;
};
export type SceneAnswer<Fx extends SceneFx> = Fx & {
  label: string;
  line: string;
  // The chance it works, and what happens when it doesn’t.
  odds?: number;
  // You can agree to pay it even if that leaves you in debt.
  owe?: true;
  lose?: Fx & { line: string };
};
export type CareerScene<Q, Fx extends SceneFx> = {
  // The share of lives that could ever see it. Follow-ups always arrive.
  odds?: number;
  // Can’t wait for a free year.
  soon?: true;
  // Still happens after you’ve left for good.
  late?: true;
  after?: { key: string; years: number; answers?: number[]; won?: boolean };
  when?: (s: Life, q: Q) => boolean;
  scene: (
    s: Life,
    q: Q,
  ) => { title: string; text: string; answers: SceneAnswer<Fx>[] };
};
type Career = {
  left?: number;
  deeds: { key: string; age: number; answer: number; won?: boolean }[];
};

// Every price, gain and risk goes on the button.
function label(a: SceneAnswer<SceneFx>) {
  return [
    a.label,
    a.cash && (a.cash < 0 ? money(-a.cash) : "earn " + money(a.cash)),
    a.energy && a.energy + " energy",
    a.odds !== undefined && a.odds + "% chance",
    a.lose?.cash && a.lose.cash < 0 && "or pay " + money(-a.lose.cash),
  ]
    .filter(Boolean)
    .join(" · ");
}
export function careerScenes<
  Q extends Career,
  Fx extends SceneFx,
  S extends CareerScene<Q, Fx>,
>(career: {
  // Also starts every option ID and seeds every roll, so it can’t change.
  id: string;
  of: (s: Life) => Q | undefined;
  // A function, because the scenes may not have loaded yet.
  scenes: () => Record<string, S>;
  // The chance that a year with nothing owed has a scene in it.
  pace: number;
  fits?: (q: Q, scene: S) => boolean;
  // What an answer changes besides your money, energy, mood and people.
  change: (q: Q, fx: Fx) => void;
  settle?: (s: Life, key: string, answer: number, won?: boolean) => void;
}) {
  const { id, of, scenes, pace, fits, change, settle } = career;
  const prefix = id + ":ev:";
  const chance = (s: Life, tag: string) => yearRoll(s, `${id}:${tag}`);
  function ready(s: Life, key: string) {
    const q = of(s);
    const scene = scenes()[key];
    const did = (k: string) => q?.deeds.find((d) => d.key === k);
    if (!q || !here(s) || did(key) || q.deeds.at(-1)?.age === s.age)
      return false;
    if (fits && !fits(q, scene)) return false;
    const { after } = scene;
    if (after) {
      const cause = did(after.key);
      if (
        !cause ||
        s.age < cause.age + after.years ||
        (after.answers && !after.answers.includes(cause.answer)) ||
        (after.won !== undefined && cause.won !== after.won)
      )
        return false;
    } else if (q.left !== undefined && !scene.late) return false;
    return scene.when?.(s, q) ?? true;
  }
  function present(s: Life, key: string): Choice | null {
    if (!ready(s, key)) return null;
    const { title, text, answers } = scenes()[key].scene(s, of(s)!);
    const options: Record<string, string> = {};
    answers.forEach((a, i) => {
      if ((a.energy ?? 0) > s.energy) return;
      if (!a.owe && (a.cash ?? 0) < 0 && -a.cash! > s.cash) return;
      options[`${prefix}${key}:${i}`] = label(a);
    });
    return { title, text, options };
  }
  function birthday(s: Life): Choice | null {
    if (
      !of(s) ||
      s.missing === undefined ||
      s.seed === 42 ||
      s.age >= s.end - 1 ||
      s.late?.due.length
    )
      return null;
    const all = scenes();
    const open = Object.keys(all).filter((key) => ready(s, key));
    const owed = open.find((key) => all[key].after || all[key].soon);
    if (owed) return present(s, owed);
    if (quietYear(s, true) || chance(s, "pace") >= pace) return null;
    const pool = open.filter(
      (key) => roll(s.seed, `${id}:${key}`) < (all[key].odds ?? 1),
    );
    return pool.length
      ? present(s, pool[Math.floor(chance(s, "pick") * pool.length)])
      : null;
  }
  function apply(s: Life, q: Q, fx: Fx) {
    s.cash += fx.cash ?? 0;
    s.energy = clamp(s.energy - (fx.energy ?? 0));
    s.mood = clamp(s.mood + (fx.mood ?? 0));
    s.fitness = clamp(s.fitness + (fx.fit ?? 0));
    change(q, fx);
    const p = partner(s);
    if (p && fx.love) p.closeness = clamp(p.closeness + fx.love);
    const { friend } = s.people;
    if (fx.friend) friend.trust = clamp(friend.trust + fx.friend);
    fx.do?.();
  }
  function answerScene(s: Life, option: string) {
    const [key, n] = option.slice(prefix.length).split(":");
    if (!Object.hasOwn(scenes(), key)) return false;
    if (!Object.hasOwn(present(s, key)?.options ?? {}, option)) return false;
    const q = of(s)!;
    const a = scenes()[key].scene(s, q).answers[Number(n)];
    const won =
      a.odds === undefined ? undefined : chance(s, key) * 100 < a.odds;
    const { line } = won === false ? a.lose! : a;
    q.deeds.push({
      key,
      age: s.age,
      answer: Number(n),
      ...(won === undefined ? {} : { won }),
    });
    s.log.push({ age: s.age, text: line });
    // The price is paid either way. Winnings aren’t.
    if (won === false)
      apply(s, q, {
        ...a.lose!,
        energy: a.energy,
        cash: Math.min(0, a.cash ?? 0) + (a.lose!.cash ?? 0),
      });
    else apply(s, q, a);
    settle?.(s, key, Number(n), won);
    return true;
  }
  return { prefix, ready, present, birthday, answerScene };
}
