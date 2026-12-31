import { familyParents } from "../relationships/shared";
import type { Story } from "./events";
import {
  apart,
  bond,
  coName,
  did,
  hooked,
  shift,
  sibling,
  years,
  type Ctx,
} from "./state";
import type { Life } from "../life";

// What’s actually under the mattress depends on the child you’ve raised.
function hidden(s: Life, c: Ctx) {
  const co = coName(s, c);
  const n = c.name;
  if (did(c, "covered") || did(c, "cut") || c.nature === "charmer")
    return [
      "$1,900 in an envelope marked “Not Yours”",
      `It was $1,900. ${n} has been writing other people’s essays, and has a waiting list. You recognised two of the surnames from the parents’ committee.`,
    ];
  if (apart(s, c) && years(c, "poison"))
    return [
      `eleven letters from ${co}`,
      `They were from ${co}, eleven of them, all opened, all careful about you. ${n} had been hiding them so that you wouldn’t be upset.`,
    ];
  if (c.nature === "dreamer" || c.nature === "clown")
    return [
      "a notebook",
      `It was poems. One was about you. It was better than you’d have liked, and it rhymed “home” with “alone”, and you’ve been trying to forget it.`,
    ];
  if (c.nature === "worrier" || c.kid.load > 50)
    return [
      "a list",
      `It was a list of what to do if you died. It had phone numbers on it, and what you’d want to be wearing. It was dated from when ${n} was nine.`,
    ];
  return [
    "a bus timetable",
    `It was a timetable, with the ten past five underlined, and a city circled that you’ve never heard ${n} mention.`,
  ];
}

