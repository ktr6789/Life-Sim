import type { Life } from "../life";
import { note, shift } from "../politics/state";
import { brood, shift as shiftChild } from "../raising/state";
import { clamp, money } from "../relationships/shared";
import { vary } from "../wording";
import type { Add } from "./index";
import { lastReign, ruleRoll, type After } from "./state";

export const kinds: Record<After["kind"], [string, string]> = {
  library: [
    "Build a library with your name on it",
    "You rented a shop and put up a picture of what it’ll look like. The picture has more trees in it than the town does.",
  ],
  talks: [
    "Give talks",
    "You have an agent now. They’ve told you which of your stories is the good one.",
  ],
  envoy: [
    "Carry messages between countries",
    "You’ve been asked to help with other people’s wars. You get a small flat, a big folder and no army.",
  ],
  quiet: [
    "Be nobody in particular",
    "You took your name off the door. The post still comes. You’ve started writing “not known here” on it.",
  ],
};
const close = (s: Life, by: number) => {
  if (s.dating) s.people.peer.closeness = clamp(s.people.peer.closeness + by);
  for (const c of brood(s)) shiftChild(s, c, { warm: by });
};
export const fee = (s: Life) => 12000 + s.politics!.voice * 300;
export const envoyOdds = (s: Life) =>
  Math.min(85, 30 + Math.round(s.politics!.voice / 4) + s.rule!.after!.n * 8);

