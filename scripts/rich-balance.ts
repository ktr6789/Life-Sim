// What great wealth does to itself. Plays the same rich lives in different ways and compares the ends.
// npx esbuild scripts/rich-balance.ts --bundle --platform=node --outfile=.rich.cjs
// node .rich.cjs 30     every way of being rich, 30 lives each
// Delete .rich.cjs afterwards. How many lives get rich at all is in money-balance.ts.
import { spawn } from "node:child_process";
import { act, netWorth, start, type Life } from "../src/life";
import { mixStories, roll } from "../src/storyMix";

const worth = (s: Life) => netWorth(s) + (s.crime?.stash ?? 0);
const calm =
  /(:back|:later|:keep|:no|:leave|:refuse|:pass|:defer|:decline|:wait|:quiet|:drop|:close)$/;
// Which menu the thing is in, and what to press there.
type Plan = [section: string, press: string][];
const buys = (...ids: string[]): Plan =>
  ids.map((id) => ["own", "rich:do:buy:" + id]);
const styles: Record<string, { once?: Plan; yearly?: Plan; greedy?: true }> = {
  // Leaves it in the bank and buys nothing.
  sits: {},
  house: { once: buys("house") },
  owner: {
    once: [
      ...buys("house", "yacht", "island", "art"),
      ["staff", "rich:do:hire:rooke"],
    ],
    yearly: [
      ["house", "rich:do:mend:house"],
      ["house", "rich:do:party"],
    ],
  },
  showoff: {
    once: [["way", "rich:do:way:showoff"], ...buys("yacht")],
    yearly: [["", "rich:do:bash"]],
  },
  // Does anything that leaves them with more than before, as often as they’re allowed.
  greedy: { greedy: true },
  // The same, with a boat to hire out.
  charter: {
    once: buys("yacht"),
    yearly: [["yacht", "rich:do:charter"]],
    greedy: true,
  },
};
const sections = ["own", "staff", "people", "power", "art", "yacht", "paper"];
function play(name: string, seed: number, cash: number) {
  const style = styles[name];
  let s = act(mixStories(start((seed * 2654435761) >>> 0, "Jo", 18)), "food");
  s.age = 40;
  s.end = Math.max(s.end, 75);
  s.choice = null;
  s.cash = cash;
  let scenes = 0,
    years = 0,
    earned = 0;
  const visit = (section: string, id: string) => {
    if (s.choice) return;
    let at = act(s, "rich:home");
    if (section) {
      if (["house", "yacht", "art", "paper"].includes(section))
        at = act(at, "rich:open:own");
      at = act(at, "rich:open:" + section);
    }
    const next = act(at, id);
    if (next !== at) s = next;
    s.choice = null;
  };
  const best = (from: Life, ids: string[]) =>
    ids
      .map((id) => ({ id, after: worth(act(from, id)) }))
      .sort((a, b) => b.after - a.after)[0];
  while (s.age < 75 && s.age < s.end) {
    const age = s.age;
    for (let i = 0; i < 60 && s.age === age; i++) {
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        const mine = ids[0]?.startsWith("rich:ev:");
        if (mine) scenes++;
        const before = worth(s);
        const id = mine
          ? style.greedy
            ? best(s, ids).id
            : ids[Math.floor(roll(seed, "pick" + s.age) * ids.length)]
          : (ids.find((k) => calm.test(k)) ??
            ids[Math.floor(roll(seed, "other" + s.age + i) * ids.length)]);
        const next = act(s, id);
        s = next === s ? act(s, ids[0]) : next;
        if (mine) earned += worth(s) - before;
        continue;
      }
      if (i < 30 && s.rich && !s.rich.end) {
        if (s.age === 41)
          for (const [at, id] of style.once ?? []) visit(at, id);
        for (const [at, id] of style.yearly ?? []) visit(at, id);
        if (style.greedy)
          for (const at of sections) {
            const open = ["yacht", "art", "paper"].includes(at)
              ? act(
                  act(act(s, "rich:home"), "rich:open:own"),
                  "rich:open:" + at,
                )
              : act(act(s, "rich:home"), "rich:open:" + at);
            const ids = Object.keys(open.choice?.options ?? {}).filter((k) =>
              k.startsWith("rich:do:"),
            );
            if (!ids.length) continue;
            const top = best(open, ids);
            if (top.after > worth(s)) s = act(open, top.id);
            s.choice = null;
          }
        i = 30;
      }
      s = act(s, "age");
    }
    if (s.age === age) break;
    if (s.rich) years++;
    s.log = s.log.slice(-60);
  }
  return {
    left: worth(s),
    age: s.age,
    scenes,
    years,
    earned,
    fell: !!s.rich?.fell,
  };
}
const mid = (list: number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const m = (n: number) => (n / 1e6).toFixed(2) + "m";
const [count = "30", only] = process.argv.slice(2);
if (only)
  for (const cash of [6e6, 2e7]) {
    const runs = Array.from({ length: +count }, (_, i) =>
      play(only, i + 1, cash),
    );
    const sum = (key: "scenes" | "years") =>
      runs.reduce((n, r) => n + r[key], 0);
    console.log(
      `| ${only} | ${m(cash)} | ${m(mid(runs.map((r) => r.left)))} | ${m(Math.max(...runs.map((r) => r.left)))} | ${Math.round((100 * runs.filter((r) => r.fell).length) / runs.length)}% | ${m(mid(runs.map((r) => r.earned)))} | ${(sum("scenes") / sum("years")).toFixed(2)} |`,
    );
  }
else {
  console.log(
    "| Way | At 40 | Middle at 75 | Best at 75 | Fell | Net from scenes | Scenes a year |\n| --- | --- | --- | --- | --- | --- | --- |",
  );
  const queue = Object.keys(styles);
  const next = () => {
    const name = queue.shift();
    if (name)
      spawn(process.execPath, [process.argv[1], count, name], {
        stdio: "inherit",
      }).on("exit", next);
  };
  next();
  next();
}
