import type { Scene } from "./scenes";
import {
  ago,
  count,
  did,
  hasShell,
  kids,
  she,
  shellAge,
  up,
  vet,
  type Ctx,
} from "./state";

const who = (c: Ctx) =>
  she(c.q)
    ? { he: "she", him: "her", his: "her", He: "She" }
    : { he: "he", him: "him", his: "his", He: "He" };

// He was here before you, and he’ll be here after.
export const shell: Record<string, Scene> = {
  shell: {
    kind: "free",
    odds: 0.55,
    when: (c) => c.s.age >= 27 && c.s.age <= 62,
    scene: () => ({
      title: "A box with holes in it",
      text: "Mrs Fenn from the corner’s going into a home on Monday. She’s on your step with a box with holes in it. “He was my mother’s,” she says. “He’s called the Brigadier. He’s ninety-one, if you believe the box. You look like somebody who stays put.”",
      answers: [
        {
          label: "Take the tortoise",
          line: "He looked at your whole house, slowly, and then started to walk across it. He’d got as far as the rug by the time Mrs Fenn had finished her tea. She didn’t say goodbye to him. She said, “Carry on.”",
          mood: 7,
        },
        {
          label: "Say you can’t",
          line: "She said she quite understood. You saw the box on four more steps that afternoon, on your way to the shop and back.",
          mood: -5,
        },
      ],
    }),
  },
  fridge: {
    kind: "free",
    after: { key: "shell", years: 1, answers: [0] },
    scene: () => ({
      title: "Five degrees",
      text: "It’s November, and the Brigadier’s slowed down, as far as you can tell. The book says he has to sleep until March at exactly five degrees. You’ve read the page three times. It means the fridge.",
      answers: [
        {
          label: "Put him in with the butter",
          line: "You opened the door once a day, to give him some air, and said good evening. A man who’d come about the boiler went to get some milk, and didn’t come back.",
          mood: 8,
        },
        {
          label: "Buy him a fridge of his own",
          cash: -250,
          line: "It’s in the hall. It’s got a magnet on it. People ask, and you say, “That’s the Brigadier’s,” and they say, “Of course.”",
          mood: 7,
        },
      ],
    }),
  },
  gone: {
    kind: "free",
    after: { key: "shell", years: 4, answers: [0] },
    scene: () => ({
      title: "You only turned round",
      text: "You put the Brigadier on the grass, and the telephone rang. It was a wrong number. It can’t have been two minutes. You’re standing on an empty lawn, and you’ve been outrun by a tortoise.",
      answers: [
        {
          label: "Search every garden in the street",
          energy: 15,
          odds: 45,
          line: "He was four doors down, going at a fair pace towards the railway. He didn’t hide. He just looked up, as if you were the one who’d held things up.",
          mood: 7,
          lose: {
            line: "You looked until you couldn’t see your hands. Somebody’s uncle came with a metal detector, and nobody liked to say. He’d gone.",
            mood: -12,
          },
        },
        {
          label: "Put out a lettuce, and wait",
          odds: 30,
          line: "On the ninth day there was half a lettuce. On the tenth there was the Brigadier, asleep in the other half.",
          mood: 7,
          lose: {
            line: "It was a good lettuce. Something had it, but it wasn’t him.",
            mood: -12,
          },
        },
      ],
    }),
  },
  back: {
    kind: "free",
    after: { key: "gone", years: 6, won: false },
    scene: (c) => ({
      title: "Four gardens",
      text: `Somebody’s rung. They’re digging a pond, four gardens down, and they’ve found a tortoise asleep under the shed with your telephone number painted on him. It’s been ${count(ago(c, "gone"))} years. He’s come, they’ve worked out, about forty yards.`,
      answers: [
        {
          label: "Run",
          energy: 5,
          line: "You ran the forty yards. It took you nine seconds. The Brigadier opened one eye, and then, you’d swear, he sighed.",
          mood: 15,
        },
        {
          label: "Walk, and let him have his dignity",
          line: "You carried him home the way he’d come, over the fences, so he could see what he’d done. People came out and clapped.",
          mood: 14,
        },
      ],
    }),
  },
  egg: {
    kind: "free",
    after: { key: "shell", years: 11, answers: [0] },
    when: (c) => hasShell(c.q),
    scene: (c) => ({
      title: "The Brigadier’s laid an egg",
      text: `The Brigadier’s laid an egg. ${up(vet(c))}’s been to look. She says that it’s definitely an egg, and that he’s definitely a she, and has been for about ${shellAge(c)} years. There are three generations of Mrs Fenn’s family in a photograph with “him”, saluting.`,
      answers: [
        {
          label: "Salute",
          line: "You kept the name. She’d earned it. You told people, one at a time, and every single one of them said that it explained the walk.",
          mood: 11,
        },
        {
          label: "Ask her what she’d like to be called",
          line: "You read her a list, over a week. She put her head out for “Brigadier”.",
          mood: 11,
        },
      ],
    }),
  },
  halfway: {
    kind: "free",
    after: { key: "shell", years: 13, answers: [0] },
    when: (c) => c.s.age >= 62 && hasShell(c.q),
    scene: (c) => {
      const { he, him, He } = who(c);
      const grown = kids(c.s).find((k) => k.age >= 16);
      const { friend } = c.s.people;
      const heir = grown?.name ?? friend.name;
      return {
        title: "About halfway",
        text: `You’re ${c.s.age}. The Brigadier’s ${shellAge(c)}. The vet had a look at ${him} and said, “Oh, about halfway.” You’ve got the box out. It’s still got the holes in it. Somebody’s going to have to be told about the fridge.`,
        answers: [
          {
            label: `Carry the box round to ${heir}`,
            line: `You said, “You look like somebody who stays put.” ${heir} looked in the box, and then at you, for about as long as you had. “${He} can stay with you for now,” said ${heir}. “But yes.”`,
            mood: 12,
            do: () => (c.q.keeper = heir),
          },
          {
            label: "Write to the school on the corner",
            line: `They had an assembly about it. There were ninety letters, all promising about the lettuce. ${He}’s on the school roll. ${He} starts in the year you can’t. It says so, in crayon, more kindly than that.`,
            mood: 12,
            do: () => (c.q.keeper = "a whole school"),
          },
          {
            label: `Let ${him} decide`,
            line: `You put ${him} down in the middle of the lawn and waited to see which way ${he}’d go. It’s been three weeks. It could still be anyone.`,
            mood: 7,
          },
        ],
      };
    },
  },
};
