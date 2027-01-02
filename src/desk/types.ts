import type { Life } from "../life";

// A desk is a path’s own set of screens. It only shows and groups what the path already offers,
// so everything on it is played through the same menus, in the same order, as anywhere else.
export type Deed = { steps: string[]; label: string };
export type Block =
  | { kind: "figures"; items: [label: string, value: string, down?: boolean][] }
  | {
      kind: "bars";
      title?: string;
      // Out of 100. “bad” is for things you’d like less of.
      items: { label: string; value: number; note?: string; bad?: boolean }[];
    }
  | { kind: "say"; title?: string; text: string }
  | {
      kind: "people";
      title?: string;
      items: {
        name: string;
        role: string;
        age?: number;
        note?: string;
        warmth?: number;
      }[];
    }
  | { kind: "goals"; items: [text: string, now: number, need: number][] }
  | { kind: "chart"; title: string; key: string; money?: boolean }
  | { kind: "deeds"; title?: string; deeds: Deed[]; none?: string };
export type Page = { name: string; blocks: Block[] };
export type Desk = {
  id: string;
  // The word on the button at the bottom of the screen. Keep it short.
  tab: string;
  art: string;
  hue?: number;
  keepMenu?: (s: Life) => boolean;
  // The action that opens the path’s own menu, and the one that closes it.
  home: string;
  close: string;
  on: (s: Life) => unknown;
  title: (s: Life) => string;
  pages: (s: Life, menu: Menu) => Page[];
};
// What a menu offers after taking these steps from the start, if it’s open to you.
export type Menu = (
  steps?: string[],
  only?: RegExp,
  not?: RegExp,
) => { text: string; deeds: Deed[] };
