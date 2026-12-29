import { useEffect, useRef, useState } from "react";
import { checkpoint, listPaths, openPath, removePath, type Slot } from "./save";

type Library = Awaited<ReturnType<typeof listPaths>>;

export function Checkpoints({
  slot,
  opened,
}: {
  slot: Slot;
  opened: (next: Slot) => void;
}) {
  const [library, setLibrary] = useState<Library>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [selection, select] = useState<{ id: number; remove: boolean }>();
  const [name, setName] = useState("");
  const field = useRef<HTMLInputElement>(null);
  const trigger = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    listPaths()
      .then(setLibrary)
      .catch(() =>
        setError("Couldn't read your saved lives. Please reopen this panel."),
      );
  }, []);
  async function change(action: () => Promise<void>) {
    if (busy) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Couldn't save changes. Please try again.",
      );
    } finally {
      setBusy(false);
    }
  }
  function cancel() {
    select(undefined);
    requestAnimationFrame(() => trigger.current?.focus());
  }
  return (
    <>
      <strong>Playing · {slot.branch?.label ?? slot.current.name}</strong>
      <p>
        Save a fixed point to revisit a decision. Starting a branch keeps your
        current life too. Each branch saves as you play.
      </p>
      <p>
        Only this browser holds these copies. Download a backup of each life you
        want to keep before clearing site data.
      </p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          change(async () => {
            await checkpoint(slot, name);
            setName("");
            select(undefined);
            setLibrary(await listPaths());
            setNotice("Checkpoint saved.");
            requestAnimationFrame(() => field.current?.focus());
          });
        }}
      >
        <label>
          Checkpoint name
          <input
            ref={field}
            value={name}
            maxLength={50}
            required
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <button className="row" disabled={busy || !name.trim()}>
          Save checkpoint
        </button>
      </form>
      {error && <aside role="alert">{error}</aside>}
      {notice && <p role="status">{notice}</p>}
      {!!library?.unreadable && (
        <aside role="alert">
          Some copies couldn't be read. They remain on this device.
        </aside>
      )}
      {library && !library.items.length && (
        <p>No saved checkpoints or branches yet.</p>
      )}
      {library?.items.map(({ id, label, kind, description }) => {
        const fixed = kind === "checkpoint";
        if (id === slot.branch?.id) return null;
        return (
          <section className="contact-update" key={id}>
            <strong>
              {label} · {fixed ? "Checkpoint" : "Branch"} #{id}
            </strong>
            <p>{description}</p>
            {selection?.id === id ? (
              selection.remove ? (
                <>
                  <p>
                    Delete {label} from this browser? This can't be undone.
                    Other copies stay intact.
                  </p>
                  <button
                    className="row"
                    autoFocus
                    disabled={busy}
                    onClick={cancel}
                  >
                    Keep it
                  </button>
                  <button
                    className="row"
                    disabled={busy}
                    onClick={() =>
                      change(async () => {
                        await removePath(slot, id);
                        setLibrary(await listPaths());
                        select(undefined);
                        setNotice("Deleted " + label + ".");
                        requestAnimationFrame(() => field.current?.focus());
                      })
                    }
                  >
                    Confirm deletion
                  </button>
                </>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    const value = String(
                      new FormData(e.currentTarget).get("label"),
                    );
                    change(async () => opened(await openPath(slot, id, value)));
                  }}
                >
                  <label>
                    Branch name
                    <input
                      name="label"
                      required
                      maxLength={50}
                      pattern=".*\S.*"
                      autoFocus
                    />
                  </label>
                  <button className="row" disabled={busy}>
                    Start branch
                  </button>
                  <button
                    className="row"
                    type="button"
                    disabled={busy}
                    onClick={cancel}
                  >
                    Cancel
                  </button>
                </form>
              )
            ) : (
              <>
                <button
                  className="row"
                  disabled={busy}
                  onClick={(e) => {
                    if (fixed) {
                      trigger.current = e.currentTarget;
                      select({ id, remove: false });
                    } else change(async () => opened(await openPath(slot, id)));
                  }}
                >
                  {fixed ? "Branch from " : "Switch to "}
                  {label} · #{id}
                </button>
                <button
                  className="row"
                  disabled={busy}
                  onClick={(e) => {
                    trigger.current = e.currentTarget;
                    select({ id, remove: true });
                  }}
                >
                  Delete {label} · #{id}
                </button>
              </>
            )}
          </section>
        );
      })}
    </>
  );
}
