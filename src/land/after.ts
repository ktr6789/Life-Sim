import { a, bet, years, type Context, type Scene, type Story } from "./events";
import { landless, type End } from "./state";
import type { Kind } from "./kinds";

const place = (c: Context, how: End) => c.ended(how)?.name ?? "the farm";
const ago = (c: Context, how: End) => c.since(c.ended(how)?.to);
const then = (c: Context, kind: Kind) => c.since(c.was(kind)?.to);

// Years later, when it’s somebody else’s mud.
export const afterStories: Record<string, Story> = {
  "after-sold": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Just passing",
      text: `You’ve driven an hour out of your way to be just passing. It’s ${ago(c, "sold")} since you sold ${place(c, "sold")}. They’ve painted the door. There’s a trampoline. There’s a gatepost that you put in one January with your own two hands, and it’s leaning, and somebody’s going to have to see to that.`,
      answers: {
        post: a(
          "Get out, and straighten the post",
          { cheer: 9, shape: 1, deed: "gatepost" },
          "A child came and watched you. “Do you work here?” said the child. You said that you were only checking. You’ve been back twice. It’s dead straight.",
        ),
        drive: a(
          "Drive past",
          { cheer: -1 },
          "You drove past. You turned round at the church and drove past it the other way. Somebody waved. You did the wave from round there, one finger off the wheel. They’d known it was a local.",
        ),
      },
    }),
  },
  "after-baron": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: `${c.baron} is dead`,
      text: `It was on a Tuesday, in a chair, with a map. There wasn’t any family. It turns out that there was a will, and it’s been read, and it runs to a page. ${c.r} has left every farm in the valley to whoever it was bought from. You’ve been sent the keys of ${place(c, "baron")}. They’re the same keys.`,
      answers: {
        take: a(
          "Go and see",
          { cash: 24000, cheer: 11, deed: "keys back" },
          "The porch still hadn’t got a bulb in it. You stood in the kitchen, and you weren’t as young as the kitchen thought you were. You let it to a couple with a baby. All down the valley, at about six, the lights came on.",
        ),
        no: a(
          "Give yours to the school",
          { cheer: 13, deed: "keys to school" },
          "There’s a bus goes up there on Thursdays. They’ve got a goat. It’s called Sixpence. Nobody could tell you who had thought of the name.",
        ),
      },
    }),
  },
  "after-mine": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The viewing platform",
      text: `There’s a platform now, and a telescope that takes coins. It’s ${ago(c, "mine")} since you sold ${place(c, "mine")} to the mine. You’re looking at where it was. It’s a hole, and it’s got a lake in the bottom, and the lake’s a colour that lakes aren’t. A woman beside you says to her children, “There used to be a farm there. They must have been so sad.”`,
      answers: {
        tell: a(
          "Tell her that it was yours, and that you weren’t",
          { cheer: 4, deed: "looked in the hole" },
          "She didn’t know what to say, and nor did you. You showed the children where the henhouse had been. It’s about eighty feet up, in the air, over the green bit.",
        ),
        coin: a(
          "Put another coin in, and look for the gate",
          { cheer: -5, deed: "looked in the hole" },
          "You found it. It’s right on the edge. It’s shut. Somebody must go round and shut it, every night, from habit.",
        ),
        sue: bet(
          "Ask who’s going to clean it up",
          46,
          { cost: 1500, tire: 15 },
          [
            { cheer: 14, cash: 6000, deed: "filled it in" },
            "It took you six years, and there are fifteen boxes of letters. They’ve planted it. It’s only grass, so far. You go and look at it as if you’d never seen grass.",
          ],
          [
            { cheer: -5, deed: "looked in the hole" },
            "The mine was sold to another one, and that one to a third. The third’s a brass plate in a street with no traffic. You’ve been there. You rang the bell.",
          ],
        ),
      },
    }),
  },
  "after-foreclosed": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Lot 41",
      text: `You’re in a junk shop, ${ago(c, "foreclosed")} after they sold ${place(c, "foreclosed")} on the step. There’s a kitchen table. It’s got a burn on it the shape of an iron, and pencil marks up one leg, and your own initials underneath. The label says “Rustic, distressed”. It’s $950.`,
      answers: {
        buy: a(
          "Buy it",
          { cost: 950, cheer: 11, deed: "table" },
          "They asked if you’d like it delivered. You said that you knew how it went through a door. You had your supper at it. You knew exactly where to put your elbow.",
        ),
        tell: a(
          "Tell them what the burn was",
          { cheer: 6 },
          "You told them the lot: the iron, the wedding, the year with no rain. There was a small crowd by the end. They’ve put the price up.",
        ),
      },
    }),
  },
  "after-burned": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "He never closed the file",
      text: `It’s a very old man, with a hat in his hands. He was the insurance company’s. He’s retired. He’s been thinking about the fire at ${place(c, "burned")} for ${ago(c, "burned")}. “I’m not here about the money,” he says. “It’s only the photographs. The house was gone, and the barn was gone, and all your photographs were in the car.”`,
      answers: {
        tell: a(
          "Put the kettle on, and tell him",
          { cheer: 13, deed: "told insurance" },
          "He nodded all the way through it. When you’d done he took out a pencil and wrote one word on a card, and looked at it, and sighed as if he’d put down a suitcase. “I did like the photographs,” he said. He stayed for his tea.",
        ),
        lie: a(
          "Say that you’d been going to get them framed",
          { cheer: -6, deed: "lied to insurance" },
          "“Of course,” he said. “That’ll be it.” He got as far as the gate. He stood there for some time, with his hat on, looking at the ground, like somebody who’s nearly remembered a tune.",
        ),
      },
    }),
  },
  "after-charged": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "They still tell it",
      text: `You stopped in at the old pub. Nobody knew you. There was a man telling the story of whoever it was at ${place(c, "charged")}, ${ago(c, "charged")} ago, and what they’d done, and how they were taken away. You’re seven feet tall in it. You’d got a glass eye.`,
      answers: {
        correct: a(
          "Correct him about the eye",
          { cheer: 8, deed: "seven feet" },
          "“How would you know?” he said. You looked at him, with both of them. It went quiet from the bar outwards. You didn’t pay for anything all night, and you had to sing.",
        ),
        listen: a(
          "Buy him another, and ask how it ends",
          { cost: 20, cheer: 5 },
          "It ends with you getting out, and coming back one night, and shutting all of the gates. You’d never thought of doing that. You did it on the way home.",
        ),
      },
    }),
  },
  "after-heir": {
    forced: true,
    at: "after",
    scene: (c) => {
      const who = c.name("heir", "Your child");
      return {
        title: "What they’ve done with it",
        text: `You gave ${place(c, "heir")} to ${who} ${ago(c, "heir")} ago. You’ve been asked for Sunday lunch. They’ve pulled out everything that you ever put in. It’s all lavender. It’s purple to the horizon. There’s a shop. “Go on,” says ${who}. “Say it.”`,
        answers: {
          say: a(
            "Say it",
            { cheer: 3, deed: "said it" },
            `You said it. You’d been saving some of it up since the spring. ${who} listened right to the end, and then went and got a notebook, and read you out what the farmer before you had said about your fences, word for word. You’d told them it yourself. You’d told it as a funny story.`,
          ),
          smell: a(
            "Say that it smells nice",
            { cheer: 12, deed: "lavender" },
            `${who} looked at you for the catch. There wasn’t one. You’d walked down the rows before anybody was up, and there were bees on every inch of it, and it was in profit. You’ve never been in profit in your life. You were so proud that you were nearly rude.`,
          ),
        },
      };
    },
  },
  "after-gave": {
    forced: true,
    at: "after",
    scene: (c) => {
      const who = c.name("gave to", c.hand);
      return {
        title: "The best room",
        text: `You gave ${place(c, "gave")} to ${who}, for nothing, ${ago(c, "gave")} ago. There’s a letter. There’s a room up there with your name on the door. It’s got a stove in it, and it faces the good field, and it’s been kept aired, all this time, in case you ever got tired.`,
        answers: {
          go: a(
            "Go, for a month",
            { cheer: 16, shape: 4, deed: "best room" },
            `${who} wouldn’t let you lift anything. You lay there in the mornings and listened to somebody else get up. On the last day you came down at four, and did the buckets, and ${who} pretended not to have heard you.`,
          ),
          write: a(
            "Write back that you’re not tired yet",
            { cheer: 7 },
            "“It’s only a room,” said the next one. There’s one every year. There’s always something pressed in it, and it’s always from a different field.",
          ),
        },
      };
    },
  },
  "after-walked": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "What came up",
      text: `You shut the door at ${place(c, "walked")} ${ago(c, "walked")} ago, and walked. Somebody’s sent you a photograph of it. There’s a tree growing out of the roof. It’s an apple. You used to sit on that step and throw the cores over your shoulder.`,
      answers: {
        pick: a(
          "Go and pick them",
          { cheer: 10, tire: 5, deed: "roof apples" },
          "You had to go up the inside, by what’s left of the stairs, and lean out of the bedroom. They’re small, and very sharp, and they’re the best crop that you ever had there.",
        ),
        leave: a(
          "Put it on the mantelpiece",
          { cheer: 5 },
          "People think that it’s a painting. You’ve told them it’s a self-portrait.",
        ),
      },
    }),
  },
  "after-evicted": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "It’s empty again",
      text: `It’s ${ago(c, "evicted")} since they carried your bed out of ${place(c, "evicted")}. He sold it, and they sold it, and whoever bought it has never been. You were only looking over the gate. The lock’s the same make. It’s got the same trick to it.`,
      answers: {
        night: a(
          "Go in, just for one night",
          { cheer: 13, tire: 5, deed: "one night" },
          "You lit the stove. The third stair still told on you. In the morning you swept, and put everything back, and left a loaf on the table, for whoever’s next.",
        ),
        no: a(
          "Leave it to somebody younger",
          { cheer: 4 },
          "There was a light on in there when you came by again in the autumn. It went out as you slowed down. You drove on, so that they could put it back on.",
        ),
      },
    }),
  },
  "after-split": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "They’ve kept your chair",
      text: `You’ve had a letter from ${place(c, "split")}. You were never sure that they’d liked you. The grandmother’s died, at a hundred and one, and it says here that she’d asked for you particularly. There’s one empty chair in the drawing at the bottom. It’s got your name on it, and somebody’s drawn a salt cellar.`,
      answers: {
        go: a(
          "Go, and sit in it",
          { cheer: 9, deed: "own chair" },
          "They all moved up. Nobody mentioned any of it. Somebody asked you to carve, sitting down.",
        ),
        send: a(
          "Send some salt",
          { cost: 30, cheer: 5 },
          "It was good salt. They sent back the empty tin, polished, with a bun in it.",
        ),
      },
    }),
  },
  "after-lost": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Nobody told the scarecrow",
      text: `You were away too long, and ${place(c, "lost")} went to the bank without you. It’s ${ago(c, "lost")} ago. Somebody’s been up there. The scarecrow’s still standing in the top field, in your good coat, with its arms out. There’s a robin living in the pocket.`,
      answers: {
        swap: a(
          "Go up, and give it the coat that you’ve got on",
          { cheer: 8, deed: "scarecrow" },
          "You swapped, in the wind, the two of you. You left it the one with the pockets. There was a list in the other one, in your writing, of everything that you’d been going to do that week.",
        ),
        leave: a(
          "Let the robin have it",
          { cheer: 4 },
          "It’s the longest that anybody’s ever stuck it out up there.",
        ),
      },
    }),
  },

  "after-cattle": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "One of yours",
      text: `You’re on a train. It’s stopped, for no reason, beside a field. It’s ${then(c, "cattle")} since you last had cattle. There’s one at the fence, by itself, and it’s got the ears. It’s got that way of standing. There’s only one herd in the world that ever stood like that, and you’d sold it, and you’d never known where it went.`,
      answers: {
        window: a(
          "Put the window down, and do the call",
          { cheer: 13, deed: "the call" },
          "You hadn’t done it for years. It came out like a door. Every head in that field went up. The whole carriage was looking at you, and forty of them were coming down the hill at a run. Then the train started.",
        ),
        look: a(
          "Just look",
          { cheer: 5 },
          "It looked back. It was chewing. “Yours?” said the man opposite. “No,” you said. “We used to know each other’s families.”",
        ),
      },
    }),
  },
  "after-bees": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The wall’s humming",
      text: `Somebody’s bought an old house, and they can’t sleep. It’s the bedroom wall. They’ve been told that you used to know. You’ve got your hand flat on the plaster. It’s warm. It’s ${then(c, "bees")} since you had bees, and there’s been a swarm that you lost, one May, the year that you weren’t concentrating. They’ve done very well for themselves.`,
      answers: {
        out: bet(
          "Open up the wall",
          64,
          { tire: 5 },
          [
            { cash: 900, cheer: 11, deed: "the wall" },
            "It was nine feet high, and the oldest part was black. There was three hundred pounds of honey. You had to sit down on their bed. “Have they been any trouble?” you said.",
          ],
          [
            { cheer: 4, shape: -2, deed: "the wall" },
            "You said “good afternoon”. They’d forgotten you.",
          ],
        ),
        stay: a(
          "Tell them to move the bed up against it",
          { cheer: 8, deed: "the wall" },
          "They’ve never slept so well. They’ve got a baby now, and it hums.",
        ),
      },
    }),
  },
  "after-truffle": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The oaks",
      text: `They came up to your shin. That was ${c.since(c.was("truffle")?.from)} ago. You’re standing under them. It’s cool, and green, and there’s a sound like a very big hall with nobody talking. There’s a notice. It says that it’s an ancient wood.`,
      answers: {
        ranger: a(
          "Tell the ranger that you did it",
          { cheer: 10, deed: "ancient wood" },
          "The ranger was very kind about it, and found you somewhere to sit. “And did you plant all of it?” said the ranger, slowly. You said yes. You said that you’d had a pig.",
        ),
        dig: a(
          "Look round, get down on your knees, and sniff",
          { cheer: 12, cash: 700, shape: -1, deed: "ancient wood" },
          "It was under the fourth tree. It always was. You had it on eggs that night, on your own, with the curtains drawn.",
        ),
      },
    }),
  },
  "after-ostrich": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "They live for seventy years",
      text: `You’d forgotten that. It’s ${then(c, "ostrich")} since you had anything to do with ostriches. There’s one at the zoo, very old, bald at the back. The notice says that it hates everybody. It’s stopped dead. It’s got its head on one side. It’s got down on its knees, in the sand, in front of three hundred schoolchildren, and spread out what’s left of its wings.`,
      answers: {
        dance: a(
          "Dance back",
          { cheer: 16, deed: "zoo dance" },
          "You’ve still got the shoulders for it. The two of you went on for quite some time. A teacher was crying. You’ve got a season ticket, and a chair, and it’s only ever bitten the director since.",
        ),
        steal: a(
          "Ask what it would cost to take it home",
          { cost: 400, cheer: 7, deed: "zoo dance" },
          "They’d have paid you. You had it for a fortnight. It didn’t like the stairs. It went back in a taxi, with its head out of the roof, looking like somebody who’d made their point.",
        ),
      },
    }),
  },
  "after-vines": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The last bottle",
      text: `There’s one left. It’s been at the back of a cupboard for ${then(c, "vines")}, and it’s from the year that you’d thought was a disaster. A man on the telephone’s just offered you $6,000 for it. He sounded as if he was holding on to something. It’s Thursday. You’ve got sausages.`,
      answers: {
        drink: a(
          "Have it with the sausages",
          { cheer: 14, deed: "sausages" },
          "It was the hill. It was the whole hill, with the sun going off it, and somebody shouting about a goose. You had to put your fork down. Then you had another glass.",
        ),
        sell: a(
          "Sell it to the man on the telephone",
          { cash: 6000, cheer: -2 },
          "He’ll never open it. It’s in a room with a dial on the door. You had the sausages with water. They were very good sausages.",
        ),
      },
    }),
  },
  "after-coop": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The reunion’s been called to order",
      text: `It’s ${then(c, "coop")} later. There are fourteen of you, in a hired room, and nobody’s got as much hair. It’s been going for three hours. There’s an agenda. You’re still on item one, and it’s whether it’s a reunion. Somebody’s brought lentils. They’ve been soaked.`,
      answers: {
        minutes: a(
          "Offer to take the minutes",
          { cheer: 12, deed: "minutes" },
          "You’ve got them here. “It was agreed that we’d been right. It was agreed that it hadn’t worked. It was agreed that those were different things.” It was carried, fourteen to nothing, and there was a silence, because nobody knew what you do after that.",
        ),
        goat: a(
          "Ask what happened to the goat",
          { cheer: 7 },
          `Nobody would say. Then the smallest one put up a hand. ${c.was("coop")?.beast ?? "The goat"} had gone home with her on the bus, and had lived to be nineteen. It had been a councillor.`,
        ),
      },
    }),
  },
  "after-small": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "You catch yourself doing it",
      text: `You were in the supermarket, by the milk. It’s ${then(c, "small")} since there was a cow. You said, “I don’t suppose it’ll clear up,” out loud, to the fridge. There’s a boy stacking the yoghurts. He’s stopped. He’s thinking about it.`,
      answers: {
        wait: a(
          "Wait for him to answer",
          { cheer: 9, deed: "the fridge" },
          "“No,” he said. He was right. You got talking. He’d never been anywhere that you couldn’t see a street light from. You’ve given him the number of somebody with a cow.",
        ),
        go: a(
          "Buy your milk, and go home",
          { cheer: 1 },
          "It said on it that it was from happy cows. You’d have liked to ask them. You’d have known how.",
        ),
      },
    }),
  },
  "after-poach": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Lot 9: a coat",
      text: `The county museum’s got your coat. It’s ${then(c, "poach")} since you wore it. It’s in a glass case, on a dummy, with the pockets turned out and a light on it. It’s down as “Poacher’s coat, about 1850”. There’s still a sandwich in the seventh pocket.`,
      answers: {
        say: a(
          "Tell them about the ninth pocket. They’ve missed it",
          { cheer: 11, deed: "museum coat" },
          "They let you put your hand in, with a glove on. There was a feather, and a bus ticket. They’ve had to change the card. You’ve been asked to give a talk, and you’ve asked for payment in kind.",
        ),
        steal: a(
          "Come back tonight",
          { cheer: 15, tire: 10, heat: ["theft", 4], deed: "took coat back" },
          "You still know how to walk so that a floor doesn’t notice. It’s tighter than it was. The dummy’s got a very nice blanket on, and it’s in the brochure as a mystery.",
        ),
      },
    }),
  },
  "after-guns": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "Fireworks",
      text: `It’s ${then(c, "guns")} since you handed back the gun. They’re letting off fireworks in the park. You’ve always been under a bed for these. There’s a small person on the bench next to you, about six, with their hands over their ears and their eyes screwed up, and nobody’s noticed.`,
      answers: {
        sit: a(
          "Say, “It’s only a tyre”",
          { cheer: 14, deed: "only a tyre" },
          "They opened one eye. You told them the trick, which is that you say it yourself, first, out loud. “Bang,” you both said, a bit before each one. You kept it up for twenty minutes. You were nearly always right.",
        ),
        both: a(
          "Put your hands over your ears as well",
          { cheer: 9 },
          "They looked at you, and moved up. You sat there like two of the three monkeys. When it had finished you shook hands.",
        ),
      },
    }),
  },
  "after-beast": {
    forced: true,
    at: "any",
    // A poacher hasn’t got a fence to look over.
    when: (c) => c.l.past.length > 0 && !landless(c.l.past.at(-1)!),
    scene: (c) => {
      const beast = c.l.past.at(-1)?.beast ?? c.beast;
      return {
        title: "A drawing, by somebody who’s six",
        text: `There’s a school that used to come and look over your fence. They’ve found a box of drawings in a cupboard, and they’re sending them back to people. This one says “THE FARM”. There’s a very small person with no arms. There’s ${beast}, and it takes up the whole of the rest of the page, and it’s smiling.`,
        answers: {
          wall: a(
            "Put it up",
            { cheer: 9, deed: "drawing", who: beast },
            `You never saw ${beast} smile. You asked round, and everybody else had. They’d thought that you knew.`,
          ),
          find: a(
            "Find out who drew it",
            { cheer: 7, old: 2 },
            "She’s a vet. She’s forty miles away, and she does large animals. She said that she’d had a good look over a fence once, and that had been that.",
          ),
        },
      };
    },
  },
  "after-hand": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("hired", c.hand);
      return {
        title: `${who} has bought the pub`,
        text: `There’s a postcard. ${who}, who used to sleep over your barn, has got a pub, by the sea, with nine rooms. It’s called The Broken Baler. “Your money’s no good here,” it says. There’s a small drawing of a tin, with a coin nailed to it.`,
        answers: {
          go: a(
            "Go and see whether that’s true",
            { cheer: 13, cost: 200, deed: "the pub", who },
            `It was true. ${who} had kept a stool. You sat at the end of the bar and talked about the year that the hay went, and people came and stood near, to listen. You’d never known that it was a story. You’d thought that it was just that year.`,
          ),
          write: a(
            "Send your half of the coin",
            { cheer: 6 },
            "It took a hacksaw. It’s framed, over the optics. People ask, and nobody will tell them.",
          ),
        },
      };
    },
  },
  "after-keeper": {
    forced: true,
    at: "after",
    scene: (c) => ({
      title: "The first way in",
      text: `You blocked up every hole in ${c.baron}’s wall, except one. It’s ${c.ago("turned keeper")} ago. You’ve just found somebody coming through it. They’re about nineteen. They’ve got a very large coat on, and it’s ringing.`,
      answers: {
        teach: a(
          "Tell them about the ninth pocket",
          { cheer: 12, deed: "passed it on" },
          "You walked them right round, in the dark, tree by tree. You told them which floorboards the wood’s got. In the morning you rang the big house, and said that you’d seen nothing. You said it with a feather on your sleeve.",
        ),
        whistle: a(
          "Blow the whistle",
          { cheer: -9, cash: 500 },
          "You’d never blown it before. All of the lights came on. They looked at you, over a policeman’s shoulder, and they weren’t angry. They only looked as if they’d heard of you.",
        ),
      },
    }),
  },
  "after-ditch": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("ditch", c.foe);
      const gone = () => {
        if (who === c.foe) c.l.foe.as = "dead";
      };
      return {
        title: "A parcel from next door",
        text: `You pulled ${who} out of a ditch, ${c.ago("ditch")} ago, and neither of you has ever referred to it. There’s a solicitor on the telephone. ${who} has died, and has left you something. It’s a rope. There’s a label on it. “Returned with thanks.”`,
        answers: {
          rope: a(
            "Look at the rope properly",
            { cash: 18000, cheer: 6, deed: "rope", who, do: gone },
            `It was yours. ${who} had borrowed it that night, and hadn’t liked to say. Inside the coil there was a bank book. There was $18,000 in it. It had gone in $20 at a time, every Friday, along with the eggs.`,
          ),
          funeral: a(
            "Go to the funeral, and stand at the back",
            { cash: 18000, cheer: 9, deed: "rope", who, do: gone },
            `They’d kept you a seat at the front. It said “Neighbour” on it. It was only after, when you were coiling up the rope, that a bank book fell out. It was $18,000. It had gone in every Friday.`,
          ),
        },
      };
    },
  },
  "after-drove": {
    forced: true,
    at: "any",
    // It takes two of you.
    when: (c) => c.name("drove on") !== c.foe || c.near,
    scene: (c) => {
      const who = c.name("drove on", c.foe);
      return {
        title: "Your lights, their road",
        text: `It’s ${c.ago("drove on")} since you drove past ${who} in a ditch. It’s snowing. You’re in one yourself now, on the same bend, with your lights pointing at the sky. There’s somebody coming. It’s a truck that you know. It’s slowing down.`,
        answers: {
          look: bet(
            "Look them in the eye",
            62,
            {},
            [
              { cheer: 8, feud: -45, deed: "stopped", who },
              `${who} got down, very slowly, with a stick, on seven toes. ${who} didn’t say anything until you were both up on the road. “It was three,” said ${who}, “not four, whatever they say.” And then, “Get in. You’re letting the cold in.”`,
            ],
            [
              { cheer: -8, shape: -7, feud: -20, deed: "not stopped", who },
              `${who} looked, for about as long as you had. Then the lights went away round the bend. You were there until six. You lost the tip of one ear. It’s fair. You’ve gone over it from every side, and it’s completely fair.`,
            ],
          ),
          away: a(
            "Turn and face the other way",
            { cheer: 4, feud: -30, deed: "stopped", who },
            `“I did that,” said ${who}’s voice, above you. “Doesn’t help.” A rope came down, and landed on your head.`,
          ),
        },
      };
    },
  },
  "after-jar": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "NOT YET",
      text: `You were looking for the gravy. It’s been at the back of the cupboard for ${c.ago("one jar")}, and it’s gone nearly black. It’s in your own writing. You’d forgotten what it was that you’d been waiting for. It’s raining, and it’s a Wednesday, and you’ve got nothing on until the Friday.`,
      answers: {
        spoon: a(
          "Get a spoon",
          { cheer: 17, tire: 10, deed: "ate the jar" },
          "You met everybody. They were all there, all of the ones that you’d thought were gone, sitting along the wall with their boots off. Your old bull was there, or somebody’s was. “You’re early,” they said. You woke up on the lawn on Friday, with a blanket on.",
        ),
        yet: a(
          "Put it back",
          { cheer: 5 },
          "Not yet. You turned it round, so that it would see you coming.",
        ),
      },
    }),
  },
  "after-mattie": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "She can still taste pennies",
      text: `There’s a young woman at the door with a box of doughnuts and a scar on her thigh. “I’m Mattie,” she says. “You stabbed me.” It’s ${c.ago("mattie")} since the school party. She’s finishing a thesis. It’s about bees. She wanted to see if you were as tall as she’d remembered.`,
      answers: {
        hive: a(
          "Take her to see some",
          { cheer: 16, deed: "mattie back" },
          "She stood with her hand on the lid for a while before she could lift it. She’d got four pens on her, and you’d brought five. “Good afternoon,” she said to them. You’d never told her that part.",
        ),
        ring: a(
          "Ask her to show you how her pen works. They’ve changed",
          { cheer: 10, deed: "mattie back" },
          "She did it on an orange. She made you practise. She says that you’re much too gentle, and that you weren’t then.",
        ),
      },
    }),
  },
  "after-bride": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "Purple feet",
      text: `It’s ${c.ago("bride")} since you told a bride where the track went. She’s on the step, with the man that she’d left in the marquee. They met again last year, in a dentist’s. He’d kept the shoes. They’d like to do it properly this time, in the pressing shed, with nobody there, and they’ve heard that you used to know the place.`,
      answers: {
        yes: a(
          "Marry them, more or less, with a hat on",
          { cheer: 14, cash: 2000, deed: "bride back" },
          "You’re not allowed to, so you just asked them if they were sure. They were. She put her feet in a bucket of grapes, for the look of it. He paid the old bill, for the swan and everything, with fourteen years’ interest, in an envelope.",
        ),
        ask: a(
          "Ask her where the track went",
          { cheer: 9, deed: "bride back" },
          "“Peru,” she said. “In the end.” She’d been a dentist. It was the only bit that surprised you.",
        ),
      },
    }),
  },
  "after-eggs": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "He counted them out loud",
      text: `It’s ${c.ago("egg tin")} since somebody was taking your eggs. There’s a crate on the step, from a wholesaler’s. It’s got a hundred and forty-four eggs in it. There’s a card from the managing director of something. “Sorry it took so long,” it says. “I said I’d make it up.”`,
      answers: {
        write: a(
          "Write and ask after the little one",
          { cheer: 14, deed: "egg man" },
          "She’s a nurse. He sent a photograph. They’re both enormous. He’s written on the back that he always used to listen for the lid of the churn, twice, and that he still does it with a saucepan, without knowing why, when he’s putting his own ones to bed.",
        ),
        box: a(
          "Put a table at the end of the road, with all of them on it, and a tin",
          { cheer: 11, deed: "egg man" },
          "They’d gone by noon. There was exactly $11 too much.",
        ),
      },
    }),
  },
  "after-bog": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "A man from the bog",
      text: `He’s in a suit. He’s got a card, and it says that he’s the Minister for the Countryside. It’s ${c.ago("bog")} since you walked four men with lamps into a bog, one at a time. “I was the third,” he says. “I was nineteen. I’d never been anywhere so quiet. I had about six hours to think.”`,
      answers: {
        hand: a(
          "Shake his hand",
          { cheer: 11, deed: "minister" },
          "He’s made it all a reserve. It’s got a boardwalk, and a sign, with a drawing of a stag. He asked whether you’d say a few words at the opening. You said, “Just here.” He laughed until somebody had to hold him.",
        ),
        van: a(
          "Give him back the keys of the van",
          { cheer: 13, deed: "minister" },
          "They’d been on a nail by the door the whole time. He looked at them in his hand. “It was my mum’s van,” said the Minister, and for a moment he was quite frightened.",
        ),
      },
    }),
  },
  "after-fox": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "The left-hand glove",
      text: `It’s ${c.ago("cubs")} since there were five of them behind the paint. There’s a fox on your wall, in broad daylight, looking in at you. It’s got a very white tip. It’s put something down on the step, and gone back up, and sat. It’s wet, and it’s been chewed for generations, and it’s a glove.`,
      answers: {
        wear: a(
          "Put it on, with the other one",
          { cheer: 16, deed: "glove" },
          "You stood there in the pair of them. It watched you for a minute, as if you were a job that it had been asked to finish. Then it yawned. You left some mince out. You said “bang”, quite quietly, and it nodded.",
        ),
        still: a(
          "Don’t move at all",
          { cheer: 12, deed: "glove" },
          "You didn’t move, and nor did it. The telephone rang and stopped. It’s the longest that you’ve ever been looked at by anybody who didn’t want something.",
        ),
      },
    }),
  },
  "after-guard": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("said gate", c.hand);
      return {
        title: "It wasn’t a gate",
        text: `There’s a safety officer at the door, quite young. She’s got ${who}’s way of standing. It’s ${c.ago("said gate")} since the baler. “My parent never said,” she tells you. “They said a gate. They said it the same way every time, looking at the wall. I do machines, for a living. I’ve seen what gates do.”`,
        answers: {
          true: a(
            "Tell her about the guard, and whose idea the gate was",
            { cash: -5000, cheer: 7, deed: "not a gate", who },
            "She wrote it all down, and then she didn’t send it. She tore it off, and folded it. “They’ll want to have it in writing,” she said. You gave her $5,000 as well. It isn’t what fingers cost. You’d looked it up.",
          ),
          gate: a(
            "Say that it was a gate",
            { cheer: -13, deed: "still a gate", who },
            "She nodded, and thanked you, and asked if she could see it. You’d got as far as the yard before you understood that you were going to have to choose one.",
          ),
        },
      };
    },
  },
  "after-bank": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("bank barn", c.bank);
      return {
        title: "Somebody’s shed is on the market",
        text: `It’s ${who}, in boots. They’re very worn. ${who} left the bank the year after you’d met in the hay, and has got nineteen acres and a cough, and has never been so happy, and is about to lose it. “You’d think that I’d have seen it coming,” says ${who}. It needs $4,000.`,
        answers: {
          lend: a(
            "Lend it, on a bale",
            {
              cost: 4000,
              cheer: 9,
              deed: "lent to bank",
              who,
              due: ["after-loan", 6],
            },
            `You made ${who} fill in a form. You asked what the money was for. You asked if ${who} had thought about potatoes. You’d waited your whole life to say, “I’ll have to put it to the committee,” and you went and stood behind the barn for ten minutes.`,
          ),
          no: a(
            "Say that you’re so sorry, and give them eggs",
            { cheer: -4 },
            `“No, no,” said ${who}. “You’re quite right. I’d have refused me.” They’d brought their own fork, in case.`,
          ),
        },
      };
    },
  },
  "after-loan": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("lent to bank", c.bank);
      return {
        title: "To the dollar",
        text: `${who} has brought back the $4,000. It’s in a bag. It’s been worked out to the dollar, with interest, at the rate that ${who} used to charge you. ${who} would like a receipt.`,
        answers: {
          take: a(
            "Count it, twice, with your glasses down your nose",
            { cash: 5300, cheer: 10, deed: "paid back" },
            `It was $5,300. “It’s been a pleasure doing business with you,” you said. ${who} cried all the way down the lane. ${who} always did.`,
          ),
          half: a(
            "Take the $4,000, and tell them where to put the interest",
            { cash: 4000, cheer: 11, deed: "paid back" },
            `${who} put it in seed potatoes. There’s a sack on your step every June.`,
          ),
        },
      };
    },
  },
  "after-dam": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "The last of the four",
      text: `There were four of you, the night that the dam went. That’s ${c.ago("the dam")} ago. You buried the third one this morning. There’s a historian on the telephone. She’s writing a book about the valley, and it says in it that it was the weather.`,
      answers: {
        weather: a(
          "“That’s right,” you say. “It was the weather”",
          { cheer: 9, deed: "the weather" },
          "“Can you describe it?” she said. You said that there’d been four of it, and that it had been frightened out of its wits, and that it had held hands coming down. There was a pause, with some typing in it.",
        ),
        tell: a(
          "Tell her",
          { cheer: 6, heat: ["assault", 3], deed: "told historian" },
          "It’s chapter nine. The police rang up, and asked if you’d care to comment. You said that you were eighty, which you weren’t. There’s a plaque on the bridge. It’s got four spaces and one name.",
        ),
      },
    }),
  },
  "after-stood": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "What they built instead",
      text: `It’s ${c.ago("stood up")} since you stood up in the hall. The mine went to the next valley. They’ve got a swimming pool, and a school with a laboratory, and no river. You’ve got a river. You’ve got four children in the school, and three of them are the same family. Somebody’s asked you to give out the prizes.`,
      answers: {
        doubt: a(
          "Tell them that you’ve never been sure",
          { cheer: 7, deed: "never sure" },
          "Four children looked up at you. “Not once,” you said. “I lie awake.” The smallest one put her hand up. She said that they’d done it in class, both sides, and that it had come out as a draw.",
        ),
        river: a(
          "Give the prizes out in the river",
          { cheer: 12, shape: 1, deed: "prizes in river" },
          "Everybody took their shoes off. The mayor fell in. There was a kingfisher, exactly when you’d have wanted one, and you’d have liked to say that you’d arranged it.",
        ),
      },
    }),
  },
  "after-hay": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "Nine days",
      text: `You sent somebody a hundred bales once. It’s ${c.ago("sent hay")} ago. They’ve got the whole of the far side now. There’s a baby in a suit at your door, and he’s thirty if he’s a day, or he looks it. “They said to come and ask you,” he says. “We’ve got too much hay.”`,
      answers: {
        send: a(
          "Give him a name. There’s always somebody",
          { cheer: 14, deed: "hay went round" },
          "You sent him to a girl up at the top, who’d never have asked. She rang you, furious. You said that somebody would turn up at her door one day. It’s been going round the valley ever since. It’s the same line. Nobody knows who said it first.",
        ),
        keep: a(
          "Lie down on it",
          { cheer: 9, shape: 1 },
          "He helped you up on top. You could see all of it from there, every farm, with its lights on. “It’s a good view,” he said. You said that it was better than some.",
        ),
      },
    }),
  },
  "after-bath": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "Bath Bridge",
      text: `They’re replacing it. It’s ${c.ago("bath")} since the flood. There’s a consultation about the name. The council’s put up a theory about the Romans. There’s a bath, in the museum, that they think may have been ceremonial. It’s got a plug on a chain, and you know that chain.`,
      answers: {
        row: a(
          "Get in, and show them",
          { cheer: 15, deed: "bath again" },
          "You did it with two brooms, on the museum floor, with your knees up. The curator asked where the four people had sat. One of them put her hand up. She’d come to complain about the parking.",
        ),
        romans: a(
          "Say that it’s very probably the Romans",
          { cheer: 8 },
          "There’s a leaflet. There’s a drawing of a centurion holding a trifle.",
        ),
      },
    }),
  },
  "after-pickers": {
    forced: true,
    at: "any",
    scene: (c): Scene => {
      const kind = c.did("the hut");
      return {
        title: kind ? "The height chart" : "The jar in the trough",
        text: kind
          ? `There’s a wedding invitation, from the other side of the world. She was three foot one on the door frame of your hut, ${c.ago("the hut")} ago. She’s a surgeon. The ticket’s in the envelope. “You have to come,” it says. “You’re on the chart as well. Mum measured you while you were asleep.”`
          : `There’s a man on the radio, who’s written a book. It’s about picking. It’s about a pig shed, one summer, ${c.ago("pig shed")} ago, and his father’s cough. He doesn’t say whose shed it was. He says that they’d put flowers in it, so that whoever came to look would be ashamed. “Nobody came to look,” he says.`,
        answers: kind
          ? {
              go: a(
                "Go",
                { cheer: 18, tire: 10, deed: "surgeon wedding" },
                "They’d kept a place for you, between two uncles. There was a door frame, in the middle of the dance floor. They’d brought it with them. You had to stand against it. You’ve shrunk.",
              ),
              send: a(
                "Send a saw, and the other half of the door",
                { cheer: 9, cost: 150 },
                "It’s in their hall. It starts again from the bottom, in different pencil.",
              ),
            }
          : {
              write: a(
                "Write to him. Say that it was yours",
                { cheer: 4, deed: "wrote to him" },
                "He didn’t reply for a year. Then there was a jar, in a box, with nothing in it. You’ve put it on the windowsill, and you’ve put something in it every week since. You don’t know if that was what it was for.",
              ),
              off: a(
                "Turn it off",
                { cheer: -10, deed: "turned it off" },
                "You turned it off. It had got to the flowers. It’s a good radio. You haven’t been able to like it.",
              ),
            },
      };
    },
  },
  "after-soldier": {
    forced: true,
    at: "any",
    scene: (c) => ({
      title: "His name’s Arthur",
      text: `They’ve found out. It’s taken ${c.ago("soldier")}, and a spoon. There’s a niece. She’s ninety-one. She was told that he’d run away, and everybody was told, and her mother never put his picture up. She’d like to see where it was. She’s brought a flask.`,
      answers: {
        field: a(
          "Take her arm, and walk her out there",
          { cheer: 13, deed: "arthur" },
          "It was all in flower, or somebody had been kind to it. “He was coming home, then,” she said. “He was facing the right way.” You’d never noticed which way he was facing. You’d put your hat on, and you took it off again.",
        ),
        photo: a(
          "Ask her what he was like",
          { cheer: 11, deed: "arthur" },
          "He could walk on his hands. He was frightened of geese. He’d owed somebody called Jim fourpence. She told you for two hours, and at the end of it you missed him.",
        ),
      },
    }),
  },
  "after-cutting": {
    forced: true,
    at: "any",
    scene: (c) => {
      const who = c.name("cutting", "Your child");
      return {
        title: "The ninth floor",
        text: `You gave ${who} a cutting, in a jam jar, ${c.ago("cutting")} ago. You’ve come up in the lift. You can’t get out of the lift. It’s everywhere. It’s gone along the ceiling, and down to the eighth, and there’s a bird. ${who} is standing in the middle of it in a very good suit, with a watering can, looking guilty.`,
        answers: {
          laugh: a(
            "Ask when they get up",
            { cheer: 15, keen: 25, deed: "ninth floor", who },
            `“Four,” said ${who}. “It’s when it’s coolest.” You both looked at the floor. “It’s only until I retire,” said ${who}.`,
          ),
          prune: a(
            "Take off your jacket, and show them how to cut it back",
            { cheer: 11, keen: 10, tire: 5, deed: "ninth floor", who },
            `“Let the secateurs do it,” you said. The whole office had stopped to watch. You went home with a jam jar on your knee.`,
          ),
        },
      };
    },
  },

  // Nobody promised these. They’re only what happens to people who used to farm.
  boots: {
    at: "after",
    scene: (c) => ({
      title: "Your boots",
      text: `It’s ${years(c.s.age - (c.l.past.at(-1)?.to ?? c.s.age))} since you left ${c.farm}, and you’ve still got the boots. They’re by the door. There’s mud on them that you can’t get anywhere else. There’s a small green thing growing out of the left one.`,
      answers: {
        water: a(
          "Water it",
          { cheer: 9, deed: "boot barley" },
          "It’s barley. It came up to your knee by August. You harvested it with the kitchen scissors, and it made one biscuit, and you had it with the good china.",
        ),
        bin: a(
          "Throw them out. It’s a flat",
          { cheer: -3 },
          "You put them by the bins. They were gone in the morning. Now and then you hear somebody going past in them. You’d know that squeak anywhere.",
        ),
      },
    }),
  },
  fourfifteen: {
    at: "after",
    scene: (c) => ({
      title: "A quarter past four",
      text: "You still wake up. There’s nothing to get up for. You’ve told your body so, every morning, for years, and every morning it’s got one leg out of bed. There’s a light on across the way. There’s somebody else, in a dressing gown, standing at a sink.",
      answers: {
        wave: a(
          "Wave",
          { cheer: 11, deed: "quarter past four" },
          "It was a baker, retired. There are seven of you now, in the park, with a flask, when it’s still dark. There’s a signalman, and two nurses. None of you has anything to do. You’re all exactly on time.",
        ),
        bed: a(
          "Go back to bed, and lie there, and listen to the rain",
          { cheer: 6 },
          "It’s somebody else’s rain. You lay there and thought about somebody else, going out in it. It’s the nearest that you’ve ever been to being rich.",
        ),
      },
    }),
  },
  priceofmilk: {
    at: "after",
    when: (c) => c.kind !== "poach" && c.kind !== "guns",
    scene: (c) => ({
      title: "What it says on the menu",
      text: `They’ve got it on the menu: “${c.farm} ${c.kind === "vines" ? "wine" : c.kind === "bees" ? "honey" : c.kind === "ostrich" ? "ostrich" : "vegetables"}, heritage, hand-reared, with foam.” It’s $64. The waiter’s telling you about the farmer. The farmer, he says, was a bit of a character.`,
      answers: {
        ask: a(
          "Ask him to go on",
          { cheer: 11 },
          "You’d got a limp, and a secret sorrow. You slept in a barrow. He did your voice. You tipped him, and signed the bill, and you’d got as far as the corner when you heard him running.",
        ),
        send: a(
          "Send back the foam",
          { cheer: 5 },
          "It came back without it. There was nothing under it.",
        ),
      },
    }),
  },
  schoolvisit: {
    at: "after",
    odds: 0.6,
    when: (c) => c.s.age >= 45,
    scene: (c) => ({
      title: "A Visitor Who Used to Farm",
      text: "There are thirty of them, cross-legged. You’ve told them about the rain, and the getting up. A boy with his chin on his fists wants to know something. “But was it worth it?” he says. Their teacher’s stopped marking.",
      answers: {
        no: a(
          "“No,” you say. “I’d do it again tomorrow”",
          { cheer: 10, deed: "worth it" },
          "He thought about that. “That doesn’t make sense,” he said. You said no, and that it was the first thing you had to learn, and the second was fences.",
        ),
        sum: a(
          "Do it on the board, as a sum",
          { cheer: 6, skill: 1 },
          `You did it honestly, with the interest. It took up the whole board. It came to minus five dollars and a sunrise. The teacher’s left it up.`,
        ),
      },
    }),
  },
};
