import { useEffect, useState } from "react";
import { ChevronRight } from "lucide-react";
import { earnedBadges, shelf, type Badge, type Unlock } from "./achievements";
import { Glyph } from "./look/Glyph";

function Row({ badge }: { badge: Badge }) {
  const { title, goal, tier, art, age, secret } = badge;
  const earned = age !== undefined;
  return (
    <li className={`award ${earned ? "earned" : "locked"} ${tier}`}>
      <Glyph name={art} />
      <div>
        <strong>{title}</strong>
        <span>{goal}</span>
        <small>
          {tier}
          {secret && " · Secret"}
          {earned ? ` · Age ${age}` : <span className="sr"> · Not earned</span>}
        </small>
      </div>
    </li>
  );
}
export function Achievements({
  records,
  sandbox,
}: {
  records?: Unlock[];
  sandbox: boolean;
}) {
  const [practice, showPractice] = useState(sandbox);
  const earned = earnedBadges(records, practice);
  const latest = earned.slice(-3).reverse();
  return (
    <div className="awards">
      <p className="tally" aria-live="polite">
        <strong>{earned.length} earned</strong>{" "}
        <span>{practice ? "in the sandbox" : "across all your lives"}</span>
      </p>
      {latest.length > 0 && (
        <section>
          <h4>Latest</h4>
          <ul>
            {latest.map((a) => (
              <Row key={a.id} badge={a} />
            ))}
          </ul>
        </section>
      )}
      <h4>All achievements</h4>
      {shelf(records, practice).map((g) => {
        const got = g.awards.filter((a) => a.age !== undefined);
        const rest = g.awards.filter((a) => a.age === undefined);
        return (
          <details key={g.id}>
            <summary>
              <Glyph name={g.art} />
              <span className="award-group">
                <b>{g.name}</b>
                <small>
                  {got.length} of {g.awards.length}
                </small>
                <progress
                  aria-hidden="true"
                  value={got.length}
                  max={g.awards.length}
                />
              </span>
              <ChevronRight size={18} aria-hidden="true" />
            </summary>
            <ul>
              {[...got, ...rest].map((a) => (
                <Row key={a.id} badge={a} />
              ))}
            </ul>
          </details>
        );
      })}
      <p className="award-note">
        Some are secret until you earn them. Awards stay on this device and
        don’t change how you play. Ages show when each was first recorded.
      </p>
      <label className="switch">
        Show sandbox records
        <input
          type="checkbox"
          checked={practice}
          onChange={(e) => showPractice(e.target.checked)}
        />
      </label>
    </div>
  );
}

export type Won = { key: number; list: Badge[] };
// The region is always there and the words arrive a moment later, because screen readers
// only announce a change. An open panel hides the page behind it, so each has its own.
export function AwardNotice({ won }: { won?: Won }) {
  const [shown, show] = useState<Won>();
  useEffect(() => {
    if (!won) return show(undefined);
    const age = Date.now() - won.key;
    if (age > 6000) return;
    const arrive = setTimeout(() => show(won), 150);
    const leave = setTimeout(() => show(undefined), 6000 - age);
    return () => {
      clearTimeout(arrive);
      clearTimeout(leave);
    };
  }, [won]);
  const [first, ...more] = shown?.list ?? [];
  return (
    <div className="award-notice" role="status">
      {first && (
        <div key={shown!.key}>
          <Glyph name={first.art} />
          <p>
            <small>
              {more.length
                ? `${more.length + 1} achievements earned`
                : "Achievement earned"}
            </small>{" "}
            <strong>{first.title}</strong>
            {more.length > 0 && <span> and {more.length} more</span>}
          </p>
        </div>
      )}
    </div>
  );
}
