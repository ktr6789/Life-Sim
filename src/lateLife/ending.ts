import type { Life } from "../life";
import { arrest } from "../crime/law";
import { worst } from "../crime/state";
import { endRelationship } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import type { Story } from "./events";
import {
  begin,
  cast,
  chance,
  cheer,
  deed,
  did,
  favourite,
  grown,
  inCare,
  kin,
  nemesis,
  note,
  percent,
  secrets,
  shift,
  tire,
  warm,
  warmth,
  wins,
  type Wishes,
  mixed,
} from "./state";

// Telling the truth while you’re still here to see what it does.
export function confess(s: Life, key: string) {
  deed(s, "told:" + key);
  const peer = s.people.peer;
  switch (key) {
    case "affair": {
      if (!s.dating) {
        cheer(s, 4);
        note(
          s,
          `You rang ${peer.name}, who’d stopped being yours to tell. There was a long breath. “I did wonder,” ${peer.name} said, “but I’d rather gone off wondering.”`,
        );
        return;
      }
      if (s.lovers) {
        delete s.lovers.affair;
        s.lovers.risk = 0;
      }
      peer.trust = clamp(peer.trust - 35);
      if (chance(s, "confess") < (peer.trust < 30 ? 0.65 : 0.2))
        endRelationship(
          s,
          `You told ${peer.name} at breakfast. ${peer.name} finished the toast, went upstairs and packed. At your age, you’d thought it would take longer. It took twenty minutes.`,
        );
      else
        note(
          s,
          `You told ${peer.name} at breakfast. You weren’t spoken to until the Thursday. On the Thursday ${peer.name} said, “Was it at least somebody nice?” and passed the marmalade.`,
        );
      return;
    }
    case "crime": {
      const c = s.crime!;
      const kind = worst(c)!.kind;
      warm(s, -10);
      if (chance(s, "confess") < (s.age >= 76 ? 0.55 : 0.2)) {
        c.open = [];
        cheer(s, 12);
        note(
          s,
          "You went to the station with a bag packed and told them everything. The sergeant took nine pages of notes, asked your age and went to find somebody. They sent you home in a car. The file’s closed. You’d packed a toothbrush and everything.",
        );
      } else {
        note(
          s,
          "You went to the station with a bag packed and told them everything. They were very nice about it. They gave you tea, then a lawyer, and then they charged you.",
        );
        arrest(s, kind, 72);
      }
      return;
    }
    case "service": {
      const v = s.service!;
      const before = v.pension;
      v.pension = Math.round(v.pension / 100) * 50;
      cheer(s, 10);
      note(
        s,
        `You wrote to the inquiry and said which parts weren’t true. A family you’d thought about for years wrote back. ${before ? `The service cut your pension to ${money(v.pension)} a month. ` : ""}You sleep through now.`,
      );
      return;
    }
    case "politics": {
      const p = s.politics!;
      p.dirt = [];
      p.voice = clamp(p.voice - 20);
      cheer(s, 6);
      warm(s, -4);
      note(
        s,
        "You told a historian how you really won. She’d brought one notebook and had to go out for another. They’ve taken your name off a swimming pool.",
      );
      return;
    }
    case "baby":
      warm(s, chance(s, "confess") < 0.6 ? 8 : -8);
      cheer(s, 8);
      note(
        s,
        `You told them there’d been a baby once, and a family with a yellow cot. Nobody said anything clever. ${kin(s).name} got up and put a hand on your head, like you would with a child.`,
      );
      return;
    default:
      warm(s, 10);
      cheer(s, 10);
      note(
        s,
        `You told ${kin(s).name} where the money came from. It took a while to be believed. Then you had to do the whole thing again with the salt and pepper, and a gravy boat for the van.`,
      );
  }
}
export function forget(s: Life, story: string) {
  const l = begin(s);
  l.seen = l.seen.filter((k) => k !== story);
}
const words: Record<NonNullable<Wishes["words"]>, (s: Life) => string> = {
  love: (s) => {
    const who = s.dating ? s.people.peer.name : favourite(s)?.name;
    return who
      ? `${who}, you were the best bit.`
      : "I’d have done it all again.";
  },
  joke: () => "Is it always this slow in here?",
  past: (s) =>
    did(s, "job:won")
      ? "They never did look in the trolley."
      : (s.politics?.best ?? 0) >= 3
        ? "I’d like it noted that I was ahead in the polls."
        : s.crime?.jobs
          ? "I want to speak to a lawyer."
          : s.service?.past.some((p) => p.to - p.from >= 5)
            ? "Shift’s over. Who’s on after me?"
            : s.memories.some((k) => k.startsWith("drift:"))
              ? "Leave the door on the latch. I might want to go out."
              : s.memories.includes("fairGame")
                ? "Three people played it. One came back twice."
                : "I’ve left something on the stove.",
  money: () => "It’s behind the —",
  sorry: (s) => {
    const k = kin(s);
    return k.id ? `Tell ${k.name} I got it wrong.` : "I should have rung.";
  },
  none: () => "",
};
export const wordsFor = (s: Life, key: NonNullable<Wishes["words"]>) =>
  words[key](s);

