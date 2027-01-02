import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, money } from "./relationships/shared";
import {
  answerTie,
  missWork,
  workCost,
  tieMenu,
  tieYear,
  validTie,
  type Tie,
  type Voice,
} from "./ties";

export type Trail = {
  // How the person closest to you took it.
  tie?: Tie;
  since: number;
  // The year of the latest walk or rest. Zero means none yet.
  acted: number;
  // Stretches behind you, including any you missed by taking the bus.
  done: number;
  missed: number;
  // Wear from 0 to 10.
  knees: number;
  // Injured walkers wait until this age.
  rest?: number;
  olwen?: {
    age: number;
    joined: boolean;
    later?: { age: number; choice: "slow" | "ahead" };
  };
  // What you wrote in the last lighthouse.
  signed?: { age: number; honest: boolean };
  caught?: number;
  mended: number;
};
const fromAge = 18,
  untilAge = 80,
  stretches = 12,
  length = 75,
  olwenFrom = 3,
  olwenYears = 6,
  lastWord = 2,
  kneeLimit = 8,
  askChance = 15,
  company = 8;
const walks = {
  walk: { energy: 25, cost: 400, wear: 1 },
  push: { energy: 45, cost: 600, wear: 2 },
  bus: { energy: 10, cost: 150, wear: 0 },
  rest: { energy: 0, cost: 300, wear: -4 },
  again: { energy: 25, cost: 400, wear: 1 },
  mend: { energy: 20, cost: 0, wear: 0 },
};

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validTrail(s: Life) {
  const t = s.trail;
  if (t === undefined) return true;
  if (!t || !whole(t.since, fromAge, Math.min(s.age, untilAge))) return false;
  const year = (n: unknown) => whole(n, t.since, s.age);
  const o = t.olwen;
  return (
    validTie(s, t.tie, t.since) &&
    (t.acted === 0 || year(t.acted)) &&
    whole(t.done, 0, stretches) &&
    whole(t.missed, 0, t.done) &&
    whole(t.knees, 0, 10) &&
    (t.rest === undefined || whole(t.rest, t.since, s.age + 2)) &&
    (o === undefined ||
      (!!o &&
        year(o.age) &&
        typeof o.joined === "boolean" &&
        (o.later === undefined ||
          (!!o.later &&
            o.joined &&
            whole(o.later.age, o.age + olwenYears, s.age) &&
            ["slow", "ahead"].includes(o.later.choice))))) &&
    (t.signed === undefined ||
      (!!t.signed &&
        year(t.signed.age) &&
        typeof t.signed.honest === "boolean" &&
        t.done === stretches)) &&
    (t.caught === undefined ||
      (!!t.signed && whole(t.caught, t.signed.age, s.age))) &&
    whole(t.mended, 0, s.age - t.since + 1)
  );
}
export const canTrail = (s: Life) => s.age >= fromAge && s.age <= untilAge;
const walking = (t: Trail) => !!t.olwen?.joined && !t.olwen.later;
const asks = (s: Life, t: Trail) =>
  walking(t) && !t.signed && s.age >= t.olwen!.age + olwenYears;
const chance = (t: Trail, push: boolean) =>
  (push ? 20 + t.knees * 5 : 10 + t.knees * 5) - (walking(t) ? company : 0);
const wasted = (t: Trail) => !!t.signed && !t.signed.honest && t.missed > 0;
const count = (n: number) => `${n} ${n === 1 ? "stretch" : "stretches"}`;
const knees = (n: number) =>
  n >= kneeLimit
    ? "Your knees make a noise on stairs that turns heads"
    : n >= 4
      ? "Your knees complain on the way down"
      : "Your knees are fine";

