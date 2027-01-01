import { museObituary } from "../songs/story";
import type { Life } from "../life";
import { pitchObituary } from "../pitch/story";

import { penObituary } from "../pen/story";

// What an obituary would pick out of a life’s pastimes. Three at most.
export function pastimeFacts(s: Life) {
  const music = museObituary(s);
  const { boxing, acting, band, rescue, trail, terrace, loft, gossip } = s;
  const football = pitchObituary(s);
  const facts: [unknown, string][] = [
    [football, football ?? ""],
    [boxing?.belts, "Was a boxing champion, and could still duck."],
    [acting?.awards, "Won a Golden Haddock and kept it well away from guests."],
    [music, music ?? ""],
    [band?.hits, "Had a song that still turns up in supermarkets."],
    [
      (rescue?.homed ?? 0) >= 20,
      `Found homes for ${rescue?.homed} animals, not counting the goat.`,
    ],
    [
      trail?.signed && !trail.missed,
      "Walked the whole of the Long Edge, in most kinds of rain.",
    ],
    [gossip?.named, "Was, it turned out, the one on the 14 bus."],
    [
      (terrace?.seasons ?? 0) >= 20,
      `Followed Marrow Town for ${terrace?.seasons} seasons without complaint, or with.`,
    ],
    [penObituary(s), penObituary(s) ?? ""],
    [(loft?.wins ?? 0) >= 3, "Raced pigeons. Some of them won."],
  ];
  return facts
    .filter(([earned]) => earned)
    .slice(0, 3)
    .map(([, line]) => line);
}
