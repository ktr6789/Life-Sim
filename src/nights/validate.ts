import type { Life } from "../life";
import { scenes } from "./scenes";
import {
  aliases,
  clientIds,
  ends,
  hows,
  kinds,
  meters,
  people,
  projects,
  ruleIds,
  tooks,
  whys,
  youngest,
} from "./state";

const needed = [
  "kind",
  "why",
  "alias",
  "from",
  "years",
  "made",
  "hours",
  "wage",
  ...meters,
  "rules",
  "knows",
  "books",
  "owed",
  "held",
  "fee",
  "book",
  "crowd",
  "price",
  "staff",
  "cut",
  "seen",
  "due",
  "deeds",
];
const extra = ["heldAt", "big", "end", "did", "last"];
const most = 1e9;
const shape = (v: unknown, must: string[], may: string[] = []) =>
  !!v &&
  typeof v === "object" &&
  !Array.isArray(v) &&
  must.every((k) => Object.hasOwn(v, k)) &&
  Object.keys(v).every((k) => must.includes(k) || may.includes(k));
const int = (n: unknown, max = 100, min = 0): n is number =>
  Number.isInteger(n) && (n as number) >= min && (n as number) <= max;
const one = (v: unknown, from: object) =>
  typeof v === "string" && Object.hasOwn(from, v);
const among = (v: unknown, list: readonly unknown[]) => list.includes(v);

// Checks that the record makes sense by itself. It never asks what your job, home, marriage or
// bank balance is now, because any of those can change without telling the Nightjar.
export function validNights(s: Life) {
  const n = s.nights;
  if (n === undefined) return true;
  if (!shape(n, needed, extra)) return false;
  const past = (a: unknown) => int(a, s.age, n.from);
  return (
    int(n.from, s.age, youngest) &&
    one(n.kind, kinds) &&
    one(n.why, whys) &&
    one(n.alias, aliases) &&
    int(n.years, s.age - n.from) &&
    int(n.made, most) &&
    int(n.hours, 3) &&
    int(n.wage, 200000, -50000) &&
    meters.every((k) => int(n[k])) &&
    shape(n.rules, [], ruleIds) &&
    Object.values(n.rules).every(
      (r) =>
        shape(r, ["since", "kept", "broke"]) &&
        past(r.since) &&
        int(r.kept, 200) &&
        int(r.broke, 200),
    ) &&
    Array.isArray(n.knows) &&
    n.knows.length <= 200 &&
    n.knows.every(
      (k) =>
        shape(k, ["who", "name", "how", "took", "age"]) &&
        among(k.who, people) &&
        typeof k.name === "string" &&
        k.name.length > 0 &&
        k.name.length <= 200 &&
        among(k.how, hows) &&
        among(k.took, tooks) &&
        past(k.age),
    ) &&
    among(n.books, ["straight", "cash"]) &&
    int(n.owed, most) &&
    int(n.held, 25000) &&
    (n.held ? past(n.heldAt) : n.heldAt === undefined) &&
    int(n.fee, 1500) &&
    Array.isArray(n.book) &&
    n.book.length <= 4 &&
    new Set(n.book).size === n.book.length &&
    n.book.every((id) => among(id, clientIds)) &&
    int(n.crowd, 9000) &&
    int(n.price, 2) &&
    int(n.staff, 16) &&
    among(n.cut, [20, 35, 50]) &&
    (n.big === undefined ||
      (shape(n.big, ["kind", "step"]) &&
        one(n.big.kind, projects) &&
        int(n.big.step, 3))) &&
    (n.end === undefined ||
      (shape(n.end, ["how", "age"]) &&
        one(n.end.how, ends) &&
        past(n.end.age) &&
        n.hours === 0)) &&
    (n.did === undefined || past(n.did)) &&
    (n.last === undefined || past(n.last)) &&
    Array.isArray(n.seen) &&
    n.seen.length <= 200 &&
    n.seen.every(
      (d) =>
        shape(d, ["key", "age", "answer"]) &&
        one(d.key, scenes) &&
        past(d.age) &&
        int(d.answer, scenes[d.key].answers.length - 1),
    ) &&
    Array.isArray(n.due) &&
    n.due.length <= 41 &&
    n.due.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        one(d.key, scenes) &&
        int(d.age, s.age + 30, n.from),
    ) &&
    new Set(n.due.map((d) => d.key)).size === n.due.length &&
    Array.isArray(n.deeds) &&
    n.deeds.length <= 200 &&
    n.deeds.every(
      (d) =>
        shape(d, ["key", "age"]) &&
        typeof d.key === "string" &&
        d.key.length > 0 &&
        d.key.length <= 40 &&
        past(d.age),
    )
  );
}
