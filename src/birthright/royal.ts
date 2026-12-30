import type { Scenes } from "./scenes";
import { serving, shift } from "../politics/state";
import { onDuty } from "../service/state";
import { note } from "./state";
export const royal: Scenes = {
  steps: [
    5,
    7,
    () => [
      "Cousin Ivo has to walk three steps behind you. His legs are shorter. He’s doing six.",
      [
        "Walk backwards with him",
        "You fell into the same rose bush. He held still while you picked out the thorns.",
        { mood: 9, standing: -5 },
      ],
      [
        "Make him start again",
        "The herald gave you full marks. Ivo bit your sock.",
        { standing: 9, trust: 4 },
      ],
    ],
  ],
  cake: [
    6,
    8,
    () => [
      "Press secretary Una says you must taste every island’s cake. Eleven to go.",
      [
        "Cut twelve tiny slices",
        "Una took a photograph from very close up.",
        { skill: 5, standing: 6 },
      ],
      [
        "Slip them to the band",
        "The trombone made a noise like a wet kiss.",
        { mood: 12, standing: -6 },
      ],
    ],
  ],
  boat: [
    9,
    11,
    ({ friend }) => [
      `The launch has one spare seat. ${friend} is on the jetty. So is the minister for fish.`,
      [
        "Take your friend",
        "The minister wrote to complain. You drew a fish on the envelope.",
        { friend: 14, standing: -9 },
      ],
      [
        "Take the minister",
        "He brought a slide show. It wasn’t even about fish.",
        { standing: 9, friend: -10 },
      ],
    ],
  ],
  double: [
    10,
    12,
    ({ chose }) => [
      chose("steps")
        ? "Ivo says you owe him a go at being first."
        : "Ivo can do your wave better than you can.",
      [
        "Swap coats for the parade",
        "He waved at his own mother. She curtsied.",
        { mood: 8, skill: 3, standing: -5 },
      ],
      [
        "Tell Una",
        "She ordered your initials sewn on the outside.",
        { standing: 10, mood: -4 },
      ],
    ],
  ],
  toast: [
    13,
    15,
    ({ chose }) => [
      chose("cake", 1)
        ? "The band saves you a seat behind the big drum."
        : "Una has written your first broadcast. It starts “My fellow adults.”",
      [
        "Read the whole thing",
        "Your voice broke on prosperity. Una said it gave the word depth.",
        { standing: 10, skill: 3 },
      ],
      [
        "Ask the band for a solo",
        "Ninety seconds of drum. The ratings doubled.",
        { friend: 7, mood: 7, standing: -9 },
      ],
    ],
  ],
  oath: [
    14,
    16,
    () => [
      "The cadets have to swear loyalty to you. One of them asks what you’ll swear back.",
      [
        "Learn all their names",
        "You got two wrong. Those two wrote to you.",
        { skill: 6, standing: 5 },
      ],
      [
        "Have the question struck out",
        "The cadets learnt to look at a spot just above your head.",
        { standing: 10, friend: -7 },
      ],
    ],
  ],
  spare: [
    15,
    17,
    ({ chose }) => [
      chose("double")
        ? "Ivo kept the coat. He’s grown into it."
        : "Ivo wants your place in the line of succession.",
      [
        "Promise to be the spare",
        "He practised looking sad at the news of his promotion.",
        { mood: 12, standing: -12 },
      ],
      [
        "Make him bow",
        "He did. He was smiling when he came back up.",
        { standing: 12, trust: 5 },
      ],
    ],
  ],
  diary: [
    19,
    24,
    ({ chose }) => [
      chose("toast")
        ? "Una kept your first broadcast. She kept the rehearsals too."
        : "Una’s assistant leaves a year of private palace diaries on your seat.",
      [
        "Send them back sealed",
        "Una rang to thank you from a phone in a lift.",
        { standing: 14, trust: 9 },
      ],
      [
        "Sell the diaries · $1,800,000",
        "A newspaper printed the king’s list of people to avoid. It ran to a second edition.",
        { cash: 1800000, standing: -36, trust: -25, partner: -12 },
      ],
    ],
  ],
  desk: [
    23,
    28,
    ({ chose }) => [
      chose("diary", 1)
        ? "Una has been sacked over the diaries. She wants you to tell them why."
        : "Una is clearing her desk. Ivo wants someone younger.",
      [
        "Give Una the microphone",
        "She named names for sixteen minutes. Then she asked for her chair.",
        { standing: -12, mood: 9 },
      ],
      [
        "Take Ivo’s side",
        "Her replacement asked how long you’d been with the family.",
        { standing: 12, trust: -6 },
      ],
    ],
  ],
  harbour: [
    27,
    31,
    ({ s, chose }) => [
      chose("boat")
        ? "Your old passenger is collecting signatures on the jetty."
        : "The islanders vote to do away with the royal launch. Ivo refuses to get off.",
      [
        "Take the public ferry",
        "The skipper charged you full fare. You kept the ticket.",
        {
          friend: 10,
          standing: -7,
          run: () => {
            if (s.politics) shift(s.politics, { voice: 10 });
          },
        },
      ],
      [
        "Pay Ivo’s legal costs · up to $320,000",
        "The launch stayed. The crew took the ferry.",
        { cost: 320000, standing: 14 },
      ],
    ],
  ],
  coup: [
    33,
    38,
    ({ s, b, chose, open, lucky }) => {
      const odds =
        30 +
        (onDuty(s) ? 25 : 0) +
        (chose("oath") ? 20 : 0) +
        (b.standing >= 65 ? 15 : 0);
      return [
        chose("spare")
          ? "Ivo has your promise in a frame. The guard offers to break it."
          : "The guard wants Ivo off the council. Their captain has brought a breakfast tray and a decree.",
        [
          "Warn Ivo",
          "He fled in his slippers. By lunch he was back with a different guard.",
          { standing: 12, trust: 6 },
        ],
        open
          ? [
              serving(s) || s.dropout
                ? "Sign from abroad · forfeit your claim and go into exile"
                : `Lead a palace coup · ${odds}% or exile`,
              "You signed on the tray.",
              {
                run: () => {
                  if (!serving(s) && !s.dropout && lucky("coup", odds)) {
                    b.standing = 100;
                    note(
                      s,
                      "The guard escorted Ivo out. You control the council and the succession.",
                    );
                  } else {
                    b.status = "exile";
                    note(
                      s,
                      "The captain took the tray into court as evidence. You left Orra in a laundry van.",
                    );
                  }
                },
              },
            ]
          : [
              "Give the decree to Una · $240,000",
              "She sold the breakfast tray separately.",
              { cash: 240000, standing: -18 },
            ],
      ];
    },
  ],
  flags: [
    37,
    43,
    ({ chose, b, open }) => [
      chose("coup", 1) && open
        ? "Your captain wants a ministry. The guard is still outside."
        : b.status === "exile"
          ? "Orra has banned your flag. It sells very well abroad."
          : "Ivo wants a flag of his own. Una suggests a white one.",
      [
        "Call a public vote",
        "The winning design was a gull eating a chip.",
        { standing: -10, friend: 8 },
      ],
      [
        "Sell the rights · $420,000",
        "The flag flew over every fried fish shop in the islands.",
        { cash: 420000, standing: -15 },
      ],
    ],
  ],
  list: [
    42,
    49,
    ({ chose }) => [
      chose("desk")
        ? "Una has her chair back. She slides you a list of names."
        : "Una’s memoir is at the printers. Your chapter needs a title.",
      [
        "Give her the letters",
        "She called it Signed in Haste. Your partner got an advance copy.",
        { partner: -15, standing: -12, cash: 150000 },
      ],
      [
        "Buy the print run · up to $700,000",
        "You now own eleven tonnes of family history.",
        { cost: 700000, standing: 14, partner: 10 },
      ],
    ],
  ],
  stowaway: [
    49,
    55,
    ({ chose }) => [
      chose("harbour")
        ? "The ferry skipper rings. Ivo is asleep in the lifeboat."
        : "Ivo says he wants one day when nobody can find him.",
      [
        "Give him your coat",
        "You spent the day answering to Ivo. Nobody looked up.",
        { mood: 12, standing: -5 },
      ],
      [
        "Tell the palace where he is",
        "Six men in ties came running down the beach.",
        { standing: 12, mood: -8 },
      ],
    ],
  ],
  coin: [
    58,
    66,
    ({ b }) => [
      b.status === "crown"
        ? "The mint has given you Ivo’s chin."
        : "The mint wants your profile for a series on unsuccessful claimants.",
      [
        "Sit for the engraver · $90,000",
        "You bought a loaf with your own ear.",
        { cash: 90000, standing: 8 },
      ],
      [
        "Ask for the ferry instead",
        "They put the crew on too. All eleven, in very small hats.",
        { friend: 10, mood: 8 },
      ],
    ],
  ],
  ramp: [
    66,
    77,
    ({ chose }) => [
      chose("steps")
        ? "Ivo can’t manage the steps now. He suggests going backwards."
        : "Ivo won’t come to the parade in a chair.",
      [
        "Sit beside him on the kerb",
        "For once you saw the whole thing go by.",
        { mood: 15, standing: -6 },
      ],
      [
        "Send the state car",
        "He sent it back with a sack of windfall pears strapped in.",
        { standing: 8, mood: -4 },
      ],
    ],
  ],
};
