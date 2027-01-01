import type { Left } from "../pets";
import { cats } from "./cats";
import { dogs } from "./dogs";
import { home } from "./home";
import { shell } from "./shell";
import type { Ctx } from "./state";

// What an answer changes. Money, energy and odds are written on the button by events.ts.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  fit?: number;
  // How much of a pair you are.
  bond?: number;
  friend?: number;
  // How close you are to the partner or child it’s about.
  who?: number;
  // It was the end of your time together.
  end?: "died" | "home" | Left;
  do?: () => void;
};
export type Answer = Fx & {
  label: string;
  line: string;
  // The chance it works, and what happens when it doesn’t.
  odds?: number;
  // What it pays if it works.
  win?: number;
  // You can agree to pay it even if that leaves you in debt.
  owe?: true;
  lose?: Fx & { line: string };
};
export type Scene = {
  // The share of lives that could ever see it. Without it, everybody could.
  odds?: number;
  // How much likelier than the rest, for things that can only happen for a few years.
  weight?: number;
  // Can’t wait its turn.
  soon?: true;
  // Once for every pet, when the rest happen once in a life.
  each?: true;
  // Needs a dog, a cat, either, or nobody in the basket. “free” doesn’t mind.
  kind?: "dog" | "cat" | "any" | "none" | "free";
  // Only happens in a care home, where nothing else does.
  care?: true;
  // Years you’ve had them first.
  min?: number;
  // Your partner, or a child between two ages.
  who?: "peer" | [low: number, high: number];
  after?: {
    key: string;
    years: number;
    answers?: number[];
    won?: boolean;
    same?: ("pet" | "who")[];
  };
  when?: (c: Ctx) => boolean;
  scene: (c: Ctx) => { title: string; text: string; answers: Answer[] };
};

// Earlier follow-ups win when two are owed in the same year.
export const scenes: Record<string, Scene> = {
  ...home,
  ...dogs,
  ...cats,
  ...shell,
};
