import type { Life } from "../life";
import { roll, yearRoll } from "../storyMix";
import { clamp, money } from "../relationships/shared";
import { begin, remember, shift } from "../crime/state";
import { soil } from "../politics/state";
import { onDuty, shift as serviceShift } from "../service/state";
import { atHome, gain } from "../homeLife/state";
import { lead, note, type Birthright, type Kind } from "./state";
import { old } from "./old";
import { royal } from "./royal";
import { hard } from "./hard";
import { famous } from "./famous";

type Effect = {
  standing?: number;
  mood?: number;
  skill?: number;
  friend?: number;
  trust?: number;
  cash?: number;
  cost?: number;
  fraud?: number;
  debt?: number;
  partner?: number;
  run?: () => void;
};
type Answer = [label: string, line: string, effect: Effect];
export type Scenes = Record<
  string,
  [
    from: number,
    to: number,
    render: (ctx: ReturnType<typeof context>) => [string, Answer, Answer],
  ]
>;
export const scenes: Record<Kind, Scenes> = { old, royal, hard, famous };
function context(s: Life, b: Birthright) {
  const chose = (key: string, answer = 0) => b.history?.[key]?.[1] === answer;
  return {
    s,
    b,
    chose,
    friend: s.people.friend.name,
    parent: s.people[lead(s)].name,
    open: b.status === "open",
    lucky: (id: string, chance: number) => yearRoll(s, "birth:" + id) < chance,
  };
}
export function validHistory(s: Life, b: Birthright) {
  const h = b.history;
  if (h === undefined) return true;
  if (!h || typeof h !== "object" || Array.isArray(h)) return false;
  const ages = new Set<number>();
  const book = scenes[b.kind];
  return Object.entries(h).every(([id, item]) => {
    if (!Object.hasOwn(book, id) || !Array.isArray(item) || item.length !== 2)
      return false;
    const [age, answer] = item,
      [from, to] = book[id];
    if (
      !Number.isInteger(age) ||
      age < from ||
      age > to ||
      age > s.age ||
      ages.has(age) ||
      !(answer === 0 || answer === 1)
    )
      return false;
    ages.add(age);
    return true;
  });
}
export function episode(s: Life, b: Birthright) {
  if (!b.history || s.lineage) return;
  if (Object.values(b.history).some(([age]) => age === s.age)) return;
  for (const [id, [from, to, render]] of Object.entries(scenes[b.kind])) {
    if (s.age < from || s.age > to || b.history[id]) continue;
    const tag = "birth:" + b.kind + ":" + id;
    if (
      roll(s.seed, tag) >= 0.63 ||
      yearRoll(s, tag) >= (s.age < 18 ? 0.76 : 0.45)
    )
      continue;
    const [text, a, c] = render(context(s, b));
    return { id, text, answers: [a, c] };
  }
}
export function resolve(
  s: Life,
  b: Birthright,
  id: string,
  index: number,
  [, line, e]: Answer,
) {
  b.history![id] = [s.age, index];
  b.standing = clamp(b.standing + (e.standing ?? 0));
  s.mood = clamp(s.mood + (e.mood ?? 0));
  s.skill = clamp(s.skill + (e.skill ?? 0));
  const p = s.people[lead(s)];
  if (s.age < p.lostAt) p.trust = clamp(p.trust + (e.trust ?? 0));
  s.people.friend.trust = clamp(s.people.friend.trust + (e.friend ?? 0));
  if (s.dating)
    s.people.peer.trust = clamp(s.people.peer.trust + (e.partner ?? 0));
  if (e.debt && b.status === "open") {
    b.balance = Math.max(
      s.age < 18 ? 1 : 0,
      Math.min(120000, b.balance + e.debt),
    );
    if (!b.balance) {
      b.status = "clear";
      note(s, "Len crossed out the last dollar. Dot kept the pen.");
    }
  }
  if (e.fraud) {
    const c = begin(s);
    c.stash += e.fraud;
    c.earned += e.fraud;
    shift(c, { heat: 32, respect: 8 });
    remember(c, "fraud", s.age);
    if (s.politics) soil(s, "bribe");
    if (onDuty(s)) serviceShift(s, { standing: -25 });
  }
  if (e.skill && atHome(s)) gain(s.homeLife!, "run", e.skill);
  const net = (e.cash ?? 0) - Math.min(Math.max(0, s.cash), e.cost ?? 0);
  s.cash += net;
  note(
    s,
    line +
      (net
        ? " " + (net > 0 ? "Received " : "Paid ") + money(Math.abs(net)) + "."
        : ""),
  );
  e.run?.();
}
