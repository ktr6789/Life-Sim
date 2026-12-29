import { useState } from "react";
import { exportBackup, readBackup } from "./save";
import { downloadText } from "./download";
import type { Life } from "./life";

export function Backups({
  life,
  restore,
}: {
  life: Life;
  restore: (next: Life) => void;
}) {
  const [preview, setPreview] = useState<Life>();
  const [error, setError] = useState("");
  const [reading, setReading] = useState(false);

  async function download() {
    setError("");
    try {
      downloadText(
        "Years Between - Age " + life.age + ".json",
        await exportBackup(life),
        "application/json",
      );
    } catch {
      setError("Couldn’t create the backup. Your life is unchanged.");
    }
  }

  async function choose(file?: File) {
    setPreview(undefined);
    setError("");
    if (!file) return;
    setReading(true);
    try {
      setPreview(await readBackup(file));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Couldn’t read the backup.");
    } finally {
      setReading(false);
    }
  }

  return (
    <>
      <p>
        Keep this file private. It contains your whole life, including hidden
        journal entries, in unencrypted text.
      </p>
      <button className="row" onClick={download}>
        Download backup
      </button>
      <p>
        Restore only a file you trust. Download your current life first if you
        want to keep it.
      </p>
      <label>
        Choose backup file
        <input
          type="file"
          accept=".json,application/json"
          disabled={reading}
          onChange={(e) => choose(e.target.files?.[0])}
        />
      </label>
      {error && <aside role="alert">{error}</aside>}
      {reading && <p role="status">Reading backup…</p>}
      {preview && (
        <>
          <div role="status" className="story-title">
            <strong>
              {preview.sandbox ? "Sandbox · " : ""}
              {preview.name} · Age {preview.age}
            </strong>
            {preview.choice?.title ?? preview.job}
          </div>
          <p>
            This replaces {life.name}’s life and journal. NSFW content will be{" "}
            {preview.nsfw ? "on" : "off"}.
          </p>
          <button className="row" onClick={() => restore(preview)}>
            Replace and restore
          </button>
        </>
      )}
    </>
  );
}
