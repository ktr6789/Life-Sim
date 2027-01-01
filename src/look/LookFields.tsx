import { memo, useId, useState } from "react";
import type { Gender } from "../persona/gender";
import { drawPerson } from "./drawing";
import { Choices } from "./Choices";
import {
  beards,
  dyes,
  every,
  hair,
  lenses,
  skins,
  stylesFor,
  type Look,
} from "./styles";

const names = (choices: Record<string, string>) =>
  Object.entries(choices).map(([id, label]) => ({ id, label }));
const Head = memo(function Head({
  style,
  skin,
  dye,
}: {
  style: Look["hair"];
  skin: Look["skin"];
  dye: Look["dye"];
}) {
  return (
    <img
      src={drawPerson(
        { hair: style, skin, dye, beard: "none", lens: "none" },
        28,
        70,
        "#8fd0f0",
      )}
      alt=""
    />
  );
});
// Hair, skin, beard and glasses. The styles on show follow gender until you ask for all of them.
export function LookFields({
  look,
  gender,
  change,
}: {
  look: Look;
  gender?: Gender;
  change: (look: Look) => void;
}) {
  const id = useId();
  const own = stylesFor(gender);
  const [all, showAll] = useState(!own.includes(look.hair));
  const styles = all ? every : own;
  return (
    <>
      <fieldset className="heads">
        <legend>Hair or headwear</legend>
        {styles.map((style) => (
          <label key={style}>
            <input
              type="radio"
              name={id + "hair"}
              checked={look.hair === style}
              onChange={() => change({ ...look, hair: style })}
              aria-label={hair[style]}
            />
            <Head style={style} skin={look.skin} dye={look.dye} />
          </label>
        ))}
      </fieldset>
      {own.length < every.length && (
        <label className="switch">
          Show every style
          <input
            type="checkbox"
            checked={all}
            onChange={(e) => showAll(e.target.checked)}
          />
        </label>
      )}
      <div className="pair">
        <fieldset>
          <legend>Skin</legend>
          {skins.map((skin, i) => (
            <label key={skin} className="swatch">
              <input
                type="radio"
                name={id + "skin"}
                checked={look.skin === skin}
                onChange={() => change({ ...look, skin })}
                aria-label={"Skin tone " + (i + 1)}
                style={{ background: "#" + skin }}
              />
            </label>
          ))}
        </fieldset>
        <fieldset>
          <legend>Hair colour</legend>
          {(Object.keys(dyes) as Look["dye"][]).map((dye) => (
            <label key={dye} className="swatch">
              <input
                type="radio"
                name={id + "dye"}
                checked={look.dye === dye}
                onChange={() => change({ ...look, dye })}
                aria-label={dyes[dye]}
                style={{ background: "#" + dye }}
              />
            </label>
          ))}
          <small className="help">Some styles are always drawn in black.</small>
        </fieldset>
      </div>
      {(gender !== "f" || all || look.beard !== "none") && (
        <Choices
          legend="Beard, from 18"
          options={names(beards)}
          value={look.beard}
          pick={(beard) => change({ ...look, beard: beard as Look["beard"] })}
        />
      )}
      <Choices
        legend="Glasses"
        options={names(lenses)}
        value={look.lens}
        pick={(lens) => change({ ...look, lens: lens as Look["lens"] })}
      />
    </>
  );
}
