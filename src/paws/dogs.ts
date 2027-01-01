import { bondOf, companion } from "../pets";

import type { Scene } from "./scenes";
import { died, did, spell, up, vet, was, type Ctx } from "./state";

const fine = 900,
  reward = 100;
const pct = (n: number) => Math.round(Math.min(90, Math.max(10, n)));
// A dog that’s been to school and likes you is more likely to do what you ask.
const heeds = (c: Ctx, base: number) =>
  pct(base + bondOf(c.pet) / 4 + (c.pet.taught ?? 0) * 10);
const truffle = (c: Ctx) => (did(c.q, "park", 0) ? "Ruddle" : "Truffle’s dad");

// Out of the house, where a dog makes you known to people.
export const dogs: Record<string, Scene> = {
  bang: {
    kind: "dog",
    odds: 0.5,
    scene: (c) => ({
      title: "Fireworks",
      text: `Somebody’s let off a rocket in the middle of October. The gate’s open. You’re standing in the road in your socks, and ${c.name}’s already past the end of it.`,
      answers: [
        {
          label: "Look all night",
          energy: 25,
          odds: heeds(c, 45),
          line: `You found ${c.him} at five in the morning, at the bus stop, third in the queue.`,
          mood: 10,
          bond: 15,
          lose: {
            line: `You walked until the milk came. You rang everybody. For a month you left the back light on. ${c.name} didn’t come home.`,
            mood: -18,
            end: "lost",
          },
        },
        {
          label: "Put up posters",
          cash: -reward,
          odds: pct(heeds(c, 45) - 15),
          line: `A woman rang on the third day. ${c.name} had been sleeping in her shed and eating with her hens. ${up(c.he)} seemed sorry to leave.`,
          mood: 6,
          lose: {
            line: `Nobody rang but a man who’d seen a fox. You took the posters down in the spring, when the sun had got to the picture.`,
            mood: -18,
            end: "lost",
          },
        },
        {
          label: "Leave the gate open and the light on",
          odds: pct(heeds(c, 45) - 25),
          line: `At breakfast ${c.he} was on the mat, soaked through, as though you’d been the one who was out.`,
          mood: 6,
          lose: {
            line: `The light stayed on until the bulb went. ${c.name} didn’t come home.`,
            mood: -20,
            end: "lost",
          },
        },
      ],
    }),
  },
  found: {
    kind: "free",
    after: { key: "bang", years: 3, won: false },
    when: (c) => was(c, "bang").pet.lastYear > c.s.age,
    scene: (c) => {
      const d = was(c, "bang");
      const free = !companion(c.s) && c.s.pets!.at(-1) === d.pet;
      return {
        title: "This is Sandwich",
        text: `It’s ${d.name}. ${up(d.he)}’s outside a baker’s two towns away, and ${d.he}’s fatter. A girl of about eight has the lead. “This is Sandwich,” she says. “${up(d.he)} came in the night.” ${d.name}’s looking at you, and the tail’s started.`,
        answers: [
          {
            label: "Say hello to Sandwich",
            line: `“${up(d.he)} likes you,” she said. You said ${d.he} looked like a dog who’d like everybody. ${up(d.he)} watched you all the way to the corner.`,
            mood: 4,
          },
          free
            ? {
                label: `Tell her mother whose dog ${d.he} is`,
                line: `${d.name} came home that afternoon. Nobody enjoyed it. At Christmas there was a card, addressed to Sandwich, with a biscuit in it.`,
                mood: 2,
                do: () => {
                  delete d.pet.rehomed;
                  delete d.pet.left;
                },
              }
            : {
                label: `Tell her mother whose dog ${d.he} is`,
                line: `Her mother went white, and offered. You both looked at the girl. You said you’d only wanted to know ${d.he} was all right.`,
                mood: 6,
              },
        ],
      };
    },
  },
  sandwich: {
    kind: "free",
    after: { key: "found", years: 8, answers: [0] },
    scene: (c) => {
      const d = was(c, "bang");
      return {
        title: "The inside of the collar",
        text: `There’s a girl of sixteen at the door. She’s got ${d.name}’s collar. ${up(d.he)} died in March, she says, asleep, on her feet. “Your number was on the inside. I found it the first day. I was eight. I put it on back to front and didn’t tell anyone.”`,
        answers: [
          {
            label: "Say you knew where the dog was",
            line: `She thought about it. “The baker’s,” she said. Then she sat down on your step and told you all eight years, in order.`,
            mood: 10,
          },
          {
            label: "Take the collar, and thank her",
            line: `You’ve got it on the hook. You turned it the right way round, and then you turned it back.`,
            mood: 4,
          },
        ],
      };
    },
  },
  bite: {
    kind: "dog",
    odds: 0.4,
    scene: (c) => ({
      title: "Two stitches",
      text: `${c.name}’s bitten the man who reads the meter. It’s two stitches. “${up(c.he)}’s never done that before,” you say, and the man says that everybody says that. He didn’t see which house it came from.`,
      answers: [
        {
          label: "Say it was yours, and pay",
          cash: -fine,
          owe: true,
          line: `He was decent about it. He reads your meter from the gate now, with binoculars.`,
          mood: -2,
        },
        {
          label: "Say there’s another dog like that in the road",
          line: `There isn’t. He wrote it down anyway. ${c.name} sat next to you, looking like somebody’s alibi.`,
          mood: -6,
        },
      ],
    }),
  },
  again: {
    kind: "dog",
    after: { key: "bite", years: 2, same: ["pet"] },
    when: (c) => !(did(c.q, "bite", 0) && (c.pet.taught ?? 0) > 1),
    scene: (c) => {
      const owned = !!did(c.q, "bite", 0);
      return {
        title: "There’s a form",
        text: `It was a child’s hand this time, through the gate. She’ll be all right. A woman from the council has come with a folder. ${owned ? "“You were straight with us before,” she says. “That’ll count for something.”" : "The man who reads the meter’s in it. So is what you told him."} ${c.name}’s brought her a toy.`,
        answers: [
          {
            label: `Fight to keep ${c.him}`,
            cash: -2000,
            owe: true,
            odds: pct((owned ? 50 : 20) + (c.pet.taught ?? 0) * 15),
            line: `${c.name} can stay, on a lead, in a muzzle, behind two gates. People cross the road. ${up(c.he)} thinks they’re making room.`,
            mood: -2,
            bond: 5,
            lose: {
              line: `They gave you until Friday. You went in with ${c.him}, so that it wouldn’t be with a stranger. You still come home the long way, past nobody’s gate.`,
              mood: -25,
              end: "court",
            },
          },
          {
            label: "Sign the form",
            line: `You went in with ${c.him}. ${up(c.he)} gave a paw without being asked. You’d been trying to teach ${c.him} that for years.`,
            mood: -22,
            end: "court",
          },
        ],
      };
    },
  },
  shoes: {
    kind: "dog",
    odds: 0.5,
    scene: (c) => ({
      title: "Nine shoes",
      text: `${c.name} has been bringing home shoes. You thought it was one shoe. There are nine, behind the boiler. They’re all left shoes, they’re all size eleven, and none of them has been worn.`,
      answers: [
        {
          label: `Follow ${c.him}`,
          energy: 10,
          line: `${up(c.he)} took you to a back step on Mill Lane. A man with one leg came to the door. He’d been putting them out for the bin for years. “They only sell them in pairs,” he said.`,
          mood: 8,
        },
        {
          label: "Shut the cupboard",
          line: "There are fourteen now. You’ve started looking at people’s feet.",
          mood: 3,
        },
      ],
    }),
  },
  right: {
    kind: "free",
    after: { key: "shoes", years: 5, answers: [0] },
    scene: (c) => {
      const d = was(c, "shoes");
      const gone = died(d.pet, c.s.age);
      return {
        title: "One right shoe",
        text: `A parcel’s come from a solicitor. It’s a right shoe, size eleven, very old and very well polished. There’s a label on it, in a shaky hand. “For the dog. So ${d.he} can have the set.”`,
        answers: [
          {
            label: gone ? "Put it with the other nine" : `Give it to ${d.name}`,
            line: gone
              ? `You’d kept them. You hadn’t told anybody you’d kept them. It went at the end of the row.`
              : `${d.name} carried it round the house until it got dark, and wouldn’t be told where to put it.`,
            mood: 8,
          },
          {
            label: "Go to the service",
            energy: 10,
            line: `There were six people there. You said you’d known him through the dog. “Oh,” said his sister, “you’re the shoes.”`,
            mood: 10,
          },
        ],
      };
    },
  },
  ballot: {
    kind: "dog",
    odds: 0.45,
    min: 2,
    scene: (c) => ({
      title: "Three hundred names",
      text: `The town’s fallen out over the bypass, and nobody will vote for either of them. Somebody’s put ${c.name} down for mayor as a joke. Three hundred and twelve people have signed it. There’s nothing in the rules. They’ve looked.`,
      answers: [
        {
          label: `Let ${c.him} stand`,
          energy: 10,
          odds: 60,
          line: `${c.name} won by forty-one votes, and slept through the count, which people said showed confidence.`,
          mood: 12,
          lose: {
            line: `${c.name} lost by nine after a recount, and was the only one of the three to shake hands.`,
            mood: 6,
          },
        },
        {
          label: `Take ${c.his} name off it`,
          line: `You said it wasn’t fair on ${c.him}. They got the man with the hedge. You’ve thought about that.`,
          mood: -1,
        },
      ],
    }),
  },
  ham: {
    kind: "dog",
    after: { key: "ballot", years: 1, answers: [0], won: true, same: ["pet"] },
    scene: (c) => ({
      title: "The ham",
      text: `${c.name}’s first year as mayor has gone well. ${up(c.he)}’s opened a bridge and not spoken. But the bypass people have sent a ham, and the paper’s calling it a bribe. ${c.name}’s eaten the evidence.`,
      answers: [
        {
          label: "Call a meeting, and let people ask",
          energy: 10,
          odds: heeds(c, 45),
          line: `Somebody shouted, “Did you take the ham?” ${c.name} looked at the floor for so long that the whole room forgave ${c.him}. There’s still no bypass.`,
          mood: 12,
          lose: {
            line: `Somebody had brought another ham, to see. It was over in four seconds. ${c.name} stood down on Monday, to spend more time in the garden.`,
            mood: 4,
          },
        },
        {
          label: `Have ${c.him} stand down`,
          line: `${c.name} left with ${c.his} head up and a whole town waving. Nobody’s left that job like it before or since.`,
          mood: 6,
        },
      ],
    }),
  },
  bust: {
    kind: "free",
    after: { key: "ham", years: 10 },
    scene: (c) => {
      const d = was(c, "ballot");
      return {
        title: "In bronze",
        text: `They’ve put up a statue of ${d.name} outside the library. ${died(d.pet, c.s.age) ? "It’s a good likeness, if you stand to the left." : "You took the real one to see it. There was a growl."} They’ve got the ears wrong. It’s the only statue in town that nobody’s ever put a traffic cone on.`,
        answers: [
          {
            label: "Ask them to put the ears right",
            cash: -400,
            line: "A man came with a blowtorch and a photograph. He’d voted, he said, both times. You hadn’t known there’d been a second time.",
            mood: 10,
          },
          {
            label: "Sit with it for a bit",
            line: "The nose has gone shiny, where people touch it on the way to work. You had a go. It was cold, which was right.",
            mood: 10,
          },
        ],
      };
    },
  },
  likeness: {
    kind: "dog",
    odds: 0.5,
    scene: (c) => ({
      title: "Most Like Its Owner",
      text: `It’s the dog show on the green. They’re short of entries for Most Like Its Owner. The judge has looked at ${c.name}, and looked at you, and put down her pen.`,
      answers: [
        {
          label: "Go in for it",
          odds: 65,
          line: `You won. There’s a rosette. You’ve caught yourself in a few windows since, and tilted your head.`,
          mood: 7,
          lose: {
            line: `You lost to a woman with a whippet. She took it very well. They both did, in exactly the same way.`,
            mood: 3,
          },
        },
        {
          label: "Go in for the obedience instead",
          energy: 5,
          odds: heeds(c, 15),
          line: `${c.name} did all nine things, in order, and then did a tenth that nobody had asked for. It’s on the mantelpiece.`,
          mood: 9,
          bond: 5,
          lose: {
            line: `${c.name} did one thing, on the judge’s bag. You were asked to leave by the gate, and not across the ring.`,
            mood: 1,
          },
        },
      ],
    }),
  },
  cup: {
    kind: "dog",
    odds: 0.5,
    scene: (c) => ({
      title: "Last ball",
      text: `It’s the last ball of the village final. They need four. It’s been hit, and it’s been stopped, and ${c.name}’s got it. ${up(c.he)}’s sitting a yard inside the rope with the ball in ${c.his} mouth. Both teams are looking at you.`,
      answers: [
        {
          label: "Shout “Drop it”",
          odds: heeds(c, 15),
          line: `${c.name} got up, walked over the rope, and dropped it. The umpires looked it up. It was four. You can’t buy a drink in one village, and you can’t go into the other.`,
          mood: 11,
          bond: 5,
          lose: {
            line: `${up(c.he)} took it as the start of a game. They ran nineteen. It’s in the record books, with a note.`,
            mood: 7,
          },
        },
        {
          label: "Look at somebody else, as if it’s their dog",
          line: "It nearly worked. Then a child shouted your name and the dog’s, in full.",
          mood: 2,
        },
      ],
    }),
  },
  park: {
    kind: "dog",
    odds: 0.6,
    scene: (c) => ({
      title: "Truffle’s dad",
      text: `There’s a man in the park at seven every morning with a dog called Truffle. You’ve talked every day for a year, about the dogs. You’re “${c.name}’s lot”. He’s “Truffle’s dad”. It’s got a bit late to ask his name.`,
      answers: [
        {
          label: "Ask him anyway",
          line: "“Ruddle,” he said. He’d been wondering about yours too. You shook hands, and went straight back to the dogs.",
          mood: 5,
        },
        {
          label: "Leave it as it is",
          line: "“Morning,” said Truffle’s dad. “Morning,” you said. It was a good one, too.",
          mood: 3,
        },
      ],
    }),
  },
  nine: {
    kind: "free",
    after: { key: "park", years: 4 },
    scene: (c) => {
      const asked = !!did(c.q, "park", 0);
      return {
        title: "Nobody at seven",
        text: `${truffle(c)} hasn’t been in the park since Sunday. It’s Wednesday. ${asked ? "There’s only one Ruddle in the book, on Cooper Street." : "You’ve seen him most mornings for five years. All you know about him is the dog."}`,
        answers: [
          {
            label: asked ? "Go round" : "Knock on doors, and ask for Truffle",
            energy: asked ? 10 : 20,
            ...(asked
              ? {}
              : {
                  odds: 55,
                  lose: {
                    line: "It took you eleven days to find the right house. A woman was emptying it. “He kept asking for somebody,” she said, “at the end. But he only knew the name of the dog.” She told you which dog.",
                    mood: -18,
                  },
                }),
            line: "He was on the kitchen floor. He’d been there since the Sunday night. Truffle was lying along the length of him, to keep him warm, and wouldn’t get up until the ambulance men had said please.",
            mood: 8,
          },
          {
            label: "He’ll be on holiday",
            line: "On Friday there was a picture of Truffle on the shelter’s board. Under “Owner” somebody had put “Deceased”, and under “Name” they’d put a question mark.",
            mood: -14,
          },
        ],
      };
    },
  },
  ducks: {
    kind: "free",
    after: { key: "nine", years: 2, answers: [0] },
    when: (c) => did(c.q, "nine")!.won !== false,
    scene: () => ({
      title: "Page three is ducks",
      text: "Ruddle can’t do the hill any more. He wants to know if you’d take Truffle out in the mornings. He’s written it all down. It’s four pages, and page three’s about ducks.",
      answers: [
        {
          label: "Take Truffle as well",
          energy: 10,
          fit: 4,
          line: "You tell him about it after, over the gate. He likes to know who was there, and what they smelled of.",
          mood: 9,
        },
        {
          label: "Pay somebody to do it properly",
          owe: true,
          cash: -300,
          line: "She was very good. She sent him a map every day of where they’d been. He said it wasn’t the same as being told.",
          mood: 2,
        },
      ],
    }),
  },
  row: {
    kind: "free",
    after: { key: "ducks", years: 5 },
    scene: (c) => {
      const d = was(c, "park");
      return {
        title: "Nineteen dogs",
        text: `Ruddle’s died. There are twenty-three people at the funeral, and nineteen dogs. None of you knows anybody’s name. You go along the row. Hector’s mum. Toffee’s boys. Big Steve, who’s a spaniel. “And you’re ${d.name}’s lot,” they say. Somebody ought to say something.`,
        answers: [
          {
            label: "Stand up and say something",
            line: "You said he’d been there at seven every morning, whatever the weather, and that you’d never once asked him how he was, and he’d never once not told you. A dog barked. It was the right length for a speech.",
            mood: 12,
          },
          {
            label: "Take everybody to the park",
            energy: 5,
            line: "You went at seven the next morning. All of you did. Nobody had said to. Somebody had brought Truffle, and Truffle did the ducks.",
            mood: 12,
          },
        ],
      };
    },
  },
  chip: {
    kind: "any",
    odds: 0.3,
    scene: (c) => ({
      title: "The scanner",
      text: `${up(vet(c))}’s run the scanner over ${c.name}’s neck for something else, and it’s beeped. She reads it twice. It says ${c.name}’s called Duke. It says ${c.he} was lost ${spell(c.years + 1)} ago, and there’s a telephone number.`,
      answers: [
        {
          label: "Ring the number",
          odds: 60,
          line: `A man answered. He asked if Duke still did the thing with the ear. He was quiet for a bit, and then he asked if you’d mind keeping ${c.him}, and if you’d mind him having a picture.`,
          mood: 10,
          bond: 5,
          lose: {
            line: `He drove through the night. ${c.name} heard the van before you did. You’d never seen ${c.him} run like that. You were glad, and it was a long evening.`,
            mood: -14,
            end: "owner",
          },
        },
        {
          label: `Ask ${vet(c)} to try it again`,
          line: `${up(vet(c))} looked at you for a while. Then she held it a little further away. “Must be faulty,” she said. Neither of you’s mentioned it since.`,
          mood: -4,
        },
      ],
    }),
  },
  poster: {
    kind: "free",
    after: { key: "chip", years: 6, answers: [1] },
    scene: (c) => {
      const d = was(c, "chip");
      const here = companion(c.s)?.pet === d.pet;
      return {
        title: "In the window of a garage",
        text: `You’ve stopped for petrol a long way from home. There’s a poster in the window, gone blue with the sun. It’s ${d.name}, much younger. “Duke. Still looking.” Somebody’s been back to write the “still”.`,
        answers: [
          {
            label: "Ring him now",
            line: here
              ? `You told him all of it. He came on the Sunday. He sat on your floor with ${d.name} across his legs for three hours, and went home on his own. “${up(d.he)}’s yours,” he said. “But you should have rung.”`
              : `You told him all of it. He didn’t shout. He asked what ${d.he}’d been like. You were in that garage until they turned the lights off.`,
            mood: 4,
          },
          {
            label: "Take the poster down",
            line: "You told yourself that it was kinder. It’s in the glove box. You’ve sold that car, and it’s in the glove box of this one.",
            mood: -12,
          },
        ],
      };
    },
  },
};
