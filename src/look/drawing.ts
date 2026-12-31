import { createAvatar } from "@dicebear/core";
import * as openPeeps from "@dicebear/open-peeps";
import type { Life } from "../life";

// Every face is drawn by Pablo Stanley (Open Peeps, CC0). See docs/art-credits.md.
export const hair = {
  short1: "Cropped",
  short2: "Neat",
  short3: "Tucked behind the ears",
  short4: "Swept up",
  short5: "Tousled",
  pomp: "Quiff",
  flatTop: "Flat top",
  twists: "Short twists",
  twists2: "High twists",
  afro: "Afro",
  longAfro: "Big afro",
  dreads1: "Long dreadlocks",
  dreads2: "Short dreadlocks",
  bantuKnots: "Bantu knots",
  cornrows: "Cornrows",
  bun: "Bun and scarf",
  bun2: "High bun",
  buns: "Little buns",
  bangs: "Bob",
  bangs2: "Sharp bob",
  medium1: "Pageboy",
  medium2: "Shoulder length",
  medium3: "Side parting",
  mediumStraight: "Straight",
  long: "Long",
  longBangs: "Long with a fringe",
  longCurly: "Curly",
  mohawk: "Mohawk",
  shaved3: "Half shaved",
  noHair1: "Shaved",
  noHair3: "Mostly forehead",
  hatBeanie: "Beanie",
  hatHip: "Hat",
  hijab: "Hijab",
  turban: "Turban",
} as const;
export const skins = [
  "ffdbb4",
  "edb98a",
  "d08b5b",
  "ae5d29",
  "694d3d",
] as const;
export const dyes = {
  "2c1b18": "Black",
  "724133": "Brown",
  a55728: "Auburn",
  c93305: "Red",
  d6b370: "Blond",
  f59797: "Pink",
} as const;
export const beards = {
  none: "None",
  chin: "Chin",
  goatee1: "Goatee",
  moustache2: "Moustache",
  full: "Full",
  full3: "Bushy",
} as const;
export const lenses = {
  none: "None",
  glasses: "Round",
  glasses2: "Square",
  sunglasses: "Sunglasses",
} as const;
export type Look = {
  hair: keyof typeof hair;
  skin: (typeof skins)[number];
  dye: keyof typeof dyes;
  beard: keyof typeof beards;
  lens: keyof typeof lenses;
};

// A face nobody has chosen comes from the seed, and leaves out beards, hats and religious dress.
const everyday = (Object.keys(hair) as Look["hair"][]).filter(
  (k) => !/^(hat|hijab|turban|noHair|mohawk|shaved)/.test(k),
);
const pick = <T>(list: readonly T[], seed: number, step: number) =>
  list[Math.floor(seed / step) % list.length];
export const lookOf = (s: Pick<Life, "seed" | "look">): Look =>
  s.look ?? {
    hair: pick(everyday, s.seed, 1),
    skin: pick(skins, s.seed, 7),
    dye: pick(["2c1b18", "2c1b18", "724133", "a55728"], s.seed, 31),
    beard: "none",
    lens: "none",
  };
export function validLook(s: Life) {
  const l = s.look;
  return (
    l === undefined ||
    (!!l &&
      typeof l === "object" &&
      Object.keys(l).length === 5 &&
      Object.hasOwn(hair, l.hair) &&
      skins.includes(l.skin) &&
      Object.hasOwn(dyes, l.dye) &&
      Object.hasOwn(beards, l.beard) &&
      Object.hasOwn(lenses, l.lens))
  );
}

function expression(age: number, mood: number) {
  if (mood < 25) return "solemn";
  if (mood < 40) return "tired";
  if (age >= 70) return "old";
  if (age < 9) return "cute";
  return mood >= 85 ? "smileBig" : mood >= 60 ? "smile" : "calm";
}
// Hair arrives, then goes grey.
export function drawPerson(
  look: Look,
  age: number,
  mood: number,
  shirt: string,
) {
  const covered = /^(hijab|turban|hat)/.test(look.hair);
  const head = age < 3 && !covered ? "noHair2" : look.hair;
  // Plain black shapes take no colour in the original drawings, so older people borrow the grey ones.
  const older =
    age >= 65 && !covered && !/^noHair/.test(look.hair)
      ? /^(short|flat|pomp|twists$|mohawk|shaved)/.test(look.hair)
        ? "grayShort"
        : /^(bun|long|corn)/.test(look.hair)
          ? "grayBun"
          : "grayMedium"
      : head;
  const grown = age >= 18;
  return createAvatar(openPeeps, {
    seed: "years-between",
    head: [older as "short1"],
    face: [expression(age, mood)],
    skinColor: [look.skin],
    headContrastColor: [age >= 65 ? "e8e1e1" : look.dye],
    clothingColor: [shirt.replace("#", "")],
    maskProbability: 0,
    facialHairProbability: grown && look.beard !== "none" ? 100 : 0,
    facialHair: [look.beard === "none" ? "chin" : look.beard],
    accessoriesProbability: look.lens === "none" ? 0 : 100,
    accessories: [look.lens === "none" ? "glasses" : look.lens],
  }).toDataUri();
}
