import { raceMemory } from "../running";
import { did as pitchDid } from "../pitch/state";
import {
  common,
  has,
  knows,
  rare,
  secret,
  top,
  type AwardGroup,
} from "./shared";

export const away: AwardGroup = {
  id: "away",
  name: "Far from home",
  art: "compass",
  awards: [
    rare(
      "passport",
      "Two passports",
      "Gain New Zealand citizenship.",
      "scroll",
      (s) => knows(s, "city:citizen"),
    ),
    rare(
      "papers",
      "Papers in order",
      "Move overseas and become a citizen there.",
      "globe-hemisphere-east",
      (s) => s.abroad?.some((a) => a.status === "citizen"),
    ),
    common(
      "removed",
      "Seen to the airport",
      "Get thrown out of a country.",
      "airplane-takeoff",
      (s) => s.abroad?.some((a) => a.ending === "removed"),
    ),
    rare(
      "captain",
      "Ask the captain",
      "Work your way up to captain of a ship.",
      "anchor",
      (s) => (s.sea?.rank ?? 0) >= 3,
    ),
    top(
      "fleet",
      "More than one horizon",
      "Put your own fleet to sea.",
      "sailboat",
      (s) => s.sea?.end === "fleet",
    ),
    common(
      "wreck",
      "Still down there",
      "Lose a ship.",
      "waves",
      (s) => s.sea?.end === "wreck",
    ),
    secret(
      top(
        "ghost",
        "Sorry I’m late",
        "Come home from sea after being declared dead.",
        "ghost",
        (s) => s.sea?.end === "ghost",
      ),
    ),
    rare(
      "winter",
      "Nobody mentions the soup",
      "Spend a winter at the bottom of the world.",
      "snowflake",
      (s) => s.orbit?.trips.some((t) => t.kind === "ice"),
    ),
    top(
      "orbit",
      "You can see your house",
      "Live aboard a space station.",
      "planet",
      (s) => s.orbit?.trips.some((t) => t.kind === "orbit"),
    ),
    secret(
      top(
        "tibby",
        "She’s still got the hand",
        "Pull a crewmate through a closing airlock door.",
        "rocket-launch",
        (s) => has(s.orbit?.deeds, "saved"),
      ),
    ),
    top(
      "proved",
      "They’ll name it after you",
      "Finish an impossible project and prove it in public.",
      "lightbulb",
      (s) => s.quest?.past.some((q) => q.end === "won"),
    ),
    secret(
      top(
        "journey",
        "Four corners",
        "Take holidays in four different cities in one life.",
        "camera",
        (s) =>
          new Set(
            s.memories
              .filter((k) => k.startsWith("holiday:"))
              .map((k) => k.split(":")[2]),
          ).size >= 4,
      ),
    ),
  ],
};
export const stage: AwardGroup = {
  id: "stage",
  name: "Sport and stage",
  art: "trophy",
  awards: [
    common(
      "runner",
      "Finish line",
      "Take part in the community 5K or help out.",
      "flag-checkered",
      (s) => raceMemory(s),
    ),
    common(
      "album",
      "On the air",
      "Release a single.",
      "music-notes",
      (s) => s.music?.catalogue.length,
    ),
    common(
      "games",
      "Launch day",
      "Release your game with a friend.",
      "game-controller",
      (s) => knows(s, "friend:release"),
    ),
    common(
      "shelf",
      "A shelf of your own",
      "Publish three books.",
      "books",
      (s) => (s.books?.catalogue.length ?? 0) + (s.pen?.books.length ?? 0) >= 3,
    ),
    rare(
      "league",
      "Top of the table",
      "Win a football league title.",
      "soccer-ball",
      (s) => s.football?.titles,
    ),
    rare(
      "hoops",
      "Nothing but net",
      "Win a basketball cup.",
      "basketball",
      (s) => s.basketball?.titles,
    ),
    rare(
      "homed",
      "Not counting the goat",
      "Find homes for twenty rescued animals.",
      "cat",
      (s) => (s.rescue?.homed ?? 0) >= 20,
    ),
    common(
      "longedge",
      "Most kinds of rain",
      "Walk the whole Long Edge without taking the bus.",
      "mountains",
      (s) => s.trail?.signed && !s.trail.missed,
    ),
    common(
      "terrace",
      "Without complaint, or with",
      "Follow Marrow Town for twenty seasons.",
      "flag-pennant",
      (s) => (s.terrace?.seasons ?? 0) >= 20,
    ),
    top(
      "belt",
      "Could still duck",
      "Become a boxing champion.",
      "boxing-glove",
      (s) => s.boxing?.belts,
    ),
    top(
      "haddock",
      "The Golden Haddock",
      "Win a Golden Haddock for your acting.",
      "fish",
      (s) => s.acting?.awards,
    ),
    top(
      "longlamp",
      "Thanked the onions",
      "Win the Long Lamp for a book.",
      "lightbulb",
      (s) => s.pen?.books.some((b) => b.prize),
    ),
    rare(
      "supermarket",
      "Aisle nine",
      "Have a hit with your band.",
      "guitar",
      (s) => s.band?.hits,
    ),

    rare(
      "missed",
      "On every bus for the rest of time",
      "Miss the penalty.",
      "mask-sad",
      (s) => s.pitch && pitchDid(s.pitch, "penalty")?.won === false,
    ),
    secret(
      common(
        "busgossip",
        "The one on the 14 bus",
        "Be unmasked as the town gossip.",
        "megaphone",
        (s) => s.gossip?.named,
      ),
    ),
  ],
};
