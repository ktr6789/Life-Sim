// How much money different kinds of life end up with. Plays whole lives through the real actions.
// npx esbuild scripts/money-balance.ts --bundle --platform=node --outfile=.balance.cjs
// node .balance.cjs            every style, 100 lives each
// node .balance.cjs worker 40  one style, 40 lives
// Delete .balance.cjs afterwards.
import { spawn } from "node:child_process";
import { act, netWorth, start, type Life } from "../src/life";
import { currentHousing } from "../src/relationships/shared";
import { mixStories, roll } from "../src/storyMix";

type Style = {
  // The answer to “What comes after school?”
  begin: (seed: number) => string;
  // Once a year, before the birthday. Return false to stop trying things.
  year?: (p: Player) => void;
  // Answers this kind of person gives, best first.
  says?: RegExp[];
};
const total = (s: Life) => netWorth(s) + (s.crime?.stash ?? 0);
const quiet =
  /(:back|:later|:keep|:no|:leave|:refuse|:pass|:defer|:decline|:wait|:quiet|:drop)$|^(rest|passFair|passLunch|advise|letter|keepPrivate|decline|transfer|wait|takeRepayment)$/;
// Nobody drifts into a new life by accident in these runs.
const never =
  /^(drift|corp|pol|svc:recruit|svc:leave|svc:quit|hearth:begin|city|unit:sell|reviewBudget|cancelMove|uni:withdraw)/;

class Player {
  constructor(
    public s: Life,
    public style: Style,
  ) {}
  do(id: string) {
    const next = act(this.s, id);
    const moved = next !== this.s;
    this.s = next;
    return moved;
  }
  // Opens a menu and picks from it, then closes whatever is still open.
  menu(id: string, ...picks: RegExp[]) {
    if (this.s.choice || !this.do(id)) return false;
    let done = false;
    for (const want of picks) {
      const key = Object.keys(this.s.choice?.options ?? {}).find((k) =>
        want.test(k),
      );
      if (!key) break;
      done = this.do(key);
    }
    this.settle();
    return done;
  }
  settle() {
    for (let i = 0; this.s.choice && i < 40; i++) this.answer(i);
    if (this.s.choice)
      throw Error(`Stuck at ${this.s.age} on ${this.s.choice.title}`);
  }
  answer(turn: number) {
    const all = Object.keys(this.s.choice!.options);
    // Nobody hands in their notice by accident either. Risky answers stay in.
    const leaving = (k: string) =>
      / · you (leave|lose) the job$/.test(this.s.choice!.options[k]);
    const keys =
      turn > 25 ? all : all.filter((k) => !never.test(k) && !leaving(k));
    const open = keys.length ? keys : all;
    // Short of money for the year. Cut back, move somewhere cheaper, then owe it.
    if (all.includes("reviewBudget")) {
      const home = ["life:trim", "together", "share", "stay", "studio"].find(
        (k) => all.includes(k),
      );
      this.do(home ?? (all.includes("temporary") ? "temporary" : all[0]));
      return;
    }
    for (const want of this.style.says ?? []) {
      const key = open.find((k) => want.test(k));
      if (key && this.do(key)) return;
    }
    const back = open.find((k) => quiet.test(k));
    const pick =
      back && turn % 3 === 0
        ? back
        : open[
            Math.floor(
              roll(this.s.seed, "answer:" + this.s.age + turn) * open.length,
            )
          ];
    if (!this.do(pick)) for (const k of all) if (this.do(k)) return;
  }
}
const train = (p: Player, to: number) => {
  if (p.s.skill < to) p.do("practice");
};
const climb = (p: Player) => {
  p.do("raise");
};
const team = (p: Player) =>
  p.menu("team", /^team:(share|mentor)$/) || p.menu("assignment", /cover/);
const buy = (p: Player) => p.menu("property", /^unit:buy$/);
// Love, a home and often a child, as most people try for.
function settleDown(p: Player) {
  const { s } = p;
  if (s.age < 22 || s.age > 45 || roll(s.seed, "single") < 0.3) return;
  if (!s.dating) {
    if (!p.do("date")) p.do("peer:chat");
    p.settle();
  } else if (s.age > 27 && roll(s.seed, "parent") < 0.6)
    p.menu("family", /^child:welcome$/);
}
const track = (seed: number) => ["trade", "tech", "food"][seed % 3];
const never18 = /^(crime:ev:refuse|crime:vic|habit:ev)/;

