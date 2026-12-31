// The farms and the people on them. Odds, costs and pay are worked out from these tables.
type Step = [
  label: string,
  odds: number,
  cost: number,
  good: string,
  bad: string,
];
type Farmer = {
  name: string;
  terms: string;
  // What you call it in the middle of a sentence.
  short: string;
  setup: number;
  // At full size: a good year, a bad one, and the odds of a good one before anything else.
  good: number;
  bad: number;
  odds: number;
  // How far prices move in a year.
  swing: number;
  beast: string;
  // Some people live off land that belongs to somebody else.
  landless?: true;
  steps: [Step, Step, Step, Step];
  // A good year, a bad one, and one that nobody could have done anything about.
  lines: { good: [string, string, string]; bad: [string, string, string] };
};
export const kinds = {
  cattle: {
    name: "Cattle",
    terms: "big, slow, and at the mercy of the sky",
    short: "cattle",
    setup: 7000,
    good: 26000,
    bad: 17000,
    odds: 60,
    swing: 14,
    beast: "bull",
    steps: [
      [
        "Mend twelve miles of fence",
        76,
        2500,
        "It took from March to August. You know every post by its faults. At the end of it you were standing next to the place where you’d started, and there was a cow on the wrong side.",
        "You did nine miles. The cows went through the tenth.",
      ],
      [
        "Buy a proper herd",
        68,
        8000,
        "Forty of them came down the ramp, looked at the grass, looked at you, and started. You’ve never been so quickly accepted by anybody.",
        "They were described as “quiet”. Two of them were quiet. The others had been sold by somebody who’d moved house the same night.",
      ],
      [
        "Sink a bore for water",
        56,
        9000,
        "It came up brown, then grey, then clear, and hit you in the chest. Grown people took their hats off.",
        "They went down three hundred feet and found a different kind of dust. They were quite excited about it. You’ve paid by the foot.",
      ],
      [
        "Breed a line that people cross the country for",
        48,
        6000,
        "A man drove for two days to look at one calf. He didn’t say anything. He took his glasses off, wiped them, and put them back on.",
        "There’s something about the legs. They’re good legs. There’s just something about how they’re arranged.",
      ],
    ],
    lines: {
      good: [
        "The rain came when it should have, the herd shone like furniture, and you didn’t tell anybody, in case.",
        "You topped the sale. The auctioneer said your name twice, and got it right once.",
        "Every calf stood up by itself. You stood in the yard with nothing to do and your sleeves rolled up for it.",
      ],
      bad: [
        "You fed them bought hay from June. It’s like posting money through a fence and watching it get chewed.",
        "The price fell on the morning that you loaded the truck. You’d already said goodbye to them.",
        "Something went through the herd with a long name. The vet said it slowly, and then wrote it down for you, and then wrote down a number.",
      ],
    },
  },
  bees: {
    name: "Bees",
    terms: "cheap to begin, and they can leave",
    short: "bees",
    setup: 900,
    good: 11000,
    bad: 4000,
    odds: 62,
    swing: 10,
    beast: "queen bee",
    steps: [
      [
        "Learn to be stung without swearing",
        82,
        300,
        "You counted nineteen, and said “good afternoon” to every one of them. They can tell, apparently.",
        "You swore. They all knew at once.",
      ],
      [
        "Go from two hives to forty",
        68,
        2200,
        "Forty boxes, all humming a slightly different note. You go down in the evening and stand in the chord.",
        "Thirteen of the hives moved out in a body. They’re in the wall of the primary school. They seem settled.",
      ],
      [
        "Drive them round the orchards for hire",
        60,
        3000,
        "Two million of them slept behind your seat, and you drove three hundred miles without playing the radio. The almonds were very grateful.",
        "You braked for a wallaby. You were asked to describe the next hour for the insurance, and you put “busy”.",
      ],
      [
        "Sell a honey with your name on the jar",
        52,
        2500,
        "It’s in a shop with one spoon and a spotlight. It costs more than your boots did. People close their eyes when they taste it, and you look at the floor.",
        "The labels came back with a wasp on them.",
      ],
    ],
    lines: {
      good: [
        "It flowed. There’s honey in the jars, the buckets, the bath and both of your good shoes.",
        "The clover went on until May. You could hear them from the road, like a very small factory with excellent morale.",
        "You won second prize for clear and first for cloudy. You don’t know what you did, and they won’t say.",
      ],
      bad: [
        "It rained for the whole of the blossom. They stayed in, ate what they’d made, and looked at you as if you’d arranged it.",
        "You opened up in spring and nine of the hives were silent. You put the lids back on very gently, for no reason.",
        "There was a mite. It’s the size of a full stop, and it took a third of them.",
      ],
    },
  },
  truffle: {
    name: "Truffles",
    terms: "nothing for years, then a fortune or a mushroom",
    short: "truffles",
    setup: 4000,
    good: 36000,
    bad: 6500,
    odds: 45,
    swing: 16,
    beast: "pig",
    steps: [
      [
        "Plant six hundred oaks",
        84,
        4000,
        "They come up to your shin. You’ve told people that it’s a forest. They’ve been very polite, and looked down at it.",
        "The hares had them. You’ve planted six hundred sticks. It’s quite a strong statement.",
      ],
      [
        "Get the pig trained",
        66,
        900,
        "The pig walked straight to the fourth tree, sat, and looked at you as if you were late. It was a golf ball. But it was a truffle-scented golf ball, and everybody cried.",
        "The pig can find a sandwich in a locked car. That’s as far as you’ve got.",
      ],
      [
        "Wait, and don’t dig",
        54,
        1500,
        "You waited. It’s the hardest work that you’ve ever done, and there’s nothing to show for it, and then in July there was a smell like a gas leak in heaven.",
        "You dug. Only the one. Only to look. It’s set back that whole row by a year, and you’ve told everybody that it was the hares.",
      ],
      [
        "Get the grand restaurants bidding",
        50,
        2000,
        "Two chefs had a fight in your yard. One of them had come by helicopter. You held the pig, and let them get on with it.",
        "You sent samples to nine of them, wrapped in rice. You had seven letters back about how good the rice was.",
      ],
    ],
    lines: {
      good: [
        "There were six pounds of them, all under one tree. You’ve started to nod to it.",
        "You drove to the city with one truffle on the seat beside you, with the belt on.",
        "You sold one the size of a fist to somebody who asked if it was wild. You said that it had been furious.",
      ],
      bad: [
        "You found two. The pig found one, and that was the end of that one.",
        "You’ve spent the winter on your hands and knees in the mud, sniffing. You met a neighbour. You both pretended that it was something else.",
        "They’d all gone soft. It smelled as if something enormous and expensive had been forgotten.",
      ],
    },
  },
  ostrich: {
    name: "Ostriches",
    terms: "a craze, and crazes end",
    short: "ostriches",
    setup: 8000,
    good: 25000,
    bad: 15000,
    odds: 56,
    swing: 42,
    beast: "ostrich",
    steps: [
      [
        "Build the fence higher",
        74,
        3000,
        "It’s two metres now. They walk along it all day with their hands behind their backs, like people at an airport.",
        "It wasn’t the height. They’d noticed the gate.",
      ],
      [
        "Buy breeding birds at the top of the market",
        62,
        9000,
        "You paid more for a pair than you did for the car. They looked at each other, then at you, then at the car.",
        "They were both boys. They’re very happy.",
      ],
      [
        "Hatch the eggs yourself",
        56,
        2500,
        "You slept beside the incubator for six weeks. Something the size of a teapot fell out, looked up, and decided that you were its mother. It hasn’t been argued out of it.",
        "The power went at three in the morning. You sat on one yourself, on and off, until Thursday. It’s been no help to your standing in the district.",
      ],
      [
        "Sell the lot: meat, feathers, leather and eggs",
        50,
        4000,
        "Every bit of it goes somewhere. There’s a cabaret in the city that’s wearing Tuesday.",
        "The buyer said that ostrich was “over”. He said it in an ostrich jacket.",
      ],
    ],
    lines: {
      good: [
        "People drove out on Sundays just to look over the fence. You charged them, and they paid, and then they were bitten.",
        "You sold fifteen chicks to a dentist. He’d read an article.",
        "One egg feeds fourteen. You’ve had fourteen people to breakfast, more or less continually, since March.",
      ],
      bad: [
        "One of them ate a spanner. It cost $900 to have it taken out, and it was only a $4 spanner. They’ve let you have it back.",
        "Everybody who was ever going to buy an ostrich has got one. You can see it in their faces.",
        "They got out, in a line, at forty miles an hour. You had a call from the next county, and one from the one after that.",
      ],
    },
  },
  vines: {
    name: "A vineyard for people with money",
    terms: "dear, slow, and full of bridesmaids",
    short: "wine",
    setup: 10000,
    good: 31000,
    bad: 21000,
    odds: 56,
    swing: 15,
    beast: "goose",
    steps: [
      [
        "Plant nine rows on a slope",
        76,
        5000,
        "You did it with string. From the road they’re perfectly straight. From the house you can see where the telephone rang.",
        "It was the wrong slope. It’s a very common mistake, and they’d all watched you make it.",
      ],
      [
        "Make something that’s legally wine",
        62,
        4000,
        "It’s red, and it’s wet, and it stayed down. The inspector wrote “honest”. You’ve put it on the label.",
        "It dissolved the spoon. You’ve been told that there’s a market for that, but it isn’t a drinks market.",
      ],
      [
        "Put up a marquee, and do weddings",
        62,
        9000,
        "Forty-one couples have promised each other everything beside your compost. You’ve been in all of the photographs, at the back, with a bucket.",
        "The marquee left on a Friday, with the band still in it. Nobody was hurt. It was a jazz band.",
      ],
      [
        "Get a good word from a great critic",
        46,
        3000,
        "“Tastes like being forgiven,” she wrote. It’s sold out for three years, and nobody has any idea what it means, least of all you.",
        "“Brave,” she wrote. You had to ask somebody. It isn’t good.",
      ],
    ],
    lines: {
      good: [
        "A banker bought forty cases without tasting it. He said that he liked the fence.",
        "It was the sort of summer they’ll put a number on. You walked down the rows in the evening, eating the profits.",
        "Somebody sent back a bottle because it was “too good for the lamb”. You’ve framed the receipt.",
      ],
      bad: [
        "Hail. It took four minutes. You stood at the window and listened to it take the year.",
        "The birds had read the calendar as well. They came on the Tuesday, and you’d hired the pickers for the Wednesday.",
        "The bride’s father didn’t pay. He says that it was the goose. It was partly the goose.",
      ],
    },
  },
  coop: {
    name: "The organic co-operative",
    terms: "everybody owns it, and everybody has a view",
    short: "vegetables",
    setup: 500,
    good: 14000,
    bad: 7500,
    odds: 58,
    swing: 9,
    beast: "goat",
    steps: [
      [
        "Agree on a name",
        70,
        200,
        "It took nine weeks. It’s called Together. There was a walk-out about the full stop.",
        "It’s come down to two names, and two kitchens.",
      ],
      [
        "Get certified, down to the compost",
        66,
        1800,
        "A person came with a clipboard and ate some soil. You all watched. They nodded, and somebody played a drum.",
        "They found a slug pellet. Everybody’s been interviewed. Nobody will say whose it was, and three of you know.",
      ],
      [
        "Send boxes of vegetables to the suburbs",
        60,
        3500,
        "Two hundred families get a turnip every Friday. They write to ask what it is. They keep paying, so that they won’t have to say that they’ve stopped.",
        "It was all kohlrabi. You had one letter that only said “Please”.",
      ],
      [
        "Take turns at being in charge",
        44,
        1000,
        "It was Tuesday’s turn to be you. You wore the hat. Nothing was decided, everything got done, and nobody can explain it.",
        "It was somebody else’s week. They’ve sold the tractor and bought a bell.",
      ],
    ],
    lines: {
      good: [
        "The beans came up, the boxes went out, and only one person resigned. They’ve withdrawn it.",
        "You voted to have a good year, eleven to two, and then you had one.",
        "You all sat down together at the long bench, twenty of you, and there was enough. Somebody proposed a rota for the moment, and was hit with a leek.",
      ],
      bad: [
        "The caterpillars were discussed on Monday, Wednesday and Saturday. By Saturday they’d eaten the item under discussion.",
        "Nobody had ordered seed. Everybody had raised it.",
        "The hens were freed in the spring, by a vote. A fox had been informed.",
      ],
    },
  },
  small: {
    name: "A smallholding",
    terms: "no money in it, and you’ll be happier than you can explain",
    short: "a bit of everything",
    setup: 800,
    good: 5500,
    bad: 2800,
    odds: 66,
    swing: 6,
    beast: "cow",
    steps: [
      [
        "Get to know the cow",
        88,
        200,
        "You sat on a bucket for a week, and said nothing. On the Friday the cow came over and breathed on the top of your head.",
        "The cow’s thinking about it.",
      ],
      [
        "Keep a few of everything",
        74,
        1200,
        "There are six hens, two pigs, a row of beans and something in the pond. You feed all of them, and then all of them look at you, and it’s breakfast.",
        "Everything ate everything else. You’ve been left with one very fat hen and a feeling.",
      ],
      [
        "Live a whole year on what you grow",
        58,
        500,
        "You bought salt and matches. In February it was mostly swede, and you’d have fought anybody who said a word against it.",
        "You were seen in a petrol station in March, eating a pie in the dark.",
      ],
      [
        "Open the gate to anybody who needs it",
        60,
        800,
        "They come on the bus. There’s a man who used to run a bank, who does the ducks. Nobody’s cured. They’re just a bit better by about four o’clock.",
        "Nobody came. You’d put up a sign, and you’d put it up facing the field.",
      ],
    ],
    lines: {
      good: [
        "Nothing went wrong until the evening, and by then you were asleep.",
        "You sold eggs, a pig and a joke to the feed merchant. You had enough left over for a second-hand coat.",
        "You talked to the cows every morning. They’ve got very good at listening, or at standing still.",
      ],
      bad: [
        "The slugs had the lettuce, the damp had the onions, and you had porridge.",
        "The roof came off the henhouse. The hens stayed exactly where they were, on their perches, in the sky.",
        "You caught what the pig had. You both lay in the straw for a week, facing each other.",
      ],
    },
  },
  poach: {
    name: "The poacher",
    terms: "no land, no rent, no licence and a very large coat",
    short: "other people’s game",
    setup: 200,
    good: 11000,
    bad: 2500,
    odds: 64,
    swing: 12,
    beast: "stag",
    landless: true,
    steps: [
      [
        "Learn the woods in the dark",
        80,
        100,
        "You can tell an oak from an ash by walking into it. By spring you’d stopped walking into them.",
        "You were lost for eleven hours, four hundred yards from a bus stop.",
      ],
      [
        "Have a coat made with pockets inside the pockets",
        72,
        300,
        "You can get nine brace in it and still sit down in church. You’ve done both.",
        "It rang. You’d left your telephone in the ninth pocket, under the duck.",
      ],
      [
        "Find a butcher who doesn’t ask",
        64,
        300,
        "“Lovely day,” said the butcher, and paid you out of a different till.",
        "The butcher asked. The butcher’s brother is a constable. You’ve made him a present of the lot.",
      ],
      [
        "Take the one that everybody’s after",
        44,
        200,
        "You had it, at last, at twenty yards in the mist, and it looked at you, and you put a chalk mark on its shoulder and went home. It’s all over the county. They can’t stop talking about the chalk.",
        "It heard you coming in the summer.",
      ],
    ],
    lines: {
      good: [
        "You paid no rent, ate like a duke, and saw every sunrise from the wrong side of a wall.",
        "Half the village had pheasant for Christmas. Nobody thanked you. They all looked at you and chewed.",
        "The keeper sat up for you for sixty nights. You left him a flask on the fifty-ninth.",
      ],
      bad: [
        "The moon was out all winter, as if it had been paid to be.",
        "They’ve bred something quieter. You go home most nights with an empty coat and a cough.",
        "You fell in the river with your pockets full. You’ve never been so near to being a pie yourself.",
      ],
    },
  },
  guns: {
    name: "The gun-shy fox shooter",
    terms: "paid by the farm, and nobody’s noticed that you shut your eyes",
    short: "foxes",
    setup: 600,
    good: 9500,
    bad: 2500,
    odds: 70,
    swing: 5,
    beast: "fox",
    landless: true,
    steps: [
      [
        "Get the licence, and the hat",
        80,
        600,
        "You passed on paper. When they let one off behind you, you were found in the cloakroom. They’ve put “calm”.",
        "You asked if there was a quieter one.",
      ],
      [
        "Sit out all night in a ditch",
        72,
        200,
        "You saw forty-one stars fall and one fox pass. You said “bang”, out loud. It nodded, or it seemed to.",
        "You’d brought sandwiches. The fox had the sandwiches.",
      ],
      [
        "Find out how to do it without shooting",
        58,
        900,
        "It’s fences, a radio, and moving the hens at dusk. You’ve lost no hens, and hurt nothing, and you’re the best shot that they’ve ever had.",
        "You tried reasoning with it. You did a chart.",
      ],
      [
        "Be the one that every farm sends for",
        54,
        500,
        "There’s a queue. They stand you drinks, and ask how many. You look at your glass for a long time, and they think that it’s the number.",
        "They sent you out with a photographer. He heard you apologise.",
      ],
    ],
    lines: {
      good: [
        "You were paid by nineteen farms, and fired twice, both times at the moon.",
        "You’ve got a name for it now. People lower their voices. The foxes don’t.",
        "Not one lamb was lost from here to the river. You’ve been asked for your secret, and you said “patience”, and it’s true.",
      ],
      bad: [
        "Thirty hens went in one night, at the farm where you’d told them that they could sleep.",
        "A bang went off by the feed store. You were under the truck before it had finished. Somebody laughed, and then somebody didn’t.",
        "You sat in a ditch for so long that you had to be lifted out of it, still sitting.",
      ],
    },
  },
} as const satisfies Record<string, Farmer>;
export type Kind = keyof typeof kinds;
export const farmer = (k: Kind): Farmer => kinds[k];
export const farming = (Object.keys(kinds) as Kind[]).filter(
  (k) => !farmer(k).landless,
);

