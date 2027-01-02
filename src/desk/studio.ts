import { money } from "../relationships/shared";
import {
  camera,
  juniorName,
  posts,
  rivalName,
  shows,
  station,
  wars,
  warsOf,
} from "../tv/state";
import type { Desk } from "./types";

export const studio: Desk = {
  id: "tv",
  tab: "On air",
  art: "microphone-stage",
  home: "tv:home",
  close: "tv:close",
  on: (s) => s.tv?.post && !s.tv.trip,
  title: (s) => (s.tv!.firm ? "Your production company" : station(s)[0]),
  pages: (s, menu) => {
    const m = s.tv!;
    const post = m.post!;
    const onScreen = shows.includes(post);
    return [
      {
        name: "Overview",
        blocks: [
          {
            kind: "figures",
            items: [
              ["Job", posts[post][0]],
              ["Pay", money(s.pay) + " a month"],
              m.firm
                ? ["Company cash", money(m.firm.till * 1000), m.firm.till < 15]
                : ["Contract", m.until ? "To " + m.until : "Week to week"],
              ["Years in television", String(m.total)],
            ],
          },
          {
            kind: "deeds",
            title: "This year",
            deeds: menu([], undefined, /^tv:(page:.*|leave|sell)$/).deeds,
            none: "You’ve done this year’s work. They’ve moved on to next year’s.",
          },
          {
            kind: "bars",
            title: "How you’re doing",
            items: [
              ...(onScreen
                ? [
                    {
                      label: "Ratings",
                      value: m.ratings,
                      note:
                        m.ratings < 35
                          ? "Below 25, people get taken to lunch"
                          : undefined,
                    },
                  ]
                : []),
              { label: "Craft", value: m.craft },
              { label: "Trust", value: m.trust },
              { label: "Fame", value: m.name },
              { label: "Strain", value: m.strain, bad: true },
            ],
          },
          { kind: "chart", title: "How many people know your face", key: "tv" },
          {
            kind: "goals",
            items: [
              [
                "Get a programme of your own",
                m.jobs.some((j) => shows.includes(j)) ? 1 : 0,
                1,
              ],
              ["Read the evening news", m.jobs.includes("anchor") ? 1 : 0, 1],
              ["Be trusted", m.trust, 70],
              ["Be known everywhere", m.name, 80],
            ],
          },
        ],
      },
      {
        name: "People",
        blocks: [
          {
            kind: "people",
            items: [
              { name: station(s)[1], role: "Runs the place" },
              {
                name: rivalName(s),
                role: "Wants what you want",
                warmth: m.rival,
              },
              { name: camera, role: "Behind the camera", warmth: m.crew },
              {
                name: juniorName(s),
                role: "Coming up fast",
                age: 28,
                warmth: m.junior,
              },
              ...warsOf(s)
                .filter((w) => m.fixers[w] && m.fixers[w].fate !== "lost")
                .map((w) => ({
                  name: wars[w][2],
                  role:
                    m.fixers[w]!.fate === "here"
                      ? "Got out of " + wars[w][0]
                      : "Your fixer in " + wars[w][0],
                  warmth: m.fixers[w]!.bond,
                })),
            ],
          },
          { kind: "deeds", deeds: menu(["tv:page:people"]).deeds },
        ],
      },
      {
        name: "Jobs",
        blocks: [
          { kind: "say", text: menu(["tv:page:jobs"]).text },
          { kind: "deeds", deeds: menu(["tv:page:jobs"]).deeds },
        ],
      },
      {
        name: "War",
        blocks: [
          { kind: "say", text: menu(["tv:page:war"]).text },
          { kind: "deeds", deeds: menu(["tv:page:war"]).deeds },
        ],
      },
      {
        name: "Contract",
        blocks: [
          { kind: "say", text: menu(["tv:page:deal"]).text },
          { kind: "deeds", deeds: menu(["tv:page:deal"]).deeds },
          {
            kind: "deeds",
            title: "Or stop",
            deeds: menu([], /^tv:(leave|sell)$/).deeds,
          },
        ],
      },
    ];
  },
};
