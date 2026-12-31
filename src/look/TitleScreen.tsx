import { CircleHelp, Settings, Sprout } from "lucide-react";
import type { Life } from "../life";
import { Person } from "./Person";
import { stages } from "./stage";

const ages = [7, 15, 27, 48, 76];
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
  const band = (i: number) => (
    <div
      className="band"
      key={stages[i].name}
      style={{ background: stages[i].colour }}
    >
      <span>{stages[i].name}</span>
      {life && <Person life={life} age={ages[i]} mood={70} />}
    </div>
  );
  return (
    <div className="title">
      <div className="bands">
        {[0, 1].map(band)}
        <div className="name-gap">
          <h1>Years Between</h1>
          <p>One life, a year at a time. Do what you like with it.</p>
        </div>
        {[2, 3, 4].map(band)}
      </div>
      <div className="title-menu">
        {life ? (
          <>
            <button
              className="act"
              autoFocus
              onClick={() => go(fresh ? "New life" : "")}
            >
              {fresh
                ? "Start a life"
                : life.age >= life.end
                  ? `Look back on ${life.name}`
                  : `Continue as ${life.name}, ${life.age}`}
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
    </div>
  );
}
