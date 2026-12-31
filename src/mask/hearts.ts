import { a, bet, type Story } from "./events";

// Lies that somebody’s in love with. Everybody in these is a grown-up.
export const heartStories: Record<string, Story> = {
  waltz: {
    kind: "suitor",
    scene: (c) => ({
      title: "Table for two",
      text: `The band’s playing the one that you always say is your favourite. ${c.mark} has remembered, and has slipped them something to play it twice. ${c.m} dances like somebody getting off a boat. You’re leading. You’re counting the pearls.`,
      answers: {
        count: a(
          "Forty-four",
          { gift: 5, cheer: 2, fray: -4 },
          "You asked, in the taxi, whether they’d been a grandmother’s. They’re paste. They’d sold the real ones to pay for the hotel, to meet somebody like you.",
        ),
        lose: a(
          "Lose count, and don’t start again",
          { love: 16, cheer: 11, gift: -3, deed: "danced", who: c.mark },
          "The band went home. You both went on for a bit without them. Your feet have never been so badly trodden on.",
        ),
      },
    }),
  },
  aunt: {
    kind: "suitor",
    step: 2,
    scene: (c) => ({
      title: "The aunt always knows",
      text: `${c.mark}’s Aunt Euphemia has asked you into the greenhouse. She’s got secateurs. “I was married to one of you,” she says. “Eleven months. Lovely manners. He took the car, the silver and the dog.” She snips something. “I’d have given him the silver.”`,
      answers: {
        dog: a(
          "Ask what the dog was called",
          { love: 6, fray: -10, cheer: 5, gift: 4 },
          "It was Captain. She had to stop for a bit. She’s decided to say nothing until the spring. “You’ll have gone by then or you’ll have stayed,” she said. “I’ll know which, by the daffodils.”",
        ),
        car: bet(
          "Say that you don’t even drive",
          c.lie(56),
          {},
          [
            { fray: -6, gift: 4 },
            "She looked at your hands. She let you go. You’ve had to be driven everywhere for a year, by a person who hums.",
          ],
          [
            { fray: 15, close: 6, love: -6 },
            "“That’s what he said,” said Aunt Euphemia. She’d had your car moved. It’s in the pond.",
          ],
        ),
      },
    }),
  },
  altar: {
    kind: "suitor",
    step: 3,
    odds: 1,
    yearly: 0.6,
    scene: (c) => ({
      title: "The day itself",
      text: `It’s the morning of the wedding. You weren’t meant to be here for it. You were meant to be on the 7.15 with the difficulty and the envelope, but ${c.m} hid a sandwich in your coat, with a note, in case you got nervous and forgot to eat. The note says, “It’s only me.”`,
      answers: {
        train: a(
          "Catch the 7.15",
          {
            take: 18000,
            cheer: -13,
            love: -60,
            deed: "jilted",
            who: c.mark,
            end: "free",
          },
          "You ate the sandwich at the second station. It was cheese. You’ve had a great many sandwiches since then, in a great many hotels.",
        ),
        church: a(
          c.partner ? null : "Go to the church, and be there",
          {
            cheer: 16,
            deed: "stayed",
            who: c.mark,
            end: "became",
            do: () => {
              c.c.sham = { kind: "suitor", from: c.s.age, pay: 2400 };
            },
          },
          `You got as far as your own name. You said the real one. There was a rustle, and ${c.m} said, “How do you spell that?” It isn’t legal. You’ve lived three doors apart ever since, and have breakfast.`,
        ),
        vestry: a(
          `Find ${c.m} beforehand, and say it all`,
          {
            cheer: 2,
            cost: 0,
            warm: 10,
            deed: "vestry",
            who: c.mark,
            end: "clean",
          },
          `${c.m} listened to it all in the vestry, in the good shoes. “I paid the band,” said ${c.m}. So you danced, the two of you, in front of a hundred and ten people who’d been told that it was off, and then you went.`,
        ),
      },
    }),
  },
  letters: {
    kind: "suitor",
    step: 1,
    scene: (c) => ({
      title: "Nine of them",
      text: `You’re writing to nine people at once. You’ve a system, with coloured paper. This morning you had a letter back on the yellow, and it’s from ${c.mark}. It’s about you. It’s about the way you look at the door. Nobody’s ever noticed that you look at the door.`,
      answers: {
        answer: a(
          "Write back, on white",
          { love: 16, cheer: 7, fray: 6 },
          "It took you all day. You didn’t use any of the phrases. The other eight got the one about the moon.",
        ),
        system: a(
          "Keep to the system. It’s a yellow",
          { take: 1800, cheer: -4, gift: 5 },
          "You sent the one about the moon. Three of them sent money for the fare. You’ve stopped looking at the door, and it’s made your neck ache.",
        ),
      },
    }),
  },
  sprouts: {
    kind: "double",
    scene: (c) => ({
      title: "The wrong lunchbox",
      text: `You’re on a train between one house and the other. You’ve opened your sandwiches. They’re egg. ${c.partner} never does egg. It’s got a note in it, for you, from ${c.mark}, and in your other pocket there’s a note from ${c.partner}, and they both say to buy milk.`,
      answers: {
        milk: a(
          "Buy two pints of milk",
          { fray: -5, cheer: 5, cash: -4 },
          "You were thanked for it twice. You lay awake, in one of the beds, thinking that nobody’s ever been so looked after or deserved it less.",
        ),
        ledger: a(
          "Draw up a proper timetable",
          { fray: -13, gift: 5, cheer: -4, tire: 10 },
          "It’s got colours, and it’s got a column for what you’re supposed to be upset about. You’ve hidden it inside the instructions for a boiler. Nobody’s ever going to look in there.",
        ),
      },
    }),
  },
  schoolplay: {
    kind: "double",
    step: 3,
    scene: (c) => ({
      title: "Two shepherds",
      text: `It’s Christmas. There are two nativity plays, forty miles apart, both at two o’clock. ${c.kid ? `${c.kid} is a shepherd in one of them.` : `${c.partner}’s niece is a shepherd in one of them.`} ${c.m}’s boy, Wystan, is a shepherd in the other. He’s got one line. He’s been saying it to you down the telephone for a month. It’s “Look.”`,
      answers: {
        dash: bet(
          "Do both. You’ve timed it",
          c.lie(48),
          { tire: 20 },
          [
            { cheer: 15, fray: 4, love: 6, peer: 4, deed: "both plays" },
            "You saw one from a fire escape, and the end of the other from behind a donkey. You heard him say it. You had one tea towel in your pocket when you got home, and it wasn’t from either house.",
          ],
          [
            { cheer: -11, fray: 14, love: -8, peer: -8 },
            "You broke down at a roundabout called Hangar Cross. It was exactly half way. You stood on it, in the snow, at two o’clock, and said “Look” to nobody.",
          ],
        ),
        one: a(
          `Go and see Wystan`,
          { love: 14, peer: -8, cheer: 3, fray: 4 },
          "He looked straight at you when he said it. You’d told the other lot that it was your kidneys. They sent soup, in a flask, by post.",
        ),
        other: a(
          `Go with ${c.partner}`,
          { peer: 8, love: -12, cheer: 1 },
          "It was very good. There was a real lamb. All the way through, you could see a clock. At about ten past two you put your hand up to your face, and it was wet.",
        ),
      },
    }),
  },
  surgery: {
    kind: "double",
    step: 2,
    scene: (c) => ({
      title: "Next of kin",
      text: `You fell off a ladder. You don’t remember which house the ladder was at. You’ve woken up in a bed with rails. A nurse is saying that your husband or wife is on the way up. She looks at the clipboard again. “Both of them,” she says.`,
      answers: {
        nurse: bet(
          "Give the nurse everything you’ve got on you to stop one lift",
          c.lie(57),
          { cost: 900 },
          [
            { fray: 6, gift: 6, cheer: 5, love: 4, peer: 4 },
            `She stopped it between floors. They took an hour to get ${c.m} out. You were kissed twice that evening, by two worried people, and told off twice about ladders.`,
          ],
          [
            { fray: 26, cheer: -8, peer: -10, love: -10 },
            `She stopped the wrong lift. It was full of nuns. ${c.partner} and ${c.mark} came up by the stairs, chatting. You shut your eyes and had a relapse. They each think that the other’s from the insurance.`,
          ],
        ),
        sleep: a(
          "Be unconscious",
          { fray: 14, gift: 4 },
          `You did it for two days. You heard them both. ${c.partner} read you the paper. ${c.m} didn’t say anything, and only held your foot. It’s the most you’ve ever learned about either of them.`,
        ),
      },
    }),
  },
  friendly: {
    kind: "double",
    step: 2,
    scene: (c) => ({
      title: "They’ve started a book club",
      text: `${c.partner} has made a new friend, on a coach trip. They write to each other. They’ve so much in common. They’ve both got a husband or a wife who’s always on a train. The friend’s coming to stay on Friday. There’s a photograph of the pair of them, with ice creams. It’s ${c.mark}.`,
      answers: {
        away: a(
          "Be on a train on Friday",
          { fray: 12, cheer: -4, tire: 10 },
          `You went to Carlisle, and looked at it. They had a lovely weekend. ${c.partner} says that you’d get on like a house on fire. You’ve got to find a reason, now, for every Friday that there’ll ever be.`,
        ),
        tell: a(
          "Meet the coach, and tell them both on the platform",
          {
            cheer: 4,
            peer: 6,
            warm: 8,
            deed: "platform",
            who: c.mark,
            end: "exposed",
          },
          "You’d a speech. You got as far as “I expect you’re both wondering”. They looked at each other. They linked arms. It was the arms that did it. They went and had the weekend, and they had it at your house, and you had a room above a chip shop.",
        ),
        ill: bet(
          "Catch something that shuts the house",
          c.lie(55),
          { cost: 300 },
          [
            { fray: -4, cheer: 3, gift: 5 },
            "You bought a rash, from a man who does them for films. There was a sign on the gate. The two of them sat in a tea shop at the end of the road, talking about you, and you could see the tops of their hats.",
          ],
          [
            { fray: 18, peer: -10 },
            "It was a very good rash, and it was real by the Sunday. They nursed you in shifts. Nobody’s said anything. Somebody’s ironed your two sets of pyjamas, and put them side by side.",
          ],
        ),
      },
    }),
  },
  happy: {
    kind: "double",
    step: 1,
    odds: 0.8,
    scene: (c) => ({
      title: "The person you are on Tuesdays",
      text: `You’re funny at ${c.mark}’s. You don’t know why. You’ve never been funny before. You do a whole thing with the colander. At home, nobody’s ever asked you to do anything with a colander. You’re lying in the bath, at the wrong house, wondering which of you it is that gets wrinkled.`,
      answers: {
        bring: a(
          "Try the colander at home",
          { peer: 12, cheer: 9, fray: 4 },
          `There was a terrible silence. Then ${c.partner} put a saucepan on, and saluted. All these years, ${c.partner} had been living with somebody funny, and it hadn’t come up.`,
        ),
        keep: a(
          "Keep that one for Tuesdays",
          { love: 9, cheer: 4, peer: -4, fray: -3 },
          "It’s best to be organised. You’ve one drawer for each of you. The one on Tuesdays has got all of the good socks.",
        ),
      },
    }),
  },
};
