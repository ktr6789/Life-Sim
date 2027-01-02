import type { Choice, Life } from "../life";
import { clamp, money } from "../relationships/shared";
import { fits, offered, troubles, view } from "./scenes";
import {
  backPrice,
  begin,
  cast,
  chance,
  crooked,
  did,
  exited,
  factories,
  fashionNotice,
  first,
  leave,
  lookIds,
  looks,
  muse,
  nameLost,
  note,
  overhead,
  places,
  price,
  rules,
  street,
  taste,
  titled,
  wanted,
  type Factory,
  type Fashion,
  type Look,
  type Model,
  type Place,
  type Rule,
  type Size,
  type Title,
} from "./state";

const percent = (n: number) => Math.round(Math.min(90, Math.max(5, n)));
const books = (m: Model, by: number) => (m.book = clamp(m.book + by));

// Standing in the clothes.
const commission = (m: Model) =>
  m.agency === "larch" ? 0.15 : m.agency === "glass" ? 0.4 : 0;
const fee = (m: Model, gross: number) =>
  Math.round(
    (gross * (1 - commission(m)) * (m.rules.includes("paid") ? 1.2 : 1)) / 50,
  ) * 50;
const edge = (s: Life, m: Model) =>
  (m.agency === "larch" ? 12 : m.agency === "glass" ? 5 : 0) -
  m.rules.length * 3 +
  (s.age >= 45 ? 8 : s.age >= 32 ? -8 : 0);
type Job = {
  name: string;
  energy: number;
  pay: number;
  odds?: number;
  win: () => string;
  lose?: () => string;
};
const blank = (): Model => ({
  agency: "none",
  book: 0,
  debt: 0,
  rules: [],
  on: true,
});
const pickLine = (s: Life, tag: string, lines: string[]) =>
  lines[Math.floor((chance(s, tag) * lines.length) / 100)];
function jobs(s: Life): Record<string, Job> {
  const f = s.fashion,
    m = f?.model ?? blank();
  const name = f?.name ?? 0;
  const bonus = edge(s, m);
  const list: Record<string, Job> = {
    call: {
      name: "Open calls",
      energy: 10,
      pay: fee(m, 1400),
      odds: percent(42 + m.book / 3 + bonus),
      win: () => {
        books(m, 10);
        return pickLine(s, "yes", [
          "You queued for five hours behind somebody with a harp. You got the job. So did the harp.",
          "They looked at you for eleven seconds and said, “Yes.” You’ve no idea what they’d seen. Neither had they.",
          "You got it. They wanted somebody who looked as if they’d missed a train.",
        ]);
      },
      lose: () => {
        books(m, 3);
        return pickLine(s, "no", [
          "They wanted somebody with a longer shadow.",
          "“You’re too much like you,” said the casting director. You’ve thought about it since.",
          "They gave the job to a lamp. You’ve seen the picture. It was the right decision.",
          "You were second. There were two hundred people, and they rang to tell you that you were second.",
        ]);
      },
    },
    book: {
      name: "Catalogue work",
      energy: 15,
      pay: fee(m, 2400 + m.book * 25),
      win: () => {
        books(m, 5);
        return pickLine(s, "page", [
          "You laughed at a salad in eleven different cardigans.",
          "You pointed at a boat for two days. There wasn’t a boat.",
          "You’re on page 40, in a dressing gown, delighted by a mug.",
        ]);
      },
    },
  };
  if (m.agency !== "none" && m.book >= 20)
    list.runway = {
      name: "Walk in the shows",
      energy: 20,
      pay: fee(m, 4000 + m.book * 40),
      odds: percent(30 + m.book / 2 + bonus),
      win: () => {
        books(m, 9);
        f!.name = clamp(f!.name + 6);
        return pickLine(s, "walk", [
          "You walked to the end, and looked at nothing, and walked back. It’s harder than it sounds. It doesn’t sound hard.",
          "You did six shows in four days. In one of them you were a tree. You were told that you’d been a generous tree.",
          "You walked in a coat with its own lighting. A moth came with you. The papers said that the moth was brave.",
        ]);
      },
      lose: () => {
        if (did(s, "fall") === undefined && chance(s, "fall") < 45) {
          f!.deeds.push({ key: "fall", age: s.age, answer: 0 });
          f!.name = clamp(f!.name + 14);
          books(m, 5);
          return "You got one job, and fell off the end of it into a duke. You got up, bowed and finished. It’s the only thing that anybody remembers about that year. The duke writes.";
        }
        books(m, -3);
        return "You were cut from the show at six, after the hair. You went home on the bus with a swan on your head.";
      },
    };
  if (m.agency !== "none" && m.book >= 45)
    list.campaign = {
      name: "Go up for a campaign",
      energy: 20,
      pay: fee(m, 14000 + m.book * 220),
      odds: percent(8 + m.book / 2 + name / 5 + bonus),
      win: () => {
        books(m, 6);
        f!.name = clamp(f!.name + 14);
        return pickLine(s, "face", [
          "You’re the face of a perfume called Invoice. You’re on every bus stop. It smells of rain and a new folder.",
          "You’re the face of a watch. You were told not to look at it. You look as if you’re late.",
          "You’re the new face of a very old coat. You’ve had a letter from the old face. It’s a nice letter.",
        ]);
      },
      lose: () => {
        books(m, -2);
        return "It was down to you and one other, and they went with the other. He’s a horse. You’re told that it was close.";
      },
    };
  return list;
}

