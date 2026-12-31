import { a, bet, say, type Context, type Story } from "./events";
import { loseJob } from "../justice";
import { vary } from "../wording";
import { first, topics, type Topic } from "./state";

// What you’ve said about yourself. You only have to say it once, and then you have to have said it.
const asks: Record<
  Topic,
  {
    title: string;
    ask: (c: Context) => string;
    say: Record<string, [label: string, after: string, late?: string]>;
    again: string;
    test: (c: Context) => string;
    right: string;
    wrong: string;
  }
> = {
  father: {
    title: "What did your father do?",
    ask: (c) =>
      `${c.mark} has asked about your father. It isn’t a trap. It’s only that nobody who was real would have to think about it, and you’ve been thinking about it since the soup.`,
    say: {
      sea: [
        "Lost at sea",
        "You drowned him off Norway, in fog. There was a hand on your arm. You’ve never been anywhere near Norway, and nor has he. He’s in front of the television.",
        "You drowned him off Norway, in fog. There was a hand on your arm. He’d been dead a good while by then, in a bed, in the usual way. You’d never drowned him before, and you didn’t enjoy it.",
      ],
      surgeon: [
        "A surgeon, and never at home",
        "You gave him cold hands and a good car. Several people at the table turned out to have had the same father.",
      ],
      prison: [
        "In prison, and you don’t talk about it",
        "It went so quiet that you could hear the cheese. Nobody will ever ask about him again. Everybody will always wonder.",
      ],
    },
    again: "About your father",
    test: (c) =>
      `It’s a year or more later, and there’s a toast to absent fathers. ${c.mark} turns to you with a glass and a kind face. “Remind us about yours,” says ${c.m}.`,
    right:
      "You said it the same way, with the same little stop in the middle. Somebody squeezed your hand. He’s getting more real all the time, and you’ve begun to miss him.",
    wrong:
      "It was out before you’d thought. “But you told me —” said somebody, and then smiled, and didn’t finish. They’ll finish it at home.",
  },
  school: {
    title: "Where were you at school?",
    ask: (c) =>
      `There’s somebody at ${c.mark}’s table who went to a good school and knows everybody who went to the others. “Now, where were you?” they say, and get their elbows comfortable.`,
    say: {
      nuns: [
        "With nuns, on an island",
        "You invented a Sister Bernadette. She’d one eye and threw chalk. You’re quite frightened of her now.",
      ],
      ship: [
        "On a ship",
        "You said that your people were always moving, and that you’d learned long division in the Red Sea. It’s the sort of thing that nobody can look up.",
      ],
      tutor: [
        "At home, with a tutor",
        "You gave him a limp and a sorrow. By pudding, two people had asked whether he was still alive.",
      ],
    },
    again: "About your school",
    test: () =>
      "There’s a man at the bar who says that he’s an old friend of an old friend, and that he’s sure you two were at school together. He’s got his head on one side. He’s waiting for you to say where.",
    right:
      "“That’s it,” he said, disappointed. “It was some other fellow.” He bought you a drink. You sent it to a table by the door, and left by the kitchen.",
    wrong:
      "“Funny,” he said. “That’s not what they told me.” He wrote it on the back of his hand. You watched him do it.",
  },
  scar: {
    title: "The mark on your hand",
    ask: (c) =>
      `You’ve got a small white scar on your left hand. It’s from a tin of peaches. ${c.mark} has just turned your hand over and said, “And what’s this?”`,
    say: {
      dog: [
        "A dog that you’d been told not to touch",
        "You called the dog Major. You said that you’d forgiven him. There was a lump in your throat, for a dog that had been a tin.",
      ],
      duel: [
        "A fencing accident, and you’d rather not say whose",
        "You looked out of the window while you said it. You’ve been invited to fence, on the fourteenth.",
      ],
      oven: [
        "You pulled your little brother away from an oven",
        "It was the best lie you’ve ever told. You haven’t got a little brother. Everybody had another look at you, and it was a better look.",
      ],
    },
    again: "About the scar",
    test: (c) =>
      `${c.partner && c.on?.kind !== "suitor" ? "There’s a new doctor at the surgery" : "A child has got hold of your hand at a garden party"}. “How did you do that?” It’s only a question. But ${c.mark} is standing right behind you, holding two plates, and has heard it before.`,
    right:
      "You told it again, a bit shorter, like people do. Behind you, somebody said, “It’s a lovely story, that,” and passed you a plate.",
    wrong:
      "There was a silence behind you, with two plates in it. “I must’ve got it muddled,” said the person holding them. They don’t muddle things.",
  },
  kin: {
    title: "Have you any family?",
    ask: (c) =>
      `“You never talk about your family,” says ${c.mark}. It’s true, and you’ve been careful about it. It turns out that being careful about it is a thing people notice.`,
    say: {
      twin: [
        "A twin, and you don’t speak",
        "It’s useful, a twin. If anybody ever sees you somewhere that you aren’t, it was the other one.",
      ],
      nobody: [
        "Nobody at all",
        "You were asked for Christmas on the spot. You had to go home and explain Christmas to your real family.",
      ],
      sisters: [
        "Six sisters",
        "You had to name them. You did it by looking slowly round the kitchen. One of them is called Colander, and you said that it was Welsh.",
      ],
    },
    again: "About your family",
    test: (c) =>
      `${c.mark} is writing invitations, with a proper pen. “Now, your side,” says ${c.m}, and the pen stops above the paper. “Remind me who there is.”`,
    right:
      "You said it without looking up from the envelopes. It’s all in the not looking up. You licked forty stamps.",
    wrong:
      "The pen went down. It was put down very gently, beside the list, and lined up with the edge. You’ve been thinking about that pen.",
  },
};
const tells = Object.fromEntries(
  (Object.keys(asks) as Topic[]).map((topic): [string, Story] => [
    "tell-" + topic,
    {
      again: true,
      yearly: 0.3,
      odds: 0.85,
      when: (c) =>
        !c.told(topic) &&
        // One question a year is plenty.
        c.on!.told.every((t) => t.age < c.s.age),
      scene: (c) => ({
        title: asks[topic].title,
        text:
          asks[topic].ask(c) +
          " Whatever you say, you’ll be asked again one day.",
        answers: Object.fromEntries(
          topics[topic].map((said) => {
            const [label, said1, late] = asks[topic].say[said];
            const after = late && !c.dad ? late : said1;
            return [
              said,
              a(
                label,
                { gift: 3, love: 4, fray: 1, do: say(c, topic, said) },
                after,
              ),
            ];
          }),
        ),
      }),
    },
  ]),
);
const tests = Object.fromEntries(
  (Object.keys(asks) as Topic[]).map((topic): [string, Story] => [
    "test-" + topic,
    {
      again: true,
      yearly: 0.55,
      odds: 1,
      when: (c) => {
        const t = c.told(topic);
        return !!t && !t.asked && t.age < c.s.age;
      },
      scene: (c) => {
        const t = c.told(topic);
        const q = asks[topic];
        const asked = () => {
          if (t) t.asked = true;
        };
        return {
          title: q.again,
          text:
            q.test(c) +
            (c.on?.book
              ? " It’s in the notebook. The notebook’s in your other coat."
              : ""),
          answers: {
            ...Object.fromEntries(
              topics[topic].map((said) => [
                said,
                said === t?.said
                  ? a(
                      q.say[said][0],
                      { fray: -12, gift: 4, love: 5, cheer: 3, do: asked },
                      q.right,
                    )
                  : a(
                      q.say[said][0],
                      { fray: 16, close: 5, love: -8, cheer: -4, do: asked },
                      q.wrong,
                    ),
              ]),
            ),
            faint: a(
              "Knock something over",
              { fray: 5, do: asked },
              vary(
                c.s,
                [
                  "It was a whole trifle. Everybody was very busy for ten minutes, and nobody asked again. There’s only so much trifle in the world.",
                  "It was the gravy. It went a long way. Nobody asked again, and somebody lent you a pair of trousers with a crest on.",
                  "It was a harp. You hadn’t known that they had a harp. It went on making a noise for some time after everybody had stopped.",
                ],
                0,
              ),
            ),
          },
        };
      },
    },
  ]),
);

