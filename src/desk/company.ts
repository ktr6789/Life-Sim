import { money } from "../relationships/shared";
import { forecast, risk, share, stake, trades, value } from "../empire/state";
import type { Desk } from "./types";

const grow = /^corp:(hire|upgrade|site|rival|list)$/;
const bank = /^corp:(fund|loan|funded|sell)$/;
const crew = /^corp:(safety|cut|give.*)$/;
export const company: Desk = {
  id: "company",
  tab: "Company",
  art: "buildings",
  home: "empire",
  close: "corp:back",
  on: (s) => s.empire?.firm && !s.empire.firm.heir,
  title: (s) => trades[s.empire!.firm!.trade].name,
  pages: (s, menu) => {
    const e = s.empire!;
    const f = e.firm!;
    const root = menu();
    const bad = forecast(f, true);
    const rested =
      e.moved === s.age
        ? "You’ve made this year’s big decision. The next one’s after your birthday."
        : f.ousted
          ? "The board runs the company. You still collect dividends."
          : "Nothing here that the company can afford yet.";
    const figures = {
      kind: "figures" as const,
      items: [
        ["Your share", money(share(f, value(f)))],
        ["Company cash", money(f.cash), f.cash < 0],
        [
          "Last year",
          (f.profit < 0 ? "−" : "") + money(Math.abs(f.profit)),
          f.profit < 0,
        ],
        ["Debt", money(f.debt), f.debt > 0],
        ["Sites", String(f.sites)],
        ["You own", stake(f) + "%"],
      ] as [string, string, boolean?][],
    };
    if (f.issue)
      return [
        {
          name: "Needs you",
          blocks: [
            { kind: "say", title: "It can’t wait", text: root.text },
            { kind: "deeds", deeds: root.deeds },
            figures,
          ],
        },
      ];
    return [
      {
        name: "Overview",
        blocks: [
          figures,
          {
            kind: "chart",
            title: "What your share is worth",
            key: "company",
            money: true,
          },
          {
            kind: "bars",
            title: "Next year",
            items: [
              {
                label: "Chance of a bad one",
                value: risk(s, f),
                bad: true,
                note: `Lose ${money(Math.abs(bad))}, or make ${money(Math.max(0, forecast(f, false)))}`,
              },
              {
                label: "Care and safety",
                value: Math.round((f.quality / 3) * 100),
                note: ["Cut to the bone", "Patchy", "Sound", "Spotless"][
                  f.quality
                ],
              },
            ],
          },
          {
            kind: "goals",
            items: [
              ["Hire a team", f.staffed ? 1 : 0, 1],
              ["Open a second site", f.sites, 2],
              ["Run twelve sites", f.sites, 12],
              ["Go public", f.stage === "listed" ? 1 : 0, 1],
              ["Own a share worth $1,000,000", share(f, value(f)), 1000000],
            ],
          },
        ],
      },
      {
        name: "Grow",
        blocks: [
          {
            kind: "say",
            text: f.staffed
              ? "Sites cost $15,000. Two let you buy a rival. Twelve, and a profit, let you go public."
              : "You’re doing it all yourself. Hire a team before you open anywhere else.",
          },
          { kind: "deeds", deeds: menu([], grow).deeds, none: rested },
        ],
      },
      {
        name: "Money",
        blocks: [
          {
            kind: "say",
            text: f.debt
              ? `You owe ${money(f.debt)}, and you’ve guaranteed it yourself. ${money(Math.min(5000, f.debt))} goes back every year, with interest.`
              : "No debt. Investors only ring people who are already making money.",
          },
          { kind: "deeds", deeds: menu([], bank).deeds, none: rested },
        ],
      },
      {
        name: "Crew",
        blocks: [
          {
            kind: "say",
            text:
              f.quality >= 2
                ? "People here get their breaks, and their names spelled right."
                : "Corners are being cut. Somebody’s going to find the corner.",
          },
          { kind: "deeds", deeds: menu([], crew).deeds, none: rested },
        ],
      },
      {
        name: "Treats",
        blocks: [
          {
            kind: "deeds",
            deeds: root.deeds.filter(
              ({ steps }) =>
                ![grow, bank, crew].some((g) => g.test(steps.at(-1)!)),
            ),
          },
        ],
      },
    ];
  },
};
