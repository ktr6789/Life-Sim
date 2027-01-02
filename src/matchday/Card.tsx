import type { Life } from "../life";
import { clubsOf, league } from "../football";
import { leagueName, namesOf } from ".";
import { average, levels, sideOf, type Game, type Row } from "./side";
import { standings } from "./table";
import { skillNames, type Sport } from "./types";

// Your sporting life at a glance: five numbers, four bars, and how this season’s going.
export function totals(s: Life, sport: Sport) {
  const { past } = sideOf(s, sport);
  // Paid football has always kept its own count, and old saves only have that.
  const f = sport === "football" ? s.football : undefined;
  const mine = f
    ? past.filter((p) => p.level !== "league" && p.level !== "national")
    : past;
  const sum = (list: number[]) => list.reduce((a, b) => a + b, 0);
  const rated = past.filter((p) => p.rate);
  const games = sum(rated.map((p) => p.played));
  return {
    games: sum(mine.map((p) => p.played)) + (f?.appearances ?? 0),
    own: sum(mine.map((p) => p.own)) + (f?.goals ?? 0),
    assists: sum(mine.map((p) => p.assists)) + (f?.assists ?? 0),
    rating: games ? sum(rated.map((p) => p.rate * p.played)) / games / 10 : 0,
    titles:
      mine.filter((p) => p.place === 1).length +
      (f?.titles ?? 0) +
      (sport === "basketball" ? (s.basketball?.titles ?? 0) : 0),
  };
}
export const sportColour = { football: "#2f9e62", basketball: "#3f6fd1" };
export function Form({ games, of }: { games: Game[]; of: number }) {
  return (
    <ol className="form" aria-label="This season’s results">
      {Array.from({ length: of }, (_, i) => {
        const g = games[i];
        const how = !g ? "" : g.us > g.them ? "W" : g.us < g.them ? "L" : "D";
        return (
          <li key={i} className={how.toLowerCase() || "next"}>
            {g ? (
              <>
                <b>{how}</b>
                <small>
                  {g.us}–{g.them}
                </small>
                <span className="hidden"> against {g.vs}</span>
              </>
            ) : (
              <span className="hidden">To play</span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
export function Table({
  rows,
  names,
  title,
}: {
  rows: Row[];
  names: string[];
  title: string;
}) {
  return (
    <table className="standings">
      <caption>{title} standings</caption>
      <thead>
        <tr>
          <th scope="col">Club</th>
          <th scope="col">
            <abbr title="Difference">+/−</abbr>
          </th>
          <th scope="col">Points</th>
        </tr>
      </thead>
      <tbody>
        {standings(rows, names).map((row, i) => (
          <tr key={row.id} className={row.id === 0 ? "mine" : undefined}>
            <th scope="row">
              <i>{i + 1}</i> {row.name}
            </th>
            <td>
              {row.difference > 0 ? "+" + row.difference : row.difference}
            </td>
            <td>
              <b>{row.points}</b>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
// Older versions only kept a line of writing for each match, so the score comes from that.
function results(matches: string[], games: Game[]): Game[] {
  const early = matches.slice(0, matches.length - games.length).map((line) => {
    const [, vs, us, them] = /^(.*?) · (\d+)–(\d+)/.exec(line) ?? [];
    return { vs: vs ?? "", us: +(us ?? 0), them: +(them ?? 0) };
  });
  return [
    ...early.map((g) => ({ ...g, own: 0, assists: 0, rate: 0 })),
    ...games,
  ];
}
// This season’s results and table, whoever it’s for.
export function SeasonSoFar({ life: s, sport }: { life: Life; sport: Sport }) {
  const q = s.sides?.[sport]?.season;
  const f = s.football;
  if (sport === "football" && f?.age === s.age && f.table)
    return (
      <>
        <Form games={results(f.matches, f.games ?? [])} of={6} />
        <Table rows={f.table} names={clubsOf(f)} title={league(f)} />
      </>
    );
  if (!q || q.age !== s.age) return null;
  return (
    <>
      <Form games={q.games} of={levels[q.level].games} />
      <Table
        rows={q.table}
        names={namesOf(q)}
        title={leagueName(sport, q.level)}
      />
    </>
  );
}
export function Card({ life: s, sport }: { life: Life; sport: Sport }) {
  const side = sideOf(s, sport);
  const all = totals(s, sport);
  const tiles: [string, string][] = [
    [String(all.own), sport === "football" ? "Goals" : "Points"],
    [String(all.assists), "Assists"],
    [String(all.games), "Matches"],
    [all.rating ? all.rating.toFixed(1) : "–", "Rating"],
    [String(all.titles), "Trophies"],
  ];
  return (
    <section className={"player-card " + sport}>
      <div className="overall">
        <b>{Math.round(average(side))}</b>
        <span>Overall</span>
      </div>
      <div className="abilities">
        {skillNames[sport].map((name, i) => (
          <div key={name} className="ability">
            <span>{name}</span> <b>{side.skills[i]}</b>
            <i>
              <i style={{ width: side.skills[i] + "%" }} />
            </i>
          </div>
        ))}
      </div>
      <dl>
        {tiles.map(([value, label]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
export function Career({ life: s, sport }: { life: Life; sport: Sport }) {
  const { past } = sideOf(s, sport);
  if (!past.length) return null;
  return (
    <details className="career">
      <summary>Every season</summary>
      <table className="standings">
        <thead>
          <tr>
            <th scope="col">Age and club</th>
            <th scope="col">{sport === "football" ? "Goals" : "Points"}</th>
            <th scope="col">Assists</th>
            <th scope="col">Rating</th>
          </tr>
        </thead>
        <tbody>
          {[...past].reverse().map((p, i) => (
            <tr key={i} className={p.place === 1 ? "won" : undefined}>
              <th scope="row">
                <i>{p.age}</i> {p.club}
                <small>
                  {leagueName(sport, p.level)}
                  {p.place === 1 ? " · Won it" : ""}
                </small>
              </th>
              <td>{p.own}</td>
              <td>{p.assists}</td>
              <td>{p.rate ? (p.rate / 10).toFixed(1) : "–"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </details>
  );
}
