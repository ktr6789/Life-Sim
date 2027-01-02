import type { Life } from "../life";
import {
  clamp,
  familyParents,
  money,
  parentLabel,
} from "../relationships/shared";
import { brood, present } from "../raising/state";
import {
  atHome,
  camera,
  first,
  juniorName,
  leave,
  move,
  note,
  rivalKind,
  rivalName,
  signed,
  soil,
  station,
  wars,
  withKids,
  type Dirt,
  type Tv,
  type War,
} from "./state";

// Everybody a scene might need, read fresh from the life as it is today.
export function context(s: Life) {
  const m = s.tv!;
  const [channel, boss] = station(s);
  const rival = rivalName(s);
  const junior = juniorName(s);
  const parent = s.lineage
    ? undefined
    : familyParents(s).find((id) => s.age < s.people[id].lostAt);
  const kids = brood(s).filter((c) => !c.kid.guest && c.kid.gone === undefined);
  return {
    s,
    m,
    channel,
    Channel: channel[0].toUpperCase() + channel.slice(1),
    boss,
    Boss: first(boss),
    rival,
    Rival: first(rival),
    kind: rivalKind(s),
    junior,
    Junior: first(junior),
    camera,
    Cam: first(camera),
    peer: s.dating ? s.people.peer.name : "",
    friend: s.people.friend.name,
    parent: parent ? parentLabel(s, parent) : "",
    kid: kids.find((c) => present(s, c) && c.age >= 5)?.name ?? "",
    grown: kids.find((c) => c.age >= 20)?.name ?? "",
    fixer: (w: War) => wars[w][2],
    Fixer: (w: War) => first(wars[w][2]),
    answer: (key: string) => m.seen.find((x) => x.key === key)?.answer,
  };
}
export type Ctx = ReturnType<typeof context>;
export type Fx = Partial<
  Record<
    | "craft"
    | "trust"
    | "name"
    | "ratings"
    | "strain"
    | "rival"
    | "junior"
    | "crew"
    | "cash"
    | "energy"
    | "mood"
    | "fitness"
    | "skill"
    | "peer"
    | "kids"
    | "friend"
    | "till"
    | "hits",
    number
  >
> & { dirt?: Dirt };
export type Opt = {
  label: string;
  line: string;
  fx?: Fx;
  // The chance that it works. Without one, it does.
  odds?: number;
  miss?: [line: string, fx?: Fx];
  // Lose the job, when it works or when it doesn’t.
  out?: "win" | "miss";
  then?: (c: Ctx, won: boolean) => void;
};
const words: Partial<Record<keyof Fx, string>> = {
  ratings: "ratings",
  trust: "trust",
  name: "fame",
};
export const affordable = (s: Life, o: Opt) =>
  (o.fx?.cash ?? 0) >= -Math.max(0, s.cash) && (o.fx?.energy ?? 0) >= -s.energy;
export function label(
  s: Life,
  o: Opt,
  full: ("ratings" | "trust" | "name")[] = [],
) {
  const fx = o.fx ?? {};
  const list = [o.label];
  if (o.odds !== undefined) list.push(o.odds + "% chance");
  if (fx.cash)
    list.push((fx.cash > 0 ? "earn " : "") + money(Math.abs(fx.cash)));
  if (fx.till) list.push("company " + signed(fx.till) + "k");
  for (const k of full)
    if (fx[k] && list.length < 4) list.push(words[k] + " " + signed(fx[k]!));
  if (fx.energy) list.push(-fx.energy + " energy");
  return list.join(" · ");
}
export function apply(s: Life, fx: Fx = {}) {
  const m: Tv = s.tv!;
  move(m, fx);
  s.cash += fx.cash ?? 0;
  for (const k of ["energy", "mood", "fitness", "skill"] as const)
    if (fx[k]) s[k] = clamp(s[k] + fx[k]!);
  if (fx.peer) atHome(s, fx.peer);
  if (fx.kids) withKids(s, fx.kids);
  if (fx.friend) {
    const f = s.people.friend;
    f.trust = clamp(f.trust + fx.friend);
    f.closeness = clamp(f.closeness + Math.round(fx.friend / 2));
  }
  if (m.firm) {
    m.firm.till = Math.max(0, Math.min(999, m.firm.till + (fx.till ?? 0)));
    m.firm.hits = Math.min(99, m.firm.hits + (fx.hits ?? 0));
  }
  if (fx.dirt) soil(m, fx.dirt);
}
// The title goes in the journal too, so that a line still makes sense in thirty years.
export function settle(c: Ctx, o: Opt, won: boolean, title = "") {
  const { s, m } = c;
  const [told, fx] = won ? [o.line, o.fx] : o.miss!;
  const line = title
    ? `${title}${/[.?!]$/.test(title) ? "" : "."} ${told}`
    : told;
  // What it costs is spent either way.
  if (!won)
    apply(s, {
      cash: Math.min(0, o.fx?.cash ?? 0),
      energy: Math.min(0, o.fx?.energy ?? 0),
      till: Math.min(0, o.fx?.till ?? 0),
    });
  apply(s, fx);
  const out = o.out === (won ? "win" : "miss");
  if (out && m.post) {
    leave(s, "sacked", line, -6);
    m.cold = s.age + 3;
  } else note(s, line);
  o.then?.(c, won);
}
