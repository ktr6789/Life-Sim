import type { ReactNode } from "react";
import type { Life } from "../life";
import { supportPlan } from "../laterLife";
import { healthSummary } from "../health";
import { mindSummary } from "../wellbeing";
import { personalitySummary } from "../personality";
import { summary as schoolSummary } from "../schoolResults";
import { Prose } from "./Label";
import { Details } from "../traits/Details";

export const stats = {
  Energy: "energy",
  Mood: "mood",
  Skills: "skill",
  Fitness: "fitness",
} as const;
export type Stat = keyof typeof stats;
export const isStat = (name: string): name is Stat =>
  Object.hasOwn(stats, name);

const words: Record<Stat, [number, string][]> = {
  Energy: [
    [60, "Plenty left this year."],
    [20, "Enough for a thing or two."],
    [0, "You’re done until your birthday."],
  ],
  Mood: [
    [85, "You’ve caught yourself whistling."],
    [60, "Things are good."],
    [40, "You’re getting along."],
    [25, "It’s been a long year."],
    [0, "Everything is uphill at the moment."],
  ],
  Skills: [
    [80, "People ring you to ask how it’s done."],
    [50, "You know what you’re doing."],
    [20, "You’re getting the hang of it."],
    [0, "Everybody starts somewhere."],
  ],
  Fitness: [
    [80, "You take the stairs for fun."],
    [55, "You could run for a bus and catch it."],
    [30, "You could run for a bus."],
    [0, "You’d wait for the next bus."],
  ],
};
const about: Record<Stat, string> = {
  Energy:
    "It’s what you can fit into a year. Most things cost 20, and it comes back every birthday.",
  Mood: "It goes up and down with what happens to you, and it shows on your face.",
  Skills:
    "They count when you apply for work, ask for a promotion or make something to sell.",
  Fitness:
    "It counts in sport, and it drops by 1 every birthday once you’re grown up.",
};
// What’s worth looking at, if it’s open to you today.
const helps: Record<Stat, string[]> = {
  Energy: ["health", "hours", "support"],
  Mood: ["mind", "interests", "visit", "groupDinner", "holiday", "heart"],
  Skills: ["study", "practice", "university", "assignment"],
  Fitness: ["run", "health", "side:football", "side:basketball", "boxing"],
};
function now(s: Life, stat: Stat) {
  if (stat === "Energy")
    return `Your next birthday starts from ${supportPlan(s)?.energy ?? 85}.`;
  if (stat === "Mood")
    return s.age >= 18
      ? mindSummary(s)
      : s.age >= 5
        ? personalitySummary(s)
        : "";
  if (stat === "Skills")
    return s.age >= 12 && s.report
      ? `School results · ${schoolSummary(s)}`
      : "";
  return s.age >= 18 ? healthSummary(s) : "";
}
export function StatPanel({
  life: s,
  stat,
  options,
  buttons,
  open: navigate,
}: {
  life: Life;
  stat: Stat;
  options: Record<string, string>;
  buttons: (
    keys: string[],
    labels?: Record<string, string>,
    scope?: string,
  ) => ReactNode;
  open: (name: string) => void;
}) {
  const value = s[stats[stat]];
  const today = now(s, stat);
  const open = helps[stat].filter((id) => options[id]);
  return (
    <>
      <div className={"stat-hero " + stat.toLowerCase()}>
        <b>{value}</b>
        <div className="meter">
          <i style={{ width: value + "%" }} />
        </div>
      </div>
      <p className="stat-word">
        {words[stat].find(([from]) => value >= from)![1]}
      </p>
      <p>{about[stat]}</p>
      {s.traits && (
        <Details
          traits={s.traits}
          stat={stat}
          options={options}
          buttons={buttons}
          open={navigate}
        />
      )}
      {today && (
        <section className="contact-update">
          <strong>Right now</strong>
          <Prose text={today} />
        </section>
      )}
      {s.choice && (
        <p>
          You’ve got a decision to make first. Afterwards, look here for ideas.
        </p>
      )}
      {open.length > 0 && (
        <>
          <h4>What helps</h4>
          {buttons(open)}
        </>
      )}
    </>
  );
}
export function Meters({
  life: s,
  pick,
}: {
  life: Life;
  pick: (stat: Stat) => void;
}) {
  return (Object.keys(stats) as Stat[]).map((stat) => (
    <button
      className={"meter " + stat.toLowerCase()}
      key={stat}
      onClick={() => pick(stat)}
    >
      <span>{stat}</span> <b>{s[stats[stat]]}</b>
      <i style={{ width: s[stats[stat]] + "%" }} />
    </button>
  ));
}
