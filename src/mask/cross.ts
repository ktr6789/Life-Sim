import { landless } from "../land/state";
import { politician } from "../politics/state";
import { brood } from "../raising/state";
import { people } from "../roof/state";
import { a, bet, type Context, type Story } from "./events";

const farm = (c: Context) => {
  const o = c.s.land?.on;
  return o && !landless(o) ? o : undefined;
};
const lodger = (c: Context) =>
  c.s.roof?.mate ? people[c.s.roof.mate.id][0] : "";
const foster = (c: Context) =>
  c.s.raising?.kids.foster
    ? brood(c.s).find(
        (k) =>
          k.id === "foster" && k.kid.guest?.left === undefined && k.age < 18,
      )
    : undefined;

// The rest of your life, walking in on the one you’ve made up.
export const crossStories: Record<string, Story> = {
  tractor: {
    odds: 0.95,
    yearly: 0.6,
    when: (c) => !!farm(c) && c.kind !== "double",
    scene: (c) => ({
      title: "Coming the other way",
      text: `You’re on the narrow bit in the small tractor, in your own hat, with ${farm(c)!.beast.name}’s dinner on the back. There’s a car coming the other way, and ${c.mark} is in it. ${c.m} knows you as ${c.alias}, who’s never been near a turnip. The window’s coming down.`,
      answers: {
        local: bet(
          "Pull the hat down, and be somebody local",
          c.lie(56),
          {},
          [
            { fray: -6, gift: 4, cheer: 8, deed: "tractor", who: c.mark },
            `You said “Ar”. It isn’t a thing that anybody up here has ever said. “You’ve a cousin out that way,” ${c.m} told you, a week later. “Same ears. No conversation.”`,
          ],
          [
            { fray: 14, cheer: -4, deed: "tractor", who: c.mark },
            `You said “Ar”. ${c.m} looked at your hat, your hands and your very good watch, in that order, and wound the window up again.`,
          ],
        ),
        bought: a(
          "Say that you’ve bought a farm",
          { fray: 5, love: 6, cheer: 5, deed: "tractor", who: c.mark },
          `You said that you’d bought it that morning, all of it, on a whim. ${c.m} thought it was the most ${c.alias} thing that you’d ever done. ${c.m} has been out twice since to admire it, and has asked who does the work.`,
        ),
      },
    }),
  },
  lodger: {
    odds: 0.95,
    yearly: 0.6,
    when: (c) => !!lodger(c),
    scene: (c) => {
      const n = lodger(c);
      return {
        title: "Only there’s been post",
        text: `You came home, and ${n}, who has your other room, was giving tea to ${c.did("met") ? c.hunter : `somebody called ${c.hunter}, who’s ${c.post}`}. “I’ve said there’s no ${c.alias} here,” says ${n}. “Only there’s been post.” The post is on the table. All three of you are looking at it.`,
        answers: {
          last: a(
            `Say it’s the last tenant’s, and let ${n} off a month’s rent`,
            { cost: 300, close: -8, cheer: 3, deed: "lodger", who: n },
            `“Never did get it sent on,” said ${n}, without being asked, and put it in the bin. ${n} has never brought it up. ${n} had the big room by Easter.`,
          ),
          open: bet(
            "Open one, as if it could be anybody’s",
            c.lie(52),
            {},
            [
              { close: -12, gift: 4, cheer: 5, deed: "lodger", who: n },
              `It was a catalogue for hats. ${c.h} asked if there was anything nice in it. You all had a look.`,
            ],
            [
              { close: 13, cheer: -5, deed: "lodger", who: n },
              `It was from ${c.mark}, and it was four pages, and it was affectionate. ${c.h} read it upside down and finished the biscuit.`,
            ],
          ),
        },
      };
    },
  },
  ownreview: {
    odds: 0.95,
    yearly: 0.7,
    when: (c) =>
      (c.kind === "seer" || c.kind === "guru") &&
      c.s.belief?.road === "against",
    scene: (c) => ({
      title: "A thousand words on yourself",
      text: `You write against this sort of thing. You’re quite well known for it. The editor’s rung to say that there’s somebody called ${c.alias} making a fortune, and would you go along and take ${c.alias} to bits. You can have the centre pages. ${c.alias}’s good coat is over the back of your chair.`,
      answers: {
        write: a(
          "Write it, and don’t hold back",
          { cash: 600, fray: 12, cheer: 10, deed: "own review" },
          `You were merciless. You knew where everything was. ${c.alias} was rung up for a comment, and said that the writer seemed to be a very unhappy person.`,
        ),
        kind: a(
          "Write that there might be something in it",
          { fray: -10, cheer: -5, deed: "kind review" },
          `You found that you couldn’t be funny about it. Forty readers cancelled. Six of them came to see ${c.alias}, to ask what had happened to you.`,
        ),
      },
    }),
  },
  question6: {
    odds: 0.95,
    yearly: 0.5,
    when: (c) => politician(c.s),
    scene: (c) => ({
      title: "Question six",
      text: `The party would like a form filled in. It’s only housekeeping. Question six is “Have you ever been known by any other name?” There’s one short line for it. ${c.crew ? `${c.chum} is reading it over your shoulder, and wants to know if they do extra sheets.` : "You’ve looked on the back, for more line."}`,
      answers: {
        no: bet(
          "Write “No”",
          c.lie(62),
          {},
          [
            { cheer: 3, gift: 2, deed: "question six" },
            "It’s the shortest lie that you’ve ever told. You looked at it for some time. It seemed to want company.",
          ],
          [
            { fray: 10, close: 12, cheer: -4, deed: "question six" },
            `Somebody in the office had met ${c.alias}, at a thing. The form’s come back, with a small question mark in pencil beside the “No”, in case it would like to think again.`,
          ],
        ),
        joke: a(
          `Write “${c.alias}”`,
          { fray: 8, cheer: 9, deed: "question six" },
          "They thought it was the funniest thing on any of the forms. It was read out at the branch dinner. Two people have called you by it since, for a joke, and you turned round both times.",
        ),
      },
    }),
  },
  caseworker: {
    odds: 0.95,
    yearly: 0.6,
    when: (c) => !!foster(c),
    scene: (c) => {
      const n = foster(c)!.name;
      return {
        title: "A car for somebody else",
        text: `The caseworker is on the good chair, with the form. “And you’re generally at home,” she says, writing it down. There’s a knock. It’s a driver, with gloves on, and he’s come for ${c.alias}. ${n} is on the stairs. ${n} has looked at him, and at her, and at you.`,
        answers: {
          wait: a(
            `Say nothing, and see what ${n} does`,
            { cheer: 9, fray: 4, deed: "wrong house", who: n },
            `“Wrong house,” said ${n}. “They’re always doing that.” The caseworker put down “confident with strangers”. You had fish fingers, and it wasn’t discussed. ${n} did take rather a lot of the ketchup, looking at you.`,
          ),
          stage: a(
            "Tell her that you do a bit of acting",
            { fray: 6, cheer: 2, gift: 2, deed: "bit of acting" },
            "She was thrilled. She asked what in. You said, “The provinces, mainly.” It’s in the file, under “stability”, with a question mark that she’s since rubbed out.",
          ),
        },
      };
    },
  },
};
