import type { Life } from "../life";
import { stake, value } from "../empire/state";
import { serving } from "../service/state";
import { governing } from "../rule/state";

// One number a year for each big thing you run, so its screen can draw how it’s gone.
export type Charts = Record<string, { from: number; points: number[] }>;
type Source = { key: string; now: number };
export function sources(s: Life): Source[] {
  const out: Source[] = [];
  const firm = s.empire?.firm;
  if (firm && !firm.heir)
    out.push({
      key: "company",
      now: Math.floor((value(firm) * stake(firm)) / 100),
    });
  if (serving(s)) out.push({ key: "service", now: s.service!.standing });
  if (s.spy && !s.spy.end) out.push({ key: "spy", now: s.spy.briefs });
  if (s.business)
    out.push({ key: "tideway", now: s.business.cash + s.business.due });
  if (s.tv?.post) out.push({ key: "tv", now: s.tv.name });
  if (governing(s)) out.push({ key: "rule", now: s.politics!.voice });
  return out;
}
export function chartYear(s: Life) {
  const now = sources(s);
  if (!now.length) {
    delete s.charts;
    return;
  }
  const old = s.charts ?? {};
  s.charts = Object.fromEntries(
    now.map(({ key, now: n }) => {
      const c = old[key];
      return [
        key,
        // A gap means you stopped and started again.
        c && c.from + c.points.length === s.age
          ? { from: c.from, points: [...c.points, n] }
          : { from: s.age, points: [n] },
      ];
    }),
  );
}
export function validCharts(s: Life) {
  const all = s.charts;
  if (all === undefined) return true;
  return (
    !!all &&
    typeof all === "object" &&
    !Array.isArray(all) &&
    Object.entries(all).every(
      ([key, c]) =>
        /^[a-z]{1,20}$/.test(key) &&
        !!c &&
        Number.isInteger(c.from) &&
        c.from >= 0 &&
        Array.isArray(c.points) &&
        c.points.length > 0 &&
        c.from + c.points.length - 1 <= s.age &&
        c.points.every((n) => Number.isSafeInteger(n)),
    )
  );
}