const comes: Record<string, (c: Context) => string> = {
  grift: (c) =>
    `${c.mark} has been to see the mine. It’s a car park. ${c.m} rang you from it. You could hear the ticket machine.`,
  doctor: () =>
    "The clinic has bought a computer. It’s been matching names to numbers since Monday, and yours came back with a dotted line round it. They’d like you to pop in. They’ve said it twice, both times very nicely.",
  pilot: () =>
    "A real captain was taken ill over the sea, and somebody came down the aisle and asked for you by name. It was landed by the other one. You were found in the lavatory with your hat on.",
  heir: () =>
    "They’ve found the child. It’s in the lake, where it’s been all along. There’s a shoe. The family has come down to breakfast one by one and sat down, and nobody has passed you anything.",
  forger: () =>
    "It was the white. They’ve put your painter under a lamp, and there’s a white in the clouds that wasn’t made until he’d been dead for sixty years. It’s in all the papers. They’ve printed the cloud.",
  seer: (c) =>
    `${c.mark} came to you about a dead brother called Philip, and you brought him through every Tuesday for a year. There’s no Philip. There never was. ${c.m} made him up in the taxi, and has written it all down for a newspaper.`,
  guru: () =>
    "Somebody has had the jar tested. It’s gravel, bay leaf and a little bit of the floor. There are nine hundred people outside the Institute, and they’re humming, and it isn’t the friendly hum.",
  suitor: (c) =>
    `${c.mark} is at the corner table in the hotel. There are two others there with the same ring. They’ve ordered a pot of tea, and four cups.`,
  spy: (c) =>
    `There’s a photograph on the noticeboard at the meeting. It’s you, having lunch, with the person who doesn’t give a name. ${c.mark} pinned it up, and is standing beside it with the rest of the pins.`,
  double: (c) =>
    `${c.partner || "Somebody"} opened the glove box, looking for a map. There was a child’s drawing in it. It’s of a house, and a dog, and you. You haven’t got a dog.`,
};
export const exposed: Story = {
  forced: true,
  again: true,
  when: (c) => !!c.on,
  scene: (c) => {
    const { on, mark, m, chum, k, h, hunter, kind } = c;
    const home = kind === "double";
    return {
      title: "It’s all come out",
      text:
        comes[kind ?? "grift"](c) +
        ` ${c.did("met") ? `${h} is outside, in a parked car, with the window down.` : `There’s somebody called ${hunter} outside. You’ve never met. ${h} seems to feel that you have.`}`,
      answers: {
        run: bet(
          "Go out of the back, now",
          c.lie(58),
          {},
          [
            {
              cash: -Math.max(0, Math.round(Math.min(c.s.cash, 9000) * 0.5)),
              cheer: -7,
              deed: "ran",
              end: "exposed",
            },
            `You left with a coat and one shoe tied. ${on?.name ?? "That name"} was finished by the end of the road. You left some money behind, and a good kettle, and a person who’d done nothing to deserve it.`,
          ],
          [
            { cheer: -10, arrest: true },
            `${h} was at the back. “People always go out of the back,” said ${h}, and held your coat for you.`,
          ],
        ),
        own: a(
          home ? "Sit them both down and tell the truth" : "Stop, and say it",
          {
            cheer: -4,
            deed: "owned up",
            who: mark,
            peer: 12,
            folks: 6,
            old: 6,
            warm: 12,
            cash: -Math.round(
              Math.min(Math.max(0, c.s.cash), (on?.taken ?? 0) * 0.5),
            ),
            end: "exposed",
          },
          home
            ? `You put four chairs out. You told it in order, from the train. It took two hours, and ${m} asked the only question. “Did you ever get us mixed up?” said ${m}. You said no. It was the last lie, and it was a kind one.`
            : `You said your own name out loud, and it sounded made up. You gave ${m} what you’d got left. ${m} counted it. “I liked the other one,” said ${m}. “You’ll have to tell me what happened to the other one.”`,
        ),
        brazen: bet(
          "Look hurt, and brazen it out",
          c.lie(34),
          {},
          [
            {
              fray: -30,
              gift: 8,
              cheer: 7,
              deed: "brazened",
            },
            home
              ? "You said that it belonged to a man at work, and that he was in pieces, and that you’d been covering for him. You were so cross about it that you were made a cup of tea."
              : "You were so hurt that they apologised. Then they apologised to each other. You let it go on a bit longer than you needed to.",
          ],
          [
            { cheer: -9, arrest: true },
            `“You’re very good,” said ${h}, when you’d finished. There was a silence, and in it you could hear a pencil.`,
          ],
        ),
        chum: a(
          c.crew && !home ? `Let ${k} take the blame` : null,
          {
            cheer: -9,
            deed: "sold chum",
            who: chum,
            due: ["chum-out", 7],
            end: "exposed",
            do: () => {
              c.c.chum.as = "inside";
              c.c.chum.bond = 0;
            },
          },
          `You gave them ${k}’s real name, which you’d been told once, at four in the morning, as a present. ${k} got five years, and didn’t say a word about you. That was the worst bit. They read out how little ${k} had said.`,
        ),
        wait: a(
          c.c.warm >= 65 ? `Get into ${h}’s car` : null,
          { cheer: 2, warm: 10, deed: "went quietly", end: "exposed" },
          `You got in. ${h} gave you half a sandwich and drove you about until it was dark. “I could charge you,” said ${h}. “Or you could tell me how you did the one in the spring.” You told it well. You were dropped at the end of your own road. ${h} said not to make it a habit.`,
        ),
      },
    };
  },
};

