import type { Scenes } from "./scenes";
export const famous: Scenes = {
  cue: [
    5,
    7,
    ({ parent }) => [
      `${parent} reads the news at six. Floor manager Sal says you can hold up one word behind the camera.`,
      [
        "Write HOME",
        "The news finished forty seconds early. You ate together.",
        { trust: 10, mood: 8 },
      ],
      [
        "Write BOTTOM",
        "The markets fell sharply. Nobody could tell you why.",
        { standing: 10, skill: 3 },
      ],
    ],
  ],
  cake: [
    6,
    8,
    () => [
      "Sal has booked your birthday for Tuesday. Your birthday is Thursday.",
      [
        "Blow out the candles twice",
        "Tuesday’s cake was hollow. On Thursday you checked with a spoon.",
        { standing: 10, mood: -4 },
      ],
      [
        "Invite your friend on Thursday only",
        "You ate icing off the good plates in your socks.",
        { friend: 12, standing: -6 },
      ],
    ],
  ],
  storm: [
    9,
    11,
    ({ chose }) => [
      chose("cue")
        ? "Another storm bulletin. You hold up HOME again."
        : "The storm has taken the roof off the studio. Sal is reading from a torchlit page.",
      [
        "Hold the torch",
        "The beam shook. Sal put her hand over yours and it stopped.",
        { skill: 6, trust: 7 },
      ],
      [
        "Run to the window",
        "You spotted the weather map in a tree.",
        { mood: 7, standing: -5 },
      ],
    ],
  ],
  gate: [
    10,
    12,
    ({ friend }) => [
      `A man at the gate wants ${friend} to say what you’re like when you’re cross.`,
      [
        "Stage an argument",
        "You both forgot who was meant to be cross. He printed it anyway.",
        { standing: 10, friend: -8 },
      ],
      [
        "Go home through the laundry",
        "You discovered an exit even Sal didn’t know about.",
        { friend: 12, standing: -7 },
      ],
    ],
  ],
  cut: [
    13,
    15,
    ({ chose }) => [
      chose("storm")
        ? "Sal needs steady hands again. The anniversary reel is a minute long."
        : "Sal has left you alone at the edit desk with a whole year of mistakes.",
      [
        "Cut a clean bulletin",
        "Sal watched twice. The second time she took notes.",
        { skill: 9, trust: 7 },
      ],
      [
        "Make a reel of sneezes",
        "It played at the staff party. Two people asked for copies. One asked for your address.",
        { standing: 14, trust: -10 },
      ],
    ],
  ],
  dance: [
    14,
    16,
    ({ chose }) => [
      chose("gate", 1)
        ? "Somebody has found the laundry exit."
        : "There’s a camera crew outside the school dance.",
      [
        "Go in alone through the front",
        "Your classmates slipped in behind them. You danced for the evening news.",
        { standing: 12, friend: 6, mood: -6 },
      ],
      [
        "Stay home with Sal",
        "You ate toast and marked the presenters out of ten.",
        { skill: 4, mood: 8, standing: -9 },
      ],
    ],
  ],
  surname: [
    15,
    17,
    ({ parent }) => [
      `The school paper has offered you a column. ${parent} wants to check the first one.`,
      [
        "Let them edit",
        "They cut the last line. It was the only joke.",
        { trust: 12, standing: 7 },
      ],
      [
        "Print under another name",
        "Sal recognised the joke. She left you a red pencil.",
        { skill: 8, trust: -7 },
      ],
    ],
  ],
  return: [
    19,
    24,
    ({ chose, parent }) => [
      chose("cut")
        ? `Sal wants you to ghost-write ${parent}’s comeback. “You can make anyone look awake.”`
        : `${parent} is down to reading the local tides. Sal offers you a blank script and a deadline.`,
      [
        "Write it for a royalty share",
        "The first laugh took eight drafts. Nobody saw your name.",
        { skill: 7, trust: 14, standing: 6 },
      ],
      [
        "Sell the outtakes · $540,000",
        "The clip ended with a hand reaching for yours. You cut there.",
        { cash: 540000, trust: -22, standing: 18 },
      ],
    ],
  ],
  repeat: [
    23,
    28,
    ({ chose, b }) => [
      chose("return")
        ? "Your comeback special has sold abroad. Sal has two contracts."
        : b.decision === "yes"
          ? "The Sunday editor wants a weekly family column."
          : "Sal has an offer for a late show. They want a family quarrel every Friday.",
      [
        "Keep editorial control · $85,000",
        "You struck out the clause about tears.",
        { cash: 85000, skill: 5, trust: 10 },
      ],
      [
        "Sign away approval · $900,000",
        "They put a small camera in your fridge. It had its own light.",
        { cash: 900000, standing: 18, partner: -20, trust: -18 },
      ],
    ],
  ],
  doorstep: [
    27,
    31,
    ({ chose, friend }) => [
      chose("cake", 1)
        ? `The papers have found the Thursday pictures. ${friend} wants them back.`
        : `${friend} is outside the studio with a box of childhood photographs.`,
      [
        "Buy back the negatives · up to $250,000",
        "You spent Sunday putting them back in the right order.",
        { cost: 250000, friend: 18, standing: -12 },
      ],
      [
        "Run a centre spread · $720,000",
        "Your friend was identified as a source close to the family. Past tense.",
        { cash: 720000, friend: -32, standing: 15 },
      ],
    ],
  ],
  writ: [
    33,
    38,
    ({ chose, lucky }) => {
      const liable = chose("repeat", 1) || chose("doorstep", 1);
      const lose = lucky("libel", liable ? 0.8 : 0.25);
      return [
        liable
          ? "A microphone was live in a private room. Sal says the release form is blank."
          : "The station is suing over a sentence you cut. Sal kept the first draft.",
        [
          "Settle · up to $350,000",
          "You signed six apologies. One was addressed to a cat.",
          { cost: 350000, standing: -8, trust: 8 },
        ],
        [
          `Fight · ${liable ? 80 : 25}% risk of losing up to $3 million`,
          lose
            ? "The jury asked to see the clip again. Then they asked for a calculator."
            : "The judge read the transcript aloud. Sal had to leave the room.",
          lose
            ? { cost: 3000000, standing: -30, partner: -12 }
            : { cash: 650000, standing: 16 },
        ],
      ];
    },
  ],
  chair: [
    37,
    43,
    ({ chose }) => [
      chose("surname", 1)
        ? "Sal has found your old pen name. The station wants to put a face to it."
        : "Sal is running the network. She has one empty chair at six.",
      [
        "Stay behind the desk · $190,000",
        "You wrote the questions. The presenter got a bronze bust.",
        { cash: 190000, skill: 8, standing: -8 },
      ],
      [
        "Host the ambush hour · $1,200,000",
        "The first guest was told it was a gardening programme. He brought cuttings.",
        { cash: 1200000, standing: 20, trust: -20 },
      ],
    ],
  ],
  strike: [
    42,
    49,
    ({ chose }) => [
      chose("chair", 1)
        ? "The crew won’t wire your microphone. They’ve seen the next guest list."
        : "Sal is cutting the night shift. The crew have locked the studio.",
      [
        "Join the picket",
        "For once the cameras were pointed away from you.",
        { mood: 10, standing: -12, friend: 8 },
      ],
      [
        "Broadcast alone · $660,000",
        "You read the weather over a map of the studio exits.",
        { cash: 660000, standing: 15, friend: -17 },
      ],
    ],
  ],
  last: [
    49,
    55,
    ({ chose }) => [
      chose("return")
        ? "Sal brings the eight drafts of that first joke. She’s leaving television."
        : "Sal hands in her pass. Security cuts it in half in front of her.",
      [
        "Give her the last word",
        "She thanked the people who stayed up to switch everything off.",
        { mood: 12, skill: 5 },
      ],
      [
        "Film the walk to the car · $300,000",
        "She held the two halves over her face.",
        { cash: 300000, standing: 13, mood: -10 },
      ],
    ],
  ],
  tape: [
    58,
    66,
    ({ b, chose }) => [
      b.status === "sold"
        ? "The collector has found a second voice under the news."
        : chose("cue", 1)
          ? "A sound engineer has isolated a child whispering “bottom”."
          : "Under the weather report there’s a child asking when dinner is.",
      [
        "Ask for a private copy",
        "You heard the answer for the first time. “When I get home.”",
        { mood: 15, standing: -9 },
      ],
      [
        "Record a commentary · $230,000",
        "You explained the carpet for twenty minutes. You couldn’t get past the door.",
        { cash: 230000, mood: -8 },
      ],
    ],
  ],
  light: [
    66,
    77,
    ({ chose }) => [
      chose("strike")
        ? "The night crew saved you the ON AIR light."
        : "The studio is coming down. The red light still works.",
      [
        "Put it over the kitchen door",
        "You turn it on when you want company.",
        { friend: 12, mood: 9 },
      ],
      [
        "Sell it live · $75,000",
        "The buyer asked you to switch it off. The picture went black.",
        { cash: 75000, standing: -10 },
      ],
    ],
  ],
};
