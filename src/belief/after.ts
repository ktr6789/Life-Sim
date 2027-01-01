import type { Life } from "../life";
import { endRelationship } from "../relationships/romance";
import { familyParents, parentLabel } from "../relationships/shared";
import type { Story } from "./events";
import { been, cast, depart, did, first, raise, setOut, shift } from "./state";

const old = (s: Life) =>
  familyParents(s).find(
    (id) =>
      s.people[id].lostAt > s.age && s.age >= 35 && s.people[id].trust > 20,
  );
// The last road that ended, for people who are between things.
const lastRoad = (s: Life) => s.belief?.past.at(-1);

// Losing it, fighting it and keeping it to yourself.
export const afterStories: Record<string, Story> = {
  radio: {
    on: ["against"],
    odds: 1,
    yearly: 0.45,
    scene: (s) => {
      const { zeal } = cast(s);
      return {
        title: "Twelve minutes on the radio",
        text: `They’ve put you on against ${zeal}. ${first(zeal)} has a cold and a photograph of a dead sister, and believes every word. You’ve got four facts and a joke about a sheep. The red light’s on. “So,” says the presenter. “Is ${first(zeal)} an idiot?”`,
        answers: {
          sheep: [
            "Do the sheep",
            {
              standing: 16,
              faith: -4,
              cheer: 5,
              voice: 3,
              deed: "sheep",
              name: zeal,
            },
            () => {
              if (s.belief!.rank === 0) raise(s, 1);
              return `It was very funny. People have it as a ringtone. You’ve been offered a column. ${first(zeal)} laughed as well, being polite, and then had to look for a tissue, and it wasn’t altogether the cold.`;
            },
          ],
          no: [
            `Say no, ${first(zeal)} isn’t`,
            { standing: 4, faith: 6, cheer: 4, deed: "fair", name: zeal },
            `You said that ${first(zeal)} was wrong and not an idiot, and that those were different things. There was a silence on national radio. ${first(zeal)} sends you cough sweets now. You’ve never been asked back.`,
          ],
          facts: [
            "Do all four facts",
            { standing: 9, faith: -4 },
            () => {
              if (s.belief!.rank === 0) raise(s, 1);
              return `You did all four. They were good ones. A man rang in to say he’d been a believer for forty years and you’d finished it, just now, while he was doing the potatoes. He didn’t sound pleased. He asked what he was meant to do with the rest of the afternoon.`;
            },
          ],
        },
      };
    },
  },
  widow: {
    on: ["against"],
    odds: 0.9,
    yearly: 0.35,
    when: (s) => s.belief!.standing >= 25,
    scene: (s) => {
      const { saved } = cast(s);
      return {
        title: `${saved} was happy`,
        text: `You’ve proved it. The man who gives messages from the dead gets them from the telephone directory. You did it on stage, with a slide. ${saved} was in the third row. For two years ${saved} has had a message every Friday from somebody called Alec. It’s Friday.`,
        answers: {
          tea: [
            `Go and sit with ${saved}`,
            {
              cheer: -4,
              faith: 6,
              standing: 2,
              tire: 20,
              deed: "alec",
              name: saved,
            },
            `You were let in. There were two cups out. “I did know,” said ${saved}. “I’m not stupid. I just liked the going.” You go on Fridays now. You talk about Alec. He sounds awful.`,
          ],
          slide: [
            "Put it in the show",
            { standing: 14, faith: -8, cheer: -4 },
            () => {
              if (s.belief!.rank === 1) raise(s, 2);
              return `It’s the best eleven minutes in the show. It’s on in forty towns. You do ${saved}’s voice. Every so often the front row laughs, and there’s somebody in it who doesn’t.`;
            },
          ],
          money: [
            "Get the money back",
            {
              standing: 8,
              cheer: 8,
              heat: 4,
              deed: "got it back",
              name: saved,
            },
            `You stood on his doorstep with a camera until he paid back all of it, for ${saved} and sixty others. He said, “You think they’ll thank you?” Four of them did. One sent you a message from her husband, telling you to mind your own business.`,
          ],
        },
      };
    },
  },
  mothers: {
    on: ["against"],
    odds: 0.85,
    yearly: 0.35,
    when: (s) => !!old(s),
    scene: (s) => {
      const id = old(s)!;
      const who = parentLabel(s, id);
      return {
        title: `${who} would like the bell`,
        text: `${who} has written down what’s wanted, for when it happens. There’s to be a bell. There’s to be a Keeper, in the coat, and everybody’s to do the wait. “I know what you think,” says ${who}. “You’ve told everybody what you think. I heard it at the hairdresser’s. I’d like you to be the one who rings it.”`,
        answers: {
          yes: [
            "Say you’ll ring it",
            { faith: 6, cheer: 6, standing: -4, deed: "will ring", name: who },
            () => {
              s.people[id].trust = Math.min(100, s.people[id].trust + 18);
              return `“Eight,” said ${who}. “Don’t get clever.” You practised, on a saucepan. ${who} listened from the other room, and called out that you were rushing.`;
            },
          ],
          no: [
            "Say you can’t stand up there and lie",
            { faith: -8, standing: 2, cheer: -8 },
            () => {
              s.people[id].trust = Math.max(0, s.people[id].trust - 22);
              return `“It isn’t a lie,” said ${who}. “It’s a bell.” ${who} folded up the piece of paper. You’ve won that argument about four hundred times since, on your own, in the car.`;
            },
          ],
          other: [
            `Find somebody who’ll do it properly, and say you’ll stand next to them`,
            { cheer: 3, faith: 2 },
            () => {
              s.people[id].trust = Math.min(100, s.people[id].trust + 8);
              return `${who} said that would do. Then, a bit later, “You’ll still be able to hear it, from there.” You said that was rather the trouble.`;
            },
          ],
        },
      };
    },
  },
  signs: {
    on: ["against"],
    odds: 0.75,
    yearly: 0.25,
    when: (s) => s.belief!.rank >= 1,
    scene: (s) => {
      const { owed } = cast(s);
      return {
        title: "You’ve got followers",
        text: `${owed} read your column, left a perfectly happy bellhouse and has come to thank you. A group of thirty meets on Sundays. They’ve all got badges with your face on. They read bits of you aloud and then sit quietly for a minute. “It’s not a silence,” says ${first(owed)}. “It’s a gap.”`,
        answers: {
          tell: [
            "Tell them what it looks like",
            { faith: 4, cheer: 10, standing: -4 },
            `They thought about it. ${first(owed)} wrote it down. The next Sunday, everybody was issued with a doubt. You’ve stopped going. They keep a chair for you.`,
          ],
          robe: [
            "Oh, go on, then",
            { cheer: 6, faith: 10, deed: "circle", name: owed },
            () => {
              setOut(s, "own");
              s.belief!.creed = {
                name: "the Sunday Sceptics",
                core: "me",
                rule: "none",
                ask: "tin",
              };
              s.belief!.crowd = 30;
              return "You said a few words. Then there was a rota for the few words. By the summer you were wearing something with sleeves. You’re the only person in the room who thinks it’s funny, and you’ve stopped mentioning it.";
            },
          ],
          home: [
            `Send ${first(owed)} back to the bellhouse`,
            { faith: 6, cheer: 2, deed: "sent back", name: owed },
            `“But it isn’t true,” said ${first(owed)}. You said no, but there were sandwiches, and that they’d known each other since they were five. ${first(owed)} went back. They’d kept the rota open. ${first(owed)} does it without believing a word, which you hear is quite common.`,
          ],
        },
      };
    },
  },
  sink: {
    on: ["quiet"],
    odds: 1,
    yearly: 0.4,
    scene: (s) => {
      const who = s.dating ? s.people.peer.name : s.people.friend.name;
      return {
        title: "What are you doing?",
        text: `Every night you turn off the kitchen light, put one hand on the edge of the sink and stand there for a bit. It’s about the only thing you’ve never told anybody. ${who} has come down for a glass of water and has turned on the light. “What are you doing?”`,
        answers: {
          tell: [
            "Say what you’re doing",
            {
              faith: 6,
              cheer: 8,
              peer: s.dating ? 10 : 0,
              friend: s.dating ? 0 : 8,
              deed: "told one",
              name: who,
            },
            `You said it. It took about eleven words and you went red. ${who} thought about it, turned off the light again and put a hand on the edge of the sink, next to yours. Neither of you said when to stop.`,
          ],
          tap: [
            "Say you’re checking the tap",
            { faith: 2, cheer: 2 },
            `“Is it dripping?” said ${who}. You said not now. ${who} bought a new washer the next day and fitted it, and you’ve had to stand there with your hand on a very good tap.`,
          ],
          nothing: [
            "Say nothing, and hope they’ll go away",
            { faith: 4, peer: s.dating ? -4 : 0 },
            `${who} got the water and went. Halfway up the stairs you heard ${who} stop, for about as long as you usually do, and then carry on.`,
          ],
        },
      };
    },
  },
  ward: {
    on: ["quiet"],
    odds: 0.8,
    yearly: 0.2,
    scene: (s) => {
      const { doubt } = cast(s);
      return {
        title: "The person in the next bed",
        text: `You were in overnight for something that turned out to be nothing. ${doubt}, in the next bed, is in for something that didn’t. It’s ten to four. “You awake?” says ${first(doubt)}. “I don’t believe in anything. I never have. I’d just like somebody to say something, and I don’t want it to be bloody ‘everything happens for a reason’.”`,
        answers: {
          true: [
            "Say what you do, about the sink",
            { faith: 10, cheer: 4, deed: "next bed", name: doubt },
            `You told ${first(doubt)} about the sink. There was a very long pause. “That’s it?” said ${first(doubt)}. “You just stand there?” You said that was it. “I could do that,” said ${first(doubt)}, and put a hand on the rail of the bed.`,
          ],
          bus: [
            "Talk about buses until it gets light",
            { cheer: 6, faith: 2, deed: "next bed", name: doubt },
            `${first(doubt)} had driven the 44 for thirty years and had views. By six you knew every stop. The sun came up over the car park. “Terminus,” said ${first(doubt)}, quite cheerfully. You still get the 44 sometimes, and don’t get off.`,
          ],
          sleep: [
            "Pretend to be asleep",
            { faith: -8, cheer: -12 },
            `You kept your eyes shut and breathed. “Fair enough,” said ${first(doubt)}, after a while, to the ceiling. In the morning they’d changed the sheets, and you’ve never told anybody, though you’ve told the sink.`,
          ],
        },
      };
    },
  },
  bump: {
    odds: 0.9,
    yearly: 0.3,
    when: (s) =>
      ["flock", "cloister", "stage", "own"].includes(lastRoad(s)?.road ?? "") &&
      s.age - lastRoad(s)!.to >= 2,
    scene: (s) => {
      const { mentor, zeal } = cast(s);
      const gone =
        !!did(s, "lied kindly") ||
        !!did(s, "told the truth") ||
        !!did(s, "rang nine");
      const who = gone || did(s, "blamed") ? zeal : mentor;
      return {
        title: "In the queue at the post office",
        text: `${who} is in front of you in the queue, with a parcel. You haven’t spoken since you stopped. ${first(who)} has turned round, and has gone through several faces, and has settled on a real one. “We still put your chair out,” says ${first(who)}. “It’s not a hint. It’s just that then there’s an even number.”`,
        answers: {
          sit: [
            "Go and sit in it",
            { faith: 14, cheer: 8 },
            () => {
              setOut(s, "flock");
              shift(s, { standing: 15 });
              return "You went and sat in it. Nobody said anything. The person next to you moved the hymn book two inches so that you could share it, and you both pretended to be able to sing.";
            },
          ],
          tea: [
            "Go for a cup of tea instead",
            { cheer: 8, faith: 2, deed: "tea", name: who },
            `You talked for three hours, and not about that. ${first(who)} hates the new curtains. At the end ${first(who)} said, “I do miss you being wrong on Tuesdays,” and you’ve had tea on Tuesdays ever since.`,
          ],
          chair: [
            "Tell them to put the chair away",
            { faith: -6, cheer: -2 },
            `“Right,” said ${first(who)}. “I’ll tell them.” The parcel was for Peru and it took ages. You both stood there. You’ve heard that they’ve put it away, and that somebody trips over the space.`,
          ],
        },
      };
    },
  },
  memoir: {
    odds: 0.7,
    yearly: 0.25,
    when: (s) =>
      (been(s, "group") ||
        been(s, "own") ||
        been(s, "stage") ||
        been(s, "cloister")) &&
      (lastRoad(s)?.to ?? s.age) <= s.age - 3,
    scene: (s) => {
      const { press } = cast(s);
      return {
        title: `${press} would like to buy you lunch`,
        text: `${press} is making a programme about people who used to believe things. The channel will pay $14,000 for four hours in a chair with a glass of water. “We’d want you to cry,” says ${first(press)}, “but only if you were going to.” They’ve already got the music.`,
        answers: {
          sell: [
            "Sit in the chair",
            {
              cash: 14000,
              standing: -6,
              faith: -4,
              voice: 3,
              deed: "programme",
              name: press,
            },
            "You told it well. They cut the part where you said that you’d been happy. A stranger hugged you at a bus stop, and somebody who’d been there with you wrote to say, “That isn’t how it was. You were the one who made us laugh.”",
          ],
          fair: [
            "Do it for nothing, if they keep in the good bits",
            { cheer: 8, faith: 4, deed: "programme", name: press },
            `${first(press)} kept them in and lost an argument about it. It’s an odd programme. People ring in to ask what it’s against. There’s one long shot of you laughing about a cabbage, or a goat, or whatever it was, and you look about twenty.`,
          ],
          no: [
            "Have the lunch",
            { cheer: 5 },
            "You had the lunch. You had the fish and two puddings, and asked questions about television. It was a very good lunch. At the end you shook hands, and you could both see it lying there on the table, and neither of you picked it up.",
          ],
        },
      };
    },
  },
  convert: {
    on: ["flock", "against", "quiet"],
    odds: 0.45,
    yearly: 0.12,
    when: (s) => s.dating && s.age - s.belief!.since >= 4,
    scene: (s) => {
      const peer = s.people.peer;
      const loud = s.belief!.road === "against";
      return {
        title: loud
          ? `${peer.name} has found something`
          : `${peer.name} wants out of Sundays`,
        text: loud
          ? `${peer.name} has been going to a bellhouse on Wednesdays, for six months, and telling you it was Pilates. You found out from the lack of a mat. “I was going to say,” says ${peer.name}. “It’s just that you’ve got a show about it.”`
          : `${peer.name} came with you for years and sat on the outside edge. “I can’t do it any more,” says ${peer.name}. “I’m not cross. I’d just like to have Sundays. I’d like to have them with you, but I know that’s not how it works.”`,
        answers: {
          both: [
            loud
              ? "Drive there and wait in the car"
              : "Say you’ll be back by twelve",
            { peer: 16, cheer: 6, faith: loud ? 6 : -2 },
            loud
              ? `You wait in the car with the radio on. In March it was cold, and somebody came out with a cup of tea and didn’t say a word about anything. ${peer.name} comes out looking rinsed. You’ve cut eleven minutes from the show.`
              : `You’re back by twelve. ${peer.name} makes eggs. You’ve noticed that you hurry the last bit now, and that the eggs are very good, and that you’d find it hard to say which of them you’re giving thanks for.`,
          ],
          argue: [
            "Have it out, properly, with evidence",
            { peer: -22, cheer: -6, standing: 2 },
            () => {
              if (peer.trust < 22) {
                endRelationship(
                  s,
                  `You had it out, with evidence. ${peer.name} listened. “You’re right,” said ${peer.name}. “You’re always right. I’d like to go and live with somebody who isn’t.”`,
                );
                return "";
              }
              return `You won. You’ve got the kitchen to yourself. ${peer.name} does the crossword in the other room and no longer asks you for the long ones.`;
            },
          ],
          stop: [
            loud ? "Cancel the tour" : "Stop going as well",
            { peer: 20, cheer: 2, faith: loud ? 8 : -10 },
            () => {
              depart(s, "love");
              if (loud) setOut(s, "quiet");
              return loud
                ? `You cancelled the tour. There’s a very annoyed man in Ballarat. On Wednesday you both went. You sat on the edge of the row, arms folded, and the bell went, and ${peer.name} took your hand in the gap.`
                : `You stopped. You had Sundays. You went to garden centres. In June, in the car park of one, a bell went somewhere, and ${peer.name} turned off the engine without being asked and let you listen.`;
            },
          ],
        },
      };
    },
  },
};
