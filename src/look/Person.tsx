import { useMemo } from "react";
import type { Life } from "../life";
import { drawPerson } from "./drawing";
import { ownLook, type Look } from "./styles";
import { stageOf } from "./stage";

export function Person({
  life,
  age = life.age,
  mood = life.mood,
  look = ownLook(life),
}: {
  life: Pick<Life, "seed" | "look" | "gender" | "age" | "mood">;
  age?: number;
  mood?: number;
  look?: Look;
}) {
  const { shirt } = stageOf(age);
  const key = JSON.stringify(look);
  const src = useMemo(
    () => drawPerson(look, age, mood, shirt),
    [key, age, mood, shirt],
  );
  return <img className="person" src={src} alt="" />;
}