// Holding the pins.
const wages = (f: Fashion, p: Place) =>
  ({
    stall: 1600 + f.craft * 45 + f.name * 20,
    shop: 2700 + f.craft * 12,
    house: 1300 + f.craft * 10,
  })[p];
const gains = { stall: 8, shop: 7, house: 13 } as const;
const houseOdds = (f?: Fashion) =>
  percent(20 + (f?.craft ?? 0) + ((f?.model?.book ?? 0) >= 35 ? 25 : 0));
const served = (s: Life) => !!s.crime?.record.some((r) => r.years > 0);
const foundCost = 6000;
const buyOut = (f: Fashion) => 5000 + f.name * 300;
const canPartner = (s: Life) =>
  did(s, "ledger") === undefined && !exited(s, "fled") && !exited(s, "broke");

// What goes on the rail.
type Way = Look | "own" | "copy";
const ways: Way[] = [...lookIds, "own", "copy"];
const runs: Record<Size, [name: string, cost: number, energy: number]> = {
  small: ["A small run", 3000, 15],
  full: ["A full run", 10000, 20],
  show: ["A full run and a show", 24000, 30],
};
const wayOdds = (f: Fashion, way: Way) =>
  way === "own"
    ? percent(Math.min(70, 12 + f.craft / 2 + f.name / 10))
    : way === "copy"
      ? 80
      : undefined;
function sums(f: Fashion, way: Way, size: Size) {
  const [, base] = runs[size];
  const good = 0.7 + f.craft / 200 + f.name / 150;
  const round = (n: number) => Math.round(n / 100) * 100;
  const up = way === "own" ? 4 : way === "copy" ? 2.2 : 3;
  return {
    cost: round(base * factories[f.label!.factory][2]),
    hit: round(base * up * good),
    miss: round(base * (way === "own" ? 0.35 : 0.5)),
  };
}
const named = (way: Way, rival: string) =>
  way === "own"
    ? "Something nobody’s asked for"
    : way === "copy"
      ? `${first(rival)}’s collection, with your label in it`
      : looks[way][0];
function collect(s: Life, way: Way, size: Size) {
  const f = s.fashion!,
    l = f.label!,
    c = cast(s);
  const { cost, hit, miss } = sums(f, way, size);
  const odds = wayOdds(f, way);
  const good =
    odds === undefined ? wanted(s) === way : chance(s, "rail") < odds;
  const look =
    way === "own" || way === "copy" ? (good ? wanted(s) : street(s)) : way;
  const made = good ? hit : miss;
  s.energy -= runs[size][2];
  let kept = made - cost;
  const p = l.partner;
  if (p) {
    if (crooked(s) && did(s, "ledger") === undefined) {
      const bite = Math.round(made * 0.15);
      p.skim += bite;
      kept -= bite;
    }
    if (kept > 0) kept = Math.round(kept * 0.6);
  }
  s.cash += kept;
  l.seasons++;
  if (good) l.hits++;
  l.last = {
    age: s.age,
    look,
    size,
    way: way === "own" || way === "copy" ? way : "read",
    hit: good,
  };
  f.craft = clamp(f.craft + 4);
  const reach = { small: 3, full: 6, show: 10 }[size];
  f.name = clamp(
    f.name +
      (good ? reach * (way === "own" ? 2 : 1) : size === "small" ? 0 : -3),
  );
  const result =
    kept >= 0 ? `You kept ${money(kept)}.` : `You lost ${money(-kept)}.`;
  const wordsFor = {
    own: good
      ? "You made something nobody had asked for, and by June nobody could remember what they’d worn before it. You saw it on a bus. You saw it on the driver."
      : "You made something nobody had asked for. Nobody asked for it.",
    copy: good
      ? `You copied ${c.rival}’s collection down to the thread. It sold very well. It had already been designed by somebody good.`
      : `You copied ${c.rival}’s worst collection in years. You’d thought that it was you.`,
    read: good
      ? pickLine(s, "sold", [
          `It was a year for ${looks[look][1]}, and you had them. There was a queue. Somebody brought a stool.`,
          `You’d guessed ${looks[look][1]}, and you’d guessed right. Two women fought over the last one, and then shared it.`,
          `Everybody wanted ${looks[look][1]}. You sold the one off the mannequin, and very nearly the mannequin.`,
        ])
      : pickLine(s, "unsold", [
          `You made ${looks[look][1]}. It turned out to be a year for ${looks[wanted(s)][1]}. You’ve got a lot of ${looks[look][1]}.`,
          `Nobody wanted ${looks[look][1]}. You’ve given them to your family, who’ve started visiting at night.`,
          `It was the year of ${looks[wanted(s)][1]}. Your ${looks[look][1]} went to a theatre, for the villagers.`,
        ]),
  };
  note(s, wordsFor[l.last.way] + " " + result, good ? 5 : -4);
  if (way === "own" && good && did(s, "set") === undefined)
    f.deeds.push({ key: "set", age: s.age, answer: 0 });
  if (way === "copy") {
    if (did(s, "copy") === undefined)
      f.deeds.push({ key: "copy", age: s.age, answer: 0 });
    f.ties.rival = clamp(f.ties.rival - 25);
    if (chance(s, "spotted") < 40) {
      f.name = clamp(f.name - 12);
      f.ties.critic = clamp(f.ties.critic - 15);
      note(
        s,
        `${c.critic} printed your collection next to ${c.rival}’s, under “Spot the difference”. There was a prize. Nobody won it.`,
        -5,
      );
    }
  }
  if (size === "show" && way !== "copy") {
    const pleased = looks[look][2] === taste(s) || way === "own";
    f.ties.critic = clamp(f.ties.critic + (pleased ? 8 : -6));
    f.name = clamp(f.name + (pleased ? 6 : -4));
    note(
      s,
      pleased
        ? `${c.critic} came to the show and didn’t look at their watch. They wrote that you were “nearly somebody”.`
        : `${c.critic} came to the show. “There were clothes,” said the column.`,
    );
  }
  if (size === "show") {
    const open = troubles.filter((k) => fits(s, k));
    if (open.length && chance(s, "trouble") < 50)
      s.choice = scenePage(
        s,
        open[Math.floor((chance(s, "which") * open.length) / 100)],
      );
  }
}

