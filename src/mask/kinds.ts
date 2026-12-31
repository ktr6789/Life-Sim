// The lies you can live. Everything else about them is worked out from these tables.
type Step = [label: string, odds: number, cost: number, pay: number];
type Lie = {
  name: string;
  terms: string;
  // What goes in front of the surname you’re using, if anything does.
  title?: string;
  offence: "fraud" | "secrets";
  // What it brings in each year once you’re all the way in, and what one last job is worth.
  wage: number;
  big: number;
  steps: [Step, Step, Step, Step];
  // One line a year, while it’s going on.
  lines: [string, string, string];
};
export const kinds = {
  grift: {
    name: "The long con",
    terms: "slow, dear to set up, and one enormous payday",
    offence: "fraud",
    wage: 14000,
    big: 95000,
    steps: [
      ["Find somebody with money and a grudge", 72, 500, 0],
      ["Rent an office with a brass plate", 66, 3000, 0],
      ["Let them win a little", 60, 4000, 2000],
      ["Take the big investment", 48, 2000, 38000],
    ],
    lines: [
      "You own eleven brass plates now. They’re all for companies, and all of the companies are you.",
      "You sent out an annual report. It had a photograph of a mine. It’s a very nice photograph, and it’s of a different mine.",
      "A man shook your hand for so long this year that you had time to read his watch.",
    ],
  },
  doctor: {
    name: "The doctor without a degree",
    terms: "a real wage, real patients and real harm",
    title: "Dr",
    offence: "fraud",
    wage: 26000,
    big: 60000,
    steps: [
      ["Frame a certificate", 76, 600, 0],
      ["Get taken on at a small clinic", 62, 800, 9000],
      ["Learn what you can from the nurses", 64, 500, 14000],
      ["Be made head of the department", 48, 1000, 24000],
    ],
    lines: [
      "You’ve found that if you say “hm” and wait, people tell you what’s wrong with them.",
      "You read a whole book about kidneys. There are two of them, which came as a relief.",
      "You were thanked by a hundred and nine people this year. You wrote the number down, and then you burned it.",
    ],
  },
  pilot: {
    name: "The pilot who can’t fly",
    terms: "travel, a hat and a cheque-book",
    title: "Captain",
    offence: "fraud",
    wage: 17000,
    big: 70000,
    steps: [
      ["Buy the uniform and walk through an airport", 78, 900, 0],
      ["Fly everywhere for nothing, in the spare seat", 66, 300, 3000],
      ["Give a talk to the trainees", 60, 200, 9000],
      ["Be offered a route of your own", 46, 500, 20000],
    ],
    lines: [
      "You’ve been to thirty-one countries, and in all of them you sat behind the person who was flying.",
      "Nobody has ever asked a person in that hat for anything but directions.",
      "You can say “a little bit of weather” in a way that makes two hundred people do up their belts.",
    ],
  },
  heir: {
    name: "The lost heir",
    terms: "a family, a house and a dead child’s name",
    title: "the Hon.",
    offence: "fraud",
    wage: 20000,
    big: 120000,
    steps: [
      ["Learn the family’s dead by heart", 78, 300, 0],
      ["Meet the old nurse", 62, 900, 0],
      ["Stay for the whole summer", 58, 1500, 6000],
      ["Be read into the will", 44, 3000, 60000],
    ],
    lines: [
      "They’ve given you your old room back. You’d never seen it before, and you cried anyway, and it wasn’t all acting.",
      "Somebody at the long table said you’ve got your grandfather’s ears. You looked at them in a spoon for some time.",
      "You’ve been told off for something you did when you were four. You’ve said sorry.",
    ],
  },
  forger: {
    name: "The forger",
    terms: "skilled, solitary, and it hangs about for centuries",
    offence: "fraud",
    wage: 18000,
    big: 110000,
    steps: [
      ["Learn one dead painter’s hands", 74, 700, 0],
      ["Age a canvas in the oven", 68, 900, 2000],
      ["Write the letters that say where it’s been", 58, 2500, 15000],
      ["Put one through a great auction house", 46, 4000, 55000],
    ],
    lines: [
      "The kitchen smells of linseed and burnt dust. You’ve had to tell people it’s a quiche.",
      "You finished a landscape by a man who’s been dead for two hundred years. It’s one of his better ones.",
      "An expert wrote nine pages about the sadness in the brushwork. You’d had a cold.",
    ],
  },
  seer: {
    name: "The psychic",
    terms: "cheap to start, and people cry on you",
    title: "Madame",
    offence: "fraud",
    wage: 21000,
    big: 80000,
    steps: [
      ["Learn to read a room", 80, 200, 500],
      ["Take a booth on the pier", 72, 900, 3500],
      ["See private clients", 62, 1200, 12000],
      ["Fill a theatre", 50, 5000, 30000],
    ],
    lines: [
      "You said, “I’m getting a J.” There’s always a J.",
      "Nobody’s dead relations have ever been angry with them. It’s remarkable, and it’s good for trade.",
      "You told a woman she’d go on a journey, and she missed the last bus finding out where.",
    ],
  },
  guru: {
    name: "The wellness guru",
    terms: "jars, retreats and other people’s kitchens",
    offence: "fraud",
    wage: 28000,
    big: 100000,
    steps: [
      ["Put something in a jar", 78, 800, 2000],
      ["Run a weekend retreat", 68, 3000, 9000],
      ["Write the book", 58, 2500, 18000],
      ["Open the Institute", 48, 9000, 42000],
    ],
    lines: [
      "You’ve banned bread, chairs and the word “but”. You had a sandwich in the car.",
      "Four thousand people got up at five and hummed because you told them to. You were asleep.",
      "Somebody wrote to say that your cold porridge had saved their marriage. Somebody else wrote about the same porridge, through a solicitor.",
    ],
  },
  suitor: {
    name: "The marriage swindler",
    terms: "candlelight, somebody’s savings and somebody’s heart",
    offence: "fraud",
    wage: 12000,
    big: 85000,
    steps: [
      ["Be lonely in the right hotel", 74, 1200, 0],
      ["Be introduced to the family", 64, 800, 0],
      ["Get engaged", 58, 2000, 8000],
      ["Mention a temporary difficulty", 48, 500, 40000],
    ],
    lines: [
      "You’ve got one good suit, one good story about the sea and three birthdays.",
      "You cried at the opera again. It’s always the same bit, and you’ve always just looked at your watch.",
      "You’ve been introduced to a great many aunts. The aunts always know.",
    ],
  },
  spy: {
    name: "The informer",
    terms: "a small wage from people who won’t say who they are",
    offence: "secrets",
    wage: 16000,
    big: 65000,
    steps: [
      ["Have lunch with somebody who doesn’t give a name", 78, 100, 1500],
      ["Join the people you’ll be reporting on", 66, 200, 6000],
      ["Be trusted with the keys", 58, 300, 10000],
      ["Be asked to run the whole thing", 48, 300, 22000],
    ],
    lines: [
      "You filed forty reports this year. One of them was about you. You came out of it rather well.",
      "You know which of them takes three sugars, and which of them would go to prison for the others. It’s the same one.",
      "You left an envelope behind a cistern. It was gone in the morning, and so was the cistern.",
    ],
  },
  double: {
    name: "The two families",
    terms: "costs money, brings none in, and you’ll never be bored",
    offence: "fraud",
    wage: -7000,
    big: 0,
    steps: [
      ["Tell one small lie about a train", 84, 100, 0],
      ["Keep a toothbrush in another town", 70, 1500, 0],
      ["Have two Christmases", 60, 3000, 0],
      ["Sign for a second house", 52, 8000, 0],
    ],
    lines: [
      "You had two Christmas dinners again. You’ve been to a doctor about sprouts.",
      "You’ve got two sets of keys, two anniversaries and one very complicated drawer.",
      "You called somebody by the right name in the wrong kitchen, and coughed until it was over.",
    ],
  },
} satisfies Record<string, Lie>;
export type Kind = keyof typeof kinds;
export const lie = (k: Kind): Lie => kinds[k];

