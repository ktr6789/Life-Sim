import type { Life } from "../life";
import { money } from "../relationships/shared";
import { bay } from "./bay";
import { guests } from "./guests";
import { hotel } from "./hotel";
import { lake } from "./lake";
import { old, type Place, type Summers } from "./state";
import { stay } from "./stay";

// What an answer changes. Money, energy and odds are written on the button by events.ts.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  fit?: number;
  // What’s left of the place, and how much you belong there.
  edge?: number;
  yours?: number;
  // How close you are to each of them.
  friend?: number;
  peer?: number;
  kids?: number;
  folks?: number;
  do?: () => void;
};
export type Answer = Fx & {
  label: string;
  line: string;
  // The chance it works, and what happens when it doesn’t.
  odds?: number;
  // You can agree to pay it even if that leaves you in debt.
  owe?: true;
  lose?: Fx & { line: string };
};
export type Scene = {
  // The share of lives that could ever see it. Follow-ups always arrive.
  odds?: number;
  // Can’t wait for another summer.
  soon?: true;
  // Finds you at home. Everything else waits until you go back.
  post?: true;
  // Still happens when there’s nowhere left to go.
  late?: true;
  at?: Place;
  after?: { key: string; years: number; answers?: number[] };
  when?: (s: Life, q: Summers) => boolean;
  scene: (
    s: Life,
    q: Summers,
  ) => { title: string; text: string; answers: Answer[] };
};
export const up = (t: string) => t[0].toUpperCase() + t.slice(1);
export const cost = money;
// Only while the first one’s still there to talk to.
export const still = (_: Life, q: Summers) => old(q);

// Earlier follow-ups win when two are owed in the same summer.
export const scenes: Record<string, Scene> = {
  ...stay,
  ...guests,
  ...bay,
  ...lake,
  ...hotel,
};
