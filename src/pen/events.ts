import { careerScenes } from "../careerScenes";
import { clamp } from "../relationships/shared";
import { scenes, type Fx, type Scene } from "./scenes";
import type { Pen } from "./state";

export const {
  prefix,
  ready,
  present,
  birthday: penBirthday,
  answerScene,
} = careerScenes<Pen, Fx, Scene>({
  id: "pen",
  of: (s) => s.pen,
  scenes: () => scenes,
  pace: 0.38,
  change(q, fx) {
    for (const k of ["name", "nerve"] as const)
      q[k] = clamp(q[k] + (fx[k] ?? 0));
  },
});