// Titles don’t sit in front of these, so everybody borrows from the same two lists.
export const firsts = [
  "Auden",
  "Emlyn",
  "Merrin",
  "Lindsay",
  "Sidney",
  "Vivian",
  "Evelyn",
  "Aubrey",
  "Carey",
];
export const lasts = [
  "Penwarden",
  "Hesketh",
  "Sallis",
  "Tamworth",
  "Brackley",
  "Oakhanger",
  "Saltmarsh",
  "Greville",
  "Wrexham",
  "Stourbridge",
  "Marchmont",
  "Vandermeer",
];
export const chums = [
  "Lettice Swann",
  "Sefton Crake",
  "Cosima Tolland",
  "Pascoe Quayle",
  "Vesper Loxley",
];
export const chumWays = [
  "can cry out of either eye",
  "has never told you the truth about lunch",
  "does all the voices, including yours",
  "keeps a packed bag under every table",
  "used to be a magistrate",
];
export const hunters = [
  "Drusilla Kettering",
  "Osbert Truscott",
  "Ursula Birtwhistle",
  "Benedict Haversham",
];
export const hunterWays = [
  "eats boiled eggs in parked cars, and labels the shells",
  "has never been heard to raise their voice",
  "sends you a card every Christmas, care of whoever you are",
  "used to do this for a living, from the other side",
];
// Where the job has put them. You’ve usually had something to do with it.
export const posts = [
  "in lost property",
  "an inspector",
  "a chief inspector",
  "a commander",
];
export const marks = [
  "Mirabel Ashgrove",
  "Cornelius Vantreight",
  "Philomena Sackville",
  "Leopold Marchbanks",
  "Hermione Tremlett",
  "Ignatius Peverell",
  "Cecily Strickland",
  "Horace Ollerton",
  "Beatrix Bellamy",
  "Augustin Hartnoll",
  "Romilly Penhallow",
  "Septimus Larkspur",
];
// What’s true of them, and what it does.
export const markWays = {
  loves: "thinks the world of you",
  deserves: "has got rich by being horrible to people",
  alone: "hasn’t got anybody else",
  sharp: "notices things",
  copies: "seems almost too good to be true",
};
export type MarkWay = keyof typeof markWays;
