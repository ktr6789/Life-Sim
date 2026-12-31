export const labels = {
  rock: "the one you could count on",
  star: "the high flyer",
  dealer: "the dealer",
  bluff: "the storyteller",
  thorn: "the troublemaker",
};
export type Trait = keyof typeof labels;
export type Answer = [
  label: string,
  result: string,
  trait: Trait,
  friend?: number,
];
export type Scene = {
  key: string;
  min: number;
  max: number;
  need?: string;
  prompt: string;
  answers: Answer[];
};
// F is the school friend, C and T are the classmate and teacher, P a caregiver.
// A sequel needs a particular answer or a reputation earned twice.
export const scenes: Scene[] = [
  {
    key: "coat",
    min: 6,
    max: 8,
    prompt: "F has wet trousers. The class is lining up for the photograph.",
    answers: [
      ["Stand in front", "In every copy, you have four feet.", "rock"],
      [
        "Point it out",
        "The photographer got thirty real smiles. F went home.",
        "thorn",
        -12,
      ],
    ],
  },
  {
    key: "teeth",
    min: 6,
    max: 8,
    prompt:
      "You find a tooth in the sandpit. Darcy offers a dollar for the fairy rights.",
    answers: [
      [
        "Sell it",
        "Darcy got two dollars. A difficult lesson in margins.",
        "dealer",
      ],
      [
        "Give it to the office",
        "They put it in a little envelope marked UNKNOWN.",
        "star",
      ],
    ],
  },
  {
    key: "chair",
    min: 6,
    max: 8,
    prompt:
      "Darcy says the empty chair is for a friend. It stays empty till Friday.",
    answers: [
      [
        "Sit down anyway",
        "Darcy spent lunch facing the wall. You got the window.",
        "thorn",
      ],
      [
        "Tell the teacher",
        "On Monday everyone drew a number. You got the window.",
        "star",
      ],
    ],
  },
  {
    key: "custard",
    min: 6,
    max: 8,
    prompt: "The dinner lady thinks you’re twins. F has already had custard.",
    answers: [
      ["Confirm it", "You spent the rest of term sharing a birthday.", "bluff"],
      ["Split yours", "F counted the lumps to make it fair.", "rock"],
    ],
  },
  {
    key: "ring",
    min: 6,
    max: 8,
    prompt:
      "P has lost a ring. You know where. It fits a plastic horse beautifully.",
    answers: [
      ["Bring the horse", "P laughed for a bit and then didn’t.", "rock"],
      [
        "Stage a miraculous discovery",
        "There was talk of a reward. There was talk of a lot of things.",
        "bluff",
      ],
    ],
  },
  {
    key: "word",
    min: 6,
    max: 8,
    prompt:
      "Darcy knows a word that gets you sent out. There’s a spelling test next.",
    answers: [
      ["Try it", "It worked. You had to spell it for the deputy.", "thorn"],
      [
        "Ask for a harder list",
        "You got the names of all the dinosaurs. Darcy came back for those.",
        "star",
      ],
    ],
  },
  {
    key: "tin",
    min: 6,
    max: 8,
    prompt:
      "F brings a biscuit tin to school. Inside is a note saying there’s no lunch today.",
    answers: [
      [
        "Share yours quietly",
        "You ate behind the shed. F brought the tin back to catch beetles.",
        "rock",
      ],
      [
        "Ask the office for two lunches",
        "The secretary found six. You started a breakfast table.",
        "dealer",
      ],
    ],
  },
  {
    key: "gate",
    min: 6,
    max: 8,
    prompt: "The bell goes. Everyone else gets collected. It starts to rain.",
    answers: [
      [
        "Wait in the office",
        "P arrived out of breath. You’d learnt to work the copier.",
        "star",
      ],
      [
        "Say you’re allowed to walk",
        "They rang home. You watched the rain from the naughty chair.",
        "bluff",
      ],
    ],
  },
  {
    key: "mouse",
    min: 6,
    max: 8,
    prompt: "The class mouse is missing. Darcy’s pocket is eating a cracker.",
    answers: [
      ["Stand guard", "You learnt how long three minutes can be.", "rock"],
      [
        "Charge admission",
        "Darcy wanted half. The mouse got everything left in the bag.",
        "dealer",
      ],
    ],
  },
  {
    key: "crown",
    min: 6,
    max: 8,
    prompt: "You’re king in the concert. F is a hill.",
    answers: [
      [
        "Make the hill speak",
        "The hill got the only laugh. F kept the crown.",
        "rock",
      ],
      [
        "Double your speech",
        "They lowered the curtain on your second reign.",
        "star",
      ],
    ],
  },
  {
    key: "photo",
    min: 7,
    max: 11,
    need: "coat:1",
    prompt:
      "F finds the class photo with the wet trousers. “That was you. Why?”",
    answers: [
      [
        "Say you wanted the laugh",
        "F tore you out and kept the rest.",
        "rock",
        4,
      ],
      [
        "Blame Darcy",
        "Darcy was absent. There’s a list on the back.",
        "bluff",
        -10,
      ],
    ],
  },
  {
    key: "seat",
    min: 7,
    max: 11,
    need: "chair:0",
    prompt:
      "Now it’s your table. Darcy arrives with a tray and nowhere to sit.",
    answers: [
      [
        "Pull out a chair",
        "Darcy sat. Neither of you mentioned the window.",
        "rock",
      ],
      [
        "Save it for somebody imaginary",
        "Darcy ate standing up. The table laughed on cue.",
        "thorn",
      ],
    ],
  },
  {
    key: "twins",
    min: 7,
    max: 11,
    need: "custard:0",
    prompt:
      "The office wants a joint birthday cake for the twins. F looks at you.",
    answers: [
      ["Confess", "The cook made two little cakes labelled FRAUD.", "star"],
      ["Pick chocolate", "You had to sing to each other in assembly.", "bluff"],
    ],
  },
  {
    key: "fence",
    min: 7,
    max: 11,
    prompt:
      "Darcy calls you Bin Breath every morning. Today it’s written on the fence.",
    answers: [
      [
        "Bring a teacher",
        "She stayed out there at break. Darcy learnt to walk the long way.",
        "star",
      ],
      [
        "Give Darcy a name back",
        "By lunch there were two names on the fence.",
        "thorn",
      ],
      [
        "Walk in with F",
        "F brought a brush and a little pot of green.",
        "rock",
      ],
    ],
  },
  {
    key: "bag",
    min: 7,
    max: 11,
    prompt:
      "F has a schoolbag full of other people’s erasers. “Just till Monday.”",
    answers: [
      [
        "Keep the bag",
        "You spent Sunday rubbing little names off your hands.",
        "rock",
      ],
      [
        "Offer to find lost things for a fee",
        "The first customer was the head.",
        "dealer",
      ],
    ],
  },
  {
    key: "note",
    min: 7,
    max: 11,
    prompt:
      "P is asleep after a long shift. A permission slip needs a signature.",
    answers: [
      [
        "Let the trip go",
        "You spent the day next door making a town out of boxes.",
        "rock",
      ],
      [
        "Sign it yourself",
        "The office wanted to know why P had drawn a sun.",
        "bluff",
      ],
    ],
  },
  {
    key: "coin",
    min: 7,
    max: 11,
    prompt:
      "A dollar rolls out of the collection plate. Darcy puts a foot on it.",
    answers: [
      [
        "Split the proceeds",
        "Two fifty-cent pieces appeared under your desk.",
        "dealer",
      ],
      [
        "Read out the total again",
        "Darcy moved a foot. Everyone clapped the extra dollar.",
        "star",
      ],
    ],
  },
  {
    key: "steps",
    min: 7,
    max: 11,
    prompt:
      "The big kids dare you to jump the last three steps. F shakes their head.",
    answers: [
      [
        "Take the dare",
        "You landed in the principal’s sponge cake. It was for a funeral.",
        "thorn",
      ],
      [
        "Sell tickets to Darcy’s attempt",
        "Darcy took the money and used the ramp.",
        "dealer",
      ],
    ],
  },
  {
    key: "prize",
    min: 7,
    max: 11,
    prompt:
      "You get full marks. There’s a whole page stuck to the one in front.",
    answers: [
      [
        "Show the teacher",
        "She sat with you till you actually got full marks.",
        "star",
      ],
      [
        "Take the certificate",
        "You framed it with the bad page behind it.",
        "bluff",
      ],
    ],
  },
  {
    key: "ghost",
    min: 7,
    max: 11,
    prompt:
      "At camp Darcy is crying in a sleeping bag. The others want a ghost story.",
    answers: [
      [
        "Sit up with Darcy",
        "Darcy told you the names of every light in the harbour.",
        "rock",
      ],
      [
        "Make the bag the ghost",
        "Nobody slept. Darcy changed tents at dawn.",
        "thorn",
      ],
    ],
  },
  {
    key: "rules",
    min: 7,
    max: 11,
    prompt:
      "P puts a chart on the fridge. Every chore earns a star. Ten stars earn a Saturday out.",
    answers: [
      ["Do the lot", "You went out on Saturday. To buy more stars.", "star"],
      [
        "Buy stars from F",
        "P noticed the change of colour six weeks in.",
        "dealer",
      ],
    ],
  },
  {
    key: "key",
    min: 7,
    max: 11,
    prompt:
      "You’re first home most days. P wants to know how the biscuit tin empties itself.",
    answers: [
      ["Invent a possum", "P set up a camera. You gave it a wave.", "bluff"],
      [
        "Invite P to afternoon tea",
        "You saved two biscuits each day until the shifts changed.",
        "rock",
      ],
    ],
  },
  {
    key: "bell",
    min: 7,
    max: 11,
    prompt:
      "Darcy has a whistle exactly like the duty teacher’s. The whole yard is waiting.",
    answers: [
      [
        "End lunch early",
        "Four hundred children went inside. You felt enormous.",
        "thorn",
      ],
      [
        "Trade your pudding for it",
        "You rented it out for birthdays.",
        "dealer",
      ],
    ],
  },
  {
    key: "atlas",
    min: 7,
    max: 11,
    prompt:
      "The library is binning an atlas with countries that don’t exist any more.",
    answers: [
      ["Correct it", "You ran out of labels halfway across Europe.", "star"],
      [
        "Start your own country",
        "F was minister for puddles. You collected tax.",
        "dealer",
      ],
    ],
  },
  {
    key: "ink",
    min: 7,
    max: 11,
    prompt: "F drops ink on your entry for the district drawing prize.",
    answers: [
      [
        "Call it a storm",
        "The judge liked the weather. F got a credit.",
        "rock",
        6,
      ],
      [
        "Demand a new entry",
        "You worked through lunch for a week and placed second.",
        "star",
      ],
    ],
  },
  {
    key: "brush",
    min: 10,
    max: 14,
    need: "fence:2",
    prompt: "The fence needs painting again. This time it’s Darcy’s name.",
    answers: [
      [
        "Fetch the little green pot",
        "Darcy did the high bits. You went home speckled.",
        "rock",
      ],
      [
        "Leave it a week",
        "Darcy knew exactly how many mornings that was.",
        "thorn",
      ],
    ],
  },
  {
    key: "bagback",
    min: 10,
    max: 14,
    need: "bag:0",
    prompt: "F needs the eraser bag hidden again. Now it rattles with coins.",
    answers: [
      [
        "Tell the office",
        "F wouldn’t walk home with you for a month.",
        "star",
        -7,
      ],
      [
        "Say you never saw it",
        "You started jumping whenever anyone made change.",
        "bluff",
      ],
    ],
  },
  {
    key: "rent",
    min: 10,
    max: 14,
    need: "dealer",
    prompt: "Darcy wants a cut of everything you sell. “Security.”",
    answers: [
      [
        "Make Darcy keep the books",
        "Darcy found three debts you’d forgotten.",
        "dealer",
      ],
      [
        "Shut the whole thing down",
        "You got lunch breaks back. Darcy got nothing.",
        "thorn",
      ],
    ],
  },
  {
    key: "perfect",
    min: 10,
    max: 16,
    need: "star",
    prompt:
      "You get 92. P asks what happened to the eight. You can’t stop crying.",
    answers: [
      [
        "Show P the paper",
        "P put the kettle on and crossed out the score.",
        "rock",
      ],
      [
        "Tell them the teacher lost a page",
        "The teacher offered a resit. On Saturday.",
        "bluff",
      ],
    ],
  },
  {
    key: "lost",
    min: 10,
    max: 16,
    need: "bluff",
    prompt:
      "You’re telling a story at lunch. F mouths the ending before you get there.",
    answers: [
      ["Tell the real ending", "“That’s worse,” said F, delighted.", "rock"],
      [
        "Add a helicopter",
        "F got up and took the audience along.",
        "bluff",
        -8,
      ],
    ],
  },
  {
    key: "vote",
    min: 10,
    max: 14,
    prompt: "Darcy is counting votes for class captain. Your pile looks thin.",
    answers: [
      [
        "Promise a longer lunch",
        "You won. The first petition was for your removal.",
        "bluff",
      ],
      [
        "Stand on the desks and speak",
        "You lost by one. The desk survived.",
        "star",
      ],
    ],
  },
  {
    key: "cards",
    min: 10,
    max: 14,
    prompt:
      "The little kids will swap almost anything for a shiny card. F has a stack.",
    answers: [
      [
        "Set up a market",
        "You took a card from every deal. F took the table home.",
        "dealer",
      ],
      [
        "Show them the duplicates",
        "The price collapsed. F stopped speaking to you.",
        "star",
        -8,
      ],
    ],
  },
  {
    key: "drop",
    min: 10,
    max: 14,
    prompt:
      "F saves two seats on the bus. One’s for Darcy. The other is for a bag.",
    answers: [
      [
        "Ask what changed",
        "“You tell everyone everything.” You took the next bus together.",
        "rock",
        6,
      ],
      [
        "Tip out the bag",
        "An orange rolled all the way to the driver. F got off early.",
        "thorn",
        -12,
      ],
    ],
  },
  {
    key: "home",
    min: 10,
    max: 16,
    prompt:
      "P has a bad spell. You’re doing dinner and homework in the same hour.",
    answers: [
      [
        "Ask a neighbour for help",
        "Tuesday became casserole night. You caught up on fractions.",
        "star",
      ],
      [
        "Take over the kitchen",
        "P taught you soup from a chair by the stove.",
        "rock",
      ],
    ],
  },
  {
    key: "slip",
    min: 10,
    max: 14,
    prompt:
      "Darcy hands you a folded note. It says “Do you like me?” The boxes are YES and VERY.",
    answers: [
      [
        "Tick both",
        "Darcy kept it. Unfortunately so did the photocopier.",
        "bluff",
      ],
      [
        "Ask Darcy to walk home",
        "You went round the block twice to finish a joke.",
        "rock",
      ],
    ],
  },
  {
    key: "secret",
    min: 10,
    max: 14,
    prompt:
      "F sleeps in a motel now. “Please don’t tell the class.” They’re asking about the pool.",
    answers: [
      [
        "Keep it quiet",
        "You said you’d never seen the pool. F squeezed your wrist.",
        "rock",
        10,
      ],
      [
        "Tell them about the motel",
        "Everyone wanted an invitation. F hid in the toilets.",
        "thorn",
        -18,
      ],
    ],
  },
  {
    key: "shoe",
    min: 10,
    max: 14,
    prompt:
      "A shoe floats down the creek. Darcy is hopping beside you. The trip leader wants names.",
    answers: [
      ["Own up to the dare", "You walked back carrying Darcy’s pack.", "star"],
      [
        "Say it fell off",
        "Darcy looked at you for a long time. “Both knots?”",
        "bluff",
      ],
    ],
  },
  {
    key: "code",
    min: 10,
    max: 16,
    need: "thorn",
    prompt:
      "The teacher leaves you in charge of a list of names for detention.",
    answers: [
      [
        "Write Darcy ten times",
        "Darcy got one detention. You got ten.",
        "thorn",
      ],
      [
        "Hand in a blank page",
        "Someone drew a halo over your name on the lockers.",
        "rock",
      ],
    ],
  },
  {
    key: "crush",
    min: 13,
    max: 16,
    need: "slip:0",
    prompt: "A copy of the YES and VERY note turns up in the yearbook proofs.",
    answers: [
      [
        "Ask Darcy to cut it",
        "Darcy used the space for a picture of a bin.",
        "rock",
      ],
      [
        "Sell signed copies",
        "Darcy bought the lot and fed them into a shredder.",
        "dealer",
      ],
    ],
  },
  {
    key: "soup",
    min: 13,
    max: 16,
    need: "home:1",
    prompt: "P is back on their feet. Nobody has told the kitchen.",
    answers: [
      [
        "Hand back the ladle",
        "Dinner was late. You got your first afternoon off in months.",
        "star",
      ],
      ["Keep Fridays", "P came to the table dressed for a restaurant.", "rock"],
    ],
  },
  {
    key: "cover",
    min: 13,
    max: 16,
    need: "secret:0",
    prompt:
      "F wants to tell the class about the motel after all. “Come up with me?”",
    answers: [
      ["Hold the notes", "F didn’t look down once.", "rock"],
      [
        "Write the speech instead",
        "F crossed out every joke except one.",
        "star",
      ],
    ],
  },
  {
    key: "desk",
    min: 13,
    max: 16,
    prompt:
      "T catches you asleep on a desk and offers a key to the quiet room.",
    answers: [
      [
        "Use it to study",
        "For once you finished before the cleaners came.",
        "star",
      ],
      [
        "Rent it out at lunch",
        "T changed the lock. You owed three refunds.",
        "dealer",
      ],
    ],
  },
  {
    key: "project",
    min: 13,
    max: 16,
    prompt: "C has done the entire assignment, right down to your name.",
    answers: [
      [
        "Insist on doing half",
        "C watched you delete a very good paragraph.",
        "star",
      ],
      ["Accept the gift", "C invoiced you for six hours of homework.", "bluff"],
    ],
  },
  {
    key: "dare",
    min: 13,
    max: 16,
    prompt:
      "Darcy dares you to read the staff notices over the speakers. One starts “Confidential”.",
    answers: [
      ["Stop at the lunch menu", "The cook got a standing ovation.", "rock"],
      [
        "Read the lot",
        "The deputy learnt about the merger with everyone else. You spent a week studying at home.",
        "thorn",
      ],
    ],
  },
  {
    key: "formal",
    min: 13,
    max: 16,
    prompt:
      "F asks you to practise a slow dance. “I’ve got a date. You know them.”",
    answers: [
      ["Teach the turn", "It was Darcy. The turn was lovely.", "rock", 5],
      [
        "Invent a knee complaint",
        "You forgot which knee halfway down the stairs.",
        "bluff",
      ],
    ],
  },
  {
    key: "petition",
    min: 13,
    max: 16,
    prompt:
      "The school wants to close the workshop. T slips you the board’s address.",
    answers: [
      [
        "Speak at the meeting",
        "They kept half the room. You learnt the word quorum.",
        "star",
      ],
      [
        "Organise a walkout",
        "Even the deputy came. Someone had taken his chair.",
        "thorn",
      ],
    ],
  },
  {
    key: "paper",
    min: 13,
    max: 16,
    prompt: "Darcy offers next week’s exam. It’s warm from the printer.",
    answers: [
      [
        "Sell the answers",
        "It was last year’s paper. Your customers formed a queue.",
        "dealer",
      ],
      [
        "Take it to T",
        "The new exam was twice as hard. Darcy told everyone why.",
        "star",
      ],
    ],
  },
  {
    key: "room",
    min: 13,
    max: 16,
    prompt:
      "The shouting at home is getting worse. F offers a spare room for the night.",
    answers: [
      [
        "Stay with F’s family",
        "Two adults sorted out the phone calls. You slept till eleven.",
        "rock",
      ],
      [
        "Talk to T in private",
        "T found someone to sit with you while you made a plan.",
        "star",
      ],
    ],
  },
  {
    key: "camp",
    min: 13,
    max: 16,
    prompt: "C wants to race you for the last place on a leadership camp.",
    answers: [
      [
        "Train before school",
        "C won. You got the reserve place and very good calves.",
        "star",
      ],
      [
        "Tell C the bus leaves at ten",
        "At nine you watched C run after it.",
        "thorn",
      ],
    ],
  },
  {
    key: "gatepass",
    min: 13,
    max: 16,
    prompt:
      "P wants you in by eight. The last bus leaves at seven or midnight.",
    answers: [
      [
        "Bring the timetable home",
        "P bought a highlighter. You got another hour.",
        "rock",
      ],
      [
        "Stay out till midnight",
        "P was at the stop in slippers. So was half the street.",
        "thorn",
      ],
    ],
  },
  {
    key: "trial",
    min: 13,
    max: 16,
    prompt:
      "T offers a reference. “Tell me one thing you’ve done that I haven’t seen.”",
    answers: [
      [
        "Show a business plan",
        "T queried your margins and wrote two pages.",
        "dealer",
      ],
      [
        "Make up a charity",
        "T wanted to donate. You spent the term starting one.",
        "bluff",
      ],
    ],
  },
  {
    key: "spare",
    min: 13,
    max: 16,
    need: "bolt:0",
    prompt:
      "F’s family still has a bed made up for you. P stands in the doorway with a clean pillowcase.",
    answers: [
      [
        "Ask for one night a week",
        "P packed your toothbrush. F cleared a drawer.",
        "rock",
        8,
      ],
      [
        "Bring the pillow home",
        "You sat down together and wrote three new house rules. Two were yours.",
        "star",
      ],
    ],
  },
  {
    key: "refund",
    min: 13,
    max: 16,
    need: "hustle:0",
    prompt:
      "A first year brings back a tooth with a piece of your toffee still on it. “I’d like my money back.”",
    answers: [
      [
        "Pay up and close for a term",
        "The tooth cost more than a week’s takings.",
        "rock",
      ],
      [
        "Offer a lifetime supply",
        "The family accepted. You learnt to make soft fudge.",
        "dealer",
      ],
    ],
  },
  {
    key: "duet",
    min: 13,
    max: 16,
    need: "crush:1",
    prompt:
      "Darcy wants to be friends after the business on the bus. “Just friends. Are we clear?”",
    answers: [
      [
        "Take the seat beside Darcy",
        "You talked about chips all the way home. It got easier.",
        "rock",
      ],
      [
        "Ask for a bit longer",
        "Darcy nodded and moved the bag. The seat stayed empty.",
        "star",
      ],
    ],
  },
  {
    key: "deputy",
    min: 13,
    max: 16,
    need: "rebel:1",
    prompt:
      "The deputy wants you to put on a proper dance. “This time I’d like to be invited.”",
    answers: [
      [
        "Put the deputy on the door",
        "You got the gym for free and a handwritten reference.",
        "star",
      ],
      [
        "Make it a protest dance",
        "You raised enough for a new sound system. The deputy bought the first ticket.",
        "thorn",
      ],
    ],
  },
];
