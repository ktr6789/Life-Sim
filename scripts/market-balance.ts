// What playing the markets does to $20,000 over forty years, against leaving it in the Harbour Fund.
// npx esbuild scripts/market-balance.ts --bundle --platform=node --outfile=.balance.cjs
// node .balance.cjs          the betting alone, 1,000 lives of each kind of player
// node .balance.cjs lives    whole lives through the real actions, with clients, scenes and endings
// node .balance.cjs lives careful 30   one kind of player, thirty lives
// Delete .balance.cjs afterwards.
import { act, actions, netWorth, start, type Life } from "../src/life";
import { mixStories, roll } from "../src/storyMix";
import { exchange } from "../src/invest";
import { board, homesReady, lean, outcome } from "../src/market/prices";
import { items } from "../src/market/items";
import { ends, type Bet, type Market } from "../src/market/state";

const at = (list: number[], p: number) =>
  [...list].sort((a, b) => a - b)[Math.floor((list.length - 1) * p)];
const show = (list: number[]) =>
  [0.1, 0.25, 0.5, 0.75, 0.9]
    .map((p) => Math.round(at(list, p)).toLocaleString("en-AU").padStart(9))
    .join(" ") +
  "  mean " +
  Math.round(list.reduce((a, b) => a + b, 0) / list.length).toLocaleString(
    "en-AU",
  );
const fundPrice = (s: Life) =>
  Number(
    /Fund · \d+ at \$([\d,]+)/.exec(exchange(s).text)![1].replace(/,/g, ""),
  );

type Chosen = Pick<Bet, "id" | "side" | "share" | "lev">;
const players: Record<string, (s: Life, m: Market) => Chosen[]> = {
  // Reads the facts, looks into one a year and bets a third when they agree, a tenth when they lean.
  careful: (s, m) => {
    const list = board(s, m);
    const unsure = list.find(
      (id) => id !== "homes" && Math.abs(lean(s, id, s.age, false)) < 2,
    );
    return list.flatMap((id): Chosen[] => {
      if (id === "homes")
        return homesReady(s, s.age)
          ? [{ id, side: -1, share: 10, lev: 1 }]
          : [];
      const n = lean(s, id, s.age, id === unsure);
      if (!n) return [];
      return [
        {
          id,
          side: n > 0 ? 1 : -1,
          share: Math.abs(n) > 1 && items[id].kind !== "craze" ? 33 : 10,
          lev: 1,
        },
      ];
    });
  },
  // The same reading, with borrowed money.
  bold: (s, m) =>
    players.careful(s, m).map((b) => ({ ...b, lev: b.id === "homes" ? 1 : 3 })),
  // Buys whatever’s going, a third at a time.
  careless: (s, m) =>
    board(s, m)
      .filter((id) => id !== "homes")
      .slice(0, 3)
      .map((id) => ({ id, side: 1, share: 33, lev: 1 })),
  // A coin decides, with everything, on the first thing seen.
  reckless: (s, m) =>
    [
      {
        id: board(s, m)[0],
        side: roll(s.seed + s.age, "coin") < 0.5 ? 1 : -1,
        share: 100,
        lev: roll(s.seed + s.age, "lev") < 0.5 ? 3 : 1,
      } as Chosen,
    ].filter((b) => b.id !== "homes"),
};
function betting() {
  const seeds = Number(process.argv[3] ?? 1000);
  const save: number[] = [];
  const result: Record<string, number[]> = {};
  // Years that lost money, and the worst fall from a high point.
  const bad: Record<string, number[]> = {};
  const fall: Record<string, number[]> = {};
  for (let seed = 1; seed <= seeds; seed++) {
    const s = {
      ...start(seed * 7919, "Jo", 18),
      portfolio: { fund: 1, firm: 0, auto: false, paid: 0, received: 0 },
      track: "food",
    };
    const m = { from: 0, way: "room" } as Market;
    const buy = fundPrice({ ...s, age: 25 });
    save.push((20000 * fundPrice({ ...s, age: 65 })) / buy);
    for (const [name, play] of Object.entries(players)) {
      let pot = 20000;
      let lost = 0,
        high = pot,
        worst = 0;
      for (let age = 25; age < 65 && pot > 100; age++) {
        const now = { ...s, age };
        let gain = 0;
        for (const b of play(now, m)) {
          const stake = Math.min(250000, Math.floor((pot * b.share) / 100));
          gain += Math.trunc(
            (stake * outcome(s, { ...b, age, stake }).ratio) / 10000,
          );
        }
        pot = Math.max(0, pot + gain);
        if (gain < 0) lost++;
        high = Math.max(high, pot);
        worst = Math.max(worst, 1 - pot / high);
      }
      (result[name] ??= []).push(pot);
      (bad[name] ??= []).push(lost / 40);
      (fall[name] ??= []).push(worst);
    }
  }
  console.log("$20,000 from 25 to 65".padEnd(24), "10%, 25%, 50%, 75%, 90%");
  console.log("Harbour Fund".padEnd(24), show(save));
  for (const [name, list] of Object.entries(result))
    console.log(
      name.padEnd(24),
      show(list),
      `· below $20,000 ${Math.round((100 * list.filter((n) => n < 20000).length) / seeds)}%`,
      `· beats the fund ${Math.round((100 * list.filter((n, i) => n > save[i]).length) / seeds)}%`,
      `· losing years ${Math.round(100 * at(bad[name], 0.5))}% · worst fall ${Math.round(100 * at(fall[name], 0.5))}%`,
    );
  // Luck is what’s left when a careless player happens to be right.
  console.log(
    "Luckiest 5% of careless".padEnd(24),
    show(result.careless.filter((n) => n >= at(result.careless, 0.95))),
  );
}

