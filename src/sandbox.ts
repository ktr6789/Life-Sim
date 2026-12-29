import type { Life } from "./life";

export const outcomes = ["normal", "pass", "miss"] as const;
export type Sandbox = { promotion: (typeof outcomes)[number] };
export type SandboxEdit = Sandbox &
  Pick<Life, "cash" | "skill" | "fitness" | "energy" | "mood">;
export const cashLimit = 999999999;

export function sandboxCopy(s: Life): Life {
  const copy = structuredClone(s);
  copy.sandbox = { promotion: "normal" };
  copy.log.push({ age: s.age, text: "You started a separate sandbox copy." });
  return copy;
}

export function editSandbox(s: Life, edit: SandboxEdit): Life {
  if (
    !s.sandbox ||
    s.choice ||
    s.age >= s.end ||
    !outcomes.includes(edit.promotion)
  )
    return s;
  const { cash, skill, fitness, energy, mood, promotion } = edit;
  if (
    !Number.isInteger(cash) ||
    Math.abs(cash) > cashLimit ||
    ![skill, fitness, energy, mood].every(
      (n) => Number.isInteger(n) && n >= 0 && n <= 100,
    )
  )
    return s;
  return {
    ...s,
    cash,
    skill,
    fitness,
    energy,
    mood,
    sandbox: { promotion },
    log: [
      ...s.log,
      { age: s.age, text: "You adjusted your sandbox settings." },
    ],
  };
}
