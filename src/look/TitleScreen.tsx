import { useEffect } from "react";
import { CircleHelp, Settings, Sprout } from "lucide-react";
import type { Life } from "../life";
import { Person } from "./Person";
import { stageOf } from "./stage";

export function TitleScreen({
  life,
  fresh,
  message,
  go,
}: {
  life?: Life;
  fresh: boolean;
  message: string;
  // Where to go next. Nothing means straight back to your life.
  go: (panel: string) => void;
}) {
  const next = fresh ? "New life" : "";
  // The whole screen is the button, so Enter and Space work before anything has focus.
  useEffect(() => {
    if (!life) return;
    const press = (e: KeyboardEvent) => {
      if (e.target !== document.body || !["Enter", " "].includes(e.key)) return;
      e.preventDefault();
      go(next);
    };
    addEventListener("keydown", press);
    return () => removeEventListener("keydown", press);
  });
  // Before you’ve started, it’s the colour and face of somebody grown.
  const age = !life || fresh ? 25 : life.age;
  return (
    <div className="title" style={{ background: stageOf(age).colour }}>
      <h1>Years Between</h1>
      {life ? (
        <>
          <Person life={life} age={age} mood={fresh ? 70 : life.mood} />
          <button className="tap" onClick={() => go(next)}>
            <span className="flash">
              {fresh ? "Tap to start" : "Tap to continue"}
            </span>
            {!fresh && (
              <span className="whose">
                {life.name}, {life.age}
              </span>
            )}
          </button>
          <div className="title-links">
            {!fresh && (
              <button onClick={() => go("New life")}>
                <Sprout />
                New life
              </button>
            )}
            <button onClick={() => go("How to play")}>
              <CircleHelp />
              How to play
            </button>
            <button onClick={() => go("Settings")}>
              <Settings />
              Settings
            </button>
          </div>
        </>
      ) : (
        <p role="status">{message || "Opening your journal…"}</p>
      )}
    </div>
  );
}
