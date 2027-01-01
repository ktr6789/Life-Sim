import { adopt, bondOf } from "../pets";
import { exName } from "./split";
import { roll } from "../storyMix";
import type { Answer, Scene } from "./scenes";
import {
  ago,
  count,
  ctx,
  did,
  ended,
  kids,
  lost,
  mourned,
  spell,
  up,
  vet,
  was,
} from "./state";

// The house you share, and everybody else who lives in it.
export const home: Record<string, Scene> = {
  goodbye: {
    each: true,
    soon: true,
    // After a few of them, you don’t always need telling.
    when: (c) =>
      c.pet.lastYear - c.s.age <= 2 &&
      (lost(c.s) < 2 || roll(c.s.seed, "goodbye:" + c.pet.arrival) < 0.5),
    scene: (c) => {
      const before = lost(c.s);
      const now = up(vet(c));
      const text = [
        `${c.name}’s stopped doing the stairs. ${now}’s been, and sat on the floor for a while, and listened to ${c.his} chest. “There’s nothing to mend,” she says. “${up(c.he)}’s just old. You’ll know when.” It’s been ${spell(c.years)}.`,
        `${c.name}’s sleeping more. You’ve done this before, so you saw it first, and didn’t say. ${now} says, “You’ll know when,” and then she says, “Well. You do know.”`,
        `It’s ${c.name}’s turn. You’ve carried the basket down to the warm end of the kitchen, where the others had it. ${now} doesn’t explain anything. She just asks if you’ve eaten.`,
        `${c.name} got up this morning, thought about it, and lay down again. You rang work, or whoever it is you ring now. ${now} says she’ll come at any time of night. Somebody’s left soup on the step. That’ll be the park.`,
      ][Math.min(before, 3)];
      return {
        title: before ? "The warm end of the kitchen" : "The stairs",
        text,
        answers: [
          {
            label: "Move your bed downstairs",
            energy: 10,
            line: `You slept on the sofa cushions all that year. ${c.name} put ${c.his} chin on your foot at ten every night, so you’d know where ${c.he} was.`,
            mood: 3,
            bond: 20,
          },
          {
            label: `Ask for it to be at home, before it hurts`,
            line: `It was a Tuesday. You did all the things, the chicken and the sun and the back step. Then you held ${c.him}, and it was very quick, and you went on holding ${c.him}. ${c.name} died at ten past four.`,
            mood: -12,
            end: "died",
          },
          {
            label: "Pay for everything there is",
            cash: -1800,
            odds: 45,
            line: `It worked. Nobody’d promised it would. ${c.name} had another summer, and did the stairs once, to show you.`,
            mood: 8,
            do: () => {
              c.pet.lastYear++;
            },
            lose: {
              line: `There were six weeks of it, in and out of the van. ${up(c.he)} never complained, and you’ve wished since that ${c.he}’d been able to. ${c.name} died on the way home.`,
              mood: -18,
              end: "died",
            },
          },
        ],
      };
    },
  },
  order: {
    kind: "free",
    after: { key: "goodbye", years: 1 },
    who: [4, 12],
    weight: 3,
    // They have to have known each other.
    when: (c) => {
      const n = mourned(c, "goodbye");
      return n > 0 && c.kid!.age >= n + 2;
    },
    scene: (c) => {
      const d = was(c, "goodbye");
      return {
        title: "Order of service",
        text: `${c.who}’s decided that ${d.name} needs a proper funeral. It’s been ${spell(mourned(c, "goodbye"))}, but there’s a printed sheet. There are two hymns and a speech. You’re down as “Crying (optional)”. The goldfish from next door’s being allowed to come.`,
        answers: [
          {
            label: "Do all of it, in a tie",
            line: `${c.who} read out everything that ${d.name} had ever eaten. It took eleven minutes. You did your part, and it turned out not to be optional.`,
            mood: 9,
            who: 8,
          },
          {
            label: "Stand at the back",
            line: `${c.who} did both hymns alone. Afterwards you were told that ${d.name} would have understood.`,
            mood: 3,
            who: 2,
          },
        ],
      };
    },
  },
  split: {
    soon: true,
    when: (c) => {
      const ex = c.s.exes?.at(-1);
      return (
        !!ex && ex.age >= c.s.age - 1 && c.pet.arrival < ex.age && !!exName(c.s)
      );
    },
    scene: (c) => {
      const ex = exName(c.s)!;
      return {
        title: "Halfway between you",
        text: `You and ${ex} have divided the plates and the good towels, and been very polite. That leaves ${c.name}, who’s sitting on the kitchen floor exactly halfway between the two of you, looking from one to the other.`,
        answers: [
          {
            label: `Say ${c.he}’s staying with you`,
            line: `${ex} said that was fair, and then sat in the car outside for twenty minutes. ${c.name} watched from the window the whole time.`,
            mood: -2,
            bond: 10,
          },
          {
            label: `Let ${ex} have ${c.him}`,
            line: `You put the bowl in the bag, and the blanket. ${ex} said, “You can visit.” You both knew how that goes.`,
            mood: -12,
            end: "ex",
          },
          {
            label: "Share, a fortnight each",
            line: `You drew up a rota. ${c.name}’s the only one who’s ever been pleased to see it.`,
            mood: 1,
          },
        ],
      };
    },
  },
  handover: {
    after: { key: "split", years: 2, answers: [2], same: ["pet"] },
    when: (c) => !!exName(c.s, did(c.q, "split")!.age),
    scene: (c) => {
      const ex = exName(c.s, did(c.q, "split")!.age)!;
      return {
        title: "Every other Sunday",
        text: `You hand ${c.name} over in the car park at the garden centre, every other Sunday, at two. It’s the only time you see ${ex}. Today ${ex}’s early, and there are two coffees on the roof of the car.`,
        answers: [
          {
            label: "Drink the coffee",
            line: `You stood there until they shut the gates, and talked about the dog, and then not about the dog. It didn’t change anything. It was nice to find there wasn’t anything left to change.`.replace(
              /the dog/g,
              c.dog ? "the dog" : "the cat",
            ),
            mood: 10,
          },
          {
            label: "Keep the engine running",
            line: `${ex} drank both. ${c.name} looked out of the back window until you’d gone round the corner.`,
            mood: -3,
          },
        ],
      };
    },
  },
  jumper: {
    kind: "free",
    after: { key: "split", years: 4, answers: [1] },
    when: (c) =>
      !!exName(c.s, did(c.q, "split")!.age) &&
      [0, 1, 2].includes(was(c, "split").pet.lastYear - c.s.age),
    scene: (c) => {
      const d = was(c, "split");
      const ex = exName(c.s, did(c.q, "split")!.age)!;
      return {
        title: "I thought you’d want to come",
        text: `${ex} has rung, for the first time in ${spell(ago(c, "split"))}. ${d.name}’s very old all of a sudden. “${up(d.he)} won’t eat,” ${ex} says. “${up(d.he)}’s got your old jumper out of the cupboard. I thought you’d want to come.”`,
        answers: [
          {
            label: "Go",
            energy: 15,
            line: `${d.name} knew the sound of your shoes. ${up(d.he)} ate a whole chicken leg out of your hand, and slept. You and ${ex} sat on the floor on either side until it got light.`,
            mood: 8,
          },
          {
            label: "Say you can’t",
            line: `“No,” said ${ex}. “I know.” The jumper came in the post that winter. You haven’t washed it.`,
            mood: -14,
          },
        ],
      };
    },
  },
  ward: {
    soon: true,
    care: true,
    scene: (c) => {
      const { friend } = c.s.people;
      return {
        title: "No pets",
        text: `The home doesn’t take animals. There’s a sign, with a picture on it that looks a good deal like ${c.name}. ${c.name}’s in your room, in the bag you brought your slippers in.`,
        answers: [
          {
            label: "Say nothing, and close the bag",
            odds: 60,
            line: `They’d known since the first morning. The night staff had a bowl. ${c.name}’s on the books as a Mr ${c.name}, in room nine, who doesn’t come down for bingo.`,
            mood: 14,
            bond: 10,
            lose: {
              line: `${c.name} came down to breakfast. Matron was kind about it, which was worse. ${friend.name} came for ${c.him} at noon, and brings ${c.him} to the window on Thursdays.`,
              mood: -8,
              friend: 6,
              end: "home",
            },
          },
          {
            label: `Ask ${friend.name} to take ${c.him}`,
            line: `${friend.name} didn’t let you finish the sentence. ${c.name} comes to the window on Thursdays, and is held up.`,
            mood: -4,
            friend: 8,
            end: "home",
          },
        ],
      };
    },
  },
  first: {
    soon: true,
    odds: 0.65,
    scene: (c) => ({
      title: "Diagrams",
      text: `It’s ${c.name}’s jabs, and it’s Oriel Tamm’s first week as a vet. She’s holding ${c.him} the wrong way round. “I’ve only done this on diagrams,” she says. ${c.name}’s being very good about it. Her hands are shaking.`,
      answers: [
        {
          label: `Hold ${c.name}’s head, and tell her she’s doing well`,
          line: `She did it on the third go. ${c.name} licked her on the chin. She wrote something on the card, and then she went out to the back for a minute.`,
          mood: 5,
          bond: 5,
        },
        {
          label: "Ask if there’s another vet",
          line: `There was. It was her father. He came in, looked at her, looked at you, and said she’d do it better than he would. She did, too.`,
          mood: 1,
        },
      ],
    }),
  },
  eleven: {
    after: { key: "first", years: 9 },
    scene: (c) => ({
      title: "Eleven at night",
      text: `Oriel Tamm’s on your step with her coat on over her pyjamas. She’s had to put four to sleep today, and one of them was hers. “I don’t want to talk,” she says. “Could I sit with one that’s all right?”`,
      answers: [
        {
          label: `Put the kettle on, and give her ${c.name}`,
          line: `She sat on your floor until two, with ${c.name} on her feet, and didn’t say a word. She washed up her cup. She’s never charged you for a nail since.`,
          mood: 7,
          bond: 5,
        },
        {
          label: "Tell her to take a few days off",
          line: `“Yes,” she said. “I expect so.” She was open at eight the next morning. You saw the light.`,
          mood: -4,
        },
      ],
    }),
  },
  cards: {
    kind: "free",
    after: { key: "first", years: 27 },
    scene: (c) => {
      const d = was(c, "first");
      const kind = !!did(c.q, "first", 0);
      const n = c.s.pets!.length;
      return {
        title: "The cards",
        text: `Oriel’s retiring. She’s come round with a shoebox. It’s her cards, ${n === 1 ? "the one she kept for you" : `one for each of yours, all ${count(n)}`}. The top one’s ${d.name}’s. In the corner, in pencil, very small, it says, “${kind ? "First week. Held him wrong way round. Owner kind." : "First week. Owner asked for somebody else. Fair enough."}”`.replace(
          "Held him",
          "Held " + d.him,
        ),
        answers: [
          {
            label: "Read them all, with her",
            line: `It took the whole afternoon. She remembered every one, and what they’d weighed. At the bottom there was a blank one. “In case,” she said.`,
            mood: 13,
          },
          {
            label: "Ask her to hang on to them",
            line: `“I’d hoped you’d say that,” she said. They’re on the shelf in her hall, between her diploma and her own dog.`,
            mood: 8,
          },
        ],
      };
    },
  },
  swallowed: {
    odds: 0.5,
    min: 2,
    scene: (c) => {
      const what = c.dog ? "a whole sock" : "eleven hair ties";
      return {
        title: "On the X-ray",
        text: `${c.name} won’t get up. ${up(vet(c))}’s put the X-ray against the light, and you can see ${what}, as clear as anything. She can operate tonight. It’s a lot of money. She says so herself, and she says it isn’t certain.`,
        answers: [
          {
            label: "Tell her to go ahead",
            cash: -3200,
            owe: true,
            odds: 75,
            line: `It took two hours. ${c.name} came home in a cone, and walked into everything you own. ${c.dog ? "The sock’s in a jar. It isn’t one of yours." : "The hair ties are in a jar. Nobody in your house has long hair."}`,
            mood: 8,
            bond: 10,
            lose: {
              line: `She rang you herself, at ten past one. She didn’t say it was quick. She said she’d had her hand on ${c.him} the whole time. ${c.name} died on the table.`,
              mood: -20,
              end: "died",
            },
          },
          {
            label: "Take the medicine, and wait",
            cash: -150,
            owe: true,
            odds: 45,
            line: `It came out on the Thursday. You’ve had good news in your life, but you’d never rung people about it at six in the morning.`,
            mood: 7,
            bond: 5,
            lose: {
              line: `You sat up with ${c.him} for three nights. ${c.name} died on the third, a bit before it got light. You did the sum again, afterwards, with the money in it.`,
              mood: -24,
              end: "died",
            },
          },
        ],
      };
    },
  },
  bed: {
    odds: 0.6,
    scene: (c) => ({
      title: "An inch at a time",
      text: `${c.name} started the year in the kitchen. By March it was the hall. By June it was the rug. Tonight there’s a paw on the edge of the mattress, and ${c.he}’s looking out of the window, as though it’s somebody else’s.`,
      answers: [
        {
          label: "Move over",
          line: `You’ve slept on eleven inches of bed ever since. ${c.name} has the rest, and dreams about running.`,
          mood: 5,
          bond: 15,
        },
        {
          label: `Take ${c.him} back to the kitchen`,
          line: `${up(c.he)} went. ${up(c.he)} sighed on every stair.`,
          mood: 1,
          bond: -3,
        },
      ],
    }),
  },
  three: {
    who: "peer",
    after: { key: "bed", years: 2, answers: [0], same: ["pet"] },
    scene: (c) => ({
      title: "Three in the bed",
      text: `There are three of you in the bed, and one of you’s lying sideways. ${c.who} hasn’t felt ${c.who}’s left leg since Sunday. ${c.name}’s the only one who’s asleep. “It’s ${c.him} or me,” says ${c.who}, quite quietly, so as not to wake ${c.him}.`,
      answers: [
        {
          label: "Buy a bigger bed",
          cash: -1200,
          line: `${c.name} has all the new part.`,
          mood: 6,
          who: 5,
          bond: 5,
        },
        {
          label: `Say ${c.name} was here first`,
          line: `${c.who} slept on the sofa for a week. On the eighth night ${c.name} went down and slept there as well, and you were cold.`,
          mood: -2,
          who: -4,
          bond: 5,
        },
      ],
    }),
  },
  sneeze: {
    who: "peer",
    odds: 0.5,
    weight: 2,
    scene: (c) => ({
      title: "Not hay fever",
      text: `${c.who} has had hay fever since you got ${c.name}. It’s January. ${c.who}’s eyes are like two tomatoes. “I’ve known for ages,” says ${c.who}. “You both looked so pleased with yourselves. I didn’t like to say.”`,
      answers: [
        {
          label: "Buy the tablets, and keep buying them",
          cash: -300,
          line: `They work, mostly. ${c.who} calls ${c.name} “the allergen”. ${c.name} has started answering to it.`,
          mood: 5,
          who: 8,
        },
        {
          label: `Find ${c.name} another home`,
          line: `${c.name} went to a family with a big garden. ${c.who} can breathe. Neither of you’s said anything about the bowl, which is still by the back door.`,
          mood: -12,
          who: 3,
          end: "home",
        },
        {
          label: `Say you’d be sorry to see ${c.who} go`,
          odds: 45,
          line: `${c.who} laughed so hard it turned into sneezing. “Tablets, then,” said ${c.who}.`,
          mood: 6,
          who: 2,
          lose: {
            line: `It was meant to be a joke. ${c.who} went to stay with a sister for nine days. ${c.name} sat by the door for the first two.`,
            mood: -6,
            who: -14,
          },
        },
      ],
    }),
  },
  lap: {
    who: "peer",
    after: { key: "sneeze", years: 3, answers: [0, 2], same: ["pet", "who"] },
    scene: (c) => ({
      title: "Two in the morning",
      text: `You’ve come down for some water. There’s a light on. ${c.who}’s asleep in the chair with ${c.name} tucked under one arm like a hot-water bottle. ${c.who}’s eyes are streaming. ${c.name}’s wearing ${c.who}’s scarf.`,
      answers: [
        {
          label: "Put a blanket over them both",
          line: `“We were discussing something,” said ${c.who}, at breakfast. Nobody’s said what.`,
          mood: 10,
          who: 7,
        },
        {
          label: "Take a picture, for later",
          line: `You’ve won three arguments with it. ${c.who} keeps a copy in a wallet, and thinks you don’t know.`,
          mood: 9,
          who: 3,
        },
      ],
    }),
  },
  word: {
    who: [1, 2],
    odds: 0.8,
    weight: 12,
    scene: (c) => ({
      title: "First word",
      text: `${c.who}’s said a first word. You were both there. You’d been leaning in for weeks, saying your own name, slowly, like somebody teaching a parrot. It was quite clear. It was “${c.name}”.`,
      answers: [
        {
          label: "Write it in the book",
          line: `It says so, with the date. Underneath there’s a smudge, where ${c.name} signed it.`,
          mood: 9,
          who: 4,
          bond: 5,
        },
        {
          label: "Tell everyone it was you",
          line: `Nobody believed it. The second word was “down”, in your voice.`,
          mood: 5,
          who: 2,
        },
      ],
    }),
  },
  frame: {
    kind: "free",
    who: [17, 40],
    after: { key: "word", years: 16, same: ["who"] },
    scene: (c) => {
      const d = was(c, "word");
      return {
        title: "One thing from the house",
        text: `${c.who}’s moving out. You said to take anything, and you meant the saucepans. ${c.who}’s come down with one thing, in a towel. It’s the picture of ${d.name} from the top of the stairs. “I just think that ${d.he}’s mine, a bit,” says ${c.who}.`,
        answers: [
          {
            label: `Say ${d.he} was ${c.who}’s first`,
            line: `There’s a pale square on the wall, where it was. You haven’t put anything over it. It’s quite a good likeness.`,
            mood: 9,
            who: 9,
          },
          {
            label: "Get a copy made, so you’ve both got one",
            cash: -40,
            line: `There was an argument about who’d got the real one. It turns out that it’s on the back. It says “${c.who} and ${d.name}”, in your writing, and there’s jam on it.`,
            mood: 8,
            who: 7,
          },
        ],
      };
    },
  },
  fair: {
    kind: "free",
    who: [4, 7],
    odds: 0.7,
    weight: 6,
    scene: (c) => ({
      title: "Before three o’clock",
      text: `${c.who} won a goldfish at the fair. It’s called Steven. It’s been nine days, and Steven’s on his side. ${c.who}’s at school until three. The pet shop shuts for lunch at one.`,
      answers: [
        {
          label: "Drive to the pet shop",
          cash: -8,
          energy: 5,
          line: "You held the old one up against the tank to match him, and the man didn’t say a word. He’d seen it before. He gave you a card with a stamp on it.",
          mood: 2,
        },
        {
          label: `Tell ${c.who} the truth`,
          line: `${c.who} asked what happens, and where, and if Steven had known. You did your best. You were asked to draw it. It’s quite a hard thing to draw.`,
          mood: 1,
          who: 6,
        },
      ],
    }),
  },
  steven: {
    kind: "free",
    who: [17, 60],
    after: { key: "fair", years: 13, answers: [0], same: ["who"] },
    scene: (c) => ({
      title: "Nine Stevens",
      text: `“There were nine,” says ${c.who}, out of nowhere, over the washing-up. “Stevens. He’d get smaller. I used to count his spots.” You say that you only ever bought seven. ${c.who} dries a plate for a long time.`,
      answers: [
        {
          label: "Ask about the other two",
          line: `“You’d had a hard week,” said ${c.who}. “I didn’t want you to have to find him.” ${c.who} had been six, and had gone on the bus.`,
          mood: 14,
          who: 10,
        },
        {
          label: "Say you don’t know what anybody’s talking about",
          line: `“No,” said ${c.who}. “He had a lovely long life.” You both had to go and stand in the garden.`,
          mood: 10,
          who: 7,
        },
      ],
    }),
  },
  contract: {
    kind: "none",
    who: [7, 12],
    odds: 0.7,
    weight: 8,
    scene: (c) => ({
      title: "The undersigned",
      text: `${c.who} wants a dog, and has drawn up a contract. There are four clauses. The dog will be walked every day by ${c.who}, “even if it is raining or there is something on”. There’s a dotted line for you, and a witness, who’s a bear.`,
      answers: [
        {
          label: "Sign it, and go to the shelter",
          cash: -220,
          energy: 20,
          line: "You signed. The bear signed. You came home with a dog, and it was walked twice a day, in all weathers, until nearly the end of the month.",
          mood: 9,
          who: 9,
          do: () => void adopt(c.s, "dog"),
        },
        {
          label: "Ask for changes to clause two",
          line: `It went to three drafts. ${c.who} lost interest at the word “heretofore”. You’ve still got the contract. It’s very well laid out.`,
          mood: 2,
          who: -2,
        },
      ],
    }),
  },
  owed: {
    kind: "free",
    who: [22, 60],
    after: { key: "contract", years: 15, answers: [0], same: ["who"] },
    scene: (c) => {
      // The dog came home the day it was signed.
      const signed = did(c.q, "contract")!.age;
      const { name } = ctx(
        c.s,
        c.s.pets!.find((p) => p.arrival === signed),
      );
      return {
        title: "Clause two",
        text: `${c.who}’s found the contract in a drawer. ${c.who}’s worked it out, allowing for leap years and the week with the broken arm. You did four thousand, one hundred and six walks with ${name} that were ${c.who}’s. ${c.who}’s at the door at six in the morning, in boots.`,
        answers: [
          {
            label: "Get your coat",
            fit: 4,
            energy: 5,
            line: `There wasn’t a dog, some days. You went anyway. ${c.who} comes when it’s raining, mostly, because that was the clause.`,
            mood: 14,
            who: 12,
          },
          {
            label: "Say you never minded",
            line: `“I know,” said ${c.who}. “You used to sing.” You hadn’t known that anybody was awake.`,
            mood: 11,
            who: 9,
          },
        ],
      };
    },
  },
  weekend: {
    kind: "none",
    odds: 0.8,
    when: (c) => lost(c.s) > 0 && c.s.age < 84,
    scene: (c) => {
      const { friend } = c.s.people;
      const gap = c.s.age - ended(c.pet);
      const kind = c.dog ? "dog" : "cat";
      const take: Answer = {
        label: "Just for the weekend",
        energy: 20,
        line: "",
        mood: 9,
        do: () => {
          const name = adopt(c.s, kind);
          c.s.log.at(-1)!.text =
            `It was just for the weekend. By Sunday night the ${kind} was called ${name}, and was asleep on ${c.name}’s blanket. Nobody’s mentioned the weekend since.`;
        },
      };
      return {
        title: "Just for the weekend",
        text: `It’s been ${spell(gap)} since ${c.name}. You’ve told everybody that you’re not having another one. You’ve been quite firm. ${friend.name} is on the step with something moving about in a coat. “It’s just for the weekend,” says ${friend.name}.`,
        answers: [
          take,
          {
            label: "Say you can’t do it again",
            line: `${friend.name} didn’t argue. The coat went home. You stood in the kitchen and listened to it being quiet.`,
            mood: -3,
          },
        ],
      };
    },
  },
  ashes: {
    kind: "free",
    odds: 0.35,
    after: { key: "goodbye", years: 2 },
    when: (c) => mourned(c, "goodbye") > 1 && !did(c.q, "order"),
    scene: (c) => {
      const d = was(c, "goodbye");
      return {
        title: "The wrong box",
        text: `${d.name}’s on the shelf, in a box. You say goodnight to it. Today you dusted it properly, and turned it over, and read the label. It says, “Lord Nelson. Rabbit.”`,
        answers: [
          {
            label: "Ring the number on the label",
            energy: 5,
            line: `You met her halfway, in a car park, and swapped. She’d been saying goodnight to ${d.name} for ${spell(mourned(c, "goodbye"))}. “${up(d.he)} was a very good listener,” she said. You said the same about the rabbit.`,
            mood: 9,
          },
          {
            label: "Put it back how it was",
            line: `You’ve got used to him. You still say, “Goodnight, ${d.name}.” Then, because it’s only polite, “Goodnight, Lord Nelson.”`,
            mood: 6,
          },
        ],
      };
    },
  },
  smoke: {
    odds: 0.4,
    min: 2,
    scene: (c) => ({
      title: "Ten to four",
      text: `${c.name}’s standing on your chest. It’s ten to four in the morning. ${up(c.he)}’s never done this. ${up(c.he)}’s making a noise you haven’t heard before, and then looking at the door, and then making it again.`,
      answers: [
        {
          label: "Get up",
          line: `It was the wire behind the fridge. It had got as far as the curtain. You put it out with the washing-up bowl, and then sat on the stairs with ${c.name} and shook.`,
          mood: 3,
          bond: 20,
        },
        {
          label: `Tell ${c.him} to go back to sleep`,
          odds: 35,
          line: `${up(c.he)} bit you, quite hard, on the ear. That did it. You were in time. You’ve got a small scar, and you tell people about it at parties.`,
          mood: 2,
          bond: 15,
          lose: {
            line: `You woke up to the alarm. Everybody got out. ${c.name} went back in to check, and then came out again, last, like a captain. The kitchen was insured. It was three months before anybody slept.`,
            mood: -12,
            bond: 20,
          },
        },
      ],
    }),
  },
  slipper: {
    soon: true,
    when: (c) => !!c.pet.old,
    scene: (c) => ({
      title: "“Quiet”",
      text: `The only thing that anybody had written on ${c.name}’s form was “quiet”. It’s been a year. Today ${c.he} got up, went out, came back with one of your slippers, put it down, and stood well back to see what you’d do.`,
      answers: [
        {
          label: `Throw it`,
          line: `${c.name} ran. You hadn’t known there was a run in there. ${up(c.he)} brought it back eleven times, and then slept for two days, smiling.`,
          mood: 11,
          bond: 20,
        },
        {
          label: "Say thank you, and put it on",
          line: `${up(c.he)} watched you walk about in it. Then ${c.he} went and got the other one.`,
          mood: 10,
          bond: 20,
        },
      ],
    }),
  },
  farm: {
    kind: "free",
    odds: 0.4,
    when: (c) => c.s.age >= 26 && c.s.age <= 60,
    scene: (c) => {
      const { name } = c.s.people.friend;
      return {
        title: "A farm",
        text: `When ${name} was six, the family dog went to live on a farm. ${name} worked out what that meant at eleven, in the middle of a maths lesson. Today there’s a card from a farm. It’s got a paw print on it. It says, “We’ve been trying to find you.”`,
        answers: [
          {
            label: `Drive ${name} there`,
            energy: 15,
            line: `It was all true. There was a grave under an apple tree, with the right name on it. The dog had lived to be nineteen. There were photographs, with sheep. ${name} rang home from the gate, and couldn’t speak.`,
            mood: 12,
            friend: 12,
          },
          {
            label: `Tell ${name} it’ll be somebody selling something`,
            line: `${name} put it in the bin, and then took it out again. It’s on the fridge. ${name} hasn’t been, and hasn’t rung, and looks at it.`,
            mood: -3,
            friend: -3,
          },
        ],
      };
    },
  },
  kennel: {
    kind: "any",
    odds: 0.7,
    when: (c) => c.s.pets!.length >= 3,
    scene: (c) => ({
      title: "Number six",
      text: `You’ve had ${count(c.s.pets!.length)} from the shelter now. They’ve painted your name over pen number six. It’s for the ones who don’t like people. They wondered if you’d come and sit in it on Saturdays, and not look at anybody.`,
      answers: [
        {
          label: "Take a book",
          energy: 10,
          line: `You read aloud, to the wall. It took one of them five Saturdays to put a nose through the back of your jumper. You didn’t turn round. You lost your place.`,
          mood: 12,
        },
        {
          label: "Send a blanket instead",
          owe: true,
          cash: -60,
          line: "They sent a picture of somebody asleep on it, facing away.",
          mood: 4,
        },
      ],
    }),
  },
  promise: {
    soon: true,
    when: (c) => c.s.age >= 72,
    scene: (c) => {
      const grown = kids(c.s).find((k) => k.age >= 20);
      const { friend } = c.s.people;
      return {
        title: `Who’d have ${c.him}`,
        text: `You’ve been lying awake doing a sum. It’s ${c.name}’s age, and yours, and it doesn’t always come out right. Somebody ought to know about the medicine, and the thing with the hoover, and that it has to be the blue bowl.`,
        answers: [
          grown
            ? {
                label: `Ask ${grown.name}`,
                line: `“I’d already assumed,” said ${grown.name}. “I’ve got a blue bowl.”`,
                mood: 8,
                do: () => (c.q.heir = grown.name),
              }
            : {
                label: `Ask ${friend.name}`,
                line: `“Obviously,” said ${friend.name}, and then, after a bit, “What thing with the hoover?”`,
                mood: 8,
                friend: 4,
                do: () => (c.q.heir = friend.name),
              },
          {
            label: "Ask the vet",
            line: `${up(vet(c))} wrote it on ${c.name}’s card in ink. She said that she’d had nine promised to her, and had hardly ever been let down.`,
            mood: 6,
            do: () => (c.q.heir = "the vet"),
          },
          {
            label: "Leave it. You’ll see each other out",
            line: `You shook on it. ${bondOf(c.pet) >= 55 ? `${c.name} held on for longer than you did.` : `${c.name} was looking at something else.`}`,
            mood: 3,
          },
        ],
      };
    },
  },
};
