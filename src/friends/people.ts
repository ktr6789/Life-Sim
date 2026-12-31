import { money } from "../relationships/shared";

// Everybody who could end up in your circle. The seed decides who does, and what they turn out to be.
export const names = {
  faisal: "Faisal",
  corinne: "Corinne",
  wendell: "Wendell",
  yusra: "Yusra",
  ottilie: "Ottilie",
  kofi: "Kofi",
  stavros: "Stavros",
  ngaire: "Ngaire",
  junia: "Junia",
  rafferty: "Rafferty",
  soledad: "Soledad",
  lorcan: "Lorcan",
  percival: "Percival",
  gideon: "Gideon",
  sorrel: "Sorrel",
  ondine: "Ondine",
};
export const natures = {
  blunt: {
    learned: "says it, and then asks if you wanted to hear it",
    stay: 2,
  },
  soft: { learned: "cries at adverts for insurance", stay: 4 },
  wild: {
    learned: "is always the one who knows somewhere else to go",
    stay: -3,
  },
  dry: { learned: "has never once admitted to enjoying anything", stay: 2 },
  grand: {
    learned: "tells every story as though there were a balcony",
    stay: -2,
  },
  nervy: { learned: "reads the exits before the menu", stay: 1 },
  steady: { learned: "turns up, with the right screwdriver", stay: 6 },
  sly: { learned: "knows what everybody paid for everything", stay: -4 },
};
export type Nature = keyof typeof natures;
// What they do, and how much money it makes from 0 to 3.
export const jobs = {
  crane: ["drives a crane", 1],
  oboe: ["teaches the oboe to people who don’t want to learn it", 1],
  teeth: ["makes false teeth", 2],
  parking: ["is a parking inspector", 1],
  adverts: ["does voices for adverts", 2],
  vans: ["moves other people’s furniture", 1],
  stars: ["writes horoscopes", 1],
  sleep: ["puts people to sleep for surgeons", 3],
  lifts: ["mends lifts", 2],
  coffins: ["runs a funeral home", 2],
  nothing: ["is between things", 0],
  museum: ["guards a museum nobody has tried to rob", 1],
  yachts: ["sells boats to people who can’t park", 3],
  bees: ["keeps bees, loosely", 0],
} as const satisfies Record<string, readonly [string, number]>;
export type Job = keyof typeof jobs;
export const wishes = {
  sea: [
    "to live where they can hear the sea",
    "moved to a house where you can hear the sea. They’ve bought earplugs",
  ],
  stage: [
    "to be on a stage, once, on purpose",
    "stood on a stage and said four lines. You’ve had them quoted at you since",
  ],
  cafe: [
    "to open a café with six tables",
    "opened a café with six tables. Two of them wobble, by design, they say",
  ],
  degree: [
    "to finish the degree",
    "finished the degree, and wore the hat home on the bus",
  ],
  father: [
    "to find their father",
    "found their father. He’s a bus inspector, and he has the ears",
  ],
  win: [
    "to win something, anything, once",
    "won the regional marrow cup. Nobody’s allowed to say “marrow” lightly",
  ],
  quiet: [
    "to be left alone for a year",
    "had a whole year of being left alone, and rang you on the last day of it",
  ],
  sorry: [
    "to have their brother say sorry",
    "got an apology from their brother. It took nineteen years and was a text",
  ],
} as const satisfies Record<string, readonly [string, string]>;
export type Wish = keyof typeof wishes;
export const flaws = {
  drink: "drinks more than they say, and says quite a lot",
  borrow: "borrows, and then gets hurt when you remember",
  late: "has been late to everything since they were born",
  lies: "lies about small things, for practice",
  temper: "goes off like a car alarm",
  envy: "can’t hear good news about you without sitting down",
  cards: "owes money to a man with a card table",
  advice: "gives advice the way other people sweat",
};
export type Flaw = keyof typeof flaws;
export const secrets = {
  degree: "never qualified as anything",
  name: "had a different name until they were twenty-six",
  rich: "has a great deal of money and is ashamed of it",
  you: "has been in love with you for years",
  told: "told somebody something of yours, once, and it cost you",
  double: "has a second household across town",
  none: "hasn’t got one, and worries about it",
};
export type Secret = keyof typeof secrets;

// The sort of friend you’ve decided to be. It carries on every year.
export const ways = {
  loyal: {
    name: "The loyal one",
    terms: "people stay, and lean on you",
    said: "You’ve decided to be the one who turns up. You’ve bought a torch and a big saucepan.",
  },
  fun: {
    name: "The fun one",
    terms: `costs ${money(400)} a year, and people ring when it’s good`,
    said: "You’ve decided life’s for enjoying. You’ve bought a shirt with parrots on it, to save time.",
  },
  organiser: {
    name: "The organiser",
    terms: "the group holds, and you do the washing up",
    said: "You’ve started a calendar. You’ve given everybody a colour. Nobody asked for beige.",
  },
  rescuer: {
    name: "The rescuer",
    terms: `costs ${money(600)} a year, and finds trouble`,
    said: "You’ve told everybody they can ring at any hour. They’ve begun.",
  },
  user: {
    name: "The one who’s after something",
    terms: "small gains, until people notice",
    said: "You went through your address book and wrote what each of them was for.",
  },
  gossip: {
    name: "The one who tells",
    terms: "you hear everything, and so does everybody",
    said: "You’ve decided a secret’s only a story nobody has had the sense to tell yet.",
  },
  vanisher: {
    name: "The one who disappears",
    terms: "peace and quiet, and fewer people",
    said: "You’ve turned your phone face down. It buzzed for a while, like something under a glass.",
  },
  loner: {
    name: "A loner, by choice",
    terms: "your own company stops hurting",
    said: "You’ve decided you like people best through a window. You’ve cleaned the window.",
  },
};
export type Way = keyof typeof ways;

// Why you can’t stand them.
export const causes = {
  space: "takes your parking space and waves",
  job: "got the thing you’d been promised",
  envy: "has your life, with better curtains",
  lover: "told somebody you loved the worst thing about you",
  betray: "used to be your friend",
  crime: "gave your name to the police, spelled correctly",
};
export type Cause = keyof typeof causes;
export const foes = [
  "Clifford Plumb",
  "Henrietta Tunks",
  "Duncan Sprott",
  "Nadine Bisset",
  "Conrad Slade",
  "Marcia Loftus",
  "Ambrose Crewe",
  "Sabine Crumb",
];
export const spouses = [
  "Gavin",
  "Fenella",
  "Hamish",
  "Rosalind",
  "Kester",
  "Beatriz",
  "Lachlan",
  "Isolde",
];
export const wards = ["Edwin", "Tilda", "Linus"];
