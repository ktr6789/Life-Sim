import { useState } from "react";
import { openPath, type Slot } from "./save";
import { cashLimit, editSandbox, type Sandbox } from "./sandbox";
import type { Life } from "./life";

type Props = {
  slot: Slot;
  opened: (slot: Slot) => void;
  apply: (life: Life) => void;
};

export function SandboxPanel({ slot, opened, apply }: Props) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const life = slot.current;
  if (!life.sandbox)
    return (
      <>
        <p>
          Try different savings, energy, mood, fitness, skills and promotion
          outcomes. Your original life stays in Checkpoints and branches.
          Sandbox edits and stories are labelled separately.
        </p>
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            const label = String(new FormData(e.currentTarget).get("label"));
            setBusy(true);
            try {
              opened(await openPath(slot, "sandbox", label));
            } catch (err) {
              setError(
                err instanceof Error
                  ? err.message
                  : "Could not start the sandbox.",
              );
            } finally {
              setBusy(false);
            }
          }}
        >
          <label>
            Sandbox name
            <input
              name="label"
              defaultValue={"Sandbox · " + life.name}
              maxLength={50}
              required
              pattern=".*\S.*"
            />
          </label>
          {error && <p role="alert">{error}</p>}
          <button className="row" disabled={busy}>
            Create sandbox copy
          </button>
        </form>
      </>
    );
  if (life.choice)
    return (
      <p>
        Resolve the pending decision first. Then return here to edit this
        sandbox.
      </p>
    );
  return (
    <>
      <p>
        These changes apply only to this sandbox. Stats range from 0 to 100.
        Annual action limits still apply.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const data = new FormData(e.currentTarget);
          const next = editSandbox(life, {
            cash: Number(data.get("cash")),
            energy: Number(data.get("energy")),
            skill: Number(data.get("skill")),
            mood: Number(data.get("mood")),
            fitness: Number(data.get("fitness")),
            promotion: data.get("promotion") as Sandbox["promotion"],
          });
          if (next === life) setError("Check the amounts and try again.");
          else apply(next);
        }}
      >
        <label>
          Cash balance
          <input
            name="cash"
            type="number"
            min={-cashLimit}
            max={cashLimit}
            required
            defaultValue={life.cash}
          />
        </label>
        {(["energy", "mood", "fitness", "skill"] as const).map((key) => (
          <label key={key}>
            {key[0].toUpperCase() + key.slice(1)}
            <input
              name={key}
              type="number"
              min={0}
              max={100}
              required
              defaultValue={life[key]}
            />
          </label>
        ))}
        <label>
          Next promotion review
          <select name="promotion" defaultValue={life.sandbox.promotion}>
            <option value="normal">Use normal rules</option>
            <option value="pass">Get promoted</option>
            <option value="miss">Miss promotion</option>
          </select>
        </label>
        {error && <p role="alert">{error}</p>}
        <button className="row">Apply sandbox changes</button>
      </form>
    </>
  );
}
