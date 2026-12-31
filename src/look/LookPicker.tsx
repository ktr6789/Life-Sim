import { useState } from "react";
import type { Life } from "../life";
import { Person } from "./Person";
import {
  beards,
  dyes,
  hair,
  lenses,
  lookOf,
  skins,
  type Look,
} from "./drawing";

export function LookPicker({
  life,
  save,
}: {
  life: Life;
  save: (look: Look) => void;
}) {
  const [look, change] = useState(() => lookOf(life));
  const field = <K extends keyof Look>(
    key: K,
    label: string,
    choices: readonly (readonly [string, string])[],
  ) => (
    <label>
      {label}
      <select
        value={look[key]}
        onChange={(e) => change({ ...look, [key]: e.target.value })}
      >
        {choices.map(([id, name]) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
  return (
    <form
      className="look"
      onSubmit={(e) => {
        e.preventDefault();
        save(look);
      }}
    >
      <Person life={life} look={look} />
      <fieldset>
        <legend>Skin</legend>
        {skins.map((skin, i) => (
          <label key={skin} className="swatch">
            <input
              type="radio"
              name="skin"
              checked={look.skin === skin}
              onChange={() => change({ ...look, skin })}
              aria-label={"Skin tone " + (i + 1)}
              style={{ background: "#" + skin }}
            />
          </label>
        ))}
      </fieldset>
      {field("hair", "Hair or headwear", Object.entries(hair))}
      {field("dye", "Hair colour", Object.entries(dyes))}
      <small>Some styles are always drawn in black.</small>
      {field("beard", "Beard, from 18", Object.entries(beards))}
      {field("lens", "Glasses", Object.entries(lenses))}
      <button className="act">Use this look</button>
    </form>
  );
}
