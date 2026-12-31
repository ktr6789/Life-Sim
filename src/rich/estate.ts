import type { Life } from "../life";
import { clamp, money } from "../relationships/shared";
import {
  begin,
  deed,
  did,
  forged,
  grownKids,
  note,
  ownWorth,
  roles,
  saleOf,
  sellThing,
  staff,
  thingIds,
  thingName,
  undo,
} from "./state";

// What you owned here goes where the will said, and the rest is sold before anybody inherits.
export function richEstate(s: Life) {
  const r = s.rich;
  if (!r || r.end || did(r, "died rich")) return;
  const any = thingIds.some((id) => r.own[id]) || r.shore > 0;
  const loyal = roles.filter((id) => r.posts[id]);
  if (any || loyal.length || r.town) deed(s, "died rich");
  if (any) {
    if (r.own.art && !r.own.art.known && forged(s)) {
      r.own.art.known = true;
      r.own.art.value = 40000;
      note(
        s,
        "When they came to value the paintings, a young man looked at the heron for a long time, and then he looked at his own wrist.",
      );
    }
    if (r.shore) {
      const found = Math.round(r.shore / 2);
      s.cash += found;
      note(
        s,
        `They found the box number in your sock drawer. ${money(found)} came home. The rest went on finding out.`,
      );
      r.shore = 0;
    }
    const left = thingIds
      .filter((id) => r.own[id])
      .sort((a, b) => r.own[b]!.value - r.own[a]!.value);
    if (r.will === "keep" && r.own.house && grownKids(s).length) {
      r.left = r.own.house.value;
      const name = thingName(s, "house");
      delete r.own.house;
      note(
        s,
        `${name[0].toUpperCase() + name.slice(1)} stayed in the family. Somebody’s got to do something about the roof.`,
      );
    } else if ((r.will === "people" || r.will === "town") && left.length) {
      const total = left.reduce((n, id) => n + saleOf(r.own[id]!), 0);
      const names = loyal.map((id) => staff[id].name).join(" and ");
      if (r.will === "town" || names) {
        r.own = {};
        deed(s, "left:" + r.will);
        note(
          s,
          r.will === "town"
            ? `Everything you owned was sold for Dunmarrow. It came to ${money(total)}. They mended the roof of the glassworks, and rang the bell, and nobody could agree on when to stop.`
            : `Everything you owned went to ${names}. It came to ${money(total)}. The will was read twice. Nobody spoke on the way home, and then everybody did.`,
        );
      }
    } else if (r.will === "strake" && left.length && !did(r, "spoke")) {
      const name = thingName(s, left[0]);
      delete r.own[left[0]];
      deed(s, "left:strake");
      note(
        s,
        `You left Hespera Strake ${name}. She read your note, which said, “You’ll hate it.” She’s had it put where she can see it from her bed.`,
      );
    }
    const rest = thingIds.filter((id) => r.own[id]);
    const got = rest.reduce((n, id) => n + sellThing(s, id), 0);
    if (rest.length)
      note(
        s,
        `They sold the rest of your things in a tent. It came to ${money(got)}. Somebody bought your slippers.`,
      );
  }
  r.own = {};
  r.posts = {};
  delete r.town;
  delete r.way;
  delete r.kids;
  r.due = [];
}
// Lives can also end, and marriages do, in the middle of a year.
export function reconcileRich(prev: Life, next: Life, id: string) {
  const r = next.rich;
  if (!r || r.end) return;
  if (next.age >= next.end) {
    richEstate(next);
    return;
  }
  if (
    !["divide", "court", "buyout", "weekends", "sofa"].some(
      (k) => id === "peer:" + k,
    )
  )
    return;
  const value = ownWorth(r) - r.shore;
  if (!prev.rich || !value) return;
  const name = prev.people.peer.name;
  if (did(r, "prenup")?.name === name) {
    const sum = Math.min(Math.max(0, next.cash), Math.round(value / 20));
    next.cash -= sum;
    undo(r, "prenup");
    note(
      next,
      `Then there was the agreement. ${name} got ${money(sum)} and kept nothing else that was yours, and asked if you’d like the pen.`,
    );
    return;
  }
  let share = Math.round(value / 2);
  const taken: string[] = [];
  const by = () =>
    thingIds
      .filter((k) => r.own[k])
      .sort((a, b) => r.own[b]!.value - r.own[a]!.value);
  for (const k of by())
    if (r.own[k]!.value <= share) {
      share -= r.own[k]!.value;
      taken.push(thingName(next, k));
      delete r.own[k];
      if (k === "yacht") undo(r, "tax return");
      if (k === "house") undo(r, "ballrooms");
    }
  let sold = "";
  const biggest = by()[0];
  if (share > Math.max(0, next.cash) && biggest) {
    sold = thingName(next, biggest);
    sellThing(next, biggest);
  }
  const paid = Math.min(share, Math.max(0, next.cash));
  next.cash -= paid;
  next.mood = clamp(next.mood - 5);
  note(
    next,
    `Nobody had signed anything. ${taken.length ? `${name} got ${taken.join(" and ")}. ` : ""}${sold ? `You had to sell ${sold}. ` : ""}${paid ? `${name} got ${money(paid)} on top of the rest. ` : ""}${r.shore ? "Nobody asked about anywhere warm. You didn’t bring it up." : "You got the lamps."}`,
  );
}
// Whoever carries on may find that they’ve a lake.
export function inheritRich(parent: Life, next: Life) {
  const p = parent.rich;
  if (!p || parent === next || !p.left) return next;
  const handed = p.end?.how === "heir";
  if (handed && did(p, "heir")?.name !== next.name) return next;
  if (handed) {
    const kept = did(p, "ruined") ? 0 : Math.round(p.left * 0.4);
    next.cash += kept;
    note(
      next,
      kept
        ? `You were handed all of it years ago. You’ve still got ${money(kept)}. You’ve never worked out where the rest is, but you know that you enjoyed it.`
        : "You were handed all of it years ago. There’s a very good jacket left.",
    );
    return next;
  }
  const worth = next.cash + p.left;
  const r = begin(next, worth);
  r.source = "family";
  r.own.house = { since: next.age, value: p.left, wear: 40 };
  if (did(p, "ballrooms")) deed(next, "ballrooms");
  r.peak = Math.max(r.peak, Math.round(worth));
  r.grudge = Math.max(10, Math.round(p.grudge / 2));
  note(
    next,
    `${thingName(next, "house")[0].toUpperCase() + thingName(next, "house").slice(1)} is yours now. It costs more to run than you’ve ever earned. There’s a letter on the hall table about the roof, and it’s addressed to your grandfather.`,
  );
  return next;
}
