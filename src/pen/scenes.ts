import type { Life } from "../life";
import { companion } from "../pets";
import { brood, isOwn, shift } from "../raising/state";
import { clamp, known } from "../relationships/shared";
import {
  alive,
  book,
  did,
  partner,
  started,
  subjects,
  title,
  type Pen,
  type Work,
} from "./state";

// What an answer changes. Money, energy and odds are written on the button by events.ts.
export type Fx = {
  cash?: number;
  energy?: number;
  mood?: number;
  name?: number;
  nerve?: number;
  fit?: number;
  // How close you are to your partner, if you have one, and your friend’s trust.
  love?: number;
  friend?: number;
  do?: () => void;
};
export type Answer = Fx & {
  label: string;
  line: string;
  // The chance it works, and what happens when it doesn’t.
  odds?: number;
  // You can agree to pay it even if that leaves you in debt.
  owe?: true;
  lose?: Fx & { line: string };
};
export type Scene = {
  // The share of lives that could ever see it. Follow-ups always arrive.
  odds?: number;
  // Can’t wait for a free year.
  soon?: true;
  // Still happens after you’ve stopped writing.
  late?: true;
  after?: { key: string; years: number; answers?: number[]; won?: boolean };
  when?: (s: Life, q: Pen) => boolean;
  scene: (
    s: Life,
    q: Pen,
  ) => { title: string; text: string; answers: Answer[] };
};
type Kin = "mum" | "dad";
const kin = ["mum", "dad"] as const;
const call = (s: Life, id: Kin) => (s.lineage ? "parent" : id);
const they = (s: Life, id: Kin) =>
  s.lineage ? "they" : id === "mum" ? "she" : "he";
const their = (s: Life, id: Kin) =>
  s.lineage ? "their" : id === "mum" ? "her" : "his";
const up = (t: string) => t[0].toUpperCase() + t.slice(1);
// Somebody you told the truth about, a year or more after it came out.
const told = (q: Pen, about: "friend" | "peer" | "town") =>
  book(q, about)?.truth === true;
const out = (s: Life, q: Pen, about: keyof typeof subjects) =>
  (book(q, about)?.out ?? s.age) < s.age;
const aboutParent = (s: Life, q: Pen, living: boolean) =>
  kin.find((id) => {
    const b = book(q, id);
    return !!b?.truth && b.out < s.age && alive(s, id) === living;
  });
const latest = (q: Pen) => title(q.books.at(-1)!);
// Mrs Sowerby, for as long as there is one.
export const editor = (q: Pen) =>
  did(q, "string") ? "your new editor" : "Mrs Sowerby";
// The partner you wrote about has died.
const widowed = (s: Life, q: Pen) =>
  s.people.peer.name === book(q, "peer")?.who && !known(s, "peer");
// The book that Mrs Sowerby wanted to cut, if it ever came out.
const uncut = (q: Pen) =>
  q.books.find((b) => b.out >= (did(q, "sowerby")?.age ?? 999));
const any = (_: Life, q: Pen) => q.books.length >= 1;
const child = (s: Life) =>
  brood(s).find(
    (c) =>
      isOwn(c) && c.age >= 11 && c.age <= 17 && !c.kid.place && !c.kid.gone,
  );

