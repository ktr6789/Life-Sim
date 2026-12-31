import type { Story } from "../events";
import { part } from "../state";

// Lecturing. The fights are so bitter because the prizes are so small.
export const campusStories: Record<string, Story> = {
  "ac-review": {
    track: "academic",
    odds: 0.85,
    yearly: 0.2,
    scene: ({ rival, able }) => ({
      title: "Reviewer two",
      text: `Your paper’s come back. There are two anonymous reviews. The first says “accept”. The second is nine pages long. It says that you can’t count, can’t write and “appear to have been raised by appendices”. It’s got a phrase in it that only ${rival} uses. You’ve also just been sent ${rival}’s new paper to review, anonymously.`,
      answers: {
        nine: [
          "Write ten pages",
          able(52),
          {
            say: `You wrote ten. You enjoyed eight of them. ${rival}’s paper was rejected, and ${rival} walked past your door slowly, twice, and has stopped using that phrase.`,
            rival: -22,
            standing: 5,
            spark: 6,
            did: ["ac:review", "RIVAL"],
          },
          {
            say: `It went to the wrong address. It went to ${rival}, with your name on it. It hadn’t been ${rival} who wrote yours. It was your own old tutor. ${rival} has framed page four.`,
            rival: -30,
            standing: -10,
            mood: -9,
            did: ["ac:review", "RIVAL"],
          },
        ],
        fair: [
          "Read it properly, and say that it’s good",
          {
            say: `It was good. It annoyed you how good it was. You said so, in half a page. ${rival} brought you a coffee that week, for no reason, and put it down as if it might go off.`,
            rival: 16,
            spark: 5,
            mood: 3,
          },
        ],
      },
    }),
  },
  "ac-merge": {
    track: "academic",
    odds: 0.8,
    yearly: 0.16,
    scene: ({ boss, rival, liked }) => ({
      title: "The School of Things",
      text: `The university’s saving money. Your department’s being merged with Dentistry and Dance, to make the School of Things. There’ll be half as many of you. ${boss} has a list, and has left it face down on the photocopier. ${rival} has just gone in there to photocopy something.`,
      answers: {
        fight: [
          "Fight it, with charts",
          liked(50),
          {
            say: "You showed that it’d cost more to change the signs than it’d save. Nobody had thought of the signs. You’ve kept the department. Dentistry sent flowers. Dance sent a dance.",
            standing: 14,
            spark: 8,
            did: "ac:saved",
          },
          {
            say: `You had eleven charts. ${boss} looked at the first one for a long time, and said that you’d be very much missed. You’ve been given a box, and it’s flat. You have to make the box.`,
            out: "laidoff",
            mood: -12,
          },
        ],
        dance: [
          "Learn to dance",
          {
            say: "You teach on Tuesdays now, in soft shoes. You’re not good. You’re “brave”, they say, and you’ve been given a hall.",
            energy: -10,
            standing: 6,
            body: 6,
            mood: 3,
          },
        ],
      },
    }),
  },
  "ac-essay": {
    track: "academic",
    odds: 0.85,
    yearly: 0.2,
    scene: ({ s, kid, liked }) => ({
      title: "You’ve read this before",
      text: `You’re marking. It’s one in the morning. This one’s very good. It’s got rhythm. You know what the next line is going to be, and then you know why. ${s.student?.kinds.cheat || s.student?.deeds.some((d) => d.key === "essay business") ? "You wrote it. You sold it, when you were twenty, to a boy with a scooter" : "It’s out of your own book. They’ve changed “nevertheless” to “but”"}. The student’s outside, asleep on a chair, with a shift at five.`,
      answers: {
        report: [
          "Report it",
          {
            say: "There was a room, and a jug of water, and three of you behind a table. The student looked at the jug. It’s the correct procedure. You went home the long way.",
            standing: 5,
            mood: -9,
            spark: -6,
            did: "ac:panel",
          },
        ],
        talk: [
          "Wake them up, and go through it line by line",
          liked(58),
          {
            say: "They knew what it meant. That was the thing. They’d just thought that you had to say it like that. They wrote another, there, on the floor. It was worse, and it was theirs, and you gave it sixty-four.",
            energy: -10,
            spark: 13,
            mood: 9,
            did: "ac:floor",
            next: ["n:floor", 9],
          },
          {
            say: `They agreed with everything you said, and handed it in again the next year, to ${kid}.`,
            standing: -5,
            spark: -4,
          },
        ],
      },
    }),
  },
  "ac-chair": {
    track: "academic",
    odds: 0.75,
    yearly: 0.18,
    rank: 1,
    scene: ({ rival, boss, able, liked }) => ({
      title: "The chair",
      text: `There’s a chair coming up. It isn’t a chair. It’s a title. But there’s an actual chair as well, with arms, and ${rival} has been seen sitting in it, at night, with the light off. ${boss} has asked each of you, separately, what you think of the other.`,
      answers: {
        praise: [
          `Say that ${rival} would be marvellous, in a certain voice`,
          liked(48),
          {
            say: `You said, “${rival}’s so much better than people think.” ${boss} wrote down “people think”. ${rival} got Head of Car Parks.`,
            standing: 13,
            rival: -14,
            spark: -3,
            nod: true,
          },
          {
            say: `${rival} had used the same voice about you, and had gone first. ${rival} has got the chair. It squeaks. You can hear it through the wall, and you’re meant to.`,
            standing: -9,
            rival: -8,
            mood: -8,
          },
        ],
        saw: [
          "Go in at night with a saw",
          able(56),
          {
            say: `You took a centimetre off one leg. ${rival} sat in it for two years, slightly tilted, and began to doubt everything.`,
            rival: -4,
            mood: 11,
            spark: 7,
            did: "ac:leg",
          },
          {
            say: `You were found at eleven at night, under a chair, with a saw. You said that you were measuring it. ${boss} asked what for. You said, “A hat.”`,
            standing: -16,
            mood: -5,
          },
        ],
        out: [
          "Say you’d rather teach",
          {
            say: "There was a silence, as if you’d said that you’d rather be a horse. You were given nine more hours. In one of them somebody at the back said, “Oh. Oh, I see,” and it did you until Christmas.",
            spark: 14,
            standing: -5,
            energy: -10,
          },
        ],
      },
    }),
  },
  "ac-numbers": {
    track: "academic",
    odds: 0.8,
    yearly: 0.18,
    scene: ({ s, mate, rival, liked }) => ({
      title: "Four of the patients were the same man",
      text: `${mate} has just won an enormous grant. You were reading the paper that did it, to be nice, and four of the people in it are the same man. It’s the same elbow. ${mate} has a new baby and has bought a boat. ${mate} was the one who sat with you, when your mother was ill.`,
      answers: {
        ask: [
          `Ask ${mate} about the elbow`,
          60,
          {
            say: `${mate} looked at it for a long while. “I needed it to be true,” ${mate} said. ${mate} took it back, all of it, by letter, on the Monday. You helped to sell the boat.`,
            mate: 6,
            spark: 8,
            mood: -3,
            did: ["ac:elbow", "MATE"],
          },
          {
            say: `“Which elbow?” said ${mate}. Then you got an email, copied to nine people, thanking you for your “concern”. You eat your lunch in your office now.`,
            mate: -40,
            standing: -8,
            mood: -9,
          },
        ],
        tell: [
          "Send it to the journal",
          {
            say: `It took them eleven days. ${mate} cleared the office at night. There’s a mug still in there, with a baby’s handprint on it. ${rival} said, “Well done,” and you’ve never felt less so.`,
            mate: -60,
            standing: 9,
            mood: -14,
            did: ["ac:told", "MATE"],
            then: () => part(s, "mate", "sacked"),
          },
        ],
        leave: [
          "Turn the page",
          liked(55),
          {
            say: "You turned it. Nobody’s ever noticed. There’s a drug, now. You’re told that it works about as well as an elbow.",
            spark: -15,
            mood: -6,
            did: "ac:turned",
          },
          {
            say: `It came out a year later, and it came out that you’d read it. Your name was at the bottom, under “with thanks”.`,
            standing: -19,
            mood: -10,
          },
        ],
      },
    }),
  },
};
