import { useEffect, useRef, useState } from "react";
import { deleteStory, finishedStories } from "./save";
import { downloadStory } from "./LifeStory";

export function FinishedLives({ nsfw }: { nsfw: boolean }) {
  const [archive, setArchive] =
    useState<Awaited<ReturnType<typeof finishedStories>>>();
  const [query, setQuery] = useState("");
  const [confirm, setConfirm] = useState<number>();
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const search = useRef<HTMLInputElement>(null);
  const empty = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    finishedStories()
      .then(setArchive)
      .catch(() =>
        setError(
          "Couldn’t load your stories. Reopen Finished lives to try again.",
        ),
      );
  }, []);
  async function remove(id: number) {
    setDeleting(true);
    try {
      await deleteStory(id);
      setArchive(
        (current) =>
          current && {
            ...current,
            readable: current.readable.filter((story) => story.id !== id),
          },
      );
      setConfirm(undefined);
      setError("");
      requestAnimationFrame(() => (search.current ?? empty.current)?.focus());
    } catch {
      setError("Couldn’t delete this story. Please try again.");
    } finally {
      setDeleting(false);
    }
  }
  if (!archive)
    return error ? (
      <p role="alert">{error}</p>
    ) : (
      <p role="status">Loading stories…</p>
    );
  const { readable, unreadable } = archive;
  const stories = nsfw
    ? readable
    : readable.map((story) => ({ ...story, text: story.plain ?? story.text }));
  const warning = unreadable > 0 && (
    <aside role="alert">
      {unreadable === 1 ? "1 story" : unreadable + " stories"} couldn’t be
      opened. They remain on this device. Check for a game update.
    </aside>
  );
  if (!stories.length)
    return (
      <>
        {warning}
        <p ref={empty} tabIndex={-1}>
          {unreadable
            ? "No readable stories available."
            : "No finished lives saved yet."}
        </p>
        <p>When a life ends, choose New life and keep its story here.</p>
      </>
    );
  const term = query.trim().toLowerCase();
  const matches = stories.filter(({ text }) =>
    text.toLowerCase().includes(term),
  );
  return (
    <>
      {warning}
      <p>
        These summaries stay in this browser. You can’t resume them. Download
        any you want to keep before clearing site data. Game backups only
        include the active life.
      </p>
      <label>
        Search stories
        <input
          type="search"
          ref={search}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setConfirm(undefined);
          }}
        />
      </label>
      <p role="status">
        {matches.length
          ? matches.length === 1
            ? "1 story"
            : matches.length + " stories"
          : "No matching stories"}
      </p>
      {error && <p role="alert">{error}</p>}
      {matches.map(({ id, name, lifespan, text }) => (
        <details
          className="memories"
          key={id}
          onToggle={(e) => {
            if (!e.currentTarget.open && id === confirm) setConfirm(undefined);
          }}
        >
          <summary>
            {name} · {lifespan} · Story {id}
          </summary>
          <button className="row" onClick={() => downloadStory(text)}>
            Download life story
          </button>
          <div className="saved-story">{text}</div>
          {confirm === id ? (
            <>
              <p>
                Delete story {id} for {name} from this browser? This cannot be
                undone.
              </p>
              <button
                className="row"
                autoFocus
                disabled={deleting}
                onClick={(event) => {
                  event.currentTarget
                    .closest("details")
                    ?.querySelector("summary")
                    ?.focus();
                  setConfirm(undefined);
                }}
              >
                Keep story
              </button>
              <button
                className="row"
                disabled={deleting}
                onClick={() => remove(id)}
              >
                Confirm deletion
              </button>
            </>
          ) : (
            <button className="row" onClick={() => setConfirm(id)}>
              Delete story
            </button>
          )}
        </details>
      ))}
    </>
  );
}