const amends = (s: Life) => {
  const [c] = grown(s)
    .filter((x) => warmth(s, x.id) < 38)
    .sort((a, b) => warmth(s, a.id) - warmth(s, b.id));
  return c;
};

export const endingStories: Record<string, Story> = {
  ring: {
    odds: 0.85,
    yearly: 0.25,
    when: (s) => s.age >= 68 && !!amends(s),
    scene: (s) => {
      const c = amends(s)!;
      const odds = percent(25 + warmth(s, c.id) + s.mood / 5);
      const why = s.memories.includes(c.id + ":missed")
        ? "The day you didn’t come."
        : s.crime?.record.some((r) => r.years)
          ? "The visiting room."
          : s.dropout || s.memories.some((k) => k.startsWith("drift:"))
            ? "The years you were somewhere else."
            : "The years you were busy.";
      return {
        title: `It’s ${c.name}`,
        text: `${c.name} doesn’t ring. ${c.name} is ringing. There’s a car engine ticking in the background, as if they’ve been sitting outside somewhere for a while. “I’m not going to do the whole thing,” says ${c.name}. “I just want to know if you know what I’m angry about.”`,
        answers: {
          know: [
            `Say it. “${why}” · ${odds}% it’s enough`,
            () => {
              if (wins(s, "amends", odds)) {
                warm(s, 40, c.id);
                cheer(s, 22);
                deed(s, "made up", c.name);
                note(
                  s,
                  `You said it before you’d had time to dress it up. ${c.name} didn’t say anything. Then there was a knock. ${c.name} had been outside your door the entire time.`,
                );
              } else {
                warm(s, 8, c.id);
                cheer(s, -8);
                deed(s, "tried", c.name);
                note(
                  s,
                  `“That’s one of them,” said ${c.name}. You could hear the indicator. “Okay. It’s one of them.” ${c.name} rang off, but not hard.`,
                );
              }
            },
          ],
          defend: [
            "Say you did your best",
            () => {
              warm(s, -14, c.id);
              cheer(s, -8);
              deed(s, "did your best", c.name);
              note(
                s,
                `“I know you did,” said ${c.name}. “That’s the bit I can’t get past.” You held the phone for a while after it stopped being a call.`,
              );
            },
          ],
          refuse: [
            "Say you’ve nothing to apologise for",
            () => {
              warm(s, -30, c.id);
              shift(s, { say: 4 });
              deed(s, "refused peace", c.name);
              note(
                s,
                `You said you’d nothing to apologise for, and you said it well. You’ve said it several times since, to the sink.`,
              );
            },
          ],
        },
      };
    },
  },
  podcast: {
    odds: 0.65,
    yearly: 0.2,
    when: (s) =>
      s.age >= 66 &&
      secrets(s).some((x) =>
        ["crime", "service", "politics", "job"].includes(x.key),
      ),
    scene: (s) => {
      const x = secrets(s).find((y) =>
        ["crime", "service", "politics", "job"].includes(y.key),
      )!;
      return {
        title: "Episode four",
        text: `Two young people with a very large microphone make a podcast about unsolved things. Episode four is about something you know rather a lot about. “We’re not saying it was you,” says the one with the moustache. “We’re just asking everyone your age.”`,
        answers: {
          talk: [
            `Tell them about ${x.what}`,
            () => {
              deed(s, "podcast");
              confess(s, x.key);
            },
          ],
          hint: [
            "Tell them a much better story, and make it up",
            () => {
              cheer(s, 16);
              deed(s, "podcast lie");
              note(
                s,
                "You gave them a Belgian, a lighthouse and a glass eye. It’s their most popular episode. People go on tours. A man in Ghent has been very patient about it.",
              );
            },
          ],
          deaf: [
            "Be extremely deaf at them",
            () => {
              cheer(s, 5);
              note(
                s,
                "You said, “What?” forty-one times. They used it as the theme music.",
              );
            },
          ],
        },
      };
    },
  },
  doctor: {
    odds: 0.72,
    yearly: 1,
    when: (s) => s.age >= s.end - 2,
    scene: (s) => {
      const k = kin(s);
      const tried = !!did(s, "treated");
      return {
        title: "She turned her chair round",
        text: `The doctor turned her chair round to your side of the desk, and that was how you knew. ${tried ? "It’s back. You’d both hoped it had lost your address." : "“A year,” she says. “Perhaps a bit more. I’m rarely right to the week.”"} On the wall there’s a poster about washing your hands.`,
        answers: {
          treat: [
            tried
              ? null
              : "Try the treatment · 40 energy · 45% it buys two more years",
            () => {
              tire(s, 40);
              shift(s, { body: -12 });
              deed(s, "treated");
              if (wins(s, "treatment", 45)) {
                s.end += 2;
                forget(s, "doctor");
                forget(s, "last");
                cheer(s, 14);
                note(
                  s,
                  "You lost your hair and your taste for coffee. In the spring the coffee came back first. “Two years,” said the doctor. “I’d spend them.”",
                );
              } else {
                cheer(s, -10);
                note(
                  s,
                  "It was eleven Tuesdays in a chair by a window, with a woman called Pat who did sudoku in biro. It didn’t work. You and Pat still write.",
                );
              }
            },
          ],
          tell: [
            `Tell ${k.name} straight away`,
            () => {
              warm(s, 12);
              cheer(s, 4);
              deed(s, "told them");
              note(
                s,
                `You told ${k.name} in the car park. ${k.name} put the ticket in the machine, and got it wrong, and put it in again. Then you drove to the sea without either of you suggesting it.`,
              );
            },
          ],
          hide: [
            "Tell people it was about your knee",
            () => {
              cheer(s, -4);
              shift(s, { say: 4 });
              deed(s, "kept it quiet");
              note(
                s,
                "You told everyone it was your knee. You’ve had a lot of advice about your knee. You know something none of them know, and some days it’s heavy and some days it’s almost funny.",
              );
            },
          ],
          spree: [
            s.cash >= 8000
              ? `Buy a first-class ticket to somewhere hot · ${money(8000)}`
              : null,
            () => {
              s.cash -= 8000;
              cheer(s, 24);
              deed(s, "first class");
              note(
                s,
                "You drank champagne at eleven in the morning, over a desert, with your shoes off. The steward asked what the occasion was. You told him. He came back with the whole bottle and sat down.",
              );
            },
          ],
        },
      };
    },
  },
  last: {
    odds: 1,
    yearly: 1,
    when: (s) => s.age === s.end - 1,
    scene: (s) => {
      const best = favourite(s);
      const worstKid = amends(s);
      const x = secrets(s)[0];
      const c = cast(s);
      const who = s.dating
        ? s.people.peer.name
        : best && warmth(s, best.id) >= 40
          ? best.name
          : s.late?.carer
            ? s.late.carer.name
            : inCare(s)
              ? c.resident
              : s.people.friend.name;
      return {
        title: "The light at four o’clock",
        text: `You’re in bed in the afternoon, which used to be a treat. ${who} is in the chair, pretending to read. You’ve been slowing down since the spring and you’ve both been too polite to mention it. There’s time to say one thing properly.`,
        answers: {
          thanks: [
            `Tell ${who} what they’ve been to you`,
            () => {
              cheer(s, 16);
              warm(s, 6);
              deed(s, "thanked", who);
              note(
                s,
                `You told ${who}. It came out in the wrong order and it took ages. ${who} turned a page. The book was upside down.`,
              );
              s.choice = whereNext(s);
            },
          ],
          mend: [
            worstKid ? `Ask for ${worstKid.name}` : null,
            () => {
              const came = wins(
                s,
                "bedside",
                percent(30 + warmth(s, worstKid!.id) * 1.2),
              );
              warm(s, came ? 45 : 4, worstKid!.id);
              cheer(s, came ? 20 : -10);
              deed(s, came ? "made up" : "asked for", worstKid!.name);
              note(
                s,
                came
                  ? `${worstKid!.name} came on the last train with no bag. You didn’t go through it all. ${worstKid!.name} sat on the edge of the bed and cut your toenails, which had been bothering you, and which nobody else had liked to bring up.`
                  : `They rang ${worstKid!.name}. ${worstKid!.name} said they’d think about it. You told everybody that was fine. You kept your good cardigan on all week.`,
              );
              s.choice = whereNext(s);
            },
          ],
          truth: [
            x ? `Say it. Tell them about ${x.what}` : null,
            () => {
              deed(s, "told:" + x.key);
              if (x.key === "affair" && s.dating)
                s.people.peer.trust = clamp(s.people.peer.trust - 30);
              if (x.key === "crime") s.crime!.open = [];
              warm(s, -6);
              cheer(s, 10);
              note(
                s,
                `You told ${who} about ${x.what}. All of it, with dates. ${who} put the book down. “Right,” said ${who}, after a bit. “I’ll put the kettle on, and then you can start again from the beginning.”`,
              );
              s.choice = whereNext(s);
            },
          ],
          grudge: [
            did(s, "grudge") ? null : `Ask if ${nemesis(s).name} is dead yet`,
            () => {
              const alive = chance(s, "enemy") < 0.5;
              cheer(s, alive ? -6 : 14);
              deed(s, "grudge", nemesis(s).name);
              // The dead don’t send a card.
              deed(
                s,
                mixed(s) && !alive ? "grudge:outlived" : "grudge:kept",
                nemesis(s).name,
              );
              note(
                s,
                alive
                  ? `${who} looked it up. ${nemesis(s).name} is alive and has taken up paddleboarding. You asked for the window to be shut.`
                  : `${who} looked it up. You won by five months. You had a boiled egg to celebrate.`,
              );
              s.choice = whereNext(s);
            },
          ],
          silence: [
            "Say nothing, and watch the light move",
            () => {
              cheer(s, 6);
              note(
                s,
                "You didn’t say it. The light went across the wall the way it does, over the picture, over the door. You’d lived in a lot of rooms. This one had good light.",
              );
              s.choice = whereNext(s);
            },
          ],
        },
      };
    },
  },
  where: {
    forced: true,
    scene: (s) => {
      const l = begin(s);
      const set = (where: NonNullable<Wishes["where"]>, text: string) => () => {
        l.wishes.where = where;
        note(s, text);
        if (l.wishes.words) return;
        s.choice = wordsNext(s);
      };
      return {
        title: "Where would you like to be?",
        text: "They ask you this at the end. It’s a kind question and there’s a form for it. For once in your life everyone’s going to do what you say.",
        answers: {
          home: [
            l.place ? "Here, in my own bed" : "At home, with the window open",
            set(
              "home",
              "You said here. Somebody moved the bed round so you could see out.",
            ),
          ],
          sea: [
            "Somewhere I can hear the sea",
            set(
              "sea",
              "They found you a room with a window on the front. All night it goes in and out, like something thinking.",
            ),
          ],
          crowd: [
            "With everybody in the room, making a noise",
            set(
              "crowd",
              "You said everybody. They’ve borrowed chairs from next door. Someone’s brought an accordion, and nobody’s owned up to inviting them.",
            ),
          ],
          ward: [
            "In a hospital, with proper equipment",
            set(
              "ward",
              "You said a hospital. You’ve always liked to be near people who know what the machines do.",
            ),
          ],
        },
      };
    },
  },
  words: {
    forced: true,
    scene: (s) => {
      const l = begin(s);
      const text: Record<string, string> = {
        love: "Something true",
        joke: "A joke",
        past: "Something they’ll have to look up",
        money: "The start of a sentence about money",
        sorry: "Sorry",
      };
      return {
        title: "Have you thought about last words?",
        text: "You have, actually. You’ve been workshopping them since you were nine. The trick’s going to be not saying anything else afterwards, like “Is there any soup?”",
        answers: {
          ...Object.fromEntries(
            (["love", "joke", "past", "money", "sorry"] as const).map((key) => [
              key,
              [
                `${text[key]} · “${wordsFor(s, key)}”`,
                () => {
                  l.wishes.words = key;
                  note(
                    s,
                    "You’ve got your last words ready. You’re trying not to say much else, in case.",
                  );
                },
              ],
            ]),
          ),
          none: [
            "Nothing at all. Let them wonder",
            () => {
              l.wishes.words = "none";
              note(
                s,
                "You’ve decided to say nothing at all. You’ve been practising a small, knowing smile. People keep asking if you’re in pain.",
              );
            },
          ],
        },
      };
    },
  },
};
function choiceOf(s: Life, key: "where" | "words") {
  const { title, text, answers } = endingStories[key].scene(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).flatMap(([id, [label]]) =>
        label === null ? [] : [[`late:ev:${key}:${id}`, label]],
      ),
    ),
  };
}
const wordsNext = (s: Life) => choiceOf(s, "words");
function whereNext(s: Life) {
  const { where, words: said } = begin(s).wishes;
  return !where ? choiceOf(s, "where") : !said ? wordsNext(s) : null;
}
