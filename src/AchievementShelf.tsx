import { useState } from "react";
import { badges, type Unlock } from "./achievements";

export function Achievements({
  records,
  sandbox,
}: {
  records?: Unlock[];
  sandbox: boolean;
}) {
  const [practice, showPractice] = useState(sandbox);
  const all = badges(records, practice);
  const earned = all.filter((a) => a.age !== undefined);
  const locked = all.filter((a) => a.age === undefined);
  return (
    <>
      <p>
        Badges stay on this device across lives. They give no gameplay bonus.
        Ages show when a badge was first recorded.
      </p>
      <label>
        <input
          type="checkbox"
          checked={practice}
          onChange={(e) => showPractice(e.target.checked)}
        />{" "}
        Show sandbox records
      </label>
      <h4 aria-live="polite">
        {practice ? "Sandbox" : "Standard"} · {earned.length} earned
      </h4>
      <div className="activity-progress">
        {earned.map((a) => (
          <section key={a.id}>
            <strong>★ {a.title}</strong>
            <small>
              {a.tier} · Age {a.age}
            </small>
            <p>{a.goal}</p>
          </section>
        ))}
      </div>
      {locked.length > 0 && (
        <>
          <h4>Still to earn</h4>
          <div className="activity-progress">
            {locked.map((a) => (
              <section key={a.id}>
                <strong>{a.title}</strong>
                <small>
                  {a.tier} · {a.goal}
                </small>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
