import { companion } from "../pets";
import type { Scene } from "./scenes";
import { died, spell, up, was } from "./state";

// A cat has a life of its own, and you hear about it from other people.
export const cats: Record<string, Scene> = {
  collar: {
    kind: "cat",
    odds: 0.65,
    scene: (c) => ({
      title: "A note in the collar",
      text: `There’s a bit of paper folded into ${c.name}’s collar. “Does this cat belong to anyone?” it says, in very neat writing. “${up(c.he)} has breakfast with me. I call ${c.him} Reginald. I hope that’s all right.”`,
      answers: [
        {
          label: `Write back that ${c.he}’s called ${c.name}`,
          line: `The answer came the next day. “I asked ${c.him}, and ${c.he} says both are fine.” It was signed Mrs Ibbotson, with no address.`,
          mood: 6,
        },
        {
          label: `Write back as ${c.name}`,
          line: `“Dear Madam, I have never been fed,” you put. There was a sardine in the collar by teatime, in foil, and a note that said, “I knew it.”`,
          mood: 8,
        },
      ],
    }),
  },
  hip: {
    kind: "cat",
    after: { key: "collar", years: 3, same: ["pet"] },
    scene: (c) => ({
      title: "Breakfast at home",
      text: `The notes have gone back and forth for three years. You know about her sister, her knees and the man at number nine. Today’s says, “Reginald will have to have breakfast at home for a while. I’m going in for my hip.” She’s still never said where she lives.`,
      answers: [
        {
          label: `Follow ${c.him}`,
          energy: 10,
          line: `It took four gardens and a shed. It was the yellow door you walk past every day. You did her plants and her post, and when she came home the kettle was on. “You’re taller than your writing,” she said.`,
          mood: 11,
        },
        {
          label: "Put a get-well card in the collar",
          line: `It was the smallest card in the shop, and it still dragged. ${c.name} delivered it. You know that because ${c.he} came home with the envelope.`,
          mood: 5,
        },
      ],
    }),
  },
  armchair: {
    kind: "free",
    after: { key: "hip", years: 5 },
    scene: (c) => {
      const d = was(c, "collar");
      const gone = companion(c.s)?.pet !== d.pet;
      return {
        title: "To Reginald",
        text: `There’s a letter from a solicitor, addressed to Reginald. Mrs Ibbotson’s died, at ninety. She’s left ${d.him} her armchair. ${gone ? `${d.name}’s been gone a while. You’d never found the right way to put it in a note.` : `${d.name}’s sitting on the envelope.`}`,
        answers: [
          {
            label: "Go and fetch the chair",
            cash: -60,
            energy: 5,
            line: `There was a dip in the middle, exactly the size of ${d.him}. Down the side you found every note you’d ever written, in order, with a peg on them.`,
            mood: 10,
          },
          {
            label: "Let it go to the sale",
            line: "A young couple bought it. They rang to ask whose notes they were. You said they were the cat’s.",
            mood: 3,
          },
        ],
      };
    },
  },
  salad: {
    kind: "cat",
    odds: 0.5,
    scene: (c) => ({
      title: "Four million people",
      text: `You put up one picture, of ${c.name} looking at a salad. Four million people have seen it. Somebody’s had it tattooed. A firm that makes indigestion tablets would like to talk about ${c.his} face.`,
      answers: [
        {
          label: "Sell them the face",
          cash: 6000,
          line: `It’s on the packet, next to the word “Trapped?” ${c.name}’s never been given a free one.`,
          mood: 4,
        },
        {
          label: "Sell the mugs yourself",
          cash: -800,
          odds: 50,
          line: "You sold nine hundred, mostly to one woman in Hull. You came out well ahead, and you’ve got a mug.",
          mood: 7,
          win: 3200,
          lose: {
            line: "By the time they came it was a goose that everybody liked. You’ve got four hundred and eleven mugs.",
            mood: -3,
          },
        },
        {
          label: `It’s ${c.his} face. Say no`,
          line: `They used a different cat. It’s good, but you can tell it’s acting.`,
          mood: 3,
          bond: 5,
        },
      ],
    }),
  },
  bus: {
    kind: "free",
    after: { key: "salad", years: 6, answers: [0] },
    when: (c) => died(was(c, "salad").pet, c.s.age),
    scene: (c) => {
      const d = was(c, "salad");
      const since = c.s.age - d.pet.lastYear;
      return {
        title: "The number nine",
        text: `They’ve brought the old advert back. You’re at the stop in the rain, and the number nine comes round the corner with ${d.name} on the side of it, eight feet wide, looking at you. ${since ? `It’s been ${spell(since)}.` : "It’s only been since the spring."}`,
        answers: [
          {
            label: "Get on",
            line: "You sat on that side. You went to the end of the line and back. The driver didn’t ask, and didn’t charge you for the second half.",
            mood: 8,
          },
          {
            label: "Wait for the next one",
            line: "The next one had it on as well. So did the one after. In the end you had to laugh, and then you had to blow your nose.",
            mood: 6,
          },
        ],
      };
    },
  },
  lorry: {
    kind: "cat",
    odds: 0.5,
    scene: (c) => ({
      title: "A sideboard, two lamps",
      text: `The removal men who did next door have rung from four hundred miles away. They’ve just opened the lorry. There’s a sideboard, two lamps and ${c.name}. “${up(c.he)}’s all right,” says the man. “${up(c.he)}’s had my lunch.”`,
      answers: [
        {
          label: `Drive up and get ${c.him}`,
          energy: 20,
          cash: -180,
          line: `${c.name} came out of their kitchen as if you were early. ${up(c.he)} sang all the way home, the same note, for seven hours. You’ve never been so happy and so sorry.`,
          mood: 7,
          bond: 15,
        },
        {
          label: "Pay a courier",
          cash: -420,
          owe: true,
          line: `${c.name} came home in a box marked “This way up”. ${up(c.he)} was the other way up, and didn’t speak to you until Thursday.`,
          mood: 3,
          bond: -5,
        },
      ],
    }),
  },
  pigeon: {
    kind: "cat",
    odds: 0.5,
    scene: (c) => ({
      title: "In the bath",
      text: `${c.name}’s brought you something, and put it in the bath. It’s a pigeon. It’s perfectly well, and furious. There’s a ring on its leg with a phone number. The man who answers says it’s worth more than your car.`,
      answers: [
        {
          label: "Hold on to it until he gets here",
          energy: 10,
          odds: 65,
          line: "You sat on the edge of the bath for two hours with the door shut, keeping it calm. He cried when he saw it. He gave you $500, and he gave the cat a look.",
          mood: 7,
          win: 500,
          lose: {
            line: "It went out through a window that you’d have said was shut. He found it at home, before him, on the roof. It had won.",
            mood: 4,
          },
        },
        {
          label: "Open the window",
          line: `It went home. ${c.name} watched it go and then looked at you, like somebody whose cheque’s been handed back.`,
          mood: 3,
          bond: -3,
        },
      ],
    }),
  },
  wall: {
    kind: "cat",
    odds: 0.5,
    scene: (c) => ({
      title: "Nine o’clock",
      text: `Every night at nine, ${c.name} sits down in front of the same bit of the hall wall and looks at it. ${up(c.he)} looks at it for an hour. It’s just a wall. You’ve put your ear to it.`,
      answers: [
        {
          label: "Knock a hole in it",
          cash: -300,
          odds: 50,
          line: "There was a pipe, and behind the pipe there was a wet beam with a mushroom on it the size of a hat. “Another month,” said the plumber, “and you’d have had the bath in here.”",
          mood: 7,
          bond: 5,
          lose: {
            line: `There was nothing there at all. ${c.name} looked at the hole, and then at you, and the next night ${c.he} started on the opposite wall.`,
            mood: 2,
          },
        },
        {
          label: "Bring a chair, and look at it too",
          line: "You were sceptical until about half past. It’s a good wall. You go most nights.",
          mood: 7,
          bond: 10,
        },
      ],
    }),
  },
  loot: {
    kind: "cat",
    odds: 0.55,
    scene: (c) => ({
      title: "The proceeds",
      text: `You’ve found where ${c.name} puts things. It’s behind the water tank. There are eleven gloves, a child’s trumpet, a hearing aid, most of a chicken, and somebody’s good underwear, twice.`,
      answers: [
        {
          label: "Put it all on a table in the street, with a sign",
          line: "Everybody came. Two things were claimed by the wrong person. You saw it happen, and you’ve said nothing, and you think about it a lot.",
          mood: 8,
        },
        {
          label: "Put it all back at night",
          energy: 10,
          line: `You were seen going over a wall with a trumpet. They blame you for all of it now. ${c.name} sat on the gatepost and watched the police come.`,
          mood: 2,
        },
      ],
    }),
  },
};