// What the people in your books make of them.
const readers: Record<string, Scene> = {
  friend: {
    soon: true,
    when: (s, q) => out(s, q, "friend") && told(q, "friend"),
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "Page forty",
        text: `${f} has read it. ${f} has brought it round, in a bag, with a yellow note on page forty. Page forty is the thing ${f} told you in the car, in the rain, and said not to tell anybody. It’s the best page in the book.`,
        answers: [
          {
            label: "Say sorry, and take it out of the next printing",
            line: `You took it out. The book’s got a hole in it now, and everybody who reads it can tell. ${f} still has the first printing, and keeps the yellow note in it.`,
            cash: -2000,
            owe: true,
            friend: 15,
            mood: -3,
          },
          {
            label: "Say that it’s the best page in the book",
            line: `“I know,” said ${f}. “I was there.” ${f} left it on your step, in the bag, out of the rain.`,
            friend: -30,
            name: 6,
            mood: -8,
          },
        ],
      };
    },
  },
  halfseat: {
    after: { key: "friend", years: 10, answers: [0] },
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "The other half",
        text: `${f} has written a book. It’s called ‘The Other Half of the Seat’. You’re in it. You’re on most pages. ${f} has put a yellow note on page forty, and it says, “Your turn.”`,
        answers: [
          {
            label: "Read page forty",
            line: `It was the night you sat outside the hospital and told ${f} jokes until it got light. You’d forgotten. You’d thought that you’d been useless.`,
            mood: 18,
            friend: 12,
            nerve: 10,
          },
          {
            label: "Ask what it says first",
            line: `${f} looked at you for a while and said, “That’s how long I stood on your step.” Then ${f} read it to you, out loud, doing your voice.`,
            mood: 12,
            friend: 8,
          },
        ],
      };
    },
  },
  signing: {
    after: { key: "friend", years: 10, answers: [1] },
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "Who’s it to?",
        text: `You’re signing books. You don’t look up much. “Who’s it to?” you say, and somebody says, “${f}.” It’s ${f}. It’s the first printing, with a ring on it from a mug, and it’s been read a great many times.`,
        answers: [
          {
            label: "Write down what you should have said",
            line: `You wrote for so long that the queue sat down. ${f} read it in the doorway, came back, and said you’d spelled ‘sorry’ right, which was a start.`,
            friend: 28,
            mood: 14,
          },
          {
            label: "Write “Best wishes”",
            line: `You wrote “Best wishes”. ${f} thanked you. You signed sixty more, and every one of them says “Best wishes”, and you can’t look at it now.`,
            friend: -5,
            mood: -13,
          },
        ],
      };
    },
  },
  peer: {
    soon: true,
    when: (s, q) =>
      out(s, q, "peer") &&
      told(q, "peer") &&
      partner(s)?.name === book(q, "peer")!.who,
    scene: (s) => {
      const { name } = partner(s)!;
      return {
        title: "Chapter six",
        text: `You found the book on ${name}’s side of the bed, open and face down at chapter six. ${name} is downstairs, washing up something that was already clean. Chapter six says that you nearly left, once, for a fortnight. You’d never mentioned it.`,
        answers: [
          {
            label: "Go down and say why you stayed",
            line: `You said why. It took until two in the morning. “You should have put that in,” said ${name}. “That’s the better chapter.”`,
            energy: 5,
            love: 12,
            mood: 6,
          },
          {
            label: "Say that it’s a character",
            line: `“It’s wearing my dressing gown,” said ${name}. Nobody said anything else until Thursday.`,
            love: -25,
            mood: -9,
          },
        ],
      };
    },
  },
  ex: {
    soon: true,
    when: (s, q) =>
      out(s, q, "peer") &&
      told(q, "peer") &&
      partner(s)?.name !== book(q, "peer")!.who &&
      !widowed(s, q),
    scene: (s, q) => {
      const { who } = book(q, "peer")!;
      const now = partner(s);
      return {
        title: "An unreliable narrator",
        text:
          `${subjects.peer} is about ${who}, and how the two of you were, and you’re not any more. Everybody’s read it.` +
          (now
            ? ` ${now.name} has read it twice. ${now.name} would like to know if you still talk about anybody like that.`
            : " You’ve read it again yourself. It’s very fair to you."),
        answers: [
          {
            label: "Write the chapter where it’s your fault",
            line: "You wrote it, and they put it in the new edition, at the end. It’s four pages long. People say that they’d been waiting for it since page one.",
            energy: 10,
            mood: 6,
            name: 6,
            love: 8,
          },
          {
            label: "Let the book have the last word",
            line: "You let the book have the last word. It’s got a good last word. You think of a better one most nights, at about three.",
            mood: -6,
            love: -8,
          },
        ],
      };
    },
  },
  cold: {
    odds: 1,
    late: true,
    when: (s, q) => out(s, q, "peer") && widowed(s, q),
    scene: (_, q) => {
      const { who } = book(q, "peer")!;
      return {
        title: "The cold side",
        text: `People write to you about ‘The Cold Side of the Bed’. They think that it’s about somebody dying. It was about ${who} stealing the blankets. You called it that for a joke, and ${who} thought it was a good one.`,
        answers: [
          {
            label: "Write back to all of them",
            line: `You wrote back to every one, and told them about the blankets. They’ve all sent you theirs: who snored, who had the feet. You keep the letters on ${who}’s side.`,
            energy: 5,
            mood: 14,
          },
          {
            label: "Read it again",
            line: `You read it in one go. ${who} is in there, pulling the blankets over, every time. You slept right through, on your own side.`,
            mood: 12,
          },
        ],
      };
    },
  },
  parent: {
    soon: true,
    when: (s, q) => !!aboutParent(s, q, true),
    scene: (s, q) => {
      const id = aboutParent(s, q, true)!;
      const p = `your ${call(s, id)}`;
      const person = s.people[id];
      return {
        title: "A few small corrections",
        text: `${up(p)} has read ${title(book(q, id)!)}, with a pencil. There are ninety-one corrections. The curtains were green. It was a Wednesday. Next to the worst night of your childhood ${they(s, id)} only wrote, “Yes.”`,
        answers: [
          {
            label: "Ask about the “Yes”",
            line: `You asked. ${up(p)} put the pencil down and told you the rest of that night, the part you’d been asleep for. Then ${they(s, id)} said the curtains really were green.`,
            mood: 14,
            nerve: 6,
            do: () => {
              person.trust = clamp(person.trust + 12);
              person.closeness = clamp(person.closeness + 15);
            },
          },
          {
            label: "Fix the curtains",
            line: `You fixed the curtains and the Wednesday. ${up(p)} checked. You could see that ${they(s, id)} was waiting for you to ask about something else.`,
            mood: -6,
            do: () => {
              person.trust = clamp(person.trust - 4);
            },
          },
        ],
      };
    },
  },
  margins: {
    odds: 1,
    late: true,
    when: (s, q) => !!aboutParent(s, q, false),
    scene: (s, q) => {
      const id = aboutParent(s, q, false)!;
      const before = book(q, id)!.out < s.people[id].lostAt;
      const p = `your ${call(s, id)}`;
      return before
        ? {
            title: "A box from the hall cupboard",
            text: `In a box of ${p}’s things there are thirty-one copies of ${title(book(q, id)!)}. They’ve all got receipts in them, from different shops. That’s most of what it sold in the first month. You’d been so pleased with the first month.`,
            answers: [
              {
                label: "Keep them all",
                line: `They’ve got their own shelf. When somebody asks what you read, you say that you’re working through them.`,
                mood: 12,
              },
              {
                label: "Put them back in the shops",
                line: "You went round all the shops and slipped them back onto the shelves, one each. In the last shop, the man watched you do it. “We had a customer like you,” he said.",
                energy: 5,
                mood: 16,
              },
            ],
          }
        : {
            title: "Somebody who was there",
            text: `A woman of ninety has come to a reading. She used to live opposite. ${up(p)} died before you’d finished the book, and you had to guess a good deal of it. “You’ve got the laugh wrong,” she says. “Would you like to hear it?”`,
            answers: [
              {
                label: "Yes",
                line: "She did the laugh. It filled the room. You’d known it all your life, and you’d written down ‘quiet’.",
                mood: 18,
              },
              {
                label: "Ask her to write it down",
                line: "She wrote it down. It says, “Like a gate, but pleased.” You’ve got it in your wallet, behind your library card.",
                mood: 12,
                nerve: 5,
              },
            ],
          };
    },
  },
  disguise: {
    odds: 1,
    when: (s, q) => out(s, q, "friend") && !told(q, "friend"),
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "What an awful man",
        text: `${f} loved ‘Half a Seat’. You changed the name to Gordon, and the hair, and moved him to Belgium. “That Gordon,” says ${f}. “What an awful man. Who’s he meant to be?” ${f} is eating your biscuits in exactly the way Gordon does on page nine.`,
        answers: [
          {
            label: "Tell the truth",
            line: `${f} put the biscuit back in the tin, and looked at it, and laughed so hard that you had to open a window. Every birthday card since has been signed ‘Gordon’.`,
            odds: 65,
            friend: 15,
            mood: 14,
            lose: {
              line: `${f} put the biscuit back in the tin. “Belgium,” said ${f}, after a while. You don’t have biscuits in any more.`,
              friend: -20,
              mood: -10,
            },
          },
          {
            label: "Say that he’s nobody",
            line: `You said that Gordon was nobody. “I’d hate to know him,” said ${f}, and took two more for the bus.`,
            mood: 2,
          },
        ],
      };
    },
  },
  town: {
    soon: true,
    when: (s, q) => out(s, q, "town") && told(q, "town"),
    scene: () => ({
      title: "A reading at the hall",
      text: "You’re reading from ‘Bins on a Thursday’ in the hall at the end of your street. Everybody’s come. They’re sitting in the order they’re in the book. The man from number nine has brought his wife, and, two rows back, the woman from chapter three.",
      answers: [
        {
          label: "Read chapter three",
          line: "You read chapter three. Number nine is for sale. People nod at you now, but from further off.",
          name: 10,
          mood: -8,
          cash: 2000,
        },
        {
          label: "Read the part about the lost tortoise",
          line: "You read the tortoise twice, because they asked. Afterwards the man from number nine carried all the chairs in by himself and didn’t look at you. The tortoise’s owner was in tears.",
          mood: 8,
        },
      ],
    }),
  },
  tour: {
    after: { key: "town", years: 9 },
    scene: (_, q) => ({
      title: "On your left",
      text:
        "There’s a walking tour of your book. It comes down your street at two. People in cagoules look in at you while you eat your lunch." +
        (q.deeds.find((d) => d.key === "town")!.answer
          ? " They’re all holding small plastic tortoises."
          : " Outside number nine, the guide lowers her voice."),
      answers: [
        {
          label: "Join the tour",
          line: "You joined the back of it in a hat. The guide got your birthday wrong and your reasons right. You tipped her, and she told you not to believe everything you read.",
          mood: 12,
        },
        {
          label: "Give them a different street",
          line: "You told the guide that it was all really about the next street along. It’s quiet now. The next street along have formed a committee.",
          mood: 7,
        },
      ],
    }),
  },
  fog: {
    odds: 1,
    when: (s, q) => out(s, q, "fog"),
    scene: () => ({
      title: "The Fog Society",
      text: "You made up every word of ‘A Short History of Fog’. The Fog Society have written. There are nineteen of them. They’ve checked it against two hundred years of records, and it’s all correct. They’d like to know your sources.",
      answers: [
        {
          label: "Admit that you made it up",
          line: "They went quiet, and then one of them said, “So did the last fellow.” They’ve made you President. You can’t see the other end of the table at the meetings.",
          mood: 13,
          name: 3,
        },
        {
          label: "Say that you can’t name your sources",
          line: "You said that you couldn’t name them. They nodded. They think it’s someone at the coast. You’ve been followed twice, slowly, by a man with a lamp.",
          mood: 9,
        },
      ],
    }),
  },
  caretaker: {
    odds: 1,
    when: (s, q) => out(s, q, "murder"),
    scene: () => ({
      title: "The caretaker",
      text: "A man called Lemmy Pike has come to see you. He’s a caretaker. He’s tall, he whistles, and he lives in the basement with a budgerigar, like the caretaker in your book. You’d never met him. On page eighty, somebody pushes the caretaker down the boiler-room stairs.",
      answers: [
        {
          label: "Ask him what he’d like",
          line: "He’d like a handrail. You rang his landlord and read out page eighty in a flat voice. It was up by Friday.",
          energy: 5,
          mood: 10,
        },
        {
          label: "Say that it’s a coincidence",
          line: "“It’s a very steep coincidence,” said Lemmy Pike. He goes down it backwards now, holding the budgerigar.",
          mood: -4,
        },
      ],
    }),
  },
  rail: {
    after: { key: "caretaker", years: 7 },
    scene: (_, q) =>
      q.deeds.find((d) => d.key === "caretaker")!.answer
        ? {
            title: "Page eighty",
            text: "Lemmy Pike fell down the boiler-room stairs. He was on them for a day and a half. There wasn’t a handrail. He’s in a home now, and knows you when you come in, and not much else. The budgerigar’s on your kitchen table.",
            answers: [
              {
                label: "Visit on Sundays",
                line: "You go on Sundays and take the budgerigar. Lemmy Pike whistles, and it whistles back, and for a minute or so he’s got all his words.",
                energy: 5,
                mood: -4,
                nerve: -5,
              },
              {
                label: "Go to law against the landlord",
                line: "It took you a year. There’s a rail on every stair that man owns. You paid for the lawyer, and you still count the steps in any building you go into.",
                cash: -9000,
                owe: true,
                mood: 5,
                name: 6,
              },
            ],
          }
        : {
            title: "The sequel",
            text: "Lemmy Pike has retired, and he’s written a murder of his own. It’s very good. In it, somebody who writes books falls off a handrail. He’d like you to put a sentence on the cover.",
            answers: [
              {
                label: "Write him a good one",
                line: "You wrote, “I never saw it coming.” He’s outsold you. The budgerigar has an agent.",
                mood: 13,
              },
              {
                label: "Ask how it’s done",
                line: "He showed you, on your own stairs. You’ve had them carpeted.",
                mood: 9,
              },
            ],
          },
  },
};

