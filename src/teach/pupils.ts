import type { Scene } from "./scenes";
import type { Entry, Pupil } from "./state";

// The first answer gets the left-hand fate. Each adult has a life outside school.
export const lessons = {
  Dot: [
    "A pocketful of teeth",
    "Dot brings in a jar of teeth from the beach. One has a filling.",
    [
      "Call the police",
      "The constable takes the jar and Dot’s careful map.",
      { trust: 1 },
    ],
    [
      "Ask the museum",
      "Dot spends a wet afternoon labelling seal teeth. One goes to the coroner.",
      { results: 1 },
    ],
  ],
  Len: [
    "The quiet bell",
    "Len has wired the bell to a light bulb. His little sister can see the end of lunch now.",
    [
      "Give him the keys",
      "Len installs a second bulb in the loos.",
      { trust: 1 },
    ],
    [
      "Call an electrician",
      "The electrician shows Len a scorch mark the size of a penny.",
      { cash: -80, results: 1 },
    ],
  ],
  Paz: [
    "Wrong change",
    "Paz has worked out that the canteen owes every child nine cents. The cook is her aunt.",
    [
      "Print the sums",
      "Nine cents comes back taped to every tray.",
      { results: 1 },
    ],
    [
      "Send her to her aunt",
      "They round down the cost of soup. The queue doubles.",
      { trust: 1 },
    ],
  ],
  Ned: [
    "Under the desk",
    "Ned keeps a suitcase under his desk. His family is moving again. He wants his records before the van comes.",
    [
      "Make him a copy",
      "He puts it in a plastic bag inside another plastic bag.",
      { energy: 5, trust: 2 },
    ],
    [
      "Post them on",
      "The envelope comes back. The van got there first.",
      { trust: -1 },
    ],
  ],
  Uma: [
    "The red line",
    "Uma draws a line on the wall where the river came up last winter. The caretaker hands her a sponge.",
    [
      "Date the line",
      "By Friday there are six lines. The oldest is above your head.",
      { results: 1 },
    ],
    [
      "Wash it off together",
      "Uma shows you how much paint comes off with cold water.",
      { trust: 1 },
    ],
  ],
  Vic: [
    "Four minutes short",
    "Vic runs a radio station from the bike shed. His weather bulletin ends with four minutes of rain hitting the roof.",
    [
      "Give him the assembly slot",
      "The whole school sits still to hear a drain unblock.",
      { trust: 1 },
    ],
    [
      "Insist on a script",
      "Vic writes out every drop. You run out of paper.",
      { results: 1 },
    ],
  ],
  Ruth: [
    "Two signatures",
    "Ruth signs her mum’s name on a trip form. Her mum has broken both wrists.",
    [
      "Collect a thumbprint",
      "Her mum uses gravy. It takes.",
      { energy: 5, trust: 2 },
    ],
    [
      "Leave Ruth at school",
      "Ruth spends the day helping the secretary answer the phone.",
      { results: 1 },
    ],
  ],
  Ash: [
    "A good coat",
    "Ash auctions the lost property. Somebody buys your coat while you’re still in it.",
    [
      "Let the sale stand",
      "You walk home in a cardigan. The class buys a heater.",
      { mood: -2, trust: 2 },
    ],
    [
      "Undo every sale",
      "Ash takes down names, sizes and forwarding addresses.",
      { results: 1 },
    ],
  ],
  Jin: [
    "The empty tank",
    "Jin says the class fish is lonely. The fish has been missing since Wednesday.",
    [
      "Search the drains",
      "Jin finds a blocked pipe and the missing fish. You hold a short burial.",
      { energy: 5, trust: 1 },
    ],
    [
      "Put Jin in charge of the tank",
      "Jin fills it with pond water. By Monday it’s boiling with life.",
      { results: 2 },
    ],
  ],
} satisfies Record<string, Scene>;

