import { useState } from "react";
import {
  challengeSummary,
  parseCode,
  targets,
  type Target,
} from "./challenges";
import { type Slot, openPath } from "./save";

export function ChallengeLibrary({
  slot,
  opened,
}: {
  slot: Slot;
  opened: (slot: Slot) => void;
}) {
  const life = slot.current;
  const current = life.challenge?.code;
  const [code, setCode] = useState(current ?? "Y1-gig-19-42-full");
  const [busy, setBusy] = useState(false);
  const [error, message] = useState("");
  const setup = parseCode(code);
  const info = setup && targets[setup.target];
  const school = setup?.target === "school";
  async function launch() {
    if (!info || busy) return;
    setBusy(true);
    try {
      opened(await openPath(slot, { challenge: code }, info.name));
    } catch (e) {
      message(
        e instanceof Error ? e.message : "Unable to save this challenge.",
      );
      setBusy(false);
    }
  }
  return (
    <>
      {current && (
        <section className="contact-update">
          <strong>Current run</strong>
          <p>{challengeSummary(life)}</p>
          <p>{current}</p>
        </section>
      )}
      <p>
        Start a separate life as Alex Park. Your current life stays in
        Checkpoints and branches. Each deadline includes the full year. You can
        keep playing afterwards.
      </p>
      <label>
        Choose a challenge
        <select
          value={setup?.target ?? ""}
          onChange={(e) => {
            const key = e.target.value as Target;
            setCode(
              "Y1-" +
                key +
                "-" +
                targets[key].by +
                "-" +
                (setup?.seed ?? 42) +
                "-" +
                (setup?.tight ? "tight" : "full"),
            );
          }}
        >
          {!setup && (
            <option value="" disabled>
              Select a goal
            </option>
          )}
          {Object.entries(targets).map(([id, x]) => (
            <option key={id} value={id}>
              {x.name}
            </option>
          ))}
        </select>
      </label>
      {info && setup && (
        <>
          <p>{info.goal}</p>
          <label>
            Deadline age
            <select
              value={setup.by}
              disabled={school}
              onChange={(e) =>
                setCode(code.replace(/-\d+-/, "-" + e.target.value + "-"))
              }
            >
              {Array.from({ length: school ? 1 : 66 - info.min }, (_, i) => (
                <option key={i} value={i + info.min}>
                  {i + info.min}
                </option>
              ))}
            </select>
          </label>
          <label>
            <input
              type="checkbox"
              checked={setup.tight}
              onChange={(e) =>
                setCode(
                  code.replace(
                    /(tight|full)$/,
                    e.target.checked ? "tight" : "full",
                  ),
                )
              }
            />
            {school
              ? "$20 family extras instead of $100"
              : "Start with $0 instead of $2,400"}
          </label>
          <button
            className="row"
            onClick={() =>
              setCode(
                code.replace(
                  /-\d+-(tight|full)$/,
                  "-" + crypto.getRandomValues(new Uint32Array(1))[0] + "-$1",
                ),
              )
            }
          >
            Change starting seed
          </button>
        </>
      )}
      <label>
        Challenge code
        <input
          value={code}
          autoCapitalize="none"
          spellCheck={false}
          maxLength={40}
          onChange={(e) => setCode(e.target.value.trim())}
        />
      </label>
      <p>
        Copy this code or paste another to recreate a start offline. It includes
        the goal, deadline, seed and starting budget.
      </p>
      {!info && <p role="alert">Check the code or choose a challenge above.</p>}
      {error && <p role="alert">{error}</p>}
      <button className="row" disabled={!info || busy} onClick={launch}>
        Start challenge branch
      </button>
    </>
  );
}