export const coverStories: Record<string, Story> = {
  exposed,
  ...tells,
  ...tests,
  notebook: {
    yearly: 0.4,
    when: (c) => !c.on!.book && c.on!.told.length > 0,
    scene: (c) => ({
      title: "The other one of you",
      text: `You woke up at four and couldn’t remember which side ${c.alias} parts their hair. There’s a blue notebook in the drawer. It would be such a help to write it all down. It would be a help to anybody.`,
      answers: {
        write: a(
          "Write it all down",
          {
            fray: -10,
            gift: 2,
            do: () => {
              c.on!.book = true;
            },
          },
          "It came to thirty pages. The one in the notebook likes marmalade, is afraid of geese and is kinder than you are. From now on you can look up what you’ve said. So can whoever finds it.",
        ),
        learn: a(
          "Learn it off by heart instead",
          { gift: 7, cheer: -2, tire: 10 },
          "You say it over in the bath, in the car and in queues. Yesterday somebody trod on your foot and you swore as the other one.",
        ),
      },
    }),
  },
  found: {
    yearly: 0.35,
    odds: 0.8,
    when: (c) => !!c.on!.book,
    scene: (c) => ({
      title: "Page nineteen",
      text: `${c.k} has got your notebook. It was on the bus. It had been on the bus for two days. ${c.k} is reading out the page about ${c.mark}, in your voice, and doing the geese as well.`,
      answers: {
        burn: a(
          "Burn it",
          {
            fray: 4,
            close: -6,
            chum: 3,
            do: () => {
              delete c.on!.book;
            },
          },
          "It took ages. Marmalade won’t burn. You’ll have to remember it all now, and you’ve noticed that you mostly do.",
        ),
        pay: a(
          `Give ${c.k} something for bringing it back`,
          { cost: 800, chum: 12 },
          `${c.k} took the money, licked a finger and turned to the page on ${c.k}. “‘Likes to be thanked,’” read ${c.k}. “Well, that’s fair.”`,
        ),
        snatch: a(
          "Snatch it, and ask who else has seen it",
          { chum: -14, fray: 2 },
          `“Everybody on the 38,” said ${c.k}. ${c.k} hasn’t made you a cup of tea since.`,
        ),
      },
    }),
  },
  classmate: {
    yearly: 0.35,
    step: 2,
    scene: (c) => ({
      title: "Is that you?",
      text: `You’re at the best table, being ${c.alias}, with ${c.mark} on your left. There’s somebody coming across the room with their arms out. They were two years below you at school. They were sick on you, once, on a coach. They’re shouting your name. It’s your real one.`,
      answers: {
        blank: bet(
          "Look at them as if they’re a waiter",
          c.lie(58),
          {},
          [
            { fray: -4, gift: 5, cheer: -6 },
            "The arms came down. “Sorry,” they said. “You’ve got one of those faces.” They looked back twice from the door. You’d known them since they were six.",
          ],
          [
            { fray: 15, close: 4, cheer: -4 },
            "They took it for a joke, and did the coach. They did all of the coach. The whole table heard the coach.",
          ],
        ),
        hug: a(
          "Get up, and get to them first",
          { tire: 10, fray: 4, cheer: 5 },
          "You got them in a hug and said in their ear that you’d explain, that you’d pay, and that it was lovely to see them. All of it was true. They called you by the wrong name all evening and enjoyed it more than you did.",
        ),
        twin: a(
          c.told("kin")?.said === "twin"
            ? "Say, “You must mean my twin”"
            : null,
          { fray: -12, gift: 6, cheer: 9 },
          `You’d been waiting years for it. ${c.mark} put a hand on your arm, because of the not speaking. Your old schoolfriend asked you to pass on their love, and you said that you doubted you’d get the chance.`,
        ),
      },
    }),
  },
  boiled: {
    step: 1,
    yearly: 0.45,
    odds: 0.9,
    when: (c) => !c.did("met"),
    scene: (c) => ({
      title: "A person in a parked car",
      text: `There’s been a grey car outside for nine days. You took it out a cup of tea in the end, because it was sleeting. The person inside is ${c.hunter}, who’s ${c.post} and ${c.ways.hunter}. “I’m looking for somebody,” says ${c.h}, and takes the tea, and has a good look at you.`,
      answers: {
        chat: a(
          "Get in, out of the sleet",
          { warm: 20, close: 6, cheer: 6, deed: "met", who: c.hunter },
          `You talked about bus stations for an hour and a half. ${c.h} knows all of the good ones. “You’d like the person I’m after,” said ${c.h}, when you got out. “I’m going to be quite sorry.”`,
        ),
        wrong: bet(
          "Describe somebody else entirely",
          c.lie(60),
          {},
          [
            { close: -14, gift: 4, deed: "met", who: c.hunter },
            `You gave them a beard, a limp and a northern accent. ${c.h} wrote it all down. Somewhere up north there’s a man having a terrible week.`,
          ],
          [
            { close: 12, warm: 6, deed: "met", who: c.hunter },
            `“That’s very detailed,” said ${c.h}. “Most people only remember the coat.”`,
          ],
        ),
        shut: a(
          "Hand over the tea and go in",
          { close: 2, warm: 4, deed: "met", who: c.hunter },
          `The cup was on the step in the morning, washed. There was an egg in it. The shell said “Tuesday, you”.`,
        ),
      },
    }),
  },
  chess: {
    step: 2,
    yearly: 0.35,
    odds: 0.75,
    when: (c) => c.did("met") && c.c.warm >= 35,
    scene: (c) => ({
      title: `${first(c.hunter)} would like a word`,
      text: `${c.hunter} is at the next table in the café, and has been, on and off, since March. The chair opposite has been pushed out with a foot. “I’m not here,” says ${c.h}. “It’s my day off. I’ve got nobody to tell about my mother.”`,
      answers: {
        listen: a(
          "Sit down and hear about their mother",
          { warm: 18, cheer: 5, tire: 10, close: 3 },
          `She’d died on the Sunday. She’d thought that ${c.h} was a dentist. “I never got round to telling her,” said ${c.h}. “You’d know about that.” You paid for both teas, with your own money, and ${c.h} looked at the note against the light, and then said sorry.`,
        ),
        use: a(
          "Sit down, and find out how much they’ve got",
          { close: -12, warm: -10, gift: 5, cheer: -4 },
          `It’s a brown folder, and it’s mostly guesses. You got all that by holding their hand. ${c.h} noticed at about the same moment that you did, and finished the scone, and went.`,
        ),
        leave: a(
          "Finish your tea and leave",
          { cheer: -3 },
          "It was a very long way to the door.",
        ),
      },
    }),
  },
  share: {
    step: 2,
    yearly: 0.35,
    odds: 0.8,
    when: (c) => c.crew,
    scene: (c) => ({
      title: "A third isn’t a half",
      text: `${c.chum} has been doing sums on a napkin. ${c.k} ${c.ways.chum}, so it’s hard to know what to believe, but the napkin seems sincere. “A third isn’t a half,” says ${c.k}. “I’ve checked.”`,
      answers: {
        half: a(
          "Pay the difference",
          { cost: 2500, chum: 22 },
          `${c.k} counted it and then gave you back a twenty. “That one was a test,” said ${c.k}. You’ve been looking at your other twenties.`,
        ),
        talk: bet(
          `Lie to ${c.k}, who does it for a living`,
          c.lie(42),
          {},
          [
            { chum: 6, gift: 6 },
            `You said that you’d been putting it by for ${c.k}’s birthday. There was a long look. “If that’s a lie,” said ${c.k}, “it’s the best one I’ve ever been told, and I’d like to keep it.”`,
          ],
          [
            { chum: -18, cheer: -3 },
            `${c.k} laughed until it was hard to watch, and then stopped, all at once, like a tap.`,
          ],
        ),
        no: a(
          "Say it was your face",
          { chum: -14 },
          `“It’s a third of your face,” said ${c.k}. The napkin’s been put away somewhere. ${c.k} doesn’t throw things out.`,
        ),
      },
    }),
  },
  wire: {
    step: 2,
    yearly: 0.6,
    odds: 0.9,
    when: (c) => c.crew && c.c.chum.bond < 32,
    scene: (c) => ({
      title: "Your friend has bought a hat",
      text: `${c.chum} has a new hat, and wants you to speak up. ${c.k} has asked you three times this evening to say what you do for a living, “in your own words”. The hat’s ticking.`,
      answers: {
        sing: bet(
          "Give the hat something beautiful",
          c.lie(55),
          {},
          [
            {
              close: -16,
              gift: 8,
              cheer: 6,
              do: () => {
                c.c.chum.as = "gone";
              },
            },
            `You told the hat that ${c.k} had been a saint to you, that you sold lampshades, and that you worried about ${c.k}’s drinking. They let ${c.k} go home at midnight, with a leaflet. You haven’t seen either of them since.`,
          ],
          [
            {
              close: 26,
              fray: 12,
              cheer: -7,
              do: () => {
                c.c.chum.as = "turned";
              },
            },
            `You overdid it. Nobody sells that many lampshades. ${c.k} walked off up the road, talking to the brim.`,
          ],
        ),
        buy: a(
          `Write “how much?” on a napkin`,
          { cost: 6000, chum: 25, close: 4 },
          `${c.k} wrote a number underneath. It was a lot, but it wasn’t rude. The hat went into the canal at eleven, and ticked for some time.`,
        ),
        go: a(
          "Say you’ve left something on the stove, and go",
          {
            close: 14,
            cheer: -6,
            do: () => {
              c.c.chum.as = "turned";
            },
          },
          `You’ve changed your locks, your phone and your walk. ${c.k} knows the walk, though. ${c.k} taught you it.`,
        ),
      },
    }),
  },
  sting: {
    step: 3,
    yearly: 0.6,
    odds: 1,
    when: (c) => c.way === "copies",
    scene: (c) => ({
      title: "Almost too good to be true",
      text: `You went to see ${c.mark} at home, and there isn’t one. There’s a door with nothing behind it, and a rented fern. ${c.m} has been doing to you what you were doing to ${c.m}. You go back over it, all of it, and it’s beautiful work. Your savings have been to lunch with ${c.m} twice.`,
      answers: {
        clap: a(
          "Send flowers",
          {
            cash: -Math.round(Math.min(30000, Math.max(0, c.s.cash) * 0.3)),
            cheer: -3,
            gift: 12,
            deed: "conned",
            who: c.mark,
            end: "conned",
          },
          `You sent lilies, to the fern. A card came back. “You blink before you lie,” it said. “Otherwise superb.” You’ve stood at the mirror a good deal since, not blinking.`,
        ),
        chase: bet(
          "Find them before they’ve unpacked",
          c.lie(36),
          { tire: 20 },
          [
            { cash: 9000, cheer: 12, gift: 10, deed: "conned back" },
            `They were on a station platform with your money in a hatbox. You sat down on either side of the hatbox. In the end you split it. It’s the most honest afternoon that you’ve had in years, and ${c.m}’s real name is Kevin, or so you were told.`,
          ],
          [
            {
              cash: -Math.round(Math.min(45000, Math.max(0, c.s.cash) * 0.45)),
              cheer: -10,
              deed: "conned",
              who: c.mark,
              end: "conned",
            },
            "You followed the hatbox for two hundred miles. It had a hat in it. It was quite a nice hat, and it was your size.",
          ],
        ),
      },
    }),
  },
  partner: {
    yearly: 0.45,
    odds: 0.85,
    when: (c) =>
      !!c.partner && !c.c.knows.includes("peer") && c.kind !== "double",
    scene: (c) => ({
      title: "Who’s that on the phone?",
      text: `The phone went at supper. ${c.partner} got to it first and said that there was nobody here called ${c.alias}. Then ${c.partner} looked at your face, and said into the phone, very slowly, that they’d just check.`,
      answers: {
        tell: bet(
          "Tell them all of it",
          25 + c.s.people.peer.trust * 0.7,
          {},
          [
            {
              peer: 10,
              fray: -8,
              cheer: 8,
              do: () => {
                c.c.knows.push("peer");
              },
            },
            `${c.partner} listened to it all, with a fork in one hand. “Can you do the voice?” said ${c.partner}. You did the voice. You’ve been asked for it since, on birthdays.`,
          ],
          [
            {
              peer: -22,
              cheer: -8,
              do: () => {
                c.c.knows.push("peer");
              },
            },
            `“So the hospital,” said ${c.partner}, “when you said that you were at the hospital.” There were a lot of those. They went through them one at a time, until it was light.`,
          ],
        ),
        lie: a(
          "Say that it’s somebody at work",
          { peer: -6, fray: 3 },
          "It was the easiest one you told all year. You did the washing-up. You did it very thoroughly.",
        ),
      },
    }),
  },
  friend: {
    yearly: 0.35,
    odds: 0.7,
    when: (c) => !c.c.knows.includes("friend"),
    scene: (c) => ({
      title: "Two coffees and a question",
      text: `${c.friend} saw you on Thursday. You were in a good coat, laughing with your head back. ${c.friend} waved. “You don’t laugh with your head back,” says ${c.friend} now. “You’ve never done that. Who was that?”`,
      answers: {
        tell: a(
          "Tell the truth, for once",
          {
            old: 10,
            cheer: 8,
            fray: 4,
            do: () => {
              c.c.knows.push("friend");
            },
          },
          `${c.friend} didn’t say anything for a bit. “Do you do it with me?” said ${c.friend}. You said no. ${c.friend} nodded, and paid, and said that you’d have said that, though.`,
        ),
        lie: a(
          "Say that it must have been somebody else",
          { old: -12, gift: 3, cheer: -3 },
          `“Must’ve been,” said ${c.friend}. You’ve known each other since you were five. You laughed at something a minute later, and kept your head very still.`,
        ),
        rope: a(
          "Ask if they’d like to earn $2,000 being your cousin",
          {
            cost: 2000,
            old: 4,
            fray: -9,
            cheer: 5,
            do: () => {
              c.c.knows.push("friend");
            },
          },
          `${c.friend} was a dreadful cousin. ${c.friend} came in a cravat. It worked like a charm, because nobody would invent it.`,
        ),
      },
    }),
  },
  kid: {
    yearly: 0.4,
    odds: 0.8,
    when: (c) => !!c.kid && c.kind !== "double",
    scene: (c) => ({
      title: "What do you do?",
      text: `${c.kid} has got to stand up in front of the class and say what you do. ${c.kid} has drawn you. You’re in a tie, and you’re waving, and there’s a thought bubble with nothing in it. “What shall I put?”`,
      answers: {
        true: a(
          "“I pretend to be other people”",
          { cheer: 9, fray: 5, folks: 2 },
          `${c.kid} told the class that you were an actor. Then ${c.kid} told them that you weren’t any good, because nobody had ever seen you in anything. You got a gold star between you.`,
        ),
        lie: a(
          "Tell them something dull",
          { cheer: -4, fray: -3 },
          `You said lampshades. ${c.kid} wrote it down with a sigh. There’s a picture of you on the classroom wall, next to a lampshade, still waving.`,
        ),
      },
    }),
  },
  funeral: {
    step: 2,
    yearly: 0.3,
    odds: 0.55,
    scene: (c) => ({
      title: "They’ve asked you to say a few words",
      text: `An aunt of ${c.mark}’s has died. You met her twice. She held on to your sleeve, both times, and said, “I know what you are,” and then winked. The family thinks that you were close. They’ve asked ${c.alias} to do the eulogy.`,
      answers: {
        speak: a(
          "Do it properly",
          { love: 14, cheer: 6, gift: 4, tire: 10 },
          "You said that she’d been the only person in the room who was never fooled. There was a laugh, and then there was a proper cry. It was the truest thing that anybody said all day.",
        ),
        ring: a(
          "Do it, and see about the ring she’d promised you",
          { take: 4000, love: -4, cheer: -8, fray: 6 },
          "You said that she’d wanted you to have it. They took it off her for you. It’s in a drawer. You’ve turned the drawer to face the wall.",
        ),
        ill: a(
          "Have a cold",
          { love: -8, fray: 3 },
          "You sent flowers. They sent some of them back. There’d been too many, and none of them had come from anybody who’d known her.",
        ),
      },
    }),
  },
  asleep: {
    step: 3,
    yearly: 0.35,
    odds: 0.6,
    scene: (c) => ({
      title: "Whose dream was that?",
      text: `You dreamed last night, and you were ${c.alias} in it. It wasn’t a dream about pretending. You’d got a childhood. There was a gate, and a wet dog, and somebody calling you in. You woke up missing it.`,
      answers: {
        stay: a(
          "Lie there and try to get back",
          { fray: -10, gift: 6, cheer: -5 },
          "You got as far as the gate. It’s been easier since. You answer to the other name before you answer to yours.",
        ),
        up: a(
          "Get up and ring somebody who knows your real one",
          { cheer: 6, old: 5, folks: 4, fray: 3 },
          `You rang ${c.parent ?? c.friend}. It was five in the morning. You said that it was nothing, and that you’d only wanted to be shouted at by name.`,
        ),
      },
    }),
  },
  rival: {
    step: 2,
    yearly: 0.3,
    odds: 0.6,
    scene: (c) => ({
      title: "There are two of you",
      text: `You’ve been introduced to somebody at a party. They’re charming. They’ve a nice watch. They’re also, it turns out as they go on, ${c.kind === "double" ? "married to three people in this room" : "in exactly your line of work, and working the same room from the other end"}. You both see it at once. They raise a glass about an inch.`,
      answers: {
        toss: a(
          "Toss them for the room",
          { cheer: 8, gift: 4, take: 1500 },
          "You won. They’d used their own coin, and so had you, and you never did find out whose came down. They left you $1,500 and a business card with nothing on it.",
        ),
        shop: a(
          "Have a quiet word with the host",
          { close: 6, cheer: -3, love: 6 },
          "They were shown out by the arm. They went on smiling. As they passed you they said, quite kindly, “It’s you next, you know. It goes in order.”",
        ),
        learn: a(
          "Buy them supper and ask how they do it",
          { cost: 200, gift: 12, cheer: 5 },
          "They told you everything. It was all lies, but you could see how the lies were made. You both got up to pay, and you both patted your pockets.",
        ),
      },
    }),
  },
  toomuch: {
    step: 3,
    yearly: 0.4,
    odds: 0.7,
    when: (c) => c.on!.fray >= 45,
    scene: (c) => ({
      title: "A small thing",
      text: `${c.mark} says that it’s only a small thing. You said on Tuesday that you’d never been to Lisbon. In the summer you had a whole story about Lisbon. It had a fish in it. ${c.m} doesn’t mind. ${c.m} would only like to know about the fish.`,
      answers: {
        deeper: bet(
          "Say that you’d hoped nobody would remember Lisbon",
          c.lie(56),
          {},
          [
            { fray: -14, love: 8, gift: 5 },
            `You said that you’d lost somebody there. It wasn’t a lie about the fish any more. ${c.m} has never mentioned Portugal again, and once turned over a tin of sardines so that you wouldn’t see it.`,
          ],
          [
            { fray: 14, love: -10, close: 5 },
            "You said that you’d lost somebody there. “It was a funny story,” said the other person, after a while. “It was a very funny story about a fish.”",
          ],
        ),
        cry: a(
          "Say that you make things up when you’re nervous",
          { love: 6, fray: 4, cheer: 3 },
          "It was the truth, so it didn’t come out very well. You were patted. You’ve been patted ever since, whenever you say anything.",
        ),
      },
    }),
  },
  kind: {
    step: 2,
    yearly: 0.35,
    odds: 0.65,
    when: (c) => c.way === "alone" || c.way === "loves",
    scene: (c) => ({
      title: "Soup",
      text: `You’ve had flu for a week. ${c.mark} has been round every day with soup. ${c.m} did your washing, and didn’t look in the drawer, and said so. “I noticed that you’d got a drawer,” said ${c.m}. “I just want you to know I didn’t look.”`,
      answers: {
        eat: a(
          "Eat the soup",
          { love: 14, cheer: 2, shape: 3 },
          "It was very good soup. You’ve been trying to decide who it was that ate it.",
        ),
        drawer: a(
          "Open the drawer yourself",
          { love: 4, fray: 14, cheer: 10, deed: "drawer", who: c.mark },
          `You got the drawer out and put it on the bed. ${c.m} went through it slowly: the cards, the names, the four pairs of glasses. “Which ones do you need to see with?” said ${c.m}, and handed you those, and shut it.`,
        ),
        cold: a(
          "Ask them not to come again",
          { love: -22, fray: -4, cheer: -8 },
          "The soup stopped. The last lot had been left on the step, with a saucer on it. You brought the saucer in, and you’ve never been able to give it back.",
        ),
      },
    }),
  },
  monster: {
    step: 2,
    yearly: 0.45,
    odds: 0.9,
    when: (c) => c.way === "deserves",
    scene: (c) => ({
      title: "What they did with the bungalows",
      text: `You’ve found out how ${c.mark} got rich. It was bungalows. There were ninety old people in them, and it was winter, and ${c.m} had the boilers taken out. ${c.m} tells it as a funny story. There’s a voice that ${c.m} does, for the old people.`,
      answers: {
        more: a(
          "Laugh, and take a great deal more",
          { take: 12000, cheer: 5, fray: 9 },
          `You’ve never enjoyed an invoice so much. ${c.m} said that you were the only one who really understood business.`,
        ),
        give: a(
          "Take it, and post it to the ones who are left",
          { cheer: 14, fray: 7, old: 3, deed: "robin", who: c.mark },
          "There were thirty-one of them left. They each got an envelope with $400 in it and no name. The local paper called you an angel. It also called for you to come forward, and so did the police.",
        ),
        tape: a(
          `Get the voice on tape, for ${c.h}`,
          { warm: 20, close: -10, love: -10, cheer: 6 },
          `It’s on a cassette, in a jiffy bag, with no name on it. ${c.h} sent a message through the café. It said, “That isn’t my department. But thank you.” The next week it was somebody’s department.`,
        ),
      },
    }),
  },
  suspects: {
    step: 2,
    yearly: 0.45,
    odds: 0.85,
    when: (c) => c.way === "sharp",
    scene: (c) => ({
      title: "Things that don’t add up",
      text: `${c.mark} keeps lists. You’ve just seen one. It says: “Never eats shellfish / ate shellfish. Left-handed / not on Sundays. Says ‘lounge’.” There’s a column for dates. ${c.m} comes back in with the biscuits and sees you see it.`,
      answers: {
        ask: a(
          "Ask how many more there are",
          { love: 10, fray: 6, cheer: 5, gift: 4 },
          `There were sixty. ${c.m} read them to you. “I’m not going to tell anybody,” said ${c.m}. “I haven’t had anything this good to do since the crossword stopped.” You get a new one every week, in the post, and you’re improving.`,
        ),
        steal: a(
          "Take the list home with you",
          { fray: -8, love: -14, gift: 2 },
          `You burned it in the sink. There was a fresh one on the fridge on Friday. The first line said, “Steals lists.”`,
        ),
      },
    }),
  },
  works: {
    step: 3,
    yearly: 0.4,
    odds: 0.7,
    when: (c) => c.working,
    scene: (c) => ({
      title: "You can’t be in two places",
      text: `They want ${c.alias} there on Thursday. They want you at your real job on Thursday as well. You’ve been to four funerals this quarter, and your boss has started to send flowers.`,
      answers: {
        quit: a(
          "Give up the real job",
          {
            fray: -14,
            cheer: 4,
            do: () => {
              loseJob(c.s);
            },
          },
          "You handed in your pass. It had your real face on it and your real name, and they put it through a machine. You can look for another real one through Work.",
        ),
        both: a(
          "Do both",
          { tire: 20, fray: 7, cheer: -4 },
          "You did a morning as one of you and an afternoon as the other. You changed in a petrol station. You came out as somebody in between, and had to go back.",
        ),
        skip: a(
          "Let them down on Thursday",
          { love: -8, step: -1 },
          "You sent a telegram about a horse. It’s put you back a good year. They’ve been very nice about the horse.",
        ),
      },
    }),
  },
};
