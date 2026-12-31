import { useMemo } from "react";
import type { Life } from "../life";
import { drawPerson, lookOf, type Look } from "./drawing";
import { stageOf } from "./stage";

export function Person({
  life,
  age = life.age,
  mood = life.mood,
  look = lookOf(life),
}: {
  life: Pick<Life, "seed" | "look" | "age" | "mood">;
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
