// What a partner can be like. Each one is fixed by the seed when you meet, then changes with the years.
export const natures = {
  steady: {
    label: "steady",
    first: "They line up the salt and pepper while they listen.",
    learned: "does what they said, on the day they said it",
    refuse: "“No,” {n} said, kindly, the way you’d tell someone about a step.",
    pull: -10,
    yes: 10,
  },
  loud: {
    label: "loud",
    first: "The next table has stopped pretending not to listen to them.",
    learned: "argues at full volume and forgets it by breakfast",
    refuse: "“Absolutely not,” said {n}, and so, from the wall, did next door.",
    pull: 8,
    yes: 5,
  },
  charmer: {
    label: "charming",
    first: "The waiter has brought them something they didn’t order.",
    learned: "is adored by everyone and home by nobody’s clock",
    refuse:
      "{n} laughed, kissed your forehead and changed the subject so well that it was Thursday before you noticed.",
    pull: 5,
    yes: 0,
  },
  dreamer: {
    label: "a dreamer",
    first: "They’ve drawn a house on the napkin. It has a slide.",
    learned: "has started eleven things and loved all of them",
    refuse: "{n} said they’d think about it, and thought about a boat.",
    pull: 2,
    yes: 12,
  },
  worrier: {
    label: "a worrier",
    first: "They’ve already checked where the exits are, and told you.",
    learned: "rings to say they’ve arrived, and to ask if you have",
    refuse: "{n} made a list of what could go wrong and gave you a copy.",
    pull: 6,
    yes: -4,
  },
  climber: {
    label: "ambitious",
    first: "They look at the clock twice. The second time they let you see.",
    learned: "wants more, and has a date in mind for it",
    refuse: "“Not at this stage,” said {n}, as if there’d been a meeting.",
    pull: 6,
    yes: -2,
  },
  clown: {
    label: "never serious",
    first: "They’ve been doing the menu in a voice for nine minutes.",
    learned: "makes a joke every time you ask a real question",
    refuse: "{n} said no in the voice. You hate the voice.",
    pull: 0,
    yes: 4,
  },
  loner: {
    label: "private",
    first: "They answer every question a second after you’ve given up on it.",
    learned: "needs a door between you some evenings, and always opens it",
    refuse: "{n} went for a walk instead of answering. It was a long walk.",
    pull: 2,
    yes: -8,
  },
  // Never offered as a joke. It starts out looking like devotion.
  grip: {
    label: "controlling",
    first: "They remember everything you say. Nobody’s ever listened so hard.",
    learned: "keeps track of where you are",
    refuse: "{n} didn’t say anything. The flat went very quiet around you.",
    pull: 25,
    yes: 20,
  },
};
export type Nature = keyof typeof natures;

export const wants = {
  wed: {
    label: "to be married, in front of people",
    title: "The question of the cake",
    ask: "“I’ve been to nineteen weddings with you,” {n} says. “I know what fish I like. I’d like to know if there’s going to be a twentieth.”",
  },
  child: {
    label: "a child",
    title: "Two pages of names",
    ask: "{n} has a list of names in the back of a recipe book. It’s two pages long, and some have been crossed out for years. “I’m not cross,” {n} says. “I’m counting.”",
  },
  quiet: {
    label: "a year of just the two of you, a long way from everyone",
    title: "The hut",
    ask: "There’s a hut for rent at the end of a road that isn’t on the map. {n} has had the photo in their wallet since before you met. “One year,” {n} says. “Or I’ll go and look at it by myself.”",
  },
  shop: {
    label: "to quit work and open a cheese shop",
    title: "Smells like Tuesday",
    ask: "{n} has found an empty shop. It used to sell fishing tackle and still does, by smell. “Cheese,” says {n}, standing in the middle of it with both arms out. “I’m forty per cent sure. I’ve never been forty per cent sure of anything.”",
  },
  home: {
    label: "to move back near the people they grew up with",
    title: "A bus from the old town",
    ask: "{n}’s old street has a house for sale, four doors from the one with their height on the door frame. “You’ve had me here for years,” {n} says. “I’d like to have you there.”",
  },
  stage: {
    label: "to sing in front of people who’ve paid",
    title: "The good microphone",
    ask: "{n} has been singing in the car for as long as you’ve known them. Tonight they turn the engine off and keep going. “I want to do it properly,” {n} says. “I want a band, and I want you not to make the face.”",
  },
};
export type Want = keyof typeof wants;

