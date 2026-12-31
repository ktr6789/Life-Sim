// The kinds of student you can be. Each carries on every year you’re enrolled.
type Year = {
  mark?: number;
  name?: number;
  trouble?: number;
  cheer?: number;
  cash?: number;
  tire?: number;
  shape?: number;
  skill?: number;
  rival?: number;
  house?: number;
};
export const kinds = {
  swot: {
    name: "The swot",
    terms: "better marks and skills, fewer friends, worse moods",
    year: { mark: 11, skill: 3, name: -4, cheer: -3 } as Year,
    lines: [
      "You have a favourite chair in the library. Somebody sat in it in March, and you’re still thinking about it.",
      "You read everything on the reading list, including the bit that said it was optional. The bit that said it was optional was wrong.",
      "You asked a question at the end of every lecture this year. People have begun to put their coats on when your hand goes up.",
    ],
  },
  party: {
    name: "The party animal",
    terms: "everyone knows you, $600 a year, worse marks",
    year: {
      mark: -8,
      name: 11,
      cheer: 5,
      cash: -600,
      shape: -3,
      house: 3,
    } as Year,
    lines: [
      "You were out on two hundred and eleven nights this year. Somebody kept a chart. It was the taxi firm.",
      "Everybody on campus knows your name. Quite a few of them know something else about you, and won’t say what.",
      "You went to one lecture in your party clothes, straight through. You were asked to leave, and it turned out to be a funeral.",
    ],
  },
  activist: {
    name: "The activist",
    terms: "well known, watched by the office, slightly worse marks",
    year: { mark: -3, name: 6, trouble: 5, cheer: 2 } as Year,
    lines: [
      "You went to ninety-one meetings this year. At seventy of them the main item was the next meeting.",
      "You’ve stopped the university buying tanks. It turns out that it wasn’t. It’s put that in writing now, though.",
      "You own a megaphone. You’ve been asked not to use it indoors, or at breakfast, or by your own side.",
    ],
  },
  hustler: {
    name: "The hustler",
    terms: "$1,400 a year on the side, tiring, worse marks",
    year: { mark: -5, cash: 1400, tire: 10, trouble: 3 } as Year,
    lines: [
      "You made $1,400 selling umbrellas outside the exam hall. You’d also been the one to prop the exam hall doors open.",
      "You made $1,400 hiring out one dinner jacket, eleven times a week. It has its own reputation.",
      "You cleared $1,400 on second-hand mattresses. You don’t discuss the first hand.",
    ],
  },
  ghost: {
    name: "The ghost",
    terms:
      "plenty of energy and sleep, terrible marks, nobody’s sure you exist",
    year: { mark: -11, name: -8, tire: -10, cheer: 1, house: -3 } as Year,
    lines: [
      "You attended four things this year. One of them was a fire drill, and you were counted twice to make sure.",
      "You’re on the register. Nobody can put a face to it. Two lecturers have described you to each other, and they don’t match.",
      "You woke up at three most afternoons and listened to other people’s doors.",
    ],
  },
  cheat: {
    name: "The cheat",
    terms:
      "good marks for no work, and a chance each year that somebody notices",
    year: { mark: 11, trouble: 12, skill: -2 } as Year,
    lines: [
      "You handed in six essays this year and read two of them. One was very good. You disagreed with it.",
      "You’ve got the periodic table written inside a sock. You don’t do chemistry. You were practising.",
      "Your essay on honesty got the highest mark in the year. It had also got the highest mark in 1997.",
    ],
  },
  tyrant: {
    name: "The society tyrant",
    terms: "runs four societies, feared, makes a proper enemy",
    year: { mark: -3, name: 8, rival: -7, cheer: 2 } as Year,
    lines: [
      "You’re president of the cheese society, the debating society and the society for people who aren’t in societies. You’ve expelled eleven members, and one of them was a wheel of brie.",
      "You changed the constitution of the film society so that only you can press play.",
      "You called an extraordinary general meeting and nobody else came. All your motions were carried.",
    ],
  },
  mature: {
    name: "The mature student",
    terms: "does the reading, asks for the heating on, very tired",
    year: { mark: 9, name: 2, tire: 10, skill: 2 } as Year,
    lines: [
      "You sat at the front this year, with a flask. You’re the only one who’s ever paid a gas bill, and you’ve found ways to mention it.",
      "You did all the reading on the bus, between a job and a dinner. A nineteen-year-old asked how you find the time. You told them, and it took a while.",
      "You brought a cushion to the lecture theatre. By June there were thirty cushions, and nobody has thanked you.",
    ],
  },
} as const;
export type Kind = keyof typeof kinds;
export const matureAge = 25;

export const digs = {
  home: {
    name: "Where you already live",
    cost: 0,
    text: "free, and somebody asks how it’s going",
  },
  halls: {
    name: "A room in halls",
    cost: 2400,
    text: "two hundred neighbours and one toaster",
  },
  house: {
    name: "A room in a rotten shared house",
    cost: 1300,
    text: "cheap, and you can see why",
  },
} as const;
export type Digs = keyof typeof digs;

// Everyone here is made up, and nobody else in the game has their name.
export const housemates = [
  "Oonagh",
  "Kwame",
  "Sunniva",
  "Mirela",
  "Ingrid",
  "Crispin",
  "Vikram",
  "Solange",
  "Nerys",
  "Thora",
  "Ezra",
  "Perpetua",
];
export const habits = [
  "writes a name on every egg",
  "knows the first half of one song",
  "cooks once a term, for forty, using everything",
  "dries washing on whoever’s asleep",
  "has a lizard, or had",
  "says “no offence” first",
  "hasn’t been seen in daylight",
  "is being paid by a parent to be happy",
];
export const tutors = [
  "Dr Achterberg",
  "Professor Threlfall",
  "Dr Lindqvist",
  "Dr Mossop",
  "Professor Fenwick",
  "Dr Bexley",
  "Dr Ferrers",
  "Professor Croker",
];
export const tempers = [
  "marks in pencil, in case",
  "calls you by the name of somebody who left in the spring",
  "once made a visiting bishop cry",
  "has been about to retire since before you were born",
  "answers every question with “Do you?”",
];
export const rivals = [
  "Araminta Lisle",
  "Basil Whitlam",
  "Jocasta Mudge",
  "Ptolemy Garrick",
  "Evadne Cribb",
  "Corisande Pinnock",
  "Lysander Wetherby",
  "Hyacinth Bottomley",
];
export const slights = [
  "had already read the book you were carrying",
  "corrected your name, and was right",
  "claps slowly, and says it’s how they clap",
  "has a fountain pen and a father on the board",
  "called your work “brave”",
];

export const topics = [
  "the municipal bench",
  "why bridges hum",
  "queues, 1850 to 1914",
  "the word “nearly”",
  "how lifts change conversations",
  "puddles as public space",
  "the unread instruction manual",
  "handrails",
];
