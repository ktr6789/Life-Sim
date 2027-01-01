import type { Scene } from "./scenes";

// Running a hospital. Each choice costs you with the board or with the staff.
const chief: Record<string, Scene> = {
  quillgo: [
    "chief",
    "Quill’s last day",
    "Quill is retiring. She gives you the ring with every key in the building. One has a label that says ‘not this one’.",
    [
      "Ask what it opens",
      "‘You’ll want to sit down,’ she said, and took you to a cupboard behind the boiler.",
      { trust: 6, next: ["cupboard", 1] },
    ],
    [
      "Throw her a party",
      "She left at nine, when the night shift started, so she could check on it.",
      { trust: 12, mood: 5 },
    ],
  ],
  cupboard: [
    "due",
    "Behind the boiler",
    "Forty years of complaints, in date order, in Quill’s handwriting. One surgeon’s name is on thirty of them. He still operates on Tuesdays.",
    [
      "Suspend the surgeon",
      "He’d been due to present you with an award that evening. The chair stayed empty, and so did the plinth.",
      { board: -16, trust: 16, next: ["surgeon", 4] },
    ],
    [
      "Put the box back",
      "You initialled the lid, out of habit.",
      { board: 8, trust: -12, mood: -4, next: ["box", 6] },
    ],
  ],
  surgeon: [
    "due",
    "Grand opening",
    "The surgeon you suspended has opened a private clinic across the road. He’s sent you a discount card.",
    [
      "Send the box to the register",
      "They sent a van for it. The clinic’s a carpet shop now.",
      { trust: 12, mood: 7 },
    ],
    [
      "Keep the card",
      "You keep it in your wallet, behind your donor card.",
      { mood: -5 },
    ],
  ],
  box: [
    "due",
    "Your initials",
    "A reporter has a photograph of Quill’s box. Your initials are on the lid, with the date.",
    [
      "Read all thirty aloud",
      "It took two hours on the front steps. Nobody left until you’d finished.",
      { trust: 16, board: -20, mood: -6 },
    ],
    [
      "Say it was locked",
      "Quill posted the reporter her spare key.",
      { risk: 24, mood: -8 },
    ],
  ],
  bay: [
    "chief",
    "Bay fourteen",
    "A baby’s been born in the car park. Maternity shuts at ten to save money. This was at four minutes past.",
    [
      "Open maternity all night",
      "The board asked what it would cost. The midwives had already changed the sign.",
      { board: -14, trust: 18, next: ["porterjob", 18] },
    ],
    [
      "Cancel the parking fine",
      "It was the least you could do. The newspaper used those words too.",
      { board: 6, trust: -12, next: ["porterjob", 18] },
    ],
  ],
  porterjob: [
    "due",
    "Place of birth",
    "An eighteen-year-old is after a porter’s job at the hospital. Under place of birth they’ve written ‘bay 14’. They’ve asked if you’d show them.",
    [
      "Walk them down",
      "There was a van in it. You both stood there for a bit anyway.",
      { mood: 11 },
    ],
    [
      "Send a reference",
      "You said you’d known them since they were four minutes late.",
      { mood: 8 },
    ],
  ],
  golive: [
    "chief",
    "Go-live",
    "The new records system cost eleven million dollars. This morning it decided everyone called Smith was the same person.",
    [
      "Go back to paper",
      "Every pen in the building had gone by noon. Nobody had the wrong leg done.",
      { board: -15, trust: 14, fatigue: 8 },
    ],
    [
      "Work round it",
      "A poster went up asking all Smiths to make themselves known.",
      { board: 12, trust: -8, next: ["smith", 3] },
    ],
  ],
  smith: [
    "due",
    "Mr Smith’s good hip",
    "Mr Smith went in for his eyes and came out with a new hip. The system has him down as very satisfied.",
    [
      "Apologise in person",
      "He said the hip was marvellous. He just couldn’t see where he was going on it.",
      { mood: -3, trust: 8 },
    ],
    [
      "Settle quietly",
      "The money went to another Mr Smith. He’s very satisfied too.",
      { cash: -2500, risk: 8 },
    ],
  ],
  three: [
    "chief",
    "Three in the morning",
    "You can’t sleep, so you walk the wards. A porter hands you one end of a bed. They’ve no idea who you are.",
    [
      "Take the other end",
      "You pushed beds until six. The porter said you’d do, with practice.",
      { fatigue: 9, trust: 16, next: ["seat", 6] },
    ],
    [
      "Say you’re the director",
      "‘Course you are,’ said the porter. ‘Mind the corner.’",
      { mood: 5 },
    ],
  ],
  seat: [
    "due",
    "I’ve met the director",
    "The porter from that night wants a seat on the hospital board. The leaflet says ‘I’ve met the director. Pushes straight.’",
    [
      "Sign the nomination",
      "They won by eleven hundred votes. The first motion was about wheels.",
      { trust: 14, mood: 7 },
    ],
    [
      "Stay out of it",
      "They won anyway. You were thanked for your help with a bed.",
      { mood: 2 },
    ],
  ],
  saturday: [
    "chief",
    "Saturdays",
    "A nurse has made a graph. Twice as many people die on ward nine on a Saturday. The board has made a confidentiality agreement.",
    [
      "Publish the graph",
      "You put it up in the foyer. People stood in front of it working out what day they’d come in.",
      { board: -22, trust: 20, next: ["flat", 4] },
    ],
    [
      "Have the nurse sign",
      "The nurse signed it, and wrote the day of the week beside the date.",
      { board: 14, risk: 20, mood: -7, next: ["breakfast", 4] },
    ],
  ],
  flat: [
    "due",
    "A very dull graph",
    "Ward nine has had a second doctor on Saturdays for four years. The nurse has sent you the new graph. It’s a flat line with a biscuit taped to it.",
    [
      "Frame the graph",
      "It’s the only thing on your wall nobody asks about.",
      { mood: 12 },
    ],
    [
      "Eat the biscuit",
      "It had been in the post for a week. Worth it.",
      { mood: 9 },
    ],
  ],
  breakfast: [
    "due",
    "Breakfast television",
    "The nurse you silenced is on breakfast television with the graph. There are four more years on it now.",
    [
      "Say the nurse is right",
      "You rang the programme. They put you on between a chef and the weather.",
      { board: -18, trust: 12, mood: -6 },
    ],
    [
      "Let the lawyers ring",
      "The lawyers rang. They were put on air.",
      { risk: 26, trust: -16, mood: -8 },
    ],
  ],
  chairs: [
    "chief",
    "Efficiency",
    "Consultants have spent a month on your waiting times. They recommend taking out the chairs.",
    [
      "Take out the chairs",
      "Waiting times halved. So did the number of people who could stand to wait.",
      { board: 16, trust: -16 },
    ],
    [
      "Ask them to wait outside",
      "You left them in the waiting room for six hours. The final report was one page and recommended cushions.",
      { board: -8, trust: 15, mood: 6 },
    ],
  ],
  twelve: [
    "chief",
    "Bed twelve",
    "Mr Abara has been well enough to leave for two hundred days. He’s got nowhere to go. He’s started answering the ward phone.",
    [
      "Find him a flat",
      "You spent a week on hold. He told you which option to press.",
      { fatigue: 7, trust: 12, next: ["sunday", 2] },
    ],
    [
      "Put him on the payroll",
      "He’s the only person in the building who’s never off sick.",
      { board: -6, trust: 9, mood: 5 },
    ],
  ],
  sunday: [
    "due",
    "How’s the ward?",
    "Mr Abara rings every Sunday from his flat to ask how the ward’s getting on. The ward would like you to have a turn.",
    [
      "Talk for an hour",
      "He told you about his neighbours. Two of them ought to see somebody.",
      { mood: 10 },
    ],
    [
      "Invite him to lunch",
      "He brought a tray. He said he’d missed the trays.",
      { mood: 9 },
    ],
  ],
  pound: [
    "chief",
    "For one dollar",
    "A company wants to buy the hospital for one dollar. They’d take on its debts. There’s forty thousand in it for you, and you wouldn’t be staying.",
    [
      "Sell",
      "You signed with their pen. You had to give it back.",
      { cash: 40000, trust: -30, mood: -5, leave: true, next: ["forsale", 7] },
    ],
    [
      "Tell the town",
      "Four hundred people queued at the front desk. They’d each brought a dollar.",
      { board: -12, trust: 22, next: ["jar", 9] },
    ],
  ],
  forsale: [
    "due",
    "One careful owner",
    "The company that bought the hospital has gone bust. It’s for sale again at one dollar. Somebody’s sent you the advertisement.",
    [
      "Send the dollar",
      "The town matched it. The receipt says you own one brick, and which.",
      { cash: -1, mood: 12 },
    ],
    [
      "Leave it to somebody else",
      "You drove past on the way home. Somebody was watering the front beds.",
      { mood: -6 },
    ],
  ],
  jar: [
    "due",
    "Four hundred dollars",
    "The jar with the town’s four hundred dollars has stood in the hospital foyer ever since. It’s gone. There’s a note. ‘Sorry. It was for my mum’s taxi.’",
    [
      "Leave out another jar",
      "It fills up and empties. Nobody counts it.",
      { cash: -50, mood: 11 },
    ],
    [
      "Keep the note",
      "You had it put in the display case. It gets more visitors than the jar did.",
      { mood: 7 },
    ],
  ],
  figures: [
    "due",
    "Nobody waits here",
    "According to your figures, nobody has waited more than four hours at your hospital. A man who waited nineteen has kept his parking tickets.",
    [
      "Publish the real ones",
      "It was the first time they’d printed your photograph that large.",
      { board: -18, trust: 10, mood: -4 },
    ],
    [
      "Question his tickets",
      "He’d kept the sandwich wrappers as well. They had times on.",
      { risk: 22, trust: -10 },
    ],
  ],
};
// Working without a licence. The danger’s in the complaints, and so is the money.
const back: Record<string, Scene> = {
  laundry: [
    "back",
    "The rent",
    "Mrs Vane owns the laundry. Her grandson has put his hand through a window. She’d take stitches instead of this month’s rent.",
    [
      "Sew it up",
      "Eleven stitches, under the good light by the dryers. He asked you to make it look like a shark.",
      { trust: 9, cash: 900, next: ["hand", 12] },
    ],
    [
      "Send them to hospital",
      "They waited nine hours. She put the rent up.",
      { cash: -900, mood: -2 },
    ],
  ],
  hand: [
    "due",
    "Eleven stitches",
    "A young man in a concert hall foyer holds up his left hand. There’s a shark on it, if you squint. He’s playing tonight.",
    [
      "Sit in the front row",
      "You watched that hand for two hours. You couldn’t have told anybody what he played.",
      { mood: 13 },
    ],
    [
      "Check the scar",
      "It had healed beautifully. ‘I know,’ he said. ‘I’ve got a concert, though.’",
      { mood: 9 },
    ],
  ],
  fell: [
    "back",
    "He fell",
    "Two men carry in a third. They say he fell. There’s a hole in his coat, and another in him. They’ve put six thousand dollars on the table.",
    [
      "Take it out of him",
      "He held your hand throughout. Nobody gave you a name, and they thanked you by yours.",
      { cash: 6000, risk: 14, mood: -4, next: ["thursday", 2] },
    ],
    [
      "Ring an ambulance",
      "You pressed on the hole until you heard the siren. Then you left by the coal hatch.",
      { trust: 8, risk: 10, next: ["insurance", 5] },
    ],
  ],
  thursday: [
    "due",
    "Thursday",
    "One of the men from that night is at your door. You don’t owe him anything, he says. He’d like you to remember that in court on Thursday.",
    [
      "Say he was with you",
      "You told the court he’d had a cough. He coughed.",
      { cash: 4000, risk: 20, mood: -8 },
    ],
    [
      "Tell the truth",
      "You lost every window you had. The jury was out for ten minutes.",
      { cash: -1600, mood: 4, trust: 6 },
    ],
  ],
  insurance: [
    "due",
    "The man with the hole",
    "The man you rang the ambulance for sells life insurance now. He’d like to offer you some. He says he’s seen both sides of it.",
    [
      "Buy the cheap one",
      "He waived the medical. He said he trusted you.",
      { cash: -120, mood: 7 },
    ],
    ["Show him out", "He left a pen. It still works.", { mood: 4 }],
  ],
  idris: [
    "back",
    "No fees",
    "Idris has a place at medical school and no money for it. They’ve heard you were good. They’d like to learn what they can here, in the evenings.",
    [
      "Teach them",
      "You made them wash their hands for a week before you let them touch a bandage.",
      { fatigue: 8, trust: 10, next: ["panel", 9] },
    ],
    [
      "Give them your books",
      "You told them never to come back. They rang from the library to ask what one of your notes said.",
      { mood: 5, next: ["panel", 9] },
    ],
  ],
  panel: [
    "due",
    "Declared interests",
    "Dr Idris has been made a member of the register’s panel. Under ‘interests’ they’ve had to put you. They took two lines.",
    [
      "Say you’re proud",
      "They said they still wash their hands for too long. You said there’s no such thing.",
      { mood: 11, board: 10 },
    ],
    [
      "Ask for a favour",
      "Dr Idris washed their hands while they thought about it. Then they said no.",
      { mood: -6, board: -8 },
    ],
  ],
  fridge: [
    "back",
    "The fridge",
    "Six of your regulars can’t afford their insulin. A driver’s got a boxful that ‘came off the list’. It’s cold, and it’s in date.",
    [
      "Buy the box",
      "You keep it behind the milk. Somebody’s drawn a skull on the milk.",
      { cash: -1800, trust: 18, risk: 12 },
    ],
    [
      "Ring the charity clinic",
      "They took all six. They asked who was calling, and you told them.",
      { trust: 6, next: ["desk", 2] },
    ],
  ],
  desk: [
    "due",
    "The front desk",
    "The charity clinic wants you for one evening a week. You’d be on the front desk. You wouldn’t be allowed past it.",
    [
      "Take the desk",
      "You spent every Tuesday telling people the doctor would see them soon. You were good at it.",
      { board: 15, mood: 6 },
    ],
    [
      "Say no",
      "You told them you were busy. They said everybody is on Tuesdays.",
      { mood: -5 },
    ],
  ],
  march: [
    "back",
    "Not until March",
    "You know the woman at the door. She’s the inspector who’s been looking for you. She’s brought her mother, who can’t get an appointment until March.",
    [
      "See her mother",
      "The inspector sat on your only chair and looked at the ceiling. ‘I was never here,’ she said. ‘Nor were you.’",
      { trust: 12, risk: -25, next: ["bottle", 4] },
    ],
    [
      "Say it’s a laundry",
      "She handed you a coat. You had to clean it.",
      { risk: 12, mood: 3 },
    ],
  ],
  bottle: [
    "due",
    "Two a day",
    "The inspector’s mother has died, at ninety-one, of something else entirely. The inspector’s kept a pill bottle with your handwriting on it.",
    [
      "Go to the funeral",
      "She introduced you as a friend of the family who works in laundry.",
      { mood: 8 },
    ],
    [
      "Ask for it back",
      "She said it was evidence, and put it in her pocket.",
      { mood: -3 },
    ],
  ],
  string: [
    "back",
    "Not that kind",
    "A man wants a tooth out. You tell him you aren’t a dentist. He says he’d heard you weren’t a doctor either.",
    [
      "Use the dryer door",
      "He counted to three. You went on two.",
      { cash: 300, risk: 8 },
    ],
    [
      "Find him a dentist",
      "There’s one two streets away who takes instalments. She’s got your number now as well.",
      { trust: 6 },
    ],
  ],
  nonotes: [
    "back",
    "No notes",
    "A woman you sent home has been taken to hospital. They don’t know what you gave her. You don’t keep notes.",
    [
      "Ring and tell them",
      "You told them everything, and then you spelled your name.",
      { risk: 25, trust: 12, fatigue: 6, next: ["spelling", 3] },
    ],
    [
      "Burn your bag",
      "It took an hour to catch. You kept finding the buckle in the ashes.",
      { mood: -12, trust: -14, next: ["poster", 5] },
    ],
  ],
  spelling: [
    "due",
    "Spelled wrong",
    "The woman you rang the hospital about got better. She had to name you in a statement. She’s sent you a copy. She’s spelled you wrong all the way through, on purpose.",
    [
      "Thank her",
      "She wrote back to somebody with nearly your name.",
      { mood: 10 },
    ],
    [
      "Correct the spelling",
      "The inspector said it was the first time anybody had ever done that.",
      { mood: 5, board: 14, risk: 6 },
    ],
  ],
  poster: [
    "due",
    "Have you seen",
    "The woman from the night you burned your bag didn’t come home. Her sister’s put up posters with a drawing. It looks like you, before the glasses.",
    [
      "Go to the sister",
      "You told her at the kitchen table. She asked you to say it again, more slowly.",
      { mood: -9, board: 8 },
    ],
    [
      "Take the posters down",
      "You did the whole street. In the morning they were back up, with glasses.",
      { mood: -14, risk: 14 },
    ],
  ],
  cream: [
    "back",
    "Round the corner",
    "Your queue goes round the corner. This morning an ice-cream van’s parked beside it.",
    [
      "Hand out tickets",
      "You saw forty people by dark. The van did better than you did.",
      { cash: 1800, risk: 12, fatigue: 8 },
    ],
    [
      "Use the washing line",
      "Blue shirt for come in, white shirt for stay away. Somebody stole the blue shirt.",
      { fatigue: 4, risk: -10 },
    ],
  ],
  brass: [
    "back",
    "Sixty dollars",
    "A scrap dealer has your old brass plate in the window. It’s sixty dollars, or forty if you don’t want the screws.",
    [
      "Buy it back",
      "It’s on the inside of your wardrobe door. The screws didn’t fit.",
      { cash: -60, mood: 7 },
    ],
    [
      "Leave it there",
      "The next week it had gone. You hope it’s somebody with the same name.",
      { mood: -4 },
    ],
  ],
};
export const more = { ...chief, ...back };