const trade: Record<string, Scene> = {
  sowerby: {
    odds: 0.95,
    when: (_, q) => !!q.work && q.work.pages >= 40 && q.work.pages < 100,
    scene: (_, q) => ({
      title: "Mrs Sowerby’s pencil",
      text: `Wilhelmina Sowerby is your editor. She’s read what you’ve got of ${title(q.work!)}. She’s drawn a line through the first hundred pages, quite gently. “It starts here,” she says. Your favourite sentence is in the first hundred pages.`,
      answers: [
        {
          label: "Cut them",
          line: "You cut a hundred pages. Mrs Sowerby tied them up with string and asked if she could keep them. The book sat up like a dog that’s heard a tin.",
          mood: -3,
          do: () => {
            q.work!.pages -= 20;
            q.work!.depth = Math.min(60, q.work!.depth + 30);
          },
        },
        {
          label: "Keep every word",
          line: "You kept every word. Mrs Sowerby put her pencil behind her ear and said that it was your book. She said it the way people say that it’s your funeral.",
          nerve: 10,
        },
      ],
    }),
  },
  string: {
    after: { key: "sowerby", years: 12, answers: [0] },
    scene: () => ({
      title: "A parcel with string",
      text: "Mrs Sowerby has died. She was ninety-three and had corrected her own will. She’s left you a parcel. It’s your hundred pages. She’d gone on working on them, in pencil, all this time. They’re wonderful now.",
      answers: [
        {
          label: "Publish them, with both your names on",
          line: "They’re sold as a small book with two names on it. A reviewer said that you couldn’t see the join. You can. Hers are the quiet ones.",
          cash: 7000,
          name: 9,
          mood: 10,
        },
        {
          label: "Keep them",
          line: "You read one page a year, on her birthday. You’ve worked out that you’ll have to live to be very old.",
          mood: 13,
        },
      ],
    }),
  },
  doorstop: {
    after: { key: "sowerby", years: 8, answers: [1] },
    when: (_, q) => !!uncut(q),
    scene: (_, q) => ({
      title: "All of it",
      text: `You’ve been to somebody’s house, and ${title(uncut(q)!)} was holding a door open. “It’s the only thing that’s heavy enough,” they said. “We’re very fond of it.” You asked how far they’d got. They’d got to page ninety-nine.`,
      answers: [
        {
          label: "Tell them to start at a hundred",
          line: "They rang at midnight to say that they’d finished it and were both in tears, and that the door had shut and locked them in.",
          mood: 13,
          nerve: 5,
        },
        {
          label: "Ring Mrs Sowerby and tell her",
          line: "You told Mrs Sowerby about the door. There was a long silence, with some breathing in it. It took you a while to understand that she was laughing.",
          mood: 9,
        },
      ],
    }),
  },
  rival: {
    odds: 0.9,
    when: any,
    scene: () => ({
      title: "Peregrine Tindall",
      text: "You’ve been asked to review Peregrine Tindall’s new novel. He’s handsome and owns a boat. Last year he called you ‘readable’. The novel’s bad. It isn’t a little bad. He’s dedicated it to his mother, and you’ve thought of something very funny.",
      answers: [
        {
          label: "Write the funny thing",
          line: "You wrote it. People cut it out and put it on their fridges. Peregrine Tindall’s boat was for sale by the spring.",
          cash: 800,
          name: 10,
          mood: 5,
        },
        {
          label: "Write what’s wrong with it, carefully",
          line: "You wrote two thousand careful words. Nobody read them but Peregrine Tindall, who sent you a postcard of his boat with nothing on the back.",
          cash: 800,
          energy: 5,
        },
      ],
    }),
  },
  garden: {
    after: { key: "rival", years: 11, answers: [0] },
    scene: () => ({
      title: "Shrubs",
      text: "Peregrine Tindall works at the garden centre. He’s wearing an apron, and his name’s on it. He hasn’t written anything since. He carries your compost to the car and says the funny thing, word for word. “It was very good,” he says. “I used to do it at parties.”",
      answers: [
        {
          label: "Ask to see something he’s written",
          line: "He said there was nothing. Then he went and got it from behind the shrubs. It was forty pages about his mother. You sat on a bag of gravel and read it twice, and rang your editor from the car park.",
          mood: 12,
          energy: 5,
        },
        {
          label: "Say sorry, and buy a shrub",
          line: "You bought a shrub. It’s done terribly well. It’s taken over that whole side of the garden.",
          cash: -60,
          owe: true,
          mood: -8,
        },
      ],
    }),
  },
  postcard: {
    after: { key: "rival", years: 11, answers: [1] },
    scene: () => ({
      title: "On the back",
      text: "Peregrine Tindall has won everything there is. In his speech he said that one person, once, had told him what was wrong. Today there’s a postcard from him, of a bigger boat. This one’s got something on the back. It says, “Chapter two of yours. May I?”",
      answers: [
        {
          label: "Let him",
          line: "He sent two thousand careful words. They were awful to read, and right. You’ve got a friend with a boat now. You’re sick on it every August.",
          nerve: 15,
          mood: 11,
        },
        {
          label: "Say that it’s perfect as it is",
          line: "You said that chapter two was perfect. You’ve read it since. It isn’t. You’re waiting for him to ask again.",
          mood: -5,
        },
      ],
    }),
  },
  cosimo: {
    odds: 0.9,
    when: (_, q) => q.name >= 10 && q.books.length >= 1,
    scene: () => ({
      title: "Six hundred pages from Cosimo",
      text: "A boy called Cosimo has sent you his novel. It’s six hundred pages long and he’s done it in green. It’s about a horse who’s also a king. It’s dreadful. On page five hundred and twelve there’s one sentence so good that you’ve put your pen down.",
      answers: [
        {
          label: "Send back the one sentence",
          line: "You cut it out and posted it back to him with a note. It said, “This. Do it again.”",
          energy: 5,
          mood: 4,
        },
        {
          label: "Tell him kindly that it isn’t for him",
          line: "You told him that there were lots of good lives with no books in them. You were very kind. You kept the sentence.",
          mood: -3,
        },
      ],
    }),
  },
  again: {
    after: { key: "cosimo", years: 12, answers: [0] },
    scene: () => ({
      title: "This. Do it again.",
      text: "Cosimo’s written a book that’s made entirely of sentences like that one. It’s a hundred pages long and it’s taken him until now. He’s dedicated it to you. Everybody says it’s better than anything of yours. You’ve read it, and they’re being polite about yours.",
      answers: [
        {
          label: "Ask him how he does it",
          line: "“I do six hundred pages,” said Cosimo, “and I send them to you in my head.” He still does the first draft in green. The horse is in all of them, if you look.",
          mood: 13,
          nerve: 12,
        },
        {
          label: "Write something in green yourself",
          line: "You bought a green pen. You wrote about a horse for a week, badly, for nobody. It’s the most fun you’ve had at that desk since you got the desk.",
          energy: 5,
          mood: 11,
          nerve: 15,
        },
      ],
    }),
  },
  plumber: {
    after: { key: "cosimo", years: 12, answers: [1] },
    scene: () => ({
      title: "For the attention of",
      text: "Your pipes went, and a man came and was very good about it. His bill’s just arrived. It’s in green. It says, “Under the sink it was raining, in a small way, on everything you’d put there so as not to think about it. $180.” It’s signed Cosimo.",
      answers: [
        {
          label: "Ask if he’s got any more",
          line: "He’d got nine years of carbon copies in the van. They’re in all the shops now. He’s still your plumber, but there’s a waiting list and people ask him to sign the boiler.",
          cash: -180,
          owe: true,
          mood: 14,
        },
        {
          label: "Pay it, and frame it",
          line: "You framed it. People stop in front of it with their coats half off. You’ve broken two taps since, on purpose.",
          cash: -180,
          owe: true,
          mood: 6,
        },
      ],
    }),
  },
  ghost: {
    odds: 1,
    when: (_, q) => q.ghosts >= 1,
    scene: () => ({
      title: "Sir Godric’s book",
      text: "You’re writing Sir Godric Bane’s life for him. In chapter nine his ship goes down and he carries the cook up two ladders on his back. You’ve looked it up. There were two men on those ladders, and it was the cook doing the carrying. The cook didn’t come back for his hat. He drowned.",
      answers: [
        {
          label: "Write it the way he tells it",
          line: "You wrote it the way he tells it. It’s very moving. You had to get up and walk about after the second ladder.",
          cash: 9000,
          mood: -8,
        },
        {
          label: "Put it to Sir Godric",
          line: "You read him the real one. Sir Godric looked at his hands. “He only went back for his hat,” he said, and then you were shown out by a nurse, and not paid.",
          mood: 2,
          nerve: 5,
        },
      ],
    }),
  },
  pell: {
    after: { key: "ghost", years: 6, answers: [0] },
    scene: () => ({
      title: "Mrs Pell",
      text: "Mrs Pell was married to the cook. She’s read Sir Godric’s book. She isn’t angry with Sir Godric, because he’s dead. She’d like to know who wrote that her husband cried. “He’d not have cried,” she says. “He’d have been cross about his hat.”",
      answers: [
        {
          label: "Say it was you, and write the real one",
          line: "It’s eleven hundred words long and it’s in the back of a magazine about boats. Mrs Pell carries it in her handbag. It’s the only thing you’ve written with no adjectives in it.",
          energy: 10,
          cash: -1000,
          owe: true,
          mood: 11,
          name: 4,
        },
        {
          label: "Say that you can’t discuss it",
          line: "You said that there was an agreement. Mrs Pell wrote that down. You could see that she’d spelled it right, and that she’d remember it.",
          mood: -13,
        },
      ],
    }),
  },
  ladder: {
    after: { key: "ghost", years: 6, answers: [1] },
    scene: () => ({
      title: "Chapter nine",
      text: "Sir Godric Bane has died, and his lawyer’s here with an envelope. Sir Godric never let the book come out. He wrote chapter nine again by himself, with a shaking hand. It’s one line long. “Albert Pell carried me. I let people think otherwise.” He’s paid you for it.",
      answers: [
        {
          label: "Take it to Albert Pell’s wife",
          line: "Mrs Pell read the line standing up. Then she fetched the hat. It had washed up in the June. She let you hold it.",
          cash: 9000,
          mood: 16,
        },
        {
          label: "Publish it just as it is",
          line: "It was printed in a box, by itself, on the front of a newspaper. Somebody’s put Albert Pell’s name on a lifeboat.",
          cash: 9000,
          name: 9,
          mood: 11,
        },
      ],
    }),
  },
  nothing: {
    soon: true,
    when: (_, q) => !!q.work && q.nerve < 25,
    scene: (_, q) => ({
      title: "Nothing",
      text: `You sit down at nine and get up at one, and there’s nothing there. You’ve cleaned the keys with a cotton bud. You’ve alphabetised the soup. ${title(q.work!)} is in the next room, and you’ve started going round the other way to the kitchen.`,
      answers: [
        {
          label: "Leave it alone and dig a pond",
          line: "You dug a pond. In the third week you heard a sentence in the middle of a shovelful and had to run in with your boots on. There’s still mud on the n.",
          energy: 10,
          nerve: 35,
          mood: 9,
        },
        {
          label: "Write one bad page every day",
          line: "You wrote one bad page a day. They were truly bad. By the winter there were a few that you couldn’t quite bring yourself to throw away.",
          nerve: 15,
          do: () => {
            q.work!.pages = Math.min(100, q.work!.pages + 20);
          },
        },
      ],
    }),
  },
  train: {
    odds: 0.95,
    when: any,
    scene: (_, q) => ({
      title: "Seat 14B",
      text: `The woman opposite you on the train is reading ${latest(q)}. You’ve never seen anybody do it before. She’s nearly at the end. She laughs in a place you’d given up on. Then she looks out of the window for a whole county.`,
      answers: [
        {
          label: "Say that you wrote it",
          line: "She looked at the photo on the back, and at you, and gave you back half a sandwich that you hadn’t known was yours. You missed your stop, and so did she.",
          mood: 13,
          nerve: 12,
        },
        {
          label: "Say nothing at all",
          line: "You said nothing. She left it on the seat with a page turned down. You’ve got it at home. You’ve never been able to work out why that page.",
          mood: 11,
          nerve: 15,
        },
      ],
    }),
  },
  film: {
    odds: 0.85,
    when: (_, q) => q.books.some((b) => b.sold >= 2500),
    scene: (_, q) => ({
      title: "Based on",
      text: `They’d like to make a film of ${title([...q.books].sort((a, b) => b.sold - a.sold)[0])}. They love it. They love everything about it. They wonder if it could be set in space, if everybody could be thirty, and if the ending could be happier, or about a dog.`,
      answers: [
        {
          label: "Take the money",
          line: "You took the money. You’ve seen the script. The dog’s very well written.",
          cash: 22000,
          name: 6,
        },
        {
          label: "Say no",
          line: "You said no. They respected that so much that they asked nine more times, and then made one about a different dog.",
          nerve: 12,
          mood: 3,
        },
      ],
    }),
  },
  premiere: {
    after: { key: "film", years: 4, answers: [0] },
    scene: () => ({
      title: "The dog lives",
      text: "You’re at the first showing, in a borrowed jacket. It’s in space. Everybody’s thirty. You’ve been sitting there with your arms folded for an hour and a half. Then the dog waits by the airlock, and you find that you can’t see, and it’s because you’re crying.",
      answers: [
        {
          label: "Tell the director that it’s better than yours",
          line: "“It’s the same,” said the director. “We only moved the chair.” You went home and read your ending again. She was right. It was waiting by the door the whole time.",
          mood: 13,
          nerve: 10,
        },
        {
          label: "Tell everybody it’s rubbish",
          line: "You told everybody that it was rubbish. You’ve seen it five times, in different towns.",
          mood: 5,
          name: 3,
        },
      ],
    }),
  },
  library: {
    odds: 0.9,
    when: any,
    scene: () => ({
      title: "Overdue",
      text: "They’re closing the library where you learned to read. It’s going to be a shop that sells candles. There’s one librarian left, Ida Loame, and she’s chained herself to the large-print section. She’s asked if you’ve got a spare padlock.",
      answers: [
        {
          label: "Bring a padlock",
          line: "You were chained up with Ida Loame for four days. People read to you through the letterbox. The council said that it couldn’t legally open the door without letting in a queue.",
          energy: 20,
          odds: 60,
          mood: 15,
          name: 7,
          lose: {
            line: "They cut the chains on the fourth day. A man was already up a ladder with a sign that said ‘Wick’. Ida Loame stamped your hand on the way out. It took a week to wash off, and you didn’t try very hard.",
            mood: -6,
            name: 4,
          },
        },
        {
          label: "Send a cheque",
          line: "You sent a cheque. Ida Loame sent you a receipt and a fine from when you were nine.",
          cash: -1500,
          mood: 2,
        },
        {
          label: "Say that you’re busy writing",
          line: "You were busy writing. It was a good morning’s work. You can get a candle there now that smells of books.",
          mood: -7,
        },
      ],
    }),
  },
  shelf: {
    after: { key: "library", years: 15, answers: [0], won: true },
    scene: () => ({
      title: "Ida Loame’s desk",
      text: "Ida Loame has retired, and the library’s still there. There’s a girl of eight who’s read everything up to M. She’d like to know if you’re the one under your letter. She says that yours is always out, and that it isn’t fair.",
      answers: [
        {
          label: "Give her your own copy",
          line: "You gave her your own copy, with all your crossings-out in it. She brought it back in a week. She’d crossed out two more, and you agreed with both.",
          mood: 17,
        },
        {
          label: "Put yourself on the waiting list, behind her",
          line: "It came to you in the spring. There was a hair slide in it, and a note to whoever was next that said, “It’s sad but keep going.”",
          mood: 16,
        },
      ],
    }),
  },
  banned: {
    odds: 0.85,
    when: (_, q) => q.name >= 15 && q.books.length >= 1,
    scene: (_, q) => ({
      title: "Unsuitable",
      text: `A school has banned ${latest(q)}. They’ve put it in a locked cupboard. The headmaster says that page sixty would upset people. You’ve looked at page sixty. It’s a description of a headmaster.`,
      answers: [
        {
          label: "Send them a better lock",
          line: "You sent a very good lock, with a note. By the end of term every child in the school had read it under a desk. It’s the best sales you’ve ever had in one building.",
          cash: 2500,
          name: 8,
          mood: 11,
        },
        {
          label: "Go and talk to the headmaster",
          line: "You had tea with the headmaster. He’d read it four times. “It’s the slippers,” he said. “How did you know about the slippers?” You hadn’t. He unlocked the cupboard himself.",
          energy: 5,
          mood: 9,
        },
      ],
    }),
  },
  borrowed: {
    odds: 0.85,
    when: (s, q) => s.age >= 26 && any(s, q),
    scene: (s, q) => {
      const f = s.people.friend.name;
      return {
        title: "The last line",
        text: `The last line of ${latest(q)} is the one that everybody quotes. It’s on tea towels. You were clearing out a drawer today and you found it. It’s in a letter that ${f} sent you when you were both nineteen.`,
        answers: [
          {
            label: "Show it to the newspapers",
            line: `It was on the front page for a day. Then everybody wanted to know what else ${f} had said. ${f} has sent the tea-towel people a bill.`,
            friend: 20,
            name: -8,
            mood: 7,
          },
          {
            label: "Put the letter back",
            line: "You put the letter back, and then moved it, and then moved it again. You dry up with the plain one.",
            mood: -8,
          },
        ],
      };
    },
  },
  towel: {
    after: { key: "borrowed", years: 9, answers: [1] },
    scene: (s) => {
      const f = s.people.friend.name;
      return {
        title: "The tea towel",
        text: `You’re drying up at ${f}’s. ${f} hands you a tea towel with your last line on it. “I’ve always liked that,” says ${f}. “It’s funny. It sounds like something I’d say.” ${f} is looking at you, and it isn’t a question, and it’s been years.`,
        answers: [
          {
            label: "“It is”",
            line: `“I know,” said ${f}. “I’ve got the letter you sent back. You said that it was a bit much.” You laughed until you broke a plate. You’ve signed the tea towel, both of you.`,
            friend: 18,
            mood: 15,
          },
          {
            label: "Go on drying",
            line: `You went on drying. You dried things that weren’t wet. ${f} folded the tea towel in four and put it away in a drawer.`,
            friend: -22,
            mood: -14,
          },
        ],
      };
    },
  },
  iceland: {
    odds: 0.85,
    when: any,
    scene: (_, q) => ({
      title: "Very big in Iceland",
      text: `${latest(q)} has sold more copies in Iceland than in all the other countries put together. You’ve had the last chapter put back into English. It isn’t yours. Your translator, Sigga, has given it a different ending. In hers, somebody comes back.`,
      answers: [
        {
          label: "Ask for your ending back",
          line: "They printed yours. Iceland wrote to you, nearly all of it. They were very polite. They asked who’d hurt you.",
          mood: -4,
          nerve: 5,
        },
        {
          label: "Keep Sigga’s, and give her half",
          line: "You gave Sigga half. She said that she hadn’t changed the ending, she’d only waited a bit longer than you did.",
          cash: 6000,
          mood: 12,
          name: 5,
        },
      ],
    }),
  },
  prize: {
    soon: true,
    when: (s, q) =>
      q.books.at(-1)?.out === s.age - 1 && q.books.at(-1)!.quality >= 70,
    scene: (_, q) => ({
      title: "The Long Lamp",
      text: `${latest(q)} is up for the Long Lamp, which is the big one. It’s a real lamp. There are six of you at a round table, all clapping for each other and looking at the lamp. You’ve got a speech in one pocket and a brave face in the other.`,
      answers: [
        {
          label: "Hope for the lamp",
          line: "You won it. You got up, and the speech had gone, and it turned out to be a list for the shops. You read it out. People have said that it was the best speech they ever heard about onions.",
          odds: 35,
          cash: 15000,
          name: 20,
          nerve: 15,
          mood: 20,
          do: () => {
            q.books.at(-1)!.prize = true;
          },
          lose: {
            line: "You didn’t win it. You clapped so well that somebody from television asked who you were. On the way out you switched the lamp off, for a second, just to have done it.",
            mood: -8,
            name: 6,
          },
        },
        {
          label: "Stay at home and work",
          line: `You stayed at home. ${up(editor(q))} rang at midnight to tell you who’d won. It wasn’t you. You’d written two good pages by then, and it took you a moment to remember what she was talking about.`,
          nerve: 12,
          mood: 4,
        },
      ],
    }),
  },
};

