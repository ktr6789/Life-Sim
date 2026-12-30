import type { Life } from "../life";
import { available, becomePartner } from "../relationships/connections";
import { clamp, money } from "../relationships/shared";
import type { Story } from "./events";
import { grudgeAnswers } from "./dreams";
import { homeWith } from "./family";
import {
  begin,
  cast,
  cheer,
  deed,
  did,
  due,
  inCare,
  kin,
  leavePlace,
  movePlace,
  nemesis,
  note,
  percent,
  shift,
  tire,
  warm,
  wins,
} from "./state";

export function esteem(s: Life, by: number) {
  const p = s.late?.place;
  if (p) p.standing = clamp(Math.round(p.standing + by));
}
export function escapeOdds(s: Life) {
  const l = begin(s);
  return percent(
    28 +
      l.body / 3 +
      (l.place?.standing ?? 0) / 4 -
      l.fog / 3 +
      (s.crime?.runs?.length ? 12 : 0),
  );
}
export const voteOdds = (s: Life) =>
  percent(
    15 +
      (s.late?.place?.standing ?? 0) * 0.8 +
      (s.politics?.best ?? 0) * 6 +
      (s.empire ? 4 : 0),
  );
const since = (s: Life) => s.age - (s.late?.place?.since ?? s.age);