const busy = (t: Trail) => !t.signed && t.done >= 5;
const voice: Voice = {
  id: "trek",
  asks: (n) => `${n} asks where you were last birthday. You were on a cliff.`,
  invite: (n) => `Ask ${n} to walk with you`,
  came: (n) => `${n} walks with you now and carries the good biscuits.`,
  refused: (n) =>
    `${n} looked at the map, then at you, and offered to drive the car home.`,
};
export function trailPlan(s: Life): Choice {
  const t = s.trail;
  const options: Record<string, string> = {};
  const back = { "trek:back": "Hang up your boots" };
  const title = "The Long Edge";
  if (!t)
    return {
      title,
      text: `The Long Edge runs around ${stretches * length} kilometres of cliffs, from a car park to a lighthouse. At one stretch a year it takes most people over ten years, and most people stop at the second pub.`,
      options: { "trek:start": "Buy the map", ...back },
    };
  const add = (id: keyof typeof walks, label: string) => {
    const w = walks[id];
    if (s.energy >= w.energy && s.cash >= w.cost)
      options["trek:" + id] =
        label +
        (w.cost ? ` · ${money(w.cost)}` : "") +
        (w.energy ? ` · ${w.energy} energy` : "");
  };
  const hurt = t.rest !== undefined && s.age < t.rest;
  const open = t.acted !== s.age && !hurt && !t.signed && t.done < stretches;
  const text = [
    `${knees(t.knees)}${open ? ", and the weather has its own plans" : ""}.`,
    `Walked ${t.done}/${stretches}${open ? ` · ${chance(t, false)}% chance of turning back` : ""}.`,
  ];
  if (t.signed) {
    text.push(
      t.caught !== undefined
        ? "Your name in the lighthouse book has a neat line through it."
        : wasted(t)
          ? `The book in the lighthouse says you walked it all. You missed ${count(t.missed)}, and the bus driver knows.`
          : "Your name is in the book in the last lighthouse.",
    );
  } else if (t.missed)
    text.push(`You took the bus past ${count(t.missed)} of it.`);
  if (t.done >= olwenFrom && !t.olwen && !t.signed) {
    text.push(
      "At the fourth stile a woman of seventy overtakes you, eating a pear. She is called Olwen, she is walking the whole thing, and she could use someone to carry the pears.",
    );
    options["trek:olwen:yes"] = "Walk with Olwen from now on";
    options["trek:olwen:no"] = "Wave and walk alone";
  }
  const home = tieMenu(s, t.tie, busy(t), voice);
  text.push(...home.text);
  Object.assign(options, home.options);
  if (asks(s, t)) {
    text.push(
      "Olwen’s hip has gone. She can manage a mile on a good day and won’t say how few of those are left. She tells you to go on without her, twice, which is once too many.",
    );
    options["trek:later:slow"] = "Walk a mile at a time with her this year";
    options["trek:later:ahead"] = "Go on without her";
  }
  if (t.acted === s.age)
    text.push("The path is closed for lambing until next year.");
  else if (hurt) text.push(`Your leg needs rest until you’re ${t.rest}.`);
  else if (open) {
    add("walk", "Walk the next stretch");
    if (t.done + 1 < stretches && t.knees < kneeLimit)
      add(
        "push",
        `Walk two stretches at once · ${chance(t, true)}% chance of a rescue${workCost(s)}`,
      );
    add("bus", "Take the bus past the next stretch");
  } else if (t.signed) {
    if (t.missed) add("again", "Go back for a stretch you missed");
    add("mend", "Spend your week mending the path");
  }
  if (
    t.acted !== s.age &&
    t.knees >= 3 &&
    (hurt || t.done < stretches || t.missed)
  )
    add("rest", "See a physio and rest your knees");
  if (t.done === stretches && !t.signed) {
    text.push(
      "There is nowhere left to walk. In the lighthouse is a book with a pen on a string.",
    );
    options["trek:sign:true"] = t.missed
      ? `Sign it, and write down the ${count(t.missed)} you missed`
      : "Sign your name";
    if (t.missed) options["trek:sign:lie"] = "Sign it as if you walked it all";
  }
  if (t.signed && !t.signed.honest && !t.missed)
    options["trek:sign:true"] = "Sign the book again, properly this time";
  return { title, text: text.join(" "), options: { ...options, ...back } };
}
export function walkTrail(s: Life, id: string) {
  if (!canTrail(s) || !Object.hasOwn(trailPlan(s).options, id)) return false;
  if (id === "trek:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const [, action, key] = id.split(":");
  if (action === "start") {
    s.trail = {
      since: s.age,
      acted: 0,
      done: 0,
      missed: 0,
      knees: 0,
      mended: 0,
    };
    note(
      "You bought a map of the Long Edge. Unfolded, it covered the table, the dog next door and most of the afternoon.",
    );
    return true;
  }
  const t = s.trail!;
  if (action === "tie") {
    t.tie = answerTie(s, key, voice);
    return true;
  }
  if (action === "olwen") {
    t.olwen = { age: s.age, joined: key === "yes" };
    note(
      key === "yes"
        ? "You agreed to walk with Olwen. She has done this before, she said, but in the wrong direction."
        : "You waved to Olwen and walked alone. She was out of sight in ten minutes, uphill.",
    );
    return true;
  }
  if (action === "sign") {
    const honest = key === "true";
    const again = !!t.signed;
    t.signed = { age: again ? t.signed!.age : s.age, honest };
    if (again) delete t.caught;
    mood(honest ? 12 : 4);
    note(
      again
        ? "You signed the lighthouse book again. This time you looked at what you had written."
        : !honest
          ? "You signed the lighthouse book as if you had walked every step. The pen ran out halfway through your name."
          : t.missed
            ? `You signed the lighthouse book and listed the ${count(t.missed)} you missed. The keeper said almost nobody does that.`
            : `You signed the book in the last lighthouse. ${stretches * length} kilometres, and the view was fog.`,
    );
    return true;
  }
  if (action === "later") {
    const slow = key === "slow";
    t.olwen!.later = { age: s.age, choice: slow ? "slow" : "ahead" };
    if (slow) t.acted = s.age;
    mood(slow ? 6 : -5);
    note(
      slow
        ? "You and Olwen walked a mile at a time and got nowhere, slowly, all summer. She named every bird and got most of them wrong."
        : "You went on without Olwen. She stood at the gate until you were over the hill. You know because you looked back.",
    );
    return true;
  }
  const w = walks[action as keyof typeof walks];
  const risk = chance(t, action === "push");
  t.acted = s.age;
  s.energy -= w.energy;
  s.cash -= w.cost;
  if (action === "push") missWork(s);
  const wear = (by: number) =>
    (t.knees = Math.min(10, Math.max(0, t.knees + by)));
  if (action === "walk" && luck(s, 80) < risk) {
    mood(-3);
    note(
      [
        "Fog turned you back. You walked for a day and found your own tent.",
        "The path had fallen into the sea since the map was printed. You went home with a stone as evidence.",
        "Your knee gave out at the first hill. A family of five went past, including one in a pushchair.",
      ][luck(s, 81) % 3],
    );
  } else if (action === "push" && luck(s, 80) < risk) {
    wear(3);
    t.rest = s.age + 2;
    mood(-8);
    note(
      "You tried to walk two stretches at once and fell on the second. The helicopter crew were very kind and asked what you had been thinking.",
    );
  } else if (action === "walk" || action === "push") {
    wear(w.wear);
    t.done += action === "push" ? 2 : 1;
    mood(action === "push" ? 7 : 5);
    note(
      action === "push"
        ? "You walked two stretches in one go. You remember the first one."
        : [
            "You walked a stretch of the Long Edge in sideways rain, and a seal followed you the whole way like a lifeguard.",
            "You walked a stretch of the Long Edge and slept in a hut with eleven strangers and one snorer. It was you.",
            "You walked a stretch of the Long Edge. At the top, nobody spoke for a while, including the sheep.",
          ][luck(s, 81) % 3],
    );
  } else if (action === "bus") {
    t.done++;
    t.missed++;
    note(
      `You took the bus past a stretch of the Long Edge.${walking(t) ? " Olwen was waiting at the other end. She had walked it, and she didn’t ask." : " It has a good view of the path."}`,
    );
  } else if (action === "rest") {
    wear(w.wear);
    note(
      "You rested your knees for a year. The physio has a skeleton in the corner and pointed at it often.",
    );
  } else if (action === "again") {
    wear(w.wear);
    t.missed--;
    mood(6);
    note(
      t.missed
        ? "You went back and walked a stretch you had missed. The bus went past and hooted."
        : "You walked the last stretch you had missed. Nobody was there to see it, which felt right.",
    );
  } else {
    t.mended++;
    mood(5);
    note(
      [
        "You spent a week moving a stile two metres to the left, away from the edge.",
        "You mended the path and gave your sandwiches to a boy who had only brought a speaker.",
        "You painted arrows on the Long Edge. By evening somebody had followed one and thanked it.",
      ][luck(s, 81) % 3],
    );
  }
  return true;
}
export function trailYear(s: Life) {
  const t = s.trail;
  if (!t) return;
  tieYear(s, t.tie, busy(t));
  const note = (text: string) => s.log.push({ age: s.age, text });
  const later = t.olwen?.later;
  if (later && s.age === later.age + lastWord) {
    s.mood = clamp(s.mood + (later.choice === "slow" ? 3 : -6));
    note(
      later.choice === "slow"
        ? "Olwen died in March. Her daughter sent you the walking stick, with a pear drawn on the box."
        : "Olwen died in March. You heard from the woman who runs the second pub, who thought you already knew.",
    );
  }
  if (wasted(t) && t.caught === undefined && luck(s, 82) < askChance) {
    t.caught = s.age;
    s.mood = clamp(s.mood - 12);
    note(
      "The bus driver visited the last lighthouse on holiday and read the book. Your name now has a line through it, drawn with a ruler.",
    );
  }
}
export function trailStory(s: Life) {
  const t = s.trail;
  const walked = t && t.done - t.missed;
  if (!t || !walked) return null;
  return t.signed && t.missed === 0
    ? `You walked all ${stretches * length} kilometres of the Long Edge.`
    : `You walked ${walked * length} kilometres of the Long Edge` +
        (t.caught !== undefined
          ? " and claimed the rest until a bus driver read the book."
          : t.signed?.honest
            ? " and wrote down the parts you missed."
            : ".");
}
