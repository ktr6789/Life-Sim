import type { Life } from "../life";
import { faraway, sharesHome } from "../relationships/shared";
import { vary } from "../wording";
import {
  around,
  did,
  grownOnes,
  littleOnes,
  livingParent,
  parentName,
  type End,
  type Meter,
  type Post,
  type Way,
} from "./state";

const words = [
  "No",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
];
export const count = (n: number) => words[n] ?? String(n);
// Everything a scene may mention, and only if it’s true today.
export function context(s: Life) {
  const o = s.orbit!;
  const little = littleOnes(s);
  const kid = (from = 1, to = 17) =>
    little.find((c) => c.age >= from && c.age <= to)?.name;
  const kids = little.map((c) => c.name).join(" and ");
  return {
    s,
    o,
    peer: s.dating ? s.people.peer.name : undefined,
    // Somebody who’s there when you open the door.
    near: s.dating && !faraway(s) ? s.people.peer.name : undefined,
    house: sharesHome(s) ? s.people.peer.name : undefined,
    kid,
    kids,
    many: little.length > 1,
    grown: grownOnes(s)[0]?.name,
    parent: parentName(s),
    parentId: livingParent(s),
    friend: s.people.friend.name,
    has: (key: string) => !!did(o, key),
    tibby: around(o, "tibby"),
    baxter: around(o, "baxter"),
    // Who’s up there with you.
    with: (who: "tibby" | "baxter") =>
      !!o.aboard && [who, "both"].includes(o.aboard.with),
    // How long it’s been. It’s always years, and it’s always the middle of a sentence.
    span: (key: string) => {
      const n = s.age - (did(o, key)?.age ?? s.age);
      return n === 1 ? "a year" : `${count(n).toLowerCase()} years`;
    },
    last: o.trips.at(-1),
  };
}
export type Ctx = ReturnType<typeof context>;
// A list is for things that can happen more than once. The one you’ve gone longest without is used.
export type Say = string | string[] | ((c: Ctx) => string);
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  fitness?: number;
  skill?: number;
  // Trust at home, and with whoever you grew up beside.
  peer?: number;
  kids?: number;
  friend?: number;
  mum?: number;
  // How broken the place is, and how much got done there.
  wear?: number;
  work?: number;
  way?: Way;
  post?: Post;
  rank?: true;
  // You hand in the pass, or it’s taken.
  out?: true;
  bump?: true;
  // The seat’s given up, or somebody hands you one.
  seat?: 0 | 1;
  // Partner packs.
  split?: true;
  lose?: "tibby" | "baxter";
  gone?: "tibby" | "baxter";
  fatal?: true;
  end?: End;
  deed?: string;
  mark?: string;
  then?: [key: string, years: number][];
  // Straight on to another scene, or back to the menu.
  next?: Say;
  open?: true;
} & Partial<Record<Meter, number>>;
export type Bad = [odds: number | ((c: Ctx) => number), fx: Fx, line: Say];
export type Answer = [
  label: Say,
  fx: Fx,
  line: Say,
  bad?: Bad | null,
  when?: (c: Ctx) => boolean,
];
export type Scene = {
  title: string;
  text: Say;
  answers: Answer[];
  when?: (c: Ctx) => boolean;
  // Where it can turn up without being asked for. Everything else is promised, or follows on.
  on?: "corps" | "chair" | "control" | "upward" | "out" | "orbit" | "ice";
  // Can happen every time you go, or apply.
  again?: true;
  // Shows your chances instead of the risk.
  pass?: true;
};
export const say = (text: Say, c: Ctx) =>
  typeof text === "string"
    ? text
    : Array.isArray(text)
      ? vary(c.s, text, 0)
      : text(c);