export const residentStories: Record<string, Story> = {
  pudding: {
    odds: 0.85,
    yearly: 0.4,
    when: (s) => inCare(s) && since(s) >= 1,
    scene: (s) => {
      const c = cast(s);
      return {
        title: "The custard question",
        text: `${c.manager} has replaced custard with a fruit pot. There was no consultation. ${c.resident} hasn’t spoken since lunch, and ${c.resident} once talked through a fire drill. All down the dining room, spoons are being put down, one after another.`,
        answers: {
          strike: [
            "Lead a pudding strike",
            () => {
              const won = wins(s, "custard", 40 + begin(s).place!.standing / 2);
              esteem(s, won ? 28 : 12);
              cheer(s, won ? 16 : 2);
              shift(s, { body: -3, say: won ? 8 : -4 });
              deed(s, won ? "custard won" : "custard lost");
              note(
                s,
                won
                  ? `Thirty-one people refused pudding for nine days. A local paper sent a photographer. The custard came back at noon on the tenth, and somebody at the end table sang.`
                  : `It held for four days. Then ${c.resident} was seen eating a fruit pot in the linen cupboard. You’ve forgiven ${c.resident}. You mention it a lot.`,
              );
            },
          ],
          trade: [
            "Get custard in from outside and sell it",
            () => {
              const p = begin(s).place!;
              p.racket = true;
              s.cash += 800;
              esteem(s, 14);
              cheer(s, 12);
              deed(s, "custard racket");
              note(
                s,
                `The laundry van brings it in on Tuesdays. You’re doing two dollars a bowl, three with skin. You cleared ${money(800)} by spring. ${c.manager} can’t work out why everybody’s so calm.`,
              );
            },
          ],
          pot: [
            "Eat the fruit pot",
            () => {
              shift(s, { body: 3 });
              esteem(s, -8);
              note(
                s,
                "You ate the fruit pot. It was quite nice. You made the mistake of saying so.",
              );
            },
          ],
        },
      };
    },
  },
  raid: {
    odds: 1,
    yearly: 0.5,
    when: (s) => inCare(s) && !!s.late?.place?.racket,
    scene: (s) => {
      const c = cast(s);
      return {
        title: "Room inspection",
        text: `${c.manager} is standing in your doorway with a torch and two agency nurses. “We’ve had a report,” says ${c.manager}. There are eleven litres of custard under your bed, four bottles of gin in the piano and a ledger. It’s a very neat ledger.`,
        answers: {
          blame: [
            `Say it’s all ${c.resident}’s`,
            () => {
              delete begin(s).place!.racket;
              esteem(s, -40);
              cheer(s, -8);
              deed(s, "blamed", c.resident);
              note(
                s,
                `${c.resident} took it without a word and lost garden privileges for a month. Nobody’s sat at your table since. They all say it’s because of the draught.`,
              );
            },
          ],
          cut: [
            `Offer ${c.manager} thirty per cent`,
            () => {
              const works = wins(s, "bribe", 55);
              if (works) {
                s.cash += 1500;
                esteem(s, 10);
                deed(s, "bought manager", c.manager);
              } else {
                delete begin(s).place!.racket;
                esteem(s, 6);
                shift(s, { say: -8 });
              }
              cheer(s, works ? 12 : -4);
              note(
                s,
                works
                  ? `${c.manager} closed the door, sat down on your bed and asked to see the ledger. You’ve expanded into crisps.`
                  : `${c.manager} said, “I’ll pretend I didn’t hear that,” and wrote it down. They took the gin. They left one bowl, which you thought was human of them.`,
              );
            },
          ],
          proud: [
            "Say it’s yours and you’d do it again",
            () => {
              delete begin(s).place!.racket;
              esteem(s, 25);
              shift(s, { say: -6 });
              cheer(s, 6);
              deed(s, "owned racket");
              note(
                s,
                "You said it was yours. You were barred from the kitchen corridor for life. When you came down to dinner they were banging the tables, those who could reach.",
              );
            },
          ],
        },
      };
    },
  },
  dayroom: {
    odds: 0.7,
    yearly: 0.35,
    when: (s) =>
      inCare(s) && since(s) >= 1 && !s.dating && available(s).length > 0,
    scene: (s) => {
      const p = available(s)[0];
      const k = kin(s);
      return {
        title: "The chair by the radiator",
        text: `${p.name} in room nine has been keeping you the chair by the radiator. Today there was a biscuit on it, on a doily. The staff have noticed. There’s a policy. Somebody has rung ${k.name}.`,
        answers: {
          sit: [
            "Sit down, and move your slippers into room nine",
            () => {
              becomePartner(s, p.id, p.name, 66);
              cheer(s, 22);
              esteem(s, 10);
              deed(s, "care love", p.name);
              note(
                s,
                `You moved your slippers in on the Sunday. A nurse knocked, saw two pairs and closed the door again. ${k.name} asked if it was “appropriate”. You said you certainly hoped not.`,
              );
            },
          ],
          secret: [
            "Carry on, but let nobody prove it",
            () => {
              becomePartner(s, p.id, p.name, 58);
              cheer(s, 18);
              deed(s, "care love", p.name);
              note(
                s,
                `You and ${p.name} pass notes in the large-print westerns. Nobody else reads them. You’ve been caught twice, by the same night nurse, who’s started leaving you the good biscuits.`,
              );
            },
          ],
          no: [
            "Eat the biscuit standing up",
            () => {
              cheer(s, -4);
              note(
                s,
                `You ate the biscuit standing up. ${p.name} gave the chair to a retired colonel. You sit by the window now, where it’s cold, and you can see them both reflected.`,
              );
            },
          ],
        },
      };
    },
  },
  arrival: {
    odds: 0.5,
    yearly: 0.3,
    when: (s) => inCare(s) && since(s) >= 1 && !did(s, "grudge"),
    scene: (s) => {
      const n = nemesis(s);
      return {
        title: "A new face at breakfast",
        text: `They’ve put ${n.name} in the room across the hall. ${n.name}, who ${n.why}. There’s been a whole world to be old in, and ${n.name} is over there, one shoe off, eating your sort of cereal.`,
        answers: grudgeAnswers(s),
      };
    },
  },
  outing: {
    odds: 0.7,
    yearly: 0.3,
    when: (s) => inCare(s) && since(s) >= 1 && s.energy >= 20,
    scene: (s) => {
      const c = cast(s);
      const odds = escapeOdds(s);
      return {
        title: "The minibus has the keys in it",
        text: `The driver’s gone in for the clipboard. There are six of you strapped in for the garden centre. ${c.resident} looks at the keys, then at you. “I’ve seen that garden centre,” says ${c.resident}.`,
        answers: {
          drive: [
            `Drive to the sea · 20 energy · ${odds}% to get there`,
            () => {
              tire(s, 20);
              const made = wins(s, "minibus", odds);
              esteem(s, made ? 40 : 22);
              cheer(s, made ? 26 : 8);
              shift(s, { say: -10 });
              warm(s, made ? 2 : -6);
              deed(s, made ? "minibus" : "minibus caught");
              due(s, "enquiry");
              note(
                s,
                made
                  ? `Six of you, average age eighty-four, reached the sea at noon. ${c.resident} went in to the knees. The police helicopter was, everyone agrees, a lovely touch.`
                  : "You got as far as the ring road. You’d been indicating left for nine kilometres. The officer who stopped you was given a mint by every single passenger.",
              );
            },
          ],
          horn: [
            "Just press the horn",
            () => {
              cheer(s, 7);
              esteem(s, 8);
              note(
                s,
                "You pressed the horn for as long as you could. Everyone had a turn. The driver came out with a face like a dropped pie. You bought a fern.",
              );
            },
          ],
          still: [
            "Hand the keys to the driver",
            () => {
              shift(s, { say: 6 });
              esteem(s, -14);
              note(
                s,
                `You handed the keys back. ${c.manager} called you “one of our sensible ones” in front of people. It’s going to take years to live down.`,
              );
            },
          ],
        },
      };
    },
  },
  enquiry: {
    forced: true,
    when: inCare,
    scene: (s) => {
      const c = cast(s);
      const l = begin(s);
      const council = l.place!.kind === "council";
      return {
        title: "A chat about expectations",
        text: `${c.manager} has a form about the minibus, and it’s the long form. ${council ? "The council is prepared to overlook it if you apologise in writing." : "The owners are prepared to overlook it if you apologise and pay for the sand."} Outside the door you can hear most of the second floor breathing.`,
        answers: {
          sorry: [
            council ? "Write the apology" : "Apologise and pay $600",
            () => {
              if (!council) s.cash -= 600;
              esteem(s, -8);
              shift(s, { say: 4 });
              note(
                s,
                "You wrote that you were sorry the garden centre had been let down. Somebody photocopied it. It’s up in the kitchen.",
              );
            },
          ],
          never: [
            council
              ? "Refuse, and move to somewhere of your own"
              : "Refuse, and get moved to the council home",
            () => {
              cheer(s, 12);
              deed(s, "expelled");
              if (council) {
                leavePlace(s);
                shift(s, { say: 10, body: -6 });
                note(
                  s,
                  `You were asked to leave a care home for bad behaviour at ${s.age}. You had it put on a mug. You’re renting a studio with a very steep front step.`,
                );
              } else {
                const flat = l.place!.flat;
                movePlace(s, "council");
                begin(s).place!.standing = 60;
                note(
                  s,
                  `You were expelled from ${c.home} House at ${s.age}. The council home had heard about the minibus. They’d saved you a seat.${flat ? " Your flat’s still there, too, with the heating off." : ""}`,
                );
              }
            },
          ],
        },
      };
    },
  },
  rules: {
    odds: 0.8,
    yearly: 0.4,
    when: (s) => s.late?.place?.kind === "child" && since(s) >= 1,
    scene: (s) => {
      const name = homeWith(s);
      const id = begin(s).place!.id!;
      return {
        title: "Who moved the colander?",
        text: `You moved the colander. It’s better where you put it. ${name} has bought a label maker and there’s now a label where the colander used to be. It says COLANDER. You can hear the label maker going again upstairs.`,
        answers: {
          war: [
            "Get your own label maker",
            () => {
              warm(s, -10, id);
              cheer(s, 12);
              deed(s, "colander war");
              note(
                s,
                `By August everything in the house had two labels. One of them, on the biscuit tin, said NOT YOURS. One of them, on the back of ${name}’s coat, said MINE. That was yours. You’d meant it nicely.`,
              );
            },
          ],
          useful: [
            "Put it back, and take over the cooking",
            () => {
              warm(s, 12, id);
              esteem(s, 10);
              tire(s, 10);
              cheer(s, 6);
              note(
                s,
                `You put it back and took over Tuesdays, then Thursdays. ${name} came home to a hot dinner and stood in the hall for a moment with the door still open.`,
              );
            },
          ],
          leave: [
            "Say you know when you’re not wanted, and rent a studio",
            () => {
              leavePlace(s);
              warm(s, -8, id);
              shift(s, { say: 12, body: -5 });
              cheer(s, -2);
              deed(s, "moved out", name);
              note(
                s,
                `You moved out over a colander. ${name} drove you and carried the boxes. At the bottom of the last one was the colander, with its label on.`,
              );
            },
          ],
        },
      };
    },
  },
  traced: {
    odds: 0.8,
    yearly: 0.35,
    when: (s) => s.late?.place?.kind === "bolt" && since(s) >= 1,
    scene: (s) => {
      const k = kin(s);
      return {
        title: "There’s someone downstairs asking",
        text: `${k.name} is in the bait shop, in the wrong shoes, holding your postcard. You can see the top of ${k.name}’s head through the floorboards. Upstairs you have a bed, a gas ring, a window full of sea and a reputation at dominoes.`,
        answers: {
          down: [
            "Go down, and show them the harbour",
            () => {
              warm(s, 14);
              cheer(s, 12);
              deed(s, "traced");
              note(
                s,
                `You showed ${k.name} the harbour, the dominoes and the good bench. ${k.name} had come to bring you home. ${k.name} stayed until Tuesday and left without mentioning it.`,
              );
            },
          ],
          home: [
            "Let them take you back",
            () => {
              leavePlace(s);
              warm(s, 8);
              shift(s, { say: -10 });
              cheer(s, -10);
              deed(s, "went back");
              note(
                s,
                `You went back. There’s a studio, and a whistle, and a button on a string. You kept the key to the room above the bait shop. Nobody’s asked you what it’s for.`,
              );
            },
          ],
          window: [
            "Go out of the window",
            () => {
              const ok = wins(s, "window", 25 + begin(s).body / 2);
              shift(s, { body: ok ? -2 : -16 });
              warm(s, -14);
              cheer(s, ok ? 14 : -8);
              deed(s, "window");
              note(
                s,
                ok
                  ? `You went out of the window, along the ice-house roof and down the bins, at ${s.age}. You watched ${k.name} drive away from behind a boat. You were sorry for quite a bit of it.`
                  : `You got one leg out. ${k.name} and two fishermen got you down. ${k.name} sat with you at the hospital and said nothing at all, for hours, extremely loudly.`,
              );
            },
          ],
        },
      };
    },
  },
  newname: {
    odds: 0.6,
    yearly: 0.35,
    when: (s) => s.late?.place?.kind === "bolt" && since(s) >= 2,
    scene: (s) => ({
      title: "What did you do before?",
      text: `Nobody in ${cast(s).town} knows anything about you. The woman who runs the bakery wants to know what you did, before. You realise you could say anything. She’s got her hands in the dough. She’d believe you.`,
      answers: {
        lie: [
          "Say you were a lion tamer",
          () => {
            cheer(s, 16);
            deed(s, "lion tamer");
            note(
              s,
              "You said you’d been a lion tamer. You’ve had to keep it up for years. You’ve opened a fête. You were asked to look at somebody’s cat.",
            );
          },
        ],
        truth: [
          "Tell her the truth, all of it",
          () => {
            cheer(s, 10);
            deed(s, "told baker");
            note(
              s,
              "You told her all of it. It took four batches. “Well,” she said, “I wouldn’t have guessed that,” and gave you a job on Saturdays.",
            );
          },
        ],
        nothing: [
          "Say, “This and that”",
          () => {
            cheer(s, 3);
            note(
              s,
              "You said this and that. The town has settled on spy. People go quiet when you order.",
            );
          },
        ],
      },
    }),
  },
};
