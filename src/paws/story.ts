import type { Life } from "../life";
import { companion } from "../pets";
import {
  count,
  ctx,
  did,
  hasShell,
  lost,
  shellAge,
  up,
  was,
  type Ctx,
} from "./state";

// What they all came to. The first that fits is the one people remember.
const legacies: [
  fits: (c: Ctx) => unknown,
  you: (c: Ctx) => string,
  obituary: (c: Ctx) => string,
][] = [
  [
    (c) => did(c.q, "bust"),
    (c) => `There’s a statue of ${was(c, "ballot").name} outside the library.`,
    (c) =>
      `Lived with ${was(c, "ballot").name}, the only mayor that anybody ever liked.`,
  ],
  [
    (c) => did(c.q, "row"),
    () => "You knew nineteen dogs by name, and none of the people.",
    (c) =>
      `Was known in the park for years as ${was(c, "park").name}’s lot. They all came.`,
  ],
  [
    (c) => did(c.q, "sandwich"),
    (c) => `You left ${was(c, "bang").name} where there was a girl to go to.`,
    () => "Once found a lost dog, saw how happy it was, and said hello.",
  ],
  [
    (c) => did(c.q, "armchair", 0),
    (c) => `You’ve got a chair that was left to ${was(c, "collar").name}.`,
    () =>
      "Shared a cat with a woman for years, and only met her because of her hip.",
  ],
  [
    (c) => did(c.q, "owed"),
    (c) => `You did four thousand walks that were ${did(c.q, "owed")!.who}’s.`,
    (c) =>
      `Was owed four thousand walks by ${did(c.q, "owed")!.who}, and was being paid back.`,
  ],
  [
    (c) => did(c.q, "steven"),
    () => "There were nine Stevens, and you only bought seven.",
    () =>
      "Bought seven identical goldfish, and was never told about the other two.",
  ],
  [
    (c) => did(c.q, "poster", 1),
    () => "There’s a poster in the glove box.",
    () => "Had somebody else’s pet for years, and knew.",
  ],
  [
    (c) => did(c.q, "jumper", 0),
    (c) => `${was(c, "split").name} kept your old jumper, and you went.`,
    (c) =>
      `Sat on a floor all night with an old love and an old ${was(c, "split").dog ? "dog" : "cat"}, and was glad of both.`,
  ],
  [
    (c) => did(c.q, "lap"),
    (c) => `${did(c.q, "lap")!.who} was allergic, and never let go.`,
    (c) =>
      `Was loved by somebody who sneezed for years sooner than mention it.`,
  ],
  [
    (c) => did(c.q, "right"),
    () => "You’ve got ten shoes that don’t fit anybody, and they’re a set.",
    () =>
      "Leaves ten shoes, size eleven, nine of them left. It’s a long story.",
  ],
  [
    (c) => did(c.q, "farm", 0),
    (c) =>
      `There really was a farm. You drove ${c.s.people.friend.name} there.`,
    () => "Once drove a friend to the farm the dog had gone to. It was there.",
  ],
  [
    (c) => did(c.q, "kennel", 0),
    () => "You read aloud to the ones who didn’t like people.",
    () =>
      "Read whole novels to dogs who didn’t like people. Most of them came round.",
  ],
  [
    (c) => did(c.q, "cards") && c.s.seed % 2,
    () => "The vet kept a card for every one of them.",
    (c) =>
      `${did(c.q, "first", 0) ? "Held" : "Watched"} ${was(c, "first").name} while a young vet learned how. She kept the card.`,
  ],
  [
    (c) => did(c.q, "smoke") && did(c.q, "smoke")!.won !== false,
    (c) => `You’re here because ${was(c, "smoke").name} stood on your chest.`,
    (c) =>
      `Had ${was(c, "smoke").name} to thank for everything after ten to four one morning.`,
  ],
  [
    (c) => c.s.pets!.filter((p) => p.old).length >= 2,
    () => "You always asked about the old one at the end.",
    () => "Always asked about the old one at the end of the row.",
  ],
  [
    (c) => c.s.pets!.some((p) => p.left === "court"),
    () => "You don’t talk about the one they took.",
    () => "Had a dog taken away, and walked home the long way ever after.",
  ],
  [
    (c) => did(c.q, "ashes"),
    () => "You said goodnight to a rabbit for years, and meant it.",
    () =>
      "Said goodnight every evening to a box that turned out to be a rabbit.",
  ],
  [
    (c) => lost(c.s) >= 3,
    (c) => `You’ve said “never again” ${count(lost(c.s))} times.`,
    (c) =>
      `Said “never again” ${count(lost(c.s))} times, and meant it each time.`,
  ],
  [
    (c) => lost(c.s) >= 1,
    (c) => `There’s a dent in the sofa, and most of it was ${c.name}.`,
    (c) => `Left a dent in the sofa, most of which was ${c.name}.`,
  ],
  [
    (c) => c.pet.rehomed !== undefined,
    () => "You had a pet, for a while.",
    (c) =>
      `Had ${c.dog ? "a dog" : "a cat"} once, for a while, and kept the bowl.`,
  ],
];
const legacy = (c: Ctx) => legacies.find(([fits]) => fits(c));

export function pawsStories(s: Life) {
  if (!s.pets?.length || !s.paws) return [];
  const c = ctx(s);
  const out = [];
  if (hasShell(c.q))
    out.push(
      `The Brigadier’s ${shellAge(c)}, and is ${c.q.keeper ? `going to ${c.q.keeper}, in time` : "in no hurry"}.`,
    );
  else if (did(c.q, "gone")) out.push("You once lost a race with a tortoise.");
  const line = legacy(c)?.[1](c);
  if (line) out.push(line);
  return out;
}
// Somebody has to have the blue bowl.
export function pawsFacts(s: Life) {
  if (!s.pets?.length || !s.paws) return [];
  const c = ctx(s);
  const out = [];
  const line = legacy(c)?.[2](c);
  if (line) out.push(line);
  const now = companion(s);
  if (now)
    out.push(
      c.q.heir
        ? `${up(c.q.heir)} has ${now.name}, and the blue bowl.`
        : `${now.name} waited by the door for a week, and then went home with the vet.`,
    );
  if (hasShell(c.q))
    out.push(
      `Is survived by a tortoise of ${shellAge(c)}, who’s ${c.q.keeper ? `gone to ${c.q.keeper}` : "been told, and is thinking about it"}.`,
    );
  return out;
}
