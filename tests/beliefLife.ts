import { act, actions, netWorth, start, type Life } from "../src/life";
import type { Road } from "../src/belief/state";
import { mixStories } from "../src/storyMix";

// How somebody with that policy spends their one real effort a year, best first.
export const policies: Record<
  string,
  { road?: Road; acts: RegExp[]; says?: RegExp }
> = {
  keeper: { road: "flock", acts: [/step/, /help/, /speak/, /give/] },
  companion: { road: "cloister", acts: [/step/, /garden/, /wait/, /write/] },
  healer: { road: "stage", acts: [/full/, /night/, /sit/] },
  crook: {
    road: "stage",
    acts: [/full/, /take:lots/, /money/, /air/, /night/],
    says: /wear|look|plate|lorna|buy|sue|claim|louder/,
  },
  field: { road: "group", acts: [/step/, /serve/, /bring/] },
  prophet: { road: "own", acts: [/full/, /speak/, /pairs/, /soup/] },
  tyrant: {
    road: "own",
    acts: [/full/, /take:lots/, /money/, /pairs/, /speak/],
    says: /soon|again|move|zeal|throw|hold|fire|pay|knew/,
  },
  sceptic: { road: "against", acts: [/step/, /write/, /debate/] },
  private: { road: "quiet", acts: [/sink/] },
  nobody: { acts: [] },
};
export type Outcome = {
  policy: string;
  s: Life;
  scenes: number[];
  years: number;
  mood: number;
  most: number;
  jailed: boolean;
};
export function live(
  seed: number,
  policy: string,
  check?: (s: Life) => void,
): Outcome {
  const { road, acts, says } = policies[policy];
  let s = mixStories(act(start(seed, "Jo", 18), "food"));
  let n = seed * 7919 + policy.length * 31;
  const roll = () => {
    n = (Math.imul(n, 1103515245) + 12345) >>> 0;
    return n / 4294967296;
  };
  const begin = 24 + (seed % 14);
  const scenes: number[] = [];
  let years = 0;
  let mood = 0;
  let most = 0;
  let jailed = false;
  // Nobody drifts into a different life by accident in these runs.
  const never =
    /^(drift|pol|svc|hearth:begin|corp|reviewBudget|faith:do|faith:own|faith:poor)|baby:|crime:(join|run)/;
  const settle = () => {
    for (let i = 0; i < 30 && s.choice; i++) {
      const ids = Object.keys(s.choice.options);
      if (ids[0].startsWith("faith:ev:")) scenes.push(s.age);
      const mine = ids[0].startsWith("faith:ev:") && says;
      const likes = mine ? ids.filter((id) => says.test(id.split(":")[3])) : [];
      const open = ids.filter((id) => !never.test(id));
      const from = likes.length ? likes : open.length ? open : ids;
      const next = act(s, from[Math.floor(roll() * from.length)]);
      s = next === s ? { ...s, choice: null } : next;
    }
    s = { ...s, choice: null };
  };
  settle();
  while (s.age < s.end) {
    if (road && s.age >= begin && !s.belief?.past.length && !s.belief?.road) {
      // Savings and debts are somebody else’s story.
      s.cash = Math.max(s.cash, 3000);
      const path =
        road === "own"
          ? policy === "tyrant"
            ? [
                "faith:do:own",
                "faith:own:end",
                "faith:own:end:silence",
                "faith:own:end:silence:all",
              ]
            : [
                "faith:do:own",
                "faith:own:lost",
                "faith:own:lost:lunch",
                "faith:own:lost:lunch:tin",
              ]
          : road === "cloister"
            ? ["faith:do:join:cloister", "faith:poor:house"]
            : ["faith:do:join:" + road];
      let now = s;
      for (const id of ["faith", ...path]) {
        const open = now.choice?.options ?? actions(now);
        if (!Object.hasOwn(open, id)) break;
        now = act(now, id);
      }
      s = { ...now, choice: null };
    }
    if (road && s.belief?.road === road)
      for (const want of acts) {
        if (!actions(s).faith) break;
        const plan = act(s, "faith");
        const id = Object.keys(plan.choice!.options).find((k) => want.test(k));
        if (!id) continue;
        // One thing at a time, and not every year.
        if (id !== "faith:do:full" && roll() < 0.25) break;
        s = act(plan, id);
        const more = Object.keys(s.choice?.options ?? {}).find((k) =>
          acts.some((a) => a.test(k)),
        );
        if (more) s = act(s, more);
        s = { ...s, choice: null };
      }
    if (s.belief?.road || !road) {
      years++;
      mood += s.mood;
    }
    if (s.belief?.road) {
      most = Math.max(most, s.belief.crowd);
    }
    jailed ||= !!s.crime?.record.some((r) => r.kind === "fraud" && r.years);
    s.log = s.log.slice(-30);
    s = act(s, "age");
    settle();
    check?.(s);
  }
  return {
    policy,
    s,
    scenes,
    years,
    mood: years ? mood / years : 0,
    most,
    jailed,
  };
}
export const middle = (list: number[]) =>
  [...list].sort((a, b) => a - b)[Math.floor(list.length / 2)];
const topRank = (r: Outcome, road: Road) =>
  Math.max(
    r.s.belief?.road === road ? r.s.belief.rank : -1,
    ...(r.s.belief?.past ?? [])
      .filter((p) => p.road === road)
      .map((p) => p.rank),
  );
// How a group of lives with one policy turned out.
export function tally(policy: string, all: Outcome[]) {
  const { road } = policies[policy];
  const ends: Record<string, number> = {};
  const ranks: Record<number, number> = {};
  for (const r of all) {
    const own = r.s.belief?.past.find((p) => p.road === road);
    const how =
      own?.how ?? (road && r.s.belief?.road === road ? "for life" : "never");
    ends[how] = (ends[how] ?? 0) + 1;
    if (road) ranks[topRank(r, road)] = (ranks[topRank(r, road)] ?? 0) + 1;
  }
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  return {
    ends,
    ranks,
    years: middle(all.map((r) => r.years)),
    perYear:
      sum(all.map((r) => r.scenes.length)) /
      Math.max(1, sum(all.map((r) => r.years))),
    scenes: middle(all.map((r) => r.scenes.length)),
    mood: Math.round(middle(all.map((r) => r.mood))),
    worth: middle(all.map((r) => Math.round(netWorth(r.s)))),
    most: middle(all.map((r) => r.most)),
    jailed: all.filter((r) => r.jailed).length,
  };
}
