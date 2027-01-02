import { born } from "./birthright/state";
import { newTraits } from "./traits";
import type { Life } from "./life";
import { freshLiving } from "./lifestyle/state";

// The chance that a life includes each optional story. Core systems such as school, promotions
// and family stay out of this list. So do things the player starts, such as a business.
export const storyOdds = {
  birthright: 0.5,
  notice: 0.55,
  wedding: 0.7,
  siblingPlan: 0.5,
  partnerOffer: 0.5,
  coupleMoney: 0.6,
  teenager: 0.6,
  neighbour: 0.5,
  rivalCleaner: 0.6,
  minaPartner: 0.6,
  reunion: 0.5,
  temptation: 0.6,
  // Moments from the school years that used to find everybody.
  schoolFair: 0.8,
  gamesNight: 0.6,
  shoebox: 0.7,
  timeCapsule: 0.6,
  // Career stories depend on taking that job, so they turn up more often.
  festival: 0.8,
  classroom: 0.8,
  patient: 0.8,
  corner: 0.8,
  apprentice: 0.8,
  oldProgram: 0.8,
  houseboat: 0.8,
  nightShow: 0.8,
};
export type Story = keyof typeof storyOdds;
const stories = Object.keys(storyOdds) as Story[];

// Each story has its own roll, so adding one never changes the others for a seed.
export function roll(seed: number, story: string) {
  let hash = 2166136261 ^ seed;
  for (const letter of story)
    hash = Math.imul(hash ^ letter.charCodeAt(0), 16777619);
  hash = Math.imul(hash ^ (hash >>> 15), 2246822507);
  hash = Math.imul(hash ^ (hash >>> 13), 3266489909);
  return ((hash ^ (hash >>> 16)) >>> 0) / 4294967296;
}
// Repeatable for the same life and year, so reloading never changes the result.
export const yearRoll = (s: Life, tag: string) =>
  roll((s.seed + Math.imul(s.age, 7919)) >>> 0, tag);
// How many birthdays back a life remembers being asked for something.
export const memory = 4;
// The share of birthdays each setting steers towards, for everyday scenes and for the paths you’ve
// chosen, which rest less. Something every year never rests.
const aims = { quiet: [0.15, 0.3], normal: [0.35, 0.6] };
const mixed = (s: Life) => s.missing !== undefined && s.seed !== 42;
// How full life has been lately: 0 when nobody’s asked for anything, 1 when every birthday did.
const fullness = (s: Life) =>
  (s.asked ?? []).filter((age) => age < s.age && age >= s.age - memory).length /
  memory;
// Even odds of a rest when life is as full as you asked for, and longer or shorter odds either side.
// Every scene that could come another year asks this, whoever it belongs to, so a life with five
// paths in it rests as often as a life with one.
export const restYear = (s: Life, mine = false) =>
  mixed(s) &&
  s.pace !== "busy" &&
  yearRoll(s, "pace") <
    0.5 + 2 * (fullness(s) - aims[s.pace ?? "normal"][Number(mine)]);
let hushed = false;
// Asks a path only for what it has promised or can’t put off.
export function onlyPromised<T>(ask: () => T): T {
  const was = hushed;
  hushed = true;
  try {
    return ask();
  } finally {
    hushed = was;
  }
}
// The share of years without everyday surprises. Anything you set in motion still arrives. A path
// you’ve chosen (mine) only slows down for a rest, or when you ask for quiet years.
export const paces = { quiet: 0.6, normal: 0.25, busy: 0 } as const;
export const quietYear = (s: Life, mine = false) =>
  hushed ||
  restYear(s, mine) ||
  ((!!s.pace || !!s.missing) &&
    (!mine || s.pace === "quiet") &&
    yearRoll(s, "pace") < paces[s.pace ?? "normal"]);
// Halves the gap to certain for a story the last life left out. One it included is a fifth less likely.
function chance(story: Story, last?: string[]) {
  const odds = storyOdds[story];
  if (!last) return odds;
  return last.includes(story) ? (1 + odds) / 2 : odds * 0.8;
}
// Call when a life begins. The list is saved, so reloads and later changes to the odds keep it.
export function mixStories(s: Life, last?: string[], family = "random") {
  s.missing = stories.filter((id) => roll(s.seed, id) >= chance(id, last));
  born(s, family);
  if (s.seed !== 42) s.traits ??= newTraits(s.seed);
  // Lives that begin here use the newer pay, tax and living costs. Saves from before keep theirs.
  s.living ??= freshLiving();
  return s;
}
// Saves from before the mix have no list and keep every story.
export function leftOut(s: Life, story: Story) {
  return !!s.missing?.includes(story);
}
export function validMix(s: Life) {
  const list = s.missing;
  return (
    list === undefined ||
    (Array.isArray(list) &&
      list.length <= 500 &&
      list.every((id) => typeof id === "string" && id.length <= 40) &&
      new Set(list).size === list.length)
  );
}
