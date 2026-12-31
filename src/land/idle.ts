import { a, bet, type Story } from "./events";
import { nextFarm, start } from "./state";

// One brush with it, at most, for somebody who’s never got mud on anything.
export const idleStories: Record<string, Story> = {
  aunt: {
    at: "idle",
    odds: 0.4,
    yearly: 0.5,
    when: (c) => c.s.age >= 24 && c.s.age <= 62,
    scene: (c) => ({
      title: "You’ve been left a farm",
      text: `It’s from Great-aunt Hesper. You met her once, and she gave you a turnip. She’s left you ${nextFarm(c.s)}, which is sixty acres, a roof with a view of the sky, and a debt of $44,000. There’s something large in the kitchen. It’s in the inventory as “the other one”.`,
      answers: {
        keep: a(
          "Go and see",
          {
            cheer: 3,
            do: () => {
              start(c.s, "small", "left", { debt: 44000, soil: 30 });
              c.s.land!.on!.step = 1;
            },
            deed: "aunt",
          },
          "You only went to have a look. You’d brought a sandwich. By the evening you’d mended a gate, been bitten, and lit the stove. It’s yours now, if you can keep it. It’s under On the land, in Things to do.",
        ),
        sell: a(
          "Sell it, without looking",
          { cash: 6500, cheer: 1, deed: "aunt sold" },
          "It came to $6,500, after the debt. There was a photograph in the envelope, of you, at five, holding a turnip. She’d had it on the wall.",
        ),
      },
    }),
  },
  cowroad: {
    at: "idle",
    odds: 0.35,
    yearly: 0.5,
    scene: (c) => ({
      title: "There’s a cow in the road",
      text: "You’ve stopped the car. It isn’t going to move. You’ve tried the horn, and you’ve tried reasoning. There’s nobody for miles. It’s come round to the side, and it’s looking in at you, as if it’s stopped you for something.",
      answers: {
        out: a(
          "Get out, and walk it home",
          { cheer: 9, craft: 4, deed: "cow walked home" },
          "It knew the way. You only went with it. An old man at a gate said, “There you are,” and he wasn’t talking to the cow. He gave you a bucket. If you ever wanted to do it on purpose, it’s under On the land.",
        ),
        wait: a(
          "Turn the engine off, and wait",
          { cheer: 5, deed: "cow waited" },
          "It took forty minutes. You’d been late for something, and you’ve never been able to remember what.",
        ),
      },
    }),
  },
  cards: {
    at: "idle",
    odds: 0.3,
    yearly: 0.5,
    when: (c) => c.s.cash >= 5000,
    scene: (c) => ({
      title: "He’s put his farm on the table",
      text: `It was a friendly game. It’s two in the morning, and a man called Ibbotson has run out of money, and has got a bit of paper out of his hat. It’s the deeds of ${nextFarm(c.s)}. He’s crying slightly. He’s got a very good hand, or he’s got something in his eye.`,
      answers: {
        call: bet(
          "Put $3,000 on it",
          38,
          {},
          [
            {
              cheer: 9,
              do: () => start(c.s, "ostrich", "won", { debt: 30000, soil: 35 }),
              deed: "won farm",
            },
            "He shook your hand for a long time. It’s sixty acres, it’s in debt, and it’s full of ostriches. He’d gone before you’d turned over the second page. He was singing. It’s under On the land, in Things to do.",
          ],
          [
            { cash: -3000, cheer: -4, deed: "lost cards" },
            "It was four queens. He does it every month. Nobody’s ever seen the farm.",
          ],
        ),
        fold: a(
          "Fold, and put him in a taxi",
          { cheer: 4, deed: "folded" },
          "He sent you a card at Christmas. It had an ostrich on it. You’ve never known why.",
        ),
      },
    }),
  },
};