const styles: Record<string, Style> = {
  // Works at the café, never asks for anything and lets the years pass.
  cafe: { begin: () => "food", says: [/^studio$/, never18] },
  // Learns the job, asks for promotions, buys a flat, raises a family.
  worker: {
    begin: track,
    says: [/^studio$/, never18],
    year(p) {
      train(p, 65);
      if (p.s.age % 2) climb(p);
      settleDown(p);
      buy(p);
    },
  },
  // Works for the next job and puts the money away.
  driven: {
    begin: (seed) => (seed % 4 ? "tech" : "trade"),
    says: [/^studio$/, never18],
    year(p) {
      train(p, 100);
      climb(p);
      team(p);
      if (!p.s.portfolio?.auto) p.menu("invest", /^trade:auto$/);
      settleDown(p);
      buy(p);
      if (p.s.age % 6 === 0 && (p.s.mortgage ?? 1) === 0)
        for (let i = 0; i < 8 && p.s.cash > 40000; i++)
          if (!p.menu("invest", /^trade:fund$/)) break;
      if (p.s.mortgage && p.s.cash > p.s.mortgage + 30000)
        p.menu("property", /^unit:repay$/);
    },
  },
  criminal: {
    begin: () => "food",
    says: [
      /^studio$/,
      /^crime:ev:(drive|join|second|throne|bail|talk|other|lie)/,
      /^crime:go:.*:bold$/,
      /^crime:run:(give|surrender)/,
    ],
    year(p) {
      // Most take every job going. Some wait for the police to lose interest and save the money.
      const patient = roll(p.s.seed, "patient") < 0.3;
      if (patient && p.s.living?.style !== "careful")
        p.menu("life:style", /^life:set:careful$/);
      const wait = patient && (p.s.crime?.heat ?? 0) > 25;
      for (const job of [
        "van",
        "warehouse",
        "pills",
        "listing",
        "house",
        "car",
        "lift",
      ])
        if (
          !wait &&
          p.menu(
            "crime",
            new RegExp("^crime:plan:" + job),
            patient ? /^crime:go:.*:careful$/ : /^crime:go/,
          ) &&
          patient
        )
          break;
      for (const id of ["docks", "yard", "loans", "cards"])
        p.menu("crime", new RegExp("^crime:open:" + id));
      p.menu("crime", /^crime:money$/, /^crime:wash:live$/);
      p.menu("crime", /^crime:money$/, /^crime:wash:shop$/);
      p.do("apply");
    },
  },
  gambler: {
    begin: () => "food",
    says: [/^studio$/, /^habit:ev:work/],
    year(p) {
      if (p.s.age % 4 === 0) climb(p);
      train(p, 40);
      // One in four stops for good after a big enough night.
      const cashed = p.s.memories.includes("script:stopped");
      if (cashed || (p.s.cash > 150000 && roll(p.s.seed, "stops") < 0.25)) {
        if (!cashed) p.s.memories.push("script:stopped");
        p.menu("gamble", /^habit:help:gambling/);
        if (p.s.cash > 40000) p.menu("invest", /^trade:fund$/);
        buy(p);
        return;
      }
      if (roll(p.s.seed, "allin") < 0.4) p.menu("gamble", /^habit:bet:all$/);
      for (const bet of ["ticket", "races", "table", "slots"])
        p.menu("gamble", new RegExp("^habit:bet:" + bet));
      p.do("apply");
    },
  },
  // Works until there's enough to start something, then puts everything into it.
  founder: {
    begin: (seed) => (seed % 2 ? "tech" : "trade"),
    says: [/^studio$/, never18, /^corp:(rescue|pay|fight|resist)/],
    year(p) {
      train(p, 80);
      if (p.s.age % 2) climb(p);
      if (p.s.age < 25) return;
      if (p.s.empire?.firm) {
        for (const id of [
          "hire",
          "upgrade",
          "safety",
          "list",
          "rival",
          "site",
          "funded",
          "fund",
        ])
          if (p.menu("empire", new RegExp("^corp:" + id + "$"))) break;
      } else if (p.s.age < 60) p.menu("empire", /^corp:(cafe|build|code)$/);
    },
  },
  home: {
    begin: () => "hearth:stay",
    says: [/^stay$/, never18],
    year(p) {
      settleDown(p);
      p.menu("athome", /^hearth:open:side$/, /^hearth:side/);
      if (p.s.age % 3 === 0)
        p.menu("athome", /^hearth:open:money$/, /^hearth:(benefit|claim)/);
    },
  },
  uniform: {
    begin: () => "food",
    says: [/^studio$/, never18, /^svc:post:/],
    year(p) {
      if (p.s.age < 21) return;
      train(p, 80);
      p.menu("service", /^svc:exam$/);
      p.menu("service", /^svc:board$/);
      p.menu("service", /^svc:(train:drill|join|apply|civ)/);
      p.menu("service", /^svc:posts$/, /^svc:post:/);
      p.do("apply");
    },
  },
  politician: {
    begin: (seed) => (seed % 2 ? "trade" : "food"),
    says: [/^studio$/, never18, /^pol:(name|join|do|speech|stand|law|run)/],
    year(p) {
      train(p, 70);
      if (p.s.age % 2) climb(p);
      if (p.s.age < 25) return;
      p.menu("politics", /^pol:join:/);
      p.menu("politics", /^pol:laws$/, /^pol:law:/);
      p.menu("politics", /^pol:do:doors$/);
      p.menu("politics", /^pol:do:speech$/);
      p.menu("politics", /^pol:stand/);
      buy(p);
    },
  },
};
const ages = [25, 35, 50, 65];
function play(name: string, seed: number) {
  const style = styles[name];
  const p = new Player(mixStories(start(seed, "Jo", 18), undefined), style);
  p.do(style.begin(seed));
  p.settle();
  const worth: Record<string, number> = {};
  const ranks: number[] = [];
  let poor = 0,
    room = 0,
    last = 0;
  while (p.s.age < p.s.end) {
    // A birthday question gets its answer before the year’s plans.
    p.settle();
    style.year?.(p);
    p.settle();
    // Anyone who loses a job that year looks for another.
    if (p.s.job === "Unemployed") p.do("apply");
    const before = p.s.age;
    for (let i = 0; p.s.age === before && p.s.age < p.s.end; i++) {
      if (i > 60) throw Error(`${name} ${seed} can’t get past ${p.s.age}`);
      if (p.s.choice) p.answer(i);
      else p.do("age");
    }
    const { s } = p;
    // Every action copies the life, so a long journal makes a run three times slower.
    s.log = s.log.slice(-60);
    if (s.pay && s.age < 65 && s.rank > last)
      while (last < s.rank) ranks[++last] = s.age;
    if (s.cash < 0) poor++;
    if (currentHousing(s) === "temporary") room++;
    if (ages.includes(s.age)) worth[s.age] = total(s);
    if (s.age < s.end) worth.death = total(s);
  }
  return { worth, ranks, poor, room, final: p.s };
}
const at = (list: number[], share: number) =>
  [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * share)];
