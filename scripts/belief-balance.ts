// How lives of belief turn out. Plays whole lives through the real actions.
// npx esbuild scripts/belief-balance.ts --bundle --platform=node --outfile=.belief.cjs
// node .belief.cjs             every kind of believer, 25 lives each
// node .belief.cjs prophet 60  one kind, 60 lives
// Delete .belief.cjs afterwards.
import { live, policies, tally } from "../tests/beliefLife";

const [, , only, many = "25"] = process.argv;
for (const policy of only ? [only] : Object.keys(policies)) {
  const all = Array.from({ length: Number(many) }, (_, i) =>
    live(100 + i * 7, policy),
  );
  console.log(policy, JSON.stringify(tally(policy, all)));
}
