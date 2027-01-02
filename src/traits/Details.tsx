import type { ReactNode } from "react";
import type { Stat } from "../look/StatPanel";
import { Glyph } from "../look/Glyph";
import {
  activities,
  discoveries,
  feeling,
  labels,
  strongest,
  type Detail,
  type Traits,
} from "./index";
import "./details.css";

const groups: [Stat, string, string, Detail[]][] = [
  [
    "Energy",
    "What keeps you going",
    "lightning",
    ["focus", "endurance", "stress"],
  ],
  [
    "Mood",
    "How you feel",
    "heart",
    ["happiness", "sadness", "stress", "loneliness", "confidence", "anger"],
  ],
  [
    "Skills",
    "Mind and learning",
    "brain",
    ["reasoning", "memory", "creativity", "focus"],
  ],
  [
    "Skills",
    "Practical skills",
    "wrench",
    [
      "software",
      "writing",
      "cooking",
      "medicine",
      "law",
      "repairs",
      "selling",
      "leading",
      "teaching",
      "performing",
      "driving",
      "money",
    ],
  ],
  ["Skills", "People", "chats-circle", ["charm", "listening"]],
  [
    "Fitness",
    "Your body",
    "sneaker-move",
    ["strength", "endurance", "coordination", "swimming", "flexibility"],
  ],
];
function word(k: Detail, n: number) {
  if (feeling(k))
    return n >= 75 ? "intense" : n >= 50 ? "strong" : n >= 25 ? "mild" : "low";
  return n >= 85
    ? "expert"
    : n >= 65
      ? "skilled"
      : n >= 40
        ? "handy"
        : n >= 20
          ? "learning"
          : "beginner";
}
const ideas: Partial<Record<Detail, string[]>> = {
  happiness: ["visit", "interests"],
  sadness: ["mind", "visit"],
  stress: ["hours", "mind", "health"],
  loneliness: ["visit", "mates"],
  confidence: ["apply", "jobs", "practice"],
  anger: ["mind", "run"],
};
export function Details({
  traits: t,
  stat,
  options,
  buttons,
  open,
}: {
  traits: Traits;
  stat?: Stat;
  options: Record<string, string>;
  buttons: (
    ids: string[],
    labels?: Record<string, string>,
    scope?: string,
  ) => ReactNode;
  open: (name: string) => void;
}) {
  const ranked = strongest(t);
  const gifts = discoveries(t);
  const show = groups.filter(([headline]) =>
    stat ? stat === headline : headline !== "Energy",
  );
  const recent = t.recent.filter((c) =>
    show.some(([, , , list]) => list.includes(c.key)),
  );
  return (
    <div className="details-page">
      {stat && (
        <button className="row" onClick={() => open("Everything about you")}>
          <Glyph name="users-three" />
          <span>Everything about you</span>
        </button>
      )}
      <div className="traits-summary">
        <div>
          Strongest{" "}
          <b>
            {labels[ranked[0]]} · {t.values[ranked[0]]}
          </b>
        </div>
        <div>
          Weakest{" "}
          <b>
            {labels[ranked.at(-1)!]} · {t.values[ranked.at(-1)!]}
          </b>
        </div>
      </div>
      {gifts.length > 0 && (
        <p className="trait-gift">
          <Glyph name="star" /> You’ve got a knack for{" "}
          {gifts.map((k) => labels[k].toLowerCase()).join(" and ")}. You pick it
          up faster.
        </p>
      )}
      {recent.length > 0 && (
        <section className="contact-update">
          <strong>Recently</strong>
          {recent.map((c) => (
            <div key={c.key}>
              {labels[c.key]} {c.delta > 0 ? "+" : ""}
              {c.delta} · {c.why}
            </div>
          ))}
        </section>
      )}
      <p>Choose a detail to see what you can try.</p>
      {show.map(([headline, title, icon, list]) => (
        <section
          className={"trait-group " + headline.toLowerCase()}
          key={title}
        >
          <h4>
            <Glyph name={icon} /> {title}
          </h4>
          {list.map((k) => {
            const n = t.values[k];
            const routes =
              ideas[k] ??
              activities
                .filter(([, , , trained]) => trained.includes(k))
                .map(([id]) => id);
            if (k === "law" || k === "medicine") routes.push("university");
            const id = routes.find((id) => options[id]);
            return (
              <details key={k}>
                <summary>
                  <b>{labels[k]}</b>{" "}
                  <span>
                    {n} · {word(k, n)}
                  </span>
                  <div className="trait-bar">
                    <i style={{ width: n + "%" }} />
                  </div>
                </summary>
                {id ? (
                  <>
                    {k === "swimming" && (
                      <p>Join the pool and swim each year.</p>
                    )}
                    {buttons([id], options, k + "-")}
                  </>
                ) : (
                  <p>There’s nothing open for this just now.</p>
                )}
              </details>
            );
          })}
        </section>
      ))}
    </div>
  );
}