// Where writing runs into the rest of your life, and the end of it.
const later: Record<string, Scene> = {
  nose: {
    odds: 0.95,
    when: (s, q) => !!child(s) && q.books.length >= 1,
    scene: (s, q) => {
      const c = child(s)!;
      return {
        title: "The child in chapter two",
        text: `${c.name} has found ${latest(q)}. There’s a child in chapter two who tells lies and has a funny walk. ${c.name} has come down in the middle of the night, walking very carefully, to ask who it is.`,
        answers: [
          {
            label: "Say that it’s you, at that age",
            line: `It was, mostly. ${c.name} made you do the walk. You did it the length of the hall, and ${c.name} did it back, and it’s the same walk.`,
            mood: 15,
            do: () => shift(s, c, { warm: 9, trust: 8 }),
          },
          {
            label: "Say that it’s only a story",
            line: `“That’s what the child in chapter two says,” said ${c.name}, and went back to bed.`,
            mood: -5,
            do: () => shift(s, c, { trust: -8 }),
          },
        ],
      };
    },
  },
  paws: {
    odds: 0.95,
    when: (s, q) => !!companion(s) && !!q.work && q.work.pages >= 20,
    scene: (s, q) => {
      const { name, pet } = companion(s)!;
      return {
        title: "An addition",
        text: `${name} has been ${pet.kind === "cat" ? "asleep on the keys" : "at the desk"} while you were out. There’s a new paragraph in the middle of ${title(q.work!)}. It says “jjjjjjjjj kk” and then, somehow, “help”. You’ve read it in place. It does something.`,
        answers: [
          {
            label: "Leave it in",
            line: `You left it in. ${up(editor(q))} took out the paragraph before it and the paragraph after it. ${name} gets a fish on publication days.`,
            mood: 10,
            do: () => {
              q.work!.depth = Math.min(60, q.work!.depth + 8);
            },
          },
          {
            label: "Take it out",
            line: `You took it out. ${name} sat on the page where it had been and looked at you until supper.`,
            mood: 3,
          },
        ],
      };
    },
  },
  lyric: {
    odds: 0.95,
    when: (s, q) => !!s.band && s.band.split === undefined && any(s, q),
    scene: () => ({
      title: "Too many words",
      text: "Your band would like you to write something short. You’ve given them nine pages. There’s a footnote in the chorus. They’ve asked, as friends, if any of it could be ‘la’.",
      answers: [
        {
          label: "Cut it down to ‘la’",
          line: "You cut nine pages to eleven words and some la. It took longer than a novel. You’d forgotten that you could say a thing and then stop.",
          nerve: 12,
          mood: 8,
        },
        {
          label: "Defend the footnote",
          line: "They play it with the footnote in. People go to the bar during the song and come back for the footnote.",
          mood: 8,
          name: 2,
        },
      ],
    }),
  },
  self: {
    odds: 0.95,
    when: (s, q) => !!s.acting && s.acting.left === undefined && any(s, q),
    scene: (_, q) => ({
      title: "Read by the author",
      text: `They want ${latest(q)} read aloud, for people in cars. You’re a writer who acts, so you’ve been asked. You’re in a cupboard with a microphone. You’ve just got to a sad bit that you’ve never said out loud, and there are three hundred more pages.`,
      answers: [
        {
          label: "Read it as yourself",
          line: "You read it as yourself. You had to stop four times. They left the stops in. A man wrote to say that he’d driven past his house and round again.",
          energy: 15,
          cash: 4000,
          name: 6,
          mood: 7,
        },
        {
          label: "Do the voices",
          line: "You did all the voices. There are forty people in it, and a horse. The reviews mostly mention the horse.",
          energy: 15,
          cash: 4000,
          mood: 9,
        },
      ],
    }),
  },
  obituary: {
    odds: 0.9,
    late: true,
    when: (s, q) => s.age >= 62 && any(s, q),
    scene: (s, q) => ({
      title: "You, 1 column",
      text: `The newspaper has printed your obituary. It’s by mistake. You’re reading it over breakfast. It says that you were ${s.age}, that you’ll be missed, and that ${title(q.books[0])} was ‘nearly’ a great book. Your books have sold out everywhere by lunchtime.`,
      answers: [
        {
          label: "Write in about the ‘nearly’",
          line: "They printed a correction. It said that you were alive, and that they stood by the ‘nearly’.",
          cash: 3000,
          mood: 11,
        },
        {
          label: "Leave it until the end of the week",
          line: "You left it until the Friday. Three people wrote lovely things about you, and one came round for a ladder that you’d borrowed. You’ve never sold so many.",
          cash: 7000,
          mood: 9,
          name: 4,
        },
      ],
    }),
  },
  word: {
    odds: 0.8,
    late: true,
    when: (s, q) => s.age >= 70 && any(s, q),
    scene: () => ({
      title: "The thing you open",
      text: "You’ve lost a word. It’s the one for the thing that you open to go into a room. You’ve used it ten thousand times. You stand in the hall with your hand on it. It’s the fourth this month, and you’ve been writing them down on a card, when they come back.",
      answers: [
        {
          label: "Tell somebody",
          line: "You told the doctor and then everybody else. They were kind. Somebody’s put labels on the whole house, in good clear capitals, and some of them are jokes.",
          mood: 4,
        },
        {
          label: "Write about it, while you can",
          line: "It’s the shortest thing you’ve done. There are gaps in it where the words wouldn’t come, and you left them there, and people say that the gaps are the part they can’t get over.",
          energy: 10,
          name: 10,
          mood: 7,
        },
      ],
    }),
  },
  withdrawn: {
    odds: 1,
    late: true,
    when: (s, q) => s.age >= 66 && q.books.length >= 2,
    scene: (_, q) => ({
      title: "Fifty cents",
      text: `${title(q.books[0])} is in a box outside a charity shop, for fifty cents. Inside it, in careful ink, somebody’s written, “To Jean. This is what I couldn’t say. R.” Underneath, in pencil, it says, “Read it. Yes. J.”`,
      answers: [
        {
          label: "Buy it",
          line: "You bought it. There’ve been launches, and readings, and a cheese board. It’s the only one of yours that you’d go back into the house for.",
          mood: 18,
        },
        {
          label: "Put it at the front of the box",
          line: "You put it at the front, with the cover facing out. A boy bought it while you were still across the road. He opened it at the ink, and stood there, and let his bus go.",
          mood: 18,
        },
      ],
    }),
  },
  drawer: {
    odds: 1,
    when: (s, q) => !!q.drawer && s.age >= q.drawer.shut + 10,
    scene: (s, q) => ({
      title: "The bottom drawer",
      text: `The bottom drawer’s stuck. You had to take the whole desk apart. ${title(q.drawer!)} is in there, where you left it. You’ve read the first page standing up, and the second. You don’t remember writing it. Whoever did was angry, and much better than you’d thought.`,
      answers: [
        {
          label: "Finish it",
          line: "You sat down on the floor among the bits of desk and picked up where you’d stopped. You only changed the one sentence. It was the one you’d given up on.",
          energy: 10,
          nerve: 20,
          mood: 12,
          do: () => {
            const w: Work & { shut?: number } = { ...q.drawer! };
            delete w.shut;
            // Whatever’s on the desk swaps places with it.
            const other = q.work;
            q.work = {
              ...w,
              pages: Math.min(100, w.pages + 15),
              depth: Math.min(60, w.depth + 20),
            };
            if (other && other.pages >= started)
              q.drawer = { ...other, shut: s.age };
            else delete q.drawer;
          },
        },
        {
          label: "Shut it again",
          line: "You put the desk back together round it. It opens perfectly well now. You haven’t.",
          mood: -4,
        },
      ],
    }),
  },
};
export const scenes: Record<string, Scene> = {
  ...readers,
  ...trade,
  ...later,
};