export function scenePage(s: Life, key: string): Choice {
  const { title, text, answers } = view(s, key);
  const options: Record<string, string> = {};
  answers.forEach((r, i) => {
    if (!offered(s, r)) return;
    const cash = r.cash ?? 0;
    options[`fashion:scene:${key}:${i}`] = [
      r.label,
      r.odds === undefined ? "" : r.odds + "%",
      cash > 0 ? "earn " + money(cash) : cash < 0 ? money(-cash) : "",
      r.energy ? r.energy + " energy" : "",
    ]
      .filter(Boolean)
      .join(" · ");
  });
  return { title, text, options };
}

type Add = (
  id: string,
  label: string,
  cost?: { cash?: number; energy?: number },
  ok?: boolean,
) => void;
type Page = (s: Life, add: Add) => [title: string, text: string] | null;
const feel = (n: number) =>
  n >= 75
    ? "would lie for you"
    : n >= 55
      ? "likes you"
      : n >= 40
        ? "hasn’t decided about you"
        : n >= 20
          ? "is being polite"
          : "crosses the road";

const pages: Record<string, Page> = {
  home: (s, add) => {
    const f = s.fashion;
    if (!f) {
      add("go:model", "Stand in the clothes");
      add("go:sew", "Make the clothes");
      return [
        "Fashion",
        "There are two ways in. You can stand in the clothes or you can make them, and people have done both. Keep your day job. Everybody does, and nobody says so.",
      ];
    }
    if (f.end) {
      add("again", "Get the scissors out again");
      return ["Fashion", fashionNotice(s)!];
    }
    add("go:model", "Modelling");
    if (f.label) add("go:label", titled(s, f.label));
    else add("go:sew", "Sewing");
    add("go:who", "Who’s who");
    add("go:ways", "Ways out");
    const now = [
      f.label
        ? `You run ${titled(s, f.label)}.`
        : f.place
          ? `You sew at ${places[f.place]}.`
          : "",
      f.model?.on
        ? f.model.agency === "none"
          ? "You model when somebody asks."
          : `You’re on the books at ${f.model.agency === "larch" ? "Larch and Daughter" : "Glass Models"}.`
        : "",
      nameLost(f)
        ? "The Ostrander Group owns your name, for anything with a hem."
        : "",
    ].filter(Boolean);
    return [
      "Fashion",
      `${now.join(" ") || "You’re between seasons."} Name ${f.name} · craft ${f.craft}.`,
    ];
  },
  model: (s, add) => {
    const f = s.fashion,
      m = f?.model,
      on = m?.on ? m : undefined;
    const worked = m?.last === s.age;
    if (!worked)
      for (const [key, j] of Object.entries(jobs(s)))
        add(
          "job:" + key,
          [
            j.name,
            j.odds === undefined ? "" : j.odds + "%",
            "earn " + money(j.pay),
          ]
            .filter(Boolean)
            .join(" · "),
          { energy: j.energy },
        );
    add("go:agency", "Agencies");
    if (on) add("go:rules", "What you won’t do");
    if (!on)
      return [
        "Modelling",
        m
          ? "You’ve stopped. They’d still have you. One job and you’re back."
          : "You stand very still and somebody else’s shirt looks better. One job a year. Most people get told no, in a corridor, and it’s hardly ever about them.",
      ];
    return [
      "Modelling",
      `Book ${on.book} · name ${f!.name}. ${
        worked
          ? "You’ve worked this year."
          : "Pick one job this year. A fuller book gets you better ones."
      }${s.age >= 32 && s.age < 45 ? " The phone rings less than it did. It starts again at 45." : ""}${
        on.agency === "glass"
          ? ` You owe Glass Models ${money(on.debt)}. They’ve told you not to worry, in writing.`
          : on.agency === "none"
            ? " The shows only ring agencies."
            : ""
      }`,
    ];
  },
  agency: (s, add) => {
    const f = s.fashion,
      m = f?.model,
      on = m?.on ? m.agency : "none",
      c = cast(s);
    if (on === "none") {
      if (m?.asked !== s.age)
        add("larch", `Larch and Daughter · ${larchOdds(f)}%`, { energy: 5 });
      add("glass", "Glass Models · 100%");
      return [
        "Agencies",
        `${c.agent} runs Larch and Daughter. It takes 15% and nearly nobody. ${c.glass} runs Glass Models. It takes 40% and anybody at all, and there’s a small charge for photographs.`,
      ];
    }
    if (on === "larch") {
      add("drop", "Leave Larch and Daughter");
      return [
        "Agencies",
        `You’re with ${c.agent}, who takes 15% and answers the phone. ${first(c.agent)} ${feel(f!.ties.agent)}.`,
      ];
    }
    add("payoff", "Pay them off and leave", { cash: m!.debt });
    add("bolt", "Just go · they keep your photographs · book −20");
    return [
      "Agencies",
      `You’re with ${c.glass}, who takes 40%. You owe ${money(m!.debt)}, and it grows. Some of it is for the chair you sat on while they worked it out.`,
    ];
  },
  rules: (s, add) => {
    const m = s.fashion?.model;
    if (!m?.on) return null;
    for (const key of Object.keys(rules) as Rule[])
      add("rule:" + key, (m.rules.includes(key) ? "Stop: " : "") + rules[key]);
    return [
      "What you won’t do",
      "You can put it on a card and hand it over first. Each rule costs you 3% on every job. The jobs that you lose are the ones you’d have told people about for years.",
    ];
  },
  sew: (s, add) => {
    const f = s.fashion;
    if (f?.label) return null;
    const p = f?.place;
    if (p && f!.sewn !== s.age) {
      add(
        "work",
        {
          stall: "Work the market stall",
          shop: "Take in other people’s trousers",
          house: `Pin hems for ${cast(s).sant}`,
        }[p] + ` · craft +${gains[p]} · earn ${money(wages(f!, p))}`,
        { energy: 15 },
      );
      add("own", "Make something of your own · craft +11", {
        cash: 300,
        energy: 20,
      });
    }
    add("go:place", p ? "Work somewhere else" : "Find a machine");
    add("go:found", "Start your own label", {}, !!f && f.craft >= 35);
    return [
      "Sewing",
      !p
        ? "You’ll need a machine, and somebody to tell you that you’re holding it wrong."
        : `You’re at ${places[p]}. Craft ${f!.craft} · name ${f!.name}. ${
            f!.sewn === s.age
              ? "You’ve done your year’s sewing."
              : "One big effort a year."
          } ${f!.craft < 35 ? "At 35 craft you could open your own label." : "You could open your own label."}`,
    ];
  },
  place: (s, add) => {
    const f = s.fashion,
      free = f?.sewn !== s.age;
    if (f?.label) return null;
    add(
      "place:stall",
      `A market stall${!f?.place && served(s) ? " · you learnt on mailbags" : ""}`,
      { cash: 250, energy: 10 },
      free && f?.place !== "stall",
    );
    add(
      "place:shop",
      "Minute Hems, alterations",
      { energy: 10 },
      free && f?.place !== "shop",
    );
    add(
      "place:house",
      `The House of Sant · ${houseOdds(f)}%`,
      { energy: 10 },
      free && f?.place !== "house",
    );
    return [
      "Find a machine",
      free
        ? "The stall pays by the sale. Minute Hems is steady, and smells of steam. The House of Sant pays almost nothing and teaches you the most. It likes people who can already sew, or who it’s seen in a coat."
        : "You’ve done your year’s sewing. Ask again after your birthday.",
    ];
  },
  found: (s, add) => {
    const f = s.fashion;
    if (!f || f.label || f.craft < 35 || f.end) return null;
    const c = cast(s);
    const main: Title = nameLost(f) ? "nobody" : "own";
    const options: [Title, string][] = [
      [main, main === "own" ? s.name : "Nobody in Particular"],
      ["button", "Third Button"],
    ];
    for (const [id, name] of options) {
      add(`open:${id}:alone`, `Call it ${name}`, {
        cash: foundCost,
        energy: 15,
      });
      add(
        `open:${id}:with`,
        `Call it ${name} · ${first(c.partner)} pays and keeps 40%`,
        { energy: 15 },
        canPartner(s),
      );
    }
    return [
      "Your own label",
      `${canPartner(s) ? `${c.partner} has offered to put the money up and do the books. ` : ""}${
        main === "own"
          ? "Your own name is worth more if you ever sell it. You’d have to sell it, though."
          : "You can’t use your own name. It’s on a car mat."
      }`,
    ];
  },
  label: (s, add) => {
    const f = s.fashion,
      l = f?.label;
    if (!f || !l) return null;
    const done = l.last?.age === s.age;
    if (!done) add("go:rail", "This year’s collection");
    add(
      "cut",
      "A year at the cutting table · craft +9",
      { energy: 15 },
      f.sewn !== s.age,
    );
    add("go:factory", "Who sews it");
    if (l.partner) add("go:partner", cast(s).partner);
    return [
      titled(s, l),
      `Name ${f.name} · craft ${f.craft} · hits ${l.hits} of ${l.seasons}. Rent and wages take ${money(overhead(f))} a year.${
        l.owing
          ? " You’re in debt. Be above zero by your birthday or you’ll lose the label."
          : done
            ? " The collection’s out."
            : " People forget you if you skip a year."
      }`,
    ];
  },
  factory: (s, add) => {
    const l = s.fashion?.label;
    if (!l) return null;
    for (const [id, [name, about]] of Object.entries(factories))
      add("factory:" + id, `${name} · ${about}`, {}, l.factory !== id);
    return [
      "Who sews it",
      `${factories[l.factory][0]} sews for you now. What you pay goes into every collection, and so does where it was made.`,
    ];
  },
  partner: (s, add) => {
    const f = s.fashion,
      p = f?.label?.partner;
    if (!f || !p) return null;
    const c = cast(s);
    const open = did(s, "ledger") === undefined;
    add(
      "books",
      "Go through the books",
      { energy: 10 },
      open && p.checked !== s.age,
    );
    add("buyout", "Buy back the 40%", { cash: buyOut(f) });
    return [
      c.partner,
      `${c.partner} put the money up, does the books and keeps 40%. ${first(c.partner)} ${feel(f.ties.partner)}. ${
        open
          ? "You’ve never quite followed the bit about thread. Looking will annoy anybody honest."
          : "You both know about the thread, and the buttons."
      }`,
    ];
  },
  rail: (s, add) => {
    const f = s.fashion,
      l = f?.label;
    if (!f || !l || l.last?.age === s.age) return null;
    const c = cast(s);
    for (const way of ways)
      add(
        "go:run-" + way,
        way === "own"
          ? `Ignore all of that · ${wayOdds(f, way)}%`
          : way === "copy"
            ? `Copy ${first(c.rival)} · ${wayOdds(f, way)}%`
            : looks[way][0],
      );
    const seen = looks[street(s)][1];
    return [
      "This year’s collection",
      muse(s)
        ? `${c.muse} has looked out of the window. It’s going to be ${looks[wanted(s)][1]}. ${first(c.muse)} hasn’t been wrong yet.`
        : `On the bus this morning it was all ${seen}. The bus is right about two years in three.`,
    ];
  },
  who: (s) => {
    const f = s.fashion;
    if (!f) return null;
    const c = cast(s);
    const met: [boolean, string, number][] = [
      [f.model?.agency === "larch", c.agent, f.ties.agent],
      [
        did(s, "stairs") !== undefined || did(s, "copy") !== undefined,
        c.rival,
        f.ties.rival,
      ],
      [did(s, "seams") !== undefined || !!f.label, c.cutter, f.ties.cutter],
      [!!f.label || did(s, "review") !== undefined, c.critic, f.ties.critic],
      [!!f.label?.partner, c.partner, f.ties.partner],
      [
        did(s, "ask") !== undefined || did(s, "lunch") !== undefined,
        c.muse,
        f.ties.muse,
      ],
    ];
    const lines = met
      .filter(([known]) => known)
      .map(([, name, n]) => `${name} ${feel(n)}.`);
    return [
      "Who’s who",
      lines.join(" ") ||
        "Nobody knows you yet. It’s the last time it’ll be this quiet.",
    ];
  },
  ways: (s, add) => {
    const f = s.fashion;
    if (!f || f.end) return null;
    const l = f.label,
      c = cast(s);
    if (l) {
      add(
        "go:sell",
        `Sell ${titled(s, l)} · ${money(price(s))}`,
        {},
        f.name >= 35 && l.seasons >= 2,
      );
      add(
        "give",
        `Give it to ${first(c.cutter)} and the workroom`,
        {},
        f.ties.cutter >= 65 && l.seasons >= 5,
      );
      add(
        "museum",
        "Give the best coat to the museum, and stop",
        {},
        s.age >= 55 && f.name >= 70,
      );
      add("shut", `Close ${titled(s, l)}`);
    } else add("quiet", "Put the scissors away");
    if (nameLost(f)) {
      add(
        "buyback",
        `Buy your name back · ${money(backPrice(s))}`,
        { cash: backPrice(s) },
        s.age >= f.sold!.age + 3,
      );
      add(
        "fakes",
        `Make fakes of your own coats for ${first(c.fake)}`,
        {},
        !l && s.age >= f.sold!.age + 3,
      );
    }
    if (f.model?.on) {
      if (s.age >= 50 && f.model.book >= 30)
        add("lastwalk", "One last walk, and stop modelling", { energy: 10 });
      else add("unmodel", "Stop modelling");
    }
    return [
      "Ways out",
      nameLost(f)
        ? `Ostrander wants less for your name every year, because there’s less of it. They’ll talk three years after the sale. Today it’s ${money(backPrice(s))}.`
        : l
          ? "A label can be sold, shut, given away or run into the ground. It helps to choose."
          : "You can stop. The machine will look at you for a while.",
    ];
  },
  sell: (s, add) => {
    const f = s.fashion,
      l = f?.label;
    if (!f || !l || f.name < 35 || l.seasons < 2) return null;
    const get = Math.round(price(s) * (l.partner ? 0.6 : 1));
    add("sell", `Sign it · earn ${money(get)}`);
    return [
      "The Ostrander Group",
      `${l.title === "own" ? `They’ll own “${s.name}” for anything with a hem. You won’t be able to put it on a shirt, a cushion or a tea towel. You can ask for it back in three years, at whatever it costs by then.` : "They get the label and the mannequins. You keep your name, and your hands."}${l.partner ? ` ${cast(s).partner} gets 40%.` : ""}`,
    ];
  },
};
const parents: Record<string, string> = {
  agency: "model",
  rules: "model",
  place: "sew",
  found: "sew",
  factory: "label",
  partner: "label",
  rail: "label",
  sell: "ways",
};
const larchOdds = (f?: Fashion) =>
  percent(18 + (f?.model?.book ?? 0) + (f?.name ?? 0) / 4);

