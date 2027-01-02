import type { Life } from "../life";
import { familyParents } from "../relationships/shared";

export const moments = {
  Birth: ["baby-carriage", "spark"],
  Death: ["flower", "loss"],
  Wedding: ["heart", "spark"],
  Separation: ["heart-break", "loss"],
  Prison: ["lock-key", "loss"],
  "First home": ["key", "spark"],
  "Election win": ["trophy", "luck"],
  "Seat lost": ["mask-sad", "loss"],
  "New path": ["path", "luck"],
  "Path ended": ["flag-checkered", "luck"],
  "Big win": ["trophy", "luck"],
  "Big loss": ["mask-sad", "loss"],
  Retirement: ["hourglass-medium", "spark"],
  Adoption: ["hand-heart", "spark"],
} as const;

// Read the dates already kept by each path. A few milestones survive only in the journal.
export function momentAt(
  s: Life,
  age: number,
): keyof typeof moments | undefined {
  if (age > s.age) return;
  if (age === 0) return "Birth";
  const matches = s.loveLife?.matches;
  if (
    age === s.end ||
    familyParents(s).some((id) => s.people[id].lostAt === age) ||
    matches?.some((m) => m.to === age && m.how === "died")
  )
    return "Death";
  if (s.crime?.record.some((r) => r.age === age && r.years > 0))
    return "Prison";
  if (
    s.memories.includes("second:arrival:" + age) ||
    (s.memories.includes("child:arrival:" + age) &&
      !s.memories.some((m) => m === "adopt:solo" || m === "adopt:joint"))
  )
    return "Birth";
  if (matches?.some((m) => m.wed === age)) return "Wedding";
  if (
    matches?.some(
      (m) => m.to === age && (m.wed !== undefined || age - m.since >= 5),
    )
  )
    return "Separation";
  const lines = s.log.filter((e) => e.age === age && !e.private);
  if (
    lines.some((e) => e.text.startsWith("After months of visits, you adopted "))
  )
    return "Adoption";
  if (
    s.log.find((e) =>
      e.text.startsWith("You picked up the keys to your Wattle Street flat"),
    )?.age === age
  )
    return "First home";
  const results = s.politics?.results;
  if (
    results?.find((r) => r.won)?.age === age ||
    lines.some(
      (e) =>
        e.text.startsWith("You won a four-year term.") ||
        e.text.includes(" and won a seat in parliament."),
    )
  )
    return "Election win";
  if (
    lines.some((e) =>
      /^You lost (your seat with|the election\. The removal van)/.test(e.text),
    )
  )
    return "Seat lost";
  if (lines.some((e) => e.text.startsWith("You retired."))) return "Retirement";
  if (s.rule?.past.some((x) => x.from === age) || s.rule?.on?.from === age)
    return "New path";
  if (s.rule?.past.some((x) => x.to === age)) return "Path ended";
  const attempt = s.quest?.past[0];
  if (attempt?.age === age) {
    if (attempt.end === "won" || attempt.end === "bluff") return "Big win";
    if (["lost", "caught", "broke"].includes(attempt.end)) return "Big loss";
    return "Path ended";
  }
  if (
    s.land?.past.some(
      (p) => p.to === age && (p.how === "foreclosed" || p.how === "burned"),
    )
  )
    return "Big loss";
  if (s.good?.until === age || s.sea?.until === age) return "Path ended";
  if (
    [
      s.working?.joined,
      s.student?.since,
      s.service?.since,
      s.dropout?.since,
      s.sea?.from,
      s.good?.from,
      s.land?.since,
      s.spy?.from,
      s.orbit?.from,
      s.eye?.from,
      s.haul?.from,
      s.press?.from,
      s.chef?.from,
      s.odd?.from,
      s.lab?.from,
      s.fashion?.from,
      s.medic?.from,
      s.tv?.from,
      s.teach?.from,
      s.pitch?.from,
      s.muse?.from,
      s.pen?.from,
      attempt?.from ?? s.quest?.on?.from,
    ].includes(age)
  )
    return "New path";
}

// Every marked year so far, oldest first. Childhood and skipped years count too.
export const turningPoints = (s: Life) =>
  Array.from({ length: s.age + 1 }, (_, age) => ({
    age,
    kind: momentAt(s, age),
  })).filter((m): m is { age: number; kind: keyof typeof moments } => !!m.kind);
