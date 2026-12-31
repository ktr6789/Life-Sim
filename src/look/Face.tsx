import { useMemo } from "react";
import type { Life } from "../life";
import type { Contact } from "../relationships/shared";
import { drawPerson, lookOf, skins, type Look } from "./drawing";

// Everybody else’s face comes from their name and your life’s seed, so it never changes on you.
const count = (text: string) =>
  [...text].reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)!) >>> 0, 7);
const pick = <T,>(list: readonly T[], n: number, step: number) =>
  list[Math.floor(n / step) % list.length];
const cuts = {
  any: [
    "short2",
    "short3",
    "short5",
    "twists",
    "afro",
    "bangs",
    "medium1",
    "medium2",
    "mediumStraight",
    "bun2",
    "longCurly",
    "dreads2",
  ],
  mum: [
    "bun",
    "bun2",
    "medium2",
    "medium3",
    "long",
    "longBangs",
    "bangs",
    "cornrows",
  ],
  dad: ["short1", "short2", "short3", "short4", "flatTop", "noHair3", "twists"],
} as const satisfies Record<string, readonly Look["hair"][]>;
const shirts = [
  "#8fd0f0",
  "#ffb0d4",
  "#8fdcc4",
  "#b9c3ff",
  "#ffc09f",
  "#ffd98a",
];

export function faceOf(
  s: Pick<Life, "seed" | "look">,
  name: string,
  kin: "mum" | "dad" | "family" | null = null,
): Look {
  const n = count(name + s.seed);
  return {
    hair: pick(cuts[kin === "mum" || kin === "dad" ? kin : "any"], n, 1),
    skin: kin ? lookOf(s).skin : pick(skins, n, 13),
    dye: pick(["2c1b18", "2c1b18", "724133", "a55728", "d6b370"], n, 101),
    beard:
      kin === "dad" ? pick(["none", "full", "moustache2"], n, 211) : "none",
    lens: pick(["none", "none", "none", "glasses", "glasses2"], n, 307),
  };
}
export function Face({
  life,
  name,
  age,
  warmth = 60,
  kin = null,
  gone = false,
}: {
  life: Pick<Life, "seed" | "look">;
  name: string;
  age: number;
  // How they feel about you shows on their face.
  warmth?: number;
  kin?: "mum" | "dad" | "family" | null;
  gone?: boolean;
}) {
  const look = faceOf(life, name, kin);
  const key = JSON.stringify(look);
  const shirt = pick(shirts, count(name), 1);
  const src = useMemo(
    () => drawPerson(look, age, warmth, shirt),
    [key, age, warmth, shirt],
  );
  return (
    <span
      className={"face" + (gone ? " gone" : "")}
      style={{ background: shirt + "55" }}
    >
      <img className="person" src={src} alt="" />
    </span>
  );
}
// How old your own people are, and who they take after.
export function looks(s: Life, id: Contact) {
  if (id !== "mum" && id !== "dad") return { age: s.age };
  const { lostAt } = s.people[id];
  return { kin: id, age: s.age + 27, gone: s.age >= lostAt } as const;
}
