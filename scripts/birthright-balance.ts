// npx esbuild scripts/birthright-balance.ts --bundle --platform=node --outfile=node_modules/.birthright.cjs
// node node_modules/.birthright.cjs
import { act, start } from "../src/life";
import { mixStories } from "../src/storyMix";
import { birthLabel, birthPlan, birthAction } from "../src/birthright";
import { families, type Kind } from "../src/birthright/state";
const strategies = {
  dutiful: [
    "help",
    "spare:1",
    "bury",
    "match",
    "pledge",
    "protect",
    "fight",
    "silent",
    "repair",
    "correct",
    "liquidate",
    "crown",
    "settle",
    "archive",
    "trust",
    "duty",
    "van",
    "name",
    "appeal",
    "sell",
  ],
  reckless: [
    "hide",
    "bury",
    "refuse",
    "separate",
    "exclusive",
    "fight",
    "speak",
    "decline",
    "ignore",
    "contest",
    "keep",
    "crown",
    "auction",
    "spend",
    "duty",
    "name",
    "back",
  ],
  leaves: [
    "hide",
    "leave",
    "abdicate",
    "privacy",
    "pass",
    "yield",
    "seal",
    "back",
  ],
};
for (const kind of Object.keys(families) as Kind[]) {
  if (process.argv[2] && process.argv[2] !== kind) continue;
  for (const [style, priority] of Object.entries(strategies)) {
    const totals: number[] = [];
    let scenes = 0,
      automatic = 0;
    for (let seed = 1; seed <= 100; seed++) {
      let s = mixStories(start(seed, "Jo"), undefined, kind);
      for (let i = 0; s.age < s.end; i++) {
        if (i > 500)
          throw Error(JSON.stringify([kind, style, seed, s.age, s.choice]));
        const prompted = !!s.choice;
        const menu = s.choice ?? (birthLabel(s) ? birthPlan(s) : undefined);
        const options = Object.keys(menu?.options ?? {});
        let id = options.includes("food") ? "food" : (options[0] ?? "age");
        if (id.startsWith("birth:")) {
          if (!options.includes("birth:back")) {
            scenes++;
            if (prompted) automatic++;
          }
          id =
            priority
              .map((k) => "birth:" + k)
              .find((k) => options.includes(k)) ??
            options[style === "reckless" ? options.length - 1 : 0];
          s.choice = null;
          if (!birthAction(s, id)) throw Error(id);
          continue;
        }
        s = act(s, id);
        // No later choice depends on retaining the full journal for this playtest.
        if (s.log.length > 25) s.log.splice(0, s.log.length - 25);
      }
      totals.push(s.cash);
    }
    totals.sort((a, b) => a - b);
    console.log(
      kind,
      style,
      scenes / 100,
      automatic / 100,
      totals[0],
      Math.round((totals[49] + totals[50]) / 2),
      totals[99],
    );
  }
}
