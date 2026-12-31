import { careers } from "../careers";
import type { Life } from "../life";
import { roll } from "../storyMix";
import { mentored } from "../team";
import { edge } from "../working/state";

// Years people usually spend in a role before the next one, by rank.
const usual = [7, 9, 10];
const base = [50, 38, 14];
const caps = [80, 65, 40];
// Anyone can ask a little early. It rarely works.
const early = 3;

// Keeps the date a role began. Losing a job and winning it back doesn’t restart the clock.
export function trackRole(s: Life) {
  const l = s.living;
  if (!l || (l.role?.track === s.track && l.role.rank === s.rank)) return;
  l.role = { track: s.track, rank: s.rank, since: s.age };
}
export function promotion(s: Life) {
  if (!s.living || !careers[s.track]?.[s.rank + 1]) return null;
  const role = s.living.role;
  const served =
    role?.track === s.track && role.rank === s.rank ? s.age - role.since : 0;
  const rank = Math.min(s.rank, usual.length - 1);
  const target = (s.rank + 1) * 20;
  const long = s.workload?.hours === 50;
  const lead =
    s.memories.includes(`assignment:cover:${s.track}:${s.rank}`) ||
    s.memories.includes(`assignment:teach:${s.track}:${s.rank}`);
  const years =
    usual[rank] -
    (mentored(s) ? 1 : 0) -
    (long ? 1 : 0) -
    (s.skill >= target + 20 ? 1 : 0);
  const wait = Math.max(0, years - served);
  // In some careers the person above you never leaves.
  const strong = s.skill >= 90 && mentored(s);
  const blocked =
    rank === 2 &&
    roll(s.seed, "life:ceiling:" + s.track) < (strong ? 0.25 : 0.6);
  const odds =
    base[rank] +
    Math.max(-40, Math.min(15, (s.skill - target) * 0.8)) +
    (mentored(s) ? 10 : 0) +
    (long ? 5 : 0) +
    (lead ? 5 : 0) +
    edge(s);
  return {
    years,
    served,
    wait,
    canAsk: wait <= early,
    blocked,
    odds: Math.round(
      Math.max(
        3,
        Math.min(caps[rank], odds) * (wait ? 0.25 : 1) * (blocked ? 0.15 : 1),
      ),
    ),
  };
}
export function promotionAdvice(s: Life) {
  const p = promotion(s);
  if (!p) return "";
  const time = (n: number) => n + (n === 1 ? " year" : " years");
  return (
    (p.wait
      ? `You’ve done ${time(p.served)} in this role. Someone like you usually does ${p.years} before the next one. `
      : "You’ve done your time in this role. ") +
    (p.canAsk
      ? `Asking now has about a ${p.odds}% chance.`
      : `You can ask in ${time(p.wait - early)}.`) +
    (p.blocked && p.canAsk
      ? " The person above you loves the job and is never ill."
      : "") +
    (s.skill < (s.rank + 1) * 20
      ? ` Reaching ${(s.rank + 1) * 20} skills would help.`
      : "")
  );
}
