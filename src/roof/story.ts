import type { Life } from "../life";
import { people, type Way } from "./state";

const memories: Record<string, string> = {
  chair: "Chaired the residents’ committee after a one-vote coup.",
  strike: "Led a rent strike and got the whole building a better deal.",
  fence: "Went to court for eleven centimetres of land and won.",
  works: "Ate dinner in a sunken lounge of their own design.",
  squat: "Lived in a disused printworks with a shelf of their own.",
  slum: "Made a name as a slum landlord.",
  museum: "Ran a museum of failed inventions from home.",
  out: "Lost a home and started again in a temporary room.",
  lost: "Lost the flat to a hole in the lounge floor.",
  paid: "Lived to see the last mortgage payment clear.",
  fine: "Paid dearly for a kitchen wall you could put a finger through.",
  return: "Was still remembered on the street twenty years later.",
};
export function roofNotice(s: Life) {
  const r = s.roof;
  if (!r) return null;
  const big = [
    "lost",
    "slum",
    "museum",
    "strike",
    "fence",
    "squat",
    "chair",
    "works",
    "paid",
    "out",
    "return",
  ].find((k) => r.history.some((d) => d.key === k));
  if (big) return memories[big];
  const way = (Object.keys(r.years) as Way[]).sort(
    (a, b) => r.years[b]! - r.years[a]!,
  )[0];
  if (way && r.years[way]! >= 3)
    return {
      clean: "Kept a spotless house.",
      open: "Always had room for one more.",
      party: "Kept the street up for years.",
      quiet: "Preferred their own company.",
      build: "Never quite finished the renovations.",
      hoard: "Threw very little away.",
      watch: "Knew the business of every house in the street.",
      bad: "Outlasted several letting agents.",
    }[way];
  return null;
}
export function roofStories(s: Life) {
  const r = s.roof;
  if (!r) return [];
  const lines = new Set<string>();
  for (const d of r.history) {
    if (memories[d.key] && d.key !== "return") lines.add(memories[d.key]);
    if (d.key === "left" && d.who !== undefined)
      lines.add(
        "At " + d.age + " you found " + people[d.who][0] + "’s key in a mug.",
      );
  }
  const line: Record<string, [string, string]> = {
    oldTin: [
      "You got your $50 back twenty years after it went in the biscuit tin.",
      "You sent the old hardship tin round for a second generation.",
    ],
    oldKey: [
      "The spare key still opened the gate after the house was gone.",
      "You returned a key you’d kept safe for decades.",
    ],
    oldDoor: [
      "You met your old housemate over tea and recognised the chairs first.",
      "You kept the spoon your old housemate sent back.",
    ],
    oldBand: [
      "The pianist you encouraged as a child played for you backstage.",
      "You heard the child from the street concert on the radio, all grown up.",
    ],
    oldHouse: [
      "You took the estate agent through the history of the sunken lounge.",
      "You still knew the measurements of the flat you’d lost.",
    ],
    oldSquat: [
      "You supplied the names missing from the printworks plaque.",
      "You went back after dark to see where you used to sleep.",
    ],
    oldCourt: [
      "You narrated a film about eleven centimetres of land.",
      "You sold the archive rights to your fence dispute.",
    ],
    oldFund: [
      "You addressed a new generation of striking tenants.",
      "You kept the agreement that brought the rent down.",
    ],
  };
  for (const scene of r.seen) {
    if (line[scene.key]) lines.add(line[scene.key][scene.answer]);
  }
  if (r.mate)
    lines.add("You shared your home with " + people[r.mate.id][0] + ".");
  const notice = roofNotice(s);
  if (notice) lines.add(notice);
  return [...lines];
}
