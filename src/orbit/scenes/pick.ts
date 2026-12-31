import type { Ctx, Scene } from "../context";
import { panelOdds, paperOdds, weekOdds } from "../odds";
import { has } from "../state";

const fail =
  (odds: (s: Ctx["s"]) => number, by = 0) =>
  (c: Ctx) =>
    100 - Math.min(92, Math.max(3, odds(c.s) + by));
// Getting in: a form, a week in a carpet warehouse, a doctor and a jug of water.
export const pick: Record<string, Scene> = {
  "pick:form": {
    again: true,
    title: "Section nine",
    pass: true,
    text: (c) =>
      c.o.tries > 2
        ? `You could do it with your eyes shut. It’s ${c.o.tries > 3 ? "forty-four" : "forty-three"} pages now, and they’ve started asking about soup. Section nine hasn’t moved: “Why you?” The box hasn’t got any bigger. You’ve been thinking about it for four years, in the shower, mostly.`
        : c.o.tries > 1
          ? "The form’s changed since last time. It’s now forty-two pages, and the question about dentistry has moved. Section nine is the same: “Why you?” There’s a box for it the size of a stamp."
          : "The Southern Space Office works out of an old carpet warehouse behind the airport. It has eleven thousand forms to read and six places. Yours is forty-one pages long. Section nine says “Why you?” and leaves a box the size of a stamp.",
    answers: [
      [
        "Answer what it asks, in the order it asks it",
        { next: "pick:week", mood: 4 },
        [
          "You were invited to the warehouse for a week. The letter told you to bring trainers, a towel and “an open attitude to rope”.",
          "They’ve asked you to the warehouse again. The letter’s got a map on it. You could draw them the map.",
          "You’ve got your week in the warehouse. The man on the door said, “Oh, good,” and he sounded as if he meant it.",
        ],
        [
          fail(paperOdds),
          { next: "pick:no", mood: -6 },
          [
            "You got a letter. You could tell from the thickness.",
            "It came on a Saturday. The postman’s stopped asking. He just holds it out by the corner.",
            "You got a letter. You left it on the side until after dinner, and had seconds.",
            "They’d written back within the week. It’s the quickest that they’ve ever been.",
          ],
        ],
      ],
      [
        "Say you’ve done some flying. You were near the wing",
        { next: "pick:week", deed: "fibbed", mood: 2 },
        [
          "It worked. You’re down as “some flying”. You’ve started standing more like it.",
          "It worked, somehow. There’s a note asking you to bring your logbook. You’ve bought a logbook.",
        ],
        [
          fail(paperOdds, 7),
          { next: "pick:no", mood: -8 },
          [
            "They rang the airline. You could tell from the thickness of the letter, and from the first word, which was “However”.",
            "It’s a no. Somebody’s underlined “near the wing”, and put a small drawing of a wing, and an arrow, and a seat.",
            "It’s a no. They’ve sent you a leaflet about flying lessons. It’s got a voucher in it, and it’s run out.",
          ],
        ],
      ],
      [
        "Write in the margins until you run out of margin",
        { next: "pick:week", mood: 6, way: "crew" },
        [
          "Somebody read all of it. They’ve written “ha” next to the part about your uncle.",
          "It’s come back with an invitation, and a note asking what happened to the goat.",
        ],
        [
          fail(paperOdds, -6),
          { next: "pick:no", mood: -4 },
          [
            "The letter thanked you for your “comprehensive” form. They’d sent it back, in a box.",
            "They’ve kept it this time. They’ve also said no. You’d like to know who’s reading it.",
          ],
        ],
      ],
    ],
  },
  "pick:week": {
    again: true,
    title: "A week in the warehouse",
    pass: true,
    text: (c) =>
      `There are ninety of you, in numbered bibs. It still smells of underlay. On the third day they put you in a pool in full kit and turn the lights off. ${
        c.has("met")
          ? "You know where the exits are this time. Somebody new is crying in the good toilet."
          : "On your left is Baxter Lorimer, who has perfect teeth and a book deal. On your right is Tibby Rowntree, who’s twenty-two and has just told you, very quietly, that she can’t swim."
      }`,
    answers: [
      [
        "Swim your own swim",
        { next: "pick:doctor", deed: "met", ready: 4 },
        [
          "You came up on time, facing the right way. A man with a clipboard looked almost awake.",
          "You did it with your eyes shut, since they’d turned off the lights anyway. The clipboard’s started to nod at you.",
        ],
        [
          fail(weekOdds),
          { next: "pick:no", deed: "met", mood: -8 },
          [
            "You surfaced by the filter, with dignity, and somebody’s plaster. They read out the numbers on Friday. Yours was close to some of them.",
            "It was the rope, this time. You’d been ready for the pool. They gave you a lift to the station.",
            "They read out the numbers on Friday. You’d packed on the Thursday, to save time.",
          ],
        ],
      ],
      [
        (c) =>
          c.has("met")
            ? "Hold on to whoever’s panicking"
            : "Hold Tibby’s strap the whole way round",
        { next: "pick:doctor", deed: "met", crew: 10, tibby: 14, way: "crew" },
        (c) =>
          c.has("met")
            ? "You came up last, in a pair. They’d been watching for exactly that. It isn’t on the form."
            : "You came up last, together. “We don’t score that,” said the clipboard, and wrote something down for quite a long time.",
        [
          fail(weekOdds, -5),
          { next: "pick:no", deed: "met", tibby: 10, mood: -6 },
          (c) =>
            c.has("met")
              ? "They got through. You didn’t. They’ve sent you a card with a dolphin on it."
              : "Tibby got through. You didn’t. She’s sent you a card with a dolphin on it.",
        ],
      ],
      [
        "Go faster than Baxter, whatever it does to you",
        {
          next: "pick:doctor",
          deed: "met",
          baxter: -8,
          fame: 3,
          body: -4,
          way: "glory",
        },
        "You beat him by a hand. He shook it. He’s got a very firm way of not minding.",
        [
          fail(weekOdds, 3),
          { next: "pick:no", deed: "met", body: -8, mood: -8 },
          "You beat him by a hand, and were then sick in it. Only one of those went in the file.",
        ],
      ],
    ],
  },
  "pick:doctor": {
    again: true,
    title: "Dr Arai listens twice",
    text: (c) =>
      has(c.s, "murmur", 0.4) || c.o.body < 55
        ? "Dr Arai eats crackers while she reads your chart. She puts the cold end on your chest, listens, moves it, and listens again. “Has anybody ever mentioned a murmur?” They have. A school nurse did, once, when you were nine."
        : "Dr Arai eats crackers while she reads your chart. She’s had a camera in every part of you that would take one. “You’re disgustingly well,” she says. “Is there anything I should know?” You did once faint at a school play. You were the tree.",
    answers: [
      [
        "Tell her",
        { next: "pick:panel", mood: -1, deed: "honest" },
        "She wrote it down. She writes everything down. “People do go up with worse,” she said. “They tell me first, is all.”",
        [
          (c) => (has(c.s, "murmur", 0.4) || c.o.body < 55 ? 30 : 4),
          { next: "pick:no", mood: -9, body: -4 },
          "She wrote it down and looked at it. “I’m sorry,” she said, and gave you the rest of the crackers.",
        ],
      ],
      [
        "Say no, and breathe normally",
        { next: "pick:panel", deed: "hid", then: [["out:hid", 20]] },
        "“Good,” she said, and stamped you. She looked at you for one second longer than the stamp took.",
      ],
    ],
    pass: true,
  },
  "pick:panel": {
    again: true,
    title: "Four people and a jug of water",
    pass: true,
    text: "There are twelve of you left. Bridie Strood runs the Office, and she owns the only biro. She doesn’t ask about the pool, or the maths. “If it goes wrong up there,” she says, “what’ll you be thinking about?” Nobody’s poured the water. It might be a test.",
    answers: [
      [
        "“The checklist.”",
        { next: "pick:yes", way: "book", mood: 6 },
        "“Which page?” she said. You told her. She checked.",
        [
          fail((s) => panelOdds(s, "book")),
          { next: "pick:no", mood: -10 },
          "“Which page?” she said. It was the other one.",
        ],
      ],
      [
        "“How it’ll look.”",
        { next: "pick:yes", way: "glory", fame: 4, mood: 6 },
        "One of them laughed. Bridie didn’t. “The minister will like you,” she said, like somebody reporting a leak.",
        [
          fail((s) => panelOdds(s, "glory")),
          { next: "pick:no", mood: -10 },
          "It was honest. She thanked you for that. She did it with the door open.",
        ],
      ],
      [
        "“Whether the samples are all right.”",
        { next: "pick:yes", way: "science", mood: 6 },
        "The man on the end looked up for the first time in four days. He’s the samples.",
        [
          fail((s) => panelOdds(s, "science")),
          { next: "pick:no", mood: -10 },
          "“And the people?” she said. You’d been going to say the people.",
        ],
      ],
      [
        "“Everybody else. Then the jug.” And pour the water",
        { next: "pick:yes", way: "crew", crew: 6, mood: 6 },
        "It was a test. It’s always been a test. In nine years you’re the third person to pour it.",
        [
          fail((s) => panelOdds(s, "crew")),
          { next: "pick:no", mood: -10 },
          "It wasn’t a test. It was for the plant. The plant was plastic, and now it’s wet.",
        ],
      ],
    ],
  },
  "pick:yes": {
    again: true,
    title: "The thick envelope",
    text: "It’s Bridie Strood on the phone. She doesn’t say hello. “You’re in,” she says. “Two years’ training. Then you wait. Most of it’s waiting. Some of you won’t ever go, and I can’t tell you which, so please don’t ask me at the Christmas do.” She wants an answer now. Somebody’s holding the other phone.",
    answers: [
      [
        (c) =>
          c.s.pay > 0 ? "Say yes, and give up what you do now" : "Say yes",
        { post: "corps", mood: 14, fame: 5 },
        (c) =>
          `You said yes. You’re a trainee astronaut, and you’ve got a lanyard. ${c.parent ? `${c.parent} has told the butcher.` : `${c.friend} has told the butcher.`}`,
      ],
      [
        "Say no. You only wanted to know if you could",
        { mood: 4, deed: "refused" },
        "There was a silence. “Well,” she said. “That’s a first.” You walked home the long way, and you didn’t look up until the corner.",
      ],
    ],
  },
  "pick:no": {
    again: true,
    title: "Thank you for your interest",
    text: (c) =>
      [
        "It’s one page. It says that the standard was “extraordinarily high” and that you were “part of that”. Eleven thousand people have had this letter. The signature’s real, though. You licked it to check.",
        "It’s the same letter. They’ve spelled your name right this time. You’ve got two now, and you could do a pair of frames.",
        "It’s the same letter, with a note on it in biro. “Sorry. Again. B.S.” You’ve looked at that for longer than you’d like. Those are her initials.",
        "It’s the same letter. They’ve stopped folding it. It came in a card-backed envelope, so as not to crease, like something that you’d want to keep.",
        "It’s the letter. “I’ll miss reading yours,” it says at the bottom, in biro. You’ve read that a few ways, and there’s only one way to read it.",
      ][Math.min(4, Math.max(0, c.o.tries - 1))],
    answers: [
      [
        "Start getting ready for the next one",
        { ready: 6, mood: 2 },
        "You bought a rope. You don’t know what for. It’s in the hall, being a good sign.",
      ],
      [
        "Find out who else is hiring",
        { open: true },
        "You looked into it. There’s more than one way up, and one of them goes down.",
      ],
      [
        "Tell everybody you nearly went",
        { fame: 5, mood: 5, deed: "boast", then: [["out:boast", 3]] },
        "You said that it came down to you and one other. By the weekend it had come down to you.",
        null,
        (c) => !c.has("boast"),
      ],
      [
        "Be sad about it, properly, for a week",
        { mood: -2 },
        (c) =>
          `${c.near ? `${c.near} moved the telescope to the shed without saying anything.` : `${c.friend} came round with a film that had no sky in it.`} On the eighth day you went back to work.`,
        null,
        (c) => c.s.pay > 0,
      ],
    ],
  },
};
