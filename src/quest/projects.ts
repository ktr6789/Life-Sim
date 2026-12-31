export const projects = {
  engine: {
    secret:
      "At dawn you cracked a tray of ice into the sea and took the piston home.",
    title: "Invent a tide-powered fridge",
    subject: "the tide fridge",
    cost: 600,
    steps: [
      "Measure the pier’s rise",
      "Build a floating piston",
      "Keep a single pea frozen",
      "Run through a neap tide",
      "Pass the harbour trial",
    ],
    failure: "A warm pea rattled about inside a very expensive bell.",
    win: "At low water a nurse took out the first cold vial of vaccine. The island could close its diesel shed.",
  },
  gold: {
    secret:
      "You read every name on the envelopes and put the lid back on the box.",
    title: "Find the sunken payroll",
    subject: "the sunken payroll",
    cost: 900,
    steps: [
      "Trace the missing tug",
      "Match the salvage bills",
      "Survey the old channel",
      "Locate the strongbox",
      "Count the sovereigns",
    ],
    failure: "The brass corner sticking out of the mud belonged to a piano.",
    win: "Every sovereign was in its own little envelope. Three families finally cleared a dead man’s name.",
  },
  lab: {
    secret: "The second ring recognised your voice. You whispered goodnight.",
    title: "Grow a second brain for a jellyfish",
    subject: "the jellyfish experiment",
    cost: 750,
    steps: [
      "Persuade a lab to host you",
      "Map the nerve net",
      "Grow a thinking ring",
      "Test for memory",
      "Repeat the trial blind",
    ],
    failure: "Both tanks chose the blue door. So did the empty tank.",
    win: "One half remembered a tune the other half had heard. Nobody in the lab wanted to switch off the lights.",
  },
  cave: {
    secret:
      "You stepped into the other valley, had a pear and went back through the mountain.",
    title: "Cross the glass caves",
    subject: "the glass crossing",
    cost: 800,
    steps: [
      "Locate the western mouth",
      "Chart the bell chamber",
      "Survey the black lake",
      "Find the draught",
      "Reach the other valley",
    ],
    failure: "The passage rose to a familiar boot print. It was yours.",
    win: "You came blinking out behind a bus shelter on the far side of the range. The last bus had gone.",
  },
  beast: {
    secret:
      "A small head surfaced alongside the big one. You put the camera down.",
    title: "Prove the lake giant exists",
    subject: "the lake giant",
    cost: 300,
    steps: [
      "Collect the ferry stories",
      "Rule out the dredger",
      "Plot the winter calls",
      "Follow the deep wake",
      "Get a clear sighting",
    ],
    failure: "The long neck bent double and a bloke got off it with a paddle.",
    win: "It rolled under the ferry. For nine seconds you could count the pale windows of the ferry reflected in its eye.",
  },
  record: {
    secret: "You measured the tower alone, then opened a window.",
    title: "Build the tallest house of cards",
    subject: "the card tower",
    cost: 200,
    steps: [
      "Stack a metre",
      "Bridge the first arch",
      "Reach the gallery",
      "Clear the old record",
      "Hold for ten minutes",
    ],
    failure: "A single jack slid out. The rest sounded like applause.",
    win: "The clock ran out. The surveyor signed the slip and asked very softly if he could have the first sneeze.",
  },
  keys: {
    secret:
      "You turned the last key in a borrowed door and heard the little click you’d waited years for.",
    title: "Collect every key to the lost hotel",
    subject: "the hotel keys",
    cost: 450,
    steps: [
      "Buy the porter’s list",
      "Fill the east wing",
      "Trade for the staff keys",
      "Track down room thirteen",
      "Complete the board",
    ],
    failure:
      "The parcel contained a soap impression and a note asking you to stop writing.",
    win: "All 312 hooks were full. You lifted the board and heard the hotel check out all at once.",
  },
  sky: {
    secret:
      "You heard the same greeting on both tapes and recorded rain over the top.",
    title: "Catch a signal from another world",
    subject: "the midnight signal",
    cost: 550,
    steps: [
      "Borrow a dish",
      "Filter out the trams",
      "Find a repeating pulse",
      "Track its drift",
      "Confirm it at a second station",
    ],
    failure: "The pulse stopped when the bakery closed for repairs.",
    win: "Two receivers an ocean apart printed the same long string of primes. It ended with a question you could almost read.",
  },
};
export type Kind = keyof typeof projects;
export const kinds = Object.keys(projects) as Kind[];
