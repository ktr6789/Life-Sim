import { a, bet, type Story } from "./events";
import { coax, handOver, landless } from "./state";

// Whoever’s in the kitchen, whatever’s in the yard, and what turns up in the ground.
export const homeStories: Record<string, Story> = {
  beastin: {
    odds: 0.85,
    acres: true,
    when: (c) => c.alive && c.kind !== "bees",
    scene: (c) => ({
      title: `${c.beast} is in the kitchen`,
      text: `You’ve never worked out how. The door’s still shut. ${c.beast}, who ${c.ways.beast}, is standing on the good rug with half a loaf, and somebody’s left the wireless on, and it’s listening.`,
      answers: {
        out: bet(
          "Get it out",
          40 + c.o!.beast.love / 3,
          {},
          [
            { love: 4, cheer: 4, craft: 2 },
            "It went when it was ready, backwards, taking its time, like somebody leaving a party that had been better than they’d let on.",
          ],
          [
            { crop: -700, cheer: 2 },
            "It took the door with it, and the frame, and a bit of what had been holding up the bedroom.",
          ],
        ),
        sit: a(
          "Sit down, and have the other half",
          { love: 16, cheer: 7, deed: "kitchen", who: c.beast },
          "It was a talk about Venice. Neither of you had been. It’s in most evenings now. You’ve moved the rug.",
        ),
      },
    }),
  },
  show: {
    odds: 0.8,
    acres: true,
    step: 1,
    when: (c) => c.alive && c.kind !== "bees",
    scene: (c) => ({
      title: "Best in Show",
      text: `You’ve brushed ${c.beast} for a week. You’ve done its ${c.kind === "ostrich" || c.kind === "vines" ? "toes" : "feet"}. There’s a ring, a brass band and a judge with a very long face. ${c.near ? `${c.foe} has entered as well, with something enormous, and hasn’t looked at you once.` : `${c.baron} has won it for nine years, and gave them the cup.`}`,
      answers: {
        fair: bet(
          "Walk it round, and hope",
          22 + c.o!.beast.love / 2,
          {},
          [
            {
              crop: 2500,
              cheer: 14,
              love: 10,
              price: 12,
              keen: 5,
              feud: 6,
              deed: "best in show",
              who: c.beast,
            },
            `${c.beast} ate the rosette, the judge’s flower and the end of the judge’s tie, and won. There’s a photograph in the paper. You’ve both got the same expression.`,
          ],
          [
            { cheer: -3, love: 3 },
            `${c.beast} lay down in front of the band and couldn’t be moved. They played round it. It was given a card that says “Highly Commented”.`,
          ],
        ),
        judge: bet(
          "Send the judge a ham, beforehand",
          58,
          { cost: 300 },
          [
            { crop: 2500, cheer: 3, price: 10, deed: "ham" },
            "You won. The judge winked. You carried the cup home, and put it on a high shelf, with its back to the room.",
          ],
          [
            { cheer: -8, faith: -6, deed: "ham" },
            "The judge read out your note, over the loudspeaker. The ham came second.",
          ],
        ),
      },
    }),
  },
  beastold: {
    odds: 0.95,
    yearly: 0.45,
    when: (c) => c.alive && c.s.age - c.o!.beast.since >= 11,
    scene: (c) => ({
      title: `${c.beast} hasn’t got up`,
      text: `${c.beast} is lying in the corner by the gate, where the sun comes first. It’s not in pain. It’s only finished. It ${c.o!.beast.way === 0 ? "hates you, and has done for years, and when you came across the grass it lifted its head and gave you the look, but you could see what it cost" : c.o!.beast.way === 1 ? "tried to follow you to the gate, and sat down half-way" : "looks at you as if it had been going to explain something, and has decided that you’ll work it out"}.`,
      answers: {
        stay: a(
          "Sit down on the grass",
          {
            cheer: -5,
            tire: 10,
            love: 10,
            keen: 3,
            deed: "sat with",
            who: c.beast,
            do: () => (c.o!.beast.gone = c.s.age),
          },
          `You told it about the first year, and what a fool you’d been. It got dark. At some point you weren’t telling anybody. You stayed until it was light, in case, and then you went and did the others, because they’d be waiting.`,
        ),
        work: a(
          "Say goodbye, and get on. There’s hay to bring in",
          {
            cheer: -9,
            crop: 500,
            deed: "hay instead",
            who: c.beast,
            do: () => (c.o!.beast.gone = c.s.age),
          },
          "You got all of the hay in. You kept looking up at the gate, and it kept being a gate.",
        ),
      },
    }),
  },
  newbeast: {
    odds: 0.9,
    when: (c) => !!c.o && !c.alive && c.s.age - c.o.beast.gone! >= 2,
    scene: (c) => ({
      title: "There’s another one at the gate",
      text: `It isn’t yours. It isn’t anybody’s. It’s a ${c.sort}, and it’s been standing at the gate since Tuesday, looking at you. ${c.beast} used to stand there.`,
      answers: {
        in: a(
          "Open the gate",
          {
            cheer: 7,
            deed: "new one",
            do: () => {
              const b = c.o!.beast;
              b.name = b.name === "Trouble" ? "More Trouble" : "Trouble";
              b.way = (b.way + 1) % 3;
              b.love = 45;
              b.since = c.s.age;
              delete b.gone;
            },
          },
          "You weren’t going to give it a name. You’d told everybody. You said, “You’re trouble, you are,” and it looked round. So that was that.",
        ),
        no: a(
          "Walk past it",
          { cheer: -2 },
          "It stood there until the Friday. You’re almost sure that you’d have opened it on the Saturday.",
        ),
      },
    }),
  },

  apprentice: {
    odds: 0.95,
    yearly: 0.6,
    when: (c) => !!c.kid && c.kid.age <= 15 && !c.o!.heir,
    scene: (c) => ({
      title: `${c.kid?.name} has been up since five`,
      text: `You came out with the lamp and ${c.kid?.name} was there already, in your other coat, with the sleeves dragging. ${c.kid?.name} is ${c.kid?.age}. “I’ve done the buckets,” says ${c.kid?.name}. About a third of it’s still in the buckets.`,
      answers: {
        teach: a(
          "Show them how to do it properly",
          {
            tire: 10,
            cheer: 9,
            deed: "taught",
            who: c.kid?.name,
            do: () => {
              coax(c.s, c.kid!.id, 18);
              c.o!.heir = c.kid!.id;
            },
          },
          "You did it together, one side each. You heard yourself say, “Let the weight do it,” and it was somebody else’s voice, somebody who’d been dead for years.",
        ),
        bed: a(
          "Send them back to bed. They’ve got school",
          { cheer: 1, do: () => coax(c.s, c.kid!.id, -12) },
          `“I like it, though,” said ${c.kid?.name}. You said that that was what worried you.`,
        ),
        chore: a(
          "Good. They can do it every day",
          { crop: 900, do: () => coax(c.s, c.kid!.id, -24), deed: "every day" },
          "They did, too, for years, and never missed. You were very proud of it. You didn’t notice when it stopped being the other coat, and started being a uniform.",
        ),
      },
    }),
  },
  wants: {
    acres: true,
    odds: 1,
    yearly: 0.6,
    when: (c) =>
      !!c.eager && c.eager.age >= 18 && c.keen >= 55 && c.s.age >= 45,
    scene: (c) => ({
      title: `${c.eager?.name} wants it`,
      text: `${c.eager?.name} has got a notebook. There’s a plan in it, with colours, and it’s been thought about. It starts by pulling down the barn that you built. “I’m not saying that you did it wrong,” says ${c.eager?.name}.`,
      answers: {
        now: a(
          "Hand it over, now, while you can still be annoying",
          {
            cheer: 8,
            folks: 3,
            do: () => handOver(c.s, c.eager!.id, c.eager!.name),
          },
          "You signed it at the kitchen table. Then there was a silence, because it was milking time, and neither of you knew whose chair it was.",
        ),
        years: a(
          "Say five more years",
          {
            craft: 2,
            cheer: 2,
            do: () => {
              coax(c.s, c.eager!.id, -8);
              c.o!.heir = c.eager!.id;
            },
          },
          `“That’s what you said last time,” said ${c.eager?.name}, and wrote it down. You’d only said it in your head, last time. You hadn’t known that it showed.`,
        ),
        barn: a(
          "Help pull down the barn",
          {
            tire: 15,
            soil: 10,
            cheer: 9,
            deed: "barn down",
            who: c.eager?.name,
            do: () => {
              coax(c.s, c.eager!.id, 15);
              c.o!.heir = c.eager!.id;
            },
          },
          "It took you two years to put up, and an afternoon to pull down. There was a beam with your name on it, and the date. You’d both gone quiet. Then you hit it with the big hammer, and it felt wonderful.",
        ),
      },
    }),
  },
  doesnt: {
    acres: true,
    odds: 0.95,
    yearly: 0.45,
    when: (c) => !!c.eager && c.eager.age >= 17 && c.keen < 45,
    scene: (c) => ({
      title: "Nobody wants it",
      text: `${c.eager?.name} has something to tell you, and has waited until you were both facing the same way, in the truck. They don’t want ${c.farm}. They’ve never wanted it. They’ve got a place in the city, in an office, on the ninth floor. “It’s got a plant,” says ${c.eager?.name}. “I look after the plant.”`,
      answers: {
        glad: a(
          "“Thank God for that,” you say",
          { cheer: 7, deed: "thank god", who: c.eager?.name, keen: 6 },
          `${c.eager?.name} burst into tears, and then laughed, and then you had to pull over. You’d been dreading it for years. So had they. You sat there with the engine off, being so pleased for each other.`,
        ),
        row: a(
          "Say who it was who cleared that field, and with what",
          { cheer: -9, keen: -14, folks: -2, deed: "whose field" },
          `You went back four generations. You did the one with the wooden leg. When you’d finished, ${c.eager?.name} said, “I know, I know who they were, I had to dust them.” The rest of it was eleven miles, and you both heard all of them.`,
        ),
        plant: a(
          "Give them a cutting, for the plant",
          {
            cheer: 5,
            soil: 1,
            keen: 10,
            deed: "cutting",
            who: c.eager?.name,
            due: ["after-cutting", 13],
          },
          "It’s from by the back door. It’s been there longer than the door. They held it on their knee all the way to the station, in a jam jar, as if it might go off.",
        ),
      },
    }),
  },
  town: {
    odds: 0.8,
    when: (c) => !!c.partner,
    scene: (c) => ({
      title: `${c.partner} has counted`,
      text: `It’s been two hundred and six days since ${c.partner} spoke to anybody who wasn’t you or ${landless(c.o!) ? "asleep when you got in" : c.beast}. ${c.partner} isn’t cross. ${c.partner} has only written it on the calendar, small, in pencil, and left the calendar where you’d see it.`,
      answers: {
        week: a(
          "Go to the city for a week, the two of you, and don’t ring home",
          { cost: 1800, peer: 14, cheer: 8, soil: -3 },
          `You slept until nine. You went to a play. ${c.partner} saw you, in the interval, looking at the ceiling and wondering what the rain was doing, and put a hand over your eyes.`,
        ),
        promise: a(
          "Say that it’ll be easier after the harvest",
          { peer: -10, cheer: -2, crop: 600 },
          `“Which one?” said ${c.partner}.`,
        ),
        dance: a(
          "Clear the big shed, put on a record, and ask everybody",
          {
            cost: 500,
            peer: 9,
            cheer: 11,
            feud: -6,
            tire: 5,
            deed: "shed dance",
          },
          `There were eighty of them, in socks. ${c.partner} danced with all of them, and then with you. ${c.near ? `${c.foe} stood outside in the dark with a glass, and said that it was too loud, until four.` : "It got light, and nobody would admit it."}`,
        ),
      },
    }),
  },
  friendstays: {
    odds: 0.6,
    when: (c) => c.held >= 1,
    scene: (c) => ({
      title: `${c.friend} has come for a week`,
      text: `${c.friend} brought white trousers. ${c.friend} has taken four hundred photographs, and been chased, and has asked you twice where the shop is. It’s the second evening. “But what do you do?” says ${c.friend}. “At night? In your head?”`,
      answers: {
        show: a(
          "Turn off the lamp, and take them outside",
          { old: 14, cheer: 9 },
          `There were all of the stars there are. ${c.friend} didn’t say anything for so long that you put out a hand to check. “Oh,” said ${c.friend}. “It’s this.”`,
        ),
        work: a(
          "Get them up at four, and give them a shovel",
          { old: 5, craft: 1, crop: 300, cheer: 6 },
          `${c.friend} cried, was sick, swore, and wouldn’t come in for lunch. The trousers are on the scarecrow. ${c.friend} sends you a postcard every year, and it’s addressed to the shovel.`,
        ),
        truth: a(
          "Say that you’re frightened, mostly",
          { old: 10, cheer: 4 },
          c.o && c.o.debt + c.o.owed > 0
            ? `You told ${c.friend} what you owed. It’s the first time that you’d said the number out loud. ${c.friend} whistled. “I’m frightened as well,” said ${c.friend}, “and I’ve only got a flat.”`
            : `You said that it all depended on the weather, and that you’d stopped being able to sleep through rain. ${c.friend} was quiet for a bit. “I’ve got a lamp like that,” said ${c.friend}.`,
        ),
      },
    }),
  },
  bones: {
    acres: true,
    odds: 0.5,
    scene: (c) => ({
      title: "The plough’s hit something",
      text: "It was a boot first. There’s somebody down there, in what’s left of a uniform, curled up on one side with an arm under the head. He’s been there for a lifetime. He’s got a spoon, and a photograph that’s gone to nothing, and there’s only four more hours of light to get the seed in.",
      answers: {
        stop: a(
          "Stop, and send for somebody",
          { crop: -2500, cheer: 5, deed: "soldier", due: ["after-soldier", 8] },
          "They put up a tent, and you lost the field for a year. They were very careful with him. You found that you’d taken your hat off, and that you’d been standing there without it for most of the afternoon.",
        ),
        round: a(
          "Plough round him, and don’t say",
          { cheer: -3, crop: 500, deed: "ploughed round" },
          "There’s a patch in the middle of that field that you’ve never put anything on. People ask. You say that it’s wet. There are poppies on it, some years, and you didn’t plant them.",
        ),
      },
    }),
  },
  circle: {
    acres: true,
    odds: 0.45,
    step: 1,
    scene: (c) => ({
      title: "Something’s landed",
      text: `There’s a perfect circle in the top field, two hundred feet across, with smaller ones coming off it. There are ninety people round it already, holding hands. One of them says that it’s a message. ${c.near ? `${c.foe} is watching from the fence, and there’s a plank just behind ${c.f}, and some rope.` : "It’s very well done. You can see where somebody stopped for a sandwich."}`,
      answers: {
        charge: a(
          "Charge them $10 each, and put up a tea tent",
          { crop: 4200, cheer: 9, soil: -2, deed: "circle" },
          `They came until October. ${c.near ? `You sent ${c.f} a third of it, in an envelope, with a drawing for next year.` : "You had to go out and do another one, yourself, with a plank. It came out as a sort of kidney."}`,
        ),
        mow: a(
          "Cut the field",
          { crop: 1200, cheer: 1 },
          "They wept. One of them asked you what it had been like, to destroy a message. You said that it had been barley.",
        ),
        lie: a(
          "Go up at midnight, and lie down in the middle of it",
          { cheer: 8, shape: 1, deed: "lay in circle" },
          "It was very comfortable. You looked up, and something went over, quite slowly, without any noise. You’ve never told anybody about that.",
        ),
      },
    }),
  },
  census: {
    acres: true,
    odds: 0.6,
    scene: (c) => ({
      title: "Form 77(b): everything that you’ve got",
      text: `The government counts farms from space now. It’s written to say that you’ve got forty-one more animals than you’ve told it about. You’ve been out to look. They’re bushes. There’s a grant if they’re animals. There’s a fine if they’re bushes that you’d said were animals. You hadn’t said anything.`,
      answers: {
        yes: bet(
          "Tell it that they’re animals",
          62,
          {},
          [
            { crop: 6200, cheer: 6, heat: ["fraud", 5], deed: "bushes" },
            "You get $6,200, for the upkeep of forty-one bushes. You’ve had to give them names, on form 78.",
          ],
          [
            { crop: -3500, cheer: -3, heat: ["fraud", 5], deed: "bushes" },
            "An inspector came. You’d put hats on some of them. The inspector stood there for a while in the wind. “This one’s good,” said the inspector, writing.",
          ],
        ),
        no: a(
          "Write back that they’re bushes",
          { cheer: 2, tire: 5 },
          "It took six letters. The last one says that the bushes have been noted, that they’re overdue for their injections, and that you can appeal.",
        ),
      },
    }),
  },
  inlaws: {
    odds: 0.95,
    yearly: 0.6,
    when: (c) => c.o!.way === "married" && !!c.partner,
    scene: (c) => ({
      title: "That’s Father’s chair",
      text: `It’s ${c.partner}’s family’s place, and there are nine of them at the table, and there’s one empty chair. You’ve been standing up to eat since the wedding. There’s a portrait over it. He’s been dead for years. They still pass him the salt.`,
      answers: {
        sit: bet(
          "Sit in it",
          46,
          {},
          [
            { cheer: 10, peer: 6, soil: 3, deed: "the chair" },
            "Nobody breathed. Then the grandmother reached over, and passed you the salt. It was as if somebody had put your name on the letterbox.",
          ],
          [
            { cheer: -5, peer: -5, crop: 1800, deed: "the chair" },
            "It broke. It had been broken since before he died. That’s what he’d died of, more or less. They’d all known, and nobody had wanted to be the one. In the seat, there was $1,800.",
          ],
        ),
        stand: a(
          "Go on standing up",
          { cheer: -2, peer: 4, craft: 5 },
          "They like that. They’ve said that you’re no trouble. You’ve learned to carve, standing, and you’re the only one who can see the clock.",
        ),
      },
    }),
  },
  glut: {
    acres: true,
    odds: 0.6,
    when: (c) => c.o!.price <= 85,
    scene: (c) => ({
      title: "Too much of it",
      text: `It’s the best year that anybody can remember, and so nobody can sell anything. There’s so much ${c.kind === "cattle" ? "beef" : c.crop} in the valley that they’re leaving it on each other’s steps at night, and ringing the bell, and running.`,
      answers: {
        give: a(
          "Load the truck, and give it away in the city",
          { crop: -900, cheer: 11, faith: 4, deed: "gave it away" },
          "You parked under a bridge, with the back down. There was a queue in ten minutes. A man asked you what the catch was. You said that there wasn’t one, and he took some, and then stood beside you all day handing it out.",
        ),
        store: bet(
          "Hold on to it until the price comes back",
          c.know(48),
          { cost: 600 },
          [
            { crop: 6500, craft: 6, cheer: 5, price: 20 },
            "You sat on it for five months, and in the sixth they came to you with their hats in their hands. You tried hard not to look like a baron.",
          ],
          [
            { crop: -1500, cheer: -4, craft: 4 },
            "You can smell where it was. So can everybody, as far as the church.",
          ],
        ),
      },
    }),
  },
  night: {
    odds: 0.6,
    when: (c) => c.s.mood <= 45,
    scene: (c) => ({
      title: "Four in the morning",
      text: `It’s all sums. You’ve been doing them since two, at the kitchen table, on the back of a feed bill, and they come out the same. It’s very quiet up here. There’s nobody that you’d have to explain yourself to for miles, and it’s begun to feel less like freedom.`,
      answers: {
        ring: a(
          "Ring the number on the feed merchant’s calendar",
          { cheer: 16, shape: 2, deed: "rang the number" },
          "It’s for farmers. It’s got a sheep on it. The person at the other end asked how you were, and then waited. It turned out that they’d got a place of their own, two valleys over, and that they do Tuesdays. You ring on Tuesdays, now, most weeks. It’s mainly about fences.",
        ),
        friend: a(
          `Ring ${c.friend}. It’s four in the morning, and ${c.friend} will come`,
          { cheer: 14, old: 9, deed: "rang friend" },
          `${c.friend} was there by nine, with a bag of rolls. ${c.friend} did the sums again, and got a different answer. It wasn’t a better one, but there were two of you looking at it.`,
        ),
        yard: a(
          c.alive && c.kind !== "guns" && c.kind !== "poach"
            ? `Go out to ${c.beast}`
            : "Put your coat on, and walk until it gets light",
          { cheer: 8, love: 8, shape: 1 },
          "You stood out there with your forehead against something warm, or something solid, until the birds began. They always do begin. You’d forgotten that you could count on it.",
        ),
      },
    }),
  },
};
