import type { Gender } from "../persona/gender";
import { count } from "../persona/gender";
import type { Life } from "../life";
import {
  beards,
  dyes,
  hair,
  lenses,
  lookOf,
  skins,
  type Look,
} from "./drawing";

type Hair = Look["hair"];
// What the picker shows first. “Every style” opens up the rest, because people wear what they like.
const his: Hair[] = [
  "short1",
  "short2",
  "short4",
  "short5",
  "pomp",
  "flatTop",
  "twists",
  "twists2",
  "afro",
  "dreads1",
  "dreads2",
  "short3",
  "medium1",
  "mohawk",
  "shaved3",
  "noHair1",
  "noHair3",
  "hatBeanie",
  "hatHip",
  "turban",
];
const hers: Hair[] = [
  "long",
  "longBangs",
  "longCurly",
  "mediumStraight",
  "medium3",
  "medium2",
  "medium1",
  "bangs",
  "bangs2",
  "bun",
  "bun2",
  "buns",
  "cornrows",
  "bantuKnots",
  "afro",
  "longAfro",
  "dreads1",
  "twists",
  "hatBeanie",
  "hijab",
];
export const every = Object.keys(hair) as Hair[];
export const stylesFor = (g?: Gender) =>
  g === "m" ? his : g === "f" ? hers : every;
// Hats, religious dress and baldness are for choosing, never for guessing.
const guessed = (k: Hair) =>
  !/^(hat|hijab|turban|noHair|mohawk|shaved)/.test(k);
const pick = <T>(list: readonly T[], n: number, step: number) =>
  list[Math.floor(n / step) % list.length];

// A face for somebody of this gender, always the same one for the same number.
export function guessLook(n: number, g?: Gender, skin?: Look["skin"]): Look {
  return {
    hair: pick(stylesFor(g).filter(guessed), n, 1),
    skin: skin ?? pick(skins, n, 13),
    dye: pick(
      ["2c1b18", "2c1b18", "724133", "a55728", "d6b370"] as const,
      n,
      101,
    ),
    beard:
      g === "m"
        ? pick(
            ["none", "none", "none", "full", "moustache2", "goatee1"] as const,
            n,
            211,
          )
        : "none",
    lens: pick(
      ["none", "none", "none", "glasses", "glasses2"] as const,
      n,
      307,
    ),
  };
}
// Keeps as much of a look as still fits after changing gender.
export function refit(look: Look, g: Gender, n: number): Look {
  const styles = stylesFor(g);
  return {
    ...look,
    hair: styles.includes(look.hair)
      ? look.hair
      : pick(styles.filter(guessed), n, 1),
    beard: g === "f" ? "none" : look.beard,
  };
}
export const faceNumber = (s: Pick<Life, "seed">, name: string) =>
  count(name + s.seed);
export const ownLook = (s: Pick<Life, "seed" | "look" | "gender">): Look =>
  s.look ?? (s.gender ? guessLook(s.seed, s.gender) : lookOf(s));
export { beards, dyes, hair, lenses, skins, type Look };
