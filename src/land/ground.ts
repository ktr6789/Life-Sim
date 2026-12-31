import { a, bet, sell, type Story } from "./events";

// What each kind of farm does to you, and only that kind.
export const groundStories: Record<string, Story> = {
  chapel: {
    kind: "cattle",
    when: (c) => c.alive,
    scene: (c) => ({
      title: "There’s a bull in the chapel",
      text: `It’s a christening. ${c.beast} went in at the side door during the second hymn, and is standing at the font, drinking it. The vicar has telephoned you from inside the organ. The baby’s delighted.`,
      answers: {
        lead: bet(
          "Walk in and lead your bull out by the nose",
          c.know(58),
          {},
          [
            { love: 12, craft: 5, cheer: 8, deed: "chapel" },
            `${c.beast} came like a lamb, up the aisle, with you, past everybody. Somebody started playing the wedding march, and you both kept in step with it.`,
          ],
          [
            { crop: -1800, cheer: -2, love: -4, deed: "chapel" },
            `You took hold of the ring. ${c.beast} took hold of the chapel. You’ve paid for nine pews and a window, and the saint in the new one looks quite like you.`,
          ],
        ),
        wait: a(
          "Let the service carry on around it",
          { love: 6, cheer: 6, deed: "chapel" },
          `They’ve put it in the register, under godparents. ${c.beast} goes by on the road some Sundays, and the bell-ringer always gives a nod.`,
        ),
      },
    }),
  },
  cull: {
    kind: "cattle",
    when: (c) => c.o!.dry >= 1,
    scene: (c) => ({
      title: "What’s left to feed them",
      text: `There’s been no rain, and there’s nine days of hay. The herd stands at the gate all day and looks at you. They’re not cross. They think that you’re about to do something. ${c.baron}’s truck is parked at the end of the lane with its ramp down.`,
      answers: {
        sell: a(
          "Sell half of them tonight, for whatever’s offered",
          { crop: 3500, cheer: -7, grip: 6, soil: 6 },
          "It was a third of what they were worth. You did the sorting yourself, so that nobody else would have to say which. The ones that are left have stopped looking at you.",
        ),
        hay: a(
          "Borrow, and buy hay from the other side of the country",
          { debt: 9000, cheer: -2, love: 6, craft: 4 },
          "It came six hundred miles on three trucks, and it smelled of somebody else’s summer. You cut the string, and stood in among them, and listened to it going down.",
        ),
        road: bet(
          "Take them out on the long road, and walk them to where the grass is",
          c.know(46),
          { tire: 25 },
          [
            { cheer: 13, craft: 12, shape: 5, deed: "long road" },
            "You were gone for five weeks. You slept on the ground, in a ring of them. It rained on the way home, all day, and none of you walked any faster.",
          ],
          [
            { crop: -5000, cheer: -8, craft: 7, deed: "long road" },
            "There were four other herds on the same road, eating the same idea. You came home with fewer than you’d set out with, and you know exactly how many, and you won’t say it.",
          ],
        ),
      },
    }),
  },
  calving: {
    kind: "cattle",
    scene: (c) => ({
      title: "The wrong way round",
      text: "It’s two in the morning and sleeting. There’s a calf coming backwards, and the vet’s forty miles away behind a fallen tree. The vet’s on the telephone. “You’ve got two arms,” the vet’s saying. “I can hear that you have.”",
      answers: {
        arms: bet(
          "Take your coat off",
          c.know(56),
          { tire: 15 },
          [
            { cheer: 14, craft: 10, deed: "backwards calf", keen: 4 },
            "It lay in the straw, steaming, like something that somebody had just invented. It sneezed. You sat down against the wall and found that you couldn’t do up your own buttons.",
          ],
          [
            { cheer: -9, craft: 9 },
            "The cow lived. You told the vet that, and the vet waited, and then said, “That’s one, then.” You put your coat over it. You walked back up to the house without a coat.",
          ],
        ),
        next: c.near
          ? a(
              `Run across the field and wake ${c.foe}`,
              { feud: -22, cheer: 6, craft: 5, deed: "woke foe", who: c.foe },
              `${c.f} came in a nightshirt and one boot, and didn’t say a word, and did it. It was only at the gate, after, that ${c.f} remembered. “This changes nothing,” said ${c.f}. The nightshirt was ruined.`,
            )
          : a(
              "Stay on the telephone, and do as you’re told",
              { cheer: 5, craft: 5, tire: 10 },
              "You did as you were told, one word at a time, for an hour. Neither of you has ever mentioned what you called each other.",
            ),
      },
    }),
  },
  rustled: {
    kind: "cattle",
    step: 2,
    scene: (c) => ({
      title: "Forty of them, and a gate",
      text: `You’ve counted three times. There are forty gone. There are tyre marks at the bottom gate, and they turn left, and there’s nothing on the left except ${c.foe}’s place and the whole of the rest of the world.`,
      answers: {
        accuse: bet(
          `Go and accuse ${c.f}, on the doorstep`,
          26,
          {},
          [
            { crop: 7000, feud: 25, craft: 3 },
            `They were in the barn, with new tags on. ${c.f} said that they’d “come over”. All forty. “In a truck?” you said. ${c.f} said that they’d been tired.`,
          ],
          [
            { feud: 30, cheer: -6, crop: -4000, deed: "wrong about cows" },
            `${c.f} had been in hospital all week. You’d accused somebody with a tube in. It’s been told at the pub so many times that there’s now a part in it for the tube.`,
          ],
        ),
        track: a(
          "Sit up with a flask, and wait for them to come back for the rest",
          { crop: -2500, tire: 15, craft: 6, cheer: 5, deed: "rustlers" },
          "They came at three, with their lights off. You put yours on. It was two brothers of about nineteen, and one of them was wearing slippers. They told you where the forty were. They’d given them names.",
        ),
        back: a(
          "Say nothing, and go and take forty of somebody else’s",
          { crop: 9000, cheer: -4, heat: ["theft", 12], deed: "rustled" },
          `You turned right at the gate. They were ${c.baron}’s. You did it quite well, which is a horrible thing to have found out.`,
        ),
      },
    }),
  },

  cashpoint: {
    kind: "bees",
    scene: (c) => ({
      title: "The bank has been robbed, in a way",
      text: `Thirty thousand of your bees have moved into the cash machine on the high street. ${c.bank} has shut the bank and is waving at you from an upstairs window. There’s a queue. There’s a man at the front of it who still wants his forty dollars.`,
      answers: {
        hat: bet(
          "Find the queen, and carry her home in your hat",
          c.know(62),
          {},
          [
            { faith: 14, craft: 7, cheer: 9, deed: "cashpoint" },
            "You walked up the middle of the road with your hat held out, and thirty thousand bees behind you, like a very small coronation. The man got his forty dollars. It was sticky.",
          ],
          [
            { faith: -6, crop: -700, craft: 4, cheer: 3, deed: "cashpoint" },
            "You had the wrong one. There turned out to be two. They’ve settled in the vault, and nobody’s asked for a loan since Tuesday.",
          ],
        ),
        rent: a(
          `Tell ${c.b} that they’re looking after it`,
          { faith: 6, cheer: 6, crop: 600, deed: "cashpoint" },
          "They stayed for a month. The bank sold the honey, in little jars, with an interest rate on the label. It’s the only year they’ve ever been thanked.",
        ),
      },
    }),
  },
  madhoney: {
    kind: "bees",
    step: 1,
    scene: (c) => ({
      title: "It’s the rhododendrons",
      text: "There’s something the matter with the dark honey. You had a spoonful on toast and spent the afternoon lying in the drive, being introduced to the gravel. You’ve got sixty jars of it. A person with bells on has offered you ten times the price.",
      answers: {
        sell: bet(
          "Sell the sixty jars",
          55,
          {},
          [
            { crop: 5200, cheer: 6, heat: ["supply", 8], deed: "mad honey" },
            "They came back for more, or some of them did. One’s walked to the coast. One’s written an opera. You’ve had a letter of thanks that’s only a drawing of an ear.",
          ],
          [
            { crop: -2600, cheer: -7, deed: "mad honey" },
            "It got into the harvest supper. The whole village lay down in the hall, holding hands, and heard the piano think. You’ve paid for the blankets. Nobody’s cross, and it’s the not being cross that worries you.",
          ],
        ),
        bury: a(
          "Bury it",
          { cheer: 2, craft: 3, soil: 4 },
          "You put it four feet down behind the shed. There’s a badger that comes and lies there on its back, looking at the stars.",
        ),
        keep: a(
          "Keep one jar, for emergencies",
          { cheer: 5, deed: "one jar", due: ["after-jar", 25] },
          "It’s at the back of the cupboard, behind the gravy. You’ve written “NOT YET” on the lid.",
        ),
      },
    }),
  },
  spray: {
    kind: "bees",
    step: 1,
    scene: (c) => ({
      title: "They’re coming down like rain",
      text: `${c.baron} sprayed the beans at noon, with the wind behind it, in full flower. You’d asked them to wait until dark. By four o’clock the ground in front of the hives was crackling. You’ve swept it. You didn’t know what to do with the broom afterwards.`,
      answers: {
        court: bet(
          `Take ${c.r} to court`,
          c.know(38),
          { cost: 3000 },
          [
            { crop: 14000, grip: -14, cheer: 10, deed: "sued baron" },
            `You put a shoebox on the table, and took the lid off, and that was your evidence. ${c.r}’s lawyer looked into it, and sat down.`,
          ],
          [
            { cheer: -8, grip: 4 },
            `The judge asked you how many bees it had been. You said forty thousand. The judge asked you to prove that they’d been yours. ${c.r} was so sorry to hear it.`,
          ],
        ),
        dark: a(
          "Go round with a cake, and explain about the dark",
          { grip: -4, craft: 4, cheer: 2 },
          `${c.r} hadn’t known that they slept. Nobody had ever said. It’s done at night now, and there’s a light that goes back and forth on the hill until two, and you find that you can sleep through it.`,
        ),
      },
    }),
  },
  stung: {
    kind: "bees",
    step: 2,
    scene: (c) => ({
      title: "Somebody who shouldn’t have been stung",
      text: "There’s a school party in the orchard. You’d told them all to stand still. A girl called Mattie has stopped answering, and she’s got very pale round the mouth, and her teacher’s going through a bag and finding only pencils. You keep a pen for this in the glovebox. It’s eighteen months out of date.",
      answers: {
        pen: bet(
          "Use it anyway",
          82,
          {},
          [
            {
              cheer: 9,
              craft: 5,
              deed: "mattie",
              who: "Mattie",
              due: ["after-mattie", 18],
            },
            "She said that she could taste pennies. Then she said that she wanted her mum, and you’ve never been so glad to be so little wanted. You’ve got nine pens now. They’re all in date.",
          ],
          [
            { cheer: -16, soil: -4, deed: "mattie lost", who: "Mattie" },
            "The ambulance was eleven minutes. They were very good. They said that nobody could have done more, and you’ve thought about the word “could” every day since. The school sent back your leaflets, in a neat pile.",
          ],
        ),
        drive: bet(
          "Put her in the truck, and drive",
          74,
          { tire: 10 },
          [
            {
              cheer: 7,
              deed: "mattie",
              who: "Mattie",
              due: ["after-mattie", 18],
            },
            "You met the ambulance half-way, on the wrong side of the road, sounding your horn. She waved at the bees out of its back window.",
          ],
          [
            { cheer: -16, deed: "mattie lost", who: "Mattie" },
            "You drove as fast as it goes. It isn’t very fast. You’ve sold that truck. You’d kept hearing yourself in it.",
          ],
        ),
      },
    }),
  },

  pigate: {
    kind: "truffle",
    step: 1,
    when: (c) => c.alive,
    scene: (c) => ({
      title: "The size of a baby’s head",
      text: `${c.beast} found it at ten past eight. It weighed over two pounds. You’d turned round to get the scales. You’ve never heard a pig chew slowly before. It’s looking at you with its eyes shut.`,
      answers: {
        shout: a(
          "Shout",
          { love: -18, cheer: -4 },
          `It went on for some time. ${c.beast} waited for you to finish, and then went and sat with its back to you under the wrong tree. It’s been finding acorns ever since, in quite a pointed way.`,
        ),
        scratch: a(
          "Scratch its ears. It’s earned one",
          { love: 20, cheer: 5, craft: 3, deed: "ate it" },
          `“Was it good?” you said. ${c.beast} leaned its whole weight on you. You went over together. You’ve told people that it was worth $4,000, and that you’ve had worse dinners for more.`,
        ),
        muzzle: a(
          "Buy a muzzle",
          { cost: 60, crop: 2500, love: -10 },
          `It works. There were four more that month, all of them whole. ${c.beast} finds them, sits down, and looks at you over the strap as if it’s memorising something.`,
        ),
      },
    }),
  },
  wrongfungus: {
    kind: "truffle",
    when: (c) => c.held >= 3,
    scene: (c) => ({
      title: "A visit from a scientist",
      text: "She’s got a hand lens and a very small spade. She’s been on her knees under your best oak for an hour, making little noises. “It’s taken beautifully,” she says. “I’ve never seen it take like this.” She holds something up. “It’s just that it isn’t truffle.”",
      answers: {
        what: a(
          "Ask what it is",
          { cheer: 3, soil: 8, craft: 6, crop: 1500, deed: "new fungus" },
          "Nobody knows. It’s new. It doesn’t do anything, and you can’t eat it, and it’s got your surname in Latin. She cried a bit. You’ve been asked to a conference.",
        ),
        rip: bet(
          "Pull up that row and start it again",
          c.know(60),
          { cost: 2500, tire: 10 },
          [
            { craft: 8, soil: 10, cheer: 4 },
            "You put in a hundred new ones. It’ll be six years. You’ve worked out how old you’ll be, and then you’ve worked it out again.",
          ],
          [
            { soil: -10, cheer: -6 },
            "It had got into everything. You can’t get rid of it. It’s doing extremely well.",
          ],
        ),
      },
    }),
  },
  planted: {
    kind: "truffle",
    step: 2,
    scene: (c) => ({
      title: "The ones from the airport",
      text: "There’s somebody in your yard with a cool box. They bring in truffles from the other side of the world, for a tenth of the price. They look the same. They taste of nothing at all. “You put them in your ground on a Monday,” he says, “and the pig finds them on a Tuesday. It isn’t even a lie. The pig really does find them.”",
      answers: {
        bury: bet(
          "Buy the box, and get a spade",
          50,
          { cost: 1500 },
          [
            {
              crop: 16000,
              cheer: -3,
              heat: ["fraud", 10],
              deed: "planted truffles",
            },
            `Three restaurants wrote to say that this was your best year. You read the letters out to ${c.beast}. The pig had found every one of them, and hadn’t eaten any.`,
          ],
          [
            {
              crop: -7000,
              price: -25,
              cheer: -9,
              heat: ["fraud", 12],
              deed: "planted truffles",
            },
            "One of them had a sticker on it. It was the smallest sticker that you’ve ever seen. The chef has had it framed, and it’s on the wall by the lavatories, with your name.",
          ],
        ),
        no: a(
          "Let the pig smell the box, and watch its face",
          { cheer: 8, love: 6 },
          "It was the look that you’d give somebody who’d tried to pay you in buttons. He took his box to the place down the valley. They had a wonderful year. It was only the one.",
        ),
      },
    }),
  },
  nightdig: {
    kind: "truffle",
    step: 3,
    scene: (c) => ({
      title: "Lights in the oaks",
      text: `There are three torches down there, moving in a row. They’ve got a dog, and rakes. It’s everything that you’ve waited nine years for, and it’s going into a sack. ${c.near ? `${c.foe} has rung you up. “Not that I care,” said ${c.f}, “but you’re being robbed.”` : "The police are fifty minutes away. They’ve said so, quite cheerfully."}`,
      answers: {
        pig: bet(
          `Open the sty, and let ${c.beast} deal with it`,
          c.o!.beast.love + 20,
          {},
          [
            {
              crop: 3000,
              love: 10,
              cheer: 13,
              feud: -8,
              deed: "pig charge",
              who: c.beast,
            },
            `You’d no idea that it could go that fast. There was a scream, and then a different scream. ${c.beast} came back at dawn with a boot, and hasn’t let anybody touch it.`,
          ],
          [
            { crop: -5000, cheer: -6 },
            `${c.beast} went down there and helped them. You could hear them saying what a good pig it was.`,
          ],
        ),
        lamp: a(
          "Walk down with a lamp, and say good evening",
          { crop: -2000, cheer: 3, craft: 4 },
          "One was a waiter at the place that pays you the most. He’d wanted to know what it was that he carried in every night under the silver lid. You showed him how to do it without hurting the roots. They still took the sack.",
        ),
      },
    }),
  },

  craze: {
    kind: "ostrich",
    when: (c) => c.o!.price >= 125,
    scene: (c) => ({
      title: "Everybody wants one",
      text: `There’s been a programme on the television. Ostrich is the new beef. There are eight cars in the lane, and a woman with a cheque-book who’s calling your birds “units”. She’d take all of them, today. ${c.baron} has bought two hundred acres to put them on.`,
      answers: {
        sell: a(
          "Sell her as many as she wants",
          { crop: 15000, price: -15, cheer: 4, step: -1, deed: "sold high" },
          "She paid $900 for an egg. You asked her what she was going to do with it. “Hold it,” she said. You stood in an empty field with more money than you’ve ever had, and it was very quiet, and you’d kept one.",
        ),
        buy: bet(
          "Buy more. It can only go up",
          30,
          { cost: 8000 },
          [
            { crop: 30000, price: 35, cheer: 9 },
            "It went up. You can’t think why it did. You’ve told everybody that you could feel it coming, and you’ve started to half believe that you’re a person who feels things coming.",
          ],
          [
            { price: -60, cheer: -9, craft: 4, deed: "bought high" },
            "By the time they’d come off the truck there was a programme about llamas.",
          ],
        ),
        steady: a(
          "Tell her that you’re only here for the company",
          { cheer: 5, love: 6 },
          "She looked at you, and she looked at the birds, who were looking at her earrings. “Suit yourself,” she said. She’d got one earring when she left.",
        ),
      },
    }),
  },
  motorway: {
    kind: "ostrich",
    scene: (c) => ({
      title: "Nine of them on the motorway",
      text: `${c.alive ? c.beast : "The big one"} is in the fast lane. They’re doing forty-three, and they’re indicating, or that’s what it looks like. A helicopter’s showing it live. They’ve overtaken a hearse.`,
      answers: {
        herd: bet(
          "Get in front of them with a bucket",
          c.know(52),
          { tire: 15 },
          [
            {
              cheer: 12,
              love: 8,
              craft: 6,
              crop: 1200,
              deed: "motorway",
            },
            "You drove down the hard shoulder with the boot open, shaking a bucket out of it, and they followed you off at junction nine, in a line. The man on the news said that it was the most beautiful thing he’d ever covered, and he’s covered two wars.",
          ],
          [
            { crop: -4200, cheer: -5, craft: 4, deed: "motorway" },
            "They got as far as the ferry. They’ve been on the ferry. You’ve paid for nine single foot passengers and a great deal of scampi.",
          ],
        ),
        deny: a(
          "Turn the television off, and say that they aren’t yours",
          { crop: -3000, cheer: 1, faith: -6 },
          "They’ve all got your telephone number on their legs.",
        ),
      },
    }),
  },
  crash: {
    kind: "ostrich",
    when: (c) => c.o!.price <= 70 && c.held >= 2,
    scene: (c) => ({
      title: "Nobody wants one",
      text: `It costs more to feed them than anybody will pay. There’s a farm down the road that’s just opened its gates and driven away. You see them sometimes, on the roundabout, waiting for somebody to tell them what it was all for. ${c.alive ? `${c.beast} has laid its neck along your arm.` : "Yours are watching you do the sums."}`,
      answers: {
        keep: a(
          "Keep every one of them, at a loss",
          {
            cost: 3500,
            cheer: 8,
            love: 14,
            deed: "kept the ostriches",
          },
          "You took in the ones from the roundabout as well. They live for seventy years. You’ve done that sum too. Somebody’s going to have to be told.",
        ),
        slaughter: a(
          "Send for the truck",
          { crop: 5000, cheer: -13, love: -30, craft: 3 },
          "You didn’t name them, you said. You’d said that all along. Then you stood at the gate and said goodbye to each of them, by name.",
        ),
        cabaret: bet(
          "Ring a cabaret, and offer them a chorus line",
          42,
          {},
          [
            { crop: 9000, cheer: 15, deed: "cabaret" },
            "They open the second half. They don’t do anything. They just come on, in a row, look at the audience with tremendous contempt, and go off again. It’s been held over until March.",
          ],
          [
            { crop: -2500, cheer: 2 },
            "They were very good at the audition. They ate the wigs.",
          ],
        ),
      },
    }),
  },
  inlove: {
    kind: "ostrich",
    when: (c) => c.alive,
    scene: (c) => ({
      title: "It’s courting the postman",
      text: `${c.beast} gets down on its knees every morning at ten past nine, spreads its wings and sways. It’s for the postman. He’s shy. He’s stopped bringing the bills to the door, and he’s started wearing a different tie.`,
      answers: {
        tell: a(
          "Tell him that he has to let it down gently",
          { cheer: 9, love: -5, deed: "postman" },
          "He did it very well. You watched from the kitchen. He took off his cap. They stood there for a bit, the two of them, and then he gave it a catalogue to be going on with.",
        ),
        post: a(
          "Stand in for him, in the hat",
          { cheer: 7, love: 15, faith: 2 },
          "You were danced at for six weeks. Nobody’s ever gone to so much trouble. You’ve found that you put your shoulders back, coming up the drive.",
        ),
      },
    }),
  },

  goose: {
    kind: "vines",
    step: 1,
    when: (c) => c.alive,
    scene: (c) => ({
      title: "The critic’s in the pond",
      text: `She came to taste the new vintage. ${c.beast} had met her at the gate. She’d been holding the glass, and she’s still holding it, up to her waist in the pond, and ${c.beast} is going round and round her like a shark. She hasn’t spilled any.`,
      answers: {
        rescue: bet(
          "Wade in and fetch her",
          c.know(48),
          {},
          [
            { price: 22, cheer: 10, crop: 3000, deed: "critic" },
            "You sat her by the stove, in your dressing gown, and gave her the bottle. She wrote it up. “A wine to be rescued with,” it said. You’ve had to put on another shift.",
          ],
          [
            { price: -14, cheer: -4, deed: "critic" },
            "You went in up to your neck. It’s deeper on that side. She was very fair about it. She gave the goose eighty-eight out of a hundred, and you sixty.",
          ],
        ),
        laugh: a(
          "Finish your sandwich first",
          { cheer: 8, love: 8, price: -10, deed: "critic" },
          `There’s a photograph. It’s on the label now. You sell less of it, to much nicer people, and ${c.beast} gets a crust on the anniversary.`,
        ),
      },
    }),
  },
  smoke: {
    kind: "vines",
    step: 2,
    scene: (c) => ({
      title: "It tastes of the fire",
      text: "The hills burned in January. It never came within ten miles of you, but the smoke lay on the vines for a week, and it’s got into the wine. You’re standing in the cellar with a glass of it. It tastes like licking an ashtray in a church. There are nine thousand bottles.",
      answers: {
        pour: a(
          "Pour the whole lot away",
          { crop: -8000, cheer: -5, price: 14, faith: -4, deed: "poured it" },
          "It took two days, and the stream ran red as far as the village. The school did a project. You’ve got a name for being somebody who’d rather have nothing, and it’s been worth more than the nine thousand bottles, but not yet.",
        ),
        sell: bet(
          "Call it Bonfire, and double the price",
          44,
          { cost: 1500 },
          [
            { crop: 21000, cheer: 9, deed: "bonfire" },
            "It’s sold to people with beards. They hold it up to the light, and then to their noses, and then they look sad and pleased, and buy a case. You’ve been asked how you did it. You said that you couldn’t promise to do it again.",
          ],
          [
            { crop: -9000, price: -20, cheer: -6 },
            "A restaurant in the city sent for the fire brigade.",
          ],
        ),
      },
    }),
  },
  bride: {
    kind: "vines",
    step: 3,
    scene: (c) => ({
      title: "The bride’s in the pressing shed",
      text: `There are two hundred people in the marquee, and an ice swan. The bride’s sitting on an upturned crate in your pressing shed, with her shoes off, up to the knees in the merlot. ${c.helped ? `${c.hand} is in there as well. ${c.hand} is just holding the towel.` : "“I only came in to look,” she says."} “How far does that track go?” she says, about the one behind the shed.`,
      answers: {
        track: a(
          "“All the way to the road”",
          { crop: -6000, cheer: 9, deed: "bride", due: ["after-bride", 14] },
          "She took the shoes. You went in and told them, with the swan dripping behind you. The bills were never paid. The wine that she’d trodden was the best thing you’ve ever made, and you’ve never known what to call it.",
        ),
        talk: a(
          "Sit down on another crate, and ask what the matter is",
          { crop: 3000, cheer: 7, tire: 5, deed: "bride wed" },
          "It was the mother. It wasn’t him at all. She cried, and had a cheese roll, and went up that aisle leaving purple footprints. They’ve kept the carpet.",
        ),
        back: a(
          "Fetch her father. You’ve not been paid",
          { crop: 9000, cheer: -8 },
          "He carried her shoes for her. He wrote you the cheque there and then, on the crate. She said “I do” like somebody reading out a number plate.",
        ),
      },
    }),
  },
  sugared: {
    kind: "vines",
    step: 2,
    when: (c) => c.o!.debt >= 20000,
    scene: (c) => ({
      title: "A tanker, without a name on it",
      text: `Somebody ${c.bank} plays golf with can let you have ten thousand litres of red. It’s from nowhere. It’s perfectly drinkable. All it needs is your bottle. There’s a silence, during which you can hear the interest going up. “Everybody does it,” he says. “I do nine of you.”`,
      answers: {
        fill: bet(
          "Fill the bottles",
          58,
          {},
          [
            {
              crop: 24000,
              cheer: -6,
              heat: ["fraud", 12],
              deed: "tanker",
              due: ["now-tanker", 3],
            },
            "It won a bronze. Yours, the year before, hadn’t won anything. You’ve put the medal in the drawer with the string.",
          ],
          [
            { cheer: -12, arrest: ["fraud", 62] },
            "There’s a test for it. They can tell what hill it’s from, by the rain. It wasn’t from a hill.",
          ],
        ),
        no: a(
          "Send him back down the lane",
          { cheer: 5, faith: -8, deed: "no tanker" },
          "He shrugged. He was at the next gate before you’d shut yours. You drank a bottle of your own that night, and it wasn’t very good, and you knew every inch of it.",
        ),
      },
    }),
  },

  goatmeeting: {
    kind: "coop",
    when: (c) => !c.did("bought coop"),
    scene: (c) => ({
      title: "Item four: the goat",
      text: `The meeting started at two. It’s now eleven at night. It’s about whether ${c.beast} is a member. ${c.beast} has been at every meeting, has never missed a shift, and has eaten the minutes. Somebody’s crying. Somebody’s asked for a show of hands, and then remembered.`,
      answers: {
        member: a(
          "Vote for the goat",
          { cheer: 9, love: 12, craft: 2, deed: "goat member" },
          `It was carried, nine to eight. ${c.beast} is on the toilet rota. It’s had more proposals passed than you have.`,
        ),
        against: a(
          "Vote against. Somebody has to milk it",
          { love: -10, cheer: -2, crop: 1200 },
          `It went eight to nine. ${c.beast} was told. It thought about it, looked round the circle, and ate the flip chart. Two people left, in solidarity, and took the kettle.`,
        ),
        sleep: a(
          "Go to bed",
          { cheer: 6, shape: 2 },
          "You were elected chair in your absence. That’s how everybody gets it.",
        ),
      },
    }),
  },
  mudwash: {
    kind: "coop",
    step: 3,
    when: (c) => !c.did("bought coop"),
    scene: (c) => ({
      title: "You’ve seen those carrots before",
      text: `You were up early. You’ve found two of the founders behind the packing shed with a stack of supermarket carrots and a bucket. They’re taking them out of the plastic, and putting the mud on. “It’s good mud,” says one of them. “It’s our mud.” They’ve been doing it since the spring.`,
      answers: {
        tell: a(
          "Stand up at the meeting, and say it",
          {
            crop: -5000,
            cheer: 4,
            price: -10,
            soil: 6,
            deed: "told about carrots",
          },
          "There was a silence that nobody chaired. A third of the customers left. The others came out, on a Saturday, in wellingtons, and asked what needed doing. It’s the first time you’d ever seen their faces.",
        ),
        bucket: a(
          "Pick up a brush",
          { crop: 6500, cheer: -9, heat: ["fraud", 6], deed: "muddy carrots" },
          "It’s quite soothing. You do it by the crate. Two hundred families have written to say that you can really taste the difference.",
        ),
        quit: a(
          "Turn round, and go back to bed, and say nothing, ever",
          { cheer: -4, deed: "saw carrots", due: ["now-carrots", 4] },
          "They know that you know. They’ve taken you off the washing-up. Nobody’s said why.",
        ),
      },
    }),
  },
  onpaper: {
    kind: "coop",
    step: 2,
    when: (c) => c.held >= 4 && !c.did("bought coop"),
    scene: (c) => ({
      title: "It’s all in one name",
      text: `There’s a man called Sky who found the land. Everybody loves Sky. He’s got a flute. The council has written about the drains, and you’ve opened it by mistake, and it turns out that the co-operative belongs to a Mr Gordon Pratt, and that Mr Gordon Pratt has the flute.`,
      answers: {
        lawyer: bet(
          "Get a lawyer",
          c.know(48),
          { cost: 2500 },
          [
            { crop: 4000, cheer: 10, soil: 5, deed: "beat sky" },
            "It’s everybody’s now, properly, with a seal. Sky wept, and said that property was a wound. He’s asked for his deposit back.",
          ],
          [
            { cheer: -8, step: -1, soil: -6 },
            "Mr Pratt had a better one. You’re all tenants. There’s a rent book. He plays the flute on the first of the month, and you’ve got a week.",
          ],
        ),
        blackmail: a(
          "Show Sky the letter, and don’t say anything",
          { crop: 3500, cheer: -2, deed: "blackmailed sky" },
          "“What do you want?” said Sky, in quite a different voice. You’ve got the good cabin now, the one with the door. People have noticed that he always votes with you.",
        ),
        song: a(
          "Read it out, at supper, in the pause after the song",
          { crop: -2000, cheer: 7, hand: 5, deed: "sky read out" },
          "Nobody hit him. They thought about it, and formed a working group. He’d gone by morning. He’d left the flute, and nobody can play it, and nobody will throw it away.",
        ),
      },
    }),
  },
  paintline: {
    kind: "coop",
    step: 1,
    when: (c) => c.held >= 6,
    scene: (c) => ({
      title: "The line down the kitchen",
      text: "It’s gone sour. It was over lentils, and whether they’d been soaked. There are two sides, and there’s a white line painted down the middle of the kitchen. It goes over the bread bin. One side has the taps, and the other has the stove. You haven’t had a hot drink since March.",
      answers: {
        trade: bet(
          "Stand on the line, and pass things across",
          c.know(50),
          { tire: 10 },
          [
            { cheer: 10, step: 1, deed: "the line" },
            "You passed a kettle one way and a match the other. It took until June. They’ve kept the line. There’s a party every year, to repaint it.",
          ],
          [
            { cheer: -7, crop: -2000 },
            "You were thrown out by both. It’s the first thing that they’ve agreed on.",
          ],
        ),
        buy: a(
          "Offer to buy them all out, taps and stove",
          { debt: 14000, soil: -4, step: 1, cheer: -3, deed: "bought coop" },
          "They signed, one after the other, not looking at you. It’s yours. It’s very organised. You cooked yourself a hot dinner and sat down at one end of a table for twenty.",
        ),
        go: a(
          "Take your spoon, and go",
          { cheer: 3, end: "walked", deed: "own spoon" },
          "You’d come with a spoon. They held a meeting about whether it was yours. You could hear it from the road.",
        ),
      },
    }),
  },

  cowtalk: {
    kind: "small",
    when: (c) => c.alive,
    scene: (c) => ({
      title: "It’s only polite to answer",
      text: `You talk to the cows. Everybody does. You tell ${c.beast} what’s in the paper, and what you think, and who’s died. This morning you said, “I don’t suppose it’ll clear up,” and somebody said, quite distinctly, “No.” There’s nobody else here. ${c.beast} is looking at the hill.`,
      answers: {
        ask: a(
          "Ask it something else",
          { cheer: 12, love: 15, deed: "cow spoke", who: c.beast },
          "You asked it whether you’d made a mistake with your life. It chewed for a good long while. It’s the most seriously that anybody’s ever taken the question. It hasn’t answered yet, and you’ve found that you don’t mind waiting.",
        ),
        doctor: a(
          "Go and see the doctor",
          { cheer: 3, shape: 3, deed: "cow doctor" },
          `The doctor shone a light in your ears, and asked if you lived alone. You said not exactly. The doctor asked what the cow had said. You told them. The doctor looked out of the window at the rain. “Well,” said the doctor.`,
        ),
        partner: c.partner
          ? a(
              `Fetch ${c.partner}, to listen`,
              { peer: 9, cheer: 9, love: 5 },
              `You stood there in the rain, the two of you, in your coats, and waited for a cow to speak. It didn’t. ${c.partner} took your hand, though, and said, “It’s being shy.”`,
            )
          : a(
              "Say nothing more, and finish the milking",
              { cheer: 1, craft: 2 },
              "You finished the milking. It was right about the rain.",
            ),
      },
    }),
  },
  eggbox: {
    kind: "small",
    scene: (c) => ({
      title: "The honesty box",
      text: "You leave the eggs at the end of the lane, with a tin. For a month there’s been exactly $11 too much in it. Today there are no eggs and no money, and the tin’s got a note. It says, “Sorry. I’ll make it up.” It’s a child’s writing, or a very frightened adult’s.",
      answers: {
        more: a(
          "Leave twice as many eggs, and some bread",
          {
            cost: 60,
            cheer: 7,
            deed: "egg tin",
            due: ["after-eggs", 17],
          },
          "It went on until the autumn. You never saw anybody. You got into the habit of knocking the top off the milk churn twice when you put it down, so that whoever it was would know that you’d gone.",
        ),
        watch: a(
          "Hide in the hedge, and see who it is",
          {
            tire: 5,
            cheer: 2,
            craft: 2,
            deed: "egg tin",
            due: ["after-eggs", 17],
          },
          "It was a boy of about nine, with a smaller one by the hand. He counted the eggs out loud, and put one back. You stayed in the hedge until they were right out of sight. You’d got cramp, and you didn’t want to have been there.",
        ),
        lock: a(
          "Put a lock on it",
          { cheer: -5, crop: 80 },
          "It’s a very good lock. Nobody’s taken anything since. Nobody’s bought anything either. The $11 has stopped.",
        ),
      },
    }),
  },
  marketday: {
    kind: "small",
    when: (c) => c.alive && c.o!.debt + c.o!.owed > 0,
    scene: (c) => ({
      title: "Going to market",
      text: `You owe money, and ${c.beast} is worth some. You walked it in, seven miles, on a rope. You’re in the ring now. Somebody’s bid $1,400. ${c.beast} has put its chin on your shoulder and is breathing down your collar.`,
      answers: {
        sell: a(
          "Let it go",
          {
            crop: 1400,
            cheer: -13,
            deed: "sold beast",
            who: c.beast,
            do: () => (c.o!.beast.gone = c.s.age),
          },
          "You handed over the rope. You were half a mile out of town before you found that you were still talking. You’d been saying that it was going to clear up.",
        ),
        bid: a(
          "Bid against them",
          { cost: 140, cheer: 12, love: 25, deed: "bought own cow" },
          "You bought your own cow. You paid the commission on it. You both walked home seven miles, in the dark, a hundred and forty dollars worse off, and you can’t remember laughing so much.",
        ),
      },
    }),
  },
  simple: {
    kind: "small",
    step: 2,
    scene: (c) => ({
      title: "The Simple Life, series two",
      text: "A production company has seen your gate. They’d like to film you for a year, being content. There’d be a small fee, and they’d want to move the pigs, because of the light, and could you wear the other hat. “And could you,” says the director, “look at the horizon as if it had said something?”",
      answers: {
        yes: bet(
          "Look at the horizon",
          50,
          {},
          [
            { crop: 9000, cheer: 3, deed: "simple life" },
            "It’s been shown in thirty countries. Twelve hundred people have written to say that they’ve given up their jobs because of you. You’ve been wondering whether to write back to them.",
          ],
          [
            { crop: 1500, cheer: -9, deed: "simple life" },
            "They cut it so that you looked mad. It didn’t take a lot of cutting. People slow down at the gate now, and you hear the window go down, and somebody says, “Do the cow.”",
          ],
        ),
        no: a(
          "Tell them that you’re busy",
          { cheer: 6 },
          "“That’s perfect,” said the director. “Could you say it again, but as if there weren’t any rush?” You turned the hose on them. There wasn’t any rush.",
        ),
      },
    }),
  },

  pram: {
    kind: "poach",
    scene: (c) => ({
      title: "What a lovely baby",
      text: `You’re wheeling thirteen pheasants down the high street, in a pram, under a blanket. ${c.baron}’s head keeper has stopped to admire them. The keeper’s got a finger out, to tickle it under the chin.`,
      answers: {
        sleep: bet(
          "“Shh. He’s only just gone off”",
          c.know(60),
          {},
          [
            { crop: 700, craft: 6, cheer: 11, deed: "pram" },
            "“He’s got your nose,” whispered the keeper. They’ve sent a rattle.",
          ],
          [
            {
              crop: -900,
              craft: 3,
              cheer: 3,
              heat: ["theft", 8],
              deed: "pram",
            },
            "One of them wasn’t quite dead. It sat up and looked out from under the bonnet. The keeper’s said since that it had been a shock, but that you did seem fond of it.",
          ],
        ),
        run: a(
          "Run, with the pram",
          { cheer: 8, shape: 3, tire: 5, heat: ["theft", 5], deed: "pram" },
          "It’s downhill all the way to the river. People held doors open. The pram’s in the river. You had two of the birds under your arms, and they’d have to do.",
        ),
      },
    }),
  },
  otherside: {
    kind: "poach",
    step: 2,
    scene: (c) => ({
      title: "The other side of the wall",
      text: `${c.baron}’s old keeper’s retiring. ${c.r} has asked you into the big house, and given you a chair. “I’ve had nine experts,” says ${c.r}. “I’d rather have the reason that I needed them.” It’s a wage, a cottage and a whistle.`,
      answers: {
        take: a(
          "Take the whistle",
          {
            cash: 12000,
            cheer: -2,
            grip: 6,
            skill: 6,
            end: "walked",
            deed: "turned keeper",
            due: ["after-keeper", 12],
          },
          `You know every way in. You’ve blocked them up, one by one, all but the first. You were paid a year in advance. ${c.beast} still comes down to the edge of the trees at dusk, and you look at each other, and it seems disappointed.`,
        ),
        no: a(
          "Ask for the whistle, and turn down the rest",
          { cheer: 9, craft: 4, deed: "whistle" },
          `${c.r} laughed, and gave it to you. You blow it now and then, from the wood, at about two in the morning. All the lights come on.`,
        ),
      },
    }),
  },
  lampers: {
    kind: "poach",
    step: 1,
    scene: (c) => ({
      title: "Somebody else’s lights",
      text: `There’s a gang up from the city, with lamps and a van. They’re not taking them to eat. They laugh while they do it. You found what they’d left by the stream, and you covered it over. They’re after ${c.beast}. There’s a prize.`,
      answers: {
        police: a(
          "Ring the police, and give your own name",
          {
            cheer: 6,
            craft: 2,
            heat: ["theft", 6],
            deed: "lampers",
            who: c.beast,
          },
          "“And what were you doing there?” they said. You told them. They sent nine cars. You were given a fine and a handshake by the same sergeant, in that order.",
        ),
        lead: bet(
          "Offer to guide them. You know a short cut",
          c.know(58),
          { tire: 10 },
          [
            {
              cheer: 14,
              love: 25,
              craft: 8,
              deed: "bog",
              who: c.beast,
              due: ["after-bog", 20],
            },
            "You walked them into the bog, one at a time, saying “Just here.” It only goes up to the chest. You took the keys of the van. By morning they were very polite.",
          ],
          [
            { cheer: -10, shape: -9, craft: 4, deed: "bog lost" },
            "One of them had been brought up on a farm. They left you by the stream. You lost two teeth, and something else, that you couldn’t have put a name to. It came back in the spring. You went on lying there for a while, listening to the water.",
          ],
        ),
        join: a(
          "Take their money, and point",
          {
            crop: 5000,
            cheer: -16,
            love: -40,
            deed: "pointed",
            who: c.beast,
            do: () => (c.o!.beast.gone = c.s.age),
          },
          `They had ${c.beast} by midnight. They gave you a drink out of the bottle. It’s been very quiet in the wood since. The others have stopped coming near you, and you hadn’t known that they used to.`,
        ),
      },
    }),
  },
  caught: {
    kind: "poach",
    when: (c) => c.held >= 2,
    scene: (c) => ({
      title: "“Nice night for it”",
      text: `You’re up to your thighs in ${c.baron}’s river, at three in the morning, with a salmon down each trouser leg. There’s a constable on the bank. You say that you’re looking for your watch. One of the salmon has started looking for it as well.`,
      answers: {
        dance: bet(
          "Say that you’ve got a condition, with your legs",
          c.know(48),
          {},
          [
            { cheer: 13, crop: 400, craft: 4, deed: "two salmon" },
            "The constable helped you up the bank, and drove you home, very slowly, with a hand on your knee to steady it. “My uncle had that,” said the constable.",
          ],
          [
            { cheer: -4, arrest: ["theft", 70], deed: "two salmon" },
            "It came out over the waistband. It’s down in the notebook as “a third party”.",
          ],
        ),
        share: a(
          "Offer the constable one",
          { crop: -200, cheer: 6, faith: 2, deed: "two salmon" },
          "“Which leg?” said the constable. They had to think about it. You had supper together, on the bonnet. Nobody’s mentioned it, and you both cross the road.",
        ),
      },
    }),
  },

  eyes: {
    kind: "guns",
    when: (c) => c.alive,
    scene: (c) => ({
      title: "You had a clear shot",
      text: `It’s the one that they all talk about. It’s taken ninety hens. It stopped in the gateway, side on, in the moonlight, forty feet away, and looked straight at you. You’d got it in the sights. You could see it breathing. Your finger wouldn’t go. ${c.did("hired") ? `${c.hand}’s behind you, waiting.` : "The farmer’s watching, from the bedroom window."}`,
      answers: {
        sky: a(
          "Shoot the moon",
          { love: 20, cheer: 5, deed: "missed" },
          "It went off like the end of the world, and you dropped the thing on your foot. When you opened your eyes there was nobody in the gateway. “Bad luck,” said a voice. You’d been sick in your hat.",
        ),
        try: bet(
          "Shut your eyes, and do your job",
          35,
          {},
          [
            {
              crop: 2500,
              cheer: -15,
              love: -40,
              deed: "shot it",
              who: c.beast,
              do: () => (c.o!.beast.gone = c.s.age),
            },
            "They hung it on the gate. They shook your hand, one after the other. You’d given it a name, and you hadn’t told anybody, and there was nobody to say it to.",
          ],
          [
            { crop: -800, cheer: 4, love: 10, deed: "shot trough" },
            "You’ve shot a water trough. You’ve paid for it. The fox waited until you’d put the gun down, and then went and had a drink out of the puddle.",
          ],
        ),
        say: a(
          "Put it down, and tell them that you can’t. You never could",
          { crop: -1500, cheer: 9, step: -1, deed: "never fired" },
          "It was quiet for some time. “Then how’ve we not lost a hen since August?” said the farmer. You showed them. It’s mostly to do with moving things at dusk. They’ve let you keep the hat.",
        ),
      },
    }),
  },
  shed: {
    kind: "guns",
    step: 1,
    when: (c) => c.alive,
    scene: (c) => ({
      title: "Whose shed is it?",
      text: `You’re paid by nineteen farms to get rid of ${c.beast}. ${c.beast} has had five cubs. They’re in your shed, behind the paint. You found them this morning, when you went in for your gun. They looked up at you like a row of small, disappointed solicitors.`,
      answers: {
        milk: a(
          "Shut the door quietly, and buy some mince",
          {
            cost: 200,
            cheer: 12,
            love: 25,
            deed: "cubs",
            due: ["after-fox", 16],
          },
          "They’d gone by June. You’d told people that it was rats. You’d told them that you wouldn’t hear of any help. One of them had taken a glove, and it’s the left one, and you still wear the right.",
        ),
        move: a(
          "Drive them to the other side of the county, in the dark, in a hatbox",
          {
            tire: 10,
            cheer: 6,
            love: 10,
            deed: "cubs",
            due: ["after-fox", 16],
          },
          "Sixty miles. They were sick in it. You let them out by a wood, and gave them what you hoped was directions. On the way home you had a call from a farmer, sixty miles away, who’d heard that you were very good.",
        ),
        tell: a(
          "Send for somebody who can",
          { crop: 1200, cheer: -14, love: -40, deed: "told on them" },
          "It took a man with a van four minutes. He said, “You all right?” You said that you’d got dust in your eye. It’s a very clean shed now.",
        ),
      },
    }),
  },
  dinner: {
    kind: "guns",
    step: 3,
    scene: (c) => ({
      title: "The hunt dinner",
      text: "There are three hundred of them, in red coats, and you’re the guest of honour. They’d like you to tell them how many. They’ve gone completely silent for it. You’ve got a speech in your pocket, and it’s mostly about the weather. Your hands have started to shake, because somebody’s about to open the champagne.",
      answers: {
        lie: a(
          "“Four hundred and twelve”",
          { crop: 1500, cheer: -3, deed: "four hundred" },
          "They stood on their chairs. Then the cork went, and you were under the table. “Reflexes,” somebody said, with deep respect. They’ve put it on a plaque.",
        ),
        truth: a(
          "“None. Not one. I shut my eyes”",
          { crop: -1000, cheer: 15, craft: 4, deed: "none" },
          "Nobody spoke. Then a very old man at the end table got up on his stick. “Nor me,” he said. “Not since the war.” And then somebody else did. By the pudding there were six of you.",
        ),
      },
    }),
  },
  thunderer: {
    kind: "guns",
    scene: (c) => ({
      title: "Why it is",
      text: `${c.parent ? `${c.parent} has` : `${c.friend} has`} asked you, out of nowhere, why anybody who jumps at a toaster would do this for a living. You’ve never told anyone. There was a bang once, when you were six, and a person who’d been standing beside you wasn’t. It was a tyre. It was only a tyre. But you’d both thought the same thing, and they’d run, and left you there.`,
      answers: {
        tell: a(
          "Tell them",
          { cheer: 9, folks: 8, old: 6, deed: "the tyre" },
          "It’s a very small story when it’s out in the air. “So you go and stand next to it,” they said. “Every night. To see who stays.” You’d never thought of it like that. You had to go and look at the garden.",
        ),
        joke: a(
          "Say that you like the hat",
          { cheer: -1 },
          "They laughed. They waited a bit longer than you’d wait for a joke. “It is a good hat,” they said.",
        ),
      },
    }),
  },

  // Only ever come from something you did earlier.
  "now-tanker": {
    forced: true,
    kind: "vines",
    scene: (c) => ({
      title: "He’d like you to take twenty thousand",
      text: "The man with the tanker’s back. It isn’t a question this time. He’s got a photograph of your cellar, with the first one parked outside it. “We’re in it together,” he says, and admires your view.",
      answers: {
        more: a(
          "Take it",
          {
            crop: 20000,
            cheer: -10,
            heat: ["fraud", 15],
            deed: "tanker again",
          },
          "You can’t remember what your own tastes like. Somebody asked you about the slope, and you had to go out and look which way it faced.",
        ),
        tell: a(
          "Go to the police yourself",
          { cheer: 6, arrest: ["fraud", 45], deed: "own tanker" },
          "You took them a bottle of each. “This one’s mine,” you said. The sergeant tried both. “It’s the worse one,” said the sergeant. “Yes,” you said.",
        ),
        burn: a(
          "Tell him that the critic’s coming to dinner, and he should stay and meet her",
          { crop: -3000, cheer: 9, craft: 4 },
          "He stayed for the soup. He watched you pour. He said that he’d left something on. He’s never been back, and the critic thought the whole evening was about her.",
        ),
      },
    }),
  },
  "now-carrots": {
    forced: true,
    kind: "coop",
    scene: (c) => ({
      title: "It’s in the paper about the carrots",
      text: "Somebody’s found a bar code on a beetroot. There are two reporters at the gate and a van with a dish on it. The founders have gone to a silent retreat. Everybody left is looking at you, because you’ve got the least mud on you.",
      answers: {
        own: a(
          "Say that you knew",
          { cheer: 3, crop: -4000, price: -12, deed: "told about carrots" },
          "You were on at six, and again at ten. “We’re sorry,” you said, “and the leeks are real.” It’s on a tea towel. You’re about the only one that they’ve kept.",
        ),
        blame: a(
          "Say that you’re as shocked as anybody",
          { cheer: -6, crop: 1000, deed: "muddy carrots" },
          "You did it very well. You put your hand on your heart, and it left a print. It wasn’t mud. It was beetroot.",
        ),
        sell: a(
          "Sell up while the cameras are still on it",
          { cheer: 2, do: sell(c.s, "sold", 0.8) },
          "A man in very clean boots bought it for the name. It’s a range of crisps now.",
        ),
      },
    }),
  },
};
