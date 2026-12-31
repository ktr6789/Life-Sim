type Brief = {
  title: string;
  client: string;
  suspects: [string, string, string];
  leads: [string, string, string][];
  answer: 0 | 1 | 2;
  proof: string;
  result: string;
};
// Each lead has a place to look, the finding, and a short source label for the notebook.
export const cases = {
  gnome: {
    title: "The missing garden gnome",
    client:
      "A widow wants her concrete fisherman back, red hat and all. One of three visitors took him out through the side gate.",
    suspects: ["the gardener", "the postman", "the piano tuner"],
    leads: [
      [
        "Ask next door",
        "A neighbour saw a van leave with a red hat sticking out of a crate.",
        "Window",
      ],
      [
        "Check the gate camera",
        "The gardener came by van, the postman on foot and the tuner in a van. The postman left empty-handed.",
        "Gate",
      ],
      [
        "Speak to the car wash",
        "The crate van had a keyboard painted on it. The gardener’s van is plain.",
        "Wash",
      ],
    ],
    answer: 2,
    proof: "The tuner’s was the only van with painted keys.",
    result:
      "The tuner brought him back. He’d been holding a music room door open.",
  },
  cake: {
    title: "A sponge in mourning",
    client:
      "A bride paid for a tower of roses. Somebody rang the bakery and changed it to a plain black slab.",
    suspects: ["the groom", "the best man", "the florist"],
    leads: [
      [
        "Read the order",
        "The change came from the hotel switchboard at ten past six.",
        "Order",
      ],
      [
        "See the call book",
        "At ten past six the call went out from room eight.",
        "Book",
      ],
      [
        "Find the porter",
        "All three were alone in their rooms. The groom had eight, the florist six and the best man ten.",
        "Porter",
      ],
    ],
    answer: 0,
    proof: "Room eight was the groom’s.",
    result: "He wanted to save on flowers. There was a refund. She kept it.",
  },
  till: {
    title: "Short on Thursdays",
    client:
      "A grocer is losing exactly $80 a week. Someone on the till is paying themselves a refund.",
    suspects: ["the apprentice", "the owner’s son", "the supervisor"],
    leads: [
      [
        "Check the receipts",
        "Every refund went through after seven on a Thursday.",
        "Roll",
      ],
      [
        "Ask about shifts",
        "The apprentice leaves at six. The other two close together.",
        "Rota",
      ],
      [
        "Visit the bowling club",
        "On Thursdays the supervisor bowls from half six. The attendance photos cover every loss.",
        "Club",
      ],
    ],
    answer: 1,
    proof: "Only the son was still on the till after seven.",
    result:
      "The grocer stopped the refunds. He still put his son down for overtime.",
  },
  bells: {
    title: "The fourth bell",
    client:
      "A night nurse wants to know who keeps ringing her flat at dawn. The entry panel records the caller’s flat in code.",
    suspects: ["the dentist", "the tailor", "the student"],
    leads: [
      [
        "Listen to the tape",
        "Two long buzzes and one short. Then the sound of somebody eating toast.",
        "Tape",
      ],
      [
        "Ask the installer",
        "Long buzzes count floors. Short ones count doors from the lift.",
        "Manual",
      ],
      [
        "Walk the stairs",
        "The tailor is second on two. The dentist is first on two. The student is first on one.",
        "Doors",
      ],
    ],
    answer: 0,
    proof: "Second floor, first door.",
    result:
      "The dentist thought the button called the lift. You labelled both buttons.",
  },
  lover: {
    title: "The other umbrella",
    client:
      "A woman knows her wife is seeing one of three colleagues. She wants a name before they sign for a house.",
    suspects: ["the buyer", "the clerk", "the manager"],
    leads: [
      [
        "Ask the waiter",
        "Her wife kissed the one who left a green umbrella. It had a silver handle.",
        "Lunch",
      ],
      [
        "Check lost property",
        "The buyer and the clerk both claimed green umbrellas.",
        "Desk",
      ],
      [
        "Ring the repairer",
        "The clerk had a silver handle fitted last week. The buyer’s is still cane.",
        "Repairs",
      ],
    ],
    answer: 1,
    proof: "The clerk alone had green silk and a silver handle.",
    result: "They let the house go. The agent rang you about a smaller one.",
  },
  cargo: {
    title: "A piano at sea",
    client:
      "A removals firm has lost a grand piano. One of three skippers took it to the wrong island.",
    suspects: ["the ferry skipper", "the tug skipper", "the barge skipper"],
    leads: [
      [
        "Weigh the load",
        "The piano in its case weighs half a tonne. It went aboard in one piece.",
        "Invoice",
      ],
      [
        "Visit the wharf",
        "Only the ferry and the barge can lift that much.",
        "Cranes",
      ],
      [
        "Read the tide book",
        "The loading slip says low water. At low water the ferry sits on mud a mile from the slip.",
        "Tide",
      ],
    ],
    answer: 2,
    proof: "Only the barge could load it at low water.",
    result: "The island hall asked to keep it till the end of the dancing.",
  },
  will: {
    title: "The last codicil",
    client:
      "A solicitor asks who added a page to a will after it was signed. Each witness had the papers alone once.",
    suspects: ["the cook", "the driver", "the nurse"],
    leads: [
      [
        "Hold it to the light",
        "The extra page bears the new mill mark. The first sheets went on sale in May.",
        "Paper",
      ],
      [
        "Check the diary",
        "The cook had the will in March, the driver in June and the nurse in July.",
        "Diary",
      ],
      [
        "Read the June copy",
        "The solicitor copied every page on 30 June. The extra page is there.",
        "Copy",
      ],
    ],
    answer: 1,
    proof: "The page went in between May and the end of June.",
    result: "The driver had left himself the car. The cook drove it away.",
  },
  votes: {
    title: "A very small majority",
    client:
      "A losing candidate suspects one counter of slipping in extra votes. There were three sealed boxes.",
    suspects: ["the teacher", "the butcher", "the vet"],
    leads: [
      [
        "Count the stubs",
        "North issued 80 papers, south 70 and east 90.",
        "Stubs",
      ],
      [
        "Read the return",
        "East held 90 votes, north 83 and south 70.",
        "Count",
      ],
      [
        "Check the seals",
        "Each counter handled one box. North went to the teacher, east to the vet, south to the butcher.",
        "Seals",
      ],
    ],
    answer: 0,
    proof: "The teacher’s north box had three more votes than voters.",
    result: "The election was run again. Your client lost by four.",
  },
  glass: {
    title: "The insured window",
    client:
      "A shopkeeper says he was away when somebody smashed his window from inside. He wants a report for his insurer.",
    suspects: ["the cleaner", "the fitter", "the shopkeeper"],
    leads: [
      [
        "Ask the glazier",
        "The pane was intact when the fitter left at four. It broke at five.",
        "Glazier",
      ],
      [
        "View the street film",
        "The cleaner left at half four. Nobody came back. One man stayed inside.",
        "Film",
      ],
      [
        "Check the stocktake",
        "The man inside signed the five o’clock delivery. The driver recognised his old schoolmate, your client.",
        "Driver",
      ],
    ],
    answer: 2,
    proof: "Your client lied. He alone was inside at five.",
    result:
      "You told him you’d named him in the report. His insurer took the shop. He left the sign up.",
  },
  choir: {
    title: "The borrowed voice",
    client:
      "A choirmaster heard his unreleased solo on a soap advert. One of three singers sold their own rehearsal tape.",
    suspects: ["the alto", "the bass", "the tenor"],
    leads: [
      [
        "Play the advert slowly",
        "There’s a cough before the solo and a dropped spoon after it.",
        "Advert",
      ],
      [
        "Play the morning tapes",
        "The bass left before tea. There were no spoons till tea.",
        "Tea",
      ],
      [
        "Listen to the evening take",
        "The tenor arrived after the coughing stopped. The alto sang all day.",
        "Register",
      ],
    ],
    answer: 0,
    proof: "Only the alto recorded both the cough and the spoon.",
    result:
      "The choir got paid. For months you couldn’t buy soap without hearing that cough.",
  },
  rent: {
    title: "A room twice let",
    client:
      "Two tenants paid for the same room. The second deposit went to one of three agents under a trading name.",
    suspects: ["the junior", "the manager", "the weekend relief"],
    leads: [
      [
        "Get the bank slip",
        "The account ends in 41. The payee trades from the arcade.",
        "Slip",
      ],
      [
        "Walk the arcade",
        "Only the manager and the junior have offices here.",
        "Directory",
      ],
      [
        "Ask the bank to compare",
        "With consent the bank confirms the junior’s account ends in 14. Both others end in 41.",
        "Bank",
      ],
    ],
    answer: 1,
    proof: "Only the manager matched both the address and the digits.",
    result:
      "One tenant got the room. The other got the manager’s office for a week.",
  },
  fire: {
    title: "The empty factory",
    client:
      "A union wants the name of the person who started a factory fire. The watchman saw one of three directors leave the yard as the alarm went off.",
    suspects: ["the chair", "the secretary", "the treasurer"],
    leads: [
      [
        "Take a statement",
        "The watchman saw the fire being set. The director ran straight out in a white coat.",
        "Yard",
      ],
      [
        "Check the laundry",
        "Only the chair and treasurer took white coats that morning.",
        "Laundry",
      ],
      [
        "Find the chair’s speech",
        "The chair was live on stage across town throughout the fire. The audience film runs without a break.",
        "Film",
      ],
    ],
    answer: 2,
    proof: "The chair had an alibi. The treasurer wore the other white coat.",
    result:
      "The treasurer went to trial. The workers finally got their missing pay.",
  },
  race: {
    title: "The long shortcut",
    client:
      "A race steward has one false time and three runners. One missed the hill and still claimed a medal.",
    suspects: ["the baker", "the surveyor", "the dentist"],
    leads: [
      [
        "Find the hill photos",
        "Only bibs 12 and 21 reached the top. All three crossed the line.",
        "Hill",
      ],
      [
        "Read the register",
        "The surveyor wore 12, the baker 21 and the dentist 22 at registration.",
        "Register",
      ],
      [
        "Check the changes",
        "The baker and dentist swapped bibs before the start. Both signed for the change.",
        "Start",
      ],
    ],
    answer: 0,
    proof: "The missing bib was 22. After the swap it belonged to the baker.",
    result:
      "The baker returned the medal by post. You paid the excess postage.",
  },
  murder: {
    title: "Murder in the stalls",
    client:
      "An usher’s sister wants the murder looked at again. A witness saw one of three stagehands kill him in the interval.",
    suspects: ["the carpenter", "the electrician", "the painter"],
    leads: [
      [
        "Read the original statement",
        "The killer wore a numbered pass. The witness saw a six at one end and a tear through the middle.",
        "Witness",
      ],
      [
        "Ask the stage manager",
        "The carpenter wore 61, the electrician 36 and the painter 38. Nobody changed passes.",
        "List",
      ],
      [
        "Collect the negatives",
        "A photograph taken after the murder shows 61 intact. Passes 36 and 38 are torn.",
        "Print",
      ],
    ],
    answer: 1,
    proof: "The torn pass with a six was 36.",
    result:
      "The electrician confessed. The sister asked you to stay while she rang her mum.",
  },
  cold: {
    title: "The woman on the last tram",
    client:
      "A conductor’s daughter wants to clear her mother. Someone sold the route book to a developer. Three women rode the last tram. The seller was photographed on it.",
    suspects: ["the conductor", "the surveyor", "the typist"],
    leads: [
      [
        "Study the photograph",
        "The seller is reflected in a window, wearing a badge that reads OX. Nobody knows which way round the print goes.",
        "Photo",
      ],
      [
        "Find the badge list",
        "The conductor wore OX, the surveyor XO and the typist XX.",
        "Badges",
      ],
      [
        "Open the sealed negatives",
        "The print was never flipped. The destination reads normally. Only the seller’s badge is in reflection.",
        "Archive",
      ],
    ],
    answer: 1,
    proof: "The glass reversed XO. The conductor’s OX would have read XO.",
    result:
      "The surveyor’s sale went on the public record. The daughter took the correction to the depot. They put it beside her mother’s photograph.",
  },
} satisfies Record<string, Brief>;
export type CaseId = keyof typeof cases;
export const ids = Object.keys(cases) as CaseId[];
