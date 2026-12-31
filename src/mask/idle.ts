import { a, bet, type Story } from "./events";

// One brush with it, at most, for somebody who’s never told a lie for a living.
export const idleStories: Record<string, Story> = {
  mistaken: {
    at: "idle",
    odds: 0.35,
    yearly: 0.5,
    scene: (c) => ({
      title: "You must be the doctor",
      text: "You’ve gone into the wrong wedding. You’d only wanted the lavatory. Somebody’s put a glass in your hand and said, “You must be the doctor.” There’s a card at the top table with “The Doctor” on it, and the starter’s crab.",
      answers: {
        sit: a(
          "Sit down",
          { cheer: 9, gift: 6, deed: "crab" },
          "You looked at two rashes, and said “hm”. You danced with the bride’s mother. The real doctor came at nine, and you told him that he was at the wrong wedding. Everybody took your side. If you ever wanted to make a habit of it, it’s under The con in Things to do.",
        ),
        go: a(
          "Say that there’s been a mistake",
          { cheer: 2, deed: "no crab" },
          "They were so disappointed that they gave you a bit of crab in a napkin.",
        ),
      },
    }),
  },
  approached: {
    at: "idle",
    odds: 0.35,
    yearly: 0.5,
    scene: (c) => ({
      title: "You’ve got one of those faces",
      text: `A stranger has sat down opposite you on a train and said, “You’ve got one of those faces.” It’s a compliment, it turns out. They’re called ${c.chum}. ${c.k} ${c.ways.chum}. “People would tell you anything,” says ${c.k}. “Have you ever thought about charging?”`,
      answers: {
        hear: a(
          "Ask what it would involve",
          { chum: 14, gift: 6, cheer: 4, deed: "heard out" },
          `${c.k} drew it on the back of your ticket. It was all arrows. You had to buy another ticket. ${c.k} said that you’d know where to find it, if you ever got bored. It’s under The con, in Things to do.`,
        ),
        no: a(
          "Say that you’re happy as you are",
          { cheer: 2, deed: "not that face" },
          `“That,” said ${c.k}, “is exactly the face.” You got off at your stop. You’d still got your wallet. You were almost sorry.`,
        ),
      },
    }),
  },
  marked: {
    at: "idle",
    odds: 0.35,
    yearly: 0.5,
    when: (c) => c.s.cash >= 3000,
    scene: (c) => ({
      title: "A temporary difficulty",
      text: `You’ve met somebody lovely called ${c.chum}. ${c.k} listens. ${c.k} remembered about your knee. There’s a boat, and it’s stuck in a harbour, and it’s only until the fourteenth. ${c.k} hasn’t asked you for anything. ${c.k} has said that it wouldn’t be right to ask.`,
      answers: {
        lend: bet(
          "Lend them $2,000",
          12,
          {},
          [
            { cheer: 12, cash: 400, deed: "boat came in" },
            "It came in on the fourteenth. You got your $2,000 back, with $400 on top, and a tin of sardines. You’ve told this story to lots of people, and not one of them believes you.",
          ],
          [
            { cash: -2000, cheer: -7, deed: "was conned" },
            "The fourteenth went by, and then it was the fifteenth. You rang the harbour. There isn’t a harbour. What you keep going over is the knee.",
          ],
        ),
        ask: a(
          "Ask which harbour",
          { cheer: 4, gift: 4, deed: "saw through it" },
          `There was a tiny pause. “You’re good,” said ${c.k}, in quite a different voice, and paid for lunch. You had a postcard a year later, from a real harbour. It said, “This one.”`,
        ),
        watch: a(
          "Say that you’d love to help, and count the spoons",
          { cheer: 5, deed: "saw through it" },
          `All of the spoons were there. There was one extra. You’ve decided to be pleased about it.`,
        ),
      },
    }),
  },
};
