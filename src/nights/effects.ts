import { begin as beginCrime, remember, type Offence } from "../crime/state";
import type { Life } from "../life";
import { gain, shift as shiftPolitics } from "../politics/state";
import { clamp, money } from "../relationships/shared";
import {
  add,
  clients,
  deed,
  finish,
  kinds,
  later,
  rules,
  type Client,
  type End,
  type Rule,
  type Who,
} from "./state";
import { knownBy, learn, nameOf, thaw } from "./who";

// What an answer does. Everything that matters today is printed on the button.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  // What colleagues, regulars and strangers think, and how close you are to being found out.
  name?: number;
  strain?: number;
  heat?: number;
  mates?: number;
  peer?: number;
  friend?: number;
  fitness?: number;
  // Followers, as a share. Staff, as people. The stage fee, in dollars a month.
  crowd?: number;
  staff?: number;
  fee?: number;
  keep?: Rule;
  bend?: Rule;
  cross?: Rule;
  write?: Rule;
  meet?: Client;
  drop?: Client;
  // Somebody hears about it, from you or not, and how gently it was put.
  tells?: [who: Who, how: "told" | "found", extra: number];
  // What happens to money the bank is holding, or tax you never mentioned.
  held?: number;
  owed?: "pay" | "half" | "clear";
  voice?: number;
  standing?: number;
  offence?: Offence;
  stop?: true;
  end?: End;
  // Kept off the button. You find out later.
  deed?: string;
  then?: [key: string, years: number][];
};
const signed = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n);
const labels: [keyof Fx, string][] = [
  ["mood", "mood"],
  ["fitness", "fitness"],
  ["name", "standing"],
  ["strain", "strain"],
  ["heat", "exposure"],
  ["mates", "colleagues’ trust"],
  ["peer", "trust at home"],
  ["friend", "your friend’s trust"],
  ["voice", "public voice"],
  ["standing", "party standing"],
  ["staff", "staff"],
];
export function terms(s: Life, fx: Fx) {
  const n = s.nights!;
  const list: string[] = [];
  if (fx.cash)
    list.push(fx.cash < 0 ? money(-fx.cash) : "receive " + money(fx.cash));
  if (fx.owed === "pay" && n.owed) list.push(money(n.owed));
  if (fx.owed === "half" && n.owed)
    list.push(money(Math.ceil(n.owed / 2)) + " now, the rest next year");
  if (fx.held !== undefined && n.held)
    list.push(
      fx.held ? "get back " + money(Math.round(n.held * fx.held)) : "wait",
    );
  if (fx.energy) list.push(-fx.energy + " energy");
  for (const [key, label] of labels)
    if (fx[key] && (key !== "peer" || s.dating))
      list.push(label + " " + signed(fx[key] as number));
  if (fx.crowd)
    list.push("subscribers " + signed(Math.round(fx.crowd * 100)) + "%");
  if (fx.fee) list.push("house fee " + signed(fx.fee) + " a month");
  if (fx.bend) list.push("breaks a rule");
  if (fx.cross) list.push("the rule goes");
  if (fx.write)
    list.push(
      "costs about " + Math.round(rules[fx.write].cost * 100) + "% of your pay",
    );
  if (fx.meet) list.push(`${clients[fx.meet].name} joins your book`);
  if (fx.drop) list.push(`${clients[fx.drop].name} leaves your book`);
  if (fx.stop) list.push("no work this year");
  if (fx.end) list.push("finish");
  return list.join(", ");
}
export function affordable(s: Life, fx: Fx) {
  const need =
    -(fx.cash ?? 0) +
    (fx.owed === "pay"
      ? s.nights!.owed
      : fx.owed === "half"
        ? Math.ceil(s.nights!.owed / 2)
        : 0);
  return (
    (need <= 0 || need <= Math.max(0, s.cash)) && -(fx.energy ?? 0) <= s.energy
  );
}
export function apply(s: Life, fx: Fx) {
  const n = s.nights!;
  s.cash += fx.cash ?? 0;
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.fitness = clamp(s.fitness + (fx.fitness ?? 0));
  s.energy = clamp(s.energy + (fx.energy ?? 0));
  for (const key of ["name", "strain", "heat", "mates"] as const)
    if (fx[key]) add(n, key, fx[key]!);
  if (fx.peer && s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust + fx.peer);
    p.closeness = clamp(p.closeness + Math.round(fx.peer / 2));
  }
  if (fx.friend) {
    const f = s.people.friend;
    f.trust = clamp(f.trust + fx.friend);
    f.closeness = clamp(f.closeness + Math.round(fx.friend / 2));
  }
  if (fx.crowd)
    n.crowd = Math.min(9000, Math.max(0, Math.round(n.crowd * (1 + fx.crowd))));
  if (fx.staff && n.kind === "house")
    n.staff = Math.min(16, Math.max(1, n.staff + fx.staff));
  if (fx.fee) n.fee = Math.min(1500, Math.max(100, n.fee + fx.fee));
  const rule = (id: Rule) => n.rules[id];
  if (fx.keep && rule(fx.keep)) rule(fx.keep)!.kept++;
  if (fx.bend && rule(fx.bend)) {
    rule(fx.bend)!.broke++;
    later(s, "bent:" + fx.bend, 1);
  }
  if (fx.cross) {
    delete n.rules[fx.cross];
    deed(s, "crossed:" + fx.cross);
  }
  if (fx.write && !rule(fx.write))
    n.rules[fx.write] = { since: s.age, kept: 0, broke: 0 };
  if (fx.meet && !n.book.includes(fx.meet) && n.book.length < 4)
    n.book.push(fx.meet);
  if (fx.drop) {
    n.book = n.book.filter((id) => id !== fx.drop);
    deed(s, "dropped:" + fx.drop);
  }
  if (fx.held) thaw(s, fx.held);
  if (fx.owed === "pay" || fx.owed === "clear") {
    if (fx.owed === "pay") s.cash -= n.owed;
    n.owed = 0;
  } else if (fx.owed === "half") {
    const part = Math.ceil(n.owed / 2);
    s.cash -= part;
    n.owed -= part;
  }
  if (s.politics) {
    for (const key of ["voice", "standing"] as const)
      if (fx[key]) {
        if (fx[key]! > 0) gain(s.politics, key, fx[key]!);
        else shiftPolitics(s.politics, { [key]: fx[key] });
      }
  }
  if (fx.offence) remember(beginCrime(s), fx.offence, s.age);
  if (fx.stop) {
    n.hours = 0;
    add(n, "strain", -30);
  }
  if (fx.deed) deed(s, fx.deed);
  if (fx.deed === "law" && n.big?.kind === "law") delete n.big;
  for (const [key, years] of fx.then ?? []) later(s, key, years);
  if (fx.tells) {
    const [who, how, extra] = fx.tells;
    if (nameOf(s, who) && !knownBy(s, who)) learn(s, who, how, extra);
  }
  if (fx.end && !n.end)
    finish(
      s,
      fx.end,
      {
        straight:
          "You got a job with a lanyard. Your photograph’s on it. You look like somebody who’s slept.",
        book: "You wrote it all down.",
        quiet: "You stopped. You didn’t make a speech.",
        burnt: `You stopped working at ${kinds[n.kind].place}. You didn’t decide to. You just didn’t go in, and then you’d not gone in for a month.`,
        coop: "You handed in your share.",
        safe: "You kept the phone.",
        law: "You went to work on the law.",
        sold: "You sold the building.",
        taught: "You took over the chair.",
      }[fx.end],
    );
}
