import type { Life } from "../life";
import { known } from "../relationships/shared";
import type { Scene } from "./scenes";
import {
  alive,
  callParent,
  did,
  dog,
  folks,
  host,
  kids,
  latest,
  partner,
  places,
  type Group,
  type Summers,
} from "./state";

const up = (t: string) => t[0].toUpperCase() + t.slice(1);
const brought = (q: Summers, g: Group) => latest(q).who.includes(g);
const aged = (s: Life, low: number, high: number) =>
  kids(s).find((c) => c.age >= low && c.age <= high);
// Somebody who used to come with you, and has died.
const lostPeer = (s: Life, q: Summers) =>
  !known(s, "peer") && s.age >= 19
    ? q.went.find((v) => v.peer === s.people.peer.name)?.peer
    : undefined;
const lostParent = (s: Life, q: Summers) =>
  (["mum", "dad"] as const).find(
    (id) =>
      !alive(s, id) &&
      q.went.some(
        (v) => v.who.includes("folks") && folks(s, v.age).includes(id),
      ),
  );
// Somebody else used to sleep on that side.
const before = (q: Summers) => {
  const now = latest(q).peer;
  return now === undefined
    ? undefined
    : q.went.filter((v) => v.peer !== undefined && v.peer !== now).at(-1)?.peer;
};
// The parent who’d been here before you were born.
const elder = (s: Life, q: Summers) =>
  folks(s, did(q, "theirs")?.age ?? s.age)[0];