export const teenStories: Record<string, Story> = {
  secret: {
    ages: [13, 17],
    odds: 0.8,
    yearly: 0.3,
    scene: (s, c) => {
      const { name } = c;
      const [, found] = hidden(s, c);
      return {
        title: "Under the mattress",
        text: `You were only changing the sheets. There’s something flat under ${name}’s mattress, and it’s been wrapped in a school jumper so it wouldn’t crackle. ${name} is home at four.`,
        answers: {
          read: [
            "Look",
            { trust: -13, warm: -4, load: 2, deed: "pried" },
            `${found} You put it all back exactly as it was. At dinner ${name} said, “I put a hair across it,” and passed you the salt.`,
          ],
          leave: [
            "Put the sheet back over it",
            { trust: 7, warm: 3, free: 4 },
            `You made the bed and left it. It took you the whole afternoon not to go back up. Years later ${name} asked if you’d ever known, and you said, “Known what?” and ${name} looked at you with real respect.`,
          ],
          ask: [
            "Leave the jumper on the pillow and wait",
            { trust: 4, load: -7, warm: 4 },
            `${name} came down at six holding the jumper. “OK,” said ${name}, and sat. ${found}`,
          ],
        },
      };
    },
  },
  station: {
    ages: [14, 17],
    odds: 0.65,
    yearly: 0.25,
    guests: true,
    scene: (s, c) => {
      const { name } = c;
      const crime = !!s.crime?.jobs;
      return {
        title: "Come and collect",
        text: `It’s ten past two in the morning. ${name} is at the police station. ${c.nature === "scrapper" ? "It was a fight, and it was about you." : c.nature === "clown" ? "It’s about a traffic cone and a statue of a general." : c.nature === "dreamer" ? "They were on the roof of the library. They say they were looking at it." : "It’s about a shopping trolley, a hill and a parked car."} ${crime ? "The sergeant spells your surname without asking." : "“You’ll need to bring some identification,” says the sergeant."}`,
        answers: {
          drive: [
            "Drive them home and don’t say a word",
            { warm: 7, trust: 7, deed: "silent" },
            `You didn’t say anything for nineteen kilometres. At the last lights ${name} said, “I’m sorry,” and you said, “I know,” and that’s all either of you has ever said about it.`,
          ],
          night: [
            "Say you’ll be there in the morning",
            { warm: -11, trust: -9, load: 7, free: -5, deed: "overnight" },
            `You didn’t sleep either. At eight ${name} came out holding their shoelaces. They got in the back, like it was a taxi.`,
          ],
          alibi: [
            `Tell the sergeant ${name} was with you all night`,
            { warm: 8, trust: 1, free: 10, load: 3, deed: "alibi" },
            `The sergeant pointed out that ${name} was currently in cell three. You said you’d meant earlier. It got everybody through the paperwork, and ${name} has never forgotten that you said it so fast.`,
          ],
          lawyer: [
            "Send a solicitor",
            { cash: -1500, trust: -2, warm: -2 },
            `A woman called Philippa had it down to a caution in twenty minutes. ${name} asked if you’d been busy. “You could’ve come,” ${name} said. “She was good, though.”`,
          ],
        },
      };
    },
  },
  door: {
    ages: [13, 16],
    odds: 0.6,
    yearly: 0.25,
    scene: (s, { name }) => ({
      title: "The fourth slam",
      text: `That’s the fourth time today. A picture has come off the wall. It was a picture of the two of you at the beach. Through the door ${name} says you’ve ruined ${name}’s life. You’d only asked about the bins.`,
      answers: {
        hinges: [
          "Take the door off its hinges",
          { free: -16, trust: -9, warm: -7, cheer: 5, deed: "door" },
          `It took you four minutes and one screwdriver. ${name} sat on the bed and watched. The door lived in the garage until spring. For four months ${name} did their homework in the wardrobe, with a torch.`,
        ],
        slam: [
          "Go and slam yours",
          { warm: 5, cheer: 6, trust: 2 },
          `You slammed yours harder. There was a silence. Then ${name} slammed theirs. You both got quite into it. The downstairs neighbour joined in at about ten.`,
        ],
        tray: [
          "Leave a tray outside and go away",
          { warm: 6, trust: 5 },
          `You left toast. An hour later the plate was back, and under it was a note that said “sorry” and “more”.`,
        ],
      },
    }),
  },
  sixty: {
    ages: [15, 17],
    odds: 0.55,
    yearly: 0.28,
    scene: (s, c) => {
      const { name } = c;
      return {
        title: "A quiet weekend",
        text: `You came home a day early. There are about sixty people in your house. Somebody you’ve never seen is wearing your dressing gown and asks if you’re with the band. There’s a band.`,
        answers: {
          stop: [
            "Turn off the electricity",
            { warm: -6, trust: -2, free: -9 },
            `The house went dark and sixty teenagers said “Aww”. ${name} spent the next day with a bucket. You found a sandwich in the piano. You haven’t got a piano. You’ve got one now.`,
          ],
          stay: [
            "Ask what the band knows",
            { warm: 8, free: 8, cheer: 9, cash: -700 },
            `They knew two songs, and one of them was the other one. You sang. ${name} left the country for a moment, in spirit. On Monday you were a legend at a school you’ve never set foot in.`,
          ],
          list: [
            "Stand at the door and take names",
            { trust: 3, warm: -3, free: -6 },
            `You stood at the door with a clipboard and made each of them tell you their name and thank you for having them. It was the most frightening thing that had ever happened to any of them. Eleven sent cards.`,
          ],
        },
      };
    },
  },
  wheel: {
    ages: [16, 17],
    odds: 0.65,
    yearly: 0.45,
    guests: true,
    when: (s) => !!s.vehicle || s.memories.includes("car:licence"),
    scene: (s, { name }) => ({
      title: "Mirror, signal",
      text: `${name} is driving. You’re gripping something that isn’t a handle. There’s a roundabout coming and ${name} has asked, in a high voice, whose turn it is. It’s nobody’s turn. That’s not how it works. You’ve got about four seconds.`,
      answers: {
        calm: [
          "Say “You’re doing really well”",
          { warm: 7, trust: 8, tire: 10 },
          `You said it, calmly, as you went across the middle. The middle had a flower bed on it. “You’re doing really well,” you said again, among the begonias.`,
        ],
        grab: [
          "Grab the wheel",
          { warm: -5, trust: -6, cheer: -3 },
          `You grabbed the wheel, and that’s how you hit the only sign for miles. It says “Welcome”. ${name} says you owe them an apology. You say you owe the council one.`,
        ],
        pro: [
          "Get out at the lights and pay somebody else to do this",
          { cash: -600, warm: -1 },
          `You got out and walked. ${name} passed first time, with a calm man called Neville. ${name} mentions Neville a lot.`,
        ],
      },
    }),
  },
  ink: {
    ages: [16, 18],
    odds: 0.5,
    yearly: 0.3,
    scene: (s, { name }) => ({
      title: "It’s permanent",
      text: `${name} has got a tattoo. It’s meant to be a swallow. It’s for you, ${name} says, because you once said you liked them. It looks like a trout. It’s got your name under it, spelled the way the tattooist thought it was spelled.`,
      answers: {
        love: [
          "Say it’s the best thing anyone’s ever done for you",
          { warm: 9, trust: 3 },
          `You said it, and by the end of the sentence it was true. When anybody asks, ${name} says, “It’s a swallow,” and you say, “It’s me.”`,
        ],
        trout: [
          "Say it’s a trout",
          { warm: -5, trust: 2, cheer: 5, deed: "laughed" },
          `“It’s a swallow,” ${name} said. You both looked at it. Nothing could be done about it. ${name} wore long sleeves all summer, and it was a hot one.`,
        ],
        match: [
          "Go and get the matching one",
          { warm: 11, trust: 4, cheer: 6, cash: -180 },
          `You asked for the same again. Yours came out looking like a swallow. ${name} hasn’t forgiven the man.`,
        ],
      },
    }),
  },
  lessons: {
    ages: [12, 17],
    odds: 1,
    yearly: 0.5,
    when: (_, c) => years(c, "push") + years(c, "through") >= 3,
    scene: (s, c) => {
      const { name } = c;
      const what = ["the cello", "swimming", "chess", "diving"][s.seed % 4];
      const mine = years(c, "through") > years(c, "push");
      return {
        title: "The last lesson",
        text: `${name} has stopped. In the car, outside the building, with the seat belt still on. “I don’t want to do ${what} any more,” says ${name}. “I haven’t for four years. ${mine ? "You do it. You’re the one who likes it.”" : "I kept thinking you’d notice.”"}`,
        answers: {
          stop: [
            "Drive home",
            { warm: 12, trust: 11, load: -8, cheer: -6, deed: "stopped" },
            `You turned the car round. ${name} cried, and was then extremely hungry. On Saturday morning at six you were both awake with nowhere to be. You made pancakes, like people.`,
          ],
          force: [
            "Say you’ve both put too much into this",
            { warm: -13, trust: -11, load: 9, deed: "forced" },
            `${name} got out and went in. ${name} got better, if anything. It’s just that nobody was in there any more. You could see it from the seats.`,
          ],
          self: [
            mine ? "Go in and have the lesson yourself" : null,
            { warm: 9, trust: 8, cheer: 12, load: -6, deed: "stopped" },
            `You went in and took the lesson. You were terrible. You were so happy. ${name} sat in the seats with your coat and a packet of crisps, and shouted that your posture was a disgrace.`,
          ],
        },
      };
    },
  },
  blaise: {
    ages: [14, 17],
    odds: 0.6,
    yearly: 0.25,
    scene: (s, { name }) => ({
      title: "Nineteen days",
      text: `It’s over with Blaise. They were together for nineteen days. ${name} is lying on the kitchen floor in a coat and has said that there’s no point in having a dinner.`,
      answers: {
        chips: [
          "Get in the car, get chips, ask nothing",
          { warm: 10, trust: 8, cash: -20, deed: "chips" },
          `You parked by the water and passed the chips across. After about forty minutes ${name} said, “Blaise doesn’t even like birds.” You said, “No.” It was the right answer.`,
        ],
        sea: [
          "Say there are plenty more fish in the sea",
          { warm: -4, trust: -5 },
          `${name} said that was a horrible thing to say about Blaise, and about fish. Then ${name} got up, which was something, and went to do it on a different floor.`,
        ],
        ring: [
          "Ring Blaise’s mother",
          { warm: -8, trust: -11, cheer: 4, deed: "interfered" },
          `You had a frank talk with Blaise’s mother. It turned out she’d been wanting one too. By nine it was all over the school. ${name} has asked to be homeschooled, by someone else.`,
        ],
      },
    }),
  },
  curtains: {
    ages: [14, 17],
    odds: 0.5,
    yearly: 0.2,
    guests: true,
    scene: (s, { name }) => ({
      title: "The curtains",
      text: `${name}’s curtains have been shut for three weeks. School has rung twice. ${name} says it’s a headache. When you took a plate up, yesterday’s was still there, and so was the day before’s.`,
      answers: {
        floor: [
          "Sit on the floor outside the door",
          { warm: 11, trust: 12, load: -12, tire: 20, deed: "floor" },
          `You sat there and read the paper out loud, including the tides. On the ninth night the door opened a bit. “You’re doing the voices wrong,” ${name} said. You found someone good for ${name} to talk to. By summer the window was open.`,
        ],
        doctor: [
          "Find somebody who knows what they’re doing, today",
          { trust: 6, warm: 4, load: -10, cash: -900 },
          `You rang eleven places and got the twelfth. ${name} went, in the coat, and hated it, and went again. In April ${name} came down for breakfast as if that was something people did.`,
        ],
        snap: [
          "Open the curtains and tell them to snap out of it",
          { warm: -13, trust: -15, load: 13, deed: "snapped" },
          `You opened the curtains. ${name} said sorry. ${name} got up and went to school and said they were fine, every day, in exactly the same voice, for two years. You believed it for one of them.`,
        ],
      },
    }),
  },
  paper: {
    ages: [15, 17],
    odds: 0.5,
    yearly: 0.28,
    scene: (s, { name }) => ({
      title: "Tuesday’s exam",
      text: `Somebody at school has got hold of Tuesday’s exam and wants $200 for it. Everybody’s buying it. ${name} hasn’t got $200. ${name} has told you all of this quite openly, over breakfast, and is waiting.`,
      answers: {
        pay: [
          "Get your wallet",
          { cash: -200, warm: 3, trust: -2, free: 8, deed: "cut" },
          `It was last year’s paper. ${name} knew the answers to a completely different exam, by heart. You couldn’t complain to anybody.`,
        ],
        report: [
          "Ring the school",
          { warm: -8, trust: -8, deed: "interfered" },
          `They cancelled the exam for the whole year and put it in July. Everybody knew who’d rung. ${name} had lunch with the caretaker until August.`,
        ],
        learn: [
          "Clear the table and do it the slow way",
          { warm: 5, trust: 5, tire: 20 },
          `You learnt about oxbow lakes together until midnight, three nights running. ${name} got a B. You’d have got a C. You still notice them from trains.`,
        ],
      },
    }),
  },
  gone: {
    ages: [14, 17],
    odds: 0.85,
    yearly: 0.35,
    guests: true,
    when: (s, c) => bond(s, c) < 42 || years(c, "strict") >= 4,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c);
      const where =
        co && apart(s, c)
          ? `at ${co}’s, on the sofa, with the dog`
          : s.sibling
            ? `at ${s.sibling.name}’s, doing the washing-up`
            : "in a bus shelter by the coast, reading the timetable";
      return {
        title: "The bed’s been slept in by nobody",
        text: `${name} went out on Thursday to post a letter. It’s Saturday. The rucksack’s gone, and so has the good torch. There’s a note on the fridge. It says “Fed the cat”. You haven’t got a cat.`,
        answers: {
          search: [
            "Drive around until you find them",
            { warm: 9, trust: 5, tire: 25, load: -3, deed: "searched" },
            `You drove all night with the window down, calling. You found ${name} ${where}. You’d lost your voice by then, so for once you had to listen.`,
          ],
          police: [
            "Ring the police",
            { warm: -3, trust: -5, load: 4 },
            `They found ${name} in four hours, ${where}. A constable brought ${name} home. She told you, on the step, that ${name} had asked if they had to come back.`,
          ],
          wait: [
            "Wait. They’ll come home when they’re hungry",
            { warm: -11, trust: -9, free: 13, load: 8, deed: "waited" },
            `${name} came home on Tuesday. “Did you look?” ${name} said. You said you’d known they’d be all right. ${name} nodded for quite a long time.`,
          ],
        },
      };
    },
  },
  wanted: {
    ages: [13, 17],
    odds: 0.45,
    yearly: 0.2,
    scene: (s, c) => {
      const { name } = c;
      const alone = s.memories.includes(c.id + ":alone");
      return {
        title: "At a red light",
        text: `“Did you want me?” says ${name}. ${alone ? "You’ve always known this would come, and had an answer ready. It’s gone." : "You’ve no idea where it’s come from."} The light’s red. “It’s fine if not. I’d just rather know.”`,
        answers: {
          truth: [
            "Tell the truth. You were terrified",
            { trust: 13, warm: 6, load: 3, deed: "truth" },
            `You said you’d been so frightened that you’d bought four thermometers. You said it had taken about a week, and then it was the only thing you were sure of. The light had gone green some time ago. Nobody had hooted.`,
          ],
          yes: [
            "Say yes. Straight away",
            { warm: 7, trust: 2 },
            `You said yes before the end of the question. ${name} looked at you sideways. “You’d say that,” said ${name}, and turned the radio up, and was in a very good mood all day.`,
          ],
          joke: [
            "Say you’d asked for a dishwasher",
            { warm: -7, trust: -6, load: 5, cheer: 2, deed: "unwanted" },
            `It was a joke. You’ve made it before. ${name} laughed, a second late. You’d give a great deal to have that red light back.`,
          ],
        },
      };
    },
  },
  ferry: {
    soon: true,
    ages: [9, 17],
    odds: 0.9,
    yearly: 0.45,
    when: (s) => s.dating && !!s.lovers?.affair,
    scene: (s, c) => {
      const { name } = c;
      const them = s.lovers!.affair!.name;
      const peer = s.people.peer.name;
      return {
        title: `Who’s ${them}?`,
        text: `${name} saw you. You were at the ferry with ${them}, and you were holding hands. ${name} was across the road with a bag of shopping, and has waited until ${peer} is out of the room. “Who was that?”`,
        answers: {
          secret: [
            `Ask ${name} to keep it between you`,
            { trust: -13, warm: -6, load: 16, deed: "accomplice" },
            `${name} kept it. ${name} is very good at it. ${name} sits between you and ${peer} at dinner, and has started having stomach aches.`,
          ],
          lie: [
            "Say it was somebody from work who’d had bad news",
            { trust: -11, load: 8, deed: "hidden" },
            `“That’s sad,” said ${name}. ${name} asked after them for months. How was your friend? Were they feeling better? ${name} never blinked.`,
          ],
          tell: [
            `Tell ${peer} yourself, tonight`,
            { trust: 7, load: 5, warm: -2, peer: -22, deed: "truth" },
            `You told ${peer} at eleven that night, on the back step. It was as bad as you’d expected. In the morning ${name} had made everybody’s lunch. There was one for you.`,
          ],
        },
      };
    },
  },
  pots: {
    ages: [11, 17],
    odds: 0.65,
    yearly: 0.25,
    guests: true,
    when: (s, c) => c.kid.load >= 45 || hooked(s),
    scene: (s, { name }) => ({
      title: "Head of the house",
      text: `The electricity company asked for the bill payer, and ${name} said, “Speaking.” ${name} knows the account number. You’ve just realised that ${name} has been signing things since last winter, and that the signature’s better than yours.`,
      answers: {
        back: [
          "Take it back. All of it",
          { load: -16, warm: 5, trust: 4, tire: 15 },
          `You took back the bills, the bins and the thing with the boiler. ${name} didn’t know what to do with the evenings. For a while they followed you round, checking. Then one night they just went out.`,
        ],
        thanks: [
          "Tell them you couldn’t manage without them",
          { warm: 4, load: 11, trust: -1 },
          `You said you didn’t know what you’d do without them. You meant it kindly. ${name} looked proud, and about forty.`,
        ],
        wage: [
          "Put them on a wage",
          { cash: -800, load: 4, warm: 3, trust: 2 },
          `You agreed on $800 a year and Wednesdays off. ${name} asked for it in writing, then pointed out that you’d spelled “employee” wrong, and corrected it, and signed for you both.`,
        ],
      },
    }),
  },
  twohomes: {
    ages: [12, 16],
    odds: 0.75,
    yearly: 0.3,
    when: apart,
    scene: (s, c) => {
      const { name } = c;
      const co = coName(s, c)!;
      const lost = s.memories.includes(c.id + ":maintenance");
      return {
        title: "The calendar",
        text: `${name} has drawn up a new calendar. It’s got colours. You’re orange. There’s less orange than there was. “It’s just easier for the bus,” says ${name}. ${co} is blue.`,
        answers: {
          fine: [
            "Say it’s a good calendar",
            { warm: 5, trust: 9, load: -6, cheer: -6, free: 5 },
            `You said it was a very clear calendar. You put it up. On the blue days you walked past the room. ${name} rang on a blue Wednesday to ask how to boil an egg, and stayed on until it was done.`,
          ],
          fight: [
            `Ring ${co} and say it’s a plot`,
            { warm: -6, trust: -9, load: 11, deed: "poisoned" },
            `You told ${co} what you thought, for an hour. ${co} hadn’t seen the calendar. ${name} had made it up on their own, with a ruler. When you hung up ${name} was on the stairs, tearing it into squares.`,
          ],
          bribe: [
            "Offer a bigger room and a television",
            { cash: -1100, warm: 2, trust: -4, free: 6 },
            `${name} considered it. ${lost ? "You’re up to alternate Thursdays." : "It went back to even."} The television’s enormous. You watch it together, and ${name} knows exactly what it cost.`,
          ],
        },
      };
    },
  },
  hero: {
    ages: [12, 17],
    odds: 0.4,
    yearly: 0.2,
    when: (s) => familyParents(s).length > 0,
    scene: (s, c) => {
      const { name } = c;
      const other = sibling(s, c)?.name;
      return {
        title: "The essay",
        text: `The school’s essay prize was on “My Hero”. ${name} has come second. It isn’t about you. It’s about ${other ? `${other}, and how ${other} used to come and get into ${name}’s bed when you were shouting` : "the woman who drives the number 40 bus, who always asks"}.`,
        answers: {
          frame: [
            "Frame it",
            { warm: 8, trust: 8, cheer: -4 },
            `You framed it. It’s in the hall, where people can read it, and they do, and then they look at you, and you say, “Yes.”`,
          ],
          ask: [
            "Ask why it wasn’t you",
            { warm: -7, trust: -5 },
            `“It had to be somebody who’d been there,” said ${name}. There was no edge on it. That’s how the question was worded.`,
          ],
          bus: [
            other
              ? `Read it to ${other} at dinner`
              : "Take the number 40 and thank her",
            { warm: 6, other: 6, cheer: 5 },
            other
              ? `You read it out. ${other} had to go and stand in the garden. ${name} went too. You watched them through the window, not talking, kicking a wall.`
              : `You rode to the end of the line and told her. She turned the engine off. “Oh, love,” she said, “I ask everybody.” You didn’t pass that on.`,
          ],
        },
      };
    },
  },
  boxroom: {
    soon: true,
    ages: [18, 21],
    odds: 0.85,
    yearly: 0.5,
    when: (_, c) => !c.kid.turn && c.kid.gone === undefined,
    scene: (s, c) => {
      const { name } = c;
      const near = bond(s, c) >= 50;
      return {
        title: "The car is packed",
        text: `Everything ${name} owns is in the back of a car, including, for some reason, your colander. ${near ? `${name} keeps going back in for things that aren’t there.` : `${name} has had the engine running for a while.`} You had a speech. You can’t think how it starts.`,
        answers: {
          drive: [
            "Drive them there, build the bed and go",
            { warm: 10, trust: 6, tire: 20, deed: "packed" },
            `You built the bed. There was one screw left over, and you left before ${name} had to ask. You got as far as the ring road and had to pull over. You’ve still got the screw.`,
          ],
          room: [
            "Say their room will always be here",
            { warm: 6, free: -6 },
            `You kept the room. You dust the trophies. ${name} came back in June and slept in it, with their feet hanging off the end, under a poster of a band that ${name} says they never liked.`,
          ],
          rent: [
            "Show the lodger round while they load",
            { warm: -8, trust: -4, cash: 3600, cheer: 3 },
            () => {
              shift(s, c, { free: 5 });
              return `The lodger asked if the desk was staying. ${name} said, “I’m still here, actually.” You’ve had it repainted. The lodger’s very clean.`;
            },
          ],
        },
      };
    },
  },
};
