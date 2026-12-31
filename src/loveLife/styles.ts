import type { Life } from "../life";
import { married } from "../relationships/romance";
import { money } from "../relationships/shared";
import type { Story } from "./events";
import { trades } from "./people";
import {
  begin,
  cast,
  due,
  face,
  part,
  past,
  portrait,
  so,
  sync,
  take,
  them,
  together,
  wealth,
  wins,
} from "./state";

const years = (s: Life, way: "single" | "true" | "breaker" | "open") =>
  s.loveLife?.ways[way] ?? 0;
const hearts = (s: Life) => s.loveLife?.tally.hearts ?? 0;
const altars = (s: Life) => s.loveLife?.tally.altars ?? 0;
const alone = (s: Life) => !s.dating && !!face(s);
// Going back to somebody doesn’t make two of them.
const leftOver = (s: Life) => [
  ...new Set(
    past(s)
      .filter((m) => m.how !== "died")
      .map((m) => m.name),
  ),
];
const rich = (s: Life) => s.dating && wealth(them(s)) >= 3;
const third = (s: Life) => s.loveLife?.third;

export const styleStories: Record<string, Story> = {
  exclub: {
    odds: 0.7,
    yearly: 0.2,
    style: ["serial", "breaker"],
    when: (s) => leftOver(s).length >= 3,
    scene: (s) => {
      const list = leftOver(s).slice(-3);
      const { pal } = cast(s);
      return {
        title: "They’ve started a group",
        text: `It’s ${pal}’s birthday, and ${pal} has never been good at lists. ${list.slice(0, 2).join(", ")} and ${list[2]} are all at the same end of the bar. They’ve been comparing. As you come in, one of them does the way you say “basically”, and the other two applaud.`,
        answers: {
          join: [
            "Buy a round and ask for the full report",
            () =>
              so(
                s,
                { cash: -80, cheer: 9, hope: 10, talk: -8, deed: "exclub" },
                `It was thorough. There were headings. “Not unkind,” said ${list[0]}, “just always looking at the next bus.” It’s the most useful evening you’ve ever paid $80 for.`,
              ),
          ],
          speech: [
            "Do the voice back at them",
            () =>
              so(
                s,
                { cheer: 7, talk: 5, deed: "exclub" },
                `You did all three of them, in order. ${list[2]} threw an olive. They’ve added you to the group. It’s called Basically.`,
              ),
          ],
          window: [
            "Leave by the smoking area",
            () =>
              so(
                s,
                { cheer: -7, hope: -4 },
                `There’s a fence. You were on top of it when you heard ${list[1]} say, “There, that. That’s exactly what I mean.”`,
              ),
          ],
        },
      };
    },
  },
  tables: {
    odds: 0.8,
    yearly: 0.3,
    style: ["breaker"],
    when: (s) => alone(s) && hearts(s) >= 2,
    scene: (s) => {
      const p = face(s, 1);
      return {
        title: "They forgot your name",
        text: `You did all of it. The look, the pause, the thing with the sleeve. ${p.name} watched politely, like somebody watching a card trick they own. “You’re very good,” said ${p.name}, and left with an umbrella. It’s been nine days. You’ve been near three umbrella shops.`,
        answers: {
          ask: [
            "Find them, and ask properly, with no tricks",
            () => {
              if (wins(s, "tables", 50 - begin(s).talk / 5)) {
                take(s, p, 50, { strain: 10 });
                so(
                  s,
                  {
                    cheer: 18,
                    hope: 20,
                    talk: -15,
                    deed: "tables",
                    name: p.name,
                  },
                  `“That’s better,” said ${p.name}. “You’ve gone a funny colour.” You had. You’ve got nothing up your sleeve. It’s terrifying. You’ve bought your own umbrella so there’s one each.`,
                );
              } else
                so(
                  s,
                  {
                    cheer: -20,
                    hope: -10,
                    talk: -5,
                    deed: "own medicine",
                    name: p.name,
                  },
                  `“I went out with your ${hearts(s)}${hearts(s) === 2 ? "nd" : hearts(s) === 3 ? "rd" : "th"} one’s cousin,” said ${p.name}. “I know how it goes.” So this is what it’s like. It’s mostly in the stomach.`,
                );
            },
          ],
          harder: [
            "Do the sleeve thing again, harder",
            () =>
              so(
                s,
                { cheer: -8, hope: -10, talk: 6 },
                `You did it three more times. On the third, ${p.name} straightened the sleeve for you, and patted it. You heard yourself say thank you.`,
              ),
          ],
          forget: [
            "Go home and count the ones who said yes",
            () =>
              so(
                s,
                { cheer: -5, hope: -8 },
                `You counted. It’s ${hearts(s)}. You got as far as trying to remember what they each had for breakfast, and you only knew about one.`,
              ),
          ],
        },
      };
    },
  },
  empty: {
    odds: 0.7,
    yearly: 0.25,
    style: ["breaker"],
    when: (s) => years(s, "breaker") >= 6 && !s.dating && begin(s).hope < 40,
    scene: (s) => ({
      title: "In case of emergency",
      text: "It’s a small operation and a short form. You’ve filled in your name, your date of birth and what you’re allergic to. The next box says who to ring. You’ve been looking at it for some time. The nurse says you can leave it blank. “People do,” the nurse says, very kindly.",
      answers: {
        old: [
          "Ring somebody whose heart you broke and ask",
          () => {
            const m = past(s)[0];
            const name = m?.name ?? cast(s).pal;
            so(
              s,
              { cheer: 8, hope: 18, talk: -10, deed: "form", name },
              `“You want me to be your emergency?” said ${name}. There was a long pause and some traffic. “I always was,” said ${name}. ${name} came, brought a magazine and told the nurse some things about you.`,
            );
          },
        ],
        blank: [
          "Leave it blank",
          () =>
            so(
              s,
              { cheer: -14, hope: -6, deed: "blank form" },
              "You left it blank. You were fine. You took a taxi home and the driver, who wasn’t meant to, helped you up the stairs.",
            ),
        ],
        friend: [
          `Write down ${s.people.friend.name}`,
          () =>
            so(
              s,
              { cheer: 3, pal: 8, hope: 4 },
              `You wrote down ${s.people.friend.name}, whom you hadn’t rung since spring. ${s.people.friend.name} was there before you’d come round, eating your biscuit.`,
            ),
        ],
      },
    }),
  },
  runner: {
    odds: 0.9,
    yearly: 0.35,
    style: ["runaway"],
    when: (s) => altars(s) >= 2,
    scene: (s) => {
      const n = altars(s);
      return {
        title: `Aisle be back`,
        text: `The local radio is doing a phone-in about you. They’ve got two florists, somebody’s mother and a vicar who’s changed the locks on his windows. The host wants the ${n}-times runaway to come in and explain. There’s a jingle.`,
        answers: {
          air: [
            "Go on and explain",
            () => {
              const good = wins(s, "runner", 55);
              begin(s).tally.gifts += 700;
              so(
                s,
                good
                  ? { cash: 700, cheer: 14, talk: 14, deed: "radio" }
                  : { cash: 700, cheer: -8, talk: 14, deed: "radio" },
                good
                  ? "You said, “I like being asked. I’ve never liked the bit where somebody shuts the door.” The switchboard lit up. A lot of them were married. They paid you $700, and you’ve been asked to open a window shop."
                  : "You said it was complicated. The next caller was somebody you’d left holding a cake. The host played the jingle. They paid you $700.",
              );
            },
          ],
          sorry: [
            "Ring in and apologise, one name at a time",
            () =>
              so(
                s,
                { cheer: 4, talk: -20, hope: 10, deed: "said sorry on air" },
                `You read out ${n === 2 ? "both names" : `all ${n} names`}. It took a while. Then somebody’s mother came back on the line and said, “Well,” and then, “All right, then.” They didn’t play the jingle.`,
              ),
          ],
          off: [
            "Turn the radio off",
            () =>
              so(
                s,
                { cheer: -2, talk: 5 },
                "You turned it off. You could hear it through the wall, and out of a van, and in the chemist’s.",
              ),
          ],
        },
      };
    },
  },
  stay: {
    odds: 0.8,
    yearly: 0.25,
    style: ["runaway"],
    when: (s) => alone(s) && altars(s) >= 2,
    scene: (s) => {
      const p = face(s, 2);
      return {
        title: "The one who leaves the window open",
        text: `${p.name} ${trades[portrait(s, p.id).trade][0]} and has heard all about you. Everyone has. On the first night ${p.name} opened the bedroom window as far as it goes, and put a chair under it. “So you know,” said ${p.name}. “I’m going to sleep. Do what you like.” It’s a bit cold in here.`,
        answers: {
          shut: [
            "Get up in the night and shut it",
            () => {
              const m = take(s, p, 62, { strain: 8 });
              m.known.push("nature");
              begin(s).due = begin(s).due.filter((k) => k !== "gifts");
              so(
                s,
                {
                  cheer: 18,
                  hope: 25,
                  talk: -10,
                  deed: "stayed",
                  name: p.name,
                },
                `You shut it. “Cold?” said ${p.name}, who wasn’t asleep. You’ve looked for the panic, in all the usual places. There’s a chair by the window and you put your clothes on it.`,
              );
              if (s.loveLife!.way === "runaway") delete s.loveLife!.way;
            },
          ],
          go: [
            "Go out of the window, out of habit",
            () =>
              so(
                s,
                { cheer: -14, hope: -10, deed: "habit", name: p.name },
                `You were in the garden before you’d woken up properly. ${p.name} looked down at you and dropped your shoes, one at a time, quite carefully. You’d never been let go of before. It’s different.`,
              ),
          ],
        },
      };
    },
  },
  viral: {
    odds: 0.7,
    yearly: 0.3,
    style: ["romantic"],
    when: (s) => (s.loveLife?.tally.gestures ?? 0) >= 1,
    scene: (s) => {
      const n = s.dating ? s.people.peer.name : "the person you did it for";
      return {
        title: "Eleven million people",
        text: `Somebody filmed your last big gesture from a balcony. Eleven million people have watched it. Half of them cried, a quarter say it’s staged and the rest have noticed your trousers. A yoghurt company would like you to do it again, with yoghurt.`,
        answers: {
          sell: [
            `Do it again, with yoghurt · ${money(4000)}`,
            () =>
              so(
                s,
                {
                  cash: 4000,
                  cheer: -3,
                  talk: 10,
                  close: s.dating ? -10 : 0,
                  strain: 12,
                  deed: "yoghurt",
                },
                `It took nineteen takes. ${s.dating ? `${n} said the first one had been theirs, and now it was strawberry.` : "On the last one you cried, and they said it was too much."}`,
              ),
          ],
          keep: [
            "Say it was only ever for one person",
            () =>
              so(
                s,
                {
                  cheer: 10,
                  close: s.dating ? 10 : 0,
                  hope: 8,
                  strain: -10,
                  deed: "one person",
                },
                s.dating
                  ? `${n} had watched it, it turned out, about four hundred of the eleven million times.`
                  : "You said it in two lines and turned off your phone. A stranger on the bus touched your sleeve and got off.",
              ),
          ],
          trousers: [
            "Reply to everyone about the trousers",
            () =>
              so(
                s,
                { cheer: 2, talk: 6, tire: 15 },
                "You replied to nine hundred people. The trousers were a gift. You’ve lost some of the moral high ground.",
              ),
          ],
        },
      };
    },
  },
  poor: {
    odds: 0.7,
    yearly: 0.18,
    style: ["digger"],
    when: (s) => rich(s) && together(s) >= 2,
    scene: (s) => {
      const n = s.people.peer.name;
      const real = wins(s, "poor:real", 45);
      return {
        title: "It’s all gone",
        text: `${n} is sitting on the edge of the bath. “It’s all gone,” says ${n}. “The lot. There was a man with a very good website.” ${n} is watching you in the mirror, quite closely. “Would you still?” says ${n}.`,
        answers: {
          stay: [
            "Say yes, and sit on the bath too",
            () => {
              sync(s);
              const m = them(s);
              if (real) {
                m.trade = "bees";
                if (m.secret === "rich") m.secret = "none";
              }
              so(
                s,
                {
                  cheer: 6,
                  close: 15,
                  trust: 20,
                  strain: -20,
                  hope: 10,
                  deed: real ? "poorer" : "tested",
                  name: n,
                },
                real
                  ? `It was all gone. You live on what there is. ${n} has got a job moving bees and comes home happy and swollen. You keep waiting to mind, and it keeps not coming.`
                  : `“Good,” said ${n}, and got up, and flushed. It wasn’t gone. It had been ${n}’s sister’s idea. You’re allowed to be furious, and you were, in a much bigger bath.`,
              );
            },
          ],
          go: [
            "Say you need to make a phone call",
            () => {
              part(
                s,
                real
                  ? `You made the call from the drive. By the time you’d found your charger ${n} had already put your cases out. ${n} had packed them very neatly.`
                  : `You rang a lawyer from the hall. ${n} listened from the stairs. “It’s not gone,” said ${n}. “But you are.”`,
                "leftyou",
              );
              so(
                s,
                { cheer: -8, talk: 14, hope: -6, deed: "caught out", name: n },
                real
                  ? "You heard later that somebody from the bee club had moved in."
                  : "You got the phone call you deserved, which was charged by the minute.",
              );
            },
          ],
          sums: [
            "Ask exactly how much is gone",
            () =>
              so(
                s,
                { trust: -14, strain: 18, cheer: -4 },
                `You asked it nicely. ${n} looked at you for a while, and then told you, to the cent. You’ve been sleeping in the blue room. It’s a lovely room.`,
              ),
          ],
        },
      };
    },
  },
  spoons: {
    odds: 0.7,
    yearly: 0.18,
    style: ["digger"],
    when: (s) => rich(s) && together(s) >= 2 && married(s),
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Somebody’s counted the spoons",
        text: `${n}’s niece Clementine has come to stay with a notebook. She’s photographed the paintings. At dinner she asked how you two met, and then asked again an hour later, to see if it came out the same. There are thirty-one spoons. There used to be thirty-two.`,
        answers: {
          spoon: [
            "Find the spoon",
            () =>
              so(
                s,
                { cheer: 5, trust: 6, strain: -5, deed: "spoon" },
                `It was in ${n}’s dressing gown. ${n} eats jam at night. You put it on Clementine’s pillow, with the jam still on it.`,
              ),
          ],
          pay: [
            s.cash >= 3000
              ? `Pay Clementine to go away · ${money(3000)}`
              : null,
            () =>
              so(
                s,
                { cash: -3000, trust: -4, strain: 3 },
                "She counted it. She wrote it in the notebook. She comes twice a year now.",
              ),
          ],
          love: [
            `Tell her why you actually stay`,
            () => {
              const found = s.people.peer.closeness >= 60;
              so(
                s,
                found
                  ? {
                      cheer: 10,
                      close: 8,
                      trust: 10,
                      strain: -12,
                      hope: 8,
                      deed: "meant it",
                      name: n,
                    }
                  : { cheer: -8, strain: 6 },
                found
                  ? `You opened your mouth to say something smooth, and what came out was about ${n} humming at the fridge. It went on for a while. Clementine shut the notebook. You were more surprised than she was.`
                  : "You opened your mouth and nothing came. Clementine clicked her pen. It was a very expensive silence.",
              );
            },
          ],
        },
      };
    },
  },
  rules: {
    odds: 0.9,
    yearly: 0.35,
    style: ["open"],
    when: (s) => s.dating && !!s.lovers?.open,
    scene: (s) => {
      const n = s.people.peer.name;
      const you = wins(s, "rules:who", 50);
      return {
        title: "Rule four",
        text: you
          ? `There are nine rules on the fridge, under a magnet shaped like a lobster. Rule four is no one from the street. You’ve got a scarf in your bag from number twenty-six. ${n} is reading the fridge as if for the first time.`
          : `There are nine rules on the fridge, under a magnet shaped like a lobster. Rule four is no one either of you has to work with. ${n} has a hand over the four. “It was a conference,” says ${n}. “There was a buffet.”`,
        answers: {
          talk: [
            "Take the list down and go through it",
            () =>
              so(
                s,
                { cheer: 3, close: 6, trust: 8, strain: -12, deed: "rules" },
                "It took an evening and two pens. There are six rules now and they’re shorter. The last one just says, “First.” You both knew who it meant.",
              ),
          ],
          fight: [
            you
              ? "Say rules are more of a guideline"
              : "Say that a rule’s a rule",
            () =>
              so(
                s,
                { cheer: -7, close: -6, trust: -10, strain: 16 },
                `It’s possible to have a row about a lobster. You’ve each slept somewhere else this week, and for once it was the sofa.`,
              ),
          ],
          close: [
            "Say you’d like to stop, both of you",
            () => {
              delete s.lovers!.open;
              delete s.lovers!.affair;
              s.lovers!.risk = 0;
              const l = begin(s);
              delete l.third;
              if (l.way === "open") delete l.way;
              so(
                s,
                { cheer: 2, close: 5, strain: -4, deed: "closed" },
                `${n} took down the list and put it in the drawer, not the bin. “It was interesting,” said ${n}. You agreed that it had been extremely interesting.`,
              );
            },
          ],
        },
      };
    },
  },
  three: {
    odds: 0.8,
    yearly: 0.3,
    style: ["open"],
    when: (s) =>
      s.nsfw &&
      s.dating &&
      !!s.lovers?.open &&
      !third(s) &&
      !!face(s) &&
      them(s).nature !== "grip",
    scene: (s) => {
      const n = s.people.peer.name;
      const p = face(s, 1);
      return {
        title: "Three toothbrushes",
        text: `It started as Thursdays. ${p.name} ${trades[portrait(s, p.id).trade][0]} and makes you both laugh, separately and at once. Now there’s a third mug. “I’m not asking to be a guest,” says ${p.name}. ${n} is looking at you. ${n} has already said yes, in the eyebrows. Everyone at this table gets a vote, and anyone can say no.`,
        answers: {
          yes: [
            "Say yes, all three of you, out loud",
            () => {
              const l = begin(s);
              l.third = { id: p.id, name: p.name, since: s.age };
              due(s, "threes");
              so(
                s,
                {
                  cheer: 14,
                  close: 6,
                  strain: -8,
                  talk: 6,
                  deed: "three",
                  name: p.name,
                },
                `You went round the table and each said it. Then nobody knew what to do, so you built a wardrobe. It took three people. ${p.name} says that was the actual ceremony.`,
              );
            },
          ],
          slow: [
            "Say you like Thursdays as they are",
            () =>
              so(
                s,
                { cheer: 3, trust: 5 },
                `${p.name} nodded and washed the mug. It’s still Thursdays. The mug lives on the shelf, a bit to one side.`,
              ),
          ],
          no: [
            "Say no. You’d rather it were two",
            () =>
              so(
                s,
                { cheer: -3, close: 4, strain: 2 },
                `“Then it’s no,” said ${n} at once. ${p.name} hugged you both and took the mug. ${n} was quiet on Thursday, and so were you, and you both said so.`,
              ),
          ],
        },
      };
    },
  },
  threes: {
    forced: true,
    when: (s) => s.dating && !!third(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const t = third(s)!.name;
      const kind = wins(s, "threes", 55);
      return {
        title: kind ? "The rota" : "Two’s company",
        text: kind
          ? `It’s been a year. There’s a colour-coded rota, one very wide bed and nobody to be the third for a crossword. The school, the landlord and ${n}’s mother each believe something different about ${t}. ${t} would like to be introduced as something. Anything.`
          : `It’s been a year. You came home early and heard ${n} and ${t} laughing in the kitchen, and it was the laugh you thought was yours. They stopped when you came in. They made room. It’s the making room that did it.`,
        answers: {
          name: [
            kind
              ? `Tell everyone exactly who ${t} is`
              : "Say it, there and then",
            () =>
              so(
                s,
                kind
                  ? {
                      cheer: 12,
                      close: 8,
                      talk: 10,
                      strain: -10,
                      deed: "three out",
                      name: t,
                    }
                  : { cheer: 6, close: 9, trust: 8, strain: -10 },
                kind
                  ? `You told them at Sunday lunch. ${n}’s mother counted, using her fork. “Well,” she said, “that’s three to help with the gutters.”`
                  : `You said you felt like the lodger. There was a silence and then both of them were holding on to you. ${t} said, “I’ve felt like that since May.” ${n} said, “I thought it was me.”`,
              ),
          ],
          end: [
            kind ? "Say it’s easier to keep quiet" : `Ask ${t} to go`,
            () => {
              const l = begin(s);
              delete l.third;
              so(
                s,
                {
                  cheer: -12,
                  close: -6,
                  strain: 10,
                  deed: "two again",
                  name: t,
                },
                kind
                  ? `“Easier for whom?” said ${t}. ${t} was gone by the end of the month, and left the rota up, with one colour missing.`
                  : `${t} went on a Thursday. The wardrobe’s too big now. You and ${n} are very careful with each other, like people carrying a mirror.`,
              );
            },
          ],
          go: [
            kind ? null : "Be the one who goes",
            () => {
              const l = begin(s);
              delete l.third;
              part(
                s,
                `You went, and you were kind about it, and so were they. It’s a strange thing to be thanked for. You took one toothbrush.`,
                "left",
              );
              so(
                s,
                { cheer: -14, hope: 4, deed: "gave way", name: t },
                `They send you a card each Christmas. They both sign it, and there’s always a gap where a third name would fit.`,
              );
            },
          ],
        },
      };
    },
  },
  tenyears: {
    odds: 1,
    yearly: 0.35,
    style: ["single"],
    when: (s) => !s.dating && years(s, "single") >= 8,
    scene: (s) => {
      const friend = s.people.friend.name;
      return {
        title: "The middle of the bed",
        text: `It’s been ${years(s, "single")} years. You sleep in the middle, like a star. There’s cheese in this house nobody else has opinions about. Tonight ${friend} rang from a parked car outside ${friend}’s own home, not ready to go in, and said, “What’s it like?”`,
        answers: {
          party: [
            s.cash >= 1200
              ? `Throw yourself an anniversary · ${money(1200)}`
              : null,
            () =>
              so(
                s,
                { cash: -1200, cheer: 16, hope: 6, pal: 5, deed: "own party" },
                "You had a cake with one figure on it. You gave a speech, and were heckled by nobody. Four married people asked if they could stay the night, separately, in the spare room.",
              ),
          ],
          truth: [
            "Tell the truth, both halves",
            () =>
              so(
                s,
                { cheer: 7, pal: 10, hope: 5, deed: "both halves" },
                `“It’s lovely,” you said, “and in February I talk to the soup.” ${friend} laughed, and then didn’t. You stayed on the phone until the light went off in ${friend}’s hall.`,
              ),
          ],
          swap: [
            `Offer ${friend} your sofa for the night`,
            () =>
              so(
                s,
                { cheer: 4, pal: 12 },
                `${friend} came, had a bath and slept for eleven hours. In the morning ${friend} stood in your kitchen, in the quiet, like someone in a gallery.`,
              ),
          ],
        },
      };
    },
  },
  offer: {
    odds: 0.8,
    yearly: 0.18,
    style: ["single"],
    when: (s) => alone(s) && years(s, "single") >= 4,
    scene: (s) => {
      const p = face(s);
      return {
        title: "It’s a perfectly good offer",
        text: `${p.name} is kind, solvent and funny in the car. ${p.name} ${trades[portrait(s, p.id).trade][0]}. There’s nothing wrong with ${p.name}. You’ve looked. “I’d just like to be asked in,” says ${p.name}, on your step. Behind you is your hall, with one coat on a hook in it.`,
        answers: {
          no: [
            "Say you’re happy as you are, and thank them",
            () =>
              so(
                s,
                { cheer: 9, hope: 4, deed: "chose it", name: p.name },
                `“I believe you,” said ${p.name}, and did. You went in, hung up nothing and stood in the hall. You’d wondered whether it was a choice or a habit. It’s nice to know.`,
              ),
          ],
          in: [
            "Ask them in",
            () => {
              take(s, p, 55, { strain: 18 });
              const l = begin(s);
              if (l.way === "single") delete l.way;
              so(
                s,
                { cheer: 6, hope: 12, deed: "second hook", name: p.name },
                `You had to buy a hook. You put it up yourself, a little further from yours than you needed to. ${p.name} noticed, and has never moved it.`,
              );
            },
          ],
          step: [
            "Bring two chairs out to the step",
            () =>
              so(
                s,
                { cheer: 11, hope: 6, deed: "the step", name: p.name },
                `You meet on the step now, in all weathers. ${p.name} has never seen your kitchen. It’s one of the great friendships of the street.`,
              ),
          ],
        },
      };
    },
  },
  test: {
    odds: 0.9,
    yearly: 0.2,
    style: ["true"],
    when: (s) => s.dating && years(s, "true") >= 7 && them(s).nature !== "grip",
    scene: (s) => {
      const n = s.people.peer.name;
      const y = together(s);
      return {
        title: "You’ve never wondered?",
        text: `A young couple at the next table want to know the secret. ${y} years! They’ve got their chins on their hands. ${n} has gone to find the toilet and has been gone some time. You know that ${n} is reading the framed newspaper in the corridor, all of it. You’ve never wondered? they say. Not once?`,
        answers: {
          once: [
            "Tell them about the one time",
            () =>
              so(
                s,
                {
                  cheer: 6,
                  trust: 8,
                  close: 5,
                  strain: -6,
                  deed: "the one time",
                },
                `You told them. There was a train, and a ticket, and you’d got as far as the platform. When you turned round ${n} was behind you with a mint. “I found the ticket,” said ${n}. “I ironed your shirt for it.”`,
              ),
          ],
          never: [
            "Say never",
            () =>
              so(
                s,
                { cheer: 8, close: 6, deed: "never wondered", name: n },
                `You said never. They looked a little disappointed. ${n} came back and told all of you about a bridge that opened in 1932.`,
              ),
          ],
          secret: [
            "Tell them the secret is separate butter",
            () =>
              so(
                s,
                { cheer: 9, close: 4, talk: 2 },
                "They wrote it down. You saw them again years later, with a pram and two butters.",
              ),
          ],
        },
      };
    },
  },
};
