import { a, bet, type Story } from "./events";

// What each lie does to you, and to whoever’s nearest.
export const fraudStories: Record<string, Story> = {
  plate: {
    kind: "grift",
    scene: (c) => ({
      title: "The brass plate",
      text: `The office is a room with a desk, a globe and a telephone that isn’t plugged into anything. This morning somebody walked in off the street. They’re called Mr Pim. They’ve got a pension, in a carrier bag. They saw the plate, and thought that you looked reliable.`,
      answers: {
        shoo: a(
          "Tell him to put it in a bank, and point to one",
          { cheer: 7, fray: 2 },
          "He thanked you. He came back at Christmas with shortbread. He’s told everybody at the bowls club, and now there are eleven of them wanting to be turned away.",
        ),
        bag: a(
          "Take the carrier bag",
          { take: 7000, cheer: -11, fray: 8, deed: "pim", who: "Mr Pim" },
          "It was $7,000, in tens, with an elastic band round each hundred. He asked for the bag back. It was a good bag.",
        ),
        job: a(
          "Offer him a job on the door",
          { cost: 600, fray: -8, cheer: 6 },
          "He’s got a cap. He’s the only honest thing in the building, and everybody who comes in looks at him and stops worrying.",
        ),
      },
    }),
  },
  greedy: {
    kind: "grift",
    step: 2,
    scene: (c) => ({
      title: "They’d like to put in more",
      text: `You let ${c.mark} win $3,000, as you do. ${c.m} has come back with the house. It’s the actual deeds, and they’re in a freezer bag. ${c.k} is standing behind ${c.m}, shaking one head very slightly, or possibly nodding it.`,
      answers: {
        yes: bet(
          "Take the house",
          c.lie(54),
          {},
          [
            {
              take: 26000,
              fray: 14,
              love: -10,
              cheer: c.way === "deserves" ? 6 : -9,
            },
            `You borrowed $26,000 against a house you’ve never been inside. ${c.m} described it to you. There’s a pear tree.`,
          ],
          [
            { fray: 16, close: 8 },
            "The bank rang about the deeds. You said that you were the drains. They’ve asked for the drains to ring back.",
          ],
        ),
        no: a(
          "Say that you couldn’t possibly",
          { love: 14, fray: -6, cheer: 5 },
          `${c.m} was so moved that there was a hug, with the freezer bag in the middle of it. ${c.k} hasn’t spoken to you since, except to say “pear tree”.`,
        ),
      },
    }),
  },
  minister: {
    kind: "grift",
    step: 3,
    scene: () => ({
      title: "A government department",
      text: "You’ve had a letter from a ministry. They’ve read about your bridge. It’s the one that you’ve been selling shares in, and it doesn’t go anywhere, because it isn’t there. They’d like to buy it. They’d like it to be opened by a duke.",
      answers: {
        sell: a(
          "Sell them the bridge",
          { take: 22000, fray: 15, close: 14, cheer: 9, deed: "bridge" },
          "They paid $22,000 on account. It was opened in the rain, from a marquee, by a duke who cut a ribbon and looked over the edge for a while. It’s on the maps now. People ring up to complain about the traffic.",
        ),
        lose: a(
          "Write back and say that it’s been washed away",
          { fray: -8, cheer: 5 },
          "They sent a wreath, and set up an inquiry. It’s still sitting. You were thanked, on page four, for your candour.",
        ),
      },
    }),
  },
  smallprint: {
    kind: "grift",
    step: 1,
    scene: (c) => ({
      title: "The best I’ve ever seen it done",
      text: `${c.chum} wants to show you something. It’s the oldest one there is. You drop a ring in the street, pick it up, and sell it to whoever’s standing there. ${c.k} says that it’s how you find out whether you’re any good. There’s a priest at the bus stop.`,
      answers: {
        priest: bet(
          "Sell the priest a ring",
          c.lie(62),
          {},
          [
            { gift: 9, chum: 8, take: 200, cheer: 4 },
            "He gave you $200 and blessed you. “I know that it’s brass,” he said. “I just thought you did it so nicely.”",
          ],
          [
            { gift: 4, cash: -200, chum: 5, cheer: -2 },
            `He sold it back to you. It took you as far as the church hall to work out how. ${c.k} had to sit down on the kerb.`,
          ],
        ),
        no: a(
          "Buy a bus ticket",
          { chum: -6, cheer: 2 },
          `You sat next to the priest. He showed you his rings. He’s got about nine.`,
        ),
      },
    }),
  },
  leg: {
    kind: "doctor",
    scene: (c) => ({
      title: "Is there a doctor?",
      text: `There’s a man on the floor of the restaurant, and he’s gone a colour. ${c.partner || c.friend} has just looked at you. Everybody has. You’ve told eleven people in this room that you’re ${c.alias}.`,
      answers: {
        ring: a(
          "Ring for a real one, and hold his hand",
          { cheer: 7, fray: 5, tire: 10, deed: "held on" },
          "You said that you’d want a second opinion. You held his hand for nine minutes, and told him about your holidays. He lived. He’s told everybody that it was the calm. There was no calm. You’ve still got the marks from his ring.",
        ),
        back: bet(
          "Remember page forty of the book",
          c.lie(50),
          {},
          [
            { cheer: 12, gift: 6, fray: -10, deed: "page forty" },
            "It was a fishbone. It landed on the next table, in a trifle. They stood up and clapped. You went and sat in a cubicle with your feet up until your knees worked.",
          ],
          [
            { cheer: -16, fray: 14, close: 10, deed: "page forty-one" },
            "It was page forty-one that you wanted. The ambulance people were quick and kind, and one of them looked at you for a bit too long. He’s alive. He doesn’t say your name properly any more. He doesn’t say any of them.",
          ],
        ),
      },
    }),
  },
  nurse: {
    kind: "doctor",
    step: 2,
    scene: () => ({
      title: "Sister Adebayo knows",
      text: "Sister Adebayo has run this ward for thirty years. For six months she’s been standing half a step behind you and saying things like, “I expect you’ll want the blue ones, Doctor.” It’s always been the blue ones. Tonight she’s shut the door. “How long have you got left on the lease?” she says.",
      answers: {
        true: a(
          "Tell her",
          {
            cheer: 8,
            fray: -8,
            skill: 6,
            deed: "sister",
            who: "Sister Adebayo",
          },
          "“I’ve had forty real ones,” she said. “You’re the only one who asks.” She’s made you promise to touch nobody without her. On Thursdays, after the round, she teaches you how to do it. You’re not allowed the scissors.",
        ),
        threat: a(
          "Say that you’d hate to have to report her",
          { cheer: -12, fray: -4, close: 14, gift: 3 },
          "She said, “Very good, Doctor.” The next morning you put out your hand for the blue ones, and there was nobody there.",
        ),
        leave: a(
          "Leave tonight",
          { cheer: 3, step: -1, fray: -10 },
          "She watched you go from the window. You’ve started again at a place across town, where nobody says anything about the blue ones, and you worry about it all the time.",
        ),
      },
    }),
  },
  ward: {
    kind: "doctor",
    step: 3,
    odds: 1,
    yearly: 0.55,
    scene: (c) => ({
      title: "Bed six",
      text: `Mrs Quennell in bed six has died. She was eighty-eight, and she was very ill, and it might well have happened anyway. You said that it was wind. It’s the “might” that you keep going back to. Her son is in the corridor. He wants to thank ${c.alias}.`,
      answers: {
        thanks: a(
          "Let him thank you",
          { cheer: -14, gift: 4, deed: "bed six", who: "Mrs Quennell" },
          "He held your hand in both of his. He’d brought you her good scarf. You wear it. You’ve no idea why you wear it.",
        ),
        stop: a(
          "Take off the coat, and tell him",
          {
            cheer: -4,
            deed: "bed six told",
            who: "Mrs Quennell",
            warm: 20,
            arrest: true,
          },
          "He didn’t shout. He asked you to say it again, more slowly, and then he asked if she’d been frightened. You said no, and it was true. You were with her. It’s the one bit of it that you’ve got.",
        ),
        paper: a(
          "Change the chart",
          {
            cheer: -18,
            fray: -6,
            close: 12,
            deed: "chart",
            who: "Mrs Quennell",
          },
          "It’s one number. You changed a three to an eight. You see it on buses, on doors and on birthday cards.",
        ),
      },
    }),
  },
  conference: {
    kind: "doctor",
    step: 2,
    scene: (c) => ({
      title: "The keynote",
      text: `They’ve asked ${c.alias} to speak to four hundred surgeons. The subject’s been left up to you. You’ve got one slide. It’s of a duck.`,
      answers: {
        duck: bet(
          "Talk about listening for forty minutes",
          c.lie(60),
          { tire: 10 },
          [
            { take: 4000, gift: 6, cheer: 9, fray: -4 },
            "You said that you’d never met a patient who didn’t know what was wrong. You’d had to rely on it. There was a standing ovation. They’ve got the duck up in Stockholm.",
          ],
          [
            { fray: 16, close: 6, cheer: -4 },
            "There were questions. One was about the spleen. You said that you’d come back to the spleen. Four hundred people waited for the spleen.",
          ],
        ),
        fog: a(
          "Be kept away by fog",
          { fray: 3 },
          "It was a clear day. You sent the duck, with your apologies. They discussed it without you, and there’s a paper coming out.",
        ),
      },
    }),
  },
  cockpit: {
    kind: "pilot",
    scene: () => ({
      title: "Would you like to have a go?",
      text: "You’re in the spare seat, at thirty-six thousand feet, in your hat. The captain’s been telling you about his divorce. He undoes his belt. “I’m going to stretch my legs,” he says. “You have her for a minute.” He means the aeroplane.",
      answers: {
        hold: a(
          "Hold on to it and don’t move",
          { cheer: 6, gift: 7, tire: 10, deed: "held it" },
          "It was the longest four minutes that anybody’s ever had. It’s a machine, and it more or less flies itself, and you’ve never been so grateful to anything. “Smooth as butter,” he said, when he came back. You’d bitten through your pen.",
        ),
        eye: a(
          "Say that you’ve got something in your eye",
          { fray: 7 },
          "Both of them had a look for it. The co-pilot had a torch. They were very thorough and very kind, and nobody at all was looking out of the front.",
        ),
      },
    }),
  },
  cheque: {
    kind: "pilot",
    step: 2,
    scene: (c) => ({
      title: "The cashier’s necklace",
      text: "You’ve cashed forty of your own cheques, in forty towns, on the strength of the hat. The cashier in this one is about nineteen. She’s got a small aeroplane on a chain round her neck. She wants to know if it’s hard. She’s got the forms at home. She hasn’t dared.",
      answers: {
        cash: a(
          "Cash the cheque and wish her luck",
          { take: 6000, fray: 6, cheer: -3 },
          "It was the forty-first. They’ll have taken it out of her wages. It came to you over the sea, all at once, with the ice melting.",
        ),
        help: a(
          "Tear it up, and fill in the forms with her",
          {
            cheer: 12,
            deed: "cashier",
            due: ["captain", 16],
            fray: 2,
          },
          "You did it on the counter. There was a queue out of the door. Under “reason for applying” you told her to put what she’d told you. You had to borrow the bus fare.",
        ),
        charm: bet(
          "Ask her to open the safe, for a bet",
          c.lie(40),
          {},
          [
            { take: 16000, cheer: 6, fray: 14, gift: 6 },
            "She opened it. You’ve never known why. You think that it was the way you said “for a bet”, as if you were both nine.",
          ],
          [
            { fray: 15, close: 14, cheer: -5 },
            "She laughed, and you laughed, and she laughed again with one foot on a button.",
          ],
        ),
      },
    }),
  },
  crew: {
    kind: "pilot",
    step: 2,
    scene: () => ({
      title: "A revolution, and a goat",
      text: "There’s a layover, and a revolution. You’re the senior uniform in the hotel. There are eight cabin crew, a diplomat and, for reasons that nobody’s got to the end of, a goat. They’ve all lined up in the lobby. They’re waiting for the captain to say what to do.",
      answers: {
        lead: bet(
          "Lead them to the border",
          62,
          { tire: 20 },
          [
            { cheer: 16, gift: 8, fray: -12, deed: "border" },
            "You walked in front for eleven miles in the hat. Soldiers saluted it. At the border you were asked for your papers, and the goat ate them. There’s a photograph. You look exactly like a captain.",
          ],
          [
            { cheer: -5, cash: -3000, fray: 6 },
            "You led them to a different border. It was the same revolution. It cost you $3,000 and the goat.",
          ],
        ),
        bar: a(
          "Tell them the bar’s open",
          { cheer: 5, fray: 4 },
          "It was over by Thursday. The new government had the same curtains. Everybody said that you’d kept your head, and you had. It was on the bar.",
        ),
      },
    }),
  },
  trainees: {
    kind: "pilot",
    step: 3,
    scene: (c) => ({
      title: "Thirty pairs of eyes",
      text: `You’ve been asked to sign off thirty trainees as fit to fly. It’s only a signature. It’s ${c.alias}’s signature. The ninth one down, a lad called Tansley, has told you privately that he shuts his eyes when they land.`,
      answers: {
        fail: a(
          "Fail Tansley, and pass the rest",
          { cheer: 4, fray: 6, deed: "tansley", who: "Tansley" },
          "He cried, and then said, “Oh, thank God.” He runs a garden centre now. It’s the only thing you did in that uniform that a real one should have.",
        ),
        all: a(
          "Sign for all of them. They’ll be checked again",
          { cheer: -8, take: 3000 },
          "They’ll have been checked again. You’re nearly sure. You’ve started going by train.",
        ),
      },
    }),
  },
  nursery: {
    kind: "heir",
    scene: () => ({
      title: "Nanny will know",
      text: "She’s ninety-one. She bathed the child who was lost, every night for four years. She’s been brought down in a chair, with a rug. The family is standing round the walls. She’s holding out her hands for your face.",
      answers: {
        kneel: a(
          "Kneel down, and let her",
          { cheer: -4, fray: -14, gift: 6, deed: "nanny" },
          "Her hands smelt of lavender. She took a long time over your ears. “Yes,” she said, loudly, to the room. Then she bent down, and said in one of the ears, “You’ll do. They’ve been so sad.”",
        ),
        song: bet(
          "Sing the thing that you paid a housemaid $50 for",
          61,
          { cost: 50 },
          [
            { fray: -18, cheer: 4, gift: 4 },
            "You did two lines of it, very quietly, as if it had just come up. Somebody dropped a glass. It’s a terrible thing to be good at.",
          ],
          [
            { fray: 16, close: 6 },
            "It was the wrong brother’s song. She patted your cheek. “That was Edmund’s,” she said. Edmund was by the piano.",
          ],
        ),
      },
    }),
  },
  stairs: {
    kind: "heir",
    step: 2,
    scene: (c) => ({
      title: "The one who doesn’t believe you",
      text: `There’s a cousin called Hartley, who’d have had it all if you’d stayed lost. He’s been measuring your room when you’re out. Tonight he’s at the top of the stairs in a dressing gown. “I don’t care who you are,” says Hartley. “I only want to know what you want for it.”`,
      answers: {
        price: a(
          "Name a price",
          { take: 24000, end: "free", cheer: 3, gift: 3 },
          `He wrote it out on the banister. It was $24,000. You were gone before the kippers. They told people that ${c.alias} had never got over it, and there’s a second little stone now by the lake, beside the first.`,
        ),
        hurt: bet(
          "Call him cousin, and forgive him, loudly",
          c.lie(58),
          {},
          [
            { fray: -10, cheer: 6, gift: 5 },
            "Doors opened. You said that there was no need for him to be on his knees. He wasn’t. By the time that they’d all got there he was, looking for his glasses.",
          ],
          [
            { fray: 14, close: 14 },
            `He smiled. “You’d have called me Bunny,” said Hartley. “Everybody did.” He’s sent for ${c.hunter}.`,
          ],
        ),
      },
    }),
  },
  christmas: {
    kind: "heir",
    step: 3,
    scene: (c) => ({
      title: "Her ladyship’s present",
      text: "Your mother, who isn’t, has given you a box. It’s got twenty-six presents in it. There’s one for each birthday, wrapped, with the date on. She bought them anyway, every year, in case. She’d like you to open them all now. The first one’s a wooden duck.",
      answers: {
        open: a(
          "Open every one",
          { cheer: -9, fray: -12, love: 10, tire: 10, deed: "duck" },
          "It took until midnight. You said thank you twenty-six times, in a voice that got a bit older each time. You’ve kept the duck. There’s a case for saying that it’s the only thing you ever really stole.",
        ),
        tell: a(
          "Tell her, before you get to the duck",
          { cheer: 5, warm: 14, deed: "told her", end: "clean" },
          `She was quiet for a while. “I know, dear,” she said. “I’ve known since the soup. You eat like somebody who’s been hungry.” She asked if you’d open them anyway. ${c.alias} did, and then you went.`,
        ),
        sell: a(
          "Open them, and have the watch valued",
          { take: 9000, cheer: -13, fray: 8 },
          "It was the one for twenty-one. It’s engraved. The man in the shop read it, and then looked at you, and knocked fifty off.",
        ),
      },
    }),
  },
  portrait: {
    kind: "heir",
    step: 1,
    scene: () => ({
      title: "The hundred and twelve cousins",
      text: "There’s a wall of portraits going up the stairs, and you’ve learned them all on cards. You were doing nicely. There’s a gap, though, between Great-uncle Fitzroy and the bishop. It’s a paler square, with a nail. Everybody’s stopped to see what you’ll say.",
      answers: {
        weep: bet(
          "Touch the nail, and say nothing",
          64,
          {},
          [
            { fray: -10, gift: 6, cheer: 4 },
            "They went on up without a word. At the top, somebody said, “So you do remember.” You’d give a good deal to know what.",
          ],
          [
            { fray: 10 },
            "It was a mirror. It’s being cleaned. You’d been standing there with your eyes shut and your fingers on the nail, for about a minute.",
          ],
        ),
        ask: a(
          "Ask who’s missing",
          { fray: 5, cheer: 3 },
          "“You are,” said your grandmother. She’d had it moved to her room. You’ve been shown it. It’s a fat child with a hoop, and you’ve got to be photographed beside it.",
        ),
      },
    }),
  },
  oven: {
    kind: "forger",
    scene: (c) => ({
      title: "Gas mark two",
      text: `You’ve got a harbour scene in the oven, from about 1780. ${c.partner || c.friend} has come in early with a chicken. ${c.partner || c.friend} has turned the oven up.`,
      answers: {
        save: a(
          "Get it out with your bare hands",
          { shape: -4, gift: 7, cheer: 5, deed: "harbour" },
          "It had cracked, all over, like a plate. It was perfect. You’d been trying to get it to do that for three years. You can’t feel two of your fingers, and you’ve written down “chicken”.",
        ),
        leave: a(
          "Say nothing, and have the chicken",
          { cheer: 2, cash: -300 },
          "It came out as a night scene. The chicken had a taste of the sea.",
        ),
      },
    }),
  },
  expert: {
    kind: "forger",
    step: 2,
    scene: (c) => ({
      title: "Sir Alban has a doubt",
      text: "Sir Alban Pettifer has looked at one of yours for an hour and a half, with a glass. He knows more about this painter than the painter did. He’s written four books. If yours is wrong then so are two of the books, because yours is in them. “I do see,” says Sir Alban, “a very slight difficulty.”",
      answers: {
        books: bet(
          "Ask him which edition",
          c.lie(66),
          {},
          [
            { take: 14000, fray: -8, gift: 5, cheer: 7 },
            "He took off his glasses. He put them on again, and the difficulty had gone. He’s written a letter. He calls it “the last great discovery of my career”, and his hand was shaking.",
          ],
          [
            { fray: 18, close: 12, cheer: -4 },
            "“I’d rather be a fool than a crook,” said Sir Alban, and closed the bag. He burned the books himself, on his lawn, and rang the police with the soot still on him.",
          ],
        ),
        take: a(
          "Agree with him, and take it home",
          { fray: -5, warm: 4, cheer: 1 },
          "“I’m so glad,” he said. “I’d started to like it.” It’s in your hall. You’ve started to like it, too.",
        ),
      },
    }),
  },
  gallery: {
    kind: "forger",
    step: 3,
    scene: (c) => ({
      title: "Room nine",
      text: "It’s hanging in Room nine. It’s got a rope round it, and a bench. There’s a school party sitting on the floor, all copying it, with their tongues out. The teacher’s telling them that nobody alive could paint like that. It’s got his name on the wall, in brass. You did it in the shed.",
      answers: {
        say: a(
          "Tell one of the children",
          { cheer: 14, fray: 7, deed: "room nine", due: ["child", 20] },
          "She looked at you, and at it. “Prove it,” she said. You told her that there was a mouse under the boat, with your initials on it. She went and had a look. She turned round with her whole face lit up, and didn’t tell a soul.",
        ),
        bench: a(
          "Sit on the bench until they close",
          { cheer: 3, gift: 3 },
          "Two hundred people looked at it. One of them cried. You’d put the light in from your own bedroom window, and nobody’s ever going to know that but you.",
        ),
        another: a(
          `Offer them its “sister”`,
          { take: 21000, fray: 15, close: 9 },
          "They’d always felt that there must be one. You’re doing it now. You’ve run out of the good white, and have bought some more in a shop.",
        ),
      },
    }),
  },
  own: {
    kind: "forger",
    step: 1,
    scene: () => ({
      title: "One of your own",
      text: "You did one last week that wasn’t anybody’s. It’s a chair, with a coat on it. You weren’t thinking about how he’d have done it, or how she would. You signed it with your own name, and stood back, and it looked like a mistake.",
      answers: {
        show: bet(
          "Put it in for the summer show",
          38,
          { cost: 100 },
          [
            { cheer: 16, cash: 700, skill: 4, deed: "chair" },
            "It sold on the first day, for $700, to a woman who said that the coat looked as if it was waiting. It’s the least that anybody’s ever paid you. You’ve kept the receipt.",
          ],
          [
            { cheer: -7, deed: "chair refused" },
            "It came back with a slip. It said that it was “competent, but lacked a voice”. The same week a museum paid a fortune for one of your voices.",
          ],
        ),
        over: a(
          "Paint a harbour over it",
          { cheer: -5, take: 5000 },
          "It’s a very good harbour. If you ever get it X-rayed there’s a coat in the sky.",
        ),
      },
    }),
  },
  widow: {
    kind: "seer",
    scene: (c) => ({
      title: "Is he all right?",
      text: "She’s about seventy, and she’s put the money down already, in a line. She only wants to know if he’s all right. She doesn’t want a message. He wasn’t one for messages. You’ve seen his name, in the ring, when she took off her glove.",
      answers: {
        yes: a(
          "“He’s all right”",
          { cheer: 3, take: 40, gift: 3 },
          "She breathed out. You’d think that she’d been holding it for a year. She left the $40, and a boiled sweet, and she never came back, which is how you know that it worked.",
        ),
        more: bet(
          "Say that there’s something he needs to tell her",
          c.lie(66),
          {},
          [
            { take: 5500, cheer: -12, fray: 7, deed: "widow" },
            "He’d a great deal to tell her. It took thirty-one Wednesdays. In the end he said goodbye, because she’d sold the piano.",
          ],
          [
            { fray: 9, cheer: -4 },
            "“No,” she said. “That’s not him.” She picked up the money, one note at a time. “He’d never have said ‘needs’.”",
          ],
        ),
        free: a(
          "Push the money back, and put the kettle on",
          { cheer: 11, fray: -2 },
          "She told you about him for two hours. You didn’t hear a thing from the other side, and you’d quite have liked to. He’d built a boat in a bedroom.",
        ),
      },
    }),
  },
  police: {
    kind: "seer",
    step: 2,
    scene: (c) => ({
      title: "They’ve run out of other ideas",
      text: `The police are at the door of the booth, with their hats off. There’s a boy missing. It’s been four days. They don’t believe in it, they say, but his mother does. She’s in the car. It’s ${c.h} who won’t look at you.`,
      answers: {
        no: a(
          "Go out to the car and tell her that you can’t",
          { cheer: -3, warm: 20, fray: 8, close: -8, deed: "told the mother" },
          "You said that you made it up. You said that you’d made all of it up, always. She held on to your hand anyway. They found him that night, in a barn, by looking.",
        ),
        guess: bet(
          "Say “water”",
          30,
          {},
          [
            { cheer: 6, take: 9000, fray: -16, deed: "found boy" },
            "There’s always water. He was in a boathouse, cold and cross and alive. They rang the church bells. You’ve been asked to do four murders and a cat.",
          ],
          [
            { cheer: -18, fray: 14, warm: -20, close: 14, deed: "said water" },
            "They dragged the river for two days. He was in a barn, eight miles off, the whole time. He was all right. It was very nearly not, and it was because everybody was at the river.",
          ],
        ),
      },
    }),
  },
  real: {
    kind: "seer",
    step: 2,
    odds: 0.6,
    scene: (c) => ({
      title: "You don’t know where that came from",
      text: `You were halfway through a perfectly ordinary Thursday. You’d said that you were getting a J. Then you told the man that it wasn’t his fault about the gate. You don’t know what gate. He’s gone white. He’s asking you how you know about the gate.`,
      answers: {
        go: a(
          "Say it again, and see if there’s any more",
          { cheer: 4, gift: 10, deed: "gate" },
          "There wasn’t any more. You’ve sat there since, on slow days, with your eyes shut and your hands flat, saying “gate”.",
        ),
        trick: a(
          "Tell him that everybody’s got a gate",
          { cheer: -3, fray: 6 },
          `It’s true. Everybody has. You said so to ${c.k}, too, and to yourself, and to the ceiling.`,
        ),
      },
    }),
  },
  theatre: {
    kind: "seer",
    step: 3,
    scene: (c) => ({
      title: "Nine hundred people and an earpiece",
      text: `You’re on stage in the big theatre, with ${c.crew ? c.k : "a hired man"} in your ear, reading out what they wrote on the cards in the foyer. The earpiece has just picked up a minicab. “I’m getting somebody called Dave,” you’ve said. “He’s at the station. He’s been there for twenty minutes.”`,
      answers: {
        on: bet(
          "Go with Dave",
          c.lie(64),
          {},
          [
            { take: 8000, cheer: 12, gift: 6 },
            "A woman stood up in the balcony, sobbing. It was her Dave. He’d always been late. You brought him the whole way home, by the ring road, and there wasn’t a dry eye at the lights.",
          ],
          [
            { fray: 17, cheer: -6, cash: -2500 },
            "Dave came in at the back. He wanted to know who’d ordered a cab. You gave everybody their money back, and Dave a tip.",
          ],
        ),
        stop: a(
          "Take out the earpiece, and tell them how it’s done",
          { cheer: 10, fray: 10, warm: 12, deed: "earpiece" },
          "You showed them everything: the cards, the J and the holding of the elbow. They loved it. Forty of them queued up afterwards, and asked if you’d do it to them anyway.",
        ),
      },
    }),
  },
  jar: {
    kind: "guru",
    scene: (c) => ({
      title: "What’s in it?",
      text: `The jar’s doing well. It’s bay leaves, gravel and warm water, and you shake it at dawn. A man has written to ask what’s in it. He’s a chemist. He’s very polite. He’s enclosed a stamped envelope, and a second one in case the first is lost.`,
      answers: {
        intent: a(
          "Write back, “Intention”",
          { gift: 4, take: 2500, fray: 4 },
          "He wrote again to ask how many milligrams. You put “four” on the label. It’s been on the label ever since, and you’ve had to bring out a stronger one.",
        ),
        tell: a(
          "Send him the recipe",
          { fray: 8, cheer: 5 },
          "He made some. He sent you a photograph of himself, shaking it, at dawn, in a cardigan. “Nothing’s happened,” he’d written, “but I’ve seen eleven sunrises.”",
        ),
      },
    }),
  },
  stopped: {
    kind: "guru",
    step: 2,
    odds: 1,
    yearly: 0.55,
    scene: () => ({
      title: "Somebody’s stopped taking their tablets",
      text: "There’s a woman on the retreat called Noreen. She’s glowing, and she’s told everybody why. She’s stopped her tablets. She’s flushed them. She did it on the Tuesday, after your talk about letting go. You were talking about furniture.",
      answers: {
        doctor: a(
          "Drive her to a hospital yourself, in the robe",
          { cheer: 7, tire: 20, fray: 8, deed: "joan", who: "Noreen" },
          "You shouted at her for eleven miles. You told her that it was gravel. You told a nurse that it was gravel. Noreen’s all right. She’s told everybody that you shouted the fear out of her.",
        ),
        letter: a(
          "Have her sign something",
          {
            cheer: -14,
            close: 12,
            fray: 6,
            deed: "joan signed",
            who: "Noreen",
          },
          "She signed it, and drew a sun. She was ill by the autumn, and it was the sort of ill that you don’t get all the way back from. The sun’s what the solicitor keeps pointing at.",
        ),
        stage: a(
          "Tell the whole room to take whatever their doctor gave them",
          { cheer: 4, fray: 4, warm: 8, deed: "joan", who: "Noreen" },
          "You called it the Eighth Practice. You had them hold the tablet up to the light first. It’s the only one of the nine that’s ever done anybody any good.",
        ),
      },
    }),
  },
  rivalguru: {
    kind: "guru",
    step: 2,
    scene: (c) => ({
      title: "The War on Porridge",
      text: `You’ve built it all on cold porridge. There’s a man called Bodhi Clive who’s going round saying that porridge is violence. He’s got a beard and better lighting. Half of your lot have gone over to him, and they’ve taken the mats.`,
      answers: {
        debate: bet(
          "Challenge him to a silent debate",
          c.lie(55),
          {},
          [
            { take: 9000, cheer: 11, fray: -6 },
            "It went on for three hours. He coughed. They carried you out on a mat.",
          ],
          [
            { cheer: -5, cash: -2500 },
            "He was better at it. There was something about how he didn’t say it. You had to buy back your own mats.",
          ],
        ),
        merge: a(
          "Take him to lunch",
          { take: 6000, cheer: 6, fray: 4, gift: 4 },
          "You both had the steak. His name’s Clive Bodfish. You’ve agreed that porridge is violence on weekdays, and split the weekends.",
        ),
      },
    }),
  },
  believer: {
    kind: "guru",
    step: 3,
    scene: (c) => ({
      title: "It worked",
      text: `You’ve been doing the breathing. You only did it at first because there were cameras. You’ve slept. Your back’s stopped. You were nice to somebody in a car park. You’ve gone through the whole book, looking for the trick, and you wrote it, so you’d know. ${c.k} says that you’ve got a funny look.`,
      answers: {
        yes: a(
          "Get up at five tomorrow, on purpose",
          { cheer: 13, shape: 8, gift: -6, deed: "believer" },
          "The sun came up. You shook the jar. You felt an absolute fool, and you’ve done it every day since. You haven’t told anybody at the Institute, because they’d be insufferable.",
        ),
        no: a(
          "Have a bacon sandwich until it goes away",
          { cheer: 3, shape: -4, gift: 4 },
          "It took four. You felt terrible by lunch, and very much more like yourself.",
        ),
      },
    }),
  },
  minutes: {
    kind: "spy",
    scene: (c) => ({
      title: "Any other business",
      text: `There are seven people in the group that you’re reporting on. You’ve worked something out. The treasurer’s an informer. So’s the one with the flask. You’ve watched them all, and as far as you can tell the only real one’s ${c.mark}, who does the biscuits.`,
      answers: {
        keep: a(
          "Keep it going. Somebody’s got to",
          { take: 3000, cheer: 8, gift: 4 },
          `You’ve all been terribly good at turning up. There’s a rota. There’s a bank account. ${c.m} says that it’s never been so well attended, and that it gives you hope.`,
        ),
        tell: a(
          `Tell ${c.m}`,
          { love: 16, fray: 12, cheer: 5, close: 6 },
          `“I know,” said ${c.m}. “I’ve been getting better biscuits in.” ${c.m} would rather have six spies on a Thursday than nobody at all.`,
        ),
      },
    }),
  },
  leaflet: {
    kind: "spy",
    step: 2,
    scene: (c) => ({
      title: "They’d like it to be a bit worse",
      text: `The person who doesn’t give a name has pushed your report back across the table. It’s all jam and leaflets. “Upstairs can’t do anything with jam,” they say. “Couldn’t one of them have said something about a railway?” ${c.mark} did say something about a railway. It was that it was late.`,
      answers: {
        write: a(
          "Write “railway”",
          { take: 12000, cheer: -15, love: -4, deed: "railway", who: c.mark },
          `They came for ${c.m} at six in the morning. It was fourteen months before anybody asked to see the bit about the railway. You were at the gate when ${c.m} came out, because you’d been told to be. ${c.m} was so glad to see you.`,
        ),
        jam: a(
          "Give them the jam again, with quantities",
          { cheer: 8, fray: 6, take: 400 },
          "You put in the sugar. Somebody upstairs has made some. They’ve asked if the group’s got anything on chutney.",
        ),
        warn: a(
          `Leave the page where ${c.m} will find it`,
          {
            love: 18,
            fray: 14,
            close: 8,
            cheer: 7,
            deed: "warned",
            who: c.mark,
          },
          `It was in the biscuit tin. Nobody said anything. The next Thursday there were two chairs fewer, and somebody had put a cushion on yours.`,
        ),
      },
    }),
  },
  swap: {
    kind: "spy",
    step: 2,
    scene: (c) => ({
      title: "The other side would like to buy you lunch",
      text: `It’s a much better lunch. There’s a cloth. This person doesn’t give a name either, and it’s not the same name that the other one doesn’t give. They know all about you. They’d like you to carry on exactly as you are, and send them a carbon copy.`,
      answers: {
        both: bet(
          "Take both wages",
          c.lie(60),
          {},
          [
            { take: 18000, gift: 8, fray: 12, cheer: 6, deed: "both sides" },
            "You’re the only person who’s ever read all of it. Neither side’s got the faintest idea what’s going on. You’ve stopped sleeping on your left, though you couldn’t say why.",
          ],
          [
            { fray: 20, close: 16, cheer: -8 },
            "It was the same side. It was a test. They made you pay for the lunch.",
          ],
        ),
        report: a(
          "Eat the lunch, and report it",
          { cheer: 3, fray: -8, take: 1500 },
          "You were commended. It’s in a file. You’re allowed to come and look at the file, on Wednesdays, through a glass.",
        ),
      },
    }),
  },
  meantit: {
    kind: "spy",
    step: 3,
    scene: (c) => ({
      title: "You made a speech",
      text: `You were only meant to be sitting there. But somebody said something stupid, and you got up. You spoke for ten minutes about what was fair. They stood on the chairs. ${c.mark} was crying. You’d forgotten that you were working. You’ve got to go home now and write a report on the speaker.`,
      answers: {
        write: a(
          "Write it up",
          { cheer: -9, take: 4000, fray: -6 },
          "“Dangerous,” you put. “Sincere.” You looked at that word for a long time and then you underlined it.",
        ),
        blank: a(
          "Send in a blank page",
          { cheer: 9, love: 12, close: 8, fray: 7, deed: "blank page" },
          "It came back with a tick on it. Nobody reads them. You’d been betraying people for years, to a cupboard.",
        ),
      },
    }),
  },
};