// The people you take with you, and the year they’re not there.
export const guests: Record<string, Scene> = {
  chair: {
    soon: true,
    when: (s, q) => !!lostParent(s, q),
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "The usual number",
        text: `${h.name} has put a chair out for your ${callParent(s, lostParent(s, q)!)}. Nobody had told ${h.them}. Or somebody had, and ${h.their} hands did it anyway. It’s the one with the good arms, turned out of the wind. ${h.name} has just seen it, and has stopped where ${h.they} is.`,
        answers: [
          {
            label: "Leave it where it is",
            line: "It stayed there for the two weeks, and people walked round it. On the last night there was a moth on the arm. You let it finish.",
            mood: 4,
            yours: 6,
          },
          {
            label: "Sit in it",
            line: "You could see why, once you were in it. It’s out of the wind, and you can hear everything that anybody’s saying about you.",
            mood: 7,
          },
        ],
      };
    },
  },
  side: {
    soon: true,
    when: (s, q) => !!lostPeer(s, q),
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "Your side",
        text: `You’ve slept on your own side again. The other side’s been made up for somebody. ${lostPeer(s, q)} always said that it was damp here, and that ${h.name} watered the milk, and then booked again every year before you’d unpacked.`,
        answers: [
          {
            label: `Tell ${h.name} about the milk`,
            line: `“Every summer,” said ${h.name}. “To my face.” Then ${h.they} went out to the back for a while. The milk’s been better since.`,
            mood: 6,
            yours: 6,
          },
          {
            label: "Sleep in the middle",
            line: "You woke up on your own side. You’ve stopped fighting it. You get the light first from there.",
            mood: 4,
          },
        ],
      };
    },
  },
  wrong: {
    soon: true,
    when: (s, q) => !!before(q) && !!partner(s),
    scene: (s, q) => {
      const h = host(s, q);
      const now = latest(q).peer!,
        was = before(q)!;
      return {
        title: "The wrong name",
        text: `${h.name} has called ${now} “${was}” since you got here. It was at breakfast, and then across the car park, and then on a parcel. ${now} has been very good about it. ${now} has started answering.`,
        answers: [
          {
            label: `Have a word with ${h.name}`,
            line: `${h.name} was mortified, and hasn’t called ${now} anything since. It’s “you, dear” now, for everybody, to be safe.`,
            peer: 5,
            mood: 3,
          },
          {
            label: "Let it go",
            line: `On the last day ${now} signed the visitors’ book as ${was}, in front of everybody. ${h.name} read it, and went a colour that you’d never seen before.`,
            peer: 7,
            mood: 9,
          },
        ],
      };
    },
  },
  frame: {
    after: { key: "marks", years: 11 },
    scene: () => ({
      title: "The door frame",
      text: "They’ve had new doors. The old frame’s in the skip, on its side in the rain, with every child who ever stayed here on it, in pencil. Yours is there, at about the height of your elbow.",
      answers: [
        {
          label: "Take it home on the roof of the car",
          line: "You were stopped by the police twice. It’s up in your hall now, and there’s no door in it. People walk through, and look, and go quiet.",
          energy: 10,
          mood: 12,
        },
        {
          label: "Find a pencil, and measure yourself",
          line: "You’ve lost two centimetres. You put it on, with the date, and left it in the skip and went to bed. Then you got up again and fetched it.",
          mood: 10,
        },
      ],
    }),
  },
  marks: {
    when: (s, q) => brought(q, "kids") && !!aged(s, 4, 11),
    scene: (s, q) => {
      const n = aged(s, 4, 11)!.name;
      const h = host(s, q);
      return {
        title: "On tiptoe",
        text: `${h.name} measures every child who stays, in pencil, on the frame of the office door. ${did(q, "next") ? "There’s Bee, all the way up one side. " : ""}It’s ${n}’s turn, and ${n} is on tiptoe. “Is this cheating?” says ${n}.`,
        answers: [
          {
            label: "“No”",
            line: `${h.name} drew the line where ${n}’s head was, heels and all. It’s the only year that ${n} grew eleven centimetres.`,
            kids: 6,
            mood: 8,
          },
          {
            label: "Press down gently on the top",
            line: `${n} went down by three centimetres, and has asked for it to be looked at again.`,
            kids: 4,
            mood: 7,
          },
        ],
      };
    },
  },
  grown: {
    post: true,
    after: { key: "sulk", years: 8 },
    when: (s) => !!aged(s, 20, 40),
    scene: (s, q) => {
      const n = aged(s, 20, 40)!.name;
      return {
        title: "There’s nothing here",
        text: `${n} has rung. ${n} would like to know if ${places[q.place].yours} is free this summer. ${n} would be bringing somebody. Then there’s a long gap, in which you’re meant to work something out.`,
        answers: [
          {
            label: "Say that you’ll go the week after",
            line: "They left it spotless, which is how you know. There was a note under the kettle. It said, “There’s nothing here. Thank you.”",
            kids: 10,
            mood: 11,
          },
          {
            label: "Say that there’s room for everybody",
            line: `There wasn’t. You slept in a row, like sardines. The somebody was called Sol and did the washing-up, and you could hear ${n} being happy through a towel.`,
            kids: 4,
            mood: 12,
          },
        ],
      };
    },
  },
  sulk: {
    when: (s, q) => brought(q, "kids") && !!aged(s, 13, 17),
    scene: (s) => {
      const n = aged(s, 13, 17)!.name;
      return {
        title: "Four days in the car",
        text: `${n} has been in the car for four days. It’s hot, and it’s got one bar of signal. “There’s nothing here,” says ${n}, through the gap at the top of the window. “There’s literally nothing here.”`,
        answers: [
          {
            label: "Leave food on the bonnet",
            line: `The plate was empty every morning. On the tenth day you found ${n} with four people you’d never met, being the one who knew where everything was.`,
            kids: 5,
            mood: 6,
          },
          {
            label: "Get in the back, and don’t say anything",
            line: `It was forty degrees, and it took three hours. Then ${n} said, “It’s not about here,” and it wasn’t, and you heard all of it.`,
            energy: 5,
            kids: 12,
            mood: 5,
          },
        ],
      };
    },
  },
  book: {
    after: { key: "theirs", years: 4 },
    when: (s, q) => !!elder(s, q) && !alive(s, elder(s, q)),
    scene: (s, q) => {
      const h = host(s, q);
      const knew = did(q, "theirs", 0);
      return {
        title: "Weather mixed",
        text: `${h.name} has found an old visitors’ book behind the boiler. There’s your ${callParent(s, elder(s, q))}’s writing, leaning the other way, from before you were born. It says, “Weather mixed. I have never been so happy.” There are two names under it. ${knew ? "Somebody’s drawn a very small accordion." : "One’s been blacked out."}`,
        answers: [
          {
            label: knew
              ? "Ask if you can have the page"
              : "Hold it up to the light",
            line: knew
              ? `${h.name} cut it out with the bread knife. It’s in your wallet. It’s the only photograph you’ve got of it, and it isn’t a photograph.`
              : "You could just make it out. You’ve said it out loud, once, outside, when there was nobody about. It’s a nice name.",
            mood: 9,
          },
          {
            label: "Write something underneath",
            line: "You wrote, “Weather fine. Same.” Then you put the date, and shut the book.",
            mood: 10,
            yours: 5,
          },
        ],
      };
    },
  },
  theirs: {
    when: (s, q) => brought(q, "folks") && !!folks(s).length,
    scene: (s) => {
      const p = "your " + callParent(s, folks(s)[0]);
      return {
        title: "Somebody’s been here before",
        text: `${up(p)} has gone quiet. ${up(p)} found the light switch in the dark, before you’d told anybody where it was. “I’ve been here before,” says ${p}. “Before you. Not with anybody you’ve heard of.”`,
        answers: [
          {
            label: "Ask who",
            line: `It took until the Thursday. It was somebody who’d played the accordion, badly, and wanted to go and live in Peru. “And I thought, well, Peru,” said ${p}, and laughed until there had to be a chair.`,
            folks: 8,
            mood: 8,
          },
          {
            label: "Leave it",
            line: `You said that it must have changed a lot. “No,” said ${p}. On the way in to supper ${p} squeezed your arm, which isn’t a thing that happens in your family.`,
            folks: 6,
            mood: 6,
          },
        ],
      };
    },
  },
  hum: {
    after: { key: "nine", years: 11 },
    scene: (s, q) => {
      const f = s.people.friend.name;
      return {
        title: "Four notes",
        text: `You’ve been humming. “That was on the radio here,” says ${host(s, q).name}, “the year you brought ${f}.” It turns out that it’s a real song. It’s got words. It’s about somebody who won’t stop talking.`,
        answers: [
          {
            label: `Ring ${f}, and hum it`,
            line: `${f} picked up, listened, and hummed the other half. Neither of you said hello.`,
            friend: 10,
            mood: 12,
          },
          {
            label: "Learn the words",
            line: `There are eleven verses. ${f} comes out of it better than you do.`,
            friend: 4,
            mood: 9,
          },
        ],
      };
    },
  },
  nine: {
    when: (_, q) => brought(q, "friend"),
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "Day nine",
        text: `You’ve known ${f} for years, and you’d never spent more than a weekend in the same place. It’s day nine. ${f} hums. ${f} has hummed the same four notes since Sunday, and they aren’t even the right ones.`,
        answers: [
          {
            label: "Say something",
            line: `You said something about the humming, and it turned out to be about six other things, going back to school. ${f} had a list as well. It was the best row you’ve ever had.`,
            friend: 8,
            mood: 6,
          },
          {
            label: "Go for a very long walk every morning",
            line: "You walked eighty kilometres. On the last day you caught yourself humming it.",
            energy: 10,
            fit: 5,
            friend: 3,
            mood: 7,
          },
        ],
      };
    },
  },
  envelope: {
    post: true,
    late: true,
    after: { key: "queen", years: 5 },
    scene: (s, q) => ({
      title: "Next summer",
      text: `There’s a parcel from Laszlo Wick’s daughter. He died in the autumn, at ${71 + s.age - did(q, "chess")!.age}. It’s the board. Every piece has been fixed where it stood with a dot of wax, so that it’d travel. There’s an envelope with it, marked “Next summer”.`,
      answers: [
        {
          label: "Open it",
          line: did(q, "queen", 0)
            ? "“I resign,” it says. “I should like it known that I saw it coming for three years, and wanted to find out if you’d do it.”"
            : "“You could’ve had my queen,” it says. “I left her there on purpose, and you left her there on purpose. Thank you. Bishop takes pawn.”",
          mood: 12,
        },
        {
          label: "Leave it shut, and put the board where you’ll see it",
          line: "It’s on the sideboard, with the envelope under it. People ask whose move it is. You say that it’s his.",
          mood: 11,
        },
      ],
    }),
  },
  queen: {
    after: { key: "chess", years: 6 },
    scene: (s, q) => ({
      title: "His queen",
      text: `Laszlo Wick’s ${71 + s.age - did(q, "chess")!.age} now. You’ve each had one move a summer, whenever you’ve both been here. You’ve just seen it, and he hasn’t. You could take his queen. It’d all be over in a year or two.`,
      answers: [
        {
          label: "Take the queen",
          line: "He looked at the place where she’d been. “Ah,” he said. “Well, well.” He shook your hand across the board, and then he didn’t seem to want to give it back.",
          mood: 7,
        },
        {
          label: "Move something that doesn’t matter",
          line: "You moved a pawn at the edge. He looked at the board for a long time, and then at you. “That’ll keep us going,” said Laszlo Wick.",
          mood: 9,
          yours: 5,
        },
      ],
    }),
  },
  chess: {
    when: (_, q) => !latest(q).who.length,
    scene: (s, q) => ({
      title: "Your move",
      text: `${host(s, q).name} has sat you with the other person who’s here alone. He’s called Laszlo Wick, he’s seventy-one, and he used to tune pianos. He doesn’t speak for a week. Then he puts out a chessboard, moves one pawn, and writes it down. “Your move,” he says. “Next year will do.”`,
      answers: [
        {
          label: "Move a pawn",
          line: "You moved a pawn. He wrote that down as well, and shut the notebook. “Next summer, then,” he said.",
          mood: 8,
          yours: 6,
        },
        {
          label: "Say that you can’t play",
          line: "“Nobody can,” said Laszlo Wick. “They know the rules, that’s all.” He moved one for you. It was better than anything you’d have done.",
          mood: 7,
          yours: 3,
        },
      ],
    }),
  },
  dog: {
    when: (s) => !!dog(s),
    scene: (s) => {
      const n = dog(s)!;
      return {
        title: "Like a rug",
        text: `It’s the last morning and everything’s packed. ${n} won’t get in the car. ${n} likes it here. ${n} is lying across the lane with all four legs out, like a rug, and there are three cars waiting behind you.`,
        answers: [
          {
            label: `Lift ${n} in`,
            line: `${n} weighs twice as much on the last day. It’s a known thing. Somebody got out of the second car and took the back half.`,
            energy: 5,
            mood: 7,
          },
          {
            label: "Stay one more night",
            line: `All three cars stayed as well. ${n} slept across everybody’s feet, and got in first thing without being asked.`,
            cash: -80,
            owe: true,
            mood: 10,
            yours: 3,
          },
        ],
      };
    },
  },
};
