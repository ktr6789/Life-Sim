import { arrest } from "../crime/law";
import {
  begin as beginCrime,
  remember,
  shift as shiftCrime,
  type Offence,
} from "../crime/state";
import type { Life } from "../life";
import { clamp, money } from "../relationships/shared";
import {
  add,
  deed,
  grownKids,
  later,
  note,
  roles,
  sellThing,
  staff,
  touchKids,
  touchPeer,
  undo,
  ways,
  type Meter,
  type Role,
  type Thing,
  type Way,
} from "./state";

// What an answer does. Everything that matters today is printed on the button.
export type Fx = {
  cash?: number;
  mood?: number;
  energy?: number;
  // How well known you are, who takes your calls, what could come out, and your oldest enemy.
  shine?: number;
  pull?: number;
  dirt?: number;
  grudge?: number;
  rooke?: number;
  casimir?: number;
  tollemache?: number;
  kid?: number;
  love?: number;
  friend?: number;
  town?: number;
  good?: number;
  wear?: [Thing, number];
  sell?: Thing;
  lose?: Thing;
  way?: Way;
  leaves?: Role;
  closeTown?: true;
  // The offence, and how strong the case is.
  charge?: [Offence, number];
  // Kept off the button. You find out later.
  then?: [key: string, years: number][];
  deed?: string;
  undo?: string;
};
const signed = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n);
const labels: [keyof Fx, string][] = [
  ["mood", "mood"],
  ["shine", "fame"],
  ["pull", "pull"],
  ["dirt", "dirt"],
  ["grudge", "Strake’s grudge"],
  ["rooke", "Rooke’s loyalty"],
  ["casimir", "Casimir’s loyalty"],
  ["tollemache", "Tollemache’s loyalty"],
  ["love", "trust at home"],
  ["friend", "your friend’s trust"],
  ["town", "Dunmarrow’s faith"],
  ["good", "good done"],
];
export function terms(s: Life, fx: Fx) {
  const list: string[] = [];
  if (fx.cash)
    list.push(fx.cash < 0 ? money(-fx.cash) : "receive " + money(fx.cash));
  if (fx.energy) list.push(-fx.energy + " energy");
  for (const [key, label] of labels)
    if (fx[key] && (key !== "love" || s.dating))
      list.push(label + " " + signed(fx[key] as number));
  const kid = grownKids(s)[0];
  if (fx.kid && kid)
    list.push(kid.name + (fx.kid > 0 ? " warmer" : " colder"));
  if (fx.way) list.push(ways[fx.way].terms);
  if (fx.leaves) list.push(staff[fx.leaves].name + " leaves");
  if (fx.charge) list.push("you’re charged");
  return list.join(", ");
}
export function apply(s: Life, fx: Fx) {
  const r = s.rich!;
  s.cash += fx.cash ?? 0;
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.energy = clamp(s.energy + (fx.energy ?? 0));
  for (const key of ["shine", "pull", "dirt", "grudge"] as Meter[])
    if (fx[key]) add(r, key, fx[key]!);
  for (const id of roles) {
    const p = r.posts[id];
    if (p && fx[id]) p.trust = clamp(p.trust + fx[id]!);
  }
  const kid = grownKids(s)[0];
  if (fx.kid && kid) touchKids(s, fx.kid, kid.name);
  if (fx.love) touchPeer(s, fx.love);
  if (fx.friend) {
    const f = s.people.friend;
    f.trust = clamp(f.trust + fx.friend);
    f.closeness = clamp(f.closeness + Math.round(fx.friend / 2));
  }
  if (r.town && fx.town) r.town.faith = clamp(r.town.faith + fx.town);
  if (r.fund && fx.good) r.fund.good = clamp(r.fund.good + fx.good);
  if (fx.wear) {
    const o = r.own[fx.wear[0]];
    if (o) o.wear = clamp(o.wear + fx.wear[1]);
  }
  if (fx.sell && r.own[fx.sell]) {
    const got = sellThing(s, fx.sell);
    note(s, `The sale came to ${money(got)}.`);
  }
  if (fx.lose) delete r.own[fx.lose];
  if (fx.leaves) delete r.posts[fx.leaves];
  if (fx.closeTown) delete r.town;
  if (fx.way) r.way = fx.way;
  if (fx.undo) {
    undo(r, fx.undo);
    if (fx.undo === "shore") {
      s.cash += r.shore;
      r.shore = 0;
    }
  }
  if (fx.deed) deed(s, fx.deed);
  for (const [key, years] of fx.then ?? []) later(s, key, years);
  if (fx.charge) {
    const c = beginCrime(s);
    remember(c, fx.charge[0], s.age);
    shiftCrime(c, { heat: 12 });
    if (!c.case) arrest(s, fx.charge[0], fx.charge[1]);
  }
}
