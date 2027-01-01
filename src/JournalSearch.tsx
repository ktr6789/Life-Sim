import { useState, type CSSProperties } from "react";
import type { Life } from "./life";
import { Glyph } from "./look/Glyph";
import { moments, turningPoints } from "./look/moments";

export type JournalYear = { start: number; end: number; lines: string[] };

// Search the same filtered text that is visible in the journal.
export function JournalSearch({
  life,
  history,
  jump,
}: {
  life: Life;
  history: Map<string, JournalYear>;
  jump: (target: string) => void;
}) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const age = /^(?:age\s+)?(\d+)$/.exec(term);
  const years = [...history.values()];
  const points = turningPoints(life)
    .filter(({ kind }) => kind.toLowerCase().includes(term))
    .flatMap(({ age, kind }) => {
      // A skipped stretch can hold a turning point. A year of its own comes first.
      const own = years.findIndex((y) => y.start === age && y.end === age);
      const index =
        own < 0 ? years.findIndex((y) => y.start <= age && age <= y.end) : own;
      return index < 0 ? [] : [{ age, kind, target: "year-" + index }];
    });
  const results = [...history]
    .flatMap(([heading, { start, end, lines }], index) => {
      if (age && (Number(age[1]) < start || Number(age[1]) > end)) return [];
      const line =
        age || heading.toLowerCase().includes(term)
          ? 0
          : lines.findIndex((text) => text.toLowerCase().includes(term));
      if (line < 0) return [];
      const target =
        line === 0 ? "year-" + index : "entry-" + index + "-" + line;
      return [{ heading, target, text: lines[line] }];
    })
    .reverse();

  return (
    <>
      <label>
        Search by age or phrase
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </label>
      <button className="row" onClick={() => jump("latest")}>
        Latest entry
      </button>
      {points.length > 0 && (
        <>
          <h3>Turning points</h3>
          <div className="turning">
            {points.map(({ age, kind, target }) => (
              <button
                key={age}
                style={
                  { "--moment": `var(--${moments[kind][1]})` } as CSSProperties
                }
                onClick={() => jump(target)}
              >
                <Glyph name={moments[kind][0]} />
                <span>
                  {kind}
                  <small>{age ? "Age " + age : "Day one"}</small>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
      <small role="status">
        {results.length
          ? "Matching years and periods · " + results.length
          : "No matching entries"}
      </small>
      {results.map(({ heading, target, text }) => (
        <button
          key={target}
          className="row journal-match"
          onClick={() => jump(target)}
        >
          <span>
            {heading}
            <small>{text}</small>
          </span>
        </button>
      ))}
    </>
  );
}
