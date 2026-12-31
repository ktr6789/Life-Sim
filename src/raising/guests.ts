import {
  datingStart,
  endRelationship,
  married,
} from "../relationships/romance";
import type { Reply, Story } from "./events";
import { cheer, chance, deed, did, shift, welcome } from "./state";

// Children who arrive some other way than by being born to you.
const steps = [4, 6, 9, 12];
const stepAge = (seed: number) => steps[Math.floor(seed / 5) % steps.length];
export const fosterAge = (seed: number) => 7 + (Math.floor(seed / 11) % 7);

export const guestStories: Record<string, Story> = {
  notreal: {
    ages: [7, 16],
    odds: 0.95,
    yearly: 0.4,
    guests: true,
    when: (_, c) => c.id === "step" || c.id === "foster",
    scene: (s, c) => {
      const { name } = c;
      const peer = s.people.peer.name;
      return {
        title: "You’re not my",
        text: `You asked ${name} to put a plate in the sink. “You’re not my real one,” says ${name}. ${name} has been saving that. ${c.id === "step" ? `${peer} has become very interested in the inside of the fridge.` : "The caseworker did say it would come."}`,
        answers: {
          plate: [
            "Say no, you’re the one asking about the plate",
            { warm: 6, trust: 8, load: -3 },
            `“No,” you said. “I’m the one asking about the plate.” ${name} looked for the trick in it. The plate went in the sink. It went in quite hard.`,
          ],
          hurt: [
            "Leave the room",
            { warm: -5, trust: -4, load: 5, cheer: -6 },
            `You went and stood in the garden. When you came in the plate was washed and dried, and ${name} was in bed at ten past six with the light off, waiting to be sent back.`,
          ],
          name: [
            "Ask what they’d like to call you, then",
            { warm: 9, trust: 5, cheer: 4 },
            `${name} thought about it for three days and settled on “Keith”. It isn’t your name. It’s been Keith ever since, and there’s a mug.`,
          ],
        },
      };
    },
  },
  package: {
    // Offered by raisingBirthday, which decides whether there’s a child to meet.
    forced: true,
    self: true,
    scene: (s) => {
      const peer = s.people.peer.name;
      const age = stepAge(s.seed);
      return {
        title: `There’s something about ${peer}`,
        text: `${peer} has a ${["four", "six", "nine", "twelve"][steps.indexOf(age)]}-year-old. ${peer} says they’d been waiting for the right moment to mention it. They’re mentioning it now, in the car, outside a swimming pool. The child is coming down the steps with wet hair and is already looking at you.`,
        answers: {
          meet: [
            "Get out of the car and say hello",
            { peer: 8, tire: 10 },
            () => {
              const name = welcome(s, "step", age);
              return `The name’s ${name}. ${name} shook your hand, got in, and asked how much you earned. It’s every other week. You’ve bought a stool for the bathroom.`;
            },
          ],
          slow: [
            "Say you’ll need some time",
            { peer: -4 },
            () => {
              const name = welcome(s, "step", age);
              s.raising!.kids.step!.warm = 20;
              return `You waved from the passenger seat. It was a month before you all had dinner. ${name} had written down some questions. The first one was “Why didn’t you get out?”`;
            },
          ],
          no: [
            "Say you don’t do children",
            { peer: -16, cheer: -4 },
            () => {
              if (chance(s, "nochild") < 0.6 && !married(s))
                endRelationship(
                  s,
                  `${peer} rang on the Sunday. “It isn’t the sort of thing you can not do,” said ${peer}, quite nicely. There was somebody practising a recorder in the background.`,
                );
              else
                s.log.push({
                  age: s.age,
                  text: `It hasn’t come up again. ${peer} has every other weekend “at Pilates”, and comes back with glitter on.`,
                });
              return `${peer} nodded and turned the radio down. You were driven home, and nobody spoke except ${peer}’s child, who asked who you were, and was told, “A friend.”`;
            },
          ],
        },
      };
    },
  },
  leftover: {
    soon: true,
    gone: true,
    ages: [5, 30],
    odds: 1,
    yearly: 1,
    guests: true,
    when: (_, c) =>
      c.id === "step" &&
      c.kid.guest?.left !== undefined &&
      !did(c, "kept touch") &&
      !did(c, "let go"),
    scene: (s, c) => {
      const { name } = c;
      return {
        title: "Nobody’s, on paper",
        text: `You’ve split up. There’s a form for the flat and a form for the car. There isn’t one for ${name}. You did the school run for years, and you’re not down anywhere as anything. ${name} has left a jumper here, on the back of a chair, quite carefully.`,
        answers: {
          keep: [
            `Ask if ${name} would like to come on Sundays`,
            { warm: 13, trust: 9, load: -5, tire: 10, deed: "kept touch" },
            `It’s awkward at the door. It’s fine after that. ${name} comes on Sundays and never takes the jumper. ${name} has started to leave other things.`,
          ],
          post: [
            "Post the jumper back",
            { warm: -12, trust: -10, load: 7, deed: "let go" },
            `You washed it first. You put in a card, and couldn’t think who to say it was from. There’s no word for it. You wrote your name.`,
          ],
          birthday: [
            "Send something every birthday",
            { warm: 5, trust: 2, deed: "kept touch" },
            `You send a card and twenty dollars. On the ninth one you got a card back. It had twenty dollars in it.`,
          ],
        },
      };
    },
  },
  bag: {
    forced: true,
    guests: true,
    scene: (s, c) => {
      const { name, age } = c;
      return {
        title: "One bin bag",
        text: `${name} is ${age}, and has arrived with a caseworker and a bin bag. That’s everything. The caseworker goes through the form. ${name} has walked round the whole of your place, looked in all the cupboards, and come back and sat down with a coat on. “How long’s this one?” asks ${name}.`,
        answers: {
          long: [
            "Say as long as it takes",
            { warm: 4, trust: -3, load: -2 },
            `${name} has heard that before, and said so. The coat stayed on until Thursday. On Friday it was on the hook, and you walked past it eleven times.`,
          ],
          bag: [
            "Buy a proper suitcase, and unpack it",
            { warm: 8, trust: 5, cash: -90 },
            `You bought a suitcase, red, with wheels, and said that it was ${name}’s whatever happened. ${name} pulled it round the block until dark. Then you put it on top of the wardrobe, empty.`,
          ],
          rules: [
            "Go through the house rules",
            { trust: 4, free: -6 },
            `There were nine. ${name} asked if any of them were about food. You said no, food was just there. ${name} asked you to add that one, and you wrote it down as number ten.`,
          ],
        },
      };
    },
  },
  bread: {
    ages: [7, 15],
    odds: 0.9,
    yearly: 0.55,
    guests: true,
    when: (_, c) => c.id === "foster" && c.kid.guest?.left === undefined,
    scene: (s, { name }) => ({
      title: "Behind the radiator",
      text: `There’s a smell in ${name}’s room. It’s bread. It’s behind the radiator, in the boots and inside the pillowcase, in slices, wrapped in toilet paper. Some of it goes back to the first week.`,
      answers: {
        tin: [
          "Put a tin by the bed and keep it full",
          { warm: 11, trust: 14, load: -12 },
          `You never mentioned the bread. You put a tin there, with a lid. For a month it was empty every morning. Then it wasn’t. By winter the biscuits were going stale, and you’ve never been so pleased about a biscuit.`,
        ],
        clear: [
          "Clear it out while they’re at school",
          { warm: -8, trust: -12, load: 6 },
          `You did it kindly, with the window open. ${name} came home and went upstairs, and you heard the radiator being moved. ${name} didn’t say anything. At tea ${name} ate with one arm round the plate.`,
        ],
        talk: [
          "Ask about it, on a long walk",
          { trust: 8, load: -5, warm: 4, tire: 10 },
          `${name} told you, between one lamp post and the next, about a week when nobody came home. You kept your voice normal. You said there’d be tea when you got in, and what it was, and when.`,
        ],
      },
    }),
  },
  papers: {
    soon: true,
    odds: 1,
    yearly: 0.45,
    ages: [8, 17],
    guests: true,
    when: (s, c) =>
      c.id === "foster" &&
      c.kid.guest?.left === undefined &&
      s.age - c.kid.since >= 2 &&
      !did(c, "kept"),
    scene: (s, c) => {
      const { name } = c;
      const back = chance(s, "papers") < 0.55;
      return {
        title: "The caseworker rings first",
        text: back
          ? `${name}’s mother has done everything they asked. She’s got a flat, a job in a laundry and eighteen months. She’d like ${name} back. The caseworker says you’ve been wonderful. ${name} has got the red eyes and the tidy room of somebody who listens at doors.`
          : `Nobody’s coming for ${name}. There’s been a meeting. If you sign, ${name} stays until they’re grown, and it’s not a placement any more. The caseworker says there’s no pressure. ${name} is on the stairs in school shoes, on a Sunday.`,
        answers: (back
          ? {
              help: [
                "Pack the case, and put your number in it",
                { warm: 9, trust: 9, load: -6, cheer: -12, deed: "went home" },
                () => {
                  c.kid.guest!.left = s.age;
                  return `You packed it together. Her flat’s nice. She’d put stars on the ceiling. She shook your hand and then didn’t let go of it. ${name} looked back twice. You’ve left the hook where it is.`;
                },
              ],
              fight: [
                "Tell them she isn’t ready · 35% they agree",
                { trust: -4, load: 8 },
                () => {
                  if (chance(s, "contest") < 0.35) {
                    deed(s, c, "kept");
                    return `They agreed with you. ${name} stays. She’d brought a cardigan for ${name} to the hearing, and she gave it to you to pass on. It’s the right size. You haven’t worked out how to say who it’s from.`;
                  }
                  c.kid.guest!.left = s.age;
                  shift(s, c, { warm: -5 });
                  cheer(s, -14);
                  return `They didn’t agree. She’d been in the room when you said it. ${name} left on a Monday, with the case, and you were asked not to come down.`;
                },
              ],
            }
          : {
              sign: [
                "Sign it on the spot, with their felt tip",
                { warm: 17, trust: 15, load: -14, cheer: 14, deed: "kept" },
                `You signed it on the stairs, in green. ${name} read every page, asked what “perpetuity” was, and then took the school shoes off.`,
              ],
              visit: [
                "Say you’re not sure you can",
                {
                  warm: -13,
                  trust: -17,
                  load: 13,
                  cheer: -10,
                  deed: "returned",
                },
                () => {
                  c.kid.guest!.left = s.age;
                  return `You said you weren’t sure, and it only takes one of you to be not sure. ${name} was very polite about it and thanked you for having them. The case was already packed. It had been packed since Friday.`;
                },
              ],
              time: [
                "Ask for another year",
                { trust: -6, load: 4 },
                () => {
                  s.raising!.seen = s.raising!.seen.filter(
                    (k) => k !== "papers",
                  );
                  return `They gave you a year. ${name} went back to wearing the coat indoors, just in the mornings.`;
                },
              ],
            }) as Record<string, Reply>,
      };
    },
  },
  knock: {
    gone: true,
    ages: [18, 40],
    odds: 0.95,
    yearly: 0.25,
    guests: true,
    when: (_, c) => c.id === "foster" && !did(c, "knocked"),
    scene: (s, c) => {
      const { name, age } = c;
      const kept = !!did(c, "kept");
      const cold = !!did(c, "returned");
      return {
        title: kept ? "The red suitcase" : "Somebody on the step",
        text: cold
          ? `There’s an adult on the step with a face you know. It’s ${name}. ${name} is ${age}. “I’m not here to shout,” says ${name}. “I just wondered if you remembered the shoes.”`
          : kept
            ? `${name} is ${age} and has borrowed the red suitcase back. There’s a job in another country. The suitcase is far too small. “I know,” says ${name}. “That’s not what it’s for.”`
            : `There’s an adult on the step with a face you know, holding a baby and a tin with a lid. It’s ${name}. “I wanted to see if it was as big as I remembered,” says ${name}, looking past you at the hall. “It’s tiny.”`,
        answers: {
          in: [
            "Put the kettle on",
            { warm: 12, trust: 8, cheer: 12, deed: "knocked" },
            cold
              ? `You did remember the shoes. You’d thought about them most Sundays. You said so. ${name} cried, and you didn’t think that you’d any right to. ${name} drank the tea.`
              : `${name} went straight to the right cupboard for the cups. You both noticed. ${kept ? "The case went off with nothing in it but a tin." : "The baby was put to sleep on your coat."}`,
          ],
          rule: [
            "Say there’s food. It’s just there",
            { warm: 9, trust: 9, cheer: 9, deed: "knocked" },
            `“Rule ten,” said ${name}. ${name} still had the list. It was in a wallet, folded into eighths, in your writing.`,
          ],
          busy: [
            "Say it’s not a good time",
            { warm: -12, trust: -9, cheer: -9, deed: "knocked" },
            `“No, no, of course,” said ${name}, already going down the steps, very quickly, like somebody who’s had the practice. You stood there with the door in your hand.`,
          ],
        },
      };
    },
  },
};

// Somebody new in your life may already have somebody in theirs.
export const hasStep = (s: Parameters<Story["scene"]>[0]) => {
  const since = datingStart(s);
  return (
    s.dating &&
    since !== null &&
    s.age >= 26 &&
    s.age <= 58 &&
    s.age - since >= 1 &&
    s.age - since <= 3 &&
    !s.raising?.kids.step &&
    !s.raising?.seen.includes("package")
  );
};
