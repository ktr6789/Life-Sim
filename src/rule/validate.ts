import type { Life } from "../life";
import { scenes } from "./scenes";
import {
  assets,
  hows,
  leaders,
  levers,
  people,
  postIds,
  reformIds,
  ways,
} from "./state";

const int = (n: unknown, min: number, max: number) =>
  Number.isSafeInteger(n) && (n as number) >= min && (n as number) <= max;
const has = (table: object, k: unknown) =>
  typeof k === "string" && Object.hasOwn(table, k);
const only = (o: unknown, keys: string): o is object =>
  !!o &&
  typeof o === "object" &&
  !Array.isArray(o) &&
  Object.keys(o).every((k) => keys.split(" ").includes(k));
const list = (x: unknown, max: number): x is unknown[] =>
  Array.isArray(x) && x.length <= max;
const subset = (x: unknown, of: readonly string[]) =>
  list(x, of.length) &&
  new Set(x).size === x.length &&
  x.every((k) => of.includes(k as string));
const words = (x: unknown) =>
  typeof x === "string" && x.length > 0 && x.length <= 80;
// Answers that aren’t a scene’s.
const extras: Record<string, number> = { library: 2, accord: 1 };

export function validRule(s: Life) {
  const r = s.rule;
  if (r === undefined) return true;
  const age = (n: unknown) => int(n, 18, s.age);
  const why = (x: unknown, max: number) =>
    list(x, max) &&
    x.every((w) => {
      const y = w as { text: string; by: number };
      return only(y, "text by") && words(y.text) && int(y.by, -200, 200);
    });
  if (
    !s.politics ||
    !only(r, "on past tax reforms sold deeds told plot hung after") ||
    !int(r.tax, -3, 3) ||
    !subset(r.sold, assets) ||
    (r.told !== undefined && !age(r.told))
  )
    return false;
  const t = r.on;
  if (t !== undefined) {
    if (
      !only(
        t,
        "from way cabinet sacked mark why last debt partner iron guard loot throne heir",
      ) ||
      !age(t.from) ||
      (t.way !== undefined && !has(ways, t.way)) ||
      !subset(t.sacked, Object.keys(people)) ||
      !int(t.mark, 0, 100) ||
      !why(t.why, 20) ||
      !int(t.debt, 0, 6) ||
      !subset(t.iron, levers) ||
      !int(t.guard, 0, 100) ||
      !int(t.loot, 0, Number.MAX_SAFE_INTEGER) ||
      (t.throne !== undefined && !int(t.throne, t.from, s.age)) ||
      (t.heir !== undefined && !words(t.heir))
    )
      return false;
    if (
      t.last !== undefined &&
      (!only(t.last, "by why") ||
        !int(t.last.by, -100, 100) ||
        !why(t.last.why, 3))
    )
      return false;
    if (
      t.partner !== undefined &&
      (!only(t.partner, "party trust") ||
        !has(leaders, t.partner.party) ||
        !int(t.partner.trust, 0, 100))
    )
      return false;
    if (
      !only(t.cabinet, postIds.join(" ")) ||
      !postIds.every((k) => {
        const m = t.cabinet[k];
        return (
          only(m, "id loyalty") && has(people, m.id) && int(m.loyalty, 0, 100)
        );
      }) ||
      new Set(postIds.map((k) => t.cabinet[k].id)).size !== postIds.length
    )
      return false;
  }
  return (
    list(r.past, 40) &&
    r.past.every(
      (x, i) =>
        only(x, "from to how way iron loot throne voice by") &&
        age(x.from) &&
        int(x.to, x.from, s.age) &&
        (i === 0 || x.from >= r.past[i - 1].to) &&
        has(hows, x.how) &&
        (x.way === undefined || has(ways, x.way)) &&
        int(x.iron, 0, levers.length) &&
        int(x.loot, 0, Number.MAX_SAFE_INTEGER) &&
        (x.throne === undefined || x.throne === true) &&
        int(x.voice, 0, 100) &&
        (x.by === undefined || words(x.by)),
    ) &&
    (t === undefined || !r.past.length || t.from >= r.past.at(-1)!.to) &&
    list(r.reforms, reformIds.length) &&
    r.reforms.every(
      (x) =>
        only(x, "id age gone") &&
        reformIds.includes(x.id) &&
        age(x.age) &&
        (x.gone === undefined || x.gone === true),
    ) &&
    new Set(r.reforms.map((x) => x.id)).size === r.reforms.length &&
    list(r.deeds, Object.keys(scenes).length + 2) &&
    new Set(r.deeds.map((d) => d?.key)).size === r.deeds.length &&
    r.deeds.every((d) => {
      if (!only(d, "key pick age") || !age(d.age)) return false;
      const scene = has(scenes, d.key) ? scenes[d.key] : undefined;
      const size =
        scene?.picks.length ?? (has(extras, d.key) ? extras[d.key] : 0);
      if (!int(d.pick, 0, size - 1)) return false;
      const need = scene?.after;
      if (!need) return true;
      const from = r.deeds.find((x) => x.key === need[0]);
      return !!from && d.age >= from.age + need[1];
    }) &&
    (r.plot === undefined ||
      (only(r.plot, "votes risk") &&
        int(r.plot.votes, 0, 60) &&
        int(r.plot.risk, 0, 80))) &&
    (r.hung === undefined ||
      (only(r.hung, "lead was") &&
        int(r.hung.lead, -4, 4) &&
        ["none", "junior", "lead"].includes(r.hung.was))) &&
    (r.after === undefined ||
      (only(r.after, "kind from n done") &&
        ["library", "talks", "envoy", "quiet"].includes(r.after.kind) &&
        age(r.after.from) &&
        int(r.after.n, 0, 200) &&
        (r.after.done === undefined || r.after.done === true)))
  );
}
