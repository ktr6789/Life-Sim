// What working nights pays, next to an ordinary job. Plays seeded lives from 21 to 50.
// npx esbuild scripts/nights-balance.ts --bundle --platform=node --outfile=.nights.cjs
// node .nights.cjs 24
// Delete .nights.cjs afterwards.
import { act, netWorth, start, type Life } from "../src/life";
import { mixStories, roll } from "../src/storyMix";
import type { Kind } from "../src/nights/state";

const calm =
  /(:back|:later|:keep|:no|:leave|:refuse|:pass|:decline|:wait|:quiet|:drop|:close)$/;
function play(kind: Kind | "none", full: boolean, seed: number) {
  let s: Life = act(
    mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)),
    ["trade", "food", "tech"][seed % 3],
  );
  s.nsfw = true;
  let scenes = 0;
  const strain: number[] = [];
  const by: Record<number, number> = {};
  const press = (id: string) => {
    const next = act(s, id);
    const moved = next !== s;
    s = next;
    return moved;
  };
  const visit = (page: string, id: string) => {
    if (s.choice || !press("nights:home")) return false;
    const ok = press("nights:open:" + page) && press(id);
    s.choice = null;
    return ok;
  };
  while (s.age < 50) {
    const age = s.age;
    for (let i = 0; i < 60 && s.age === age; i++) {
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        const mine = ids[0].startsWith("nights:ev:");
        if (mine) scenes++;
        const id = mine
          ? ids[0]
          : (ids.find((k) => /^(studio|life:trim)$/.test(k)) ??
            ids.find((k) => calm.test(k)) ??
            ids[Math.floor(roll(seed, "o" + s.age + i) * ids.length)]);
        if (!press(id) && !ids.some(press)) throw Error("stuck");
        continue;
      }
      if (i < 20) {
        i = 20;
        if (kind !== "none") {
          if (s.age === 21 && !s.nights) {
            // Somebody who saved up, or was left the money, and then has to earn it back.
            if (kind === "house") s.cash += 40000;
            press("nights:home");
            press("nights:start:" + kind);
            press(`nights:why:${kind}:curious`);
            press(`nights:as:${kind}:curious:tuesday`);
            for (const r of ["clock", "no", "face"])
              visit("rules", "nights:do:rule:" + r);
          }
          if (s.nights) {
            const want = s.nights.strain > 72 ? 1 : full ? 3 : 2;
            if (s.nights.hours !== want)
              visit("hours", "nights:do:hours:" + want);
            const best = {
              floor: ["friday", "lesson"],
              company: ["meet", "papers"],
              page: ["daily"],
              line: ["three", "train"],
              house: ["hire", "open"],
            }[kind];
            if (s.nights.strain > 60) visit("work", "nights:do:push:rest");
            else
              for (const id of best)
                if (visit("work", "nights:do:push:" + id)) break;
          }
        }
        press("practice");
        if (!s.choice && s.age % 2) press("raise");
        if (!full || kind === "none") press("apply");
        continue;
      }
      press("age");
    }
    if (s.age === age) throw Error("stopped at " + age);
    if (s.nights) {
      by[s.age] = s.nights.wage;
      strain.push(s.nights.strain);
    }
    s.log = s.log.slice(-50);
  }
  return {
    left: netWorth(s),
    made: s.nights?.made ?? 0,
    scenes,
    by,
    n: s.nights,
    strain,
  };
}
const mid = (l: number[]) =>
  [...l].sort((a, b) => a - b)[Math.floor(l.length / 2)];
const m = (n: number) => Math.round(n / 1000) + "k";
const count = Number(process.argv[2] ?? 24);
console.log(
  "| Work | Net worth at 50, middle | top tenth | From nights | $/month at 25 | 35 | 45 | Scenes a year | Burnouts |\n|---|---|---|---|---|---|---|---|---|",
);
for (const [kind, full] of [
  ["none", false],
  ...(["floor", "company", "page", "line", "house"] as const).flatMap((k) => [
    [k, true],
    [k, false],
  ]),
] as [Kind | "none", boolean][]) {
  const runs = Array.from({ length: count }, (_, i) => play(kind, full, i + 1));
  const sorted = runs.map((r) => r.left).sort((a, b) => a - b);
  const at = (age: number) => mid(runs.map((r) => r.by[age] ?? 0));
  console.log(
    `| ${kind}${kind === "none" ? "" : full ? ", full time" : ", half the week with a job"} | ${m(mid(sorted))} | ${m(sorted[Math.floor(count * 0.9)])} | ${m(mid(runs.map((r) => r.made)))} | ${at(25)} | ${at(35)} | ${at(45)} | ${(runs.reduce((a, r) => a + r.scenes, 0) / count / 29).toFixed(2)} | ${(runs.reduce((a, r) => a + (r.n?.deeds.filter((d) => d.key === "burnout").length ?? 0), 0) / count).toFixed(1)} |`,
  );
}