export function fashionPlan(s: Life, page = "home"): Choice | null {
  const options: Record<string, string> = {};
  const add: Add = (id, label, cost = {}, ok = true) => {
    const { cash = 0, energy = 0 } = cost;
    if (!ok || (cash > 0 && cash > s.cash) || energy > s.energy) return;
    options["fashion:" + id] = [
      label,
      cash > 0 ? money(cash) : "",
      energy ? energy + " energy" : "",
    ]
      .filter(Boolean)
      .join(" · ");
  };
  let back = parents[page] ?? "home";
  let found: [string, string] | null = null;
  const way = page.startsWith("run-") ? (page.slice(4) as Way) : undefined;
  if (way && ways.includes(way)) {
    const f = s.fashion,
      l = f?.label;
    if (!f || !l || l.last?.age === s.age) return null;
    back = "rail";
    for (const size of Object.keys(runs) as Size[]) {
      const { cost, hit } = sums(f, way, size);
      add(
        `make:${way}:${size}`,
        `${runs[size][0]} · worth ${money(hit)} if it lands`,
        { cash: cost, energy: runs[size][2] },
        size !== "show" || l.seasons >= 1,
      );
    }
    found = [
      named(way, cast(s).rival),
      `${
        way === "own"
          ? "If this works, other people will be copying you by June. If it doesn’t, they won’t."
          : way === "copy"
            ? `${cast(s).rival} will notice. So may ${cast(s).critic}.`
            : "If it isn’t what people want, you’ll get back about half of what an ordinary factory costs."
      }${l.seasons ? " A show brings the critic." : " You can put on a show once you’ve sold one collection."}`,
    ];
  } else if (Object.hasOwn(pages, page)) found = pages[page](s, add);
  if (!found) return null;
  if (page === "home") options["fashion:close"] = "Back to life";
  else options["fashion:go:" + back] = "Back";
  return { title: found[0], text: found[1], options };
}