type Fate = [
  role: string,
  text: string,
  yes: string,
  done: string,
  no: string,
  other: string,
];
const futures: Record<keyof typeof lessons, [Fate, Fate]> = {
  Dot: [
    [
      "a detective",
      "Dot unfolds your old beach map at a missing persons appeal. A family finally has a name for the tooth.",
      "Walk the shore",
      "Dot marks where you stood in a different colour.",
      "Stay with the family",
      "You make tea in a room without windows.",
    ],
    [
      "a museum porter",
      "Dot wheels a whale past you on a trolley. The museum pays her to move exhibits. She identifies bones for free.",
      "Take the tail",
      "You get stuck in the revolving door.",
      "Hold the lift",
      "The whale has to go up in two trips.",
    ],
  ],
  Len: [
    [
      "a lighting engineer",
      "Len has lit the bridges for his sister’s wedding. The council would like to know who gave him a key.",
      "Plead experience",
      "You explain what Len can do with one bulb.",
      "Watch the river",
      "For ten minutes the water looks solid.",
    ],
    [
      "a burns nurse",
      "Len changes your dressing. An apprenticeship ended in a factory fire. He retrained on the compensation.",
      "Ask about his hands",
      "He can button a shirt again. It took four years.",
      "Let him work",
      "Len warms the tape before he peels it.",
    ],
  ],
  Paz: [
    [
      "an auditor",
      "Paz finds nine years of small errors in your pension record. She laughs when you check the arithmetic.",
      "Appeal",
      "The office sends you a new statement and a very small apology.",
      "File it away",
      "You put it with the old canteen accounts.",
    ],
    [
      "a soup kitchen manager",
      "Paz ladles out soup. Her aunt left her the building on condition that nobody ever weighed a serving.",
      "Wash up",
      "You go home smelling of leeks.",
      "Join the queue",
      "Paz gives you the heel of the loaf.",
    ],
  ],
  Ned: [
    [
      "a passport officer",
      "Ned turns your passport over. He still wraps important things in two bags.",
      "Ask where home is",
      "He taps the little glass booth.",
      "Keep moving",
      "He waves you through with a flourished stamp.",
    ],
    [
      "a rough sleeper",
      "Ned is sleeping at the station after his flat burnt down. The suitcase survived. The landlord won’t answer.",
      "Wait with him",
      "At dawn the housing office finds a bed across town.",
      "Find a charger",
      "His phone comes back to life with eleven missed calls.",
    ],
  ],
  Uma: [
    [
      "a flood surveyor",
      "Uma draws a red line on your street. The river is due at three.",
      "Knock on doors",
      "An old man answers with his shoes already on.",
      "Move the chairs",
      "By three the water has taken the table.",
    ],
    [
      "a conservator",
      "Uma cleans a council portrait. Under the mayor is a much better picture of a cabbage.",
      "Vote for the cabbage",
      "Uma leaves one green leaf in the corner.",
      "Defend the mayor",
      "She restores his second chin.",
    ],
  ],
  Vic: [
    [
      "a sound technician",
      "Vic has put a microphone down a well. The rescue crew hears a little boy asking for his shoe.",
      "Keep people back",
      "A rope comes up with the boy attached.",
      "Fetch a blanket",
      "Vic wraps the boy up. Somebody else finds the shoe.",
    ],
    [
      "a court clerk",
      "Vic reads the charge sheet without stopping for breath. You’re there to give evidence about a traffic light.",
      "Speak slowly",
      "Vic takes down your pause as well.",
      "Draw the junction",
      "The judge asks for a ruler.",
    ],
  ],
  Ruth: [
    [
      "a fingerprint examiner",
      "Ruth dusts your window after a break-in. She finds a perfect print in the putty.",
      "Offer a sample",
      "The perfect print belongs to you.",
      "Put the kettle on",
      "She keeps both hands off the mugs.",
    ],
    [
      "an emergency dispatcher",
      "Ruth takes your call about a van on its side. She remembers your voice before you give your name.",
      "Stay on the line",
      "Ruth counts the breaths with you until help arrives.",
      "Pass the phone",
      "The driver tells her himself that he can feel both feet.",
    ],
  ],
  Ash: [
    [
      "an auctioneer",
      "Ash sells the contents of a bankrupt hotel. You recognise a coat on the porter’s peg.",
      "Try it on",
      "There’s a mint in the pocket. It has become one with the lining.",
      "Let it go",
      "A man buys it for the buttons.",
    ],
    [
      "a tracing agent",
      "Ash returns a parcel you lost on a train. He started finding people after a cousin went missing.",
      "Open it",
      "Inside is a lunch you made three summers ago.",
      "Ask about his cousin",
      "She rings him every Friday now.",
    ],
  ],
  Jin: [
    [
      "a plumber",
      "Jin pulls a school badge out of the town drain. He knows whose it was.",
      "Ask for it",
      "You spend an hour polishing it with toothpaste.",
      "Let him keep it",
      "He pins it to his overalls.",
    ],
    [
      "a water inspector",
      "Jin shuts the pool ten minutes before your lesson. A speck under the microscope has grown legs.",
      "Look down the lens",
      "It waves six arms at you.",
      "Collect your towel",
      "Jin is still counting when you leave.",
    ],
  ],
};
const alternatives = {
  Kit: [
    "a clock repairer",
    "Kit turns your watch over on a velvet pad. Three minutes each at the microscope, she says. Enough to fall in love with tiny screws.",
    "Ask her to fix it",
    "She finds a grain of salt under the spring.",
    "Keep it stopped",
    "Kit sets it to the end of lunch.",
  ],
  Bo: [
    "a pencil salesman",
    "Bo opens a case of pencils at your door. He can spot a missing one at twenty paces.",
    "Count them",
    "He shuts the case at ninety-nine. You missed one behind his ear.",
    "Ask about work",
    "He owns the factory. His aunt won it in a card game.",
  ],
  Ida: [
    "a shopkeeper",
    "Ida still opens her dad’s shop on Sundays. She puts rejection letters under the short leg of the counter.",
    "Buy a paper",
    "She gives you yesterday’s at half price.",
    "Read the letters",
    "One of the six signatories now owes her for groceries.",
  ],
  Sol: [
    "a bicycle courier",
    "Sol delivers a new lock. He has a spare key for half the street.",
    "Ask about the old bike",
    "He bought it off the owner in the end.",
    "Sign for it",
    "Sol races the bus to the corner and wins.",
  ],
  May: [
    "a radio announcer",
    "May reads the shipping forecast. She learns it by heart before she goes on air. At the studio door she asks if you still time children.",
    "Apologise",
    "She lets the silence run for a full minute.",
    "Ask for a tour",
    "She shows you the button that cuts a voice off.",
  ],
} satisfies Record<string, Fate>;
export function fate(id: Pupil, first: boolean): Fate | undefined {
  if (id in futures) return futures[id as keyof typeof futures][first ? 0 : 1];
  if (first === (id === "Bo"))
    return alternatives[id as keyof typeof alternatives];
}
export function grown(age: number, id: Pupil, e: Entry, f: Fate): Scene {
  const [role, text, a, x, b, y] = f;
  return [
    id + " is " + role,
    age - e.age + " years later. " + text,
    [a, x, { mood: 2 }],
    [b, y],
  ];
}
export const echoes = {
  Kit: [
    "A retiring hand",
    "Kit has developed a tremor. She wants a witness as she hands over her tools.",
    "Sign the inventory",
    "She points out a missing screwdriver with a perfectly steady finger.",
    "Pack the case",
    "You wrap each piece in tissue.",
  ],
  Sol: [
    "A spare key",
    "Sol’s gran has died. He finds your address in her purse under ‘In case of trouble’.",
    "Go to the funeral",
    "Sol saves you the aisle seat.",
    "Send flowers",
    "He rings to tell you she was allergic. Then he laughs.",
  ],
  Dot: [
    "A name at last",
    "Dot has found the family of the person buried on the beach. They want to know what the weather was like that day.",
    "Look it up",
    "You send them the tide table and a cutting about the rain.",
    "Tell them what you remember",
    "You remember Dot’s wet socks steaming on the radiator.",
  ],
  Ned: [
    "No forwarding address",
    "Ned turns up with a suitcase full of school records. He’s tracing the children who moved away halfway through a term.",
    "Start with his name",
    "For once somebody has written down exactly where Ned went.",
    "Lend him the register",
    "He brings it back in two plastic bags.",
  ],
  Uma: [
    "High water",
    "Uma has bought the old caretaker’s house. A new red line runs along the skirting board.",
    "Help lift the carpet",
    "Under it are six more dates.",
    "Make sandwiches",
    "You eat on the stairs with your feet up.",
  ],
} satisfies Record<string, Fate>;
export function echo(id: Pupil, e: Entry): Scene {
  const [title, text, a, x, b, y] = echoes[id as keyof typeof echoes];
  return [
    title,
    (e.answered
      ? "After your first conversation, "
      : "After that first meeting, ") +
      id +
      " kept your number. " +
      text,
    [a, x, { mood: 3 }],
    [b, y],
  ];
}
