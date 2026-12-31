import type { Berth } from "./state";
export const effects = {
  joy: "",
  cash: " · earn $900",
  home: " · write home",
  crew: " · crew support",
  safe: " · protect the hull",
  cold: " · lose support",
  strike: " · lose $1,200, gain support",
  wear: " · earn $3,000, risk the ship",
  spend: " · pay $600",
  fraud: " · $8,000, risk prison",
  rise: " · move up",
  down: " · step down",
};
type Answer = [string, string, keyof typeof effects];
type Scene = {
  group: Berth | "crew" | "later" | "port";
  text: string;
  answers: [Answer, Answer];
};
export const scenes: Record<string, Scene> = {
  rays: {
    group: "fish",
    text: "A ray comes up wearing a wedding ring on its tail. Inside it says “Still, June”.",
    answers: [
      [
        "Put a notice in the paper",
        "June sent a photo of the hand it slipped off in 1971.",
        "joy",
      ],
      [
        "Sell the ring",
        "You bought a dryer for the oilskins with the proceeds.",
        "cash",
      ],
    ],
  },
  vote: {
    group: "fish",
    text: "The buyers offer half the usual price. Wenna puts a fish on each of two scales. One says Strike.",
    answers: [
      [
        "Stay tied up",
        "On day six the chip shops sent a delegation.",
        "strike",
      ],
      [
        "Take the offer",
        "You unloaded in silence. Even the gulls had gone round the corner.",
        "cold",
      ],
    ],
  },
  tin: {
    group: "fish",
    text: "The first tin of the season has your face on it. You’re being sick over the rail behind a smiling hake.",
    answers: [
      [
        "Ask for royalties",
        "They paid you in cash and took the hake off.",
        "cash",
      ],
      [
        "Send a case home",
        "Keziah served you to the bowls club on toast.",
        "home",
      ],
    ],
  },
  shoal: {
    group: "fish",
    text: "The sounder says the sea is solid fish. Wenna reckons the net will split.",
    answers: [
      [
        "Haul now",
        "You got the net in with room for a single extra pilchard.",
        "safe",
      ],
      [
        "Wait five minutes",
        "You sold enough to pay for half a net. You needed a whole one.",
        "wear",
      ],
    ],
  },
  rain: {
    group: "fish",
    text: "Skeggs’s father used to put a saucer out for rain. Skeggs does it now. The water is pink.",
    answers: [
      [
        "Get the catch tested",
        "Dye from a factory upstream. The whole pier got fresh water laid on.",
        "spend",
      ],
      [
        "Let Skeggs call it",
        "Skeggs tipped the catch back before you finished asking.",
        "crew",
      ],
    ],
  },
  lobster: {
    group: "fish",
    text: "A lobster with three claws has a standing offer from the aquarium. Wenna says it’s the third time you’ve caught him.",
    answers: [
      [
        "Take the offer",
        "His tank has a small plaque with your name on it.",
        "cash",
      ],
      [
        "Put him back",
        "Wenna painted a fourth claw on the tally board for next time.",
        "crew",
      ],
    ],
  },

  widow: {
    group: "liner",
    text: "Mrs Tull has booked a double for the first time since her husband died. She needs somewhere to lay out a jigsaw.",
    answers: [
      [
        "Find the missing sky",
        "It was stuck to your knee. She kissed the bit that fitted.",
        "joy",
      ],
      [
        "Let Skeggs finish it",
        "Skeggs used a blue felt tip. Mrs Tull asked for your name.",
        "cold",
      ],
    ],
  },
  buffet: {
    group: "liner",
    text: "The ice swan has slid off the buffet and pinned the purser to a velvet sofa. He wants discretion.",
    answers: [
      [
        "Fetch towels",
        "You sat together till he could feel his knees.",
        "crew",
      ],
      ["Sell the photograph", "He got a Christmas card of it in July.", "cash"],
    ],
  },
  sheets: {
    group: "liner",
    text: "The laundry crew have sewn all the pillowcases shut. They want the hour back that disappears when the clocks change.",
    answers: [
      [
        "Join the stoppage",
        "At midnight you all watched the minute hand go round a second time.",
        "strike",
      ],
      [
        "Cover the cabins",
        "You put a thousand pillows in bath towels.",
        "cold",
      ],
    ],
  },
  altar: {
    group: "liner",
    text: "Two couples have booked the same sunset wedding. One party is already halfway up the aisle.",
    answers: [
      [
        "Hire another boat",
        "The brides waved to each other across the wash.",
        "spend",
      ],
      [
        "Suggest a double",
        "Both fathers objected. To each other, as it turned out.",
        "joy",
      ],
    ],
  },
  glass: {
    group: "liner",
    text: "A crack runs the length of the glass dance floor. Below it the cooks watch a line of silver heels come closer.",
    answers: [
      ["Close the ballroom", "The cooks finished their soup in peace.", "safe"],
      [
        "Finish the tango",
        "The band fell a foot. The drummer kept time.",
        "wear",
      ],
    ],
  },
  audit: {
    group: "liner",
    text: "A passenger keeps a list of staff who smile without showing teeth. Your name is underlined.",
    answers: [
      [
        "Show the list at dinner",
        "The entire dining room bared its teeth. So did the pianist.",
        "crew",
      ],
      [
        "Practise in the mirror",
        "You got an envelope marked Improvement.",
        "cash",
      ],
    ],
  },

  bees: {
    group: "freight",
    text: "One container hums in B flat. The manifest says garden furniture. Through a vent you see a bee.",
    answers: [
      [
        "Call the beekeeper",
        "She came out in a launch wearing her Sunday hat under the veil.",
        "spend",
      ],
      [
        "Wait for the consignee",
        "He brought a cheque and forty thousand tiny passengers ashore.",
        "cash",
      ],
    ],
  },
  tram: {
    group: "freight",
    text: "Wenna wants a conductor for the tram in the mess. The engine room has printed tickets.",
    answers: [
      [
        "Take the late shift",
        "At two a tired cook slept through his stop. You went round again.",
        "crew",
      ],
      [
        "Charge a fare",
        "The union asked when the service would extend to the bow.",
        "cash",
      ],
    ],
  },
  fruit: {
    group: "freight",
    text: "The bananas have gone yellow a week early. A whole town on the river has come out with baskets.",
    answers: [
      [
        "Give them the fruit",
        "Children ran level with the ship for a mile, peeling as they went.",
        "joy",
      ],
      [
        "Race the brown spots",
        "You made the market. The engine seized at the scales.",
        "wear",
      ],
    ],
  },
  seals: {
    group: "freight",
    text: "A clerk offers you a second set of papers for the same load of copper. On these it’s buttons.",
    answers: [
      [
        "Sign for buttons",
        "The clerk gave you a cut in a very small envelope.",
        "fraud",
      ],
      [
        "Count the bars",
        "It took a Sunday. The clerk spent it watching you.",
        "safe",
      ],
    ],
  },
  crane: {
    group: "freight",
    text: "A new crane can do the work of eight people. Eight people are sitting on top of it.",
    answers: [
      [
        "Send up lunch",
        "You hauled up a ninth chair for the negotiator.",
        "strike",
      ],
      [
        "Use the next pier",
        "Nobody caught your lines. You came round three times.",
        "cold",
      ],
    ],
  },
  organ: {
    group: "freight",
    text: "A pipe organ bound for a hill town plays one low note every time you roll to port.",
    answers: [
      [
        "Move the pipes",
        "You slept through a gale for the first time in weeks.",
        "safe",
      ],
      [
        "Record it for Keziah",
        "Keziah put the sound under a film of the cat asleep.",
        "home",
      ],
    ],
  },

  bell: {
    group: "dive",
    text: "You find the other half of the bell’s inscription on a tug upside down in the mud. It says “on loan”.",
    answers: [
      [
        "Return the bell",
        "A headteacher rang it for the first time in sixty years.",
        "joy",
      ],
      [
        "Buy the title",
        "The school roof got three new slates. You got a receipt dated 1938.",
        "spend",
      ],
    ],
  },
  milk: {
    group: "dive",
    text: "A milk float lies across the ferry channel. The dairy will pay by the bottle for anything intact.",
    answers: [
      [
        "Bring up the empties",
        "You got the deposit on six hundred pints.",
        "cash",
      ],
      [
        "Clear the channel first",
        "The ferry saluted you with both horns. Wenna dropped the rope.",
        "crew",
      ],
    ],
  },
  tiles: {
    group: "dive",
    text: "A villa slipped into the bay in the wet winter. Under the silt you find a tiled floor still warm from a spring.",
    answers: [
      [
        "Sell the position",
        "A hotel put a fence round a patch of sea.",
        "cash",
      ],
      [
        "Tell only Wenna",
        "You went back on your day off and lay flat over the kitchen.",
        "crew",
      ],
    ],
  },
  plates: {
    group: "dive",
    text: "Three sisters on the quay want the same plate from a sunken dining room. It’s the one with a chip.",
    answers: [
      [
        "Ask who chipped it",
        "They all put a hand up. For the first time in years they laughed together.",
        "joy",
      ],
      [
        "Pay for copies",
        "The potter put the chip in a different place on each.",
        "spend",
      ],
    ],
  },
  tank: {
    group: "dive",
    text: "A fuel slick follows you home. Skeggs says it’s the wreck. The slick turns when you do.",
    answers: [
      [
        "Go straight into dock",
        "A boy with a torch found the split behind a strap.",
        "safe",
      ],
      [
        "Finish the contract",
        "The clean-up boat sent you the bill for a very long afternoon.",
        "wear",
      ],
    ],
  },
  safe: {
    group: "dive",
    text: "The safe comes up open. On the shelf is a dry little bundle of letters tied with a stocking.",
    answers: [
      [
        "Trace the addressee",
        "He asked you to read the last line twice. Then he rang his brother.",
        "home",
      ],
      [
        "Give them to the museum",
        "They went on display with the writing turned to the wall.",
        "joy",
      ],
    ],
  },

  sand: {
    group: "yacht",
    text: "Your employer likes a beach with no footprints. The gardener is walking backwards with a rake.",
    answers: [
      [
        "Take the other rake",
        "You finished before breakfast. The gardener let you make the first mark.",
        "crew",
      ],
      [
        "Suggest buying the beach",
        "You got a finder’s fee. The gardener got a bigger rake.",
        "cash",
      ],
    ],
  },
  piano: {
    group: "yacht",
    text: "The owner wants a grand piano on the sun deck. The lift takes a stool at a pinch.",
    answers: [
      [
        "Hire a quartet",
        "The owner fell asleep to four people playing very quietly.",
        "spend",
      ],
      [
        "Use the hatch",
        "The piano fitted. The lid of the hatch never did again.",
        "wear",
      ],
    ],
  },
  dog: {
    group: "yacht",
    text: "A terrier has been left a controlling interest in the yacht. A solicitor arrives with a rubber ball.",
    answers: [
      ["Ask for a raise", "The motion carried by one paw.", "cash"],
      [
        "Ask for Sundays off",
        "Everyone took the dog to the park. It chaired a meeting under a tree.",
        "crew",
      ],
    ],
  },
  blue: {
    group: "yacht",
    text: "The decorator says the horizon clashes with the new upholstery. You have till lunch.",
    answers: [
      [
        "Turn the yacht round",
        "The cloud bank matched beautifully. So did the rain.",
        "safe",
      ],
      [
        "Order new covers",
        "The invoice listed the colour as Open Water.",
        "spend",
      ],
    ],
  },
  race: {
    group: "yacht",
    text: "The owner has entered a race under a false length. Six feet of bathing platform are in dispute.",
    answers: [
      [
        "Sign the declaration",
        "You split the prize. A steward took out a tape measure.",
        "fraud",
      ],
      [
        "Withdraw",
        "Skeggs spent the afternoon winning a race in the tender.",
        "cold",
      ],
    ],
  },
  guest: {
    group: "yacht",
    text: "Keziah is at the gate with a cake. The guest list says nobody from the town.",
    answers: [
      [
        "Bring tea to the gate",
        "The guards lent you their folding table. Keziah had packed three forks.",
        "home",
      ],
      [
        "Send down a tip",
        "The money came back inside a slice of cake.",
        "cold",
      ],
    ],
  },

  crate: {
    group: "run",
    text: "The piano crate has a date scratched inside. Under it someone has started a calendar with no Sundays.",
    answers: [
      [
        "Add your date",
        "Years from now someone will know you were here on a Tuesday.",
        "joy",
      ],
      [
        "Give it to the cook",
        "She made a table. Now everybody eats off your first bed.",
        "crew",
      ],
    ],
  },
  spare: {
    group: "run",
    text: "A clerk calls a name twice. Nobody answers. Skeggs nudges you. There’s a wage packet going spare.",
    answers: [
      [
        "Answer to it",
        "You learnt to sign a new surname. The original turned up at payday.",
        "fraud",
      ],
      [
        "Find its owner",
        "He was asleep in a lifeboat. You knew where to look.",
        "crew",
      ],
    ],
  },
  boots: {
    group: "run",
    text: "You recognise the soles sticking out below the canvas. Someone else has had your idea. Their boots are better.",
    answers: [
      [
        "Share your supper",
        "You got a boot each. For a week you both walked in circles.",
        "crew",
      ],
      [
        "Call the steward",
        "At the next port you saw those boots on the bus home.",
        "cold",
      ],
    ],
  },
  portrait: {
    group: "run",
    text: "Keziah has sent a photograph of your street. Every house is numbered in biro, in case you’ve forgotten.",
    answers: [
      [
        "Draw the ship in reply",
        "Keziah put a little cross by your bunk and sent it back.",
        "home",
      ],
      [
        "Pay for a proper print",
        "The photographer made the street look wide enough for a parade.",
        "spend",
      ],
    ],
  },
  papers: {
    group: "run",
    text: "Your first official pass has a thumbprint, a height and no name. The clerk says you can supply your own.",
    answers: [
      ["Use your own", "You spent a long time on the capital letter.", "joy"],
      [
        "Let Wenna choose",
        "For three ports you answered to the name of a pudding.",
        "crew",
      ],
    ],
  },
  ladder: {
    group: "run",
    text: "The ladder you came up is going for scrap. It has one brass rung, polished by hands.",
    answers: [
      [
        "Buy the rung",
        "You can still feel the shape of it in the dark.",
        "spend",
      ],
      [
        "Fit it to the launch",
        "On wet nights you know exactly where to put your foot.",
        "safe",
      ],
    ],
  },

  bride: {
    group: "contraband",
    text: "The bride’s father wants the crate of wedding presents back before anyone sees the duplicate invoices.",
    answers: [
      ["Take his money", "You got paid twice. He kept both receipts.", "fraud"],
      [
        "Tell the bride",
        "She opened the crate with a heel. Inside were fifty identical toasters.",
        "joy",
      ],
    ],
  },
  dogwatch: {
    group: "contraband",
    text: "A customs officer boards with a dog. The dog sits down next to Wenna and offers a paw.",
    answers: [
      [
        "Wait it out",
        "The dog and Wenna had gone to the same obedience class.",
        "crew",
      ],
      [
        "Cancel the delivery",
        "You took the long way back with an empty hold.",
        "safe",
      ],
    ],
  },
  oil: {
    group: "contraband",
    text: "Skeggs claims the money is in the oil painting. You find a landscape with a very thick cow.",
    answers: [
      [
        "Sell it unopened",
        "A stranger paid by weight. The gallery took your details.",
        "fraud",
      ],
      [
        "Hang it in the mess",
        "Every morning the cow looked a little thinner.",
        "crew",
      ],
    ],
  },
  twins: {
    group: "contraband",
    text: "Two men in the same checked suit each claim to be your buyer. One knows your name. One knows Keziah’s.",
    answers: [
      [
        "Call off the deal",
        "Keziah changed the locks before you finished the call.",
        "home",
      ],
      [
        "Take both deposits",
        "By morning both men had found the same solicitor.",
        "fraud",
      ],
    ],
  },
  funeral: {
    group: "contraband",
    text: "A wreath arrives for you. The card says “With thanks for your discretion”. Skeggs wants to go legitimate.",
    answers: [
      [
        "Pay back the advance",
        "By tea the florist had come for the stand.",
        "spend",
      ],
      ["Carry on", "You split the money. Skeggs kept the card.", "fraud"],
    ],
  },
  carpet: {
    group: "contraband",
    text: "The carpet merchant has gone straight. His last roll is on the quay. He says you’ve earned it.",
    answers: [
      [
        "Have it valued",
        "The valuer offered you cash before he’d seen the other end.",
        "cash",
      ],
      [
        "Give it to the crew",
        "Wenna cut a runner for every bunk. The pattern met at the door.",
        "crew",
      ],
    ],
  },

  storm: {
    group: "crew",
    text: "The barometer needle is jammed against the peg. Wenna points at a line of fishing boats heading inland.",
    answers: [
      [
        "Take shelter",
        "You woke up beside a church. The tide had gone out over the steps.",
        "safe",
      ],
      [
        "Keep the appointment",
        "You arrived on time with a wave where the rail had been.",
        "wear",
      ],
    ],
  },
  whistle: {
    group: "crew",
    text: "Someone whistles after dark. By breakfast three spoons are bent and the cook wants the culprit put ashore.",
    answers: [
      [
        "Confess",
        "For a week you ate soup with a fork. The wind dropped.",
        "crew",
      ],
      [
        "Buy new spoons",
        "They came in a box marked For use in fair weather.",
        "spend",
      ],
    ],
  },
  strike: {
    group: "crew",
    text: "Skeggs has chalked the unpaid hours on the pier. The figures run under a parked lorry and out the other side.",
    answers: [
      [
        "Stand down tools",
        "A man in a collar paid up before the tide reached his cuffs.",
        "strike",
      ],
      [
        "Sign off the hours",
        "Skeggs photographed the chalk before the rain came.",
        "cold",
      ],
    ],
  },
  mutiny: {
    group: "crew",
    text: "Captain Vale has sold the fresh water allowance. Wenna has the bridge key. Half the crew want you to turn it.",
    answers: [
      [
        "Back the mutiny",
        "By dawn Vale was drinking from the same tin cup as everyone else.",
        "rise",
      ],
      [
        "Warn Vale",
        "The water came back in bottles. Yours had a ribbon round it.",
        "cold",
      ],
    ],
  },
  voteout: {
    group: "crew",
    text: "Skeggs has called a vote on your command. Even the cook has pressed a shirt for it.",
    answers: [
      [
        "Accept the count",
        "You lost by one. Skeggs lent you a needle for the stripes.",
        "down",
      ],
      [
        "Settle the wages dispute",
        "You bought another year with the money you’d put by for a car.",
        "strike",
      ],
    ],
  },
  wreckage: {
    group: "crew",
    text: "A red front door floats past with a pair of shoes on it. Then a roof. Wenna hears banging from below.",
    answers: [
      [
        "Turn back",
        "Two men and a very cross woman climbed aboard in their socks.",
        "crew",
      ],
      [
        "Send the position",
        "A launch collected them. You watched until the door was a red dot.",
        "safe",
      ],
    ],
  },
  cat: {
    group: "crew",
    text: "The ship’s cat refuses to board. So do six of the crew. The cat is studying a drain.",
    answers: [
      [
        "Look down the drain",
        "A litter of kittens came aboard in the captain’s hat.",
        "crew",
      ],
      [
        "Sail without them",
        "You did three watches. By dawn you could hear mewing.",
        "cold",
      ],
    ],
  },
  ghostlight: {
    group: "crew",
    text: "A light keeps pace half a mile off. It blinks once for yes and twice for no. Wenna wants to ask about her mother.",
    answers: [
      [
        "Give her the lamp",
        "One long blink. Wenna sat on the rail until sunrise.",
        "crew",
      ],
      [
        "Change course",
        "The light followed as far as the headland. Then it went out.",
        "safe",
      ],
    ],
  },
  paint: {
    group: "crew",
    text: "Under the paint on @ you find an older name. Skeggs says it’s unlucky to read it out.",
    answers: [
      [
        "Pay for fresh paint",
        "Three coats later you could still make out the first letter.",
        "spend",
      ],
      ["Read it out", "Nothing happened. Then everybody got hiccups.", "joy"],
    ],
  },
  heave: {
    group: "crew",
    text: "A dead engine leaves you broadside to a swell. The nearest tug charges by the minute, including the phone call.",
    answers: [
      [
        "Take the tow",
        "The tug got you in just before the wall came down.",
        "spend",
      ],
      [
        "Wait for the tide",
        "You slipped free at dusk. A strip of the hull stayed on the reef.",
        "wear",
      ],
    ],
  },
  radio: {
    group: "crew",
    text: "Keziah has bought a minute on the local radio. You hear the kitchen clock ticking between the shipping forecasts.",
    answers: [
      [
        "Call the station",
        "You could hear yourself arriving in the kitchen seven seconds late.",
        "home",
      ],
      [
        "Let Wenna listen",
        "Wenna shut her eyes. Her clock at home made the same noise.",
        "crew",
      ],
    ],
  },
  cake: {
    group: "crew",
    text: "Wenna finds a birthday cake in cold storage. The date on it is nine years ago today.",
    answers: [
      [
        "Hold the party",
        "You cut it with a saw. One candle still worked.",
        "joy",
      ],
      [
        "Defrost the freezer",
        "Behind the icing you found a leak small enough to stop with a thumb.",
        "safe",
      ],
    ],
  },
  cargo: {
    group: "crew",
    text: "A man offers cash for a pallet labelled Books. A corner comes loose. There’s a row of gold watches underneath.",
    answers: [
      [
        "Sign the false manifest",
        "You pocketed the fee. A watch started chiming in the customs shed.",
        "fraud",
      ],
      [
        "Leave it on the pier",
        "Skeggs stood looking at an empty wrist for a good ten minutes.",
        "safe",
      ],
    ],
  },
  offer: {
    group: "crew",
    text: "Skeggs has been teaching the new hands your job. Vale asks if you’d like to learn the next one.",
    answers: [
      [
        "Take the chart room key",
        "Skeggs had drawn a moustache on your photograph. You kept it.",
        "rise",
      ],
      [
        "Teach alongside Skeggs",
        "A new hand got the first knot right and applauded herself.",
        "crew",
      ],
    ],
  },

  salt: {
    group: "port",
    text: "At Salt Steps, Ada keeps a slate of sailors’ debts going back forty years. Your ship owes for a christening.",
    answers: [
      [
        "Clear the slate",
        "Ada poured a small drink for a baby who now runs the port.",
        "spend",
      ],
      [
        "Find the baby",
        "He paid up and showed you the gown. It fitted his arm.",
        "joy",
      ],
    ],
  },
  ferry: {
    group: "port",
    text: "Ada of Salt Steps has lost her ferry licence. Six children on the other bank are due at school in ten minutes.",
    answers: [
      [
        "Lend the launch",
        "The teacher marked you present. Your handwriting needs work.",
        "crew",
      ],
      [
        "Hire a taxi round the bay",
        "The children arrived with a better grasp of geography.",
        "spend",
      ],
    ],
  },
  kiln: {
    group: "port",
    text: "At Red Kiln, Olly makes a clay model of every ship that comes in. Yours has a hole just above the waterline.",
    answers: [
      [
        "Check the real thing",
        "Olly had better eyes than the surveyor. You made a patch.",
        "safe",
      ],
      ["Buy the model", "At home it held exactly one boiled egg.", "spend"],
    ],
  },
  clay: {
    group: "port",
    text: "Olly at Red Kiln has made a bust of Skeggs. The council will pay for a local hero. It wants a story.",
    answers: [
      [
        "Invent a rescue",
        "Skeggs unveiled the statue and thanked the imaginary survivors.",
        "cash",
      ],
      [
        "Tell them about the clay",
        "Olly got a grant. Skeggs got the nose taken in a bit.",
        "crew",
      ],
    ],
  },
  moth: {
    group: "port",
    text: "In Moth Bay, Dinah runs a cinema for crews. Tonight’s film is the security footage from the pier.",
    answers: [
      [
        "Stay for the feature",
        "You watched yourself looking out to sea for eleven uninterrupted minutes.",
        "joy",
      ],
      [
        "Pay for a comedy",
        "The projectionist ran the same reel backwards. You laughed till it hurt.",
        "spend",
      ],
    ],
  },
  post: {
    group: "port",
    text: "Dinah at Moth Bay has a drawer of mail for ships that never came back. One envelope is addressed to @.",
    answers: [
      [
        "Open it",
        "Inside was an order to turn back dated before you signed on.",
        "safe",
      ],
      [
        "Forward it to Keziah",
        "Keziah sent back a single word. “Well?”",
        "home",
      ],
    ],
  },

  wreck: {
    group: "later",
    text: "A diver brings up the nameplate of @. A colony of little white shells has filled every letter.",
    answers: [
      [
        "Leave the shells",
        "The plate sits on your sill. On damp mornings it smells of low tide.",
        "joy",
      ],
      [
        "Sell it to the diver",
        "He paid in notes as wrinkled as his hands.",
        "cash",
      ],
    ],
  },
  fleet: {
    group: "later",
    text: "The smallest ship of your fleet is now a floating library. A child wants to know where you kept the treasure.",
    answers: [
      [
        "Show the wages drawer",
        "She took a pencil rubbing of the lock.",
        "joy",
      ],
      [
        "Buy the library some books",
        "The first borrower took out a guide to getting rich at sea.",
        "spend",
      ],
    ],
  },
  love: {
    group: "later",
    text: "A coat you wore on @ goes to the charity shop. The volunteer finds two train tickets home in the lining.",
    answers: [
      [
        "Frame the tickets",
        "In strong light you can still read the word Single.",
        "joy",
      ],
      [
        "Buy the coat back",
        "It still fits across the shoulders. One pocket is full of sand.",
        "spend",
      ],
    ],
  },
  ghost: {
    group: "later",
    text: "The registrar invites you to the centenary of the office that declared you dead. They’d like a photograph for the wall.",
    answers: [
      [
        "Stand beside your certificate",
        "The flash went off. A clerk looked down to check you’d come out.",
        "joy",
      ],
      [
        "Ask for an appearance fee",
        "The cheque came addressed to your estate.",
        "cash",
      ],
    ],
  },
  prison: {
    group: "later",
    text: "A law student asks to see the papers from the trial over @. Your statement is shorter than the receipt for lunch.",
    answers: [
      [
        "Read it aloud",
        "For the first time you heard how young you sounded.",
        "joy",
      ],
      [
        "Fund a visit to the prison",
        "A class went in with questions. Half came out wanting to change jobs.",
        "spend",
      ],
    ],
  },
  quit: {
    group: "later",
    text: "The key you handed back has turned up in a pub quiz. The question is who last slept behind that door.",
    answers: [
      [
        "Put your hand up",
        "The quizmaster checked the answer sheet and gave you half a point.",
        "joy",
      ],
      [
        "Buy the team a round",
        "You came last. You got the key as a consolation prize.",
        "spend",
      ],
    ],
  },
  harbour: {
    group: "later",
    text: "The harbour master wants to replace your usual bench. On the underside someone has carved the outline of @.",
    answers: [
      [
        "Pay for the old plank",
        "You made a shelf long enough for every tide table you’ve kept.",
        "spend",
      ],
      [
        "Sit on the new one",
        "You can see over the wall now. You’d forgotten how blue it gets.",
        "joy",
      ],
    ],
  },
  dismissed: {
    group: "later",
    text: "Skeggs sends a parcel with no letter. It’s your old shoes, resoled. In one toe there’s a ticket for the crew reunion.",
    answers: [
      [
        "Go in the shoes",
        "Skeggs moved a chair out with one foot. You sat till breakfast.",
        "joy",
      ],
      [
        "Send a pair back",
        "You remembered the size. Skeggs sent a photograph of two feet up on a desk.",
        "spend",
      ],
    ],
  },
};
