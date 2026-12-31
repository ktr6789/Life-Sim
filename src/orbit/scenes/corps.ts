import type { Scene } from "../context";
import { flown, lastFlight } from "../state";

// Years of training, waiting and arguing about chairs.
export const corps: Record<string, Scene> = {
  meet: {
    title: "The class photograph",
    when: (c) => c.o.post === "corps",
    text: "There are six of you, on a carpet nobody ever sold. Baxter Lorimer has perfect teeth, and he’s already written the book. It’s called Upwards. Tibby Rowntree is the youngest they’ve ever picked, and she can’t swim, and only you know. Solveig Rask will command. She’s been up three times, and she does other people’s crosswords, in pen. The photographer wants somebody in the middle.",
    answers: [
      [
        "Stand in the middle",
        { fame: 6, baxter: -8, way: "glory" },
        "So did Baxter. In the photograph you look like one wide person with a grudge.",
      ],
      [
        "Put Tibby in the middle",
        { crew: 8, tibby: 10, way: "crew" },
        "She’s blinking in it. She’s got it on her wall anyway.",
      ],
      [
        "Offer to hold the camera",
        { crew: 4, favour: 4, mood: 2 },
        "You’re not in the photograph. For years afterwards people will ask if you were ill.",
      ],
    ],
  },
  swim: {
    title: "The deep end",
    on: "corps",
    when: (c) => c.tibby && !flown(c.o),
    text: "The swimming test’s on Friday. Tibby’s been telling everybody that she’s “saving herself for it”. She’s asked if you’d go in under her number. You’d both be in goggles.",
    answers: [
      [
        "Teach her, at six every morning",
        { energy: -15, tibby: 18, crew: 5 },
        "By Thursday she could do a length, in a style of her own. On Friday she got out at the far end and hit the man with the stopwatch.",
      ],
      [
        "Swim it for her",
        { tibby: 14, deed: "swam", then: [["swam2", 3]] },
        "You passed, twice. Your second time was better. She got a certificate.",
        [
          20,
          { favour: -16, tibby: 4 },
          "They noticed. Tibby’s a head shorter than you. Bridie Strood said nothing at all, for a minute, on purpose.",
        ],
      ],
      [
        "Tell her to tell them",
        { tibby: -8, favour: 3 },
        "She did. They gave her armbands and three months. She’s stopped saving you a seat.",
      ],
    ],
  },
  swam2: {
    title: "Tibby’s certificate",
    when: (c) => c.o.post === "corps" && c.tibby,
    text: "There’s a drill in the big pool tomorrow, for landing in water. Tibby’s on the list, because she’s got a certificate. She’s got it because of you. She’s gone the colour of the pool.",
    answers: [
      [
        "Go in right behind her",
        { energy: -10, tibby: 16, crew: 4 },
        "You held the back of her suit for eleven minutes. From above it looked like teamwork. It was.",
      ],
      [
        "Own up to the instructor before she gets wet",
        { favour: -10, tibby: 6, mood: 3 },
        "It cost you both a week of cleaning the warehouse. She learned to swim in the second week, out of spite.",
      ],
      [
        "Hope",
        { mood: -3, tibby: -6 },
        "She got out. She was under for a while first. She hasn’t said anything about it, and she hasn’t looked at you either.",
        [
          18,
          { tibby: -25, mood: -10, favour: -8 },
          "They had to go in after her. She was all right in the end. She told them she’d had cramp.",
        ],
      ],
    ],
  },
  spinner: {
    title: "The spinner",
    on: "corps",
    text: "It’s an arm with a seat on the end, and it goes round. At six times your own weight, your face goes to live behind your ears. Everybody’s sick. There’s a chart of who, and how far.",
    answers: [
      [
        "Go again until you aren’t",
        { ready: 10, body: -4, energy: -12 },
        "On the ninth go you weren’t. You got out, thanked everybody, and walked into a wall.",
      ],
      [
        "Once is enough. Fill in the form",
        { ready: 3 },
        "You’re fourth on the chart, for distance. Rask looked at it. “Good arc,” she said.",
      ],
      [
        "Put money on Baxter",
        { cash: 200, baxter: -5, mood: 4 },
        "He held out for five minutes and then ruined a visiting bishop. You’ve made two hundred dollars.",
      ],
    ],
  },
  forest: {
    title: "One bar of chocolate",
    on: "corps",
    text: (c) =>
      `Capsules don’t always come down where they’re told to. So they’ve left ${c.tibby && c.baxter ? "you, Tibby and Baxter" : "three of you"} in a pine forest in July, with a parachute, a knife and one bar of chocolate. It’s for four days. On the second night the chocolate’s gone. Nobody’s said anything. You can hear them not saying it.`,
    answers: [
      [
        "Say it was you. It wasn’t",
        { crew: 14, mood: -1 },
        "It went quiet, and then it was fine. On the last morning Rask came out of the trees. She’d been eighty metres away the whole time. She’d had the chocolate.",
      ],
      [
        "Hold an inquiry",
        { crew: -8, ready: 5 },
        "You took statements. Everybody’s alibi was the same tree. When Rask walked in on the last day, eating it, nobody laughed.",
      ],
      [
        "Go and catch something",
        { ready: 8, body: -3, energy: -10 },
        "You caught a cold and a very small fish. You cut it in three. It’s the best thing you’ve ever eaten, and you’d never have it again.",
      ],
    ],
  },
  sim: {
    title: "You’ve died eleven times",
    on: "corps",
    text: "In the simulator, they break one thing every four minutes, and then they break you. This morning it was a fire, a leak, and a loose panel in that order. You’ve been dead since ten past nine. They’d like to know whose fault it was.",
    answers: [
      [
        "“Mine.” It was",
        { crew: 9, ready: 5, mood: -1 },
        "“Good,” said Rask. “Now do it with your eyes shut.” You died at quarter to ten. She said it was a nicer death.",
      ],
      [
        "“Tibby’s.” It was, a bit",
        { tibby: -12, crew: -6, favour: 3 },
        "It’s in her file now. She’s stopped sitting with her back to you.",
        null,
        (c) => c.tibby && !flown(c.o),
      ],
      [
        "“The panel’s.” And show them why",
        { ready: 7, favour: 5, energy: -8, way: "book" },
        "You’d stayed behind and taken it to pieces. The real one has the same bolt. They’ve sent a man, and changed the bolt.",
      ],
    ],
  },
  minister: {
    title: "The minister would like a cow",
    on: "corps",
    text: "The programme needs money, and the minister needs a photograph. He’d like it with an astronaut, in the suit, in a field in his own seat, with a cow. It’s thirty-eight degrees. The suit has no way out. Bridie Strood says that it’s entirely up to you, and stands there.",
    answers: [
      [
        "Do the cow",
        { favour: 12, fame: 6, body: -2 },
        "The cow licked the visor. It’s been on two front pages and a tea towel. The programme got its money, and the minister got the cow’s name wrong.",
      ],
      [
        "Say you’ll do it if he visits the lab too",
        { favour: 6, ready: 2, way: "science" },
        "He came. He asked what the worms were for, and stayed for two hours. He’s asked after one of them since.",
        [
          30,
          { favour: -4 },
          "He couldn’t fit it in. He could fit in the cow. Baxter did the cow.",
        ],
      ],
      [
        "You’re an astronaut, not a rosette",
        { favour: -8, crew: 5, mood: 3 },
        "Bridie nodded, as if you’d told her the time. Baxter did it. He’s got a natural seat.",
      ],
    ],
  },
  seal: {
    title: "Baxter’s left glove",
    on: "corps",
    when: (c) => c.baxter && !c.has("sabotage") && c.o.rank < 2,
    text: "You’re on your own in the suit room. There’s one seat going, and two of you who could have it. Baxter’s suit is on its hook. If the left glove failed its pressure test in the morning, he’d miss the cut. There’s a pin on the bench. Nobody put it there for you. It’s just a pin.",
    answers: [
      [
        "Use the pin",
        {
          favour: 10,
          baxter: -6,
          mood: -5,
          deed: "sabotage",
          then: [["out:sabotage", 19]],
        },
        "It failed in the morning. Baxter looked at the glove for a long time, and then at his own hand. “Bad luck,” you said. You’ve said it to him about once a week since.",
        [
          22,
          { out: true, end: "shame", favour: -40, fame: 10, mood: -20 },
          "There’s a camera in the suit room. It’s for the suits. They played it to you, with the sound off, and Bridie Strood held out her hand for the pass.",
        ],
      ],
      [
        "Put the pin in the bin",
        { mood: 2, crew: 3 },
        "You went back and took it out of the bin, and put it in a different bin. Then you went home.",
      ],
      [
        "Check his glove for him. It’s on the list",
        { baxter: 12, ready: 3, way: "book" },
        "There was a split in the thumb already. You wrote it up. Baxter found you at lunch. He didn’t say anything clever, and it seemed to hurt.",
      ],
    ],
  },
  deal: {
    title: "Baxter has an idea",
    on: "corps",
    when: (c) => c.baxter && c.o.rank < 2,
    text: "Baxter’s bought you a coffee, which he’s never done. There are two seats coming, and the crew office asks everybody what they think of everybody. He’ll say you’re steady if you’ll say he’s humble.",
    answers: [
      [
        "Shake on it",
        { favour: 9, baxter: 8, crew: -4 },
        "You wrote “humble”. You had to look at a wall while you did it. He wrote “steady”, and underlined it, and it’s bothered you ever since.",
      ],
      [
        "Shake on it, and then tell the truth",
        { favour: 3, baxter: -20, mood: 2 },
        "You wrote that he’s vain, tireless and very good in a fire. He’d kept his word. He read yours out loud, at lunch, to everybody, up to “vain”.",
      ],
      [
        "Drink the coffee and say no",
        { baxter: 3, crew: 4 },
        "“Worth asking,” he said. He’d asked four people. He’d run out of coffee money.",
      ],
    ],
  },
  toilet: {
    title: "Rask’s examination",
    on: "corps",
    when: (c) => !flown(c.o),
    text: "Solveig Rask gives one exam. She wheels it in on a trolley. It’s the toilet from the station, in ninety-four pieces, in a box. “The stars will still be there,” she says. “This won’t.” There’s no time limit. She’s brought a crossword.",
    answers: [
      [
        "Do it from the manual",
        { ready: 9, energy: -8, way: "book" },
        "It took nine hours. There was one piece left over. She held it up. “That’s from my bicycle,” she said, and passed you.",
      ],
      [
        "Do it by feel, with the lights off, because that’s when it breaks",
        { ready: 12, energy: -14, crew: 4 },
        "She put the crossword down at about hour six. That’s never happened. She’s started calling you “plumber”, and you’ve noticed that you like it.",
      ],
      [
        "Say you’ll be going up as a scientist",
        { ready: -2, crew: -8 },
        "“Everybody goes,” said Rask.",
      ],
    ],
  },
  worms: {
    title: "Four hundred worms",
    on: "corps",
    text: "You’re to look after an experiment: four hundred worms, in a box, going up on a cargo flight. Do they grow old faster up there? Nobody knows. It could matter to anybody who’s ever going to be old. The box has to be kept at twenty degrees and spoken to calmly. You’re told the second part’s optional.",
    answers: [
      [
        "Learn all of it",
        { ready: 6, energy: -10, skill: 5, way: "science" },
        "You know the worms now. You’ve given a talk about them, and a woman at the back cried. She’d been a worm person for thirty years, and nobody had ever asked.",
      ],
      [
        "Keep them alive and get on",
        { ready: 3, favour: 2 },
        "Three hundred and ninety-eight made it. You’ve written to the other two, in a way. It’s in the log.",
      ],
      [
        "Name one after the minister",
        { fame: 5, favour: -3, mood: 5 },
        "He was the first to go. It made page four.",
      ],
    ],
  },
  profile: {
    title: "Four pages, with a photograph",
    on: "corps",
    text: "Yolande Crisp from the Evening Dispatch wants to write about you. She’s good. She’s already got your school reports. She’d like “the real story”, and she’ll pay for anything about the others that isn’t in the press pack. You’ve got quite a lot that isn’t in the press pack.",
    answers: [
      [
        "Tell her about you, and only you",
        { fame: 9, mood: 2 },
        (c) =>
          `It’s a kind piece. She’s used the school photograph. ${c.parent ? `${c.parent} bought eleven copies, and then the shop ran out.` : "You bought one copy, and hid it, and then showed people where."}`,
      ],
      [
        "Sell her the one about Tibby and the water",
        {
          cash: 6000,
          fame: 6,
          tibby: -40,
          crew: -14,
          deed: "sold",
          then: [["out:sold", 20]],
        },
        "“SPACE GIRL CAN’T SWIM.” Yolande kept your name out of it. Tibby asked everybody in turn whether it was them. When it was your turn, she’d already stopped asking as if she wanted to know.",
        null,
        (c) => c.tibby && !flown(c.o),
      ],
      [
        "Talk about the worms for two hours",
        { ready: 1, favour: 4, way: "science" },
        "She ran it. There wasn’t a word about you in it. Bridie Strood’s had it framed.",
      ],
    ],
  },
  delay: {
    title: "Spring has been moved",
    on: "corps",
    text: "There’s a crack in a fuel tank as long as your finger. Nobody goes anywhere for a year. Bridie Strood reads it out off a card. People have missed weddings for this. Somebody asks if it’s a big finger.",
    answers: [
      [
        "Use the year",
        { ready: 9, body: 4, energy: -10 },
        "You learned to fly a helicopter, to darn, and to say “the valve is on fire” in five languages. You’ve used the darning.",
      ],
      [
        "Use the year at home",
        { peer: 10, kids: 8, mood: 5, favour: -3 },
        (c) =>
          c.near
            ? `You and ${c.near} painted the hall. You talked about things that weren’t rockets. It took you until about March to find some.`
            : c.kids
              ? `You were at every single thing that ${c.kids} did. By June you were being asked if you had a job.`
              : `You were home by six for a year. ${c.friend} had forgotten that you don’t like olives.`,
      ],
      [
        "Find out who knew about the crack",
        { favour: -8, crew: 8, deed: "crack" },
        "Everybody had known. There’d been a memo. It had a coffee ring on it, and a tick. Now it’s pinned to the board, and nobody can think who did that.",
      ],
    ],
  },
  cut: {
    title: "Five chairs",
    on: "corps",
    when: (c) => c.o.crew >= 30 && s65(c.s.age),
    text: "The new budget’s come, and there are six of you and money for five. The Office would rather not choose. It’s asked you all to have “a conversation”. You’re in a room with six chairs, and somebody from finance is taking one away, quietly, while you talk.",
    answers: [
      [
        "Say that you’ll all take less",
        { cash: -2500, crew: 14, favour: -2 },
        "It took an hour, and then everybody had signed. It costs you about two and a half thousand dollars. The man from finance brought the chair back in, and stayed for the biscuits.",
      ],
      [
        "Make the case for you",
        { crew: -10, favour: 6, energy: -8 },
        "You were very good. You went third, and you’d brought a chart. Somebody called Neville, whom you’ve never mentioned, went home and didn’t come back.",
      ],
      [
        "Say nothing, and look at your knees",
        { crew: -5, mood: -4 },
        "It was Neville. He’d been looking at his knees too. He’d just looked at them later than you.",
      ],
    ],
  },
  mattress: {
    title: "The astronaut’s mattress",
    on: "corps",
    when: (c) => c.o.fame >= 12,
    text: "Nimbus Beds would like you to say that you sleep on one. It’s nine thousand dollars. You don’t sleep on one. The contract says “endorse”, and it also says “weightless” eleven times.",
    answers: [
      [
        "Take the money",
        { cash: 9000, favour: -8, fame: 6 },
        "You’re on the side of a bus, lying down. The bus goes past the Office twice an hour.",
      ],
      [
        "Take the mattress",
        { mood: 5, body: 3 },
        "It’s a very good mattress. You’ve told nobody, which was the difficult part of the deal.",
      ],
      [
        "Send it back with the corrections in red",
        { favour: 4, mood: 2, way: "book" },
        "There were nineteen. They’ve asked if you do that for a living.",
      ],
    ],
  },
  tibbyquits: {
    title: "Tibby’s bag",
    on: "corps",
    when: (c) => c.tibby && !flown(c.o) && c.o.tibby >= 35,
    text: "Tibby’s in the corridor with her bag packed. She rang her dad, and he asked when she was going up, and she couldn’t say. She’s been here for years. “I’m not brave,” she says. “I’m only punctual.” She’d like you to tell her what to do. She’d really do it.",
    answers: [
      [
        "“Unpack.”",
        { tibby: 14, crew: 5, deed: "unpack" },
        "She did, and so slowly that you had to help. There were three jumpers and a brick. She’s been carrying the brick for her arms.",
      ],
      [
        "“Go. You’re allowed to have a life.”",
        { gone: "tibby", tibby: 10, mood: -3, then: [["tibbywedding", 4]] },
        "She hugged you, and then the vending machine. She’s going to teach. She still sends you anything she sees with a planet on it, including pants.",
      ],
      [
        "“I can’t decide that for you.”",
        { tibby: -4 },
        "“No,” she said. She stood there for a bit. Then she went and got her numbered cup back out of the bag.",
      ],
    ],
  },
  wall: {
    title: "The names in the corridor",
    on: "corps",
    text: "There’s a wall by the lifts with nine names on it. You’ve walked past it every day. Today there’s a man in a good coat, straightening the third one. His wife’s been up there for twenty-six years. “They always hang her crooked,” he says. “She’d have said that was accurate.”",
    answers: [
      [
        "Ask him what she was like",
        { crew: 6, mood: 4, energy: -4 },
        "She cheated at cards. She was frightened of geese. He stood there for an hour. Nobody had asked him in years, he said. They always asked what happened.",
      ],
      [
        "Ask him if he’d do it again",
        { mood: -3, peer: 4 },
        "“Me? I didn’t do it the first time,” he said. “I only stood there.”",
      ],
      [
        "Read her report, all of it, tonight",
        { ready: 7, mood: -5, way: "book" },
        "It was a four-cent washer. You’ve started checking washers. You’re checking the ones on your own bath.",
      ],
    ],
  },
  whatif: {
    title: "The form with the box for next of kin",
    on: "corps",
    when: (c) => !!c.near,
    text: (c) =>
      `${c.near} has found the form. It wants to know who to ring first, and at what time of night it would be all right to ring. “So that’s a thing they’ve thought about,” ${c.near} says. The dinner’s getting cold. It was a good one.`,
    answers: [
      [
        "Talk about it, until it’s all been said",
        { peer: 14, energy: -8, mood: -1 },
        (c) =>
          `It took until two. You’ve agreed on some things. ${c.near} wants to be rung at any hour, and would like it to be you that rings.`,
      ],
      [
        "Say that it’s safer than driving",
        { peer: -8 },
        (c) =>
          `${c.near} looked it up. It isn’t. You’ve been driven to work ever since, at twenty.`,
      ],
      [
        "Offer to give it up",
        { peer: 10, mood: -4, favour: -4 },
        (c) =>
          `${c.near} thought about it for a whole day. “No,” they said. “You’d look at me the way you look at the weather.”`,
      ],
    ],
  },
  school: {
    title: "What my grown-up does",
    on: "corps",
    when: (c) => !!c.kid(4, 11),
    text: (c) =>
      `${c.kid(4, 11)} has to give a talk at school about what you do. They’ve written it already. It says that you work in a carpet shop, that you’re sick on Tuesdays, and that you might be going away but nobody will say when. There’s a drawing. You’re very small in it.`,
    answers: [
      [
        "Go in with them, in the suit",
        { kids: 12, fame: 3, energy: -8 },
        "Thirty children wanted to know one thing. You drew them a diagram of the toilet. The teacher asked if she could keep it.",
      ],
      [
        "Say it’s perfect as it is",
        { kids: 8, mood: 4 },
        (c) =>
          `${c.kid(4, 11)} got a star for “honesty”. The drawing’s on the fridge. You’ve measured yourself in it. You’re half the height of the dog, and you haven’t got a dog.`,
        null,
        (c) => !c.s.pets?.length,
      ],
      [
        "Say it’s perfect as it is, and mean the drawing",
        { kids: 8, mood: 4 },
        (c) =>
          `${c.kid(4, 11)} got a star for “honesty”. The drawing’s on the fridge.`,
        null,
        (c) => !!c.s.pets?.length,
      ],
      [
        "Correct the spelling",
        { kids: -6 },
        "It was mostly fine. “Astronort” is how it’ll be spelled in your house for good, though not to you.",
      ],
    ],
  },
  parentproud: {
    title: "Something for the neighbours",
    on: "corps",
    when: (c) => !!c.parent && c.o.rank === 0,
    text: (c) =>
      `${c.parent} has told everybody. ${c.parent} has told the dentist. There’s a cake shaped like a rocket, and it’s fallen over, so now it’s shaped like an accident. In the kitchen, with the tap on, ${c.parent} asks you not to go.`,
    answers: [
      [
        "“I might never get picked.”",
        { mum: 6, mood: -1 },
        (c) =>
          `“That’s true,” said ${c.parent}, and looked so pleased that you ate two slices of the accident.`,
      ],
      [
        "“I have to, if they ask.”",
        { mum: 3, ready: 2 },
        (c) =>
          `${c.parent} turned the tap off. “You were like this about the high board.” You’d forgotten the high board. You’d broken your wrist.`,
      ],
      [
        "Eat some cake",
        { mum: -2, mood: 2 },
        "It was lemon. Neither of you mentioned it again, all day, very loudly.",
      ],
    ],
  },
  ground: {
    title: "Dr Arai puts the crackers down",
    when: (c) => c.o.post === "corps",
    text: "She’s never put the crackers down before. She’s got two charts side by side, yours and yours. “It’s not one thing,” she says. “It’s all of it, a bit.” She can’t sign you off to fly. She’s taken her glasses off to say it, so that she doesn’t have to see it land.",
    answers: [
      [
        "Hand her the pass, and go",
        { end: "grounded", mood: -14 },
        "She walked you to the door. She’d put the rest of the packet in your pocket. You found it in August.",
      ],
      [
        "Ask for a desk, and a headset",
        { post: "control", mood: -4, crew: 6 },
        "You talk to them now. They say that they can always tell when it’s you. You leave gaps in the right places.",
      ],
      [
        "Ask for six months, and no days off",
        { body: 14, energy: -25, mood: -2 },
        "You did it all. You did the boring ones twice. In the spring she looked at the two charts, and ate a cracker, and didn’t say anything, and signed.",
        [
          45,
          { end: "grounded", mood: -18 },
          "You did it all, and it was the same chart. “You gave it a proper go,” said Dr Arai. She’d signed the other form already. She’d done it in the car.",
        ],
      ],
    ],
  },
  lastlist: {
    title: "A list with an age on it",
    when: (c) => c.o.post === "corps",
    text: (c) =>
      `They don’t send anybody over ${lastFlight - 1}. It’s always been on the wall, by the good toilet, and you’ve always stood slightly in front of it. Bridie Strood’s asked you to come in, and she’s put out the chair with arms. ${flown(c.o) ? "“You went,” she says. “I’d like you to remember that most of them don’t.”" : "“I couldn’t tell you which of you wouldn’t go,” she says. “I did say. I’m sorry that it’s you.”"}`,
    answers: [
      [
        "Hang up the suit",
        { end: "hung", mood: 4 },
        "It’s on the hook, with your name. You did up the zip, so it wouldn’t look empty. It looks as if somebody’s in there, thinking.",
        null,
        (c) => flown(c.o),
      ],
      [
        "Take the clock, and go",
        { end: "nearly", mood: -8 },
        "They gave you a clock. You’re told that it’s been up. You’ve put it in the hall, and it loses a minute a week, and you like it for that.",
        null,
        (c) => !flown(c.o),
      ],
      [
        "Ask for a headset. You’ll talk to whoever goes",
        { post: "control", crew: 8, mood: 2 },
        (c) =>
          `The fourth row, on the left. It squeaks. ${flown(c.o) ? "“Is it how you remember it?” they ask you, from the window. You tell them that it’s bluer." : "You know every switch they’re reaching for. You say it a second before they do, very quietly, with your hand over the microphone."}`,
      ],
    ],
  },
  list: {
    title: "The list on the door",
    when: (c) => c.o.post === "corps" && c.o.seat !== undefined,
    text: (c) =>
      `It’s one sheet of paper, on Bridie Strood’s door, at the height of Bridie Strood. ${flown(c.o) ? "You’re on it again." : "You’re on it."} You read it four times, in case it was somebody else with your name. ${c.baxter ? "Baxter’s reading it over your shoulder. He smells of mint. " : ""}“Congratulations,” somebody says, and it might have been you.`,
    answers: [
      [
        (c) =>
          c.near
            ? `Run home and tell ${c.near}`
            : `Ring ${c.friend} from the stairs`,
        { peer: 8, friend: 6, mood: 10 },
        (c) =>
          c.near
            ? `${c.near} knew from the sound of the key. They’d bought a bottle, years ago. It had gone off. You drank it.`
            : `${c.friend} screamed so loudly that a man on the stairs asked if you’d been hurt.`,
      ],
      [
        "Go and find the ones who aren’t on it",
        { crew: 12, mood: 5, way: "crew" },
        "They were in the canteen, being fine. You bought the chips. Nobody mentioned it, and then somebody did, and you all had a go of being on the list.",
      ],
      [
        "Go to the simulator, and start at page one",
        { ready: 10, energy: -10, mood: 4, way: "book" },
        "You died twice before lunch. It was the best morning you’d ever had.",
      ],
    ],
  },
  bumped: {
    title: "The list, without you",
    when: (c) => c.o.post === "corps" && c.o.seat === undefined,
    text: (c) =>
      `It’s one sheet of paper, and you’re at the bottom of it, under a line. That means “backup”. ${c.baxter ? "Baxter’s above the line. " : ""}You’ll do everything they do. You’ll have the haircut. Then on the morning you’ll wave. Somebody’s got to be ready in case one of them gets a cold. You’ve started standing quite near them, with the window open.`,
    answers: [
      [
        "Be the best backup there’s ever been",
        { favour: 12, ready: 8, crew: 6, energy: -12 },
        "Nobody got a cold. You carried their bags to the bus. Bridie Strood saw you do it, and she sees very little that she doesn’t file.",
      ],
      [
        "Ask Bridie Strood why",
        { favour: 3, mood: -2 },
        "“They were better,” she said. “Slightly.” She let you have the word “slightly” to take home.",
      ],
      [
        "Go to the pub, and be found there",
        { mood: 3, favour: -8, friend: 6 },
        (c) =>
          `${c.friend} came and got you. You’d been explaining gravity to a fruit machine.`,
      ],
    ],
  },
};
function s65(age: number) {
  return age < 63;
}
