import { careerScenes } from "../careerScenes";
import { clamp } from "../relationships/shared";
import { scenes, settle, type Fx, type Scene } from "./scenes";
import type { Muse } from "./state";

export const {
  prefix,
  ready,
  present,
  birthday: museBirthday,
  answerScene,
} = careerScenes<Muse, Fx, Scene>({
  id: "muse",
  of: (s) => s.muse,
  scenes: () => scenes,
  pace: 0.38,
  fits: (q, scene) => !(scene.hears && q.ears >= 100),
  change(q, fx) {
    for (const k of ["ears", "name", "word"] as const)
      q[k] = clamp(q[k] + (fx[k] ?? 0));
  },
  settle: (s, key, answer) => settle(s, key, answer),
});
