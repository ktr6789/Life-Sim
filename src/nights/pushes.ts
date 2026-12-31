import type { Scene } from "./scenes";
import type { Rule } from "./state";

// Every rule gets leaned on. You can keep it, bend it once, cross it out, or be glad you wrote it.
type Push = {
  title: string;
  asks: [string, string];
  keep: [label: string, lines: [string, string]];
  bend: [label: string, line: string, cash: number];
  cross: string;
  after: Scene;
  missing: { title: string; text: string; write: string; leave: string };
};
export const pushes: Record<Rule, Push> = {
  face: {
    title: "Just your chin",
    asks: [
      "A brochure would like to use your photograph. Not all of it. “Just the chin,” says the man. He’s got the money in his hand. He’s holding it at chin height.",
      "Somebody’s offered you a good deal more to say your real first name. He says it’s only a word. He’s willing to guess. He’s bought a book of baby names.",
    ],
    keep: [
      "Say no. The chin’s attached",
      [
        "He used a picture of a lamp in the end. It’s done very well. People ask for the lamp.",
        "He got as far as the Fs. You said good night, in both senses.",
      ],
    ],
    bend: [
      "Let them have it, once",
      "It was a good photograph. That was what worried you.",
      1800,
    ],
    cross:
      "You crossed it off the list. You’ve got your own name again, and so has everybody.",
    after: {
      title: "I know that chin",
      due: true,
      text: "A woman at the bus stop has been looking at you for four stops. “I’m sorry,” she says. “I know you from somewhere.” She looks at your chin. You can see it arriving.",
      answers: [
        [
          "Say you get that a lot",
          { heat: 14 },
          "“No,” she said, “it’ll come to me.” She got off at your stop.",
        ],
        [
          "Tell her, quietly, and ask her not to pass it on",
          { heat: 5, mood: 3 },
          "She thought about it. “My son’s in insurance,” she said. “He doesn’t tell people either.”",
        ],
        [
          "Pay to have the picture taken down",
          { cash: -600, heat: -8 },
          "They took it down. They’ve sent you a feedback form.",
        ],
      ],
    },
    missing: {
      title: "Somebody’s phone",
      text: "A phone comes up at the back, with its little light on. It goes down again when you look. You’ve never said anything about faces, so nobody’s stopped him.",
      write:
        "It’s on the fridge now, in capitals. Somebody has drawn a face under it with a line through.",
      leave:
        "He said he was checking the time. It took him about nine photographs.",
    },
  },
  home: {
    title: "It’s only round the corner",
    asks: [
      "He’d pay twice as much not to have to go across town. He says it’d be easier for both of you. He says he’d take his shoes off.",
      "The boiler’s gone at work. “You’ve got a flat,” somebody says. It’s said nicely. Everybody looks at you as though you were a radiator.",
    ],
    keep: [
      "Say no. That’s where you live",
      [
        "He went home with his shoes on. You sat in your own kitchen, and nobody else was in it.",
        "You all wore coats. Somebody brought a kettle. It was the best night of the winter.",
      ],
    ],
    bend: [
      "Just this once",
      "It went fine. Afterwards you moved the sofa a bit, so that it would be a different room.",
      1400,
    ],
    cross:
      "You crossed it off. You’ve started going out, when you want to be in.",
    after: {
      title: "Somebody rang the bell",
      due: true,
      text: "It’s a Sunday morning, and there’s somebody at your door who’s only been here once. He’s not angry. He was passing. You live at the end of a road that doesn’t go anywhere.",
      answers: [
        [
          "Tell him through the door that he can’t come here",
          { strain: 10, mood: -4 },
          "He said he understood. He stood there for a while, understanding.",
        ],
        [
          "Get the lock changed, and a chain",
          { cash: -450, strain: 3 },
          "The locksmith did it in ten minutes. He didn’t ask why. He showed you twice how the chain works.",
        ],
        [
          "Have two colleagues round for breakfast, loudly",
          { mates: 8, strain: -2 },
          "Ludmila answered the door with a rolling pin. She’d been making pastry, but he wasn’t to know.",
        ],
      ],
    },
    missing: {
      title: "Whose dressing gown?",
      text: "You’ve had work in the house again. This morning you made toast, and had to think about whose kitchen it was. There’s a stranger’s umbrella in the hall.",
      write:
        "You wrote it down and put the umbrella out for the bin men. They’ve been using it.",
      leave: "You kept the umbrella. It’s a good one. It isn’t yours.",
    },
  },
  sober: {
    title: "He’s only had two",
    asks: [
      "He’s paid in advance and he’s only had two. He holds up two fingers to show you. It takes him a moment to find the second.",
      "It’s somebody’s birthday, and there’s a tray. “You can’t toast her with water,” they say. You can. You’ve got the water. They’re all waiting.",
    ],
    keep: [
      "Send him home, and give the money back",
      [
        "You got him a taxi. He told the driver that you were the only honest person in the town. Then he was sick in a hat.",
        "You toasted her with the water. Later you were the only one who could find the door.",
      ],
    ],
    bend: [
      "Let it go this time",
      "Nothing happened. You were listening for it the whole time, though, and you’d rather have been paid for that.",
      900,
    ],
    cross: "You crossed it off. It’s easier. That’s what’s wrong with it.",
    after: {
      title: "About the other night",
      due: true,
      text: "He’s written you a letter to say sorry. It’s three pages. He can’t remember what for, and he’d be grateful if you’d tell him.",
      answers: [
        [
          "Tell him, in one line",
          { strain: -4, mood: 2 },
          "He wrote back in one line too. He’s stopped. He sends a card every year with the number of months in it.",
        ],
        [
          "Tell him not to write again",
          { strain: 3 },
          "He wrote to say that he wouldn’t.",
        ],
        [
          "Tell the others, so nobody else books him",
          { mates: 9, name: -2 },
          "It went round by lunch. It turns out he’d written the same letter to four of you.",
        ],
      ],
    },
    missing: {
      title: "Glass in hand",
      text: "Somebody always buys you a drink. It’d be rude not to. You’ve worked out that you’ve not had a night without one since the clocks changed.",
      write:
        "You wrote it down. The bar does you a ginger beer in the right glass now. Nobody’s noticed, and it’s cost them eleven dollars a go.",
      leave: "You had the drink. It was rude not to. It’s getting quite rude.",
    },
  },
  friends: {
    title: "I didn’t know you did this",
    asks: [
      "It’s somebody you know. They’ve got your sister-in-law’s laugh, because they’re married to it. They’d heard there was somebody good. They’ve gone a sort of brick colour. “We could just,” they say.",
      "An old neighbour’s found the number. He’s delighted. He knew you when you had a paper round. He’d pay extra, for old times’ sake.",
    ],
    keep: [
      "Say you never saw each other",
      [
        "They thanked you, and shook your hand for some reason. At the next barbecue they passed you the salad as though it might go off.",
        "You told him no. He asked if you still did the papers.",
      ],
    ],
    bend: [
      "Take the booking",
      "It was all perfectly pleasant. You’ll never be able to go to that barbecue again.",
      1100,
    ],
    cross:
      "You crossed it off. It’s a small town. It was going to be a short list.",
    after: {
      title: "Somebody’s been talking",
      due: true,
      text: "They promised, and they meant it, and then they had a wedding to go to with a free bar. Your friend has rung to tell you before anybody else does.",
      answers: [
        [
          "Laugh, and say who else was there",
          { heat: 8, friend: 4 },
          "There was a silence, and then the best laugh you’ve had in a year.",
        ],
        [
          "Deny it",
          { heat: 16, friend: -6 },
          "You said it was somebody who looked like you. Now there’s two of you, and they both do it.",
        ],
        [
          "Tell your friend everything",
          { tells: ["friend", "told", 8], heat: 4 },
          "You told the whole thing from the beginning. It took a pot of tea, and then another.",
        ],
      ],
    },
    missing: {
      title: "Third row, left",
      text: "There’s a face in the third row that you’ve seen in a different light. It’s a dentist’s light. He’s seen you as well. You’re both thinking about next Tuesday at ten past four.",
      write:
        "You wrote it down. You’ve changed dentist. He sent you a very kind card.",
      leave:
        "He did the filling. Neither of you said a word, and one of you couldn’t.",
    },
  },
  gifts: {
    title: "It’s only a watch",
    asks: [
      "He’s bought you a watch. It’s a very good one. “No strings,” he says. He’s had your initials put on it. They’re the right initials. You’ve never told him those.",
      "He’s noticed your car’s got a rattle. He knows a man. It’d be no trouble, and you wouldn’t have to do anything at all, only remember who’d sorted it.",
    ],
    keep: [
      "Give it back",
      [
        "He looked at it in his hand for a while. He’s wearing it now. It says the wrong initials every time he checks the hour.",
        "You drove home, rattling, and you owed nobody a thing.",
      ],
    ],
    bend: [
      "Say thank you, this once",
      "You sold it by the weekend. He asks what time it is, every time he sees you.",
      2400,
    ],
    cross:
      "You crossed it off. You’ve got a nice coat, a kettle, and four people who think they know you.",
    after: {
      title: "After all I’ve done",
      due: true,
      text: "He’d like you to come away for a weekend. When you say no, he says, “After everything I’ve done.” He’s made a list of everything he’s done. He’s got it with him. There’s a column for petrol.",
      answers: [
        [
          "Pay back the whole list",
          { cash: -2400, strain: -4 },
          "You paid it, with the petrol. He’d nothing to hold after that. He stood there holding nothing.",
        ],
        [
          "Tell him that presents aren’t wages",
          { strain: 6, name: -4 },
          "He’s been telling people that you’re cold. Two of them have booked you, for a rest.",
        ],
        [
          "Have Ludmila explain it to him",
          { mates: 4, strain: 2 },
          "She talked to him for ten minutes. He came out and apologised to a door.",
        ],
      ],
    },
    missing: {
      title: "The flowers are for you",
      text: "You’ve had flowers every Friday since March. You’ve run out of jugs. The card used to say “from an admirer”. This week it says “from your admirer”.",
      write:
        "You sent them to the hospital. The nurses would like to know who he is, because it’s very regular.",
      leave: "You bought a bigger jug.",
    },
  },
  clock: {
    title: "One more hour",
    asks: [
      "It’s two o’clock, and you’ve got your coat on. There’s a stag party at the door with an envelope. It’s thick. The best man’s dressed as a lobster.",
      "“Stay till four,” they say. “It’s only sleep.” They’ve rounded it up to a number with a comma in it. The last bus is outside, with its doors open.",
    ],
    keep: [
      "Get the bus",
      [
        "You were in bed by half past. You heard about the lobster on Monday. Everybody heard about the lobster.",
        "You had the whole top deck. A fox was sitting at the lights, waiting for them to change.",
      ],
    ],
    bend: [
      "Take your coat off again",
      "It was worth it, on paper. You had breakfast at five in the afternoon, and put your shoes in the fridge.",
      1300,
    ],
    cross:
      "You crossed it off. You’ve not seen a morning since. You’re told they’re still doing them.",
    after: {
      title: "Which day is it?",
      due: true,
      text: "You wake up, and it’s dark, and you don’t know which end of the day it is. There are eleven missed calls. One’s from yesterday, and is about today.",
      answers: [
        [
          "Take a fortnight off and do nothing",
          { cash: -900, strain: -16 },
          "By the second week you’d started waking up at eight, furious.",
        ],
        [
          "Ring everybody back and say sorry",
          { energy: -10, friend: 6, peer: 6 },
          "You rang all eleven. The ninth was a man about a carpet.",
        ],
        [
          "Go in. It’s nearly time anyway",
          { strain: 12, cash: 500 },
          "You went in. Somebody asked how you were, and you gave the time.",
        ],
      ],
    },
    missing: {
      title: "It’s light",
      text: "You come out, and it’s light. A man’s jogging. He says good morning, and you say good night, and you’re both right, and you both feel sorry for the other one.",
      write:
        "You wrote it down: two o’clock, whatever’s offered. You told Ludmila. She said she’d believe it at ten past.",
      leave: "You walked home against the commuters. It’s like being salmon.",
    },
  },
  told: {
    title: "You needn’t tell anybody",
    asks: [
      "The address has changed, and he’d rather you didn’t mention it. “It’s a bit delicate,” he says. He’s doubled it. It’s eleven at night, and the new address is a farm.",
      "You always ring Ludmila when you get there and when you leave. This one says it spoils the mood. He says there’s no signal, either. He hasn’t looked.",
    ],
    keep: [
      "Say that somebody always knows",
      [
        "He hung up. You told the others about the farm. One of them had been asked as well, and she’d been about to go.",
        "You rang her in front of him. “Good,” said Ludmila’s voice, to the whole room, and it read out the address and his number plate.",
      ],
    ],
    bend: [
      "Go, and don’t say",
      "It was fine. You found out afterwards what your own hands do when it might not be.",
      1900,
    ],
    cross:
      "You crossed it off. Ludmila’s still up at three. She hasn’t said anything. You can see her light from the bus.",
    after: {
      title: "Where were you?",
      due: true,
      text: "Ludmila sat up. She rang two hospitals and a taxi firm. She’s not shouting. She’s put your list from the fridge on the table, turned round to face you.",
      answers: [
        [
          "Say you’re sorry, and mean it",
          { mates: 6, strain: -3 },
          "“I had a friend called Bernice,” she said. She didn’t say anything else about Bernice. You rang her every night after that.",
        ],
        [
          "Say you’re a grown adult",
          { mates: -12, strain: 4 },
          "“So was she,” said Ludmila, and went back to her knitting. It was a while before she looked up.",
        ],
        [
          "Start a list by the phone that everybody signs",
          { energy: -10, mates: 14 },
          "There’s a book now. You sign out and you sign in. Nobody’s been late by more than ten minutes, because Ludmila comes.",
        ],
      ],
    },
    missing: {
      title: "Nobody knew",
      text: "You’d been somewhere last night that you didn’t like the look of. It was nothing, in the end. On the bus home you worked out how long it would have been before anybody missed you. It was the Thursday.",
      write:
        "You wrote it down. Ludmila’s got your key, and you’ve got hers. She’s rung twice to see if it works.",
      leave: "You put it out of your head. It comes back on buses.",
    },
  },
  no: {
    title: "Can I ask why?",
    asks: [
      "You’ve said no. He’d like to know why. He’s being very reasonable about it. He’s been reasonable for forty minutes. He’s drawn a diagram.",
      "“I’m not arguing,” she says. “I only want to understand.” She’s offered more, and then more than that. You’ve got a reason. It’s a good one. It’s none of her business.",
    ],
    keep: [
      "No",
      [
        "He turned the diagram round, in case you’d seen it upside down. No. He folded it up. It’s surprising how short a conversation it is, if you let it be.",
        "You said it again, in the same voice, like a clock. She laughed, and stopped, and booked you for the Thursday.",
      ],
    ],
    bend: [
      "Charge for the hour, and explain",
      "It was still no. You explained why, though, and it took the whole hour, and in the end it was about your mother. You’d like that hour back.",
      1500,
    ],
    cross:
      "You crossed it off. The answer’s still no when it’s no. It just comes with a discussion now, and people have brought notes.",
    after: {
      title: "About your reason",
      due: true,
      text: "“I heard about your reason,” says somebody you’ve never met. “I’ve thought of a way round it.” It’s been passed on. A reason turns out to be a sort of handle.",
      answers: [
        [
          "Take no new bookings for a month",
          { cash: -1100, strain: -6, name: 3 },
          "Business fell off. Then it came back, and it had better manners.",
        ],
        [
          "Write it on the wall, in paint",
          { mates: 8, heat: 2 },
          "It says NO. IT’S A WHOLE SENTENCE. Somebody’s asked who the quotation’s by.",
        ],
        [
          "Charge by the question",
          { cash: 900, strain: 12 },
          "It’s good money. You’ve started leaving the light on when you sleep.",
        ],
      ],
    },
    missing: {
      title: "Reasons",
      text: "You turned something down tonight, and gave a reason, and he had an answer to it. So you gave another. You’d gone through six before you noticed that you were in a debate.",
      write:
        "You wrote it down. No reasons. It’s the shortest rule on the fridge, and it’s taken you the longest.",
      leave: "You won on points. You were there until three.",
    },
  },
};
