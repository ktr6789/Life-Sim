import { businessEquity, outlook, ownership } from "../business";
import { money } from "../relationships/shared";
import type { Desk } from "./types";

const price = /^firm:(900|1200|1600)$/;
const cash = /^firm:(draw|fund|capital|sell|close)$/;
export const tideway: Desk = {
  id: "tideway",
  tab: "Tideway",
  art: "storefront",
  home: "business",
  close: "firm:back",
  on: (s) => s.business,
  title: () => "Tideway Cleaning",
  pages: (s, menu) => {
    const b = s.business!;
    const next = outlook(b);
    return [
      {
        name: "Overview",
        blocks: [
          {
            kind: "figures",
            items: [
              ["In the bank", money(b.cash)],
              ["Owed to you", money(b.due)],
              ["Your share", money(businessEquity(b))],
              ["You own", ownership(b) + "%"],
            ],
          },
          ...(next.closing < 0
            ? [
                {
                  kind: "say" as const,
                  title: "Tideway’s running out of money",
                  text: `It’ll be ${money(-next.closing)} short next year. Put money in, change the plan or close it before your birthday.`,
                },
              ]
            : []),
          {
            kind: "chart",
            title: "What it’s worth",
            key: "tideway",
            money: true,
          },
          {
            kind: "figures",
            items: [
              ["Sites next year", String(next.jobs)],
              ["Price a site", money(b.price)],
              ["Wages", money(next.wages)],
              [
                "Profit",
                (next.profit < 0 ? "−" : "") + money(Math.abs(next.profit)),
                next.profit < 0,
              ],
            ],
          },
          {
            kind: "goals",
            items: [
              ["Hire somebody", b.staffed ? 1 : 0, 1],
              ["Trade for two years", b.years, 2],
              ["Keep $10,000 in the bank", b.cash, 10000],
            ],
          },
        ],
      },
      {
        name: "Work",
        blocks: [
          { kind: "say", text: menu().text },
          {
            kind: "deeds",
            title: "Jobs and people",
            deeds: menu(
              [],
              undefined,
              new RegExp(price.source + "|" + cash.source),
            ).deeds,
          },
          {
            kind: "deeds",
            title: "What you charge",
            deeds: menu([], price).deeds,
          },
        ],
      },
      {
        name: "Money",
        blocks: [
          {
            kind: "say",
            text: "Take money out when there’s enough for next year’s bills. The rest is the business’s, whatever your card says.",
          },
          { kind: "deeds", deeds: menu([], cash).deeds },
        ],
      },
    ];
  },
};