// How a trade reads after a name, and how much money comes with it from 0 to 3.
export const trades = {
  ferry: ["drives the night ferry", 1],
  undertaker: ["is an undertaker", 1],
  tax: ["inspects taxes", 1],
  baker: ["gets up at three to bake bread", 0],
  stunts: ["falls off buildings for television", 1],
  dentist: ["is a dentist", 2],
  bees: ["moves bees for a living", 0],
  weddings: ["sings at weddings", 0],
  teacher: ["teaches geography to people who don’t want it", 0],
  boats: ["sells boats to people who can’t sail", 2],
  tuner: ["tunes pianos", 0],
  parking: ["owns eleven car parks", 3],
  carpets: ["is heir to a carpet fortune", 3],
  surgeon: ["replaces hips", 3],
  actor: ["is between plays, and has been since spring", 0],
  locks: ["mends locks", 1],
} as const;
export type Trade = keyof typeof trades;

export const secrets = {
  spouse: "is still married to somebody else",
  debt: "owes $18,000",
  child: "has a grown child they’d never mentioned",
  past: "went to prison before you met",
  rich: "has been hiding a great deal of money",
  none: "has no secrets, and is embarrassed about it",
} as const;
export type Secret = keyof typeof secrets;

// What they won’t forgive.
export const limits = {
  lies: "being lied to",
  crime: "anything that ends with the police at the door",
  absence: "being an afterthought",
  habit: "living with a drinker, a gambler or a pill bottle",
  debt: "opening a bill and finding out",
  public: "being made to look a fool in front of people",
} as const;
export type Limit = keyof typeof limits;

// Things people give up without being asked, and remember for thirty years.
export const given = {
  job: ["the job in Lisbon", "a job in Lisbon"],
  drums: ["the drums", "the drums"],
  thursdays: ["Thursdays with your oldest friends", "their Thursdays"],
  novel: ["the novel in the drawer", "the novel in their drawer"],
  bike: ["the motorbike", "their motorbike"],
  flat: ["the flat with the sea in one window", "their flat by the sea"],
  smoking: ["smoking, mostly", "smoking, mostly"],
  faith: ["Sunday mornings in church", "their church"],
} as const;
export type Given = keyof typeof given;

// How each season of a long relationship begins. The journal picks one a life hasn’t used lately.
export const seasons = {
  new: {
    name: "the first years",
    text: [],
    cheer: 0,
    close: 2,
  },
  good: {
    name: "the good years",
    text: [
      "You and {n} have a joke that takes no words now. It’s mostly eyebrows.",
      "You caught {n} singing to the dishes and stood in the hall until the song was over.",
      "You and {n} got the good seats on the bus and talked about nobody important until the depot.",
      "{n} warmed your side of the bed and denied it.",
      "{n} saved you the last of everything all year, and mentioned it only twice.",
      "You and {n} got lost on a walk and were both pleased about it, though not at the same time.",
      "{n} rang you at lunch, for nothing, and it was the best part of the day.",
    ],
    cheer: 4,
    close: 4,
  },
  dull: {
    name: "the dull years",
    text: [
      "You and {n} talked about the boiler for most of the winter. It’s a good boiler.",
      "You told {n} a story. They finished it for you, correctly.",
      "You and {n} spent an evening in one room with two screens and said goodnight like colleagues.",
      "{n} asked what you were thinking. You were thinking about bins. So were they.",
      "You and {n} read the same menu for a quarter of an hour and ordered what you always order.",
      "{n} told you some news. You’d told {n} the same news on Tuesday.",
    ],
    cheer: -2,
    close: -3,
  },
  terrible: {
    name: "the terrible year",
    text: [
      "You and {n} stopped fighting, which was worse. Every door in the house learned to close quietly.",
      "You and {n} divided the fridge into shelves. Nobody said it was a sign.",
      "You learned to tell from the car engine what sort of evening {n} was bringing home.",
    ],
    cheer: -10,
    close: -8,
  },
  second: {
    name: "the second honeymoon",
    text: [
      "You came home early and so did {n}, and you both stood in the kitchen, oddly shy.",
      "{n} bought new glasses and looked at you through them for a long time. “Oh,” they said. “There you are.”",
      "You and {n} missed a party you’d both bought clothes for, by staying in and wearing them.",
    ],
    cheer: 10,
    close: 10,
  },
} as const;
export type Season = keyof typeof seasons;

export const ways = {
  true: {
    name: "One true love",
    terms: "closer each year, and a long way to fall",
  },
  serial: {
    name: "One at a time, until it goes stale",
    terms: "always the good part, never the middle",
  },
  breaker: {
    name: "Break hearts",
    terms: "good for the spirits, bad for your name and your own heart",
  },
  digger: {
    name: "Marry money",
    terms: "gifts and settlements, if they don’t work it out",
  },
  open: {
    name: "An open marriage",
    terms: "needs a partner who agrees and rules that hold",
  },
  single: {
    name: "Happily single",
    terms: "calmer every year, and nobody’s hair in the plughole",
  },
  romantic: {
    name: "Hopeless romantic",
    terms: "big gestures at long odds, and you never quite learn",
  },
  runaway: {
    name: "Always say yes, never say “I do”",
    terms: "engagements, windows and a growing reputation",
  },
} as const;
export type Way = keyof typeof ways;