export const farms = [
  "Lower Regret",
  "Dry Bottom",
  "Nine Gates",
  "Little Enough",
  "Second Mistake",
  "Slack Acre",
  "Far Enough",
  "Cold Kettle",
  "Widow’s Elbow",
  "Hard Yonder",
];
export const foes = [
  "Hepzibah Grice",
  "Obadiah Stannard",
  "Thirza Wexcombe",
  "Jethro Skelton",
  "Lavinia Brock",
  "Swithin Arkwright",
];
export const grudges = [
  "hasn’t spoken across the fence since somebody moved a gate, three farmers ago",
  "says that your well is really theirs, and has a drawing",
  "was going to marry somebody from your farmhouse once, and is still waiting to be told why not",
  "lent your farm a ladder before you were born, and mentions it",
];
export const hands = [
  "Mungo",
  "Zofia",
  "Cormac",
  "Kerensa",
  "Thaddeus",
  "Nettie",
  "Dorcas",
  "Jago",
];
export const handWays = [
  "sings to whatever’s nearest, including machinery",
  "has never been heard to say more than four words together",
  "has been to prison, and tells people before they ask",
  "was meant to be a violinist, and has the hands for it still",
];
export const bankers = [
  "Prudence Ambler",
  "Horatio Bostock",
  "Montague Frome",
  "Ulrich Penhale",
];
export const bankWays = [
  "believes in rain, professionally",
  "cries when refusing people, and refuses them",
  "grew up on a farm that a bank took",
  "has never been outdoors on purpose",
];
export const barons = [
  "Roderick Nuttall",
  "Petronella Hythe",
  "Silas Grenfell",
  "Rufina Ibbotson",
];
export const baronWays = [
  "only ever buys what’s next to what they’ve got",
  "wears new boots, and is always so sorry to hear it",
  "started with one goat, and wants you to know",
  "has never been seen to walk anywhere",
];
export const beasts = [
  "Deborah",
  "Nigel",
  "Gladys",
  "Winston",
  "Pamela",
  "Hubert",
  "Doris",
  "Linda",
];
export const beastWays = [
  "hates you, personally",
  "follows you about",
  "is cleverer than you, and is being kind about it",
];
