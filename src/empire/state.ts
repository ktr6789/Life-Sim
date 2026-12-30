import type { Life } from "../life";
import { city, money } from "../relationships/shared";
import { roll, yearRoll } from "../storyMix";
import { children, childInfo, type ChildId } from "../relationships/parenting";

export const trades = {
  cafe: {
    name: "Six Spoons",
    kind: "restaurant",
    price: 8000,
    risk: 41,
    margin: 7000,
    win: [
      "The queue for dumplings reached the bottle shop.",
      "A critic called the soup “upsettingly good”.",
      "A wedding party of ninety ate everything, including the garnish.",
    ],
    loss: [
      "You tipped a week’s soup down the sink.",
      "Roadworks closed the street for five months.",
      "The good chef left and took the good recipe.",
    ],
    harm: "Three diners went to hospital after the oyster special.",
    project: "Fit a second kitchen",
  },
  code: {
    name: "Rivet Loop",
    kind: "software startup",
    price: 16000,
    risk: 53,
    margin: 14000,
    win: [
      "A chain of depots bought your dispatch app.",
      "A hospital moved its whole roster onto your software.",
      "A bug turned out to be the feature everyone wanted.",
    ],
    loss: [
      "A free update from a competitor cost you half your subscribers.",
      "The servers went down on the busiest Monday of the year.",
      "Your biggest client built their own version. It was yours with a new hat.",
    ],
    harm: "Your routing app sent a truck under a low bridge. The driver broke an arm.",
    project: "Build an offline edition",
  },
  build: {
    name: "Gable Finch",
    kind: "building firm",
    price: 12000,
    risk: 45,
    margin: 9500,
    win: [
      "You won the tender for six terraces.",
      "A school hall came in a week early. The council checked the date twice.",
      "You finished a row of townhouses before the rain came.",
    ],
    loss: [
      "The developer went broke before the final payment.",
      "It rained for eleven weeks and the slab never dried.",
      "The timber price doubled the day after you signed.",
    ],
    harm: "A balcony rail gave way. A tenant is learning to walk again.",
    project: "Buy a prefabrication shed",
  },
  shop: {
    name: "Bent Peg",
    kind: "failing hardware chain",
    price: 4000,
    risk: 39,
    margin: 6200,
    win: [
      "The neighbours bought every fan in stock.",
      "A storm sold a year of tarpaulins in one afternoon.",
      "A television show made everyone build a bench.",
    ],
    loss: [
      "The new warehouse across the road beat every price.",
      "You ordered four hundred left-handed gates.",
      "Nobody bought a heater. It was a lovely winter.",
    ],
    harm: "Two customers fell when the new ladders folded.",
    project: "Start a tool hire counter",
  },
  clean: {
    name: "Tideway Commercial",
    kind: "cleaning franchise",
    price: 5000,
    risk: 36,
    margin: 6000,
    win: [
      "You signed the whole airport concourse.",
      "A school sent back a thank-you card with two hundred names on it.",
      "A stadium wanted you after every match.",
    ],
    loss: [
      "A hotel brought cleaning back in house.",
      "The van was stolen with every machine in it.",
      "A client went under owing you for the whole winter.",
    ],
    harm: "Your floor polish sent two porters to hospital.",
    project: "Bid for hospital work",
  },
};
export type Trade = keyof typeof trades;
export const luxuries = {
  yacht: {
    name: "the yacht Tax Return",
    price: 2500000,
    story:
      "You bought a yacht. It came with a smaller boat to get to the boat.",
  },
  club: {
    name: "10% of Gull Point FC",
    price: 7500000,
    story:
      "You bought a tenth of Gull Point FC. The supporters sent you a list of nine players to sack.",
  },
  house: {
    name: "a mansion with two ballrooms",
    price: 12000000,
    story:
      "You bought a house with two ballrooms. The second one is for table tennis.",
  },
  gift: {
    name: "a foundation for night students",
    price: 5000000,
    story:
      "You funded a night school foundation. The first grant paid for childcare during exams.",
  },
};
export type Luxury = keyof typeof luxuries;
const issues = [
  "strike",
  "harm",
  "birthday",
  "sabotage",
  "bid",
  "broke",
  "board",
  "betray",
] as const;
export type Issue = (typeof issues)[number];
export type Firm = {
  trade: Trade;
  cash: number;
  profit: number;
  debt: number;
  sites: number;
  years: number;
  staffed: boolean;
  upgraded: boolean;
  quality: number;
  stage: "private" | "funded" | "listed";
  ousted: boolean;
  partner: boolean;
  issue?: Issue;
  heir?: ChildId;
  asked?: ChildId;
};
export type Empire = {
  firm?: Firm;
  assets: Luxury[];
  moved: number;
  history: string[];
};
const int = (n: number, min: number, max: number) =>
  Number.isSafeInteger(n) && n >= min && n <= max;
const keys = (o: object, list: string) =>
  !Array.isArray(o) && Object.keys(o).every((k) => list.split(" ").includes(k));
