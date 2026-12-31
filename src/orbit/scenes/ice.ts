import type { Scene } from "../context";
import { flights } from "../state";

const beard =
  "Pask, the cook, has shaved half of his beard, to have something to look forward to.";
// Fourteen people, one winter and no way out until October.
export const ice: Record<string, Scene> = {
  lastplane: {
    again: true,
    title: "The last plane",
    text: (c) =>
      `It took off an hour ago. You could hear it for eleven minutes, and then you could hear yourself. There are fourteen of you at Halfway Station, and it isn’t halfway to anything. There won’t be another plane until October. ${flights(c.o, "ice").length ? "Gudrun Thule, who runs it, hands you the same mug as last time. She’s written your name on it. Everybody’s looked at that." : "Gudrun Thule, who runs it, is handing out mugs. “One each,” she says. “If you break it, you’ll be drinking out of a jug until spring. I’m not being funny. There’s a jug.”"} The sun’s got three weeks left in it.`,
    answers: [
      [
        "Go outside and watch the sun, every day it’s there",
        { mood: 6, work: 3 },
        (c) =>
          flights(c.o, "ice").length
            ? "You knew where to stand this time. You saved a place for the new ones, on the roof, and didn’t tell them what they were looking at until it had gone."
            : "It got lower and lower, like somebody leaving a party. On the last day it was a red line, and then all fourteen of you were standing on a roof, looking at where it had been.",
      ],
      [
        "Learn where everything is, with your eyes shut",
        { ready: 9, wear: -6, way: "book" },
        (c) =>
          flights(c.o, "ice").length
            ? "They’d moved the food. It’s sixty-one steps now. You’ve got the whole place in your feet."
            : "You counted the steps to the fuel, the food and the other hut. In June, when the lights went, you were the only person who got to the toilet.",
      ],
      [
        "Learn who everybody is",
        { crew: 10, way: "crew" },
        (c) =>
          flights(c.o, "ice").length
            ? "You did it by their boots this year. You can tell who’s coming down a corridor, and what sort of day they’ve had."
            : "By the end of the week you knew who snored, who prayed, who was running away and from what. It’s most of them. It’s mostly a Martin.",
      ],
    ],
  },
  mug: {
    title: "The matter of the mug",
    on: "ice",
    text: "Somebody’s using your mug. It’s Nan Crisp, who looks after the engines. She says that it’s hers. It’s got a chip where yours has a chip. It’s the middle of June, it’s sixty below, and there are thirteen people in the room, and every one of them has gone very still and very interested.",
    answers: [
      [
        "Let her have it",
        { mood: -3, crew: 6 },
        "You’ve been drinking out of the jug. You’re fine. You’ve told everybody how fine you are. In September you found your own mug, behind the flour.",
      ],
      [
        "Take it back in the night",
        { crew: -10, mood: 4 },
        "She took it back the next night. It went on for nine weeks. By the end, neither of you was sleeping, and you’d both got rather good at it, and you missed it when it stopped.",
      ],
      [
        "Demand a trial",
        { crew: 10, mood: 7 },
        "Gudrun Thule was the judge, in a towel. There were witnesses. The mug was Exhibit A. It took eleven days, and it’s the best eleven days that anybody can remember. The mug was found guilty.",
      ],
    ],
  },
  cook: {
    title: "Pask has stopped",
    on: "ice",
    text: "The cook’s on strike. Somebody said that the soup was “samey”. It’s the only soup. He’s shut the hatch and he’s in there, frying something, and it smells wonderful, and it’s for one.",
    answers: [
      [
        "Find out who said it, and make them say sorry",
        { crew: 5, mood: 2 },
        "It was Gudrun Thule. She did it through the hatch, in front of everybody, in a small voice. There were pancakes.",
      ],
      [
        "Cook, yourself, for fourteen",
        { energy: -14, crew: 10 },
        "You did a pie. Nobody spoke for a minute. Then the hatch opened, and Pask leaned out, and looked at the pie, and was back at work by six.",
      ],
      [
        "Eat dry biscuits, and wait",
        { body: -5, crew: -3, ready: 3 },
        "It was eight days. He came out because he’d run out of people to be angry in front of.",
      ],
    ],
  },
  engine: {
    title: "The noise that stopped",
    on: "ice",
    text: "There’s a hum here that you only hear when it isn’t there. You all woke up at once. It’s ten past three, and it’s dark, and it’s sixty-four below on the other side of a wall as thick as a book. Nan Crisp’s already got her boots on. You’ve got about five hours of warm.",
    answers: [
      [
        "Hold the torch, and do what Nan tells you",
        { wear: -10, crew: 8, energy: -10 },
        "She took it to pieces with her bare hands, because the gloves wouldn’t fit. You warmed her fingers in your armpits, one hand at a time. It’s not a thing that you’d put in a letter. It started at seven.",
      ],
      [
        "Go across to the other hut for the spare",
        { wear: -16, fame: 3, ready: 5 },
        "It’s ninety metres. You counted the steps, on a rope, in the dark, with the wind trying to have a word. You came back with it on a sledge, and nobody would let you take your own hat off.",
        [
          (c) => Math.max(8, 28 - Math.round(c.o.ready / 5)),
          { body: -18, wear: 4, mood: -6, mark: "rough" },
          "It’s ninety metres. You did about two hundred. They found you holding on to a flagpole and explaining something to it. You’ve got nine toes, and a story about nine toes.",
        ],
      ],
      [
        "Put everybody in one room and burn the chairs",
        { wear: 12, crew: 10, mood: 3, way: "crew" },
        "Fourteen of you, in a heap, for two days. People told the truth. Somebody proposed. Nan got it going on the Thursday, and nobody got up.",
      ],
    ],
  },
  walkout: {
    title: "Martin has gone for a walk",
    on: "ice",
    text: "One of the Martins isn’t in his bunk. His coat’s gone, and his good boots haven’t. He had a letter on the last plane, and he only opened it on Sunday. It’s the middle of the night, and it’s been the middle of the night for five weeks. There’s one line of footprints, and it’s filling in.",
    answers: [
      [
        "Go after him, on a rope",
        { crew: 14, energy: -15, mood: 4, deed: "martin" },
        "He was at the end of it, by about a metre. He was looking at the sky. It was green, and moving about. “She’s kept the dog,” he said. You looked at it with him for as long as you could feel your face, and then you brought him in.",
        [
          (c) => Math.max(10, 32 - Math.round(c.o.ready / 5)),
          { mood: -22, body: -10, mark: "bad", then: [["martinbox", 1]] },
          "You got to the end of the rope. You shouted from there until your voice went. In the morning, which looked the same, he was forty metres further on. He’s in the store shed until October. You all walk round the other way.",
        ],
      ],
      [
        "Turn on every light and sound the siren",
        { crew: 5, wear: 4, way: "book" },
        "It’s in the manual. He walked back in at five, white all over, and very cross about the noise. He’s never said what he was going to do. He’s asked to be put on breakfasts.",
        [
          18,
          { mood: -18, mark: "bad", then: [["martinbox", 1]] },
          "It’s in the manual. You stood under it all night, with your mug. They found him in the morning, facing the lights. He’d been on his way back.",
        ],
      ],
    ],
  },
  tooth: {
    title: "The tooth",
    on: "ice",
    text: "It’s been going since Tuesday, at the back. There’s no dentist until October. There’s a book, a pair of pliers and Nan Crisp, who’s done a gearbox. The doctor’s offered to hold the book.",
    answers: [
      [
        "Do it",
        { body: 3, crew: 6, energy: -8 },
        "It took forty minutes and nine people. Nan’s got it on a chain. She says it had “good compression”.",
      ],
      [
        "Wait for October",
        { body: -9, mood: -8 },
        "You’ve been to some places, this winter, and you’ve been to all of them with that tooth. It stopped in September, by itself, which the doctor didn’t like at all.",
      ],
      [
        "Trade the last of your whisky for the good painkillers",
        { mood: 3, body: -2 },
        "You were very happy for four days. You’ve written an opera. It’s about the tooth.",
      ],
    ],
  },
  core: {
    title: "Four hundred thousand years",
    on: "ice",
    text: "It’s a stick of ice as long as your leg, from three kilometres down. There are bubbles in it. That’s air from before there was anybody. You’re the one who’s got to slice it. It’s slow, and it’s cold, and nobody will know if you do every tenth one and make up the rest.",
    answers: [
      [
        "Slice every one",
        { work: 18, energy: -14, way: "science" },
        "Eleven hundred slices. There’s a line in there that’s one bad summer, and it’s older than fire. You’re the only one who’s seen it. You’ve put your finger next to it, and not on.",
      ],
      [
        "Make up the rest",
        { work: 10, mood: -2, deed: "slices", then: [["out:slices", 16]] },
        "It’s a very smooth graph. Everybody’s said how smooth it is.",
      ],
      [
        "Put a bit in your drink",
        { mood: 9, crew: 8, work: -3 },
        "It fizzed. It was air that a mammoth hadn’t got round to. Everybody listened to their glass. Gudrun Thule wrote it up as “sampling”.",
      ],
    ],
  },
  letter: {
    title: "News from up there",
    on: "ice",
    when: (c) => !!c.peer || !!c.kids,
    text: (c) =>
      c.peer
        ? `There’s a phone, for ten minutes on a Sunday, with thirteen people behind you in the corridor, reading the fire notice. ${c.peer} says that it’s been a bit much, actually. ${c.peer} says it as if they’d been practising it on somebody else. “I’m not saying anything,” says ${c.peer}. “I’m only saying.” There are four minutes left.`
        : `There’s a phone, for ten minutes on a Sunday, with thirteen people behind you in the corridor, reading the fire notice. ${c.kids} ${c.many ? "have" : "has"} stopped asking when you’re back. ${c.friend} told you. “They’re all right,” said ${c.friend}. “That’s sort of what I mean.” There are four minutes left.`,
    answers: [
      [
        "Say the thing you’d say if there weren’t thirteen people",
        { peer: 14, kids: 8, crew: 4, mood: 2 },
        "You said it. There was a pause. Behind you, thirteen people were reading a fire notice as hard as they could. Pask blew his nose.",
      ],
      [
        "Say that it’s a bad line",
        { peer: -14, kids: -6, mood: -5 },
        "It was a very good line. You both listened to how good it was.",
      ],
      [
        "Buy everybody else’s minutes, with chocolate",
        { cash: -300, peer: 18, kids: 12, mood: 4 },
        "You had an hour and fifty minutes. It cost you all of your chocolate, your spare boots and a debt to Pask. You talked about nothing much, for most of it, which is what there hadn’t been.",
      ],
    ],
  },
  midwinter: {
    title: "The twenty-first of June",
    on: "ice",
    text: `It’s the middle. There’s a dinner, with a cloth. Everybody’s made somebody a present out of what there is. You drew Nan Crisp’s name out of the hat in April. You’ve got a spoon, some wire and a chess piece. ${beard}`,
    answers: [
      [
        "Make her something she’ll keep",
        { energy: -10, crew: 12, mood: 5 },
        "It’s a very small engine. It goes round if you blow on it. She looked at it, and she looked at you, and she went and stood in the store cupboard for a while.",
      ],
      [
        "Give her back the mug",
        { crew: 10, mood: 6 },
        "You’d wrapped it. She’d drawn your name as well, as it turned out. She’d wrapped the same mug’s handle.",
        null,
        (c) => c.o.seen.some((d) => d.key === "mug"),
      ],
      [
        "A voucher",
        { crew: -3, mood: 2 },
        "It says “One Favour”. She’s kept it. You’ve been waiting ever since. You’ll be waiting when you’re ninety.",
      ],
    ],
  },
  penguin: {
    title: "One going the wrong way",
    on: "ice",
    text: "It’s nearly spring. There’s a penguin. It’s walking past the station, very steadily, and it’s going inland. There’s nothing inland. There’s a thousand miles of nothing inland. You’re not allowed to touch it. That’s the first page of the rules. You’ve all come out to watch, and nobody’s got anything to say.",
    answers: [
      [
        "Let it go. It’s the rule",
        { mood: -6, ready: 2, way: "book" },
        "It got smaller for two hours. It never looked round. You’ve thought about it at weddings.",
      ],
      [
        "Stand in front of it",
        { mood: 7, favour: -3, crew: 5 },
        "It stopped. It looked at you for a good minute, and then it turned round, as if you’d reminded it of something. It’s against the rules. All fourteen of you have forgotten to write it down.",
        [40, { mood: -4 }, "It went round you."],
      ],
      [
        "Walk with it, for a bit",
        { mood: 5, energy: -8 },
        "You did about a mile. It didn’t mind. You told it some things. At the last flag you stopped, and it didn’t.",
      ],
    ],
  },
  still: {
    title: "What’s in the photographic store",
    on: "ice",
    text: "It’s a still. It’s made from a fire extinguisher, and it makes something the colour of a window. Gudrun Thule doesn’t know. Gudrun Thule has asked you, at breakfast, in front of everybody, whether you’ve noticed anything in the photographic store. Nobody’s developed a photograph since 1994.",
    answers: [
      [
        "“Only photographs.”",
        { crew: 10, favour: -2 },
        "“Good,” she said. “It wants another week.” She’s had a key all along.",
      ],
      [
        "Tell her. Somebody will go blind",
        { crew: -14, favour: 5, body: 2 },
        "It’s gone. You did the right thing, and you’ve been eating by yourself. In August two people did go blind, for a day, on something worse.",
      ],
      [
        "Go into business",
        { cash: 900, crew: 4, body: -5 },
        "You were paid in socks, matches, turns at the washing and nine hundred dollars. For one winter you were the richest person on the continent.",
      ],
    ],
  },
  fire: {
    title: "The one thing you mustn’t have",
    on: "ice",
    when: (c) => c.o.aboard!.step >= 2,
    text: "It’s the workshop. Everything’s so dry here that it goes like paper. You can’t use water. The water’s ice. If it gets along the corridor, there’s nowhere to go and stand. Nan’s cat’s in there. Nan isn’t supposed to have a cat.",
    answers: [
      [
        "Cut the corridor, and lose the workshop",
        { wear: 10, crew: 4, way: "book" },
        "You took an axe to it. It burned itself out against the snow, and it was very beautiful, and you all hated it. The cat had left an hour before. It was in your bunk.",
      ],
      [
        "Go in for the cat",
        { crew: 14, body: -6, mood: 5, fame: 3 },
        "You came out with it down your front. You’re the only person ever to have been scratched, burned and frostbitten in one minute, says the doctor. It’s going in a journal.",
        [
          2,
          { fatal: true },
          "You nearly had it. They’ve told everybody that you went in for the generator. The fourteen of them agreed on that, on the snow, that night. The cat’s called after you now.",
        ],
      ],
    ],
  },
  photo: {
    title: "Fifteen",
    on: "ice",
    text: "There’s a photograph of everybody on the wall, from the first week. You’ve looked at it every day since March. There are fourteen of you here. This morning you counted the photograph. You’ve counted it again. You haven’t said anything. At lunch you saw Pask looking at it, with his lips moving.",
    answers: [
      [
        "Ask who the fifteenth is",
        { mood: -2, crew: 8 },
        "It went quiet. It was the pilot, on the end, with his hood up. He’d taken his plane and gone home. Everybody laughed for much too long. Nobody’s gone and stood on that end since.",
      ],
      [
        "Turn it to the wall",
        { mood: 2, crew: -2 },
        "Somebody’s turned it back. You’ve all been turning it, for weeks, as it turned out, and none of you had said.",
      ],
      [
        "Lay an extra place",
        { mood: 5, crew: 6 },
        "Pask just nodded, and gave it some soup. It’s been the politest person here.",
      ],
    ],
  },
  springplane: {
    again: true,
    title: "The first plane",
    text: (c) =>
      `You heard it before you saw it. There’s a green thing on it, and it takes you a minute to get it: somebody’s brought a lettuce. Fourteen people are looking at a lettuce. ${c.o.aboard!.wear >= 55 ? "There’s a hole in the roof with a door nailed over it, and the new people are looking at that. " : ""}The new ones are pink, and loud, and they stand too close. One of them asks you what it was like, and you find that you can’t remember what people do with their hands.`,
    answers: [
      [
        "Get on it",
        { mood: 8 },
        [
          "You looked out of the window until there was nothing there to look at, which was straight away. It smelled of diesel all the way home, and then you realised that it was you.",
          "You slept the whole way. When you woke up there was a tree. You’d forgotten about how they just stand there.",
          "Gudrun Thule shook your hand at the steps. “Same time next year?” she said. You laughed for slightly too long.",
        ],
      ],
      [
        "Get on it last, after you’ve walked round everything once",
        { mood: 5, crew: 6, energy: -5 },
        "You did the fuel, the food and the other hut, with your eyes shut. It was all where you’d left it. You’ve kept the mug.",
      ],
      [
        "Eat the lettuce",
        { mood: 12, crew: -4 },
        "All of it. You’re not sorry. It was the best thing that’s ever happened to you, and it’s been brought up since at every reunion.",
      ],
    ],
  },
};