const short = (n: number | undefined) =>
  n === undefined
    ? "–"
    : Math.abs(n) >= 1e6
      ? (n / 1e6).toFixed(1) + "m"
      : Math.round(n / 1000) + "k";
function report(name: string, lives: number) {
  const runs = Array.from({ length: lives }, (_, i) => play(name, 1000 + i));
  const cells = [...ages.map(String), "death"].map((age) => {
    const list = runs.flatMap((r) => r.worth[age] ?? []);
    return [0.1, 0.5, 0.9].map((q) => short(at(list, q))).join(" / ");
  });
  const rungs = [1, 2, 3].map((r) => {
    const list = runs.flatMap((x) => x.ranks[r] ?? []);
    return list.length
      ? `${at(list, 0.5)} (${Math.round((100 * list.length) / lives)}%)`
      : "–";
  });
  const mean = (key: "poor" | "room") =>
    (runs.reduce((n, r) => n + r[key], 0) / lives).toFixed(1);
  const rich = runs.filter((r) => (r.worth[65] ?? 0) >= 250000).length;
  const broke = runs.filter((r) => (r.worth[65] ?? 0) < 5000).length;
  // Rich enough for “Filthy rich” to open, at any age.
  const wealthy = runs.filter((r) => r.final.rich).length;
  console.log(
    `| ${name} | ${cells.join(" | ")} | ${rungs.join(" · ")} | ${Math.round((100 * broke) / lives)}% | ${Math.round((100 * rich) / lives)}% | ${mean("poor")} | ${mean("room")} | ${Math.round((100 * wealthy) / lives)}% |`,
  );
}
const [only, count = "100"] = process.argv.slice(2);
if (only) report(only, Number(count));
else {
  console.log(
    "| Style | 25 | 35 | 50 | 65 | Death | Age at each promotion | Under $5k at 65 | Over $250k at 65 | Years in debt | Years in a room | Got filthy rich |\n" +
      "| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |",
  );
  // Four at a time keeps this near a minute without filling the memory.
  const queue = Object.keys(styles);
  const next = () => {
    const name = queue.shift();
    if (name)
      spawn(process.execPath, [process.argv[1], name], {
        stdio: "inherit",
      }).on("exit", next);
  };
  for (let i = 0; i < 4; i++) next();
}
