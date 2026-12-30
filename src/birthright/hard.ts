import type { Scenes } from "./scenes";
import { cast } from "../crime/state";
import { habit } from "../habits";
import { money } from "../relationships/shared";
import { home } from "../dropout/state";
export const hard: Scenes = {
  lunch: [
    5,
    7,
    ({ friend }) => [
      `There are two slices of bread in your lunch box. ${friend} asks what’s in the middle.`,
      [
        "Ask for half an apple",
        "It came sliced so thin you could see the sky.",
        { friend: 10, mood: 4 },
      ],
      [
        "Say it’s a snow sandwich",
        "Everyone wanted a bite. By two you had a headache.",
        { mood: -9, skill: 3 },
      ],
    ],
  ],
  meter: [
    6,
    8,
    () => [
      "Aunt Dot has one coin for the meter. Hot water or the last ten minutes of the quiz.",
      [
        "Heat the bath",
        "Three of you got in turn. Dot got the grey inch at the bottom.",
        { trust: 8, mood: 5 },
      ],
      [
        "Try to beat the champion",
        "You knew the capital. Dot rang the station to tell them.",
        { skill: 6, mood: -5 },
      ],
    ],
  ],
  shoes: [
    9,
    11,
    ({ chose }) => [
      chose("lunch")
        ? "Your friend brings a bag of shoes this time."
        : "Dot has found school shoes a size too big.",
      [
        "Stuff the toes with newspaper",
        "You ran a whole race with the shipping forecast between your toes.",
        { friend: 8, mood: -4 },
      ],
      [
        "Ask Dot for the right size · borrow $120",
        "The lender wrote SHOES on a card. There was a card for everything.",
        { debt: 120, trust: -5, mood: 8 },
      ],
    ],
  ],
  knock: [
    10,
    12,
    () => [
      "Len from the loan shop is at the door. Dot is under the kitchen table. She’s left you room.",
      [
        "Get under with Dot",
        "You could see Len’s socks through the letter slot. Little yellow ducks.",
        { trust: 9, mood: -8 },
      ],
      [
        "Ask for a receipt",
        "Len did the sums in front of you. He had charged for Tuesday twice.",
        { skill: 6, debt: -300 },
      ],
    ],
  ],
  stop: [
    13,
    15,
    ({ chose }) => [
      chose("shoes")
        ? "The newspaper is coming out of your shoes. The bus fare has gone on rent."
        : "Dot needs your bus money to make rent.",
      [
        "Walk both ways",
        "You fell asleep in geography. Nobody woke you for history.",
        { debt: -400, trust: 10, mood: -9 },
      ],
      [
        "Stay with your friend for the week",
        "You took the bins out every night. Even the empty ones.",
        { friend: 10, trust: -7 },
      ],
    ],
  ],
  slip: [
    14,
    16,
    () => [
      "A winning betting slip turns up in the wash. Len is waiting outside.",
      [
        "Send Dot to cash it for the loan",
        "He counted it twice. Dot made him cross out eight weeks.",
        { debt: -2400, trust: 8 },
      ],
      [
        "Ask for a fridge",
        "The light came on when you opened it. You checked all evening.",
        { mood: 13, standing: -7 },
      ],
    ],
  ],
  route: [
    15,
    17,
    ({ chose }) => [
      chose("meter", 1)
        ? "Dot calls it the quiz round. Name all thirty stops before dawn."
        : "Dot needs someone to read the street numbers in the dark.",
      [
        "Learn the van route",
        "You knew the town by the smell of its kitchens.",
        { skill: 7, trust: 10, mood: -6 },
      ],
      [
        "Take a place at the homework club",
        "There was a desk each. You put your elbows all the way out.",
        { skill: 10, trust: -9 },
      ],
    ],
  ],
  transfer: [
    19,
    24,
    ({ s, b, open, chose }) => {
      const sum = Math.max(8000, b.balance);
      const boss = cast(s).boss;
      return [
        open
          ? `Len is selling the loan. ${boss} will clear it today if you personally owe ${money(sum)}. No paperwork.`
          : chose("knock")
            ? "Len is selling the table you hid under."
            : "Len is selling Dot’s old furniture.",
        [
          "Help Dot dispute the fees",
          "The clerk found a second file. Dot kissed the glass.",
          { debt: -4200, skill: 4, trust: 7 },
        ],
        open
          ? [
              "Transfer the debt to " + boss,
              "Len handed back the key. The new lender already knew your address.",
              {
                run: () => {
                  habit(s, "gambling").owed += sum;
                  b.balance = 0;
                  b.status = "clear";
                },
              },
            ]
          : [
              "Let the auction run",
              "Dot bought the lot back for nine dollars.",
              { mood: 6, trust: -7 },
            ],
      ];
    },
  ],
  depot: [
    23,
    28,
    ({ chose, s }) => [
      s.dropout
        ? `Dot has tracked you down. “${home(s)},” she reads. “Is there room for parcels?”`
        : chose("route")
          ? "Dot wants to add a night run. You still know every stop."
          : "The depot is short a driver. Dot puts your name down.",
      [
        "Handle the bookings · $9,000",
        "Your phone rang at four every morning. Dot’s first word was always “Awake?”",
        { cash: 9000, debt: -3000, mood: -9 },
      ],
      [
        "Give your friend the number",
        "Dot wrote you out of the rota in permanent ink.",
        { friend: 14, trust: -8 },
      ],
    ],
  ],
  book: [
    27,
    31,
    ({ chose }) => [
      chose("knock", 1)
        ? "Len remembers you checking his sums. He wants to retire."
        : "Len is selling his book of small loans. Some of the names are neighbours.",
      [
        "Show the borrowers their cards",
        "Three families had finished paying years ago.",
        { friend: 12, skill: 5 },
      ],
      [
        "Buy the book for up to $18,000 · collect yearly",
        "Len threw in the desk. You sat on his side for the first time.",
        { cost: 18000, standing: -10, friend: -12 },
      ],
    ],
  ],
  interest: [
    33,
    38,
    ({ chose }) => [
      chose("book", 1)
        ? "Dot recognises the first name in your loan book. “I taught him to tie his shoes.”"
        : "A boy Dot used to mind has signed for a loan he can’t read.",
      [
        chose("book", 1)
          ? "Tear up the cards · end collections"
          : "Challenge the loan",
        "Dot put the pieces in a birthday envelope and posted it.",
        { trust: 15, mood: 8 },
      ],
      [
        "Collect for the office · hide $35,000",
        "The boy sold his tools. He works for you now.",
        { fraud: 35000, trust: -18 },
      ],
    ],
  ],
  store: [
    37,
    43,
    ({ chose }) => [
      chose("depot")
        ? "A decade of early calls has paid for a depot. Dot wants you to run it."
        : "Dot has the keys to an empty depot for a month.",
      [
        "Organise a buying club",
        "Forty kitchens split a truckload of rice. Dot paid the last instalment in coins.",
        { debt: -9000, skill: 9, trust: 8 },
      ],
      [
        "Sell the lease · $48,000",
        "A chain bought it for the parking. Dot took the sign.",
        { cash: 48000, trust: -16 },
      ],
    ],
  ],
  audit: [
    42,
    49,
    ({ chose }) => [
      chose("interest", 1)
        ? "Your name is on the inquiry list beside Len’s."
        : "Len has been called to an inquiry. Dot has kept every envelope.",
      [
        "Give evidence",
        "They paid expenses. Dot claimed for the stamp.",
        { cash: 1800, trust: 9, mood: -5 },
      ],
      [
        "Take Len’s settlement · $60,000",
        "You signed away the right to say how much. Dot guessed within a dollar.",
        { cash: 60000, trust: -14 },
      ],
    ],
  ],
  fridge: [
    49,
    55,
    ({ chose }) => [
      chose("slip", 1)
        ? "The fridge finally died. Behind it is a little roll of notes."
        : "The tyre shop has returned a tin of notes found above the ceiling.",
      [
        "Give Dot the lot",
        "She bought a freezer and filled it before she plugged it in.",
        { trust: 14, debt: -6000 },
      ],
      [
        "Keep the emergency money · $6,000",
        "You put it where you could see it from bed.",
        { cash: 6000, mood: 6, trust: -7 },
      ],
    ],
  ],
  counter: [
    58,
    66,
    ({ chose }) => [
      chose("book", 1)
        ? "Someone has written LENDER on your old school photograph."
        : "The loan shop is a breakfast club now. Your class photo is on the wall.",
      [
        "Take the early shift",
        "You learnt how to give a child seconds without asking.",
        { skill: 6, mood: 9 },
      ],
      [
        "Rent them the van route · $12,000",
        "The first delivery was forty loaves. You sat in the doorway and counted.",
        { cash: 12000, friend: -6 },
      ],
    ],
  ],
  toast: [
    66,
    77,
    ({ chose, friend }) => [
      chose("lunch", 1)
        ? `${friend} still calls it a snow sandwich. Today there’s a whole table of them.`
        : `${friend} has brought an apple and a very sharp knife.`,
      [
        "Split lunch down the middle",
        "You pushed the bigger half across. It came back.",
        { friend: 14, mood: 12 },
      ],
      [
        "Pay for the room · up to $4,000",
        "You asked the waiter to keep bringing plates until somebody said stop.",
        { cost: 4000, mood: 16 },
      ],
    ],
  ],
};
