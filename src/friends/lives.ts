import type { Life } from "../life";
import { a, bet, type Story } from "./events";
import type { Secret } from "./people";
import {
  begin,
  bond,
  circle,
  dead,
  did,
  drop,
  hate,
  canHate,
  has,
  lately,
  mark,
  old,
  onTerms,
  pals,
  tie,
  type Mate,
} from "./state";

const hides =
  (secret: Secret, from = 40, years = 2) =>
  (s: Life, m: Mate) =>
    m.secret === secret &&
    !has(m, "told") &&
    bond(s, m) >= from &&
    s.age - m.met >= years;
const learn = (s: Life, m: Mate) => () => {
  if (!m.known.includes("secret")) m.known.push("secret");
  mark(s, m, "told");
};
const recent = (key: string) => (s: Life, m: Mate) => lately(s, m, key, 4);
// Whoever died since the last funeral you were asked about.
const mourned = (s: Life, m: Mate) => m.gone?.how === "died" && !has(m, "wake");
const buried = (s: Life, m: Mate) => () => mark(s, m, "wake");

export const lifeStories: Record<string, Story> = {
  "sec-degree": {
    ages: [23, 78],
    odds: 1,
    yearly: 0.3,
    who: hides("degree"),
    scene: (s, { m, n }) => ({
      title: "Is there a professional on board?",
      text: `Somebody has asked for a person who does exactly what ${n} does. ${n} has gone very still. “I didn’t finish the course,” says ${n}, hardly moving their mouth. “I didn’t start it, either. I went to the wrong building and they gave me a lanyard.” That was years ago. They’ve been promoted twice.`,
      answers: {
        cover: a(
          "Say they’re off duty",
          { bond: 14, cheer: 4, deed: "lanyard", do: learn(s, m) },
          `You said it so firmly that a man apologised. ${n} squeezed your arm until it went white. ${n} has since read all the books, at night, in a wardrobe. They’re not a bad read, apparently.`,
        ),
        study: a(
          "Offer to help them do it properly",
          {
            tire: 20,
            bond: 18,
            deed: "real degree",
            do: () => {
              learn(s, m)();
              mark(s, m, "qualified");
            },
          },
          `It took two years of your Sundays. ${n} passed, in something they’d been teaching for a decade. There’s a certificate on the wall now. There was one before. This one’s spelled right.`,
        ),
        tell: a(
          "Tell somebody. People could get hurt",
          {
            bond: -40,
            sore: 40,
            cheer: -6,
            deed: "told on",
            do: () => {
              learn(s, m)();
              m.cash = 0;
              m.job = "nothing";
            },
          },
          `They walked ${n} out with a box. There was a plant in it. You were right, and four people have told you so, and not one of them stayed to finish their drink.`,
        ),
      },
    }),
  },
  "sec-name": {
    ages: [24, 80],
    odds: 1,
    yearly: 0.25,
    who: hides("name"),
    scene: (s, { m, n }) => ({
      title: "Somebody called them Pat",
      text: `A woman at the garden centre has looked straight at ${n} and said, “Pat?” ${n} put down a fern and ran. You found ${n} behind the sheds. There’s a town, it turns out, eleven hours from here, where there was a fire, and a child called Pat who everybody was sure about.`,
      answers: {
        believe: a(
          "Ask what really happened",
          { bond: 20, cheer: 3, deed: "pat", do: learn(s, m) },
          `It was the brother. It had always been the brother. ${n} had never said so out loud, because of their mother. You went back for the fern. It’s on your windowsill. You’ve never said the other name again, even by yourself.`,
        ),
        woman: a(
          "Go back and tell the woman she’s mistaken",
          { bond: 14, cheer: 5, deed: "pat", do: learn(s, m) },
          `“That’s my cousin,” you said. “Awful with ferns.” She looked at you for a while. “Tell your cousin,” she said, “that it was the brother. We all know. We’ve known for years. Tell them they can come home.”`,
        ),
        wary: a(
          "Drive them home and don’t ask",
          { bond: -6, sore: 4, lone: 5, do: learn(s, m) },
          `“Go on,” said ${n}, at the lights. You said you hadn’t got anything to ask. You checked the smoke alarm that night, and hated yourself, and checked it again.`,
        ),
      },
    }),
  },
  "sec-rich": {
    ages: [23, 82],
    odds: 1,
    yearly: 0.25,
    who: hides("rich", 40, 3),
    scene: (s, { m, n }) => ({
      title: "The building’s named after them",
      text: `You’re sheltering from the rain in the doorway of a hospital wing, and it’s got ${n}’s surname on it, in letters a metre high. ${n} is looking at a puddle. ${n} once walked home four miles to save the bus fare. “It’s Dad’s,” says ${n}. “Well. It’s mine now. All of it is. Please don’t go funny.”`,
      answers: {
        same: a(
          "Say they still owe you for the chips",
          {
            cash: 6,
            bond: 20,
            cheer: 8,
            deed: "chips owed",
            do: () => {
              learn(s, m)();
              m.cash = 3;
            },
          },
          `${n} paid you, in the rain, in coins. It was $6. ${n} was crying a bit and said it was the wind. Nobody’d ever asked for the chip money before. People had only ever asked for the other kind.`,
        ),
        ask: a(
          "Mention that you’ve been struggling",
          {
            cash: 12000,
            bond: -14,
            sore: 16,
            deed: "asked the rich one",
            do: () => {
              learn(s, m)();
              m.cash = 3;
            },
          },
          `There was $12,000 in your account by the time you got home. ${n} had put “chips” in the box where you say what it’s for. ${n} was very nice about it. ${n} has been very nice ever since.`,
        ),
        angry: a(
          "Ask why they let you buy all those rounds",
          {
            bond: 4,
            sore: -4,
            cheer: -3,
            do: () => {
              learn(s, m)();
              m.cash = 3;
            },
          },
          `“Because you’d never have let me again,” said ${n}. You thought about it. You wouldn’t have. You’d have got a look. You were, you realised, getting it now.`,
        ),
      },
    }),
  },
  "sec-you": {
    ages: [21, 76],
    odds: 1,
    yearly: 0.25,
    who: hides("you", 50, 3),
    scene: (s, { m, n }) => ({
      title: "It’s always been you, unfortunately",
      text: `${n} has had two glasses of something green. “I’m going to say a thing,” says ${n}, “and then we’re going to have the pudding.” And ${n} says it. It’s been since the first year. It’s been through two of your haircuts. ${s.dating ? `${s.people.peer.name} is in the kitchen, looking for spoons.` : "There’s nobody else at the table. It’s the first time you’ve noticed that."}`,
      answers: {
        kind: bet(
          "Say no, as well as you’ve ever said anything",
          60,
          {},
          [
            { bond: 10, cheer: 3, deed: "pudding", do: learn(s, m) },
            `“Good,” said ${n}. “That’s the worst bit done.” Then you had the pudding. It took about a year for it to be only a pudding. ${n} still can’t look at anything green.`,
          ],
          [
            {
              bond: -22,
              lone: 12,
              cheer: -9,
              deed: "pudding",
              do: learn(s, m),
            },
            `You said it well. ${n} nodded all the way through. The next time you rang, somebody’d helped ${n} change the number.`,
          ],
        ),
        maybe: a(
          s.dating ? null : "Say you’d never thought of it, and think of it",
          { bond: 14, cheer: 8, lone: -10, deed: "nearly", do: learn(s, m) },
          `You had three dinners. On the third you kissed, and there was a pause, and you both began to laugh and couldn’t stop. “Oh, thank God,” said ${n}. “I’ve wasted years on that.”`,
        ),
        same: a(
          s.dating ? "Say you’ve thought about it too" : null,
          {
            bond: 16,
            peer: -16,
            cheer: -4,
            deed: "nearly",
            do: learn(s, m),
          },
          `You’d meant it as a kindness. ${s.people.peer.name} was in the doorway with four spoons. Nobody had the pudding. ${s.people.peer.name} has been counting the spoons, out loud, ever since.`,
        ),
        joke: a(
          "Laugh, as if it was a joke",
          { bond: -18, sore: 14, cheer: -6, do: learn(s, m) },
          `So ${n} laughed too. ${n} was very quick about it. You both did it for a bit too long. You’ve remembered since that ${n} doesn’t laugh like that at things that are funny.`,
        ),
      },
    }),
  },
  "sec-double": {
    ages: [28, 74],
    odds: 1,
    yearly: 0.25,
    who: hides("double"),
    scene: (s, { m, n }) => ({
      title: "The other mantelpiece",
      text: `You’ve delivered a parcel to a house across town, as a favour, and ${n} is in a photo on the mantelpiece. ${n} is wearing a jumper you’ve never seen. There’s a child in the photo with ${n}’s ears. “They’re away with work,” says the person who’s signed for it. “Tuesdays to Fridays. How do you know them?”`,
      answers: {
        work: a(
          "Say you’re from work",
          { bond: 10, cheer: -7, deed: "second house", do: learn(s, m) },
          `“You must be Colin,” they said, “from the oil company.” You’re Colin now. You’ve had a Christmas card. ${n} can’t say thank you, so ${n} keeps buying you jumpers.`,
        ),
        choose: a(
          `Give ${n} until Sunday to tell everyone`,
          {
            bond: -8,
            sore: 10,
            deed: "until sunday",
            do: () => {
              learn(s, m)();
              delete m.spouse;
              mark(s, m, "split");
            },
          },
          `${n} told both houses, on the same Sunday, with a bus ride in between. Both of them asked ${n} to leave. ${n} came to you. You’d worked out that would happen, and had already made up the sofa.`,
        ),
        tell: a(
          "Tell them, on the step, now",
          {
            bond: -40,
            sore: 45,
            cheer: -8,
            deed: "told the step",
            do: () => {
              learn(s, m)();
              delete m.spouse;
              mark(s, m, "split");
            },
          },
          `They didn’t say anything. They finished signing for the parcel. It was a jumper. You’ve gone over it, and you still think you’d want to know, and you’re less and less sure who by.`,
        ),
      },
    }),
  },
  "sec-told": {
    ages: [22, 80],
    odds: 1,
    yearly: 0.28,
    who: hides("told", 35),
    scene: (s, { m, n }) => ({
      title: "It was them",
      text: `Years ago somebody told your boss, or your mother, or the whole pub, the one thing you’d only ever told one person. You’d decided it must have been overheard. It’s come out tonight by accident, in the middle of a story about something else. ${n} has stopped talking. ${n} has gone the colour of the wall.`,
      answers: {
        forgive: a(
          "Say it was a long time ago",
          { bond: 6, sore: -10, cheer: -4, deed: "forgave", do: learn(s, m) },
          `${n} cried, and you made the tea, which struck you afterwards as the wrong way round. You do forgive them. You just tell them slightly less now. ${n} has noticed the shape of what’s missing.`,
        ),
        why: a(
          "Ask why",
          { bond: 10, cheer: 1, deed: "asked why", do: learn(s, m) },
          `“Because it was the only interesting thing I had,” said ${n}. You’d been ready for all sorts of reasons. You hadn’t been ready for one you’d have used yourself.`,
        ),
        end: a(
          "Get your coat",
          {
            lone: 14,
            cheer: -10,
            deed: "betrayed",
            do: () => {
              learn(s, m)();
              drop(s, m, "row");
            },
          },
          `You got your coat. ${n} said your name, twice. It took you an hour to walk home, and at every corner you remembered another time ${n} had asked if you’d ever found out who.`,
        ),
        war: a(
          canHate(s) ? "Decide that they’ll regret it" : null,
          {
            cheer: 4,
            lone: 8,
            deed: "betrayed",
            do: () => {
              learn(s, m)();
              hate(s, "betray", m);
            },
          },
          `You smiled. You said it didn’t matter. You helped with the washing up. ${n} has told you everything about themselves for years, you see, and you’ve got an excellent memory.`,
        ),
      },
    }),
  },
  badwed: {
    soon: true,
    ages: [23, 76],
    odds: 0.95,
    yearly: 0.7,
    who: (s, m) => recent("wedbad")(s, m) && !!m.spouse,
    scene: (s, { m, n, on }) => ({
      title: `Nobody likes ${m.spouse}`,
      text: `${n} has married ${m.spouse}. ${m.spouse} corrects people’s sandwiches. ${m.spouse} calls you “the famous friend”, with a little pause before “famous”. ${on} has already said they’d rather eat a candle. ${n} has just asked you, alone, on the stairs, “You do like ${m.spouse}, don’t you?”`,
      answers: {
        honest: bet(
          "Say no",
          42,
          {},
          [
            {
              bond: 16,
              cheer: 5,
              deed: "said no",
              do: () => {
                mark(s, m, "split");
                delete m.spouse;
              },
            },
            `${n} sat down on the stairs. “No,” said ${n}, after a while. “Nor do I.” It took another year, and a van. ${n} still brings it up as the only useful thing anybody ever told them on a staircase.`,
          ],
          [
            { bond: -24, sore: 22, lone: 6, deed: "said no" },
            `“I see,” said ${n}. ${n} told ${m.spouse}. Of course ${n} did. You’re now allowed to visit on the second Sunday, in the garden, in good weather.`,
          ],
        ),
        lie: a(
          "Say they’re growing on you",
          { bond: 6, cheer: -4, deed: "growing on you" },
          `“Like what?” said ${n}. You’d hoped not to be asked. “Like ivy,” you said. ${n} thought about it, and seemed to decide that ivy was nice.`,
        ),
        befriend: a(
          `Take ${m.spouse} for a drink`,
          { cost: 60, tire: 10, bond: 9, cheer: 3, deed: "took them out" },
          `It was a long evening. At the end of it ${m.spouse} said, “I know what you all call me,” and you saw somebody who’d been the new one in every room they’d ever been in. They’re still awful. You save them a seat, though.`,
        ),
      },
    }),
  },
  windfall: {
    ages: [26, 80],
    odds: 0.85,
    yearly: 0.5,
    who: recent("rich"),
    scene: (s, { m, n }) => ({
      title: `${n} has come into money`,
      text: `It’s a lot. ${n} has bought a boat and a man to tell them about the boat. Now ${n} has put an envelope on your table and moved it towards you with one finger. “It’s ten thousand,” says ${n}. “It’s nothing. I mean, it isn’t nothing. I mean it’s nothing to me.” ${n} shuts their eyes.`,
      answers: {
        take: a(
          "Take it",
          { cash: 10000, bond: -6, cheer: 8, deed: "envelope" },
          `You took it. It paid for some things. Neither of you has mentioned it since. But the next time you disagreed about a film, you heard yourself stop, halfway through, and say that ${n} had a point.`,
        ),
        push: a(
          "Push it back with one finger",
          { bond: 14, cheer: 5, deed: "pushed back" },
          `It went back and forth eleven times. It fell in the butter. In the end you spent it all on fireworks and set them off over the reservoir, the two of you, in the rain. Nobody else came. It was the best $10,000 anybody ever wasted.`,
        ),
        work: a(
          "Ask for a job on the boat",
          {
            cash: 4200,
            tire: 20,
            bond: 2,
            sore: 4,
            cheer: 2,
            deed: "crewed",
          },
          `You earned $4,200 in a summer, in white shorts. ${n} never got the hang of asking you for things. ${n} would say, “I wonder if there’s any ice,” to the sea.`,
        ),
      },
    }),
  },
  faith: {
    ages: [24, 80],
    odds: 0.85,
    yearly: 0.5,
    who: recent("faith"),
    scene: (s, { n }) => ({
      title: `${n} has seen a light`,
      text: `${n} has found something. It was in a car park, at about ten past four, and it was very bright and knew ${n}’s name. ${n} is calmer than you’ve ever seen them. ${n} would like to know if you’ve ever thought about where you’re going. You’d thought you were going for a curry.`,
      answers: {
        go: a(
          "Go along with them, once",
          { tire: 10, bond: 14, cheer: 5, deed: "went along" },
          `There was singing and a woman with a tambourine who’d clearly been told about you. You didn’t see a light. You saw ${n}, though, with their mouth open, not embarrassed. You hadn’t known what was missing from ${n}’s face until it was there.`,
        ),
        argue: a(
          "Ask what sort of bulb it was",
          { bond: -10, sore: 9, cheer: 3 },
          `“That’s all right,” said ${n}. “I’d have said that.” ${n} forgave you on the spot. It’s maddening. ${n} has forgiven you about nine times this year, for things you hadn’t even finished doing.`,
        ),
        curry: a(
          "Have the curry, and let them say grace",
          { cost: 45, bond: 9, cheer: 3 },
          `It was quite a long grace. It had you in it, and your knee. The naan went cold. You found you’d shut your eyes as well, because it seemed rude to be the only one looking.`,
        ),
      },
    }),
  },
  famous: {
    ages: [44, 88],
    odds: 0.9,
    yearly: 0.5,
    who: recent("famous"),
    scene: (s, { m, n }) => ({
      title: `${n}’s child is on the side of a bus`,
      text: `It’s a whole bus. You taught that child to blow their nose. Now they’ve got forty thousand people singing words back at them, and one of the songs has a sad, unreliable friend of the family in it who’s “always at the door with a bottle”. ${n} says it isn’t about you. ${n} said it before you’d asked.`,
      answers: {
        ask: a(
          "Ask for tickets",
          { cheer: 11, bond: 8, lone: -5, deed: "song about you", name: n },
          `They dedicated it to you, by name, from the stage. Forty thousand people turned to look. You waved. You were holding a bottle. ${n} laughed so much that security came over.`,
        ),
        press: a(
          "Sell the baby photos",
          {
            cash: 7000,
            bond: -34,
            sore: 36,
            deed: "sold photos",
            name: n,
          },
          `It came to $7,000. There was one of the bath. ${n} didn’t shout. ${n} asked for the album back, and counted them in front of you, and there were gaps.`,
        ),
        proud: a(
          "Say you’ve always known they’d be something",
          { bond: 11, cheer: 3 },
          `“You said they’d be a vet,” said ${n}. You did say that. ${n} looked at the bus until it turned the corner. “They never ring,” said ${n}. “I get the bus to work so I can see them.”`,
        ),
      },
    }),
  },
  jail: {
    soon: true,
    ages: [22, 84],
    odds: 0.95,
    yearly: 0.7,
    pool: pals,
    who: (s, m) => m.place === "inside",
    scene: (s, { m, n }) => ({
      title: `${n} gets one visit a month`,
      text: `It’s two trains and a bus with no number on it. There’s a table screwed to the floor. ${n} has lost weight and is wearing somebody else’s idea of a jumper. ${n} has been looking at the door since nine. You were a bit late. “I’d saved you the good chair,” says ${n}. They’re the same chair.`,
      answers: {
        every: a(
          "Say you’ll come every month, and mean it",
          {
            cost: 700,
            tire: 20,
            bond: 26,
            sore: -10,
            deed: "every month",
            do: () => mark(s, m, "saved"),
          },
          `You missed one, for snow, and rang the prison to say so. It cost $700 a year in fares. ${n} did you a drawing of the bus. There’s somebody in every window, and all of them are you.`,
        ),
        money: a(
          "Put some money in their account and go home",
          { cost: 300, bond: 5, cheer: -4 },
          `$300 is a great deal of noodles. ${n} wrote to thank you. The last line said “the noodles are very good company”, and you read it on the bus and then missed your stop.`,
        ),
        once: a(
          "Say you’ll try",
          { bond: -10, cheer: -6 },
          `You both looked at “try”. ${n} said not to worry, it was a terrible journey, and there was a draught. ${n} sat up very straight as you went, so you’d remember it that way.`,
        ),
      },
    }),
  },
  wake1: {
    forced: true,
    places: ["home", "care", "adrift"],
    pool: dead,
    who: mourned,
    scene: (s, { m, n, on }) => {
      const first = dead(s).length <= 1;
      const promised = has(m, "last trip");
      const heron = did(s, "heron")?.name === n;
      return {
        title: `A chair for ${n}`,
        text: `${first ? "You’re the first of you to have to do this, so none of you knows how." : "You know where the good car park is now."} ${n}’s sister has asked if you’d “say something about what they were like”. There are four minutes. ${on} is at the back in borrowed shoes. ${heron ? "There’s a pottery heron on the coffin. Somebody’s family has questions." : promised ? "There’s still sand in your car." : "There’s a photo at the front in which they’re about to say something."}`,
        answers: {
          funny: bet(
            "Tell the one they’d have wanted",
            65,
            {},
            [
              {
                cheer: 6,
                all: 8,
                lone: 5,
                deed: "eulogy",
                name: n,
                do: buried(s, m),
              },
              `It had a policeman in it, and a trifle. The vicar lost control first. When it stopped, there was a gap where ${n} would’ve said, “That’s not how it went.” You’d left it for them. Everybody heard it.`,
            ],
            [
              { cheer: -8, lone: 9, deed: "eulogy", name: n, do: buried(s, m) },
              `You got as far as the trifle. Then you stood there with your mouth open. ${on} came up in the borrowed shoes and finished it, with the ending wrong, and held your elbow all the way back.`,
            ],
          ),
          true: a(
            "Say what they were really like",
            {
              cheer: 3,
              lone: 6,
              all: 4,
              deed: "eulogy",
              name: n,
              do: buried(s, m),
            },
            `You said ${n} ${flawSaid(m)}. There was a small gasp. You said you’d have given anything for one more evening of it. The sister came to find you. “Thank you,” she said. “I was beginning to think it was the wrong box.”`,
          ),
          sit: a(
            "Say you can’t, and sit at the front",
            {
              cheer: -6,
              lone: 10,
              name: n,
              deed: "sat at the front",
              do: buried(s, m),
            },
            `A man who’d never met ${n} said they’d been a light. You could feel ${n} not being able to stand it. You laughed, once, out loud, on your own. You’re told people thought it was a sob.`,
          ),
        },
      };
    },
  },
  wake2: {
    soon: true,
    ages: [40, 95],
    places: ["home", "care"],
    odds: 0.9,
    yearly: 0.5,
    pool: dead,
    who: (s, m) => s.age - m.gone!.age >= 1 && s.age - m.gone!.age <= 6,
    scene: (s, { m, n }) => ({
      title: `You rang ${n}`,
      text: `You had something to tell ${n}. It was only small. It was about a goose. You’d pressed the button before you remembered, and it’s ringing. It goes to the message. “It’s ${n},” says ${n}. “I’m either out or I can see it’s you.” Then there’s the tone.`,
      answers: {
        tell: a(
          "Tell them about the goose",
          { cheer: 6, lone: -8, deed: "goose", name: n },
          `You told it properly, with the noise. You ring about once a month now. The voicemail’s been full since spring, but it lets you get as far as the hello.`,
        ),
        stop: a(
          "Hang up, and take the number out",
          { cheer: -6, lone: 6 },
          `“Delete ${n}?” said the phone. It gave you two buttons, and both of them were wrong. You put it in a drawer and went for a walk without it.`,
        ),
        pass: a(
          m.spouse || pals(s).length || onTerms(s)
            ? `Ring somebody who’d know the voice`
            : null,
          { all: 9, lone: -9, cheer: 3 },
          `You told them about the goose, and then about the message. “Do the message,” they said. You did the message. You did it a bit too well, and neither of you could say anything for a while.`,
        ),
      },
    }),
  },
  lasttwo: {
    ages: [68, 96],
    places: ["home", "care"],
    odds: 1,
    yearly: 0.6,
    when: (s) => dead(s).length >= 2 && onTerms(s) && pals(s).length === 0,
    scene: (s) => {
      const f = old(s).name;
      const first = begin(s).mates.filter((m) => m.gone?.how === "died")[0];
      return {
        title: "There’s you and there’s them",
        text: `${f} has counted. There’s you, and there’s ${f}. There used to be a table. ${first.name} always took the end. “One of us,” says ${f}, “is going to have to do the other one’s funeral, and I’d like to say now that I’m not good with crowds.” You’ve known ${f} since you were five. You’ve never not known what ${f} was about to say.`,
        answers: {
          first: a(
            "Offer to go second",
            {
              old: 10,
              cheer: 8,
              lone: -14,
              deed: "second",
              name: f,
              do: () => tie(s, old(s), 10),
            },
            `“Would you?” said ${f}, and looked so relieved that you both had to pretend it was about the bus. You shook on it. ${f} spat in their hand first, like at school, and then neither of you had a tissue.`,
          ),
          table: a(
            "Book the big table anyway",
            { cost: 160, cheer: 7, lone: -10, deed: "big table", name: f },
            `You had it laid for everyone. The waiter asked if the others were coming. “They’re running late,” said ${f}. You ordered what each of them would have had, and swapped, and argued with it. ${first.name}’s was a mistake, as usual.`,
          ),
          stairs: a(
            `Race ${f} to the end of the street`,
            { shape: 3, cheer: 12, lone: -8, deed: "last race", name: f },
            `It took nineteen minutes, with a rest on a wall. ${f} says ${f} won. You’ve had this argument before, under a tree, about seventy years ago, and it ended the same way.`,
          ),
        },
      };
    },
  },
  lastone: {
    ages: [66, 96],
    places: ["home", "care"],
    odds: 1,
    yearly: 0.6,
    when: (s) =>
      dead(s).length >= 1 &&
      circle(s).length === 0 &&
      begin(s).mates.length > 2,
    scene: (s) => {
      const names = begin(s)
        .mates.filter((m) => m.gone?.how === "died")
        .map((m) => m.name);
      const all =
        names.length > 1
          ? names.slice(0, -1).join(", ") + " and " + names.at(-1)
          : names[0];
      return {
        title: "The last one who’d get it",
        text: `Somebody young has asked what’s funny. You’d been laughing at a coat hook. To explain the coat hook you’d have to explain ${all}, and a night in the rain, and what a phone box was. You’re the last person alive who knows why it’s funny. It’s still very funny. That’s the awful part.`,
        answers: {
          try: a(
            "Explain it from the beginning",
            { tire: 10, cheer: 12, lone: -16, deed: "coat hook" },
            `It took two hours and a diagram. At the end there was a silence, and then the young person looked at the coat hook, and went. They had to be thumped on the back. So that’s two of you.`,
          ),
          keep: a(
            "Say it’s nothing",
            { cheer: -4, lone: 5 },
            `“It’s nothing,” you said. You laughed again later, in bed, on your own, and said, “Shut up,” to nobody, in the voice you used to say it in.`,
          ),
        },
      };
    },
  },
  fallout: {
    forced: true,
    pool: pals,
    who: (s, m) => m.sore >= 50,
    scene: (s, { m, n }) => ({
      title: `${n} has kept a list`,
      text: `It isn’t written down. ${n} has it by heart. It goes back years, and it’s in order, and it’s being said quite quietly, across your own kitchen table. ${
        did(s, "not paid back")?.name === n
          ? "The coat’s on it."
          : did(s, "business blamed")?.name === n
            ? "The company’s on it, twice."
            : "There’s a birthday on it you don’t remember missing."
      } What’s terrible is how fair it is. “I’m not angry,” says ${n}. “I was. This is what’s under it.”`,
      answers: {
        sorry: bet(
          "Say sorry, and don’t explain",
          48 + bond(s, m) / 4,
          {},
          [
            { bond: 16, sore: -60, cheer: 4, deed: "made up" },
            `You didn’t explain. It was like holding in a sneeze. ${n} waited for the “but”, and it didn’t come. “Well,” said ${n}, “I hadn’t planned for that,” and asked if there was any cake.`,
          ],
          [
            {
              cheer: -12,
              lone: 14,
              deed: "lost them",
              do: () => drop(s, m, "row"),
            },
            `“Thank you,” said ${n}. “I wanted to hear it once.” Then ${n} put on their coat. Hearing it hadn’t been the start of something. It had been the last thing on the list.`,
          ],
        ),
        mine: a(
          "Say you’ve got a list as well",
          {
            cheer: -4,
            lone: 10,
            deed: "lost them",
            do: () => drop(s, m, "row"),
          },
          `You did yours. It was shorter, and louder. The neighbours turned off their television to hear it. ${n} left the spare key on the table. You’d forgotten they had one. They’d watered your plants with it for years.`,
        ),
        war: a(
          canHate(s) ? "Throw them out, and lock the door" : null,
          {
            cheer: 3,
            lone: 8,
            deed: "lost them",
            do: () => void hate(s, "betray", m),
          },
          `You’d meant it to be the end. It was a beginning. By the weekend ${n} had rung everyone you both knew, in alphabetical order, and you’d started at Z.`,
        ),
      },
    }),
  },
};
function flawSaid(m: Mate) {
  return {
    drink: "drank too much and sang on roofs",
    borrow: "still owed half the room money",
    late: "had been late for this, by about ten minutes, in the hearse",
    lies: "lied about nearly everything that didn’t matter",
    temper: "once fought a parking meter, and lost",
    envy: "had never once been pleased for you straight away",
    cards: "would’ve been taking bets on how long you’d speak",
    advice: "had never kept an opinion to themselves in their life",
  }[m.flaw];
}
