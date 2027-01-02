import type { Choice, Life } from "../life";
import { formed } from "../politics/elections";
import { laws } from "../politics/laws";
import {
  note,
  parties,
  partyName,
  shift,
  upper,
  type LawId,
  type Listed,
} from "../politics/state";
import { clamp } from "../relationships/shared";
import { roll } from "../storyMix";
import { begin, leaders, ruleRoll, take, uninvited } from "./state";

// Close enough that nobody has won.
const margin = 4;
export const hangs = (s: Life, lead: number) =>
  uninvited(s) && Math.abs(lead) <= margin && s.politics!.party !== "none";

// What each party would like you to pass, best first.
const wishes: Record<Listed, LawId[]> = {
  common: ["hospitals", "wages"],
  enterprise: ["taxcut", "cuts"],
  green: ["homes", "buses"],
  order: ["police", "pension"],
};
const live = (s: Life, id: LawId) =>
  s.politics!.laws.some((l) => l.id === id && !l.gone);
const wish = (s: Life, party: Listed) =>
  wishes[party].find(
    (id) =>
      !live(s, id) && !s.memories.includes(`law:${s.politics!.nation}:${id}`),
  );
// The two parties with seats to spare. The big rival never offers.
function pair(s: Life): Listed[] {
  const p = s.politics!;
  const all = (Object.keys(parties) as Listed[]).filter((k) => k !== p.party);
  const big = (k: Listed) => (parties[k].base > 20 ? 1 : 0);
  return all
    .sort(
      (a, b) =>
        big(a) - big(b) ||
        roll(s.seed, "rule:pair:" + a) - roll(s.seed, "rule:pair:" + b),
    )
    .slice(0, 2);
}
const percent = (n: number) => Math.min(95, Math.max(5, Math.round(n)));
export function dealOdds(s: Life, kind: "party" | "free" | "alone") {
  const { lead } = s.rule!.hung!;
  return percent(
    kind === "party"
      ? 78 + lead * 5
      : kind === "free"
        ? 64 + lead * 6
        : 44 + lead * 7 + (s.politics!.voice - 50) / 4,
  );
}
export function hungPlan(s: Life): Choice {
  const p = s.politics!;
  const { lead } = s.rule!.hung!;
  const options: Record<string, string> = {};
  for (const k of pair(s)) {
    const law = wish(s, k);
    options["rule:hung:" + k] =
      `Ring ${leaders[k]} · ${law ? `wants to ${laws[law].label[0].toLowerCase() + laws[law].label.slice(1)}` : "wants a say in everything"} · ${dealOdds(s, "party")}%`;
  }
  options["rule:hung:free"] =
    `Ring the three independents · a bridge each · ${dealOdds(s, "free")}%`;
  options["rule:hung:alone"] =
    `Govern alone and dare them to stop you · ${dealOdds(s, "alone")}%`;
  options["rule:hung:no"] = "Let the other side have the headache";
  return {
    title: "Nobody won",
    text: `It’s four in the morning and nobody won. ${upper(partyName(p))} has ${lead > 0 ? "the most seats, and not enough of them" : lead < 0 ? "a few seats fewer than the other side" : "exactly as many seats as the other side"}. You’ve got one good phone call in you. If it fails, they’ll ring your opponent.`,
    options,
  };
}
export function hang(s: Life, lead: number) {
  begin(s).hung = { lead, was: s.politics!.power };
  s.choice = hungPlan(s);
}
export function answerHung(s: Life, id: string) {
  const r = s.rule;
  const p = s.politics;
  if (!r?.hung || !p) return false;
  if (!Object.hasOwn(hungPlan(s).options, "rule:hung:" + id)) return false;
  const kind = id === "free" || id === "alone" ? id : "party";
  const chance = dealOdds(s, kind);
  const { was } = r.hung;
  const won = id !== "no" && ruleRoll(s, "hung") * 100 < chance;
  delete r.hung;
  if (id === "no") {
    shift(p, { voice: 4, standing: -4 });
    note(
      s,
      "You rang your opponent and wished them luck with it. They went very quiet, as if they’d been handed somebody else’s baby.",
    );
  } else if (!won)
    note(
      s,
      id === "alone"
        ? "You went in alone and lost the first vote by one. He’d been in the toilet. He was one of yours."
        : id === "free"
          ? `${leaders.free} put you on speaker with the other two. Your opponent had already offered them bridges, and a tunnel.`
          : `${leaders[id as Listed]} listened to all of it. Then they said they’d signed with the other side an hour ago, and had only wanted to hear how you’d put it.`,
    );
  formed(s, won, was);
  if (!won) return true;
  const on = take(s)!;
  if (id === "alone") {
    shift(p, { standing: 6 });
    note(
      s,
      "You govern without a majority. Every vote is a small heart attack.",
    );
    return true;
  }
  const party = id as Listed | "free";
  on.partner = { party, trust: party === "free" ? 48 : 60 };
  if (party === "free") {
    shift(p, { purse: -9 });
    note(
      s,
      `${leaders.free} brought the other two on the bus. There’ll be three bridges. One of them crosses a road you could step over.`,
    );
    return true;
  }
  const law = wish(s, party);
  if (law) {
    p.laws = p.laws.filter((l) => l.id !== law);
    p.laws.push({ id: law, age: s.age });
    if (law === "pension") s.memories.push(`law:${p.nation}:pension`);
    shift(p, {
      purse: laws[law].purse,
      voice: Math.round(laws[law].voice / 2),
    });
  }
  p.purse = clamp(p.purse);
  note(
    s,
    `You signed with ${leaders[party]} on the back of a menu. ${law ? `The price was ${laws[law].name}.` : "The price was a seat at every meeting."} They asked for a copy of the menu too.`,
  );
  return true;
}
