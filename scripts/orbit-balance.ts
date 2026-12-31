// How often somebody who wants it gets picked, and gets to go. Plays seeded lives from 18 to 90.
// npx esbuild scripts/orbit-balance.ts --bundle --platform=node --outfile=.orbit.cjs
// node .orbit.cjs 60            lives of each kind
// node .orbit.cjs 60 try,desk   only some kinds
// node .orbit.cjs read 7 try    one life’s journal, with every question from this path
// Delete .orbit.cjs afterwards.
import { act, actions, netWorth, start, type Life } from "../src/life";
import { scenes } from "../src/orbit/scenes";
import { flights } from "../src/orbit/state";
import { mixStories, roll } from "../src/storyMix";

const calm =
  /(:back|:later|:keep|:no|:leave|:refuse|:pass|:decline|:wait|:quiet|:drop|:close)$/;
const never =
  /^(drift|corp|svc:|hearth:begin|abroad|city|faith|crime|mask|land)/;
export const plans = {
  // Gets ready, applies every time, winters while waiting, and plays the Office well.
  try: ["apply", "seat", "go", "ready", "ice", "court", "train", "rest"],
  // Applies when the doors open, and otherwise gets on with things.
  casual: ["apply", "seat", "go"],
  private: ["upward", "hop", "shift"],
  desk: ["control", "apply", "seat", "go", "shift", "court", "train", "rest"],
  ice: ["ice", "ready"],
  none: [],
};
export type Plan = keyof typeof plans;
const seen = new Map<string, number>();
export function live(plan: Plan, seed: number, read = false) {
  let s: Life = act(
    mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)),
    ["trade", "food", "tech"][seed % 3],
  );
  const story: string[] = [];
  let logged = 0;
  const press = (id: string) => {
    const c = s.choice;
    const next = act(s, id);
    if (next === s) return false;
    if (read) {
      if (c && id.startsWith("orbit:ev:"))
        story.push(
          `${s.age}  ? ${c.title}: ${c.text}\n${Object.entries(c.options)
            .map(([k, v]) => `      ${k === id ? ">" : "-"} ${v}`)
            .join("\n")}`,
        );
      const old = new Set(s.log.map((x) => x.age + x.text));
      for (const x of next.log)
        if (!old.has(x.age + x.text)) story.push(`${x.age}  ${x.text}`);
    }
    s = next;
    return true;
  };
  const answer = (i: number) => {
    const ids = Object.keys(s.choice!.options);
    const mine = ids[0].startsWith("orbit:ev:");
    const open = ids.filter((k) => !never.test(k));
    const from = open.length ? open : ids;
    if (mine) {
      const key = ids[0].slice(9, ids[0].lastIndexOf(":"));
      seen.set(key, (seen.get(key) ?? 0) + 1);
      // Nobody who’s spent years on it says no at the door.
      if (["eve", "launch", "pick:yes"].includes(key))
        return void press(ids[0]);
      return void press(
        from[Math.floor(roll(seed, key + s.age) * from.length)],
      );
    }
    const id =
      ids.find((k) => /^(studio|together|life:trim|transfer)$/.test(k)) ??
      ids.find((k) => calm.test(k)) ??
      from[Math.floor(roll(seed, "o" + s.age + i) * from.length)];
    if (!press(id) && !ids.some(press)) throw Error("stuck " + s.choice!.title);
  };
  let asked = 0;
  while (s.age < s.end) {
    const age = s.age;
    // One life in three has a child at home.
    if (
      age === 30 &&
      seed % 3 === 1 &&
      s.memories.every((m) => !m.startsWith("child:"))
    )
      s.memories.push("child:arrival:29", "child:name:Kit");
    for (let i = 0; i < 70 && s.age === age && s.age < s.end; i++) {
      if (s.choice) {
        answer(i);
        continue;
      }
      if (i < 40) {
        const o = s.orbit;
        if (o?.aboard) {
          for (const k of ["mend", "study", "ring", "look"])
            if (press("orbit:home") && !press("orbit:do:" + k)) s.choice = null;
        } else {
          for (const k of plans[plan]) {
            if (k === "ice" && (o?.trips.length ?? 0) > 1 && plan !== "ice")
              continue;
            if (k === "ice" && s.dating && plan !== "ice") continue;
            if (k === "ready" && (o?.ready ?? 0) > 85) continue;
            if (k === "train" && (o?.ready ?? 0) > 70) continue;
            if (k === "court" && (o?.body ?? 99) < 50) continue;
            if (!actions(s)["orbit:home"] || !press("orbit:home")) break;
            if (!press("orbit:do:" + k)) s.choice = null;
            if (s.choice || s.orbit?.aboard) break;
          }
        }
        if (s.choice) continue;
        for (const k of ["apply", "raise", "practice", "run"])
          if (actions(s)[k] && !s.choice) press(k);
        if (s.age > 20 && !s.dating && actions(s).date) press("date");
        if (s.choice) continue;
        i = 40;
      }
      press("age");
      if (s.choice && Object.keys(s.choice.options)[0].startsWith("orbit:"))
        asked++;
    }
    if (s.age === age && s.age < s.end)
      throw Error(`stuck at ${s.age}, seed ${seed}`);
  }
  return { s, asked, story, logged };
}
const [mode = "40", at, how] = process.argv.slice(2);
if (mode === "read") {
  const { s, story } = live((how ?? "try") as Plan, Number(at ?? 1), true);
  console.log(story.join("\n"));
  console.log(JSON.stringify(s.orbit, null, 0));
} else if (/^\d+$/.test(mode)) {
  const n = Number(mode);
  for (const plan of (at ? at.split(",") : Object.keys(plans)) as Plan[]) {
    const lives = Array.from({ length: n }, (_, i) => live(plan, i + 1));
    const share = (f: (s: Life) => unknown) =>
      Math.round((100 * lives.filter((l) => f(l.s)).length) / n) + "%";
    const ends: Record<string, number> = {};
    for (const { s } of lives) {
      const k = s.orbit?.end?.how ?? "open";
      ends[k] = (ends[k] ?? 0) + 1;
    }
    const worth = lives.map((l) => netWorth(l.s)).sort((a, b) => a - b);
    console.log(
      plan.padEnd(8),
      "picked",
      share((s) => s.orbit?.deeds.some((d) => d.key === "in")),
      "flew",
      share((s) => s.orbit && flights(s.orbit, "orbit").length),
      "twice",
      share((s) => s.orbit && flights(s.orbit, "orbit").length > 1),
      "hop",
      share((s) => s.orbit && flights(s.orbit, "hop").length),
      "ice",
      share((s) => s.orbit && flights(s.orbit, "ice").length),
      "died up there",
      share((s) => s.orbit?.end?.how === "lost"),
      "tries",
      (lives.reduce((t, l) => t + (l.s.orbit?.tries ?? 0), 0) / n).toFixed(1),
      "worth",
      worth[Math.floor(n / 2)],
      JSON.stringify(ends),
    );
  }
  console.log(`${seen.size} of ${Object.keys(scenes).length} scenes`);
  console.log(
    "never seen:",
    Object.keys(scenes)
      .filter((k) => !seen.has(k))
      .join(" "),
  );
}
