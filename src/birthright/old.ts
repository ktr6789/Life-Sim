import { married } from "../relationships/romance";
import type { Scenes } from "./scenes";
import { money } from "../relationships/shared";
export const old: Scenes = {
  bell: [
    5,
    7,
    () => [
      "Nell, your nanny, has fallen asleep in her chair. Kit wants to see how fast she can get downstairs.",
      [
        "Put a rug over her",
        "She woke at six with both of you under it.",
        { mood: 8, friend: 3 },
      ],
      [
        "Time her with the dinner bell",
        "Nine seconds. She took the bell away for good.",
        { skill: 4, trust: -6 },
      ],
    ],
  ],
  lake: [
    6,
    8,
    ({ friend }) => [
      `The sign says PRIVATE. ${friend} has come all this way in swimming things.`,
      [
        "Lift the chain",
        "You swam until your fingers looked like walnuts. Kit reported a trespass.",
        { friend: 14, standing: -8 },
      ],
      [
        "Send your friend round to the public beach",
        "It was a good mile. You could see the red towel from the jetty.",
        { standing: 8, friend: -12 },
      ],
    ],
  ],
  wages: [
    9,
    11,
    ({ chose }) => [
      chose("bell")
        ? "Nell has put your rug in a suitcase. She’s two Fridays short in her pay."
        : "Nell is counting her wages on the stairs. Two Fridays missing.",
      [
        "Count them again at dinner",
        "The adults stopped eating well before you got to Friday.",
        { skill: 5, standing: -8 },
      ],
      [
        "Ask Kit to find the pay book",
        "Kit found a page with both your names on it. You earn more asleep than Nell does awake.",
        { standing: 7, mood: -5 },
      ],
    ],
  ],
  china: [
    10,
    12,
    () => [
      "Kit broke a plate. The man who washes up is emptying his locker.",
      [
        "Fetch the pieces and show where they fell",
        "The man put his socks back. Kit stopped speaking to you till pudding.",
        { skill: 5, standing: -6 },
      ],
      [
        "Let Kit do the talking",
        "Kit gave you the unbroken half. It says JUSTICE.",
        { standing: 9, mood: -7 },
      ],
    ],
  ],
  keys: [
    13,
    15,
    ({ chose }) => [
      chose("lake")
        ? "The swimmers have worn a path. Kit wants to charge admission."
        : "Kit wants to sell summer keys to the lake.",
      [
        "Run the gate together",
        "You learnt to make change underwater. Kit learnt to keep two books.",
        { standing: 10, skill: 4, friend: -6 },
      ],
      [
        "Leave the gate off its hinges",
        "They had a lovely summer. You spent yours putting it back.",
        { friend: 10, standing: -8 },
      ],
    ],
  ],
  mill: [
    14,
    16,
    () => [
      "Your school trip is to a mill the family closed. Somebody has written your surname in dust on every loom.",
      [
        "Ask the guide what a shift paid",
        "She showed you her first pay slip. You knew the signature.",
        { skill: 6, mood: -5 },
      ],
      [
        "Buy lunch for the bus",
        "For one afternoon nobody asked you a thing.",
        { friend: 8, standing: 6 },
      ],
    ],
  ],
  proxy: [
    15,
    17,
    ({ chose }) => [
      chose("china", 1)
        ? "Kit still has the other half of the plate. Today it’s a voting slip."
        : "Kit is collecting signatures for a seat on the junior board.",
      [
        "Sign together",
        "Kit made you treasurer. The drawer was empty.",
        { standing: 12, skill: 3 },
      ],
      [
        "Stand against Kit",
        "You won the staff vote. It turned out to be decorative.",
        { standing: -10, friend: 9 },
      ],
    ],
  ],
  rent: [
    19,
    24,
    ({ open, chose }) => [
      open
        ? chose("keys")
          ? "Kit has graduated from gate money to protection money."
          : "Kit calls it a tenants’ security scheme. Nobody has seen a guard."
        : "Kit offers you a cut of a security firm with no guards.",
      [
        "Give the tenants a statement",
        "A woman in a dressing gown read it out through a megaphone.",
        { standing: -12, skill: 5 },
      ],
      [
        "Take a hidden $380,000 · fraud",
        "The first envelope came with a floor plan of the police station.",
        { standing: 9, fraud: 380000 },
      ],
    ],
  ],
  tender: [
    23,
    28,
    ({ s, chose }) => {
      const firm = s.empire?.firm;
      const contract = firm && !firm.issue ? firm : null;
      return [
        chose("mill")
          ? "The mill is going to be flats. The guide is chairing the tender panel."
          : "A hundred flats on the old mill site. Kit wants a friendly bidder.",
        contract
          ? [
              "Bid through your firm · $160,000 for the company",
              "Your staff spent a year on that job. The cheque went to the company.",
              {
                run: () => {
                  contract.cash += 160000;
                },
                standing: 7,
              },
            ]
          : [
              "Work for the tenants · $24,000",
              "You measured every room. The model flat had no walls.",
              { cash: 24000, skill: 5, standing: -6 },
            ],
        [
          "Fix the bids · hide $620,000",
          "All three tenders had the same spelling mistake.",
          { fraud: 620000, standing: 12 },
        ],
      ];
    },
  ],
  union: [
    27,
    31,
    ({ chose }) => [
      chose("wages")
        ? "Nell kept the menu from the night you counted her wages. Now she represents the staff."
        : "Nell comes back as a union organiser. She knows which stairs don’t creak.",
      [
        "Open the payroll to Nell",
        "Six gardeners got back pay. One had already bought the spade he was owed.",
        { standing: -14, trust: -8, mood: 8 },
      ],
      [
        "Take the family fee to oppose her · $95,000",
        "She used your full name for the first time.",
        { cash: 95000, standing: 9, mood: -9 },
      ],
    ],
  ],
  raid: [
    33,
    38,
    ({ chose, b }) => [
      chose("rent", 1) || chose("tender", 1)
        ? "The police have the envelopes. Kit would like your solicitor to be Kit’s solicitor too."
        : b.decision === "yes"
          ? "A detective has a photograph of the panelling."
          : "Kit has been interviewed for nine hours. Your turn.",
      [
        "Hand over your correspondence",
        "Kit sent one last postcard. Both sides blank.",
        { standing: -20, skill: 5 },
      ],
      [
        "Sign Kit’s account · hide $450,000",
        "The detective turned the page. “Now tell me where you really were.”",
        { fraud: 450000, standing: 14 },
      ],
    ],
  ],
  clause: [
    37,
    43,
    ({ open, b, s, chose }) => {
      const share = Math.min(3000000, b.balance);
      return open && share
        ? [
            chose("proxy")
              ? "Kit invokes your old pact. A married trustee can draw capital."
              : "An old clause releases capital on marriage. Kit has booked a quartet.",
            s.dating && married(s)
              ? [
                  "Claim the marriage dividend · " + money(share),
                  "The trustees asked for a photograph of the rings.",
                  {
                    cash: share,
                    partner: -12,
                    run: () => {
                      b.balance -= share;
                    },
                  },
                ]
              : [
                  "Ask to scrap the clause",
                  "Three unmarried aunts came out of retirement to vote with you.",
                  { standing: 10, trust: -8 },
                ],
            [
              "Give the staff " + money(share) + " from your trust",
              "Nell bought the cottage. Then she changed the locks.",
              {
                mood: 15,
                standing: -10,
                run: () => {
                  b.balance -= share;
                },
              },
            ],
          ]
        : [
            "Nell is buying the gatehouse. Kit wants the path fenced off.",
            [
              "Help Nell survey the boundary",
              "You found a public right of way through the drawing room.",
              { skill: 6, standing: -10 },
            ],
            [
              "Back Kit",
              "The fence went up. Nell painted your side orange.",
              { standing: 10, mood: -6 },
            ],
          ];
    },
  ],
  portraits: [
    42,
    49,
    ({ chose }) => [
      chose("union", 1)
        ? "Nell won’t sit for the family portrait. She’s sent a payslip instead."
        : "The gallery wants portraits of everyone who worked at Grebe Hall.",
      [
        "Hang them in order of pay",
        "Your own face was just below the ceiling.",
        { skill: 6, standing: -8 },
      ],
      [
        "License the family crest · $280,000",
        "By Christmas it was on a very absorbent kitchen towel.",
        { cash: 280000, trust: -10 },
      ],
    ],
  ],
  school: [
    49,
    55,
    ({ chose }) => [
      chose("raid")
        ? "Kit breaks years of silence to ask for a school reference."
        : "Kit’s youngest has been refused a place at the family school.",
      [
        "Tell the governors what Kit was like",
        "They offered the child a hardship place.",
        { standing: -8, mood: 7 },
      ],
      [
        "Accept a seat on the board",
        "You got the child in. Your first job was to expel someone else.",
        { standing: 10, mood: -8 },
      ],
    ],
  ],
  flood: [
    58,
    66,
    ({ b, chose }) => [
      chose("lake")
        ? "The lake has come in through the front door. The swimmers arrive in boats."
        : "The water is halfway up the stairs at Grebe Hall.",
      b.status === "house"
        ? [
            "Drain the cellars · up to $1,200,000",
            "They found three cellars you hadn’t insured.",
            { cost: 1200000, standing: 10 },
          ]
        : [
            "Go in for the staff books",
            "Nell’s first Friday came apart in your hands.",
            { skill: 5, mood: -6 },
          ],
      b.status === "house"
        ? [
            "Surrender the house to Kit",
            "Kit signed on the roof. The pen floated away.",
            {
              mood: 8,
              run: () => {
                b.status = "lost";
              },
            },
          ]
        : [
            "Send Kit the number of a plumber",
            "Kit rang back to ask if you knew one with a boat.",
            { standing: -9, mood: 5 },
          ],
    ],
  ],
  chair: [
    66,
    77,
    ({ chose }) => [
      chose("proxy")
        ? "Kit pushes an empty drawer across the table. “Still treasurer?”"
        : "Kit has lost a vote at last. The residents want you to chair the meeting.",
      [
        "Let Kit stay for tea",
        "You spent an hour remembering the names of people who used to bring it.",
        { standing: 12, mood: 7 },
      ],
      [
        "Read out the accounts",
        "Kit waited outside in the car until dark.",
        { skill: 5, standing: -10 },
      ],
    ],
  ],
};