const open = (s: Life, page: string) => {
  s.choice = fashionPlan(s, page) ?? fashionPlan(s);
};
// The button was there, and it could be afforded.
export function choose(s: Life, id: string): boolean {
  const [, key, arg, more] = id.split(":");
  const c = cast(s);
  if (key === "close") return true;
  if (key === "go") {
    open(s, arg);
    return true;
  }
  if (key === "job") {
    const f = begin(s);
    const fresh = !f.model;
    const m = (f.model ??= blank());
    if (!m.on) m.on = true;
    const j = jobs(s)[arg];
    const won = j.odds === undefined || chance(s, "job:" + arg) < j.odds;
    s.energy -= j.energy;
    m.last = s.age;
    if (won) s.cash += j.pay;
    const line = won ? j.win() : j.lose!();
    note(
      s,
      (fresh ? "You went to be looked at for money. " : "") +
        line +
        (won ? ` You were paid ${money(j.pay)}.` : ""),
      won ? 3 : -1,
    );
    return true;
  }
  if (key === "larch" || key === "glass") {
    const f = begin(s);
    const was = f.model;
    const ok = key === "glass" || chance(s, "larch") < larchOdds(f);
    const m = (f.model ??= blank());
    if (ok && !m.on) m.on = true;
    if (key === "glass") {
      m.agency = "glass";
      m.debt = Math.max(m.debt, 900);
      note(
        s,
        `${c.glass} signed you before you’d sat down. There were photographs. They’re $900, and you’re not to think about it until you’re famous.`,
      );
      return true;
    }
    s.energy -= 5;
    m.asked = s.age;
    if (ok) {
      m.agency = "larch";
      m.debt = 0;
      f.ties.agent = clamp(f.ties.agent + 5);
      note(
        s,
        `${c.agent} looked at you over their glasses and then without them. “You’ll do,” they said. Two people in the office stood up.`,
        5,
      );
    } else {
      if (!was) m.on = true;
      note(
        s,
        `${c.agent} said no, and told you why, and lent you an umbrella. Nobody else has ever told you why.`,
        -1,
      );
    }
    return true;
  }
  if (key === "place") {
    const f = begin(s);
    const place = arg as Place;
    const ok = place !== "house" || chance(s, "sant") < houseOdds(f);
    const firstTime = !f.place;
    s.energy -= 10;
    if (place === "stall") s.cash -= 250;
    f.sewn = s.age;
    if (!ok) {
      note(
        s,
        `${c.sant} looked at your sewing and asked if somebody had been unkind to you. You can try again next year.`,
        -2,
      );
      return true;
    }
    f.place = place;
    if (firstTime) f.craft = clamp(f.craft + (served(s) ? 18 : 6));
    note(
      s,
      {
        stall: served(s)
          ? "You bought a sewing machine off a man with no questions and set up on the market. You’d learnt on mailbags. Nobody’s handles ever come off."
          : "You bought a second-hand machine and a pitch on the market, between the eggs and a man who sells one kind of brush.",
        shop: "You got a job at Minute Hems. It’s never been a minute. There’s a sign about it.",
        house: `${c.sant} has taken you on. You’ve been given a pincushion, and somebody to be frightened of.`,
      }[place],
      3,
    );
    return true;
  }
  const f = s.fashion;
  if (!f) return false;
  const m = f.model,
    l = f.label;
  switch (key) {
    case "again":
      delete f.end;
      note(
        s,
        "You got the scissors out of the drawer. They still know you.",
        3,
      );
      open(s, "home");
      return true;
    case "rule": {
      const rule = arg as Rule;
      const had = m!.rules.includes(rule);
      m!.rules = had ? m!.rules.filter((r) => r !== rule) : [...m!.rules, rule];
      open(s, "rules");
      return true;
    }
    case "drop":
    case "payoff":
    case "bolt": {
      if (key === "payoff") s.cash -= m!.debt;
      if (key === "bolt") books(m!, -20);
      if (key === "drop") f.ties.agent = clamp(f.ties.agent - 15);
      m!.agency = "none";
      m!.debt = 0;
      note(
        s,
        {
          drop: `You told ${c.agent} that you were leaving. They said that they’d keep your umbrella.`,
          payoff: `You paid ${c.glass} what you owed. They counted it and asked about the pen you’d signed with.`,
          bolt: `You left ${c.glass} by the back stairs. Your photographs are still working there.`,
        }[key],
      );
      return true;
    }
    case "work": {
      const p = f.place!;
      const pay = wages(f, p);
      s.energy -= 15;
      s.cash += pay;
      f.sewn = s.age;
      f.craft = clamp(f.craft + gains[p]);
      if (p !== "shop") f.name = clamp(f.name + 2);
      note(
        s,
        {
          stall: pickLine(s, "stall", [
            "It rained on forty Saturdays. You sold more on those. People can’t browse in the rain.",
            "A woman brought a skirt back to tell you it was perfect. You waited for the rest of the sentence.",
            "The brush man has asked you to hem his awning. You’ve been paid in brushes.",
          ]),
          shop: pickLine(s, "shop", [
            "You took up eleven hundred pairs of trousers. Nobody in this town is the height they think.",
            "You found nine dollars, a love letter and a tooth in other people’s pockets. You gave them all back.",
            "A man brought in one trouser leg. He said that the other one was fine.",
          ]),
          house: pickLine(s, "house", [
            `You pinned hems on your knees from March to November. ${c.sant} has a very good view of the top of your head.`,
            "You sewed the same sleeve eighty times. On the eightieth nobody said anything. You went and stood in the corridor for a bit.",
            `${c.sant} threw a shoe. It wasn’t at you. You were told so afterwards.`,
          ]),
        }[p] + ` You earned ${money(pay)}.`,
      );
      return true;
    }
    case "own":
    case "cut":
      s.energy -= key === "own" ? 20 : 15;
      if (key === "own") s.cash -= 300;
      f.sewn = s.age;
      f.craft = clamp(f.craft + (key === "own" ? 11 : 9));
      if (key === "own") f.name = clamp(f.name + 4);
      else f.ties.cutter = clamp(f.ties.cutter + 5);
      note(
        s,
        key === "own"
          ? pickLine(s, "mine", [
              "You made a coat, from the beginning to the end. Somebody stopped you in the street to ask where you’d got it. You didn’t know how to say it.",
              "You made a jacket with eleven mistakes in it. You know where they all are. Nobody else has found more than four.",
              "You made a shirt out of a tent. It’s a good shirt. It sleeps two.",
            ])
          : `You cut next to ${c.cutter} all year. They’ve started handing you the good scissors without looking.`,
        3,
      );
      return true;
    case "open": {
      const alone = more === "alone";
      s.energy -= 15;
      if (alone) s.cash -= foundCost;
      f.label = {
        title: arg as Title,
        from: s.age,
        factory: "boyle",
        seasons: 0,
        hits: 0,
        owing: false,
        ...(alone ? {} : { partner: { from: s.age, skim: 0 } }),
      };
      if (!alone) f.ties.partner = 60;
      note(
        s,
        `You opened ${titled(s, f.label)}, in two rooms over a chip shop. Everything you make smells very slightly of vinegar.${alone ? "" : ` ${c.partner} brought a stapler.`}`,
        6,
      );
      return true;
    }
    case "factory":
      l!.factory = arg as Factory;
      open(s, "label");
      return true;
    case "make":
      collect(s, arg as Way, more as Size);
      return true;
    case "books": {
      const p = l!.partner!;
      s.energy -= 10;
      p.checked = s.age;
      if (fits(s, "ledger")) {
        s.choice = scenePage(s, "ledger");
        return true;
      }
      f.ties.partner = clamp(f.ties.partner - 20);
      if (!crooked(s) && f.ties.partner < 25) {
        delete l!.partner;
        note(
          s,
          `You went through the books again. They were perfect, again. ${c.partner} put the keys on top of them. “You can count those as well,” they said.`,
          -6,
        );
      } else
        note(
          s,
          `You went through the books all night. They add up. ${c.partner} came in at eight and saw what you’d been reading.`,
          -1,
        );
      return true;
    }
    case "buyout":
      s.cash -= buyOut(f);
      delete l!.partner;
      note(
        s,
        `You bought out ${c.partner}. They shook your hand and took the stapler.`,
        2,
      );
      return true;
    case "sell": {
      const full = price(s);
      const own = l!.title === "own";
      const get = Math.round(full * (l!.partner ? 0.6 : 1));
      s.cash += get;
      if (own) f.sold = { age: s.age, price: full };
      leave(s, own ? "sold" : "cashed", own ? -4 : 3);
      f.name = Math.floor(f.name / (own ? 4 : 2));
      note(
        s,
        own
          ? `${c.vess} gave you ${money(get)} and a pen. The pen had your name on it. He asked for it back.`
          : `${c.vess} gave you ${money(get)}. He asked what the third button was for. You said that it was for emergencies.`,
      );
      return true;
    }
    case "buyback": {
      const cost = backPrice(s);
      s.cash -= cost;
      f.sold!.back = s.age;
      f.name = clamp(f.name + 20);
      if (l) l.title = "own";
      note(
        s,
        `You bought your own name back for ${money(cost)}. It came in an envelope, with four thousand car mats. You signed for it. You were allowed to.`,
        14,
      );
      return true;
    }
    case "give":
      leave(s, "handed", 10);
      return true;
    case "shut":
      leave(s, "closed", -3);
      return true;
    case "museum":
    case "quiet":
      leave(s, key, 6);
      return true;
    case "fakes":
      s.cash += 9000;
      leave(s, "fakes", 12);
      note(
        s,
        `${c.fake} pays you in cash, on Saturdays. Ostrander’s lawyers bought one of yours to use as the real one.`,
      );
      return true;
    case "lastwalk":
      s.energy -= 10;
      f.name = clamp(f.name + 5);
      leave(s, "lastwalk", 9);
      return true;
    case "unmodel":
      leave(s, "modelled");
      return true;
  }
  return false;
}
