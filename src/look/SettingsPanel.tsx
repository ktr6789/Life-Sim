import { useState, type ReactNode } from "react";
import { ArrowRight } from "lucide-react";
import type { Life } from "../life";
import {
  layout,
  layouts,
  setLayout,
  setTheme,
  theme,
  themes,
  type Layout,
  type Theme,
} from "./appearance";
import { Choices } from "./Choices";
import { Glyph } from "./Glyph";
import { setSound, soundOn } from "./sound";

const notes: Record<string, [picture: string, note: string]> = {
  "New life": ["baby-carriage", "Start over as somebody else"],
  "Checkpoints and branches": ["path", "Go back, or try it the other way"],
  Challenges: ["flag-checkered", "Set yourself a goal"],
  Sandbox: ["wrench", "Change the rules"],
  Achievements: ["trophy", "What you’ve earned so far"],
  "Finished lives": ["books", "Everybody you’ve been"],
  Backups: ["package", "Save a copy, or bring one back"],
  "How to play": ["lightbulb", "The short version, and tips"],
  "Art credits": ["paint-brush", "Who drew all this"],
};
export function SettingsPanel({
  life,
  ended,
  updates,
  open,
  play,
  nsfw,
  frank,
}: {
  life: Life;
  ended: boolean;
  updates: ReactNode;
  open: (panel: string) => void;
  play: (id: string) => void;
  nsfw: () => void;
  // Missing until it’s been found.
  frank?: () => void;
}) {
  const [sounds, setSounds] = useState(soundOn);
  const [colours, setColours] = useState<Theme>(theme);
  const [shape, setShape] = useState<Layout>(layout);
  const go = (panel: string) => (
    <button
      className="row pictured"
      key={panel}
      aria-label={panel}
      aria-describedby={"about-" + panel.replaceAll(" ", "-")}
      onClick={() => open(panel)}
    >
      <Glyph name={notes[panel][0]} />
      <span>
        <b className="row-name">{panel}</b>
        <small id={"about-" + panel.replaceAll(" ", "-")}>
          {notes[panel][1]}
        </small>
      </span>
      <ArrowRight size={17} />
    </button>
  );
  return (
    <div className="settings-groups">
      <section className="card">
        <h4>Look, sound and pace</h4>
        <Choices
          legend="Appearance"
          options={Object.entries(themes).map(([id, label]) => ({
            id,
            label,
          }))}
          value={colours}
          pick={(id) => {
            setTheme(id as Theme);
            setColours(id as Theme);
          }}
        />
        <div className="roomy">
          <Choices
            legend="Layout on a wide screen"
            options={Object.entries(layouts).map(([id, label]) => ({
              id,
              label,
            }))}
            value={shape}
            pick={(id) => {
              setLayout(id as Layout);
              setShape(id as Layout);
            }}
          />
        </div>
        <Choices
          legend="How much happens"
          options={[
            { id: "quiet", label: "Quiet years" },
            { id: "normal", label: "Normal" },
            { id: "busy", label: "Something every year" },
          ]}
          value={life.pace ?? "normal"}
          pick={(id) => play("pace:" + id)}
        />
        <label className="switch">
          Sounds
          <input
            type="checkbox"
            checked={sounds}
            onChange={() => {
              setSound(!sounds);
              setSounds(!sounds);
            }}
          />
        </label>
      </section>
      <section className="card">
        <h4>Your lives</h4>
        {["New life", "Checkpoints and branches", "Finished lives"].map(go)}
      </section>
      <section className="card">
        <h4>Ways to play</h4>
        {["Challenges", "Achievements", ...(ended ? [] : ["Sandbox"])].map(go)}
      </section>
      <section className="card">
        <h4>For adults</h4>
        <label className="switch">
          NSFW content
          <input type="checkbox" checked={life.nsfw} onChange={nsfw} />
        </label>
        {frank && (
          <label className="switch">
            Detailed loving mode
            <input type="checkbox" checked={!!life.frank} onChange={frank} />
          </label>
        )}
      </section>
      <section className="card">
        <h4>Your saves</h4>
        <p>Saved automatically in this browser.</p>
        {go("Backups")}
      </section>
      <section className="card">
        <h4>About</h4>
        {["How to play", "Art credits"].map(go)}
        {updates}
        <small className="version">
          Version {import.meta.env.VITE_VERSION}
        </small>
      </section>
    </div>
  );
}
