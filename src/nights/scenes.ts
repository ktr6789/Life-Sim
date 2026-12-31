import type { Life } from "../life";
import type { Fx } from "./effects";
import { pushes } from "./pushes";
import {
  aliasOf,
  clients,
  did,
  has,
  kinds,
  ruleIds,
  rules,
  type Client,
  type Kind,
  type Nights,
  type Rule,
  type Who,
} from "./state";
import { knownBy, nameOf, outToTown } from "./who";
import { politeName } from "./plain";

export type C = {
  s: Life;
  n: Nights;
  peer: string;
  friend: string;
  alias: string;
  place: string;
};
type Line = string | ((c: C) => string);
export type Answer = [
  label: Line,
  fx: Fx,
  line: Line,
  // The odds that it goes the other way, and what happens then.
  bad?: [odds: number, fx: Fx, line: Line],
];
export type Scene = {
  title: string;
  text: Line;
  on?: Kind[];
  when?: (c: C) => boolean;
  // Promised scenes only come because something earlier asked for them.
  due?: true;
  // Can come round again.
  again?: true;
  // Belongs to the years after you’ve stopped, or to both.
  after?: true | "either";
  // What’s shown with the switch off. Without one the scene waits.
  plain?: { title: string; text: Line; labels: string[]; lines?: string[] };
  answers: Answer[];
};
const wrote = (id: Rule) => (c: C) => !!c.n.rules[id];
const people: Record<string, Scene> = {
  ludmila1: {
    title: "The folding chair",
    due: true,
    text: (c) =>
      `Ludmila Pemberton has been doing this for thirty years. She has a folding chair, and nobody else sits in it. She looks you up and down, and then she looks at your shoes. “Sit,” she says. You look round for somewhere to sit. “I’m going to tell you one thing,” she says. “Which do you want?”${c.n.kind === "page" || c.n.kind === "line" ? " She did your job too, she says, when it was done by post." : ""}`,
    answers: [
      [
        "How to say no",
        { name: 4, strain: -6 },
        "“You say it first,” she said, “before the hello.” She made you practise on a coat stand. You lost twice.",
      ],
      [
        "How to keep the money",
        { cash: 600, mates: 4 },
        "She showed you three envelopes: tax, rent and running away. You’re never to borrow from the third.",
      ],
      [
        "How to be good at it",
        { name: 10 },
        "“Listen,” she said. You waited. That was it.",
      ],
    ],
  },
  ludmila2: {
    title: "Knit one",
    when: (c) => c.n.years >= 2,
    text: "Ludmila’s knee has gone. She’s been standing on it since before you were born. She won’t say so. She’s sitting on the folding chair, knitting something long, and she hasn’t got up for an hour.",
    answers: [
      [
        "Do her Fridays, and give her the money",
        { energy: -15, mates: 14, strain: 5 },
        "She took it without looking up. On Monday there was a scarf on your hook. It’s eleven feet long.",
      ],
      [
        "Get everybody to put in for the operation",
        { cash: -500, mates: 10 },
        "There was nine hundred dollars in the hat, and a button, and an offer of a knee.",
      ],
      [
        "Say nothing. She’d hate it",
        { mood: -3 },
        "She noticed you not saying it. She’s added a row.",
      ],
    ],
  },
  ludmila3: {
    title: "What Ludmila was",
    when: (c) => c.n.years >= 4 && c.n.mates >= 45,
    text: "There’s a photograph in the lid of Ludmila’s knitting box. It’s her, at about thirty, in a gown, being handed a certificate. She was a structural engineer. She did the footbridge. “They found out,” she says, “at the bridge.” She closes the lid. “It’s a good bridge.”",
    answers: [
      [
        "Walk home over it with her",
        { mates: 8, mood: 6 },
        "She stopped in the middle and stamped, once. It didn’t move. “There,” she said.",
      ],
      [
        "Ask if she’d go back",
        { mates: 4 },
        "“To what?” she said. “They’ve all retired. I’ve outlasted the men who minded.”",
      ],
      [
        "Write to the council about a plaque",
        { energy: -10, name: 3, then: [["plaque", 6]] },
        "They’ve said that it’ll go to a committee. You’ve said that you’ll wait.",
      ],
    ],
  },
  plaque: {
    title: "The plaque",
    due: true,
    after: "either",
    text: "The council’s written. The bridge can have a plaque. It’ll say who designed it, and they’d like to know how to spell Pemberton. It’s taken them years, and there’s a form.",
    answers: [
      [
        "Fill in the form",
        { mood: 10 },
        "It went up in the rain. Ludmila read it twice, and said that they’d got the load wrong, and wouldn’t let go of your arm.",
      ],
      [
        "Fill it in, and put what she did afterwards as well",
        { heat: 3, mood: 8 },
        "It says ENGINEER, and under that, AND DANCER. People stop to read it. The bridge takes it.",
      ],
    ],
  },
  crabb1: {
    title: "Mr Crabb would like to talk",
    when: (c) => c.n.kind !== "house" && c.n.kind !== "page",
    text: (c) =>
      `Everard Crabb has paid for an hour. He’s ${c.n.kind === "line" ? "rung at three in the morning" : "put on a tie"}. He would like to talk about his wife’s tomatoes. He’s brought up the variety. It takes him the whole hour to get to the greenhouse, and when he does, he stops. “That’s about it,” he says.`,
    answers: [
      [
        "Ask what she did about the slugs",
        { mood: 6, then: [["crabb2", 3]] },
        "He looked at you as if you’d opened a window. It was beer, in a saucer. He’ll be back next week with the rest.",
      ],
      [
        "Give him his money back",
        { cash: -120, strain: -2, then: [["crabb2", 3]] },
        "He wouldn’t have it. “I’d have to think of you as a friend, then,” he said, “and I’d worry I was keeping you.”",
      ],
      [
        "Tell him it’s time",
        { cash: 80 },
        "He said, of course, of course. He folded his chair up. It wasn’t a folding chair.",
      ],
    ],
  },
  crabb2: {
    title: "One tomato",
    due: true,
    text: "Mr Crabb has grown one. He’s brought it in a sock. He’s seventy-nine and he’d never so much as watered them while she was alive. He’d like you to have half.",
    answers: [
      [
        "Eat it with him, with salt",
        { mood: 8, strain: -4, then: [["crabb3", 6]] },
        "It was a terrible tomato. You both said it was wonderful. He’s saving the seeds.",
      ],
      [
        "Have it. A tomato isn’t a present",
        { mood: 10, then: [["crabb3", 6]] },
        "Ludmila says that vegetables don’t count. You had it in writing by the end of the night.",
      ],
      [
        "Say you can’t",
        { strain: 2, mood: -5 },
        "He put it back in the sock. He said you were quite right. You’ve thought about that sock.",
      ],
    ],
  },
  crabb3: {
    title: "A letter from a solicitor",
    due: true,
    after: "either",
    text: "Mr Crabb has died. There’s nothing to be sorry for, says the letter. He was eighty-five and he was in the greenhouse. He’s left you a tin of seeds, labelled, and a sum of money. His niece has written too. She’d like to know who you are.",
    answers: [
      [
        "Tell the niece the truth",
        { cash: 1200, mood: 5 },
        "“You’re the tomatoes,” she wrote. “He said that he had somebody he could talk to. We thought it was a doctor.”",
      ],
      [
        "Say you were a friend from an evening class",
        { cash: 1200 },
        "She was glad that he’d had a class. You’ve had to say what in. You said Portuguese.",
      ],
      [
        "Send the money to the niece, and keep the seeds",
        { mood: 9 },
        "They come up every year. They’re still terrible.",
      ],
    ],
  },
  tranter1: {
    title: "It has come to my attention",
    on: ["floor", "company", "line"],
    when: (c) => !did(c.n, "coop"),
    text: (c) =>
      `Merrick Tranter manages ${c.place}, by notice. There’s a new one. “It has come to my attention that some of you are talking. As from Monday there’ll be a charge for the kettle.” He’s laminated it. He’s standing next to it, in case you want to ask it anything.`,
    answers: [
      [
        "Pay for the kettle",
        { cash: -240, strain: 3 },
        "It’s forty cents a cup. He’s got a clicker.",
      ],
      [
        "Bring in your own kettle",
        { mates: 9, name: 1 },
        "By Friday there were six kettles. He’s put up a notice about sockets.",
      ],
      [
        "Ask to see the accounts",
        { mates: 6, fee: -40 },
        "He went a funny colour, and the kettle’s free. You’ve written down which question it was.",
        [
          35,
          { fee: 80, strain: 6 },
          "“By all means,” he said, and put your fee up to pay for the photocopying.",
        ],
      ],
    ],
  },
  tranter2: {
    title: "Fines",
    on: ["floor", "company", "line"],
    when: (c) => !did(c.n, "coop") && c.n.years >= 1,
    text: "There’s a list of fines now. Late, twenty dollars. Early, ten. Chewing. A new starter called Rochelle owes more than she’s made. She’s doing the sum again on the back of her hand, in case it comes out different.",
    answers: [
      [
        "Go up with all of them, together",
        { energy: -10, mates: 16, strain: 4 },
        "Eleven of you went up the stairs. He’d locked the door. You could hear him being out. The list was gone in the morning.",
        [
          25,
          { mates: 12, name: -6, strain: 8 },
          "Eleven of you started up the stairs, and four got to the top. He kept the list. He lost the four, and then the rest.",
        ],
      ],
      [
        "Pay Rochelle’s, and don’t say",
        { cash: -300, mates: 6 },
        "She thinks it was a mistake in her favour. She keeps saying sorry to him for not mentioning it.",
      ],
      [
        "Report him to the licensing office",
        { mates: 5, heat: 4, then: [["ashby", 1]] },
        "You posted it from a different part of town. You used a fountain pen, for some reason.",
      ],
      [
        "Keep your head down",
        { mates: -8 },
        "You kept your head down. You got to know the floor.",
      ],
    ],
  },
  ashby: {
    title: "Constance Ashby, licensing",
    due: true,
    text: (c) =>
      `A small woman with a large folder has come about ${c.n.kind === "house" ? "your building" : "the building"}. She’s Constance Ashby, from licensing. She opens the fire door. She opens it quite a few times. She’d like to talk to somebody who works here, and wouldn’t write their name down.`,
    answers: [
      [
        "Tell her all of it",
        { mates: 6, name: -2, fee: -60, then: [["ashby2", 5]] },
        "She didn’t look shocked. She asked how to spell “clicker”. Two weeks later there was a new fire door, and the fines were gone.",
      ],
      [
        "Say that it’s all fine",
        { mates: -5 },
        "She wrote it down. She looked at the fire door, and then at you, and gave you her card with the number underlined.",
      ],
      [
        "Ask what happens if the place is shut",
        { mates: 4, then: [["ashby2", 5]] },
        "“Then you’d be somewhere worse,” said Constance Ashby. “I’ve got the map of somewhere worse. I’d rather have a fire door.”",
      ],
    ],
  },
  ashby2: {
    title: "She’s retiring on Friday",
    due: true,
    after: "either",
    text: "Constance Ashby has come to say goodbye. She’s inspected every building of your sort in the city for thirty-one years. “I’ve never told anybody at home what I do either,” she says. “I say drains.”",
    answers: [
      [
        "Give her a fire door handle, on a stand",
        { cash: -60, mood: 8 },
        "She laughed until she had to put the folder down. It was the first time you’d seen her without it. She was quite tall.",
      ],
      [
        "Ask her to write down what ought to change",
        { deed: "ashby’s folder", mood: 4 },
        "She gave you the folder. It’s all in there, in order, with tabs.",
      ],
    ],
  },
  contessa1: {
    title: "The Contessa",
    text: (c) =>
      `Isadora is called the Contessa. She isn’t one. She’s got your ${c.n.kind === "page" ? "best idea, and she’s posted it two hours before you" : c.n.kind === "line" ? "three o’clock slot, and your best caller, and your mug" : "Friday, and your regular, and your hook"}. “I didn’t see your name on it,” she says. It had your name on it.`,
    answers: [
      [
        "Take it back, in front of everybody",
        { name: 8, mates: -4, strain: 5, then: [["contessa2", 4]] },
        "You were magnificent. Somebody clapped. Ludmila said, “And who’s going to do up your zip?”",
      ],
      [
        "Go halves",
        { mates: 7, then: [["contessa2", 4]] },
        "She was so surprised that she gave you the mug.",
      ],
      [
        "Tell everybody she’s forty-one",
        { name: 3, mates: -12, then: [["contessa2", 4]] },
        "She is forty-one. So are two other people, it turned out, and they were both in the room.",
      ],
    ],
  },
  contessa2: {
    title: "The Contessa’s shoes",
    due: true,
    text: "Isadora hasn’t been in for a week. Her shoes are still under the bench. Somebody says that she’s got a mother in a home and three jobs, and the car’s gone. You’ve had her Fridays. They’ve been very good Fridays.",
    answers: [
      [
        "Take her shoes round, with half of the Fridays in them",
        { cash: -700, mates: 14, mood: 6, then: [["contessa3", 12]] },
        "She looked in the shoe. She said, “This doesn’t make us friends.” She’s kept you a seat every night since.",
      ],
      [
        "Keep her job open",
        { mates: 9, name: -3, then: [["contessa3", 12]] },
        "You told them she was at a funeral. By the time she came back she’d lost four grandmothers.",
      ],
      [
        "Keep the Fridays",
        { name: 9, mates: -10 },
        "You got a new pair of shoes. They’re the same as hers.",
      ],
    ],
  },
  contessa3: {
    title: "Contessa, Ltd",
    due: true,
    after: "either",
    text: "Isadora has a chain of shoe shops. She’s been in the paper, and it said “a background in performance”. She’s sent a car for you. It’s a very small car. She’s driving it.",
    answers: [
      [
        "Go for lunch",
        { mood: 8, cash: 800 },
        "She did the voice for the waiter. She paid, and left a shoe-box in your lap with the Fridays in it. With interest.",
      ],
      [
        "Ask her about that week",
        { mood: 5 },
        "“I’d have gone under,” she said, looking at the menu. Then she sent back the soup, as the Contessa.",
      ],
    ],
  },
  oswin1: {
    title: "Milk monitor",
    text: (c) =>
      `${c.n.kind === "page" ? "A new subscriber’s left a message. He’s used his real name, because he’s that sort. It’s" : c.n.kind === "line" ? "You’d know the voice anywhere. He used to read out the register. It’s" : "There’s a man by the door with his coat still on. It’s"} Oswin Plover, from your school. He was milk monitor. He knows you, and you know him, and he’s gone the colour of a stop sign.`,
    answers: [
      [
        "Say “Hello, Oswin”",
        { mood: 5, heat: 6, then: [["oswin2", 5]] },
        "“Hello,” he said. “I still think about the time you owned up to the hamster.” He left you a very large tip, and his gloves.",
      ],
      [
        "Pretend you’ve never met",
        { strain: 3, then: [["oswin2", 5]] },
        "He pretended too. He called you “madam”, and then “sir”, and then he fell over a stool.",
      ],
      [
        "Tell him that he owes you a milk",
        { mood: 7, heat: 4, then: [["oswin2", 5]] },
        "He came back the next week with a very small carton and a straw.",
      ],
    ],
  },
  oswin2: {
    title: "Oswin Plover has news",
    due: true,
    after: "either",
    text: (c) =>
      `Oswin Plover’s on the committee for the school reunion. They’re making a book, with a line for everybody. He’s ringing about yours. “I’ve left it blank,” he says. “I didn’t want to put anything that you wouldn’t.”${outToTown(c.s) ? " He says that one or two people have made suggestions." : ""}`,
    answers: [
      [
        "“Self-employed”",
        { heat: -3 },
        "He read it back to you. He said that it was the same as eleven other people’s, and one of them was in prison.",
      ],
      [
        "Tell him to put the truth",
        { tells: ["town", "told", 14], mood: 4 },
        "He typed it out himself. He’d spelled it right. It’s on page nine, between a dentist and an “abroad”.",
      ],
      [
        "“Works nights. Owned up to the hamster”",
        { mood: 8 },
        "It got more letters than any other page. Three other people have now owned up to the hamster.",
      ],
    ],
  },

  gap: {
    title: "The gap",
    due: true,
    after: true,
    when: (c) => !!nameOf(c.s, "boss") && !knownBy(c.s, "boss"),
    text: "It’s your review. It’s gone well. “There’s only one thing,” says your boss, and turns your form round. Where it says what you did before, you put “hospitality”. She used to be in hospitality. She’d like to know which hotel.",
    answers: [
      [
        "Tell her which sort",
        { tells: ["boss", "told", 8] },
        "You told her. She put the lid on her pen.",
      ],
      [
        "Name a hotel",
        { strain: 4 },
        "You said the Grand. There’s always a Grand.",
        [
          35,
          { tells: ["boss", "found", -10] },
          "She’d worked at the Grand for six years.",
        ],
      ],
      [
        "Say it was mostly nights",
        { mood: 4 },
        "“Oh, God, nights,” she said, and shuddered, and signed it.",
      ],
    ],
  },
  aunt: {
    title: "They’d like to meet your aunt",
    due: true,
    after: true,
    when: (c) => !!nameOf(c.s, "boss") && !knownBy(c.s, "boss"),
    text: "You told them that you’d spent those years looking after your aunt. It’s the staff picnic, and there’s a prize for carers. They’ve hired a chair with ribbons on. They’d love it if she could come.",
    answers: [
      [
        "Take Ludmila",
        { mood: 9, energy: -10 },
        "She wore a shawl. She told them all what a comfort you’d been. She won the raffle, and the tug-of-war.",
      ],
      [
        "Say that she’s died",
        { mood: -3, strain: 3 },
        "They stopped the sack race. There’s a tree now, with a plate on it. It’s doing better than any of the others.",
      ],
      [
        "Own up",
        { tells: ["boss", "told", 4] },
        "You said that there wasn’t an aunt. Somebody took the ribbons off the chair, one at a time.",
      ],
    ],
  },

  // Somebody else’s crime. You can help, and you can’t do it wrong by asking her first.
  ilona1: {
    title: "The drawer",
    when: (c) => c.n.years >= 1,
    text: "There’s a woman of twenty-seven at the bus stop, called Ilona. She works at the place behind the tyre depot. She tells you, quite lightly, that they keep her passport for her, in a drawer. There’s a debt. It was four thousand when she came, and it’s six now. She’s looking at the timetable. She isn’t waiting for a bus.",
    answers: [
      [
        "Ask her what she wants to do",
        { energy: -5, mood: 2, then: [["ilona2", 1]] },
        "Nobody had asked her that. It took her two buses to answer. “My sister’s wedding,” she said. “In June.” Then you both had something to plan.",
      ],
      [
        "Give her a number for people who do this properly",
        { mates: 3, then: [["ilona2", 1]] },
        "It’s a free number. You wrote it inside a matchbook. She put it in her shoe.",
      ],
      [
        "Report the place, without using her name",
        { energy: -5, heat: 3, then: [["ilona2", 1]] },
        "You rang the labour inspectors and said what you’d seen, and where the drawer was. A tired man said thank you, twice.",
      ],
      [
        "Let the bus come",
        { mood: -10 },
        "It came. You got on it. You could see her from the back window for longer than you’d have thought.",
      ],
    ],
  },
  ilona2: {
    title: "A quarter past six",
    due: true,
    text: "Ilona’s ready. The people from the number will be round the corner at a quarter past six, with a car, and an officer who’s done it before. She’d like somebody she knows to be standing there.",
    answers: [
      [
        "Stand there",
        {
          energy: -15,
          mood: 10,
          mates: 6,
          deed: "stood there",
          then: [["ilona3", 15]],
        },
        "She walked out with one bag. She didn’t run. The officer went in for the drawer. There were nine passports in it.",
      ],
      [
        "Lend her your coat and your phone, and wait at home",
        { cash: -150, mood: 4, deed: "coat", then: [["ilona3", 15]] },
        "The phone rang at seven. “I’m in a car,” she said. “It’s got a heater.” There were nine passports in the drawer.",
      ],
      [
        "Say you can’t. Make sure somebody can",
        { mates: 2, then: [["ilona3", 15]] },
        "Ludmila went. She took her chair. She said that it took four minutes, and that there were nine passports in the drawer.",
      ],
    ],
  },
  ilona3: {
    title: "It’s the coat",
    due: true,
    after: "either",
    text: "A woman stops you in the street. She’s got two children, a briefcase and a very good coat. “You won’t know me,” says Ilona. You do. She says that the man behind the tyre depot got nine years. One for each of them, she says. She’d counted.",
    answers: [
      [
        "Ask about the wedding",
        { mood: 10 },
        "“I was late,” she said. “I was in the photographs, though. I’m the one who’s laughing.”",
      ],
      [
        "Tell her that you didn’t do anything",
        { mood: 7 },
        "“No,” she said. “You asked.” She wrote her number down for you. She does it for a living now.",
      ],
    ],
  },

  // Somebody who won’t stop. Never your fault, and there’s always a next step.
  grey1: {
    title: "The grey car",
    when: (c) => c.n.kind !== "line" && c.n.heat >= 20,
    text: "There’s been a grey car across the road when you finish. It was there on Thursday, and it was there tonight. It starts up when you do. The man inside never does anything. He’s got a flask.",
    plain: {
      title: "The grey car",
      text: "A car has been waiting near where you work, and it follows when you leave. You can get help.",
      labels: [
        "Tell people you work with",
        "Go to the police with the dates",
        "Change your route and write it all down",
      ],
      lines: [
        "You told people you work with. Nobody goes home alone now.",
        "You reported it, with the dates.",
        "You changed your route and kept a record.",
      ],
    },
    answers: [
      [
        "Tell the others",
        { mates: 8, strain: 3, then: [["grey2", 1]] },
        "It turned out that it wasn’t only you. You all leave together now, by the front, with the lights on. Ludmila waves at him. He doesn’t like it.",
      ],
      [
        "Go to the police, with the dates",
        { energy: -10, strain: 5, then: [["grey2", 1]] },
        "The first one asked what you were wearing. You asked for a second one. She asked for the number plate, and wrote it down.",
      ],
      [
        "Change your route, and write everything down",
        { strain: 9, heat: -6, then: [["grey2", 1]] },
        "There’s a notebook now. Date, time, flask. It’s the dullest thing you’ve ever written. You’re told that it’s the most useful.",
      ],
    ],
  },
  grey2: {
    title: "He’s got your address",
    due: true,
    after: "either",
    text: "There’s a card through your door. It’s only a card. It’s got your real name on it, and he’s delivered it by hand. You read it standing up.",
    plain: {
      title: "Somebody has found your address",
      text: "The person in the grey car has put a card through your door. It has your name on it.",
      labels: [
        "Get a court order",
        "Move the locks, and stay with your friend for a while",
        "Take it all back to the police",
      ],
      lines: [
        "The court gave you an order. He has to keep away.",
        "You changed the locks and stayed with a friend until it was sorted out.",
        "The police went to see him, and he stopped.",
      ],
    },
    answers: [
      [
        "Get a court order",
        { cash: -1400, energy: -10, strain: -6, deed: "order" },
        "The notebook did it. The judge read out four pages, and you watched him hear himself. He has to stay half a mile away from you. You’ve looked it up. It’s as far as the library.",
      ],
      [
        "Stay with your friend while the locks are done",
        { cash: -300, friend: 8, strain: -3 },
        "Your friend didn’t ask. They made up the sofa, and slept on the floor by the door, and said that it was for their back.",
      ],
      [
        "Take the card and the notebook to the police",
        { strain: 2, deed: "order" },
        "It was the second one again. She’d kept a file. They went to see him that night. He told them that he’d thought you’d be pleased.",
      ],
    ],
  },
  leak: {
    title: "It’s everywhere",
    due: true,
    text: (c) =>
      `Your phone’s buzzed itself off the table. ${c.n.kind === "page" ? "Somebody’s copied the page, all of it, and put it up for nothing, with your real name on the top" : c.n.kind === "house" ? "The local paper’s got a picture of you locking up, with an arrow" : "Somebody’s put a photograph up, with your real name on it and the name of your street"}. It’s been shared four hundred times. One of them was your old geography teacher, who’s written, “Good for them.”`,
    plain: {
      title: "Your private work is public",
      text: "Somebody has published your name. You can decide how to answer it.",
      labels: [
        "Say so yourself",
        "Have it taken down",
        "Say nothing and keep going",
      ],
    },
    answers: [
      [
        "Say it yourself, in your own words",
        { heat: -40, mood: 3, tells: ["town", "told", 6] },
        (c) =>
          `You wrote four lines, and signed them with both of your names. ${c.alias === "your own name" ? "They’re the same name. It still looked like two people." : `“${c.alias} says hello as well.”`} It got shared nine hundred times.`,
      ],
      [
        "Pay to have it taken down",
        { cash: -1500, heat: -45, strain: 4 },
        "It came down in a week. Somebody has made it into a mug, but only the one.",
        [
          40,
          { heat: -30, strain: 10, tells: ["town", "found", 0] },
          "You had it taken down from eleven places. By then it was in fourteen.",
        ],
      ],
      [
        "Say nothing at all",
        { heat: -30, strain: 8, tells: ["town", "found", -4] },
        "You went to buy bread. The whole shop was looking at the bread.",
      ],
    ],
  },
  frozen: {
    title: "Pending review",
    due: true,
    after: "either",
    text: (c) =>
      `The bank’s stopped part of your account. It’s $${c.n.held.toLocaleString("en-AU")}. A letter says that they’ve noticed “a pattern”. The pattern is that you get paid. The person on the phone is very sorry, and would like to know where the money’s from, and he’s hoping that you’ll say something else.`,
    plain: {
      title: "Pending review",
      text: (c) =>
        `The bank has stopped $${c.n.held.toLocaleString("en-AU")} of your money while it checks where it came from.`,
      labels: [
        "Get an accountant to write to them",
        "Take in a folder and explain",
        "Complain to the ombudsman",
        "Move what they’ll give you to a credit union",
      ],
      lines: [
        "An accountant wrote to the bank, and the money came back.",
        "You explained it all, and the money came back.",
        "The ombudsman agreed with you, and the money came back.",
        "You moved to a credit union and lost a little on the way.",
      ],
    },
    answers: [
      [
        "Get an accountant to write to them",
        { cash: -400, held: 1 },
        "He wrote one paragraph. It was all in Latin and percentages. The money was back by Thursday, with a leaflet about pets.",
      ],
      [
        "Take in a folder, and explain it at the counter",
        { energy: -15, held: 1, heat: 6 },
        "You said it in a normal voice. The whole queue learned something. The cashier stamped it, and whispered, “My cousin does your job.”",
      ],
      [
        "Complain to the ombudsman, and wait",
        { strain: 6, held: 1, mood: -2 },
        "It took eight months. The bank had to say sorry. They spelled your name wrong, so you had them say it again.",
      ],
      [
        "Move it to a credit union that doesn’t mind",
        { held: 0.9 },
        "It’s above a wool shop. They know everybody’s name, and they’ve got a tenth of your money, for the trouble.",
      ],
    ],
  },
  taxman: {
    title: "Undeclared",
    due: true,
    after: "either",
    text: (c) =>
      `The tax office has written. They’d like $${c.n.owed.toLocaleString("en-AU")}. They don’t mind at all what you do. It says so, in a leaflet. They mind that you didn’t mention it. There’s a box for “other”.`,
    plain: {
      title: "Undeclared income",
      text: (c) =>
        `The tax office says you owe $${c.n.owed.toLocaleString("en-AU")} on your private work.`,
      labels: ["Pay it", "Pay half now", "Ask for more time"],
      lines: [
        "You paid what you owed.",
        "You paid half of what you owed.",
        "You asked for more time to pay.",
      ],
    },
    answers: [
      [
        "Pay it",
        { owed: "pay", heat: -4 },
        "You paid it, and claimed for the shoes. They’ve allowed the left one.",
      ],
      [
        "Pay half now",
        { owed: "half", then: [["taxman", 1]] },
        "They said that would be fine. They’re much nicer than the bank. Nobody tells you that.",
      ],
      [
        "Ask for more time",
        { strain: 5, then: [["taxman", 2]] },
        "They’ve given you two years. You’ve put the letter in the envelope marked “running away”.",
      ],
    ],
  },
  burnout: {
    title: "The kettle",
    due: true,
    text: "You put the kettle on, and stood there, and it boiled, and you put it on again. You did that for an hour. You can still do the voice. You did it to the milkman. You’re not sure who’s been doing the rest.",
    plain: {
      title: "Worn out",
      text: "You’re worn out by work. You can take a year off, cut down or stop.",
      labels: [
        "Take a year off",
        "Cut down, and see somebody about it",
        "Stop for good",
      ],
      lines: [
        "You took a year off.",
        "You cut down, and got some help.",
        "You decided to stop.",
      ],
    },
    answers: [
      [
        "Take a year off",
        { stop: true, mood: 4 },
        "You slept, mostly. In the autumn you grew a bean.",
      ],
      [
        "Cut down, and see somebody about it",
        { cash: -600, strain: -28, mood: 3 },
        "She had a box of tissues and a clock that you weren’t supposed to look at. You told her that you knew that trick. You both laughed, and then you did use the tissues.",
      ],
      [
        "Stop for good",
        { end: "burnt", strain: -30 },
        "You gave Ludmila your key. She put it on the hook with the others. There were a lot of hooks.",
      ],
    ],
  },
};
const rounds: Record<string, Scene> = {
  hen: {
    title: "The hen party",
    on: ["floor"],
    text: "There’s a hen party in from the coast. There are fourteen of them. The bride’s crying in the toilets, and it isn’t the good sort. You’re on in four minutes.",
    answers: [
      [
        "Go in and sit with her",
        { name: -4, mood: 6, mates: 5 },
        "You missed your slot. She’d wanted somebody who didn’t know him. They got married. It was somebody else, two years later, and you were invited.",
      ],
      [
        "Go on. Dedicate it to her",
        { name: 8, cash: 250 },
        "She came out to look, with her mascara everywhere, and shouted louder than anybody. They tipped in coins from a shoe.",
      ],
    ],
  },
  heel: {
    title: "The heel",
    on: ["floor"],
    text: "Your heel’s come off in the middle of everything. It’s gone into the crowd. It’s landed in somebody’s soup. The Nightjar doesn’t do soup. He’d brought it with him.",
    answers: [
      [
        "Finish on one leg",
        { name: 9, fitness: -3 },
        "They stood up. You couldn’t. It’s part of the act now, and you’ve got through eleven pairs.",
      ],
      [
        "Go down and ask for it back",
        { name: 4, mood: 6 },
        "He’d wiped it. He gave it to you on a side plate. It was leek and potato.",
      ],
    ],
  },
  kneeling: {
    title: "The understudy",
    on: ["floor"],
    when: (c) => c.s.age >= 33,
    text: "There’s a new one. She’s twenty-four, and she does your best thing, and she does it without a noise. Your knees make a noise. The band’s started playing louder to cover it.",
    answers: [
      [
        "Teach her the bit that she’s missing",
        { mates: 12, name: 3 },
        "She’d got the steps. She hadn’t got the pause. You showed her the pause. She cried at how long it was.",
      ],
      [
        "Do it slower, on purpose",
        { name: 8, strain: 3 },
        "You did half as much, for twice as long. A man at the front forgot to put his glass down for the whole of it.",
      ],
      [
        "Learn the lights",
        { energy: -10, strain: -8, cash: 300 },
        "You run the board on Mondays. You can see everybody from up there. You can see who isn’t watching.",
      ],
    ],
  },
  raid: {
    title: "Everybody stay where you are",
    on: ["floor", "house"],
    when: (c) => !did(c.n, "law"),
    text: "It’s the police. They do it twice a year, before the elections. There’s a young one who doesn’t know where to look. He’s chosen the ceiling. “Is this everybody?” says the sergeant. It’s everybody, and a fire inspector, and the sergeant’s brother-in-law.",
    answers: [
      [
        "Offer them all a cup of tea",
        { mates: 6, name: 2 },
        "They had the tea. They found nothing, with two sugars. The young one asked if there was a job going on the door.",
      ],
      [
        "Ask to see the warrant, out loud",
        { name: 5, heat: 6 },
        "He’d left it in the van. You all waited, very politely, while he went to look. It was for next door.",
      ],
      [
        "Give your real name and go home",
        { heat: 10, strain: 3 },
        "They wrote it down. It’s in a file now, in a building with your cousin in it.",
      ],
    ],
  },
  colonel: {
    title: "He snapped his fingers",
    on: ["company"],
    when: (c) => c.n.book.includes("colonel"),
    text: "The Colonel’s snapped his fingers at a waiter again. The waiter’s about sixty, and he’s got a tray. Then the Colonel does it to you.",
    answers: [
      [
        "Stand up, and leave, and tip the waiter",
        { drop: "colonel", cash: -80, mood: 9, mates: 6 },
        "It was raining, and you’d no coat, and you’ve seldom felt so well. The waiter ran after you with an umbrella and the bread.",
      ],
      [
        "Tell him that it’s double again for that",
        { cash: 900, strain: 9 },
        "He paid. He seemed to like it. That was worse.",
      ],
    ],
  },
  smith: {
    title: "Mr Smith knows your street",
    on: ["company"],
    when: (c) => c.n.book.includes("doctor"),
    text: "Mr Smith asks after your neighbour’s dog. You’ve never mentioned a neighbour. You’ve never mentioned a dog. He’s got lovely manners. He’s remembered that you don’t take sugar, and you’ve never had tea with him.",
    answers: [
      [
        "Leave now, by the front, and ring Ludmila",
        { drop: "doctor", mates: 8, strain: 4 },
        "She’d got you a taxi before you’d finished the sentence. His name went on the list that night. It was his third.",
      ],
      [
        "Report him as well",
        { drop: "doctor", energy: -10, mates: 10, strain: 5 },
        "There were four other reports. Yours was the one that joined them up. They’ve had a word with him, in a room.",
      ],
    ],
  },
  opera: {
    title: "The third act",
    on: ["company"],
    when: (c) => c.n.book.includes("rowf"),
    text: "Row F’s asleep on your shoulder. The soprano’s been dying for twenty minutes. Two seats along there’s somebody you know, with a pair of those little binoculars, and they’re not pointed at the stage.",
    answers: [
      [
        "Wave",
        { heat: 7, mood: 5 },
        "They waved back, with the binoculars. They’ve asked what you do that you get such good seats.",
      ],
      [
        "Look at the soprano until it’s over",
        { strain: 2 },
        "You’ve now seen the end of an opera. Everybody’s dead. You told Row F that it was lovely.",
      ],
      [
        "Introduce Row F as your aunt",
        { heat: 2, mood: 4 },
        "Row F was delighted. She’s started remembering your birthday.",
      ],
    ],
  },
  cousin: {
    title: "Cousin number six",
    on: ["company"],
    when: (c) => c.n.book.includes("weddings"),
    text: "It’s your fourth wedding with Nine Cousins. His mother’s taken you to one side. She’s got a ring in a box. It was her mother’s. “He’ll never ask,” she says. “He’s shy.” He’s not shy. He pays by invoice.",
    answers: [
      [
        "Tell him to tell her",
        { mood: 6, name: 2 },
        "He told her that night, all of it, including who he does love. It was the best man. She gave the ring to him.",
      ],
      [
        "Say you’re not the marrying kind",
        { mood: 2 },
        "“Nor was I,” she said, and patted your face, and put the ring back in her bag next to the sandwiches.",
      ],
      [
        "Say you’ll think about it",
        { cash: 400, strain: 5 },
        "He’s added a line to the invoice. It says “emotional”.",
      ],
    ],
  },
  algorithm: {
    title: "A change to our community",
    on: ["page"],
    text: "The site’s sent an email. It’s “excited”. As from midnight it’ll be taking more, and hiding anybody who isn’t a cook. You aren’t a cook. By lunch a third of your subscribers can’t find you. Four have written in to ask if you’re dead.",
    answers: [
      [
        "Pretend to be a cook",
        { crowd: 0.12, mood: 5 },
        "You’ve kept most of them, and made a very good flan. Eleven people are only there for the flan.",
      ],
      [
        "Get everybody’s address, and write to them yourself",
        { energy: -15, crowd: 0.05, strain: 4, mates: 3 },
        "It’s a newsletter now. You’ve got a stapler. The site doesn’t own the stapler.",
      ],
      [
        "Complain, along with all the others",
        { mates: 12, crowd: -0.15 },
        "Six thousand of you signed it. They’ve said that they hear you. They’ve hidden the button for complaining.",
      ],
    ],
  },
  request: {
    title: "A very specific request",
    on: ["page"],
    text: "Somebody’s offered you three hundred dollars for a video of you reading out the instructions for a dishwasher. It’s all he wants. He’s sent the instructions. You’ve read them twice, looking for the catch, and it’s only the rinse aid.",
    answers: [
      [
        "Do it. Do the voice",
        { cash: 300, name: 3 },
        "He’s asked for the fridge.",
      ],
      [
        "Do it, and send him the bit about the warranty for nothing",
        { cash: 300, mood: 5, crowd: 0.08 },
        "Word got round. You’ve a small following among people who’ve lost their manuals.",
      ],
      [
        "Say no. It feels like a trap",
        { strain: 2 },
        "He said that he understood. You’ve looked at your dishwasher differently since.",
      ],
    ],
  },
  copy: {
    title: "Somebody else’s you",
    on: ["page"],
    text: "There’s another page. It’s got your pictures and your jokes, and it isn’t you. It’s doing better than yours. It’s nicer to people.",
    answers: [
      [
        "Have it taken down",
        { cash: -350, energy: -5, heat: -6 },
        "It took nine forms, and a photograph of you holding a spoon, to prove that you were you.",
      ],
      [
        "Write to it",
        { mood: 4, crowd: 0.1 },
        "It’s a man in a garage with four children. He was very sorry. He’d like some advice about lighting.",
      ],
      [
        "Take its best jokes",
        { crowd: 0.14, strain: 3 },
        "You’re now copying a copy of yourself. Your subscribers say that you’ve found your voice.",
      ],
    ],
  },
  silent: {
    title: "He doesn’t say anything",
    on: ["line"],
    text: "There’s one who rings at ten past three and doesn’t speak. You can hear a clock. Your supervisor says to hang up after a minute. After four, there’s a small knock, like somebody tapping a table to say that they’re still there.",
    answers: [
      [
        "Stay on. Tell him about your day",
        { mood: 5, strain: 3, then: [["silent2", 4]] },
        "You told him about the bus, and a pigeon, and what you’re having for your tea. At the end he put the phone down very gently.",
      ],
      [
        "Say that one knock can be yes, and two can be no",
        { mates: 4, mood: 3, then: [["silent2", 4]] },
        "He likes football. He doesn’t like the government. He knocked four times about the government.",
      ],
      [
        "Hang up at a minute. That’s the rule",
        { mood: -4 },
        "You hung up. The next one wanted to know the time, and you told him, and it was twelve minutes past.",
      ],
    ],
  },
  silent2: {
    title: "Ten past three",
    due: true,
    after: "either",
    text: "There’s a letter, sent on by the switchboard. It’s from somebody who used to ring and not say anything. He’d lost his voice, he says. It was an operation. He’s got a new one now, and it’s a bit like a kazoo, and he wanted you to be the first to hear it.",
    answers: [
      [
        "Ring him",
        { mood: 10 },
        "It was a bit like a kazoo. He told you about his day.",
      ],
      [
        "Write back, and tell him about the pigeon",
        { mood: 7 },
        "He knew all about the pigeon. He asked after its foot.",
      ],
    ],
  },
  crossword: {
    title: "Seven letters",
    on: ["line"],
    text: "A lorry driver’s rung from a lay-by. He’s paid by the minute, and he’s stuck on nine down. “Unwilling to be moved,” he says. “Seven letters.” There’s rain on his roof. You’ve got nothing but time, and he’s paying for it.",
    answers: [
      [
        "Do the whole crossword",
        { cash: 140, mood: 6 },
        "It took till five. It was ADAMANT. He rings every Thursday now. He says he’s seeing somebody, but she’s only good at the short ones.",
      ],
      [
        "Tell him it’s “lorries”",
        { mood: 6, name: 3 },
        "He laughed so much that he had to turn the engine off.",
      ],
    ],
  },
  voice: {
    title: "They know the voice",
    on: ["line"],
    text: "You’re in the queue at the chemist, and you say, “Is it to be taken with food?” Behind you, a man drops a basket. He’s looking at the back of your head as if it had sung.",
    answers: [
      [
        "Say it again, in the other voice",
        { mood: 7, heat: 4 },
        "He bought four things that he didn’t need, and paid for yours.",
      ],
      [
        "Point at things from now on",
        { heat: -4, strain: 3 },
        "You’ve got very good at pointing. The chemist’s started talking to you slowly.",
      ],
    ],
  },
  boiler: {
    title: "The boiler",
    on: ["house"],
    text: "The boiler’s gone. It’s January. There’s a woman on the stage in four sequins and a pair of ski gloves. Everybody’s looking at you. It’s your boiler.",
    answers: [
      [
        "New boiler",
        { cash: -4800, mates: 12, name: 3 },
        "It’s so warm that people are coming in to read.",
      ],
      [
        "Shut for a week, and pay everybody anyway",
        { cash: -2600, mates: 15 },
        "Nobody had ever been paid for a boiler before. They didn’t trust it. Somebody bit the envelope.",
      ],
      [
        "Heaters, and a notice",
        { mates: -10, strain: 3 },
        "You wrote a notice. You stood back and looked at it. You’d laminated it. You had to go and sit down.",
      ],
    ],
  },
  hiring: {
    title: "Fifty-one",
    on: ["house"],
    text: "There’s a woman come about the job. She’s fifty-one, and she was a deputy head. She’s brought her own music. “I’ve spent thirty years asking people to sit down,” she says. “I’d like to see if I can make them stand up.”",
    answers: [
      [
        "Give her a Thursday",
        { staff: 1, mates: 6, name: 4 },
        "Half of the town came to look, and the other half came the week after. She raised one eyebrow and four hundred people stopped talking.",
      ],
      [
        "Offer her the door",
        { mates: 4, cash: -200 },
        "Nobody’s ever been thrown out by her. They get as far as her face, and they go home and think.",
      ],
      [
        "Say no, kindly",
        { mood: -2 },
        "She thanked you, and marked your notice about the fire exit. You got six out of ten.",
      ],
    ],
  },
  split: {
    title: "Thirty-five per cent of what?",
    on: ["house"],
    when: (c) => c.n.cut >= 35 && !did(c.n, "coop"),
    text: (c) =>
      `They’ve sent somebody up to talk to you. It’s Rochelle. She’s got a sheet of paper and she’s done the sum properly. You take ${c.n.cut} per cent. She’d like to know what it’s for. She’s left a space next to it, for you to write in.`,
    answers: [
      [
        "Go through every bill with her",
        { energy: -10, mates: 14, strain: -3 },
        "She found three things that you’d been paying for twice. One of them was the fire inspector.",
      ],
      [
        "“For my being up at night,” you say",
        { mates: -8 },
        "She wrote it down. She said, “We’re all up at night.” She thanked you for your time. She’d timed it.",
      ],
    ],
  },
  neighbours: {
    title: "A letter from the residents",
    on: ["house", "floor"],
    text: "The residents have written. They’ve no objection to what goes on. It’s only the bins. There are nineteen signatures and a drawing of a bin. You’ve met some of the signatures.",
    answers: [
      [
        "Go to the meeting, and take the bins seriously",
        { energy: -10, name: 6, heat: 4 },
        "You’re on the committee. You’re doing the bins for the whole street. There’s a motion to do the fireworks through you as well.",
      ],
      [
        "Invite them in for a matinee, with cake",
        { cash: -200, name: 8, mates: 3 },
        "Fourteen came. It was a raffle, and Ludmila on the accordion. Number eleven’s asked if you do parties.",
      ],
      [
        "Move the bins",
        { name: -1 },
        "You moved the bins. They’ve written again. They miss the bins. It’s the foxes.",
      ],
    ],
  },
  union: {
    title: "A back room, with biscuits",
    text: "There’s a meeting, in the back room of a library, about sick pay. There’s never been any. There are thirty people there. Six of them are wearing sunglasses. The librarian’s put out a sign that says POTTERY.",
    answers: [
      [
        "Speak",
        { name: 5, mates: 12, heat: 6 },
        "You said what everybody’d been saying in the dressing room, only standing up. You got a round of applause and somebody’s dental plan.",
      ],
      [
        "Do the minutes",
        { energy: -10, mates: 9 },
        "You’ve been secretary ever since. It’s a very well-run pottery class.",
      ],
      [
        "Listen at the back",
        { mates: 3 },
        "You learned that you’d been owed a break since you were twenty-one. You had it on the way home, on a wall.",
      ],
    ],
  },
  health: {
    title: "The clinic on Tuesdays",
    text: "There’s a nurse who does your lot on Tuesdays. She’s seen everything. She weighs you, and asks if you’re sleeping. Then she asks it again, but differently, and puts the pen down.",
    answers: [
      [
        "Tell her",
        { strain: -10, mood: 4 },
        "You were in there for an hour. There was a queue outside, and not one of them knocked.",
      ],
      [
        "Say you’re fine, and take a leaflet",
        { strain: 2, fitness: 2 },
        "It’s a leaflet about feet. It’s changed your life, actually.",
      ],
    ],
  },
  taxi: {
    title: "What do you do, then?",
    text: "It’s four in the morning, and the taxi driver would like to know what you do. You’re looking at the back of his head. You’ll never see him again. You could be anybody.",
    answers: [
      [
        "Tell him",
        { mood: 5 },
        "He drove for a while. “I was a monk,” he said.",
      ],
      [
        "Say you’re a pastry chef",
        { mood: 4 },
        "He pulled over to ask you about choux. You were there for twenty minutes. You’ve since had to learn to make choux.",
      ],
      [
        "Say you’re a nurse",
        { mood: -1 },
        "He wouldn’t take the fare. You sent it to a hospital. You’ve sent quite a lot to that hospital.",
      ],
    ],
  },
  sunday: {
    title: "Sunday lunch",
    when: (c) => !!nameOf(c.s, "mum") && !knownBy(c.s, "mum"),
    text: "It’s Sunday lunch, and there’s a pause. “And how’s work?” says Mum. You’ve had three hours’ sleep, and there’s glitter in your ear. You said hospitality, last time, or was it events?",
    answers: [
      [
        "Say it’s busy",
        { strain: 2 },
        "“Well, it would be,” said Mum, “with the time of year.” She looked at your ear for a moment, and passed the peas.",
      ],
      [
        "Tell her, over the peas",
        { tells: ["mum", "told", 0] },
        "You put down your fork, and said it.",
      ],
      [
        "Invent a promotion",
        { heat: 5, mood: 3 },
        "You’re now assistant events manager. She’s told the street. Somebody wants you to do a christening.",
      ],
    ],
  },
  cab: {
    title: "Money in a biscuit tin",
    when: (c) => c.n.books === "cash" && c.n.owed >= 1500,
    text: "There’s so much cash in the biscuit tin that the lid won’t go on. You’ve started thinking about it when you’re out. You’ve bought a second tin. There’s a biscuit in that one, for show.",
    answers: [
      [
        "Take it to an accountant, and start again properly",
        { cash: -300, owed: "half", heat: -6 },
        "“I’ve seen worse,” he said. “I had a bishop.” He asked if you’d got receipts for the shoes.",
      ],
      [
        "Bury it",
        { heat: 3, mood: 3 },
        "It’s under the third rose from the left. Somebody’s dog knows.",
      ],
    ],
  },
};
// Where this life meets the others you’re living.
const crossings: Record<string, Scene> = {
  wedding: {
    title: "The seating plan",
    when: (c) =>
      c.s.dating &&
      !!knownBy(c.s, "peer") &&
      c.s.memories.some((k) => k === "vows:quiet" || k === "vows:hall"),
    text: (c) =>
      `${c.peer}’s family are coming for the anniversary, and so are eleven people that you work with. ${c.peer} is holding the seating plan. “If I put Ludmila next to my uncle,” ${c.peer} says, “what will they talk about?”`,
    answers: [
      [
        "Bridges",
        { peer: 8, mates: 8, mood: 6 },
        "They talked about bridges until midnight. He’s asked her to look at his porch.",
      ],
      [
        "Ask them to say that they’re from the choir",
        { peer: 2, mates: -6, strain: 3 },
        "They were asked to sing. They did it in four parts. It turned out that they could, and nobody’s ever been told why.",
      ],
    ],
  },
  anniversary: {
    title: "Your half of the bed",
    when: (c) => c.s.dating && !!knownBy(c.s, "peer") && c.n.hours >= 2,
    text: (c) =>
      `You get in at three, and ${c.peer} gets up at seven. You’ve been living in the same house, and leaving each other notes about cheese. There’s one on the pillow. It says, “Which of us moved out?”`,
    answers: [
      [
        "Give up Sundays and Mondays, for good",
        { peer: 14, strain: -6, name: -5 },
        "You had two whole days. You didn’t know what to say to each other until about eleven, and then you couldn’t stop.",
      ],
      [
        "Wake up at seven as well, for breakfast",
        { energy: -15, peer: 10, strain: 5 },
        "You ate toast with your eyes shut. It was the best part of the day, apparently. You were told about it.",
      ],
      [
        "Write back, “You, I think”",
        { peer: -12, mood: -5 },
        "It was supposed to be a joke. It was on the fridge for a week, and nobody took it down.",
      ],
    ],
  },
  form: {
    title: "A very small box",
    text: "The insurance would like to know your occupation. It’s a very small box. You’ve been looking at it since nine. There’s a list to choose from, and it goes from “entertainer (children’s)” to “entomologist”.",
    answers: [
      [
        "Self-employed",
        { mood: 1 },
        "You wrote it neatly. It’s true. You made sure of the spelling.",
      ],
      [
        "Entomologist",
        { mood: 5, heat: 2 },
        "You’ve had eleven letters about beetles. You’ve started to have opinions.",
      ],
      [
        "Put what you do",
        { heat: 5, cash: -120 },
        "They’ve put it up by ten dollars a month. You rang to ask why, and somebody said that it was the late nights, and you said that he was up too.",
      ],
    ],
  },
  faith: {
    title: "The third pew",
    when: (c) =>
      !!c.s.belief?.road && !["against", "quiet"].includes(c.s.belief.road),
    text: "You believe in something on the one hand, and you’ve got a job on the other. This morning one of them walked in and sat down in front of the other. He’s in your Tuesday book. He’s doing the reading.",
    answers: [
      [
        "Listen to the reading",
        { mood: 5 },
        "It was about not throwing stones. He read it to the back wall, very fast. Afterwards he held the door for you. You’re both still going.",
      ],
      [
        "Talk to somebody there about it",
        { energy: -5, strain: -8, heat: 4 },
        "“Half of the good ones in the book did your job,” she said, “and the other half were tax collectors.” She asked if you’d do the flowers.",
      ],
      [
        "Stop going for a while",
        { mood: -4, strain: 3 },
        "You stayed in bed with a pillow over the bells.",
      ],
    ],
  },
  launder: {
    title: "A man who’d like to buy a lot of drinks",
    on: ["house"],
    when: (c) => (c.s.crime?.jobs ?? 0) > 0,
    text: "It’s somebody you know from your other line of work. He’d like to rent the back room. He’d pay for a full house every night, he says, and nobody would come. “You’d hardly notice us,” he says. “You’d notice the money.”",
    answers: [
      [
        "No",
        { mates: 4, strain: 3 },
        "He said that it was only an idea. He took a long look at the windows, and how many there were.",
      ],
      [
        "Take it",
        { cash: 14000, heat: 14, strain: 8, offence: "fraud" },
        "Every night, for a year, four hundred invisible people had a very good time. They tipped, too.",
      ],
      [
        "Tell Constance Ashby",
        { heat: 5, mates: 6 },
        "She came in and counted the empty chairs, for an hour, with a pencil. He’s not been back.",
      ],
    ],
  },
  aliases: {
    title: "Which one are you?",
    when: (c) => !!c.s.con?.on,
    text: (c) =>
      `You’ve got ${c.alias === "your own name" ? "a name for work, which is yours" : `${c.alias} for work`}, and the other name for the other thing, and the one that your mother gave you. The phone rings, and you pick it up, and there’s a silence, and it’s you, wondering.`,
    answers: [
      [
        "Say “Speaking”",
        { mood: 4 },
        "It covers all of them. You’ve been saying it ever since.",
      ],
      [
        "Hang up and lie down",
        { strain: -5, energy: -5 },
        "You lay there and were nobody at all until about four.",
      ],
    ],
  },
  rich: {
    title: "Across the table",
    when: (c) =>
      !!c.s.rich && !c.s.rich.end && !c.s.rich.fell && c.n.years >= 1,
    text: "You’re rich now, and it’s that sort of dinner. The man across the table is on the board of a hospital. He’s looking at you, and at his fish, and at you. He used to pay you by the hour. His wife asks how you two know each other.",
    answers: [
      [
        "“He used to be a client,” you say",
        { mood: 8, heat: 8 },
        "“Of the bank?” she said. You let the fish think about it. He’s given a new wing to the hospital. Nobody can work out why.",
      ],
      [
        "“We’ve never met”",
        { mood: 3 },
        "He sent you a case of wine the next day with no card. It was very good wine. It was very grateful.",
      ],
    ],
  },
  scandal: {
    title: "A photograph, and a question",
    after: "either",
    when: (c) =>
      !!c.s.politics &&
      (c.s.politics.party !== "none" || c.s.politics.role > 0) &&
      c.n.years >= 1 &&
      !outToTown(c.s),
    text: (c) =>
      `A journalist has a photograph. It’s ${c.n.kind === "house" ? "you, locking up" : c.n.kind === "line" ? "a payslip from a switchboard" : `a poster, with ${c.alias === "your own name" ? "your own name" : `“${c.alias}”`} on it`}. She’s being very decent. She’s given you until six o’clock. Your people have gone quiet, and one of them’s looking up how to spell “regret”.`,
    answers: [
      [
        "Say it first, at five",
        { tells: ["town", "told", 12], voice: 10, standing: -4 },
        "“I worked nights,” you said, “and I paid tax on it, and I can tell you what’s wrong with your street lights.” They’d come for the one thing, and you made them write down the other.",
      ],
      [
        "Say that it isn’t you",
        { voice: 2, strain: 8 },
        "She thanked you. She’s kept the photograph. She’s got a drawer.",
        [
          55,
          { voice: -14, standing: -12, tells: ["town", "found", -8] },
          "At ten past six somebody rang in with a better photograph. You were waving.",
        ],
      ],
      [
        "Say that it’s nobody’s business",
        { tells: ["town", "found", 6], voice: -2, standing: -4 },
        "You said it eleven times, to eleven microphones. By the ninth some of them had started nodding.",
      ],
    ],
  },
  bill: {
    title: "It’s your bill now",
    after: "either",
    when: (c) => (c.s.politics?.role ?? 0) >= 2 && !did(c.n, "law"),
    text: "There’s a bill about the job you used to do. It was drafted by nine people who’ve never done it. It’s on your desk for a signature. They’ve spelled “premises” wrong. They’ve got all the rest wrong too.",
    answers: [
      [
        "Bring in thirty people who know",
        { energy: -10, voice: 8, standing: -5, deed: "law", mood: 8 },
        "They came in through the front. Ludmila sat in the Speaker’s chair, to see what it was like. It took a year. It’s a good law. It’s got a clause about kettles.",
      ],
      [
        "Send it back for the spelling",
        { standing: 2 },
        "It’s still going round. Every so often it comes back, with one more thing right.",
      ],
      [
        "Sign it",
        { standing: 5, mood: -10 },
        "You signed. You used the good pen. You didn’t look at the name that you were writing.",
      ],
    ],
  },
};
// How people find out, when nobody’s told them.
type Found = { text: Line; lie: string; ask: string };
const roads: Partial<Record<Who, Found>> = {
  peer: {
    text: (c) =>
      `${c.peer} is sitting at the kitchen table with your work phone. ${c.peer} wasn’t looking. It rang, and it said “Thursday”, and ${c.peer} answered it.`,
    lie: "Say it’s bar work",
    ask: "Tell the whole of it, from the start",
  },
  mum: {
    text: "Mum’s rung. Her friend’s son has seen somebody who looks like you. “I told her that it couldn’t be,” says Mum. She leaves you a gap to put something in.",
    lie: "Say it couldn’t be",
    ask: "Say that it could",
  },
  dad: {
    text: "Dad’s found a matchbook in the car that he lent you. It’s got the name on it, and an outline. He’s put it on the arm of the chair. He’s turned it so that it faces you.",
    lie: "Say it’s somebody else’s",
    ask: "Sit down and tell him",
  },
  friend: {
    text: (c) =>
      `${c.friend} has been invited out by the people at work, and it was to where you work. ${c.friend} is standing by the bar, holding two drinks, and has forgotten who the other one’s for.`,
    lie: "Say you’re filling in for somebody",
    ask: "Take the drink, and tell them",
  },
  child: {
    text: (c) =>
      `${nameOf(c.s, "child")} is grown up now, and has been clearing out your loft. There’s a box, with a name on it that isn’t yours. ${nameOf(c.s, "child")} has brought it down, and hasn’t opened it.`,
    lie: "Say that you’re looking after it",
    ask: "Say you used to work nights, and what at",
  },
  second: {
    text: (c) =>
      `${nameOf(c.s, "second")} is grown up, and is doing your tax for you, as a favour. ${nameOf(c.s, "second")} has got as far back as the years with the other name on. The pen’s stopped.`,
    lie: "Say that it was a sort of franchise",
    ask: "Tell the truth about those years",
  },
  landlord: {
    text: "Your landlord has noticed that you go out when he’s coming in. He’s been asking the others what you do. He’s holding a cup, as though he’d come for sugar. There’s no reason for him to be on your floor.",
    lie: "Say you’re a night porter",
    ask: "Tell him. The rent’s always been on time",
  },
  bank: {
    text: "The bank would like you to pop in, about the money that comes in on Mondays. It’s only a chat. There are three of them, and a jug of water.",
    lie: "Say you’ve been selling furniture",
    ask: "Tell them what it’s from",
  },
  boss: {
    text: "Your boss has shut the door. Somebody in accounts has sent her a link. “I haven’t opened it,” she says, and then, because she’s honest, “I’ve opened it.”",
    lie: "Say that you’ve got one of those faces",
    ask: "Say yes, it’s you, and you’re good at both",
  },
};
const found = (who: Who, r: Found): Scene => {
  const parent = who === "child" || who === "second";
  return {
    title: parent ? "The other name" : "A question",
    due: true,
    after: "either",
    when: (c) => !!nameOf(c.s, who) && !knownBy(c.s, who),
    text: r.text,
    plain: {
      title: "A question about your work",
      text: (c) =>
        `${politeName(c.s, who)} has found out that you do some private work, and would like to know about it.`,
      labels: [
        "Answer honestly",
        "Give them another story",
        "Say you’d rather not discuss it",
      ],
      lines: [
        "You answered honestly.",
        "You told them something else.",
        "You said it was private.",
      ],
    },
    answers: [
      [
        r.ask,
        { tells: [who, "found", 12] },
        "You told it straight, and you didn’t say sorry in the wrong place.",
      ],
      [
        r.lie,
        { heat: 4, strain: 3 },
        "It was believed, or it was let go. You’ll never know which.",
        [
          who === "peer" ? 50 : 38,
          { tells: [who, "found", -16] },
          "It was a good story. They let you get to the end of it. Then they told you what they already knew.",
        ],
      ],
      [
        "Say you’d rather not talk about it",
        { tells: [who, "found", -2], strain: -2 },
        "You said that it was yours, and you’d tell them if that changed. It was quiet for a bit.",
      ],
    ],
  };
};
// Long after. The years come back with a coat on.
const after: Record<string, Scene> = {
  "after:straight": {
    title: "Twenty years of lanyards",
    when: (c) => c.s.pay > 0 || c.s.age >= 65,
    text: "They’re giving you a clock. There’s a speech, and it’s all about reliability. A young one from accounts asks what you did before. The room leans in, because nobody’s ever asked. You’ve still got the lanyard on.",
    answers: [
      [
        "Tell them",
        { tells: ["town", "told", 16], mood: 8 },
        "There was a silence. “That,” said somebody at the back, “explains the way you handle complaints.”",
      ],
      [
        "“This and that”",
        { mood: 3 },
        "They were quite happy with that. You wound the clock. It’s set for nights. You’ve never been able to make it change.",
      ],
    ],
  },
  "after:book": {
    title: "The twentieth printing",
    text: "Your book’s on a list, at a university. A student’s written to ask what the kettle symbolised. She’s got a theory. It’s about the state.",
    answers: [
      [
        "Tell her that it was a kettle",
        { mood: 6 },
        "She’s put that in. She says it’s “characteristically evasive”.",
      ],
      [
        "Tell her that she’s right",
        { mood: 5 },
        "You’re in a footnote now. You’re the footnote’s only living witness.",
      ],
      [
        "Go and give a talk",
        { cash: 500, mood: 8 },
        "A hundred of them wrote down everything that you said. You told them about Ludmila’s three envelopes. That was the only thing that got a clap.",
      ],
    ],
  },
  "after:quiet": {
    title: "Nobody asked",
    text: "You’ve been retired from it for so long that it’s like somebody else’s holiday. There’s a woman in the garden centre, about your age, with a very good walk. You both reach for the same trowel. You both know.",
    answers: [
      [
        "“Nights?” you say",
        { mood: 9 },
        "“Nights,” she said. You had tea. You didn’t say one word about it. It was like talking about nothing else.",
      ],
      [
        "Let her have the trowel",
        { mood: 4 },
        "She nodded. At the till, she turned round and did, very small, with one foot, about four seconds of something. Then she paid for her bulbs.",
      ],
    ],
  },
  "after:burnt": {
    title: "The milkman",
    text: "You did the voice today, by accident. You were only asking for stamps. It came out, warm and low and all in one piece, and you waited for the bad feeling, and it didn’t come.",
    answers: [
      [
        "Keep it, for special occasions",
        { mood: 9 },
        "You did it for the dentist. He dropped something.",
      ],
      [
        "Ring Ludmila and tell her",
        { mood: 8 },
        "She’s eighty-something. “I knew you’d left it here,” she said. “I’ve been keeping it warm.”",
      ],
    ],
  },
  "after:coop": {
    title: "Any other business",
    text: "The co-operative is twenty. There’s a cake, and a dispute about the cake. They’ve asked you, as a founder, to settle it. Forty people whom you’ve never met are all shouting, about something that belongs to them.",
    answers: [
      [
        "Settle it",
        { mood: 7 },
        "You ruled on the cake. They voted you down. You’ve never been so proud of anything.",
      ],
      [
        "Just listen to the noise",
        { mood: 10 },
        "Nobody asked anybody if they were allowed to speak. You had a corner piece.",
      ],
    ],
  },
  "after:safe": {
    title: "H. Bramble",
    text: "The flat with two doors has had four hundred and six people through it. They’ve sent you the visitors’ book. Nobody’s put a name. They’ve put what they had for breakfast, the first morning.",
    answers: [
      [
        "Read all of it",
        { mood: 11 },
        "Toast. Toast. Two eggs, and nobody shouted. Toast. I had a bath. Toast.",
      ],
      [
        "Go round and make some toast",
        { energy: -5, mood: 10 },
        "There was somebody there. You didn’t ask. She had marmalade. She wrote it in.",
      ],
    ],
  },
  "after:law": {
    title: "Section nine",
    text: "A young lawyer’s got you to come and watch. She’s using your law. She says, “Under section nine,” and the other side sits down. That’s all that happens. It takes about a minute. You wrote section nine on a bus.",
    answers: [
      [
        "Ask her for the piece of paper",
        { mood: 9 },
        "She signed it for you. You’d thought that you’d be signing it for her.",
      ],
      [
        "Tell her what’s wrong with section ten",
        { mood: 7 },
        "She got out a pen. You were there until they locked up.",
      ],
    ],
  },
  "after:sold": {
    title: "Luxury apartments",
    text: "They’ve turned the Nightjar into flats. There’s a show home, and you’ve gone in to look. The estate agent’s telling you that it used to be a cinema. You’re standing where the ski gloves were.",
    answers: [
      [
        "Tell him what it was",
        { mood: 7 },
        "He’s put it in the brochure. It’s gone up by eleven per cent. “Character,” it says.",
      ],
      [
        "Knock on the third pipe from the left",
        { mood: 9 },
        "It still does the note. Somebody upstairs knocked back.",
      ],
    ],
  },
  "after:taught": {
    title: "The folding chair, again",
    text: "You’ve had Ludmila’s chair for longer than she did. It’s been mended with a bit of the bar. A new one’s come in, with the wrong shoes, and is looking for somewhere to sit. You’ve one thing that you can tell them.",
    answers: [
      [
        "Say it before the hello",
        { mood: 8 },
        "You had them practise on the coat stand. The coat stand’s undefeated.",
      ],
      [
        "Three envelopes",
        { mood: 8 },
        "“What’s the third one for?” they said. You’ve never had to use yours. You gave it to them.",
      ],
      [
        "Give them the chair",
        { mood: 10 },
        "They didn’t know what it was. You told them that they would.",
      ],
    ],
  },
};
export const scenes: Record<string, Scene> = {
  ...people,
  ...rounds,
  ...crossings,
  ...Object.fromEntries(
    Object.entries(after).map(([key, scene]) => [
      key,
      { ...scene, due: true as const, after: true as const },
    ]),
  ),
  ...Object.fromEntries(
    Object.entries(roads).map(([who, road]) => [
      "found:" + who,
      found(who as Who, road),
    ]),
  ),
  ...Object.fromEntries(
    ruleIds.flatMap((id): [string, Scene][] => {
      const p = pushes[id];
      const turn = (c: C) =>
        ((c.n.rules[id]?.kept ?? 0) + (c.n.rules[id]?.broke ?? 0)) % 2;
      const strict = `The list on your fridge says “${rules[id].text}”. `;
      return [
        [
          "push:" + id,
          {
            title: p.title,
            again: true,
            // Once people know that you mean it, they stop asking.
            when: (c) => wrote(id)(c) && c.n.rules[id]!.kept < 3,
            text: (c) => strict + p.asks[turn(c)],
            answers: [
              [
                p.keep[0],
                { keep: id, name: -3, strain: -4 },
                (c) => p.keep[1][turn(c)],
              ],
              [
                p.bend[0],
                { bend: id, cash: p.bend[2], strain: 9, name: 2 },
                p.bend[1],
              ],
              [
                "Cross the rule off the list",
                {
                  cross: id,
                  cash: Math.round(p.bend[2] / 2),
                  strain: 4,
                  name: 4,
                },
                p.cross,
              ],
            ],
          },
        ],
        ["bent:" + id, p.after],
        [
          "gap:" + id,
          {
            title: p.missing.title,
            when: (c) => !c.n.rules[id] && !did(c.n, "crossed:" + id),
            text: p.missing.text,
            answers: [
              [
                `Write it down: “${rules[id].text}”`,
                { write: id, strain: -3 },
                p.missing.write,
              ],
              ["Leave it", { strain: 4, name: 2 }, p.missing.leave],
            ],
          },
        ],
      ];
    }),
  ),
};
// Somebody new for the book, with nothing said about whether it’s a good idea.
export const candidate = (s: Life): Client | undefined => {
  const n = s.nights!;
  const ids = (Object.keys(clients) as Client[]).filter(
    (id) => !n.book.includes(id) && !did(n, "dropped:" + id),
  );
  if (!ids.length) return undefined;
  const start = has(s, "client" + n.years, 0.5) ? n.years * 3 : n.years * 5 + 2;
  return ids[start % ids.length];
};
export const placeOf = (n: Nights) => kinds[n.kind].place;
export function context(s: Life): C {
  const n = s.nights!;
  return {
    s,
    n,
    peer: s.people.peer.name,
    friend: s.people.friend.name,
    alias: aliasOf(n),
    place: placeOf(n),
  };
}
export const say = (line: Line, c: C) =>
  typeof line === "string" ? line : line(c);
