import type { Life } from "../life";
import { atHome } from "../homeLife/state";
import { canBookHall } from "../relationships/commitment";
import { surprise, warning } from "../relationships/pregnancy";
import { married } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import type { Story } from "./events";
import { given } from "./people";
import {
  begin,
  cast,
  chance,
  deed,
  did,
  due,
  face,
  inlaw,
  living,
  part,
  percent,
  so,
  sync,
  them,
  together,
  wins,
  mixed,
} from "./state";

const settled = (s: Life) => s.dating && them(s).nature !== "grip";
const long = (s: Life, years: number) => settled(s) && together(s) >= years;
const counselling = 900;
const escape = 1800;

export const marriageStories: Record<string, Story> = {
  inlaws: {
    each: true,
    odds: 0.45,
    yearly: 0.12,
    when: (s) =>
      long(s, 4) && living(s) && s.age >= 28 && s.age < 68 && !s.late?.place,
    scene: (s) => {
      const n = s.people.peer.name;
      const who = inlaw(s);
      return {
        title: "Just until the hip’s better",
        text: `${who}, who raised ${n}, is in your hall with nine boxes, a budgie and a hip. “Just until the hip’s better,” says ${who}. ${who} has already moved the kettle. ${n} is standing behind the coats, making a face that means please.`,
        answers: {
          yes: [
            "Carry the boxes in",
            () => {
              due(s, "hip");
              if (s.homeLife) s.homeLife.house = clamp(s.homeLife.house - 6);
              so(
                s,
                { cheer: -4, trust: 12, strain: 5, deed: "inlaw", name: who },
                `You carried in nine boxes and the budgie. The hip got better in March. ${who} did a small dance to show you, and then asked what day the bins went.`,
              );
            },
          ],
          flat: [
            s.cash >= 5000 ? `Pay for somewhere nearby · ${money(5000)}` : null,
            () =>
              so(
                s,
                { cash: -5000, trust: 5, strain: -6 },
                `You found ${who} a place four streets away with a rail in the bath. ${who} comes for breakfast. ${who} has a key. You didn’t give ${who} a key.`,
              ),
          ],
          no: [
            "Say no, on the step",
            () =>
              so(
                s,
                {
                  close: -8,
                  trust: -8,
                  strain: 18,
                  cheer: -3,
                  deed: "inlaw:out",
                  name: who,
                },
                `${who} went to ${n}’s brother, who has a garage. ${n} drives over on Sundays and comes home smelling of budgie. Nobody’s said anything. You can hear them not saying it.`,
              ),
          ],
        },
      };
    },
  },
  hip: {
    forced: true,
    when: (s) => settled(s) && !!did(s, "inlaw"),
    scene: (s) => {
      const n = s.people.peer.name;
      const who = did(s, "inlaw")!.name!;
      return {
        title: `${who} has views`,
        text: `It’s been over a year. ${who} has labelled the spices, taught the budgie your alarm and told the neighbours you’re “trying your best”. Last night you and ${n} had an argument in whispers, in the bath, with the tap on. In the morning ${who} said, “I thought ${n} was right.”`,
        answers: {
          talk: [
            `Take ${who} for a drive and say it`,
            () => {
              const good = wins(s, "hip", 60);
              so(
                s,
                good
                  ? { cheer: 8, close: 8, strain: -14, trust: 6 }
                  : { cheer: -5, close: -4, strain: 12 },
                good
                  ? `You said it on the coast road, to the windscreen. “I was waiting for one of you to grow a spine,” said ${who}. ${who} moved in with a friend from the dancing. You get the budgie at Christmas.`
                  : `You said it on the coast road. ${who} didn’t speak for the whole way back, and then told ${n} you’d taken them to the cliffs.`,
              );
            },
          ],
          stay: [
            "Buy earplugs. They’re family",
            () =>
              so(
                s,
                {
                  cheer: -5,
                  trust: 14,
                  strain: 4,
                  deed: "took them in",
                  name: who,
                },
                `${who} stayed for six years. When ${who} died you found yourself making three cups. ${n} saw you count them. The budgie still does your alarm.`,
              ),
          ],
          move: [
            `Tell ${n} it’s ${who} or you`,
            () => {
              if (wins(s, "hip:or", 35)) {
                part(
                  s,
                  `${n} thought about it for longer than you’d expected. “I’ve only got one ${who},” said ${n}. The budgie said goodbye. It’s one of the things it says.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -22, hope: -12 },
                  "You’d been quite sure how that sentence would end.",
                );
              } else
                so(
                  s,
                  { close: -10, trust: -12, strain: 10, cheer: 3 },
                  `${n} drove ${who} to a cousin’s with the radio on. You’ve got your kettle back where you like it. ${n} makes tea at work now.`,
                );
            },
          ],
        },
      };
    },
  },
  dull: {
    forced: true,
    when: settled,
    scene: (s) => {
      const n = s.people.peer.name;
      const { pal } = cast(s);
      return {
        title: "It’s a very good boiler",
        text: `It’s your anniversary, or it was yesterday. You and ${n} are in a restaurant with cloth napkins. You’ve talked about the boiler, the parking and whether the couple by the window are happy. ${n} is reading the fire notice. It’s not a bad life. It’s only that you can hear the ice melt.`,
        answers: {
          ask: [
            "Ask a question you don’t know the answer to",
            () =>
              so(
                s,
                { cheer: 6, close: 9, strain: -12 },
                `You asked what ${n} had wanted to be at nine. “A submarine,” said ${n}. You said you couldn’t be a submarine. ${n} looked at you with real sorrow. You’ve been together ${together(s)} years. How had it never come up?`,
              ),
          ],
          window: [
            "Go and ask the couple by the window",
            () =>
              so(
                s,
                { cheer: 8, close: 5, talk: 3, strain: -6 },
                "They were on a first date and it was going badly. The four of you pushed the tables together. They’re married now, and you’re not completely sure it’s your fault.",
              ),
          ],
          boiler: [
            "Bring up the boiler again",
            () =>
              so(
                s,
                { cheer: -3, close: -3, strain: 4 },
                `“It’s got a ten-year guarantee,” you said. “Eleven,” said ${n}. You both felt slightly better. ${pal} says this is what love is. ${mixed(s) && did(s, "kept quiet") ? `${pal} has the same boiler.` : `${pal} lives alone.`}`,
              ),
          ],
        },
      };
    },
  },
  terrible: {
    forced: true,
    when: settled,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const { counsellor } = cast(s);
      const stay = percent(75 - m.strain / 2 + s.people.peer.trust / 5);
      return {
        title: "The year of closed doors",
        text: `Nothing happened. That’s what you’d tell people. There wasn’t an affair or a bang. ${n} breathes in before answering you. You’ve started hoping the train’s late. Last night there were two of you in the kitchen and you both said sorry, for being in the way.`,
        answers: {
          help: [
            s.cash >= counselling
              ? `Go and see ${counsellor} · ${money(counselling)}`
              : null,
            () => {
              sync(s);
              deed(s, "survived", n);
              so(
                s,
                {
                  cash: -counselling,
                  cheer: 5,
                  close: 8,
                  trust: 8,
                  strain: -28,
                },
                `${counsellor} has a clock you can both see, and a box of tissues exactly halfway between the chairs. In week five you both reached for it. ${counsellor} said, “We’ll stop there.” You think that was the bit that did it.`,
              );
            },
          ],
          hold: [
            `Say nothing and hold on · ${stay}%`,
            () => {
              if (wins(s, "terrible", stay)) {
                deed(s, "survived", n);
                so(
                  s,
                  { cheer: -4, strain: -14, trust: 5 },
                  `You held on, and one morning in October ${n} put toast in front of you, cut the way you like. Neither of you ever found out what it had been. You don’t go looking.`,
                );
              } else {
                part(
                  s,
                  `“I kept thinking one of us would say something,” said ${n}. ${n} had found a flat in the spring. It was September. You’d both been so polite.`,
                  "leftyou",
                );
                so(
                  s,
                  { cheer: -20, hope: -14 },
                  "You’d divided the fridge months ago. There wasn’t much left to split.",
                );
              }
            },
          ],
          shout: [
            "Break a plate, and say all of it",
            () => {
              const good = m.nature === "loud" || chance(s, "plate") < 0.55;
              deed(s, "survived", n);
              so(
                s,
                good
                  ? { cheer: 4, close: 6, strain: -20 }
                  : { cheer: -8, close: -6, strain: 8 },
                good
                  ? `You dropped it by accident, then you dropped another. ${n} looked at the bits and said, “I hate those plates.” It took until four in the morning. You eat off paper now, and you’ve never been so glad to see anybody.`
                  : `You said all of it. Some of it was true and some of it was only good. ${n} swept up. ${n} can still quote you.`,
              );
            },
          ],
          go: [
            "Go",
            () => {
              part(
                s,
                `You said it in the hall with your shoes on. ${n} breathed out. It was the first time you’d heard that sound in a year. “Yes,” said ${n}. “All right.”`,
                "left",
              );
              so(
                s,
                { cheer: -8, hope: -4 },
                "You slept for eleven hours in a room with nothing on the walls.",
              );
            },
          ],
        },
      };
    },
  },
  second: {
    forced: true,
    when: settled,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Hello, you",
        text: `Something’s happened to ${n}, or to the light. You’ve been together ${together(s)} years and you’ve just walked past your own stop because ${n} was telling you something. ${n} has booked a Friday off. ${n} is holding your coat. “Come on,” says ${n}. “Before we remember who we are.”`,
        answers: {
          go: [
            s.cash >= escape
              ? `Go somewhere with a balcony · ${money(escape)}${warning(s, "partner")}`
              : null,
            () => {
              so(
                s,
                {
                  cash: -escape,
                  cheer: 18,
                  close: 16,
                  strain: -25,
                  deed: "second",
                  name: n,
                },
                `You had a balcony, a bad map and one phone between you. You came home with a tan, a private joke about a goat and somebody else’s towel. People have asked if you’ve had something done.`,
              );
              surprise(s, "partner");
            },
          ],
          in: [
            "Stay in and turn the phones off",
            () =>
              so(
                s,
                { cheer: 13, close: 14, strain: -20, deed: "second", name: n },
                `You told everyone you were away. You had four days of toast. On the third, ${s.people.friend.name} rang the bell and the two of you lay on the kitchen floor, holding hands, trying not to breathe.`,
              ),
          ],
          work: [
            "Say you can’t, there’s the thing on Friday",
            () =>
              so(
                s,
                { cheer: -6, close: -8, strain: 10 },
                `“Of course,” said ${n}. “The thing.” ${n} hung your coat back up. You went to the thing. You couldn’t tell anyone now what it was.`,
              ),
          ],
        },
      };
    },
  },
  better: {
    forced: true,
    when: settled,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: `Who is this, and where’s ${n}?`,
        text: `${n} went to one evening class and came back different. ${n} now asks how your day was and waits. ${n} has said sorry for something from nine years ago, with the correct date. You’ve been looking for the catch since Easter.`,
        answers: {
          trust: [
            "Stop looking for the catch",
            () =>
              so(
                s,
                { cheer: 12, close: 12, trust: 10, strain: -20 },
                `There wasn’t one. ${n} had just got tired of being like that. You’d spent years getting used to the old one. You miss the old one for about a day a year.`,
              ),
          ],
          join: [
            "Go to the class",
            () =>
              so(
                s,
                { cheer: 8, close: 8, strain: -12, shape: 3 },
                `It’s mostly breathing. There’s a man called Geoff who cries. You said sorry to ${n} for something from eleven years ago, and won.`,
              ),
          ],
          mock: [
            "Do an impression of it at dinner",
            () =>
              so(
                s,
                { cheer: 2, close: -8, strain: 14, deed: "mocked", name: n },
                `Everyone laughed. ${n} laughed too, a beat late. ${n} hasn’t asked about your day since, and you’ve found out you’d got used to it.`,
              ),
          ],
        },
      };
    },
  },
  worse: {
    forced: true,
    when: settled,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      return {
        title: "Something’s gone off",
        text: `It was so slow that you can’t name the year. ${n} used to be funny about people and now just means it. ${n} is short with waiters. There’s a tone. You heard yourself say, “${n}’s just tired,” to a child on a bus.`,
        answers: {
          say: [
            "Say, “I don’t like who you’re being”",
            () => {
              const heard = wins(s, "worse", 40 + s.people.peer.trust / 4);
              sync(s);
              if (heard) them(s).changed = "better";
              so(
                s,
                heard
                  ? { cheer: 6, close: 8, strain: -18, trust: 8 }
                  : { cheer: -8, close: -8, strain: 14 },
                heard
                  ? `${n} went very quiet and then rang a doctor, a brother and somebody from school, in that order. It took a year. The first joke was about the soup. You had to leave the room.`
                  : `“Then don’t,” said ${n}. ${n} turned the telly up. You looked at the side of ${n}’s head for the whole of a programme about canals.`,
              );
            },
          ],
          wait: [
            "Wait for the old one to come back",
            () =>
              so(
                s,
                { cheer: -10, strain: 8, deed: "waited for", name: n },
                `You’re still waiting. Now and then ${n} says something and there they are, for a second, waving from a long way out.`,
              ),
          ],
          go: [
            "Leave while you still remember liking them",
            () => {
              part(
                s,
                `You told ${n} on a Sunday. ${n} was rude about your suitcase. “That’s what I mean,” you said, and for a second ${n} nearly smiled.`,
                "left",
              );
              so(
                s,
                { cheer: 2, hope: -4 },
                "You’ve kept the photographs up to about the middle of the third album.",
              );
            },
          ],
        },
      };
    },
  },
  towel: {
    odds: 0.7,
    yearly: 0.14,
    when: (s) => long(s, 9) && living(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const y = together(s);
      return {
        title: `The wet towel, year ${y}`,
        text: `It’s on the bed. It’s on your side of the bed. You’ve asked nicely, you’ve asked in writing and once you asked in song. It’s been ${y} years, which you’ve worked out is about ${y * 300} towels. ${n} is whistling.`,
        answers: {
          hook: [
            "Buy a hook. Put it up. Say nothing",
            () =>
              so(
                s,
                { cheer: 3, strain: 2 },
                `${n} admired the hook. ${n} hung a hat on it. The towel’s on the bed.`,
              ),
          ],
          accept: [
            "Accept that you married the towel",
            () =>
              so(
                s,
                { cheer: 7, close: 6, strain: -10, deed: "towel" },
                `You picked it up. You’ll pick it up until one of you dies. It struck you, standing there, that one day it’d be dry, and you sat down on the wet patch for a minute.`,
              ),
          ],
          war: [
            `Put it on ${n}’s pillow, every day, until it stops`,
            () =>
              so(
                s,
                { cheer: 5, strain: 6, talk: 2 },
                `It’s been a month. ${n} hasn’t said a word and is sleeping under it, like a seal. You’ve never respected anyone more.`,
              ),
          ],
        },
      };
    },
  },
  rooms: {
    odds: 0.5,
    yearly: 0.13,
    when: (s) => long(s, 8) && living(s) && s.age >= 34,
    scene: (s) => {
      const n = s.people.peer.name;
      // The franker version follows the content setting. Both are about the same silence.
      const frank = s.nsfw;
      return {
        title: frank ? "Nobody’s fault, and two years" : "The other bedroom",
        text: frank
          ? `You and ${n} haven’t had sex in about two years. There wasn’t a last time, or there was and nobody marked it. You’re kind to each other in the dark. Tonight ${n} says, to the ceiling, “Do you miss it, or do you miss me?”`
          : `${n} moved into the other bedroom because of the snoring. That was the reason in spring. The snoring stopped and nobody moved back. You text each other goodnight through a wall. Tonight ${n} knocked. “Do you miss it,” says ${n}, “or are we fine?”`,
        answers: {
          talk: [
            "Say you miss it, and that you don’t know how to start",
            () =>
              so(
                s,
                { cheer: 9, close: 14, trust: 10, strain: -18, deed: "door" },
                `“Me neither,” said ${n}. You started with holding hands, and felt fifteen, and got the giggles. Some nights it’s only that. It turns out it was never only that.`,
              ),
          ],
          fine: [
            "Say you’re all right as you are, if they are",
            () =>
              so(
                s,
                {
                  cheer: 4,
                  close: 5,
                  strain: s.people.peer.trust >= 50 ? -8 : 6,
                },
                s.people.peer.trust >= 50
                  ? `${n} thought it over. “I think I am,” said ${n}, and sounded surprised. You’ve got your books and your lamps, and you do the crossword in the morning, in one bed or the other.`
                  : `“Fine,” said ${n}, and it was the sort of fine with a door in it.`,
              ),
          ],
          joke: [
            "Make a joke about it",
            () =>
              so(
                s,
                { cheer: -4, close: -8, strain: 12 },
                `It was quite a good joke. ${n} laughed politely and said goodnight. You lay there until three, thinking of what you’d say if anyone ever asked you again.`,
              ),
          ],
        },
      };
    },
  },
  gaveup: {
    each: true,
    odds: 0.9,
    yearly: 0.25,
    when: (s) => long(s, 10) && them(s).gave.length + them(s).got.length > 0,
    scene: (s) => {
      const m = them(s);
      const n = m.name;
      const yours = m.gave.map((k) => given[k][0]);
      const theirs = m.got.map((k) => given[k][1]);
      return {
        title: "The other column",
        text: `You found a box while looking for a different box. It’s got what you both put away in it. ${yours.length ? `You gave up ${yours.join(", and ")}. ` : `You gave up nothing, when you count. `}${theirs.length ? `${n} gave up ${theirs.join(", and ")}. ` : `${n} never gave up anything, when you count. `}${n} has come to see what the quiet is about, and is reading the lid.`,
        answers: {
          thank: [
            `Thank ${n} for theirs`,
            () =>
              so(
                s,
                theirs.length
                  ? { cheer: 8, close: 12, trust: 10, strain: -16 }
                  : { cheer: -4, close: 2, strain: -2 },
                theirs.length
                  ? `“You noticed,” said ${n}. “I thought you’d never noticed.” You’d noticed. You’d just been afraid of the bill.`
                  : `You thanked ${n} and then had to think what for. ${n} was thinking too. “I do the bins,” said ${n}, after a while.`,
              ),
          ],
          back: [
            yours.length ? "Take one of yours back" : null,
            () => {
              sync(s);
              const back = them(s).gave.shift()!;
              so(
                s,
                {
                  cheer: 14,
                  strain: 3,
                  trust: 3,
                  deed: "took back",
                  name: given[back][0],
                },
                `You took back ${given[back][0]}. It’s changed and so have you, and it doesn’t fit in the same places. ${n} holds the door open for it.`,
              );
            },
          ],
          shut: [
            "Shut the lid",
            () =>
              so(
                s,
                { cheer: -3, strain: 3 },
                `You shut it and put it back behind the tent. You both know which shelf.`,
              ),
          ],
        },
      };
    },
  },
  lift: {
    odds: 0.55,
    yearly: 0.12,
    style: ["breaker"],
    when: (s) =>
      long(s, 5) &&
      !s.lovers?.affair &&
      !s.lovers?.open &&
      !!face(s) &&
      s.age < 66,
    scene: (s) => {
      const n = s.people.peer.name;
      const p = face(s, 2);
      return {
        title: "Between four and five",
        text: `The lift stopped three hours ago. There’s you, ${p.name} from the sixth floor and a trolley of sandwiches. You’ve talked about everything there is. ${p.name}’s shoes are off. The engineer shouts down that it’ll be ten more minutes, and you’re both sorry, and you’ve both noticed.`,
        answers: {
          stop: [
            `Talk about ${n} until the doors open`,
            () =>
              so(
                s,
                { cheer: 2, close: 7, strain: -8, deed: "lift" },
                `You told ${p.name} about the towel, the singing and the time with the tent. By the time the doors opened you were quite in love with ${n}. You went home early and couldn’t explain why.`,
              ),
          ],
          kiss: [
            `Kiss ${p.name} · it’ll be an affair`,
            () => {
              const l = (s.lovers ??= { risk: 0, flings: 0, seen: [] });
              l.affair = { id: p.id, name: p.name, since: s.age, bond: 45 };
              l.risk = clamp(l.risk + 18);
              so(
                s,
                {
                  cheer: 10,
                  strain: 6,
                  talk: 5,
                  deed: "lift affair",
                  name: p.name,
                },
                `The doors opened on the engineer, a manager and a man with a camera from the local news. You were both eating sandwiches by then, quite hard. You can meet ${p.name} on A night out.`,
              );
            },
          ],
          tell: [
            `Tell ${n} about it that night`,
            () =>
              so(
                s,
                { trust: 10, close: 3, strain: 3 },
                `“Did anything happen?” said ${n}. You said nearly, for about ten minutes. ${n} thanked you, and took the stairs with you for a year.`,
              ),
          ],
        },
      };
    },
  },
  renew: {
    odds: 0.6,
    yearly: 0.16,
    style: ["true", "romantic"],
    when: (s) => long(s, 20) && married(s),
    scene: (s) => {
      const n = s.people.peer.name;
      const y = together(s);
      const l = begin(s);
      const memory =
        did(s, "awful")?.name === n
          ? "your cousin’s name, the sneeze and the fire"
          : did(s, "visa")?.name === n
            ? "the inspector, both cardigans and the folder with tabs"
            : did(s, "pact")?.name === n
              ? "the napkin, clause by clause"
              : did(s, "oops:yes")?.name === n
                ? "the proposal, which still gets longer every time"
                : did(s, "survived")?.name === n
                  ? "the year of closed doors, which nobody there had known about"
                  : did(s, "inlaw")
                    ? "the hip, the bath with the tap on and the budgie"
                    : "the boiler, the towel and a submarine";
      return {
        title: "Knowing what you know now",
        text: `${n} wants to do it again. The vows, the shoes, ${y} years late for the second fitting. “We didn’t know what we were saying,” says ${n}. “We’d say it better.” ${l.matches.length > 3 ? "You’ve said it to one or two people, over the years. You’ve only ever been asked to repeat it by one." : "You look at the photo from the first time. Who are those children?"}`,
        answers: {
          again: [
            canBookHall(s) && s.cash >= 5000
              ? `Do it again, with a band · ${money(2500)}`
              : null,
            () =>
              so(
                s,
                {
                  cash: -2500,
                  cheer: 18,
                  close: 16,
                  strain: -22,
                  deed: "renewed",
                  name: n,
                },
                `You said it better. ${n}’s speech was mostly ${memory}. You promised to obey nobody. ${n} cried at “for worse”, because of having met it.`,
              ),
          ],
          kitchen: [
            "Do it now, in the kitchen, in socks",
            () =>
              so(
                s,
                { cheer: 14, close: 14, strain: -18, deed: "renewed", name: n },
                `You said it over the washing-up. You went through ${memory}, and said “still” after each one. The kettle clicked off at the end like a full stop.`,
              ),
          ],
          no: [
            "Say once was plenty",
            () =>
              so(
                s,
                { cheer: 1, close: -4, strain: 5 },
                `“Fair enough,” said ${n}. ${n} has kept the shoes, though. They’re by the door, in a box, in your size.`,
              ),
          ],
        },
      };
    },
  },
  first: {
    odds: 0.7,
    yearly: 0.14,
    when: (s) => long(s, 25) && s.age >= 58,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "Who goes first",
        text: `${n} has been reading an article. “I’d like it to be me,” says ${n}, over the marmalade. “First, I mean. I couldn’t do the bills.” You say you couldn’t do the spiders. You’ve been together ${together(s)} years and neither of you can work the other one’s half.`,
        answers: {
          teach: [
            "Swap. You do spiders for a year, they do bills",
            () =>
              so(
                s,
                { cheer: 8, close: 9, trust: 8, strain: -8, deed: "swapped" },
                `${n} has paid the water twice. You’ve met a spider called Alan. You’re both quietly awful at it, and you both sleep a bit better.`,
              ),
          ],
          argue: [
            "Argue about who’d cope worse",
            () =>
              so(
                s,
                { cheer: 6, close: 7 },
                `It lasted three days. You won. You realised what you’d won at about two in the morning, and put your cold feet on ${n}, who said “Good” without waking up.`,
              ),
          ],
          toast: [
            "Pass the toast",
            () =>
              so(
                s,
                { cheer: -3, close: -2 },
                `You passed the toast. ${n} has cut the article out and put it in the drawer with the guarantees.`,
              ),
          ],
        },
      };
    },
  },
  ill: {
    each: true,
    odds: 0.4,
    yearly: 0.08,
    when: (s) => long(s, 3) && s.age >= 30 && s.age < 70,
    scene: (s) => {
      const n = s.people.peer.name;
      const m = them(s);
      return {
        title: "A shadow, they called it",
        text: `They found it on a scan for something else. ${n} is taking it very well, which is how you know. There’ll be a winter of it. ${m.nature === "clown" ? `${n} has named it Clive.` : m.nature === "worrier" ? `“I’ve worried about this for thirty years,” says ${n}. “It’s almost a relief.”` : `${n} has rung work, the bank and the window cleaner, and hasn’t rung ${inlaw(s)}.`} You’re holding a leaflet with a drawing of a person looking at a leaflet.`,
        answers: {
          care: [
            s.energy >= 40 ? "Be there for all of it · 40 energy" : null,
            () => {
              sync(s);
              so(
                s,
                {
                  tire: 40,
                  cheer: -6,
                  close: 18,
                  trust: 18,
                  strain: -25,
                  deed: "nursed",
                  name: n,
                },
                `You learned the names of all the nurses and which machine takes coins. You shaved each other’s heads, badly, for company. It was clear by spring. ${n} doesn’t thank you. ${n} just looks at you sometimes, for slightly too long, across a room.`,
              );
            },
          ],
          help: [
            "Do what you can, and get help with the rest",
            () =>
              so(
                s,
                {
                  cash: -Math.min(2000, Math.max(0, s.cash)),
                  close: 4,
                  cheer: -6,
                  strain: 2,
                },
                `You did the driving and paid somebody for the nights. It was clear by spring. ${n} said you’d been marvellous, in the voice for people who’ve been good.`,
              ),
          ],
          run: [
            "Find reasons to be at work",
            () =>
              so(
                s,
                {
                  close: -18,
                  trust: -25,
                  strain: 35,
                  cheer: -10,
                  deed: "absent",
                  name: n,
                },
                `You were at work a great deal. A neighbour drove ${n}. It was clear by spring, and ${n} told the neighbour first.`,
              ),
          ],
        },
      };
    },
  },
  split: {
    odds: 0.55,
    yearly: 0.16,
    when: (s) =>
      long(s, 4) && living(s) && !atHome(s) && s.pay > 0 && s.age < 62,
    scene: (s) => {
      const n = s.people.peer.name;
      return {
        title: "A pie chart",
        text: `${n} has made a chart of who does what. ${n}’s slice is most of a pie. Yours is labelled “bins (some)”. You’d have said half. You open your mouth to say half, and look at the chart, and it has a key.`,
        answers: {
          own: [
            s.energy >= 20 ? "Take on half, properly · 20 energy" : null,
            () =>
              so(
                s,
                { tire: 20, close: 8, trust: 10, strain: -18, deed: "half" },
                `You took half. Half was enormous. In the third week you found out the bath isn’t self-cleaning. ${n} has redrawn the pie, and framed it.`,
              ),
          ],
          pay: [
            s.cash >= 2400 ? `Pay for a cleaner · ${money(2400)}` : null,
            () =>
              so(
                s,
                { cash: -2400, close: 3, strain: -8 },
                `A person called Oksana comes on Wednesdays. You and ${n} clean the house on Tuesdays so that Oksana won’t think badly of you.`,
              ),
          ],
          dispute: [
            "Dispute the methodology",
            () =>
              so(
                s,
                { cheer: 3, close: -7, strain: 14 },
                `You asked about the sample size. ${n} moved your slice of the actual pie to the actual bin.`,
              ),
          ],
        },
      };
    },
  },
};
