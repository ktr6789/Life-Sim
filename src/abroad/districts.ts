import type { Life } from "../life";
import { clamp } from "../relationships/shared";
import { places, type Place, type Scene, type Stay } from "./state";
import type { SceneData } from "./scenes";

const beats = [
  "first",
  "trouble",
  "union",
  "night",
  "storm",
  "vote",
  "lost",
  "legacy",
] as const;
type Beat = (typeof beats)[number];
// The same turning points lead to different people and different work in each port.
type Incident = [
  title: string,
  body: string,
  help: string,
  helped: string,
  refuse: string,
  refused: string,
];
const districts: Record<Place, Record<Beat, Incident>> = {
  port: {
    first: [
      "The last crate",
      "Sela auctions fish at dawn. They have one box left and a bus to catch.",
      "Mind the stall",
      "You sold the lot. Sela counted the money twice and handed you a key.",
      "Catch your own bus",
      "Sela took the fish on the bus. You got the seat beside it.",
    ],
    trouble: [
      "The water line",
      "Sela shows you the brown line above your bed. The landlord painted over it in June.",
      "Take the lease to the tenants’ office",
      "Six flats got their deposits back. Sela bought a proper ladder.",
      "Ask for a top floor room",
      "You got one. The next tenant put a cot against the stain.",
    ],
    union: [
      "The auction bell",
      "The owners want a recorded voice to call the lots. Sela has spent thirty years learning to do it in one breath.",
      "Walk out with Sela",
      "The owners lasted until the batteries ran out.",
      "Read the script",
      "You got the recording fee. Sela stopped buying you tea.",
    ],
    night: [
      "Low tide",
      "The ferry has stopped. Sela’s apprentice is waiting across the inlet in a wedding suit.",
      "Pay for a launch",
      "The bride had already taken her shoes off. She put them back on.",
      "Ring the celebrant",
      "The vows went out on harbour radio. Two tugs answered.",
    ],
    storm: [
      "Number nine",
      "A trawler has missed two tides. Sela asks for help setting up chairs for the families.",
      "Stay through the night",
      "By morning there were three extra chairs. Nobody fetched them a second cup.",
      "Leave the key",
      "You heard the names read out at breakfast.",
    ],
    vote: [
      "A foot of beach",
      "The hotels want the last public strip of sand. Sela puts a measuring tape in your hand.",
      "Mark the old boundary",
      "The survey took all winter. The beach kept its public tap.",
      "Take the hotel contract",
      "A brass plaque now welcomes the public as far as the rope.",
    ],
    lost: [
      "Sela’s voice",
      "Sela can barely whisper now. They want you to do the auction on Thursdays.",
      "Learn the chant",
      "You can sell thirty kilos of squid without taking a breath.",
      "Find a microphone",
      "The harbour heard Sela clearing their throat at five fifteen.",
    ],
    legacy: [
      "The sound archive",
      "A curator plays you the last auction Sela ever called. Somebody is laughing beside the microphone.",
      "Name the laugh",
      "The catalogue now lists you under Incidental Sounds.",
      "Give them the bell",
      "The curator struck it once. A visitor offered twelve dollars.",
    ],
  },
  frost: {
    first: [
      "A spare radiator",
      "Bo fixes the heating for three blocks. They knock at midnight holding a radiator like a baby.",
      "Put the kettle on",
      "Bo marked your flat on a paper map with a little cup.",
      "Try the next door",
      "They did. The knocking went on until two.",
    ],
    trouble: [
      "A room without a number",
      "Your room used to be a drying cupboard. Bo says it is still listed as one.",
      "Ask for the plans",
      "Your rent was reduced. Bo got the clothesline back.",
      "Let the matter rest",
      "The inspector hung a wet coat on your door.",
    ],
    union: [
      "The blue shift",
      "Someone has painted a blue line down the laundry. New arrivals work on the wet side for less.",
      "Compare pay packets",
      "Bo pinned the figures to the rota. The manager came in on a Sunday.",
      "Ask for a transfer",
      "You got dry socks. The line stayed.",
    ],
    night: [
      "A borrowed sun",
      "Bo has hired a sun lamp for the tenants’ supper. It draws as much power as the lift.",
      "Hire the hall",
      "The tomatoes on the windowsill flowered in January.",
      "Sit in the stairwell",
      "Every time someone called the lift, night fell.",
    ],
    storm: [
      "The thaw",
      "The river has come up through the boiler room. Bo is taking names of people with spare beds.",
      "Give up your room",
      "Three strangers slept in shifts. You kept the kettle going.",
      "Sleep at work",
      "The next morning you saw your wardrobe on the river.",
    ],
    vote: [
      "District warmth",
      "Bo wants the library kept open all night for people who can’t heat their homes.",
      "Take the first shift",
      "At three a bus driver read a detective story to six men in overcoats.",
      "Take a consultancy fee",
      "The board bought six blankets and a sign saying CLOSED.",
    ],
    lost: [
      "Bo’s last round",
      "Bo’s fingers won’t close on a spanner. They have a book of addresses with a star beside twenty of them.",
      "Take the book",
      "The stars meant knock twice and wait. You learned to wait.",
      "Pass it to the office",
      "A computer sent twenty households a final demand.",
    ],
    legacy: [
      "The annual reading",
      "The heating museum wants Bo’s little black book. Half the street is in it under nicknames.",
      "Read out the names",
      "Somebody in the front row stood up at Big Kettle.",
      "Keep it in use",
      "The last address was yours. Somebody had added a star.",
    ],
  },
  hill: {
    first: [
      "The hand brake",
      "Ivo runs the cliff railway. They need someone to count passengers on the way down.",
      "Keep the tally",
      "You lost count of twins. Ivo gave you a brass clicker.",
      "Take the stairs",
      "You met Ivo again at the bottom. They were on their third trip.",
    ],
    trouble: [
      "The view",
      "Your landlord has added a view charge. Ivo can see your window from the cab. It faces a wall.",
      "Bring Ivo to the hearing",
      "The photograph showed six bricks. The landlord refunded the view.",
      "Pay for peace",
      "The landlord sent a postcard of the valley.",
    ],
    union: [
      "The tip jar",
      "The hotel takes a share of the porters’ tips. Ivo has a list of guests willing to say how much they gave.",
      "Take the list upstairs",
      "The jar came back with a padlock. The porters kept both keys.",
      "Take the desk job",
      "The first complaint you had to file was your own.",
    ],
    night: [
      "A piano going up",
      "The school piano fits in the carriage if the pianist walks. Ivo has promised a concert at the top.",
      "Pay the freight",
      "The pianist came up the steps to a standing ovation.",
      "Hold it at the bottom",
      "The audience came down in their slippers.",
    ],
    storm: [
      "The quiet carriage",
      "A rockfall has stopped the railway halfway up. Ivo can hear a child asking if this is the stop for school.",
      "Stay at the telephone",
      "You talked about fractions for four hours. The last passenger came down at dusk.",
      "Wait below",
      "At dusk you saw Ivo sit down hard on the platform.",
    ],
    vote: [
      "The hundredth step",
      "A hotel offers to buy the public steps. Ivo says the railway will never carry everyone.",
      "Lead the climb",
      "The oldest marcher took two hours. The council waited.",
      "Take the survey fee",
      "A gate went up. It opens with a room key.",
    ],
    lost: [
      "Ivo’s eyes",
      "Ivo can’t read the signal lights. They ask you to sit up front on the final run.",
      "Get a relief driver",
      "Ivo rode in the back for the first time. They kept waving at the driver.",
      "Report it to the office",
      "Ivo’s coat was on a nail outside the depot by noon.",
    ],
    legacy: [
      "The new carriage",
      "They’re naming a carriage after Ivo. A schoolchild asks what the brass clicker did.",
      "Show the class",
      "Twenty children went up. Twenty-three came down. The twins had children of their own.",
      "Leave it in the cab",
      "The driver clicked once for Ivo before setting off.",
    ],
  },
};
export function localStory(s: Life, a: Stay, k: Scene): SceneData | undefined {
  const p = places[a.place];
  const years = s.age - a.from;
  const help = (n: number) => () => {
    a.contact = clamp(a.contact + n);
    a.roots = clamp(a.roots + Math.round(n / 2));
  };
  if (Object.hasOwn(districts[a.place], k)) {
    const beat = k as Beat;
    const age = {
      first: 1,
      trouble: 2,
      union: 3,
      night: 4,
      storm: 6,
      vote: 10,
      lost: 16,
      legacy: 26,
    }[beat];
    if (
      years < age ||
      (beat === "union" && !a.rank) ||
      (beat === "legacy" && (!a.neighbour || s.age - a.neighbour < 20))
    )
      return;
    const [title, body, yes, line, no, other] = districts[a.place][beat];
    return [
      title,
      body,
      [
        yes,
        line,
        beat === "storm" ? -5 : 6,
        () => {
          help(18)();
          a.neighbour ??= s.age;
          s.skill = clamp(s.skill + 3);
          if (beat === "trouble") s.cash += p.rent;
        },
        beat === "night" ? 200 : 0,
      ],
      [
        no,
        other,
        beat === "storm" ? -9 : -2,
        () => {
          help(-10)();
          if (beat === "vote" || beat === "union") s.cash += 650;
        },
      ],
    ];
  }
  if (a.status === "overstayed")
    switch (k) {
      case "payday":
        return [
          "Friday again",
          "Nine of you are waiting for wages outside a locked office. A removal van turns up.",
          [
            "Make a joint claim",
            "The fund advanced you $600. The manager never came back.",
            2,
            () => {
              s.cash += 600;
              help(15)();
            },
          ],
          ["Go home", "You walked to save the fare.", -5],
        ];
      case "doctor":
        return [
          "An empty box",
          "The clinic asks for a permanent address. Your hand has swollen so badly you can’t grip the pen.",
          [
            "Ask the nurse for help",
            "They wrote NO FIXED ADDRESS and fetched a bowl of ice.",
            2,
            () => {
              s.fitness = clamp(s.fitness + 4);
            },
          ],
          [
            "Leave before they call you",
            "You lost two weeks of work.",
            -6,
            () => {
              s.cash -= 300;
              s.fitness = clamp(s.fitness - 6);
            },
          ],
        ];
      case "address":
        return [
          "The locked kitchen",
          "The landlord has taken away the cooker. They say nobody here will complain.",
          [
            "Cook with the tenants next door",
            "The queue for the stove went down two flights of stairs.",
            3,
            help(12),
          ],
          [
            "Move out",
            "The deposit stayed behind.",
            -4,
            () => {
              s.cash -= p.rent;
            },
          ],
        ];
      case "papersLost":
        return [
          "A letter for Pat",
          "There’s a letter at the old house. Nobody is sure which name you use these days.",
          [
            "Go and collect it",
            "It was a birthday card. There was a tenner inside.",
            4,
            () => {
              s.cash += 10;
            },
          ],
          [
            "Tell them to bin it",
            "You thought about it every morning for a month.",
            -4,
          ],
        ];
      case "raid":
        return [
          "Empty beds",
          "Two people were taken from your building last night. Their children are still at school.",
          [
            "Stay with the children",
            "You sat together until their aunt came. One of them never took off their coat.",
            -5,
            help(20),
          ],
          [
            "Ring the family",
            "It took six calls to find somebody who knew.",
            -7,
          ],
        ];
      case "burial":
        return [
          "A collection",
          "The night crew are sending a body home. Somebody has put a jam jar by the clock.",
          [
            "Cover the shortfall",
            "The family sent back a photograph of the grave.",
            -3,
            help(15),
            400,
          ],
          [
            "Write to the family",
            "You told them how their child could whistle through a missing tooth.",
            -4,
          ],
        ];
    }
  if (k === "firstGuest" && a.host && s.age > a.host)
    return [
      "The desk",
      "Your first arrival wants a ticket straight back.",
      [
        "Buy the ticket",
        "They sent you a card every year afterwards.",
        5,
        help(12),
        500,
      ],
      ["Find a room", "By morning they’d gone. The bed was untouched.", -3],
    ];
  if (k === "doorstep" && a.host && s.age - a.host >= 18)
    return [
      "The next shift",
      "A new volunteer has brought a faded card with your handwriting on it. You found their parents a bed.",
      [
        "Give them the keys",
        "You went home before the last train for the first time in years.",
        9,
        help(20),
      ],
      ["Share the shift", "They spoke four languages. You made tea.", 6],
    ];
  if (k === "handover" && a.reunion === 3 && s.age < s.people[a.elder!].lostAt)
    return [
      "A packed case",
      s.people[a.elder!].name +
        " wants to go back. They miss knowing the neighbours’ business.",
      [
        "Pay the fare",
        "The first call came from the old kitchen.",
        -4,
        () => {
          a.reunion = 0;
          delete a.elder;
        },
        p.fare,
      ],
      [
        "Ask for another month",
        "They took over the building’s noticeboard.",
        3,
        help(10),
      ],
    ];
  if (k === "realName" && a.aliasSince && s.age - a.aliasSince >= 12)
    return [
      "Pat’s birthday",
      "An old friend calls you by your birth name at dinner. Nobody passes the potatoes.",
      [
        "Tell the table",
        "Someone asked whether they could still call you Pat.",
        5,
        help(10),
      ],
      ["Let it pass", "Two people left before the cake.", -6, help(-12)],
    ];
  if (k === "ledger" && a.founder && !a.closed && s.age - a.founder >= 4)
    return [
      "The second book",
      p.local +
        " has found a second set of accounts at the " +
        p.shop +
        ". The missing money paid for somebody’s care.",
      ["Cover it", "You sold the good furniture.", -6, help(10), 1500],
      [
        "Close the doors",
        "The last customer asked if you could change a ten.",
        -12,
        () => {
          a.closed = s.age;
          a.closure = "shut";
        },
      ],
    ];
  if (k === "heir" && a.founder && !a.closed && s.age - a.founder >= 20)
    return [
      "A lifetime of receipts",
      "The first person you hired wants to buy the " +
        p.shop +
        ". They’ve saved for twenty years.",
      [
        "Sell for $28,000",
        "The new owner kept your mug behind the counter.",
        10,
        () => {
          s.cash += 28000;
          a.closed = s.age;
          a.closure = "sale";
        },
      ],
      [
        "Keep going",
        "They opened across the road. You share a delivery van.",
        2,
        help(10),
      ],
    ];
}
