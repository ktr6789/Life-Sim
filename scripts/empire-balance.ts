// npx esbuild scripts/empire-balance.ts --bundle --platform=node --outfile=.balance.cjs
// node .balance.cjs
// Isolate company results
// from housing and unrelated birthday choices. Only "devoted" adds salary.
import { start, act } from "../src/life";
import { empireAction, empirePlan } from "../src/empire";
import { empireWorth } from "../src/empire/state";
import { empireYear } from "../src/empire/year";

const styles = {
  solo: ["cafe"],
  careful: ["cafe", "hire", "safety", "upgrade", "site"],
  expansion: [
    "code",
    "funded",
    "hire",
    "safety",
    "upgrade",
    "list",
    "rival",
    "site",
    "loan",
  ],
  chain: [
    "cafe",
    "hire",
    "upgrade",
    "safety",
    "list",
    "rival",
    "site",
    "funded",
    "loan",
  ],
  devoted: [
    "cafe",
    "hire",
    "upgrade",
    "safety",
    "list",
    "rival",
    "site",
    "funded",
    "fund",
  ],
};
const runs = 1000;
for (const [style, priority] of Object.entries(styles)) {
  let failed = 0,
    small = 0,
    listed = 0,
    rich = 0;
  for (let seed = 1; seed <= runs; seed++) {
    const s = act(start(seed, "Jo", 18), "food");
    s.age = 30;
    s.cash = 20000;
    let peak = 0,
      wealth = 0,
      publicOnce = false;
    for (; s.age < 60;) {
      const choose = (ids: string[]) => {
        const options = empirePlan(s).options;
        const id = ids.find((k) => "corp:" + k in options);
        empireAction(s, id ? "corp:" + id : Object.keys(options)[0]);
      };
      if (style === "devoted") s.cash += 10000;
      if (s.empire?.firm?.issue)
        choose([
          style === "devoted" ? "rescue" : "fold",
          "pay",
          "fight",
          "resist",
        ]);
      if (s.empire && !s.empire.firm) break;
      const current = s.empire?.firm;
      const reserve =
        style === "careful" &&
        current &&
        (current.cash < 15000 + current.sites * 10000 || current.sites >= 3);
      choose(
        reserve
          ? ["back"]
          : s.empire
            ? priority.slice(1).concat("back")
            : priority,
      );
      const f = s.empire?.firm;
      if (!f) break;
      publicOnce ||= f.stage === "listed";
      peak = Math.max(peak, f.sites);
      s.age++;
      empireYear(s);
      wealth = Math.max(wealth, s.cash + empireWorth(s));
    }
    if (
      s.empire?.history.some((t) => t.includes("bankruptcy")) ||
      s.empire?.firm?.issue === "broke"
    )
      failed++;
    if (peak <= 3) small++;
    if (publicOnce) listed++;
    if (wealth >= 10000000) rich++;
  }
  console.log({ style, runs, failed, small, listed, rich });
}