export function validEmpire(s: Life) {
  const e = s.empire;
  if (e === undefined) return true;
  if (
    !e ||
    typeof e !== "object" ||
    s.age < 18 ||
    !keys(e, "firm assets moved history") ||
    !int(e.moved, 0, s.age) ||
    !Array.isArray(e.assets) ||
    new Set(e.assets).size !== e.assets.length ||
    !e.assets.every(
      (a) => typeof a === "string" && Object.hasOwn(luxuries, a),
    ) ||
    !Array.isArray(e.history) ||
    e.history.length > 1000 ||
    !e.history.every(
      (t) => typeof t === "string" && t.length > 0 && t.length <= 500,
    )
  )
    return false;
  const f = e.firm;
  if (f === undefined) return true;
  if (
    !f ||
    typeof f !== "object" ||
    !keys(
      f,
      "trade cash profit debt sites years staffed upgraded quality stage ousted partner issue heir asked",
    )
  )
    return false;
  return (
    typeof f.trade === "string" &&
    Object.hasOwn(trades, f.trade) &&
    int(f.cash, -1e11, 1e14) &&
    int(f.profit, -1e11, 1e11) &&
    int(f.debt, 0, 20000) &&
    f.debt % 5000 === 0 &&
    int(f.sites, 1, 10000) &&
    int(f.years, 0, 500) &&
    int(f.quality, 0, 3) &&
    [f.staffed, f.upgraded, f.ousted, f.partner].every(
      (b) => typeof b === "boolean",
    ) &&
    ["private", "funded", "listed"].includes(f.stage) &&
    (!f.ousted || f.stage !== "private") &&
    (f.issue === undefined || issues.includes(f.issue)) &&
    f.cash < 0 === (f.issue === "broke") &&
    (f.issue !== "birthday" || childrenAtHome(s).length > 0) &&
    (f.issue !== "bid" || f.stage === "listed") &&
    (f.issue !== "board" || f.stage !== "private") &&
    (!f.partner || f.trade === "code") &&
    (f.issue !== "betray" || f.partner) &&
    (f.issue !== "strike" || f.staffed) &&
    (!f.issue || f.issue === "broke" || (!f.ousted && !f.heir)) &&
    (f.heir === undefined || f.heir === f.asked) &&
    (f.asked === undefined ||
      ((f.asked === "child" || f.asked === "second") &&
        Array.isArray(s.memories) &&
        s.memories.every((x) => typeof x === "string") &&
        (childInfo(s, f.asked)?.age ?? 0) >= 18))
  );
}
// Each child's party clashes with work once. After that you know the date.
export const partyChild = (s: Life) =>
  childrenAtHome(s).find(
    (c) => !s.empire?.history.some((t) => t.includes(c.name + "’s birthday")),
  );
export function childrenAtHome(s: Life) {
  if (
    !Array.isArray(s.memories) ||
    !s.memories.every((x) => typeof x === "string")
  )
    return [];
  return children(s).filter((c) => c.age >= 1 && c.age < 18);
}
export const stake = (f: Firm) =>
  f.stage === "listed" ? 35 : f.stage === "funded" ? 60 : 100;
export const share = (f: Firm, n: number) => Math.floor((n * stake(f)) / 100);
export function value(f: Firm) {
  return Math.max(
    0,
    f.cash - f.debt + Math.max(0, f.profit) * (f.stage === "listed" ? 7 : 3),
  );
}
export function empireWorth(s: Life) {
  const e = s.empire;
  if (!e) return 0;
  const assets = e.assets.reduce(
    (n, a) => n + (a === "gift" ? 0 : luxuries[a].price),
    0,
  );
  return assets + (e.firm && !e.firm.heir ? share(e.firm, value(e.firm)) : 0);
}
export function record(s: Life, text: string) {
  s.log.push({ age: s.age, text });
  s.empire!.history.push(text);
}
export function empireStory(s: Life) {
  const f = s.empire?.firm;
  const failures = (s.empire?.history ?? []).filter((t) =>
    t.includes("filed for bankruptcy"),
  ).length;
  return [
    // Routine moves stay in the journal so a long career still reads as a story.
    ...new Set(
      (s.empire?.history ?? []).filter(
        (t) => !/^You (opened site|put another|put \$|paid the crew)/.test(t),
      ),
    ),
    ...(failures > 1 ? [`${failures} of your companies went bankrupt.`] : []),
    ...(f
      ? [
          f.heir
            ? `${childInfo(s, f.heir)?.name} ran ${trades[f.trade].name}.`
            : `You held ${stake(f)}% of ${trades[f.trade].name} across ${f.sites} ${f.sites === 1 ? "site" : "sites"}. Your stake was worth ${money(share(f, value(f)))}.`,
        ]
      : []),
  ];
}
export function risk(s: Life, f: Firm) {
  return (
    trades[f.trade].risk +
    (city(s) === "Sydney" ? 0 : 3) +
    (f.staffed ? -5 : 5) +
    (f.upgraded ? -6 : 0) +
    (2 - f.quality) * 6 +
    (f.sites > 5 ? 5 : 0)
  );
}
export function forecast(f: Firm, bad: boolean) {
  const scale = f.sites * (f.staffed ? 1 : 0.6) * (f.upgraded ? 1.4 : 1);
  return (
    Math.round(
      trades[f.trade].margin *
        scale *
        (bad ? -1 : f.stage === "listed" ? 2 : 1),
    ) -
    f.debt / 10
  );
}
export const crashRisk = (f: Firm) => (f.stage === "listed" ? 0.09 : 0.045);
export function arises(s: Life, key: string, life: number, year: number) {
  return (
    roll(s.seed, "empire:" + key) < life && yearRoll(s, "empire:" + key) < year
  );
}
