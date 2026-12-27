import { useState } from "react";

export type JournalYear = { start: number; end: number; lines: string[] };

// Search the same filtered text that is visible in the journal.
export function JournalSearch({
  history,
  jump,
}: {
  history: Map<string, JournalYear>;
  jump: (target: string) => void;
}) {
  const [query, setQuery] = useState("");
  const term = query.trim().toLowerCase();
  const age = /^(?:age\s+)?(\d+)$/.exec(term);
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
