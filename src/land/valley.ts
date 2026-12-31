import { a, bet, sell, type Story } from "./events";
import { employed } from "../mask/state";
import { loseJob } from "../justice";
import { worth } from "./state";

// The person next door, the hired hand, the bank, whoever’s buying it all up, and the weather.
export const valleyStories: Record<string, Story> = {
  gate: {
    acres: true,
    odds: 0.85,
    when: (c) => c.near,
    scene: (c) => ({
      title: "The gate’s been moved again",
      text: `It’s a yard further into your side than it was last night. ${c.foe} is leaning on it, looking at the sky. ${c.f} ${c.ways.foe}. “Always been there,” says ${c.f}.`,
      answers: {
        back: a(
          "Move it back tonight, and a yard further",
          { feud: 14, tire: 10, cheer: 7, craft: 1, deed: "gate war" },
          "It’s been going back and forth ever since. You’ve both got very good at it. The gate’s been oiled by somebody, and it wasn’t you.",
        ),
        tea: a(
          "Ask whether they’d like a cup of tea on it",
          { feud: -14, cheer: 4 },
          `There was a long silence. “I’ll have it here,” said ${c.f}. You drank it, one on each side, without another word. ${c.f} had two sugars. You’ve remembered that.`,
        ),
        law: bet(
          "Send for a surveyor",
          50,
          { cost: 900 },
          [
            { soil: 6, feud: 16, crop: 1500, deed: "surveyor" },
            `You were right. You were right by eleven yards, and it’s got ${c.f}’s henhouse on it. You’ve never enjoyed anything so little.`,
          ],
          [
            { feud: 10, cheer: -6 },
            "It should be four yards further in, on your side. It goes through your kitchen. You’ve thanked the surveyor, and asked for the drawing.",
          ],
        ),
      },
    }),
  },
  ditch: {
    odds: 0.8,
    when: (c) => c.near && c.l.foe.feud >= 35 && !c.did("ditch"),
    scene: (c) => ({
      title: "There’s somebody in the ditch",
      text: `It’s ten below. You’ve seen the lights, pointing up out of the ditch, and a wheel still going round. It’s ${c.foe}’s truck. ${c.f} has seen that it’s you. ${c.f} has turned to face the other way.`,
      answers: {
        pull: a(
          "Get down there, and pull",
          {
            feud: -35,
            cheer: 9,
            tire: 15,
            shape: 2,
            deed: "ditch",
            who: c.foe,
            due: ["after-ditch", 16],
          },
          `It took an hour. You had to hold hands. At the top, ${c.f} looked at the hand, and then put it away in a pocket. There’s been a dozen eggs on your step every Friday since. There’s never a note, and one’s always cracked.`,
        ),
        drive: a(
          "Drive on",
          {
            feud: 25,
            cheer: -14,
            deed: "drove on",
            who: c.foe,
            due: ["after-drove", 9],
          },
          `Somebody else stopped. It was nearly an hour. ${c.f} lost three toes. Nobody’s ever said that it was you, and ${c.f} has never said that it wasn’t.`,
        ),
        ring: a(
          "Drive on, and ring somebody from the house",
          { feud: 4, cheer: -4, deed: "rang somebody" },
          `You did it in a voice. “There’s a truck off by the bridge,” you said. “Who’s speaking?” they said. You said that you were a passing motorist. You’re the only person that it could have been for five miles.`,
        ),
      },
    }),
  },
  well: {
    acres: true,
    odds: 0.6,
    when: (c) => c.near && c.l.foe.feud >= 55,
    scene: (c) => ({
      title: "The case of the well",
      text: `${c.foe} is taking you to court about the well. It’s been filed under 1887. There are eleven witnesses, and nine of them are dead, and the other two are ${c.f}. The hearing’s tomorrow, and it’ll cost whoever loses.`,
      answers: {
        fight: bet(
          "Fight it",
          c.know(50),
          { cost: 2000 },
          [
            { crop: 6000, feud: 10, cheer: 7, deed: "won well" },
            `The judge tasted the water. It’s yours. ${c.f} stood up, bowed to the judge, went home, and dug another one, four feet from the fence. It’s better water.`,
          ],
          [
            { crop: -4000, feud: -6, cheer: -6, deed: "lost well" },
            `It’s ${c.f}’s. You have to ask. You go up there every morning with two buckets. ${c.f} says “Go on, then,” each time, and it’s become the best part of somebody’s day.`,
          ],
        ),
        fill: a(
          "Fill it in, the night before",
          { feud: 22, soil: -5, tire: 15, cheer: 3, deed: "filled well" },
          "The judge came all that way to look at a flat bit of grass. You both denied that there’d ever been one. It’s the only time you’ve been on the same side.",
        ),
        share: a(
          "Put in a second bucket, and say so in front of everybody",
          { feud: -24, crop: -300, cheer: 6, deed: "second bucket" },
          `${c.f} said that it was a trick. ${c.f} has been examining the bucket for a year.`,
        ),
      },
    }),
  },
  rose: {
    acres: true,
    odds: 0.5,
    when: (c) => c.near && c.l.foe.way === 2,
    scene: (c) => ({
      title: "Behind the bread oven",
      text: `You were taking out the old bread oven, and there’s a letter behind it. It was never posted. It’s to ${c.foe}, from somebody who lived in your farmhouse a very long time ago. It says yes. It says, “Yes, of course, yes, come at six.”`,
      answers: {
        give: a(
          "Take it across the field",
          { feud: -50, cheer: 8, deed: "letter", who: c.foe },
          `${c.f} read it standing up. ${c.f} asked you what time it was. It was ten to six. ${c.f} went indoors and shut the door, and there was a light on up there all night, and in the morning the gate had been put back where it belonged.`,
        ),
        keep: a(
          "Put it back, and plaster over it",
          { cheer: -5, deed: "letter kept", who: c.foe },
          `It would only have been cruel, you’ve told yourself. You’ve told yourself quite often. ${c.f} still slows down, going past your chimney.`,
        ),
      },
    }),
  },
  foegone: {
    acres: true,
    odds: 0.8,
    yearly: 0.25,
    when: (c) => c.near && c.held >= 9 && c.s.age >= 40,
    scene: (c) => ({
      title: "No smoke from next door",
      text: `There’s been no smoke from ${c.foe}’s chimney for two days. You’ve been looking at it since yesterday, and telling yourself that you weren’t. ${c.l.foe.feud >= 60 ? `You haven’t spoken to ${c.f} since the business with the fence.` : `You’d have gone up sooner, only ${c.f} hates a fuss.`}`,
      answers: {
        go: a(
          "Go up there",
          {
            cheer: -4,
            deed: "found foe",
            who: c.foe,
            do: () => (c.l.foe.as = "dead"),
          },
          `${c.f} was in the chair, by the window, with the good coat on. You can see your whole farm from that window. There was a notebook on the sill. It had your comings and goings in it, every day, for years. The last line said, “Up late. Light on in the shed. Hope it’s not the ${c.o?.kind === "small" ? "cow" : "back"} again.”`,
        ),
        send: a(
          "Send somebody else",
          { cheer: -8, do: () => (c.l.foe.as = "dead") },
          `They said that ${c.f} looked quite peaceful. They said that there’d been a notebook, about you, and did you want it? You said no. You’ve wondered ever since if it was kind.`,
        ),
      },
    }),
  },
  widower: {
    acres: true,
    odds: 0.45,
    when: (c) => c.near && c.l.foe.feud <= 20,
    scene: (c) => ({
      title: "A proposal across a fence",
      text: `${c.foe} has washed. It took you a moment to work out what was different. “I’ve been thinking about the gate,” says ${c.f}. “It’d be simpler if there wasn’t one.” It might be about the farms. It might not be. ${c.f} is holding a turnip, with some of the mud off.`,
      answers: {
        farms: a(
          "Take down the gate. It’s about the farms",
          {
            soil: 14,
            step: 1,
            cheer: 8,
            deed: "gate down",
            who: c.foe,
            do: () => (c.l.foe.as = "friend"),
          },
          `You carried it between you, and leaned it on a wall. ${c.f} looked at the gap for a while. “Draughty,” said ${c.f}. You’ve farmed it as one ever since. The turnip was very good.`,
        ),
        no: a(
          "Say that you’ve got used to the gate",
          { feud: 8, cheer: 1 },
          `“So’ve I,” said ${c.f}, at once. “So’ve I.” You had half the turnip each.`,
        ),
      },
    }),
  },

  wages: {
    odds: 0.8,
    when: (c) => c.l.hand.as === "in",
    scene: (c) => ({
      title: "What there is in the tin",
      text: `It’s Friday. There’s enough in the tin for ${c.hand}’s wages or for yours. ${c.hand} ${c.ways.hand}. ${c.hand} hasn’t asked. ${c.hand} is sweeping a bit of the yard that’s already been swept.`,
      answers: {
        pay: a(
          `Pay ${c.hand}`,
          { cost: 1200, hand: 16, cheer: 3 },
          `You had soup. There was a tap on the door at seven, and it was ${c.hand}, with a pie. “Made too much,” said ${c.hand}.`,
        ),
        late: a(
          "Say that it’ll be next week",
          { hand: -18, crop: 400, cheer: -4 },
          `“Right you are,” said ${c.hand}. It was only when you’d gone in that you saw the broom had been put away, and the bucket turned over, and everything lined up very straight.`,
        ),
        share: a(
          "Tip it out on the table, and halve it",
          { cost: 600, hand: 24, cheer: 6, deed: "halved it" },
          `${c.hand} pushed a coin back at you. You pushed it back. It’s nailed to the door frame now, exactly in the middle.`,
        ),
      },
    }),
  },
  oldname: {
    odds: 0.7,
    when: (c) => c.l.hand.as === "in" && c.did("hired"),
    scene: (c) => ({
      title: `Somebody’s looking for ${c.hand}`,
      text: `There’s a car at the gate, and a person in it with a photograph. It’s ${c.hand}, in a good suit, twenty years ago, with a different name, standing beside somebody who’s been cut out. “We only want to talk,” they say. ${c.hand} has gone behind the ${c.o?.kind === "bees" ? "hives" : "barn"}. You can see one elbow.`,
      answers: {
        never: a(
          "“Never seen them before”",
          { hand: 30, cheer: 3, deed: "never seen", who: c.hand },
          `They looked at you, and at the two cups on the wall. “If you do,” they said, and left a card. ${c.hand} came out when it was dark, and told you all of it. You’ve never told anybody. You’d have done the same, or you hope that you would.`,
        ),
        give: a(
          "Look at the barn",
          {
            hand: -40,
            cash: 2500,
            cheer: -13,
            deed: "looked at barn",
            who: c.hand,
            do: () => (c.l.hand.as = "gone"),
          },
          `That was all that you did. You didn’t say a word. ${c.hand} walked to the car without a coat on. There was a reward, and it came in an envelope with a window.`,
        ),
      },
    }),
  },
  machine: {
    acres: true,
    odds: 0.55,
    step: 1,
    when: (c) => c.l.hand.as === "in",
    scene: (c) => ({
      title: "The noise stopped",
      text: `You know the sound of every machine on ${c.farm}, and one of them has just stopped, and it was the wrong sort of stop. ${c.hand} is sitting on the ground beside the baler, very white, holding one arm in the other. The guard’s off it. It’s been off since you bought it. You’d both said that you’d see to it.`,
      answers: {
        true: a(
          "Drive, and tell the hospital the truth about the guard",
          {
            crop: -7000,
            hand: 14,
            cheer: -6,
            faith: -4,
            deed: "the guard",
            who: c.hand,
          },
          `They saved the arm, but not all of the fingers. You were fined, and you paid it. ${c.hand} drives the tractor now, and does the talking. “I can still count to seven,” says ${c.hand}, to anybody.`,
        ),
        lie: a(
          "Drive, and say on the way that it had better have been a gate",
          {
            hand: -30,
            cheer: -14,
            deed: "said gate",
            who: c.hand,
            due: ["after-guard", 11],
          },
          `“A gate,” said ${c.hand}, to the nurse, looking at you. The nurse wrote it down. She’d seen what gates do. ${c.hand} hasn’t mentioned it. There’s a new guard on the baler. You put it on yourself that night, by torchlight.`,
        ),
      },
    }),
  },
  half: {
    acres: true,
    odds: 0.75,
    step: 2,
    when: (c) => c.l.hand.as === "in" && c.l.hand.bond >= 65,
    scene: (c) => ({
      title: `${c.hand} would like a word`,
      text: `${c.hand} has worked here for longer than you’ve known what you were doing. There’s a brown envelope on the table. It’s everything that ${c.hand} has ever saved. “I don’t want wages,” says ${c.hand}. “I want to be able to say ‘ours’.”`,
      answers: {
        yes: a(
          "Shake on it. Half",
          {
            crop: 16000,
            hand: 25,
            cheer: 10,
            soil: 6,
            deed: "partners",
            who: c.hand,
            do: () => (c.l.hand.as = "partner"),
          },
          `It was $16,000, and some of it was in coins. ${c.hand} walked right round the boundary that evening, touching things. No wages now. You split the year, whatever it is.`,
        ),
        no: a(
          "Say that you’d rather keep it simple",
          { hand: -35, cheer: -5 },
          `“Course,” said ${c.hand}, and put the envelope back inside the coat. ${c.hand} still calls it “your place”. It used to be “the place”.`,
        ),
      },
    }),
  },
  fiddle: {
    odds: 0.7,
    when: (c) => c.helped && c.l.hand.way === 3,
    scene: (c) => ({
      title: "Not machinery",
      text: `You’d thought that it was the wind in the wires. It’s ${c.hand}, in the top barn, at midnight, playing a violin to nobody. ${c.beast} is standing outside with its head down. ${c.hand} was meant to be somebody. There’s an audition letter in the case, from thirty years ago. It hasn’t been opened.`,
      answers: {
        open: a(
          "Ask what it says",
          { hand: 12, cheer: 6, deed: "audition", who: c.hand },
          `${c.hand} thought about it, and gave it to you, and you read it out by the lamp. It said yes. “Well,” said ${c.hand}. “I’d have only had to travel.” And then played until it was light.`,
        ),
        dance: a(
          "Put a sign on the gate, and sell tickets",
          { crop: 1800, hand: 5, cheer: 9 },
          "They came from three valleys, and danced in the mud. There’s one every harvest. Nobody’s told them that it’s Bach.",
        ),
        listen: a(
          "Sit down outside, and don’t let on",
          { cheer: 8, hand: 4, tire: 5 },
          "You’ve been going up there for years now. You take a cushion. You’re almost sure that the good bits are played towards the door.",
        ),
      },
    }),
  },

  tea: {
    acres: true,
    odds: 0.8,
    when: (c) => c.o!.debt >= 15000,
    scene: (c) => ({
      title: "The bank’s come to look at itself",
      text: `${c.bank} has driven out to see what it is that you’ve borrowed the money for. ${c.b} ${c.ways.bank}. ${c.b} is wearing town shoes, and has just asked which of these are the crops.`,
      answers: {
        show: bet(
          "Show them everything, including the bad field",
          c.know(56),
          {},
          [
            { faith: 18, cheer: 5, craft: 3 },
            `You stood in the bad field together. “This is dreadful,” said ${c.b}, writing. “I’ve never been shown one before.” The rate’s come down.`,
          ],
          [
            { faith: -12, cheer: -4 },
            `${c.b} went in up to the knee, and left a shoe there. They’ve been very polite about it. It’s on the statement.`,
          ],
        ),
        borrow: a(
          "Borrow forty sheep from the next farm for the afternoon, and look prosperous",
          { faith: 10, cheer: 8, craft: 2, deed: "borrowed sheep" },
          `“What splendid sheep,” said ${c.b}. You said that you’d had them for years. They all left at five, in a line, over the hill, on their own. “They like a walk,” you said.`,
        ),
      },
    }),
  },
  bankbarn: {
    acres: true,
    odds: 0.5,
    when: (c) => c.o!.debt > 0 && c.l.bank.faith >= 50,
    scene: (c) => ({
      title: "Somebody’s asleep in the hay",
      text: `It’s ${c.bank}. The tie’s in one pocket and the shoes are in the other. ${c.b} had to take three farms this week, and there was a child at the last one who’d thought that they’d come about the puppies. “I just wanted to be somewhere that I hadn’t shut,” says ${c.b}.`,
      answers: {
        breakfast: a(
          "Give them a fork, and an hour with the muck",
          {
            faith: 25,
            cheer: 8,
            soil: 3,
            deed: "bank barn",
            who: c.bank,
            due: ["after-bank", 15],
          },
          `${c.b} did the whole yard, crying, and then not crying. ${c.b} had four eggs. It’s every Saturday now. There’s a second pair of boots by the door, and they’re a very small size.`,
        ),
        use: a(
          "Ask for a year off the payments, while they’re down there",
          { debt: -5000, faith: -20, cheer: -3 },
          `${c.b} signed it on a bale. You both knew what you’d done. ${c.b} put on the shoes, and the tie, and shut the gate very carefully on the way out.`,
        ),
      },
    }),
  },
  lunch: {
    acres: true,
    odds: 0.85,
    scene: (c) => ({
      title: `Lunch with ${c.baron}`,
      text: `${c.r} ${c.ways.baron}. There’s a white cloth on the table, and a view of the whole valley, and about ${c.l.baron.grip}% of what you can see belongs to the person who’s passing you the potatoes. “I’ve always liked your place,” says ${c.r}. “It’s in the middle.”`,
      answers: {
        listen: a(
          "Ask how much",
          { cheer: 2, grip: 3, deed: "asked how much" },
          `${c.r} wrote it on a card, and slid it under the mustard. You didn’t look at it until you got home. It’s in a drawer. It’s surprising how well you know where a drawer is.`,
        ),
        map: a(
          "Get up, and look at the map on the wall",
          { grip: -5, craft: 4, faith: 3, deed: "saw map" },
          `It’s got everybody’s farm on it, in pencil. Some of them are coloured in. Yours is coloured in already. “It’s only to see how it’d look,” said ${c.r}. You went round and told the ones who weren’t coloured in yet.`,
        ),
        work: a(
          "Ask what it was like, with the one goat",
          { grip: -3, cheer: 4, craft: 5, deed: "one goat" },
          `${c.r} put down the fork. It had been called Sixpence. Nobody had asked in twenty years. You were there until dark, and nothing was bought or sold.`,
        ),
      },
    }),
  },
  river: {
    acres: true,
    odds: 0.75,
    when: (c) => c.l.baron.grip >= 40 && c.o!.dry >= 1,
    scene: (c) => ({
      title: "The river’s stopped",
      text: `It hasn’t dried up. It’s stopped, as if somebody had put a hand over it. ${c.baron} has built a dam, eight miles up, “for the ducks”. There are four farms below it, and all four of you are standing in the bed of the river, in your boots, looking at a fish.`,
      answers: {
        blow: bet(
          "Go up there at night, the four of you, and take it down",
          c.know(50),
          { tire: 20 },
          [
            {
              soil: 15,
              grip: -12,
              feud: -15,
              cheer: 14,
              heat: ["assault", 6],
              deed: "the dam",
              due: ["after-dam", 19],
            },
            "You heard it before you saw it. It came down the valley in the dark like a train with no lights, and by the morning there was water, and nobody, in any of the four houses, had slept, or knew anything about it.",
          ],
          [
            {
              cheer: -8,
              grip: 6,
              arrest: ["assault", 48],
              deed: "the dam lost",
            },
            "There was a watchman. Nobody had told you that there was a watchman. He’s going to be all right. You gave your own name, and said that you’d been alone, and three people let you.",
          ],
        ),
        law: bet(
          "Get up a petition",
          40,
          { cost: 800 },
          [
            { soil: 8, grip: -8, faith: 4, cheer: 6 },
            "It had nine hundred names on it, and there are only four hundred people. They’ve ruled that ducks need less than they’d been getting.",
          ],
          [
            { soil: -10, grip: 5, cheer: -5 },
            `It was sent to a committee. ${c.r} chairs it.`,
          ],
        ),
        buy: a(
          "Buy the water",
          { cost: 4000, soil: 4, cheer: -4, grip: 6 },
          `It comes down twice a week, for an hour, like a visiting relative. There’s a meter. The meter’s got a little duck on it.`,
        ),
      },
    }),
  },
  offer: {
    acres: true,
    odds: 0.8,
    when: (c) =>
      c.l.baron.grip >= 55 && c.o!.way !== "squat" && c.o!.way !== "married",
    scene: (c) => {
      const got = Math.max(
        0,
        Math.round(worth(c.s) * 1.15) - c.o!.debt - c.o!.owed,
      );
      return {
        title: "You’re the last one",
        text: `Everybody else has gone. There are new roofs on all of their houses, and nobody in them. ${c.baron} has come on foot, which you hadn’t known was possible. “Name it,” says ${c.r}. The lights used to come on, all down the valley, at about this time. You’re both looking at where they’d be.`,
        answers: {
          sell: a(
            `Sell · you’d clear $${got.toLocaleString("en-AU")}`,
            {
              cheer: -6,
              grip: 15,
              keen: -10,
              do: sell(c.s, "baron", 1.15),
              deed: "last one",
            },
            `It was a very fair price. ${c.r} asked if you’d like to take anything with you. You took the light bulb out of the porch. You still don’t know why.`,
          ),
          no: a(
            "Go in, and put every light on",
            { cheer: 12, keen: 8, soil: 2, crop: -200, deed: "lights on" },
            "You did the barn as well, and the henhouse. You could have been seen from the moon. There’s somebody on the far side who does it back now. You’d thought that they’d all gone.",
          ),
          turn: a(
            `Ask ${c.r} what it’s all for`,
            { grip: -8, cheer: 5, deed: "what for" },
            `“I don’t know,” said ${c.r}. It was nearly dark. “I keep thinking that the next one’ll be it.” You walked ${c.r} home. It’s a very big house. There was one light on, and it was a fridge.`,
          ),
        },
      };
    },
  },
  surveyor: {
    acres: true,
    odds: 0.6,
    when: (c) => c.held >= 3 && !c.did("mine"),
    scene: (c) => ({
      title: "Little flags in the bottom field",
      text: "There’s a man knocking them in, in a row. They’re orange. He says that he’s from the mine. You say that there isn’t a mine. “Not yet,” he says, very pleasantly. It’s for the grey stuff that goes into telephones, and you’re standing on it.",
      answers: {
        ask: a(
          "Give him a cup of tea, and ask how much of it there is",
          { deed: "mine", cheer: 3, price: 0 },
          "“All of it,” he said. He looked at the kitchen, and the tiles, and you. “I’m not supposed to say,” he said, “but don’t take the first number.” You can hear from them any time. It’s under Ways out.",
        ),
        flags: a(
          "Pull up the flags, and plant them on the baron’s side",
          { deed: "mine", grip: -8, cheer: 9 },
          `They’ve dug up ${c.r}’s tennis court. It’s down to forty feet. They’re quite sure that it’s there somewhere.`,
        ),
        gone: a(
          "Count to ten, holding something heavy",
          { deed: "mine", cheer: 4, craft: 1 },
          "He’d gone by seven. He left the flags. There’s one in the henhouse now, and they’ve started to salute it.",
        ),
      },
    }),
  },
  meeting: {
    acres: true,
    odds: 0.7,
    when: (c) => c.did("mine"),
    scene: (c) => ({
      title: "The hall’s full",
      text: `They want the mine. The school’s down to nine children, and the shop shuts at noon. There’s two hundred jobs in it. They don’t want the mine. There’s the river, and the hill, and the dead. They’ve all stopped shouting, and turned round, because it goes through your place or it doesn’t go at all.`,
      answers: {
        stand: a(
          "“Not while I’m alive”",
          {
            cheer: 6,
            feud: c.near ? -12 : 0,
            keen: 5,
            faith: -8,
            deed: "stood up",
            due: ["after-stood", 14],
          },
          "Half of them stood up. The other half looked at the floor, and one of them was the man who fixes your truck. He’s still very good. It takes him longer.",
        ),
        yes: a(
          "“I’d sell”",
          { cheer: -2, feud: 14, faith: 6, deed: "would sell" },
          "There was some clapping, and somebody spat. It’s been noticed that you got your bread for nothing on the Saturday, and that somebody had let your tyres down on the Sunday.",
        ),
        bean: a(
          "Say that you’ll have to ask the cow",
          { cheer: 8, love: 5 },
          `They laughed for a good two minutes, both halves. It got you to the door. ${c.alive ? `You did ask ${c.beast}. You told it both sides.` : "You asked the hill, on the way home. It’s been there longer."}`,
        ),
      },
    }),
  },
  heirless: {
    acres: true,
    odds: 0.9,
    yearly: 0.55,
    when: (c) => c.o!.blocks >= 4,
    scene: (c) => ({
      title: "You’re the one with the view now",
      text: `There’s a young couple at the door. They’ve got a baby, and nine days of hay. They’ve heard that you buy. You’ve got a white cloth on the table. You’ve got a map. You’ve just noticed that you’ve coloured them in already.`,
      answers: {
        buy: a(
          "Tell them that you’re so sorry to hear it",
          { crop: 9000, cheer: -9, grip: 8, deed: "became baron" },
          "You gave them a fair price, and a cup of tea, and they thanked you. The baby had hold of your finger. You waved them off from the step, and saw that you’d got new boots on.",
        ),
        hay: a(
          "Send up a hundred bales, and rub it off the map",
          {
            cost: 2500,
            cheer: 11,
            grip: -8,
            deed: "sent hay",
            due: ["after-hay", 18],
          },
          "“What do we owe you?” they said. You said that somebody would turn up at their door one day, with nine days left. It was a good line. You’d been wanting to say it since you were their age.",
        ),
      },
    }),
  },

  rain: {
    acres: true,
    odds: 0.7,
    when: (c) => c.o!.dry >= 2,
    scene: (c) => ({
      title: "The rainmaker",
      text: `It hasn’t rained for ${c.o!.dry} years. The dust’s got into the butter. There’s a person at the gate with a cart, a bass drum and a certificate. They want $700, in advance, and for everybody to stand back.`,
      answers: {
        pay: bet(
          "Pay up, and stand back",
          34,
          { cost: 700 },
          [
            {
              soil: 16,
              cheer: 18,
              deed: "rainmaker",
              do: () => (c.o!.dry = 0),
            },
            "It started as a smell. Then one drop, on the drum. Then it came down like applause. You all stood in it, with your mouths open. The rainmaker looked more surprised than anybody.",
          ],
          [
            { cheer: -4, deed: "rainmaker" },
            "There was a great deal of drumming. A cloud came, looked, and thought better of it. The rainmaker said that it would be along on Thursday, and by Thursday the rainmaker had gone.",
          ],
        ),
        pray: a(
          c.near
            ? `Go to the chapel. ${c.foe} is there as well`
            : "Go to the chapel, where you’ve not been for years",
          { feud: -14, cheer: 5, deed: "prayed" },
          "Nobody could remember any of the words. You sat in the cool for an hour, forty of you, with your hats in your laps. It didn’t rain. You all shook hands as if it had.",
        ),
        well: a(
          "Go down into the old well, and dig",
          { tire: 25, soil: 9, shape: 4, craft: 5, cheer: 3 },
          "You were down there for nine days. You can see stars, in the daytime. On the tenth there was mud, and you put it on your face.",
        ),
      },
    }),
  },
  flood: {
    acres: true,
    odds: 0.65,
    when: (c) => c.o!.dry === 0,
    scene: (c) => ({
      title: "The piano went past at six",
      text: "The river’s in the yard. It’s in the kitchen. You’re on the roof with a lamp, and you’re watching the valley go by. There’s been a shed, a pulpit and forty pumpkins. There’s been somebody’s piano, the right way up, with a cat on it. There’s a light, over towards the bridge, going on and off.",
      answers: {
        row: bet(
          "Get in the bath, and row",
          c.know(66),
          { tire: 20 },
          [
            {
              cheer: 14,
              shape: 3,
              soil: 6,
              feud: c.near ? -20 : 0,
              deed: "bath",
              due: ["after-bath", 15],
            },
            "There were four of them, on a hay cart, with a torch and a trifle. You brought them back two at a time, with your knees up. They’ve called the new bridge after you. It’s called Bath Bridge. Nobody ever knows why.",
          ],
          [
            { cheer: -7, crop: -3000, shape: -5, deed: "bath sank" },
            "It had a plug. You’d not thought about the plug. You were found in an elm. So were they, and you all shared the trifle.",
          ],
        ),
        stay: a(
          "Stay on the roof, and signal back",
          { cheer: -3, crop: -2500, soil: 9 },
          "On, off. On, off. It went on all night, and it stopped at about five. They’d only run out of battery. You didn’t know that until the Tuesday.",
        ),
      },
    }),
  },
  ridge: {
    acres: true,
    odds: 0.6,
    when: (c) => c.o!.dry >= 1,
    scene: (c) => ({
      title: "It’s come over the ridge",
      text: `The whole of the top of the hill’s orange. There’s an hour, if the wind stays where it is. There’s a hose, a truck and ${c.helped ? `${c.hand}, already filling buckets` : "you"}. ${c.near ? `${c.foe}’s place is nearer to it than yours is.` : "There are seven other houses on the road."}`,
      answers: {
        stay: bet(
          "Stay, and fight it",
          c.know(52),
          { tire: 30 },
          [
            { cheer: 13, craft: 7, feud: -10, deed: "the fire" },
            "It came to the fence and stopped. It just stopped. You were lying on your face in the vegetables with a wet sack on. When you got up there was a green place in the shape of you.",
          ],
          [
            {
              crop: -9000,
              cheer: -11,
              shape: -4,
              soil: 10,
              step: -1,
              deed: "the fire lost",
            },
            "You saved the house, the dog-eared photographs and one glove. Everything else is black, and very tidy. In three weeks there was a sort of green fur on it. You got down to look.",
          ],
        ),
        leave: a(
          "Open all the gates, and go",
          { crop: -5000, cheer: -4, love: 6, soil: 8 },
          `You stood on the beach with everybody else, in the dark, at noon. ${c.alive ? `${c.beast} turned up two days later. Nobody knows where it had been. It smelled of smoke, and somebody’s chips.` : "Nobody said much. Somebody had brought a budgerigar."}`,
        ),
        next: c.near
          ? a(
              `Go and save ${c.foe}’s first`,
              {
                crop: -6000,
                feud: -45,
                cheer: 9,
                tire: 25,
                deed: "saved theirs",
                who: c.foe,
              },
              `You lost the top barn. ${c.f} stood beside you and watched it go. “That was a good barn,” said ${c.f}, which is the nicest thing that’s ever been said about it. There were forty people there at the weekend, to put up another, and ${c.f} had brought the nails.`,
            )
          : a(null, {}, ""),
      },
    }),
  },
  pickers: {
    acres: true,
    odds: 0.65,
    step: 1,
    scene: (c) => ({
      title: "Where are they going to sleep?",
      text: `There are fourteen people coming to bring the harvest in. They’ve come from four countries, on a bus. There’s the shearers’ hut, if you spend a bit on it. There’s the old pig shed, which costs nothing. ${c.baron} puts them in the pig shed. “They’re only here for six weeks,” says ${c.r}.`,
      answers: {
        hut: a(
          "Do up the hut, and put in a stove",
          {
            cost: 3500,
            cheer: 6,
            soil: 3,
            crop: 2500,
            deed: "the hut",
            due: ["after-pickers", 21],
          },
          "They came to you first the next year, all fourteen, and three cousins. It was the fastest harvest in the valley. There’s a height chart on the door frame of the hut now, with names on it that you’ve had to learn to spell.",
        ),
        shed: a(
          "The pig shed. Everybody does",
          {
            crop: 4000,
            cheer: -8,
            faith: 2,
            deed: "pig shed",
            due: ["after-pickers", 21],
          },
          "Nobody complained. That’s what you noticed. They’d swept it, and put a jar of flowers in the trough. Somebody had a cough all through it. You could hear it from the house.",
        ),
      },
    }),
  },

  nephew: {
    forced: true,
    acres: true,
    when: (c) => c.o!.way === "squat",
    scene: (c) => ({
      title: "He’s got a deed",
      text: `There’s a man in the yard, turning a piece of paper round and round. His uncle left him ${c.farm}. He’s never seen it before. He’d thought that it’d be derelict. There are curtains. There’s something in the oven. “Who are you?” he says, and then, “Is that bread?”`,
      answers: {
        bread: bet(
          "Cut him a slice, and show him round",
          c.know(44),
          {},
          [
            {
              cheer: 14,
              deed: "given farm",
              debt: 6000,
              do: () => (c.o!.way = "earned"),
            },
            "He lives over a shop, and he sells telephones. He sat on the step for an hour. “I’d only have sold it,” he said. He’s let you have it, for $6,000, when you’ve got it. He comes for a fortnight every June, and does a bit of hoeing, badly.",
          ],
          [
            { cheer: -9, crop: 1500, end: "evicted" },
            "He had two slices. He said that it was the best bread that he’d ever had, and you’d got until the end of the month. He gave you $1,500 for the curtains.",
          ],
        ),
        fight: bet(
          "Say that you’ve been here all along, and he can prove otherwise",
          20 + c.held * 6,
          { cost: 1500 },
          [
            {
              cheer: 11,
              deed: "squatter’s rights",
              do: () => (c.o!.way = "earned"),
            },
            "It turns out that if nobody looks at a thing for long enough, it’s yours. You’d brought every receipt for every nail. The judge held one up, and asked what it was for. “The roof,” you said.",
          ],
          [
            { cheer: -11, end: "evicted" },
            "They came at six in the morning, with a ladder. You watched them carry out the bed. They were quite good about the hens.",
          ],
        ),
      },
    }),
  },
  closing: {
    forced: true,
    acres: true,
    scene: (c) => ({
      title: "The letter’s got a red edge",
      text: `${c.bank} has brought it by hand. You owe $${(c.o!.debt + c.o!.owed).toLocaleString("en-AU")}, and ${c.farm} isn’t worth it, or they don’t believe any more that it will be. ${c.b} ${c.ways.bank}. “I’m supposed to post them,” says ${c.b}. “I didn’t think that I should.”`,
      answers: {
        plead: bet(
          "Ask for one more year",
          c.l.bank.faith + 22,
          {},
          [
            { faith: 14, cheer: 6, deed: "one more year" },
            `${c.b} looked at the letter, and then at the stove. It was the bank’s only copy. “It must have been lost in the post,” said ${c.b}.`,
          ],
          [
            { cheer: -14, end: "foreclosed", deed: "foreclosed" },
            "They sold it on the front step, in lots. Somebody bought your bed. Everybody bid very low, on purpose, and stood close together, and nobody looked at the man from the city. He got it anyway. You were handed your own kettle.",
          ],
        ),
        shotgun: bet(
          "Bring everybody that you know, and park all of the tractors across the lane",
          c.near ? 62 - c.l.foe.feud / 3 : 34,
          {},
          [
            {
              debt: -Math.min(20000, Math.round(c.o!.debt / 2)),
              cheer: 17,
              faith: -4,
              feud: -15,
              deed: "tractors",
            },
            `There were sixty-one of them. ${c.near ? `${c.foe} was at the front, broadside on, reading a newspaper.` : "You didn’t know half of them."} The bank’s people sat in their car for nine hours and then went home. They’ve settled for half. Nobody’s sure that it was legal, and they’d all like to do it again.`,
          ],
          [
            { cheer: -12, end: "foreclosed", deed: "foreclosed" },
            "Three came. They stayed all day. You’ve never forgotten which three. In the evening you moved the tractors yourselves, because one of them was only borrowed.",
          ],
        ),
        go: a(
          "Give them the keys, and make them a sandwich for the drive",
          { cheer: -8, shape: 2, end: "foreclosed", deed: "foreclosed" },
          `${c.b} couldn’t eat it. You walked round all of it once more, in the wrong shoes. You’d shut every gate before you remembered that you didn’t have to.`,
        ),
      },
    }),
  },
  boss: {
    odds: 0.7,
    when: (c) => employed(c.s) && !!c.o,
    scene: (c) => ({
      title: "There’s straw on your chair",
      text: `You’ve got a job as well. It’s how the farm gets paid for. You’ve been up since three with ${c.crop}, and you’ve fallen asleep in a meeting, and said “Get over, you big lump” to somebody quite senior.`,
      answers: {
        quit: a(
          "Pick up your coat. You’ve got another job",
          {
            cheer: 13,
            craft: 6,
            soil: 5,
            keen: 5,
            deed: "quit for it",
            do: () => loseJob(c.s),
          },
          "They gave you a card, with a tractor on it. It was the wrong sort of tractor. You drove home at eleven in the morning with the window down. Nobody pays you now. It’s all just weather.",
        ),
        stay: a(
          "Apologise, and buy an alarm clock",
          { tire: 10, cheer: -3, skill: 2 },
          "You’ve told them that you’re taking up yoga. You keep a clean shirt in the feed bin, and a pie in the filing cabinet.",
        ),
        bring: a(
          "Bring them all a sack of something",
          { crop: -200, cheer: 5, skill: 3 },
          `You’ve never been so popular. There’s a list. Nobody ever says what they did with the ${c.kind === "ostrich" ? "egg" : c.kind === "guns" || c.kind === "poach" ? "rabbit" : "rest of it"}, and you’ve got the sense not to ask.`,
        ),
      },
    }),
  },
};
