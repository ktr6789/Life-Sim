import { money } from "../relationships/shared";
import { adrift } from "../service/after";
import { testOdds } from "../service/join";
import {
  branches,
  cast,
  onDuty,
  pensionYears,
  serving,
  training,
} from "../service/state";
import { names } from "../spy/state";
import type { Desk } from "./types";

const capital = (x: string) => x[0].toUpperCase() + x.slice(1);
export const forces: Desk = {
  id: "service",
  tab: "Uniform",
  art: "shield-star",
  hue: 162,
  home: "service",
  close: "svc:back",
  // The posting list and the resignation decision both have a Back button.
  keepMenu: () => true,
  on: (s) => serving(s) || adrift(s),
  title: (s) =>
    adrift(s) ? "After the uniform" : training(s) ? "Your training" : s.job,
  pages(s, menu) {
    const v = s.service!,
      crew = cast(s),
      branch = branches[v.branch];
    return [
      {
        name: "Duty",
        blocks: [
          {
            kind: "figures",
            items: [
              ["Service", branch.name],
              ["Monthly pay", money(s.pay)],
              ["Years after training", String(v.years)],
              ...(training(s)
                ? [["Final test", testOdds(s) + "% chance"] as [string, string]]
                : []),
            ],
          },
          { kind: "say", text: menu().text },
          {
            kind: "deeds",
            deeds: menu([], undefined, /^svc:(crew:|leave|talk)/).deeds,
          },
        ],
      },
      {
        name: "Crew",
        blocks: [
          {
            kind: "people",
            title: branch.crew,
            items: [
              {
                name: crew.buddy,
                role: "Training partner",
                note: {
                  with: "Still with you",
                  dead: "Died in service",
                  bent: "Took a bribe",
                  jailed: "In prison",
                  gone: "Left the crew",
                }[v.buddy],
              },
              training(s)
                ? { name: crew.teacher, role: "Instructor" }
                : { name: crew.boss, role: "Your superior" },
            ],
          },
          {
            kind: "deeds",
            title: "One extra shift or break a year",
            deeds: menu([], /^svc:crew:/).deeds,
            none: onDuty(s)
              ? "You need a free shift and enough energy. Undercover work takes the whole year."
              : "Extra shifts open on active duty.",
          },
        ],
      },
      {
        name: "Record",
        blocks: [
          {
            kind: "bars",
            items: [
              {
                label: "Standing",
                value: v.standing,
                note: "Helps at the promotion board and special unit trials.",
              },
              {
                label: "Strain",
                value: v.scars,
                bad: true,
                note: "At 60 you start losing sleep. An easy posting helps.",
              },
            ],
          },
          { kind: "chart", key: "service", title: "Standing each year" },
          {
            kind: "figures",
            items: [
              ["Medals", String(v.medals)],
              ["Monthly pension", money(v.pension)],
            ],
          },
          {
            kind: "goals",
            items: [
              ["Earn a medal", v.medals, 1],
              ["Qualify for a pension", v.years, pensionYears],
            ],
          },
          { kind: "deeds", deeds: menu([], /^svc:(leave|talk)$/).deeds },
        ],
      },
    ];
  },
};

export const embassy: Desk = {
  id: "spy",
  tab: "Orvela",
  art: "envelope-simple",
  hue: 208,
  home: "spy:home",
  close: "spy:close",
  keepMenu: (s) => !!s.choice?.options["spy:home"],
  on: (s) => s.spy && (!s.spy.end || !s.spy.book),
  title: () => "The Orvela desk",
  pages(s, menu) {
    const p = s.spy!;
    return [
      {
        name: "Embassy",
        blocks: [
          {
            kind: "figures",
            items: [
              ["Post", capital(p.end || p.post)],
              ["Cover", s.job || "Trade assistant"],
              ["Agreements", String(p.official)],
              ["Sound briefings", String(p.briefs)],
            ],
          },
          { kind: "say", text: menu().text },
          {
            kind: "deeds",
            deeds: menu([], undefined, /^spy:home:(source\d|exit)$/).deeds,
          },
          { kind: "chart", key: "spy", title: "Sound briefings on file" },
          {
            kind: "goals",
            items: [
              ["File three sound briefings", p.briefs, 3],
              ["Make four agreements", p.official, 4],
              ["Settle the trawler dispute", Number(p.crisis === "settled"), 1],
              ["Find the leak", Number(p.hunt === "right"), 1],
            ],
          },
        ],
      },
      {
        name: "Sources",
        blocks: [
          {
            kind: "people",
            items: p.sources.map((a, i) => ({
              name: names[i],
              role: capital(a.state),
              note: `Trust ${a.trust}/5 · Risk ${a.risk}/2 · Reports ${a.reports}`,
            })),
          },
          {
            kind: "say",
            text: "Below 2 trust, their account won’t hold up. At 2 risk, using it can cost them their life.",
          },
          {
            kind: "deeds",
            deeds: menu([], /^spy:home:source/).deeds,
            none: "You need a cleared post and this year’s assignment free.",
          },
        ],
      },
      {
        name: "Loyalties",
        blocks: [
          {
            kind: "figures",
            items: [
              [
                "Employers",
                p.side === "both"
                  ? "Both sides"
                  : p.side === "confessed"
                    ? "You confessed"
                    : "Orvela",
              ],
              ["Suspicion", p.heat + " of 5"],
              ["Files sold", String(p.sales)],
            ],
          },
          {
            kind: "say",
            text: "At 5 suspicion you lose clearance and go downstairs to records. The carpet stops at the stairs.",
          },
          {
            kind: "goals",
            items: [
              [
                "Serve ten years for a pension with one employer",
                s.age - p.from,
                10,
              ],
            ],
          },
          { kind: "deeds", deeds: menu([], /^spy:home:exit$/).deeds },
        ],
      },
    ];
  },
};
