import {
  governing,
  loyalty,
  loyaltyWord,
  members,
  nameOf,
  posts,
  skill,
  skillWord,
} from "../rule/state";
import type { Desk, Menu, Page } from "./types";

const part = (menu: Menu, name: string, id: string): Page => {
  const { text, deeds } = menu(["rule:go:" + id]);
  return {
    name,
    blocks: [
      { kind: "say", text },
      { kind: "deeds", deeds },
    ],
  };
};
export const office: Desk = {
  id: "rule",
  tab: "Office",
  art: "bank",
  home: "rule:home",
  close: "rule:close",
  on: governing,
  title: () => "Harbour House",
  pages: (s, menu) => {
    const p = s.politics!;
    const t = s.rule!.on!;
    const cabinet = part(menu, "Cabinet", "cabinet");
    return [
      {
        name: "Overview",
        blocks: [
          {
            kind: "figures",
            items: [
              ["Approval", p.voice + "%", p.voice < 35],
              ["In the job since", String(t.from)],
              t.throne === undefined
                ? ["Election", "At " + p.next]
                : ["Election", "Cancelled", true],
              ["Laws passed", String(s.rule!.reforms.length)],
            ],
          },
          { kind: "say", text: menu().text },
          { kind: "chart", title: "Approval", key: "rule" },
          {
            kind: "bars",
            title: "The state of things",
            items: [
              { label: "The country’s money", value: p.purse },
              { label: "Services", value: p.services },
              { label: "Your cabinet’s loyalty", value: loyalty(t) },
              ...(t.iron.length
                ? [{ label: "The guard’s loyalty", value: t.guard }]
                : []),
            ],
          },
          {
            kind: "goals",
            items: [
              ["Pass a big law", s.rule!.reforms.length, 1],
              ["Be liked by most of the country", p.voice, 60],
              ["Last five years", s.age - t.from, 5],
            ],
          },
        ],
      },
      {
        ...cabinet,
        blocks: [
          {
            kind: "people",
            items: members(t).map((m) => ({
              name: nameOf(s, m.id),
              role: posts[m.post],
              note: `${skillWord[skill(s, m.id, m.post)]}, and ${loyaltyWord(m.loyalty)}`,
              warmth: m.loyalty,
            })),
          },
          ...cabinet.blocks,
        ],
      },
      part(menu, "Budget", "budget"),
      part(menu, "Laws", "reform"),
      part(menu, "Diary", "people"),
      part(menu, "Style", "way"),
      part(menu, "Power", "iron"),
      part(menu, "Leave", "leave"),
    ];
  },
};