export function afterPage(s: Life, add: Add) {
  const r = s.rule!;
  const p = s.politics!;
  const a = r.after;
  const done = s.used.includes("rule:after");
  const last = lastReign(s)!;
  const begun = a && !a.done;
  if (!begun) {
    if (!done)
      for (const k of Object.keys(kinds) as After["kind"][]) {
        if (k === "library" && r.deeds.some((d) => d.key === "library"))
          continue;
        add("life:" + k, kinds[k][0], () => {
          s.used.push("rule:after");
          r.after = { kind: k, from: s.age, n: 0 };
          note(s, kinds[k][1]);
        });
      }
    return (
      (last.voice >= 50
        ? "People still cross the road to say something kind."
        : last.voice >= 25
          ? "People still cross the road. It’s hard to tell which way."
          : "People still cross the road when they see you.") +
      (done
        ? " That’s enough for one year."
        : " You’ve got a pension, a good coat and no idea what Mondays are for.")
    );
  }
  const turn = (fn: () => void) => () => {
    s.used.push("rule:after");
    fn();
  };
  let text = "";
  if (a.kind === "library") {
    text =
      a.n >= 100
        ? "It’s built. There’s one room left to fill, and everybody has an opinion about it."
        : `The library is ${a.n}% paid for.`;
    if (!done && a.n < 100) {
      add(
        "lib:ask",
        "Have dinner with old donors",
        turn(() => {
          a.n = Math.min(100, a.n + 25);
          note(
            s,
            vary(s, [
              "A man who makes gates gave you a wing. He’d like it to have a gate.",
              "You sat through four courses for a roof. One donor asked if the library would have books in it.",
              "Somebody you once taxed wrote a cheque, slowly, looking at you the whole time.",
            ]),
          );
        }),
        20,
      );
      add(
        "lib:pay",
        "Put in your own money",
        turn(() => {
          a.n = Math.min(100, a.n + 40);
          note(s, "You paid for the stairs yourself. They’re your stairs.");
        }),
        0,
        25000,
      );
    }
    if (a.n >= 100) {
      const open = (pick: number, line: string, voice: number) => () => {
        a.done = true;
        r.deeds.push({ key: "library", pick, age: s.age });
        shift(p, { voice });
        note(s, line);
      };
      add(
        "lib:true",
        "Fill it with what you got wrong",
        open(
          0,
          "You opened a room full of your mistakes, with the letters. Schoolchildren love it. It’s always the one with the queue.",
          10,
        ),
      );
      add(
        "lib:kind",
        "Fill it with what you got right",
        open(
          1,
          "You opened a room of your successes. It’s very well lit. The guard says it’s a lovely quiet place to work.",
          -3,
        ),
      );
    }
  }
  if (a.kind === "talks") {
    text = `You’ve given ${a.n} ${a.n === 1 ? "talk" : "talks"}. The good story gets better every time, and less like what happened.`;
    if (!done) {
      add(
        "talk:bank",
        `Talk to a room of bankers · earn ${money(fee(s))}`,
        turn(() => {
          const paid = fee(s);
          a.n++;
          s.cash += paid;
          shift(p, { voice: -3 });
          note(
            s,
            vary(s, [
              `You were paid ${money(paid)} for forty minutes on leadership. A man in the front row was doing his emails, and one of them was to you.`,
              `You were paid ${money(paid)}. They gave you a paperweight. You now have enough to hold down a small tent.`,
              `You were paid ${money(paid)} to tell bankers about courage. They wrote it down.`,
            ]),
          );
        }),
        15,
      );
      add(
        "talk:school",
        "Talk to a school · free",
        turn(() => {
          a.n++;
          shift(p, { voice: 4 });
          s.mood = clamp(s.mood + 5);
          note(
            s,
            vary(s, [
              "A boy asked if you’d ever been wrong. You said yes. He asked for the list.",
              "You talked to two hundred teenagers. One of them asked a question so good that you went home and lay on the floor.",
              "A girl said she wanted your old job. You told her about the shower. She still wanted it.",
            ]),
          );
        }),
        15,
      );
    }
  }
  if (a.kind === "envoy") {
    text =
      a.n === 0
        ? "Veyra and its neighbour haven’t spoken for a year. They’ll both speak to you. So far they’ve only spoken about you."
        : `They’ve agreed on ${a.n === 1 ? "the shape of the table" : "the table and the birds"}. ${a.n === 1 ? "Two more things" : "One more thing"} to go.`;
    if (!done)
      add(
        "envoy:go",
        `Fly out and try again · ${envoyOdds(s)}%`,
        turn(() => {
          if (ruleRoll(s, "envoy") * 100 >= envoyOdds(s)) {
            s.mood = clamp(s.mood - 4);
            note(
              s,
              vary(s, [
                "They walked out. Then they walked back in, because it was raining, and sat there being furious and dry.",
                "You spent nine days in a hotel, passing notes between two floors. The last one said NO in a very nice hand.",
                "The talks failed over a comma. You’ve met the comma. It wasn’t worth it.",
              ]),
            );
            return;
          }
          a.n++;
          if (a.n < 3) {
            note(
              s,
              a.n === 1
                ? "They agreed on a table. It’s round. It took eleven days, and you’ve never been so proud of a piece of furniture."
                : "They agreed who owns the birds. Nobody does. You wrote that down quickly, before anyone could think about it.",
            );
            return;
          }
          a.done = true;
          r.deeds.push({ key: "accord", pick: 0, age: s.age });
          shift(p, { voice: 14 });
          s.mood = clamp(s.mood + 12);
          note(
            s,
            "They signed. It was a Sunday, and there was no one there but you, two tired people and a man who’d come to fix the lights. He clapped.",
          );
        }),
        20,
      );
  }
  if (a.kind === "quiet") {
    text =
      a.n < 3
        ? "You’re learning how to be one of the people you used to talk about."
        : "The woman at the bakery thinks you used to be something in insurance.";
    if (!done) {
      add(
        "quiet:home",
        "Spend the year with the people you missed",
        turn(() => {
          a.n++;
          close(s, 10);
          s.people.friend.trust = clamp(s.people.friend.trust + 8);
          s.mood = clamp(s.mood + 6);
          note(
            s,
            vary(s, [
              "You went to everything. School plays, a christening, a man’s retirement from the buses. You’d forgotten that things have a middle.",
              "You cooked on Sundays. People came, and then came back, which is the whole of politics, really.",
              `${s.people.friend.name} taught you to fish. Nobody caught anything or passed anything.`,
            ]),
          );
        }),
      );
      add(
        "quiet:help",
        "Stack chairs at the community hall",
        turn(() => {
          a.n++;
          shift(p, { voice: 3 });
          s.mood = clamp(s.mood + 5);
          note(
            s,
            vary(s, [
              "You stack the chairs on Thursdays. The caretaker says you’ve got a good wrist for it, and no idea about tables.",
              "Somebody at the hall complained to you about the government. You nodded for twenty minutes.",
              "You were voted in as deputy treasurer of the hall, by four to three. You rang everybody you know.",
            ]),
          );
        }),
        10,
      );
    }
  }
  if (!done)
    add(
      "stop",
      "Do something else with yourself",
      turn(() => {
        delete r.after;
        note(
          s,
          "You stopped. Your diary for next year has a page for each day, and a small drawing of a duck.",
        );
      }),
    );
  return text + (done ? " That’s enough for one year." : "");
}
