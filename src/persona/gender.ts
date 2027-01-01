import type { Life } from "../life";

export const genders = { f: "Female", m: "Male", x: "Non-binary" } as const;
export type Gender = keyof typeof genders;

// Names that read one way. Everybody else’s gender comes from the seed.
const women =
  "Maya Mina Pearl Edie Noor Bea Juno Esme Posy Lina Dilys Fern Indra Tamar Vesna Blythe Romy Corinne Yusra Ottilie Ngaire Junia Soledad Ondine Henrietta Nadine Marcia Sabine Fenella Rosalind Beatriz Isolde Tilda".split(
    " ",
  );
const men =
  "Leo Kai Tomas Femi Hugo Ravi Theo Otto Cosmo Arlo Soren Teddy Lowell Dale Casper Emrys Faisal Wendell Kofi Stavros Rafferty Lorcan Percival Gideon Clifford Duncan Conrad Ambrose Gavin Hamish Kester Lachlan Edwin Linus".split(
    " ",
  );
export const count = (text: string) =>
  [...text].reduce((n, c) => (Math.imul(n, 31) + c.codePointAt(0)!) >>> 0, 7);
export function usual(name: string): Gender | null {
  const first = name.split(" ")[0];
  return women.includes(first) ? "f" : men.includes(first) ? "m" : null;
}
// Somebody you could fall for is somebody you’d want to.
export const suits = (s: Life, name: string) =>
  !s.into || (usual(name) ?? s.into) === s.into;
export function genderOf(s: Life, name: string): Gender {
  const set = s.genders;
  if (set && Object.hasOwn(set, name)) return set[name];
  if (name === s.name && s.gender) return s.gender;
  if (!s.lineage) {
    if (name === s.people.mum.name) return "f";
    if (name === s.people.dad.name) return "m";
  }
  if (
    s.into &&
    [
      s.people.peer.name,
      s.lovers?.affair?.name,
      ...(s.connections?.others ?? []).map((r) => r.person.name),
    ].includes(name)
  )
    return s.into;
  return usual(name) ?? (count(name + s.seed) % 97 < 49 ? "f" : "m");
}
// Who in this life could carry a baby. Null when nobody has said.
export function carries(s: Life, other?: string) {
  if (!s.gender || s.gender === "x") return null;
  const them = other ? genderOf(s, other) : "x";
  if (them === s.gender) return "nobody";
  return s.gender === "f" ? "you" : "them";
}
const kin: Record<string, [string, string]> = {
  Child: ["Daughter", "Son"],
  Grandchild: ["Granddaughter", "Grandson"],
  Twin: ["Twin sister", "Twin brother"],
  "Older sibling": ["Older sister", "Older brother"],
  "Younger sibling": ["Younger sister", "Younger brother"],
  Spouse: ["Wife", "Husband"],
  "Former spouse": ["Former wife", "Former husband"],
  Partner: ["Girlfriend", "Boyfriend"],
  Parent: ["Mum", "Dad"],
  "Other parent": ["Mum", "Dad"],
};
export const kinWord = (role: string, gender: Gender) =>
  gender === "x" || !Object.hasOwn(kin, role)
    ? role
    : kin[role][gender === "f" ? 0 : 1];
// What to call somebody of this age.
export const personWord = (gender: Gender, age: number) =>
  gender === "x"
    ? "Non-binary"
    : gender === "f"
      ? age < 18
        ? "Girl"
        : "Woman"
      : age < 18
        ? "Boy"
        : "Man";

const isGender = (g: unknown) =>
  typeof g === "string" && Object.hasOwn(genders, g);
export function validGender(s: Life) {
  return (
    (s.gender === undefined || isGender(s.gender)) &&
    (s.into === undefined || s.into === "f" || s.into === "m") &&
    (s.genders === undefined ||
      (!!s.genders &&
        typeof s.genders === "object" &&
        !Array.isArray(s.genders) &&
        Object.keys(s.genders).length <= 12 &&
        Object.values(s.genders).every(isGender)))
  );
}
