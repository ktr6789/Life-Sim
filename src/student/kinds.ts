import { a, bet, type Story } from "./events";
import { matureAge } from "./people";

// What comes of being that sort of student. Two each.
export const kindStories: Record<string, Story> = {
  locked: {
    kind: "swot",
    scene: ({ t, g, clever }) => ({
      title: "Locked in",
      text: `They’ve locked the library with you in it. It’s eleven at night. You’re not upset. There are four miles of shelves, a vending machine and nobody breathing. In the rare books room a light’s on, and it’s not you.`,
      answers: {
        read: a(
          "Read until morning",
          { mark: 11, skill: 4, tire: 15, cheer: 6 },
          "You read for nine hours. At six the sun came in along the spines. A cleaner found you standing on a table, reading aloud to the Fs. She sat down for a bit.",
        ),
        look: bet(
          "See who it is",
          55,
          {},
          [
            { tutor: 18, mark: 5, deed: "night library", who: t },
            `It was ${t}, in pyjamas. ${t} lives there. ${t} has lived there since the divorce, between Maps and Oversize. You’ve been sworn to secrecy, on a very old Bible.`,
          ],
          [
            { trouble: 12, name: 4 },
            "It was a security guard, and you both screamed. He hit an alarm. You hit him with a thesaurus. There’s been a letter, and it uses several words for “assault”.",
          ],
        ),
        out: a(
          "Climb out of a window",
          { shape: -5, name: 6 },
          `You got your leg over the sill and hung there until ${g} came past, with a kebab. ${g} finished the kebab first.`,
        ),
      },
    }),
  },
  notes: {
    kind: "swot",
    scene: ({ r, rival, clever }) => ({
      title: "Your notes, $20",
      text: `Somebody’s selling your notes. They’re in the bar at $20 a set, with your little drawings and the coffee ring. Half the year’s bought them. The seller is ${rival}. ${r} has put a watermark on.`,
      answers: {
        cut: a(
          "Ask for your half",
          { cash: 700, rival: 8, trouble: 7 },
          `You got $700. ${r} says that you’re wasted on learning. You’ve been told what the market wants. It wants shorter sentences.`,
        ),
        wrong: bet(
          "Write a new set, with everything in it wrong",
          clever(58),
          { tire: 10 },
          [
            { mark: 6, rival: -25, name: -8, cheer: 10, deed: "wrong notes" },
            "A hundred and forty people wrote that the capital of Peru is Steve. It was a planning exam. You came top. You were the only one who came anywhere.",
          ],
          [
            { mark: -8, name: -10 },
            "You learned them by mistake. You’d written them so carefully. You came joint last with a hundred and forty others, and knew every one of your own jokes.",
          ],
        ),
        free: a(
          "Give them away outside, for nothing",
          { name: 15, rival: -12, cheer: 5, tire: 10 },
          `You stood at the door with a trolley. ${r} dropped to ten dollars, then five, and then had to go home. People you’ve never met have hugged you, near exams.`,
        ),
      },
    }),
  },
  statue: {
    kind: "party",
    scene: ({ h, g, known }) => ({
      title: "The founder’s head",
      text: `You’ve woken up with a head. It’s bronze. It’s the founder’s. It’s in the bed, on the other pillow, facing you. ${h} says that you were very persuasive. ${g} says it took six people. There’s a man with a ladder on the lawn outside, looking at a neck.`,
      answers: {
        back: bet(
          "Put it back tonight, with glue",
          known(52),
          { tire: 10 },
          [
            {
              name: 13,
              mate: 7,
              other: 7,
              cheer: 7,
              deed: "head",
            },
            "It’s back. It’s on slightly wrong. He’s looking at the bar now, and he seems happier. Nobody’s been able to say what’s changed.",
          ],
          [
            { trouble: 22, cash: -500, name: 9 },
            "You dropped it down four flights of stairs. It rang like a bell on every one of them. You were fined $500, and there’s a dent in him that looks like regret.",
          ],
        ),
        keep: a(
          "Keep it",
          { name: 7, trouble: 9, deed: "kept head" },
          "You put a hat on it. They’ve cast him a new one. It doesn’t look like him. You’d know, as you see him every morning.",
        ),
        own: a(
          "Carry it to the office and say sorry",
          { trouble: 8, tutor: 6, cash: -150 },
          "You carried it across the campus in a pillowcase. It took an hour, and people clapped. You paid for the ladder.",
        ),
      },
    }),
  },
  thursday: {
    kind: "party",
    scene: ({ s, h }) => ({
      title: "Thursday",
      text: `There isn’t a Thursday. There’s Wednesday night, there’s a corridor, and then it’s Friday and there’s a drip in your arm. ${h} is on a plastic chair in a coat over pyjamas. “You stopped,” says ${h}. “For a bit. You just stopped.”`,
      answers: {
        ease: a(
          "Go easy for a while",
          { shape: 6, name: -7, mark: 5, mate: 14, deed: "thursday", who: h },
          `You had a term of early nights and other people’s birthdays with lemonade. ${h} never brought it up. If you went quiet, ${h} would look round.`,
        ),
        joke: a(
          "Make it into a story",
          { name: 10, shape: -8, mate: -14, cheer: 3 },
          `It’s a very good story. It’s got the corridor in it, and a bit where you do the nurse. ${h} gets up and goes to the bar whenever you start.`,
        ),
        home: a(
          "Tell your family",
          {
            cheer: -2,
            shape: 4,
            mark: 2,
            do: () => {
              s.people.mum.closeness = Math.min(
                100,
                s.people.mum.closeness + 5,
              );
            },
          },
          "You rang on Sunday. You said that you’d been a bit unwell. There was a breath at the other end, and then the sound of somebody looking for car keys.",
        ),
      },
    }),
  },
  chained: {
    kind: "activist",
    scene: ({ known, r }) => ({
      title: "The wrong building",
      text: `You’ve chained yourself to the arms research centre. It’s dawn. You’ve swallowed the key, for effect. A woman has come to unlock and she’s looking at you with great sympathy. It’s the nursery. The arms centre’s next door, and has a much nicer porch.`,
      answers: {
        stay: bet(
          "Say it’s about nurseries, and mean it",
          known(56),
          {},
          [
            {
              name: 15,
              trouble: 5,
              cheer: 8,
              deed: "nursery",
            },
            "By noon you’d demands. By four you’d got them. There’s a second sandpit, and longer hours, and forty small children singing a song with your name in it. You were there until the key was.",
          ],
          [
            { name: -4, trouble: 9 },
            `You’d got as far as “tiny chairs for all” when a boy of three asked if you’d had an accident. ${r} has the photograph. ${r} has had it framed.`,
          ],
        ),
        own: a(
          "Ask if they’ve got a hacksaw",
          { trouble: 3, cheer: 3 },
          "They’d a pair of blunt scissors, with ducks on. It took until Wednesday. You’ve never been so well looked after. You had a nap at two, every day, on a mat.",
        ),
        next: a(
          "Shuffle across, with the railings",
          { name: 8, trouble: 16, shape: 3 },
          "You went forty metres with nine feet of iron fence on your back. The arms people let you in. They thought you were a delivery.",
        ),
      },
    }),
  },
  wording: {
    kind: "activist",
    scene: ({ r, known }) => ({
      title: "This house believes",
      text: `It’s the fourth hour of the meeting. You’re condemning the war. Everybody’s against the war. The question is whether to “condemn” it or to “utterly condemn” it. There are two factions. Somebody’s been called a splitter, and ${r}, in the chair, has a small bell.`,
      answers: {
        utterly: bet(
          "Speak for “utterly”",
          known(50),
          {},
          [
            { name: 11, skill: 3, rival: -6 },
            "It was carried, by one. You were lifted up. The war went on, but it must have known something had changed.",
          ],
          [
            { name: -7, cheer: -4 },
            `Lost, by one. The one was you. You’d gone to the toilet at the vote, and ${r} rang the bell.`,
          ],
        ),
        money: a(
          "Suggest sending them some blankets",
          { cash: -60, cheer: 5, name: 3, deed: "blankets" },
          "There was a pause while people looked it up. It was agreed to form a blankets subcommittee. It was you. You sent eleven blankets, and a card came back in July, in another alphabet, with a drawing of a dog.",
        ),
        home: a(
          "Go home",
          { name: -4, cheer: 4, mark: 3 },
          "You went home. They finished at a quarter to three. They’d condemned each other.",
        ),
      },
    }),
  },
  permits: {
    kind: "hustler",
    scene: ({ t, known }) => ({
      title: "Parking",
      text: `There’s a patch of gravel behind the chapel that nobody owns. You put a hat on, and stood there, and a man in a Volvo gave you five dollars. That was in October. You’ve got a hut now. You’ve got staff. This morning you waved the bursar into a space.`,
      answers: {
        run: bet(
          "Keep it going until summer",
          known(54),
          { tire: 10 },
          [
            {
              cash: 2200,
              trouble: 6,
              name: 5,
              deed: "gravel",
            },
            "You made $2,200. At the end of the year the university gave you an award for services to transport, and asked whose idea it had been.",
          ],
          [
            { cash: -700, trouble: 24 },
            "The bursar asked for a receipt. It was a small thing to ask. It all came out from there, like a jumper. You paid back $700, and they’ve kept the hut.",
          ],
        ),
        sell: a(
          `Sell it to ${t}`,
          { cash: 900, tutor: 10 },
          `${t} gave you $900 and has the hat. ${t} has never been happier. There’s a whistle.`,
        ),
        stop: a(
          "Stop while nobody’s noticed",
          { trouble: -4, mark: 4 },
          "You took down the hut at night. In the morning there was a queue, all facing where it had been. One of them had brought you a Christmas card.",
        ),
      },
    }),
  },
  midnight: {
    kind: "hustler",
    scene: ({ h, r, known }) => ({
      title: "The Midnight Ball",
      text: `You’ve sold three hundred tickets to the Midnight Ball, with oysters. There isn’t one. You’d meant there to be one. It’s tomorrow. You’ve got $6,000 in a shoe, and the oyster man’s stopped answering. ${r} has bought two tickets, and a cape.`,
      answers: {
        make: bet(
          "Make a ball, by tomorrow",
          known(48),
          { tire: 20 },
          [
            {
              cash: 1600,
              name: 16,
              cheer: 11,
              deed: "ball",
              due: ["ball", 26],
            },
            `It was in a multi-storey car park. There was one oyster. ${h} carried it about on a cushion and people were allowed to look. They still talk about it. You made $1,600, and it’s the best night that any of them ever had.`,
          ],
          [
            { cash: -900, name: -12, trouble: 18 },
            `Three hundred people in evening dress stood in a car park in the rain, and somebody’s speaker played “Agadoo”. You gave it all back, and $900 more. ${r} kept the cape on throughout, and was magnificent, and made a speech about you.`,
          ],
        ),
        back: a(
          "Give the money back",
          { name: -4, cheer: -2, trouble: 2 },
          "You stood behind a table for nine hours, saying sorry three hundred times. By the end you’d got quite good at it. A few people said that they’d rather have the ticket.",
        ),
        flee: a(
          "Announce that it’s been cancelled by the authorities",
          { cash: 1500, name: 3, trouble: 26, cheer: -4 },
          "There was nearly a riot, on your behalf. The authorities were baffled, and apologised. You kept $1,500 “for costs”. You’ve been asked for the name of the oyster man.",
        ),
      },
    }),
  },
  dead: {
    kind: "ghost",
    scene: ({ t }) => ({
      title: "With great sadness",
      text: `The university has sent your family a letter saying how sorry it is. You’re dead, it seems. You hadn’t been to anything, and a computer drew its own conclusions. There’s a tree planted. ${t} spoke at it. By all accounts it was a lovely speech, though it was about somebody taller.`,
      answers: {
        rise: a(
          "Turn up",
          { name: 16, mark: 3, tutor: 4, deed: "dead", due: ["tree", 30] },
          `You walked into ${t}’s class and sat down. Somebody screamed. ${t} looked at you, looked at the register and wrote “late”.`,
        ),
        stay: a(
          "Stay dead until after the exams",
          { mark: 2, trouble: 12, cheer: 8, deed: "dead", due: ["tree", 30] },
          "They passed you. It would have been in poor taste not to. You’ve been to see the tree. It’s doing better than you.",
        ),
        money: bet(
          "Ask about the memorial fund",
          40,
          {},
          [
            { cash: 700, trouble: 9 },
            "There was $700 in it. They gave it to you, as your next of kin. You signed for it in a sad voice.",
          ],
          [
            { trouble: 20, name: 5 },
            "They asked for your death certificate. You said that you’d look for it. They asked you to look for it now.",
          ],
        ),
      },
    }),
  },
  standin: {
    kind: "ghost",
    scene: ({ h, r, t }) => ({
      title: "You’re doing very well",
      text: `You went in, in May, to say you’d not be coming back. “But you’re doing so well,” said the woman at the desk. Somebody’s been going to your classes. They’ve answered to your name since October. They’ve got seventy-one. They’re on the hockey team.`,
      answers: {
        meet: a(
          "Go and find them",
          { name: 5, cheer: 5, mark: 9, deed: "double" },
          `They were called something else, and they’d not got in. They’d sat at the back on the first day, and when your name came up nobody said anything. “I kept waiting for you,” they said. You agreed to do alternate weeks.`,
        ),
        thank: a(
          "Say thank you, and go back to bed",
          {
            mark: 13,
            trouble: 13,
            name: 4,
            cheer: 2,
            deed: "double",
          },
          `They finished your year for you. ${h} says they’re nicer. ${t} wrote “a pleasure to teach” on your report, and you’ve been wondering ever since if you might have been.`,
        ),
        stop: a(
          "Tell the office that it isn’t you",
          { mark: -10, trouble: -10, cheer: -7 },
          `They were gone by the afternoon, with their boots in a bag. The hockey team wore black. ${r} said, “We liked the other one.” Now you’ve got to go in.`,
        ),
      },
    }),
  },
  wig: {
    kind: "cheat",
    scene: ({ g, clever }) => ({
      title: "The wig",
      text: `${g} can’t face the statistics exam and will give you $800 to sit it. You’ve got a wig, and ${g}’s glasses, and can’t see. You’ve just been shown to a desk. At the next one along there’s somebody in a wig, and it’s you. You’d paid them. You’d forgotten.`,
      answers: {
        sit: bet(
          "Sit down and do each other’s",
          clever(50),
          {},
          [
            { cash: 800, trouble: 9, other: 12, cheer: 6, deed: "wig" },
            `You passed as ${g}. You passed as you, as well, with four marks more. You’ve decided not to think about the four marks.`,
          ],
          [
            { trouble: 34, other: -14, name: 8 },
            "The invigilator had been watching the two of you for ten minutes. She walked over, lifted both wigs at the same time, like a waiter, and put them down again.",
          ],
        ),
        walk: a(
          "Turn round and walk out",
          { other: -12, trouble: -2 },
          `You walked into a door, then a wall, then the right door. ${g} got nought, and has asked for the glasses back.`,
        ),
      },
    }),
  },
  invigilator: {
    kind: "cheat",
    scene: ({ t, clever }) => ({
      title: "She’s standing behind you",
      text: `There’s a formula on your wrist, a page in your shoe and most of the nineteenth century down one leg. The invigilator’s stopped behind your chair. She’s been there for a minute. She bends down, very close, and says, “It’s the other shoe.”`,
      answers: {
        swap: a(
          "Check the other shoe",
          { mark: 8, trouble: 6, deed: "shoe" },
          "She was right. You passed. She was at the door as you went out, collecting the papers, and she didn’t look up. She’d a limp. You’ve thought about that limp.",
        ),
        eat: bet(
          "Eat the page",
          60,
          {},
          [
            { shape: -4, trouble: 3, cheer: 3 },
            "You ate the Corn Laws. You ate them without water. She watched until you’d swallowed, and gave you a small nod.",
          ],
          [
            { trouble: 28, mark: -10 },
            `You choked on the Corn Laws. She had to hit you between the shoulders until they came up, and there they were, on the desk, in your writing. ${t} was sent for.`,
          ],
        ),
        stop: a(
          "Put it all on the desk and do the exam",
          { mark: -3, skill: 5, trouble: 6, cheer: 6, deed: "went straight" },
          "You emptied both shoes. She took it all away in a carrier bag. You wrote for three hours, out of your own head, and got fifty-one. You’ve kept the fifty-one. You’ve lost all the seventies.",
        ),
      },
    }),
  },
  cheese: {
    kind: "tyrant",
    scene: ({ r, rival, known }) => ({
      title: "The cheese society",
      text: `There’s been a coup. You went to open the cheese society and there’s a new lock on it. ${rival} is inside with eleven members and all the Stilton. They’ve elected ${r}. They did it by a show of crackers. ${r} has pushed a copy of your own constitution under the door, with one line underlined.`,
      answers: {
        siege: bet(
          "Sit outside until they need the toilet",
          known(54),
          {},
          [
            { name: 9, rival: -18, cheer: 9, deed: "cheese", who: rival },
            `It took fourteen hours. They came out one at a time, not meeting your eye. ${r} was the last. ${r} had eaten the evidence and couldn’t bend.`,
          ],
          [
            { name: -10, rival: 4, cheer: -5 },
            "They’d a window. You’d been guarding an empty room since about nine. Somebody had left you a cracker.",
          ],
        ),
        rival: a(
          "Found a rival cheese society across the corridor",
          { cost: 80, name: 6, rival: -12, deed: "cheese", who: rival },
          "Yours has a gong. There are two cheese societies now, and they don’t speak. There’s been an incident with a fondue. People who’ve never liked cheese have been made to choose.",
        ),
        resign: a(
          "Resign, in a long letter",
          { mark: 7, name: -5, cheer: 4 },
          "It was nine pages, and it named names. Nobody read it. By Friday you’d done two essays and slept, and you couldn’t remember if you liked cheese.",
        ),
      },
    }),
  },
  fund: {
    kind: "tyrant",
    scene: ({ r, known }) => ({
      title: "The biscuit account",
      text: `You sign the cheques for four societies. There’s $3,100 in the account. Nobody’s ever asked what it’s for. You’ve seen a coat. It’s got a collar on it. It’s a coat for somebody who signs cheques.`,
      answers: {
        coat: bet(
          "Buy the coat",
          46,
          {},
          [
            {
              name: 12,
              trouble: 13,
              cheer: 6,
              deed: "coat",
            },
            "It’s down in the books as “biscuits, winter”. You looked extraordinary. People stood up when you came in, and then wondered why they had.",
          ],
          [
            { cash: -1100, name: -14, trouble: 26 },
            `${r} had asked for the receipts. $1,100 of biscuits, all from a tailor. You paid it back in front of a meeting. You did it in the coat, as you’d nothing else with you.`,
          ],
        ),
        party: a(
          "Spend the lot on one enormous tea",
          { name: 14, cheer: 6, trouble: 4 },
          "There was a scone the size of a car wheel. Two hundred people came, and one was the vice-chancellor. You made a speech from on top of it. For an afternoon you were very nearly loved.",
        ),
        leave: a(
          "Leave it where it is",
          { trouble: -4, tutor: 3 },
          "You left it. You went to see the coat, on Saturdays. In spring somebody bought it. You saw them, on a bus, and they didn’t have the neck.",
        ),
      },
    }),
  },
  lecturer: {
    kind: "mature",
    scene: ({ t, clever, subject }) => ({
      title: "They’ve all stood up",
      text: `You came in early, with a briefcase, and a hundred and twenty eighteen-year-olds stopped talking and got their pens out. They think you’re the lecturer. ${t} is late. Somebody’s dimmed the lights.`,
      answers: {
        teach: bet(
          "Begin",
          clever(54),
          {},
          [
            {
              name: 12,
              mark: 6,
              tutor: 5,
              cheer: 10,
              deed: "taught them",
            },
            `You did fifty minutes on what goes wrong. You did it with examples. They wrote it all down. ${t} had come in at the back after ten, and had been taking notes too.`,
          ],
          [
            { name: 6, cheer: -3 },
            `You said, “So. ${subject[0].toUpperCase() + subject.slice(1)}.” Then you said it again. You’d got as far as your first mortgage when ${t} came in and led you to a chair.`,
          ],
        ),
        sit: a(
          "Sit down, and watch them realise",
          { cheer: 3, name: 3 },
          "You sat down in the third row. There was a long silence, and then a hundred and twenty people didn’t look at you, for a term.",
        ),
      },
    }),
  },
  kitchen: {
    kind: "mature",
    ages: [matureAge, 80],
    scene: ({ s, h, partner }) => ({
      title: "The only one with a corkscrew",
      text: `They’ve asked you to a party. You took a quiche. It’s one in the morning, the music’s like being hit, and there’s a queue in the kitchen. It’s for you. They want to know about tax, and whether it gets better. A boy with glitter on his face has asked if you were ever young.`,
      answers: {
        advise: a(
          "Tell them the truth",
          { name: 11, cheer: 6, mate: 5, tire: 10 },
          `You told them. It took until four. Two of them have rung their mothers. One’s broken up with somebody. ${h} has had “IT DOESN’T, BUT YOU DO” put on the wall in marker pen.`,
        ),
        dance: a(
          "Put the quiche down and dance",
          { cheer: 10, shape: -4, name: 8, peer: partner ? -3 : 0 },
          `You danced. There was a circle. You’d a move that they hadn’t seen, because it had been dead for twenty years. ${s.age >= 40 ? "Your knee went at about three, with a crack, and people cheered." : "You couldn’t hear on the bus, or on the Sunday."}`,
        ),
        home: a(
          "Be in bed by half past one, with the quiche",
          { mark: 5, cheer: 3 },
          "You had the quiche in bed, with the radio on, and an essay. It was one of the best nights of your life. You’ve told nobody.",
        ),
      },
    }),
  },
};
