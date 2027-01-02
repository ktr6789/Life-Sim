import { careerScenes } from "../careerScenes";
import { clamp } from "../relationships/shared";
import { scenes, settle, type Fx, type Scene } from "./scenes";
import type { Pitch } from "./state";

export const {
  prefix,
  ready,
  present,
  birthday: pitchBirthday,
  answerScene,
} = careerScenes<Pitch, Fx, Scene>({
  id: "pitch",
  of: (s) => s.pitch,
  scenes: () => scenes,
  pace: 0.45,
  change(q, fx) {
    for (const k of ["knee", "name", "room"] as const)
      q[k] = clamp(q[k] + (fx[k] ?? 0));
    if (!q.club) return;
    q.club.squad = clamp(q.club.squad + (fx.squad ?? 0));
    // Only a bad season can get you the sack.
    q.club.board = Math.max(1, clamp(q.club.board + (fx.board ?? 0)));
  },
  settle: (...told) => settle(...told),
});
