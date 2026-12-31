// Short assignments. The two figures are the fee and the change in readership.
type Answer = [label: string, result: string, fee: number, reach: number];
type Brief = [title: string, text: string, a: Answer, b: Answer];
export const briefs: Brief[] = [
  [
    "The late edition",
    "Rival reporter Nix Peel has your lead, word for word. Trouble is, you haven’t written it yet. Nix offers a joint byline.",
    [
      "Share the credit",
      "Nix put you first. The photograph was of Nix.",
      400,
      3,
    ],
    [
      "Find a different angle",
      "You interviewed the people who had to clean up. A union bought a hundred copies.",
      250,
      5,
    ],
  ],
  [
    "Fourteen centimetres",
    "A notice for a dead tram driver runs long. His sister has crossed out ‘beloved’ three times to make room for the names of his dogs.",
    ["Keep the dogs", "She rang to give you the spelling of Keith.", 0, 3],
    [
      "Sell the space",
      "A carpet sale ran underneath. The sister sent back the clipping cut to size.",
      500,
      -2,
    ],
  ],
  [
    "The chair",
    "An editor called Dot Fane offers you a chair from a defunct paper. There’s a brown envelope taped underneath.",
    [
      "Open it",
      "Six negatives of a councillor feeding a parking meter. The seventh showed whose car it was.",
      350,
      2,
    ],
    [
      "Give it back",
      "Dot opened it on the bus. You could hear the laugh through the window.",
      0,
      1,
    ],
  ],
  [
    "No pictures",
    "The winner of the district marrow contest will talk only if you promise to crop out the shed.",
    [
      "Agree",
      "The marrow weighed as much as a first cousin. You had to take their word for it.",
      120,
      2,
    ],
    [
      "Ask about the shed",
      "Inside were ninety smaller marrows wired to a single stalk. You got the front page.",
      700,
      5,
    ],
  ],
  [
    "A right of reply",
    "An undertaker wants equal space after you described a funeral as sparsely attended. They’ve sent a count that includes the deceased.",
    [
      "Run the letter",
      "The reply ran under ‘One more than we thought’.",
      100,
      4,
    ],
    [
      "Leave it alone",
      "The undertaker moved their notices to a rival outlet.",
      0,
      -3,
    ],
  ],
  [
    "For immediate release",
    "The mayor has issued a statement denying an allegation nobody has made yet. There’s a second email asking you to delete the first.",
    [
      "Ring the opposition",
      "The opposition asked you how to spell the allegation.",
      550,
      4,
    ],
    [
      "Wait for the meeting",
      "By nine the mayor had withdrawn both emails and the objection to a new drain.",
      80,
      1,
    ],
  ],
  [
    "The boiler room",
    "Nix wants you to swap a dry seat at a public inquiry for a place downstairs with the overflow.",
    [
      "Go downstairs",
      "The speakers were dead. Three witnesses compared notes out loud.",
      480,
      4,
    ],
    [
      "Keep your seat",
      "The commissioner nodded off. Your drawing made the evening bulletin.",
      300,
      2,
    ],
  ],
  [
    "Fifty identical letters",
    "Every letter against the bypass misspells ‘heritage’ the same way. The youngest signatory appears to be a cat.",
    [
      "Visit the addresses",
      "One person with fifty stamps admitted to the lot. The cat was real.",
      400,
      5,
    ],
    [
      "Count the objections",
      "The headline said fifty. The cat received an invitation to speak.",
      800,
      -3,
    ],
  ],
  [
    "The crossing",
    "A woman has stood on the median strip with a flag every morning for nine years. Now the lights are going in.",
    [
      "Ask what she’ll do now",
      "She was going to sleep until eight. You rang at ten past to check.",
      150,
      4,
    ],
    [
      "Cover the opening",
      "Six officials tried to cut the ribbon at once. You sold the photo twice.",
      600,
      2,
    ],
  ],
  [
    "Cash on delivery",
    "A developer offers a tour of the penthouse and a fee if you describe the view as permanent.",
    [
      "Take the fee",
      "The next tower went up between the balcony and the sea. Someone kept your copy.",
      2200,
      -6,
    ],
    [
      "Look out the back",
      "Behind the display kitchen you found a timetable for the next demolition.",
      260,
      3,
    ],
  ],
  [
    "The empty microphone",
    "A public meeting ends early. The microphone is still on. Two officials are discussing which of them is going to tell a third about the smell.",
    [
      "Stay for the answer",
      "It was a gas leak. You helped empty the building.",
      0,
      4,
    ],
    [
      "File a funny paragraph",
      "A reader sent you a small scented tree for your desk.",
      420,
      1,
    ],
  ],
  [
    "The twins",
    "Two people have arrived to collect the prize for the oldest resident. Their birth certificates give the same minute.",
    [
      "Call it a draw",
      "They split the hamper on the steps. Neither wanted the prunes.",
      110,
      2,
    ],
    [
      "Find the midwife’s notes",
      "A pencil mark settled it. The younger twin demanded a recount.",
      380,
      3,
    ],
  ],
  [
    "What the dog saw",
    "A lawyer wants a retraction. You described their client as fleeing. They say it was a brisk walk with a terrier.",
    [
      "Watch the footage",
      "The terrier was airborne for most of the block.",
      350,
      4,
    ],
    [
      "Print ‘left’",
      "The lawyer ordered a framed copy for the waiting room.",
      200,
      -1,
    ],
  ],
  [
    "The call sheet",
    "A producer needs an expert on sinkholes by six. You’ve recently stood beside one.",
    [
      "Go on air",
      "You drew a circle in the air with both hands. They ran it every hour.",
      1100,
      -2,
    ],
    [
      "Send a geologist",
      "The geologist pointed at the studio floor and asked for a map.",
      0,
      5,
    ],
  ],
  [
    "After the fire",
    "A shopkeeper offers you a picture of the one thing that survived. It’s a sign saying EVERYTHING MUST GO.",
    [
      "Buy lunch and listen",
      "You wrote about forty years of opening at five. Customers sent in photos of the old counter.",
      0,
      5,
    ],
    [
      "Sell the picture",
      "It ran in six countries. The shopkeeper stopped answering.",
      1300,
      -3,
    ],
  ],
  [
    "The man in the caption",
    "The stranger in the back of a photograph wants his name added. He’s been missing for six years, officially.",
    [
      "Ask who’s looking",
      "He gave you a number. The person who answered sat down before you finished.",
      0,
      5,
    ],
    [
      "Add his name",
      "Three debt collectors bought the rights to the photograph.",
      650,
      -2,
    ],
  ],
  [
    "A seat on the bus",
    "A candidate promises you the first interview after the election if you leave a broken promise out of today’s piece.",
    [
      "Save the seat",
      "They lost by eleven votes. You interviewed them on the bus back.",
      500,
      -3,
    ],
    [
      "Dig out the old pledge",
      "Somebody had kept the tea towel with the exact wording.",
      210,
      4,
    ],
  ],
  [
    "The leftovers",
    "A hotel has sent a hamper the size of a filing cabinet. The kitchen staff are on strike.",
    [
      "Send it to the picket",
      "The night porter identified the cheese as the one from last Christmas.",
      0,
      4,
    ],
    [
      "Write up the hamper",
      "The hotel paid for a colour spread. The porter gave your number to the union.",
      900,
      -4,
    ],
  ],
  [
    "Under embargo",
    "Nix has gone early with the name of the new chief. The appointment letter says noon. It’s eleven fifty.",
    [
      "Match Nix",
      "At eleven fifty-eight the board went with the other candidate.",
      500,
      -5,
    ],
    [
      "Use the ten minutes",
      "You got the only interview with the person who had the job for eight minutes.",
      350,
      5,
    ],
  ],
  [
    "The loose page",
    "The last page of a court transcript is a shopping list. Eggs, soap, twelve metres of chain.",
    ["Ask the clerk", "They keep losing the pen at the public counter.", 70, 2],
    [
      "Run it as a puzzle",
      "You received thirty solutions and a very cross note from the clerk.",
      450,
      -1,
    ],
  ],
  [
    "Unclaimed",
    "The railway is auctioning a crate of dentures. A retirement village wants time to look through them.",
    [
      "Hold the sale",
      "Three people went home smiling. You promised never to use that line.",
      0,
      4,
    ],
    [
      "Cover the bids",
      "A drama teacher took the lot. You got a fee for the catalogue.",
      350,
      1,
    ],
  ],
  [
    "The second language",
    "A council translator keeps speaking long after the chair has stopped. Several people in the gallery are crying with laughter.",
    [
      "Get a translation",
      "It was a running commentary on the chair’s attempts to open a mint.",
      300,
      4,
    ],
    [
      "Ask the chair",
      "They hired you to write a short speech about inclusion.",
      750,
      -2,
    ],
  ],
  [
    "On the record",
    "A whistleblower sends you a recording of an hour of silence. At the very end somebody says ‘good meeting’.",
    [
      "Check the minutes",
      "The board had voted by a show of hands to abolish recorded votes.",
      360,
      4,
    ],
    [
      "Sell the silence",
      "An audio gallery paid for the right to play it in the lift.",
      700,
      1,
    ],
  ],
  [
    "A little white space",
    "Dot’s old rule for a short column was to put the last sentence on a line of its own. You’re a whole paragraph short.",
    [
      "Call one more person",
      "The cleaner told you who’d been using the office at night. You started again.",
      420,
      4,
    ],
    [
      "Leave a gap",
      "A reader filled it with a drawing of a sleeping reporter and posted it back.",
      0,
      1,
    ],
  ],
];
