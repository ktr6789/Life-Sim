import { useState } from "react";
import type { Life } from "../life";
import { genders, type Gender } from "../persona/gender";
import { Choices } from "./Choices";
import { LookFields } from "./LookFields";
import { Person } from "./Person";
import { ownLook, refit, type Look } from "./styles";

export const genderChoices = Object.entries(genders).map(([id, label]) => ({
  id,
  label,
}));
export function LookPicker({
  life,
  save,
}: {
  life: Life;
  save: (look: Look, gender?: Gender) => void;
}) {
  const [look, change] = useState(() => ownLook(life));
  const [gender, setGender] = useState(life.gender);
  return (
    <form
      className="look"
      onSubmit={(e) => {
        e.preventDefault();
        save(look, gender);
      }}
    >
      <Person life={life} look={look} />
      <Choices
        legend="Gender"
        options={genderChoices}
        value={gender ?? ""}
        pick={(id) => {
          setGender(id as Gender);
          change(refit(look, id as Gender, life.seed));
        }}
      />
      <LookFields key={gender} look={look} gender={gender} change={change} />
      <button className="act">Use this look</button>
    </form>
  );
}