function lives() {
  const quiet =
    /(:back|:later|:keep|:no|:leave|:refuse|:pass|:defer|:decline|:wait|:quiet|:drop|:close)$|^(rest|passFair|passLunch|advise|letter|keepPrivate|decline|transfer|wait|takeRepayment)$/;
  const never =
    /^(drift|corp|svc:|hearth:begin|city|unit:sell|cancelMove|land:do)/;
  const seeds = Number(process.argv[4] ?? 30);
  for (const kind of process.argv[3]?.split(",") ?? [
    "none",
    "fund",
    "careful",
    "careless",
  ]) {
    const worth: number[] = [];
    const over: Record<string, number> = {};
    let years = 0,
      mine = 0,
      after = 0,
      blocked = 0,
      fund = 0;
    for (
      let seed = 1 + Number(process.argv[5] ?? 0);
      seed <= seeds + Number(process.argv[5] ?? 0);
      seed++
    ) {
      let s: Life = act(mixStories(start(seed * 104729, "Jo", 18)), "food");
      const settle = () => {
        for (let i = 0; s.choice && i < 40; i++) {
          const all = Object.keys(s.choice.options);
          const home = [
            "life:trim",
            "together",
            "share",
            "stay",
            "studio",
            "temporary",
          ].find((k) => all.includes(k));
          const open = all.filter((k) => !never.test(k));
          const list = open.length ? open : all;
          const want = all.includes("reviewBudget")
            ? home
            : kind === "careful"
              ? list.find((k) =>
                  /^market:ev:.*:(pay|walk|tell|no|report|visit|show|give|hire|teach|dull|money)$/.test(
                    k,
                  ),
                )
              : undefined;
          const pick =
            want ??
            list.find((k) => quiet.test(k)) ??
            list[Math.floor(roll(seed, `a:${s.age}:${i}`) * list.length)];
          const next = act(s, pick);
          if (next === s)
            for (const k of all) {
              const n = act(s, k);
              if (n !== s) {
                s = n;
                break;
              }
            }
          else s = next;
        }
      };
      settle();
      while (s.age < Math.min(66, s.end)) {
        if (kind === "fund" && s.age >= 22 && !s.portfolio?.auto) {
          s = act(act(act(s, "invest"), "trade:auto"), "trade:back");
        }
        if (
          kind.startsWith("care") &&
          s.age >= 22 &&
          actions(s)["market:home"]
        ) {
          s = act(s, "market:home");
          if (!s.market)
            s = act(
              s,
              Object.keys(s.choice!.options).find(
                (k) => k === "market:start:room",
              ) ?? "market:close",
            );
          else if (s.choice?.options["market:put:1000"] && s.age % 1 === 0)
            s = act(s, "market:put:1000");
          if (s.market && s.choice?.options["market:close"]) {
            for (const r of ["market:rank:1", "market:rank:2"])
              if (s.choice?.options[r]) s = act(s, r);
            for (const b of players[kind](s, s.market!)) {
              const side = b.side > 0 ? "up" : "down";
              const size = b.share === 33 ? "third" : "little";
              for (const id of [
                `market:see:${b.id}`,
                `market:side:${b.id}:${side}`,
                `market:bet:${b.id}:${side}:${size}:1`,
              ]) {
                const n = act(s, id);
                if (n === s) blocked++;
                s = n;
              }
              if (!s.choice?.options["market:close"]) s = act(s, "market:home");
              if (!s.choice?.options["market:close"]) break;
            }
          }
          for (let i = 0; s.choice && i < 5; i++)
            s = act(
              s,
              s.choice.options["market:close"] ? "market:close" : "market:home",
            );
          settle();
        }
        if (s.job === "Unemployed" && actions(s).apply) {
          s = act(s, "apply");
          settle();
        }
        const was = s.age;
        for (let i = 0; s.age === was && i < 40; i++) {
          if (s.choice) settle();
          else s = act(s, "age");
        }
        if (s.age === was)
          throw Error(
            `Stuck · seed ${seed} at ${was} · ${s.choice?.title} · ${Object.keys(s.choice?.options ?? {})} · ${s.crime?.case?.kind}`,
          );
        years++;
        if (
          Object.keys(s.choice?.options ?? {}).some(
            (k) =>
              k.startsWith("market:") ||
              (s.market?.charged && k.startsWith("crime:law")),
          )
        )
          if (s.market!.end) after++;
          else mine++;
        settle();
        if (s.log.length > 90) s.log = s.log.slice(-60);
      }
      worth.push(netWorth(s));
      if (s.market?.rank === 2 || s.market?.deeds.some((d) => d.key === "fund"))
        fund++;
      const end = s.market
        ? s.market.end
          ? ends[s.market.end]
          : "still going"
        : "never";
      over[end] = (over[end] ?? 0) + 1;
    }
    console.log(
      kind.padEnd(10),
      show(worth),
      `· scenes ${mine} open and ${after} later in ${years} years · funds ${fund} · refused ${blocked}`,
      over,
    );
  }
}
if (process.argv[2] === "lives") lives();
else betting();
