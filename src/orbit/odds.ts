import type { Life } from "../life";
import { studied } from "./roots";
import {
  did,
  expecting,
  flights,
  flown,
  percent,
  roots,
  type Aboard,
  type Root,
  type Way,
} from "./state";

// What the Office will make of you before it’s met you.
export function rootOf(s: Life): Root {
  return studied(s)[0];
}
const winters = (s: Life) => (s.orbit ? flights(s.orbit, "ice").length : 0);
const wintered = (s: Life) =>
  s.orbit?.trips.some((t) => t.kind === "ice") ?? false;
export function paperOdds(s: Life) {
  const o = s.orbit!;
  const all = studied(s);
  return percent(
    roots[all[0]][0] -
      8 +
      4 * (all.length - 1) +
      s.skill * 0.12 +
      o.ready * 0.18 +
      Math.min(3, Math.max(0, o.tries - 1)) * 3 +
      (wintered(s) ? 10 : 0) +
      (o.post === "control" ? 8 : o.post === "upward" ? 4 : 0) -
      (s.age > 40 ? 10 : s.age < 23 ? 12 : 0) -
      (did(o, "refused") ? 15 : 0),
  );
}
export const weekOdds = (s: Life) =>
  percent(
    7 +
      s.fitness * 0.22 +
      s.orbit!.ready * 0.3 +
      (wintered(s) ? 6 : 0) -
      (s.age > 38 ? 6 : 0),
  );
export function panelOdds(s: Life, way: Way) {
  const o = s.orbit!;
  const lean = {
    book: o.ready / 12,
    glory: o.fame / 6,
    science: studied(s).includes("science") ? 7 : 0,
    crew: o.crew / 12 + (did(o, "honest") ? 3 : 0),
  }[way];
  return percent(
    15 + lean + o.favour / 14 + o.ready / 14 + (wintered(s) ? 5 : 0),
  );
}
// Somebody else always wants it too.
export function seatOdds(s: Life) {
  const o = s.orbit!;
  return percent(
    4 +
      o.favour * 0.16 +
      o.ready * 0.1 +
      o.crew * 0.07 +
      o.fame * 0.05 +
      Math.min(4, s.age - o.since) * 2.5 -
      (flown(o) ? 16 + 7 * flights(o, "orbit").length : 0) -
      (o.body < 45 ? 14 : 0) -
      (s.age > 50 ? 8 : 0),
  );
}
export const iceOdds = (s: Life) => {
  const o = s.orbit;
  return percent(
    38 +
      s.fitness * 0.2 +
      (o?.ready ?? 10) * 0.15 +
      (studied(s)[0] === "nerve" ? 0 : 10) +
      (o?.post === "corps" ? 20 : 0) +
      (winters(s) ? 15 : 0) -
      (s.age > 50 ? 15 : 0),
  );
};
export const hopOdds = (s: Life) =>
  percent(
    1 +
      Math.min(5, s.age - s.orbit!.since) +
      s.orbit!.favour * 0.08 -
      (s.age > 55 ? 4 : 0),
  );
export const deskOdds = (s: Life) =>
  percent(
    26 +
      s.skill * 0.3 +
      (s.orbit?.ready ?? 10) * 0.15 +
      (studied(s)[0] === "nerve" ? 0 : 12),
  );
export const shopOdds = (s: Life) =>
  percent(50 + s.skill * 0.25 + (studied(s)[0] === "nerve" ? 0 : 12));
// Coming down is the part nobody practises enough.
export const landingRisk = (a: Aboard) => 4 + Math.round(a.wear / 5);
export { expecting };
