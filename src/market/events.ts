import type { Choice, Life } from "../life";
import { arrest } from "../crime/law";
import {
  begin,
  cast as crimeCast,
  remember as recall,
  type Offence,
} from "../crime/state";
import { habit } from "../habits";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import { children } from "../relationships/parenting";
import { endRelationship } from "../relationships/romance";
import { clamp, money } from "../relationships/shared";
import { current as overseas } from "../abroad/state";
import { quietYear, roll } from "../storyMix";
import {
  believe,
  cast,
  chance,
  cutOff,
  deed,
  did,
  ends,
  finish,
  first,
  mentorHere,
  mixed,
  note,
  profit,
  rate,
  since,
  type End,
} from "./state";

export function charge(
  s: Life,
  evidence: number,
  kind: Offence = "fraud",
  known = false,
) {
  const c = begin(s);
  if (!known) recall(c, kind, s.age);
  if (c.case) return;
  s.market!.charged = true;
  arrest(s, kind, evidence);
}
// The invented money comes to light while you’re somewhere else.
export function exposed(s: Life) {
  const { client } = cast(s);
  const hole = s.market!.hole;
  deed(s, "exposed");
  deed(s, "ruined");
  recall(begin(s), "fraud", s.age);
  finish(
    s,
    "banned",
    `With you gone, somebody added up the statements. ${money(hole)} had never existed. ${client} heard about it from the radio.`,
  );
}

type Answer = { label: string; run: () => void };
type Scene = {
  // Promised scenes follow from something you did. The rest wait for a quiet place in the year.
  promised?: boolean;
  odds?: number;
  when: (s: Life) => boolean;
  show: (s: Life) => {
    title: string;
    text: string;
    answers: Record<string, Answer>;
  };
};
const often = (s: Life, key: string) =>
  s.market!.deeds.filter((d) => d.key === key).length;
const down = (s: Life) => Math.max(0, -profit(s.market!));
const loan = 60000;
const friendly = 4000;
const kid = (s: Life) => children(s).find((c) => c.age >= 8 && c.age < 16);
// Something on the record that somebody might ask about, once each.
const inquiry = (s: Life) =>
  (["inside", "talked"] as const).find((key) => {
    const years = since(s, key);
    return (
      years >= 1 &&
      years <= 4 &&
      !did(s, "asked:" + key) &&
      chance(s, "inquiry:" + key) < 0.32
    );
  });
const caught = (s: Life) => {
  const m = s.market!;
  const years = Math.max(0, since(s, "invented"));
  return (
    !!m.hole &&
    (m.clients < m.hole * 1.3 || chance(s, "caught") < 0.05 + 0.05 * years)
  );
};
const settlement = (s: Life) =>
  Math.min(
    40000,
    Math.max(3000, Math.round(s.market!.clients / 20 / 100) * 100),
  );

const scenes: Record<string, Scene> = {
  call: {
    promised: true,
    when: (s) => s.market!.short > 0,
    show: (s) => {
      const m = s.market!;
      const { boss } = crimeCast(s);
      const answers: Record<string, Answer> = {};
      const owed = m.short;
      const clear = () => {
        m.put += owed;
        m.short = 0;
        deed(s, "called");
      };
      if (s.cash >= owed)
        answers.pay = {
          label: `Pay it out of your savings · ${money(owed)}`,
          run: () => {
            s.cash -= owed;
            clear();
            note(
              s,
              `You paid ${money(owed)} for a bet that had already gone wrong. The receipt said “thank you for your business”.`,
              -4,
            );
          },
        };
      if (owed <= loan)
        answers.boss = {
          label: `Borrow it from ${boss} · nothing to sign`,
          run: () => {
            habit(s, "gambling").owed += Math.round(owed * 1.2);
            clear();
            note(
              s,
              `${boss} counted out ${money(owed)} on a pool table and wrote a slightly larger number in a small book. You weren’t asked to sign anything. You noticed that.`,
              -4,
            );
          },
        };
      answers.walk = {
        label: m.rank
          ? "Refuse to pay · lose the clients and be banned for life"
          : "Refuse to pay · nobody takes your bets for three years",
        run: () => {
          m.short = 0;
          deed(s, "default");
          if (m.rank) {
            deed(s, "ruined");
            finish(
              s,
              "banned",
              `You didn’t pay. By four o’clock everybody knew. ${cast(s).client} came to collect the photograph of the shop.`,
            );
          } else {
            m.name = 0;
            m.desk = false;
            note(
              s,
              `You didn’t pay the ${money(owed)}. They closed your account, and rang round so that everybody else could close theirs.`,
              -6,
            );
          }
        },
      };
      return {
        title: "The margin call",
        text: `The bet cost more than you had. A very polite voice says you owe ${money(owed)}, and asks if now is a good time. You’re in the bath.`,
        answers,
      };
    },
  },
  caught: {
    promised: true,
    when: caught,
    // This one isn’t a question. See marketBirthday.
    show: () => ({ title: "", text: "", answers: {} }),
  },
  inquiry: {
    promised: true,
    when: (s) => !!inquiry(s),
    show: (s) => {
      const key =
        did(s, "inside") && !did(s, "asked:inside") ? "inside" : "talked";
      const inside = key === "inside";
      const { mate } = cast(s);
      const lawyer = 12000;
      const drop = () => {
        const c = s.crime;
        const at = c?.open.findIndex((o) => o.kind === "insider") ?? -1;
        if (at >= 0) c!.open.splice(at, 1);
      };
      const away = (line: string) => {
        deed(s, "asked:" + key);
        note(s, line, 3);
      };
      const guilty = (evidence: number, line: string) => {
        deed(s, "asked:" + key);
        deed(s, "ruined");
        finish(s, "banned", line);
        charge(s, evidence, inside ? "insider" : "fraud", inside);
      };
      const answers: Record<string, Answer> = {
        truth: {
          label: inside
            ? `Tell them everything, including ${first(mate)} · banned for life, no charge`
            : "Admit it · a $15,000 fine",
          run: () => {
            if (inside) {
              deed(s, "asked:inside");
              deed(s, "told on mate");
              drop();
              finish(
                s,
                "banned",
                `You told them everything. ${mate} went to prison and wrote you one letter, with nothing in it.`,
              );
            } else {
              s.cash -= 15000;
              away(
                "You paid $15,000 and signed a page that said you hadn’t admitted anything. You had, though, out loud, to both of them.",
              );
            }
          },
        },
        lie: {
          label: "Say you just had a feeling · 50% they believe you",
          run: () =>
            chance(s, "lie") < 0.5
              ? away(
                  "They wrote down “a feeling” and underlined it. You never heard from them again. You’ve listened out, though.",
                )
              : guilty(
                  75,
                  "They played you the recording. You sounded cheerful.",
                ),
        },
      };
      if (s.cash >= lawyer)
        answers.lawyer = {
          label: `Say nothing and hire somebody who does this · ${money(lawyer)} · 75% it goes away`,
          run: () => {
            s.cash -= lawyer;
            if (chance(s, "lawyer") < 0.75)
              away(
                "Your lawyer said eleven words in two hours. The people from the Market Office thanked her and left.",
              );
            else guilty(50, "Your lawyer was very good. So was the recording.");
          },
        };
      return {
        title: "Two people from the Market Office",
        text: inside
          ? `They’d like to ask about a Tuesday. You bought on the Tuesday. It was announced on the Thursday. ${mate} rang you on the Monday, for four minutes. The regulators have brought their own biscuits.`
          : "They’ve got a video of you on the breakfast show, and a list of what you sold that afternoon. They’ve lined the two up very neatly.",
        answers,
      };
    },
  },
  sue: {
    promised: true,
    when: (s) => since(s, "burned") >= 1 && !did(s, "sued"),
    show: (s) => {
      const { client } = cast(s);
      const cost = settlement(s);
      return {
        title: `${client}’s nephew`,
        text: `He’s a solicitor, or says he is. ${client} gave you everything and a good part of it’s gone. The letter uses the word “reckless” four times and “kindly” twice. They want ${money(cost)}.`,
        answers: {
          settle: {
            label: `Pay it · ${money(cost)}`,
            run: () => {
              deed(s, "sued");
              s.cash -= cost;
              believe(s.market!, 10);
              note(
                s,
                `You paid ${money(cost)}. ${client} sent the receipt back with a line through it, and a jar of marmalade.`,
              );
            },
          },
          court: {
            label: `Fight it · 55% to win, or pay ${money(cost * 2)}`,
            run: () => {
              deed(s, "sued");
              deed(s, "ruined");
              if (chance(s, "court") < 0.55)
                note(
                  s,
                  `You won. It turned out page nine said they could lose everything. ${client} looked at page nine for a long time, and then at you.`,
                  -3,
                );
              else {
                s.cash -= cost * 2;
                note(
                  s,
                  `You lost. The judge asked what “diversified” meant and didn’t like the answer. It cost you ${money(cost * 2)}.`,
                  -6,
                );
              }
              rate(s.market!, -8);
            },
          },
          visit: {
            label: "Go round and explain it at the kitchen table",
            run: () => {
              deed(s, "sued");
              if (s.market!.trust >= 25 || chance(s, "visit") < 0.4) {
                believe(s.market!, 15);
                note(
                  s,
                  `You went through it line by line, and didn’t leave out the bad ones. ${client} made you eat something. The nephew was told to go home.`,
                  3,
                );
              } else {
                s.cash -= cost;
                deed(s, "ruined");
                note(
                  s,
                  `${client} didn’t come to the door. You could see the hall light. The letter got its ${money(cost)} in the end.`,
                  -5,
                );
              }
            },
          },
        },
      };
    },
  },
  friday: {
    promised: true,
    when: (s) => {
      const m = s.market!;
      return (
        m.rank > 0 &&
        !m.hole &&
        !m.dull &&
        since(s, "bad") === 0 &&
        often(s, "stated") < 3
      );
    },
    show: (s) => {
      const m = s.market!;
      const hole = Math.max(5000, Math.round(m.clients / 5 / 1000) * 1000);
      return {
        title: "The statements go out on Friday",
        text: `It’s been a terrible year. The clients don’t know yet. There are envelopes, and a machine that does the stamps. Nobody ever checks the statements. You know that, because you’ve asked them to.`,
        answers: {
          tell: {
            label: "Send them the real numbers, and ring each one first",
            run: () => {
              deed(s, "stated");
              believe(m, 12);
              note(
                s,
                `You rang all of them. ${cast(s).client} said, “Thank you for not putting it in a letter.” Two people cried and one was you.`,
              );
            },
          },
          invent: {
            label: `Send them better numbers · ${money(hole)} that isn’t there`,
            run: () => {
              deed(s, "stated");
              deed(s, "invented");
              m.hole = hole;
              m.clients += hole;
              m.trust = 80;
              note(
                s,
                `You made the bad year go away with a printer. ${money(hole)} exists on Friday’s statements and nowhere else. New clients will have to pay the old ones, and there’ll always have to be more new clients.`,
                -4,
              );
            },
          },
        },
      };
    },
  },
  knew: {
    promised: true,
    when: (s) => since(s, "famous") >= 1 && !did(s, "knew"),
    show: (s) => {
      const { ruined } = cast(s);
      const gift = 10000;
      const answers: Record<string, Answer> = {
        explain: {
          label: "Explain how it works",
          run: () => {
            deed(s, "knew");
            deed(s, "ruined");
            note(
              s,
              `You explained it, with a diagram. ${ruined} listened to all of it. “So you knew,” they said, “and you bought a ticket.” They left the diagram on the wall.`,
              -5,
            );
          },
        },
        shut: {
          label: "Say it was nothing to do with you",
          run: () => {
            deed(s, "knew");
            deed(s, "ruined");
            note(
              s,
              `You said it was nothing to do with you, which was nearly true. ${ruined} asked if they could at least use your bathroom.`,
              -3,
            );
          },
        },
      };
      if (s.cash >= gift)
        answers.give = {
          label: `Give them a deposit on somewhere · ${money(gift)}`,
          run: () => {
            s.cash -= gift;
            deed(s, "knew");
            deed(s, "gave");
            note(
              s,
              `You gave ${ruined} ${money(gift)}. You weren’t thanked, exactly. They took a photograph of you, so they’d remember what you looked like.`,
            );
          },
        };
      return {
        title: "The other side of the bet",
        text: `You’ve been in the paper. “The One Who Saw It Coming.” There’s somebody on your wall outside, with a suitcase. It’s ${ruined}, who read the same article. They had one of the flats.`,
        answers,
      };
    },
  },
  savings: {
    promised: true,
    when: (s) => since(s, "friend in") >= 3 && !did(s, "friend out"),
    show: (s) => {
      const { friend } = s.people;
      const from = did(s, "friend in")!.age;
      const calls = s.market!.calls.filter((c) => c.age >= from);
      const good = calls.filter((c) => c.won).length * 2 > calls.length;
      const lost = Math.round(friendly * 0.6);
      return {
        title: `${friend.name} would like it back`,
        text: good
          ? `${friend.name} needs the ${money(friendly)} for a boiler. It’s ${money(friendly * 1.5)} now. They keep asking if you’re sure.`
          : `${friend.name} needs the ${money(friendly)} for a boiler. There’s ${money(friendly - lost)} left. They haven’t asked how it’s doing. They’ve just told you about the boiler, for quite a long time.`,
        answers: (good
          ? {
              hand: {
                label: "Hand it over",
                run: () => {
                  deed(s, "friend out");
                  friend.trust = clamp(friend.trust + 12);
                  note(
                    s,
                    `${friend.name} got a boiler and a weekend away, and told everybody. Eleven people rang. You said no to all of them.`,
                    4,
                  );
                },
              },
              more: {
                label: "Tell them to leave it in and have cold baths",
                run: () => {
                  deed(s, "friend out");
                  friend.trust = clamp(friend.trust - 4);
                  note(
                    s,
                    `${friend.name} took it out anyway, and has a very nice boiler.`,
                  );
                },
              },
            }
          : {
              cover: {
                label: `Make up the difference and say nothing · ${money(lost)}`,
                run: () => {
                  deed(s, "friend out");
                  s.cash -= lost;
                  friend.trust = clamp(friend.trust + 5);
                  note(
                    s,
                    `You gave ${friend.name} the full ${money(friendly)}. “I knew you’d be good at this,” they said. You’ve thought about that more than you’d like.`,
                  );
                },
              },
              truth: {
                label: "Tell them what’s left",
                run: () => {
                  deed(s, "friend out");
                  friend.trust = clamp(friend.trust - 14);
                  note(
                    s,
                    `You told ${friend.name}. They nodded for a while. They wore a coat indoors until March, and never once mentioned it to you, although other people did.`,
                    -5,
                  );
                },
              },
            }) as Record<string, Answer>,
      };
    },
  },
  found: {
    promised: true,
    when: (s) =>
      s.dating &&
      down(s) >= 5000 &&
      !did(s, "found") &&
      chance(s, "found") < 0.4,
    show: (s) => {
      const { peer } = s.people;
      return {
        title: "The statements",
        text: `${peer.name} was looking for the scissors and found the drawer. You’re down ${money(down(s))}. They’ve put the statements in date order on the kitchen table. They’ve still not found the scissors.`,
        answers: {
          show: {
            label: "Show them everything, including the good years",
            run: () => {
              deed(s, "found");
              deed(s, "open");
              peer.trust = clamp(peer.trust - 4);
              note(
                s,
                `You went through all of it together. ${peer.name} asks to see it every month now, and reads the second page.`,
              );
            },
          },
          stop: {
            label: "Promise to stop",
            run: () => {
              deed(s, "found");
              deed(s, "promised");
              note(
                s,
                `You promised ${peer.name} you’d stop. You meant it for the whole evening.`,
              );
            },
          },
          lie: {
            label: "Say they’re from work",
            run: () => {
              deed(s, "found");
              deed(s, "lied");
              peer.trust = clamp(peer.trust - 8);
              note(
                s,
                `You said they were from work. ${peer.name} looked at your name at the top of each one, and said all right.`,
                -3,
              );
            },
          },
        },
      };
    },
  },
  again: {
    promised: true,
    when: (s) => {
      if (!s.dating || did(s, "again")) return false;
      const vow = did(s, "promised");
      if (vow) return s.market!.calls.some((c) => c.age > vow.age);
      return since(s, "lied") >= 3 && down(s) >= 5000;
    },
    show: (s) => {
      const { peer } = s.people;
      return {
        title: "The same drawer",
        text: did(s, "promised")
          ? `You promised ${peer.name} you’d stopped. The new statement came on a Saturday, and they opened it by mistake, slowly. “I’m not cross about the money,” they say. “I’d like to be. It’d be simpler.”`
          : `${peer.name} rang your work about the statements from work. Your work was very interested.`,
        answers: {
          stop: {
            label: "Close the account in front of them",
            run: () => {
              deed(s, "again");
              peer.trust = clamp(peer.trust - 6);
              finish(
                s,
                "quit",
                `You rang and closed it, on speaker, with ${peer.name} sitting there. They were on hold with you for forty minutes, which helped.`,
              );
            },
          },
          go: {
            label: "Say you can’t",
            run: () => {
              deed(s, "again");
              endRelationship(
                s,
                `You said you couldn’t. ${peer.name} said they knew, and that it was the first honest thing in the drawer. They left before the markets opened.`,
              );
              s.mood = clamp(s.mood - 10);
            },
          },
        },
      };
    },
  },
  funeral: {
    promised: true,
    when: (s) =>
      since(s, "clients") >= 15 &&
      !did(s, "buried") &&
      chance(s, "buried") < 0.4,
    show: (s) => {
      const { client } = cast(s);
      const warm = s.market!.trust >= 50 && !did(s, "burned");
      return {
        title: `${client}`,
        text: `${client} has died. The nephew rang. ${warm ? "You’re down as “friend” on the list, not “money”." : "He said you’d probably want to know, in the voice people use for that."} The funeral’s on Thursday, when the markets are open.`,
        answers: {
          go: {
            label: "Go",
            run: () => {
              deed(s, "buried");
              if (warm) {
                note(
                  s,
                  `You went. The nephew handed you an envelope. It was the photograph of the shop, and on the back it said, “I slept very well, thank you.”`,
                  4,
                );
              } else
                note(
                  s,
                  "You went, and stood at the back. The nephew nodded at you. It was more than you’d expected, and you’d have liked less.",
                  -3,
                );
            },
          },
          flowers: {
            label: "Send flowers",
            run: () => {
              deed(s, "buried");
              note(
                s,
                "You sent flowers. Something you owned went up four per cent while they were singing, and you’ve never told anybody that.",
                -2,
              );
            },
          },
        },
      };
    },
  },
  // The rest turn up in their own time, in some lives.
  lunch: {
    odds: 0.8,
    when: (s) => s.age - s.market!.from >= 4 && mentorHere(s),
    show: (s) => {
      const { mentor } = cast(s);
      const say = (key: string, line: string) => () => {
        deed(s, "why:" + key);
        note(s, line);
      };
      return {
        title: `Lunch with ${mentor}`,
        text: `Soup, and a view of the car park. “I ask everybody this once,” says ${first(mentor)}. “What are you doing it for?”`,
        answers: {
          money: {
            label: "The money",
            run: say(
              "money",
              `You said the money. ${mentor} said that was the safest answer, because you can have enough money. “Write down the number. Put it somewhere you’ll find it.”`,
            ),
          },
          right: {
            label: "Being right when everybody else is wrong",
            run: say(
              "right",
              `You said being right. ${mentor} put the spoon down. “That’s the expensive one,” they said.`,
            ),
          },
          stop: {
            label: "I don’t think I can stop",
            run: () => {
              const h = habit(s, "gambling");
              h.urge = clamp(h.urge - 15);
              say(
                "stop",
                `You said you didn’t think you could stop. ${mentor} wrote down the address of a church hall and said Thursdays, and that the biscuits were good. They seemed to know the biscuits well.`,
              )();
            },
          },
        },
      };
    },
  },
  whisper: {
    odds: 0.75,
    when: (s) =>
      s.age - s.market!.from >= 3 &&
      s.market!.pot >= 2000 &&
      (s.market!.rank > 0 || s.market!.name >= 15),
    show: (s) => {
      const { mate, mentor } = cast(s);
      const gain = Math.min(50000, Math.round(s.market!.pot * 0.4));
      const office = inOffice(s) || seated(s);
      return {
        title: "Something for Thursday",
        text: office
          ? `There’s a paper in your committee folder about a company nobody knows is in trouble. It’ll be announced on Thursday. ${mate}, who’s never been to your office before, asks if you’ve read your folder.`
          : `${mate} works two floors up and has never bought you a drink before. “There’s an announcement on Thursday. I’m not telling you anything. I’m telling you it’s on Thursday.” There’s a name on the beer mat.`,
        answers: {
          use: {
            label: `Bet on it · about ${money(gain)}, and it’s a crime`,
            run: () => {
              const m = s.market!;
              m.pot += gain;
              deed(s, "whisper");
              deed(s, "inside");
              recall(begin(s), "insider", s.age);
              note(
                s,
                `You bought on the Tuesday. It was announced on the Thursday. You made ${money(gain)}, and it was the only bet of your life with no worry in it, until the Friday.`,
              );
            },
          },
          no: {
            label: "Leave the beer mat where it is",
            run: () => {
              deed(s, "whisper");
              note(
                s,
                `You left the beer mat on the table. It was announced on the Thursday, exactly as described. ${mate} has a new car, and parks it round the corner.`,
              );
            },
          },
          report: {
            label: "Report it",
            run: () => {
              deed(s, "whisper");
              deed(s, "reported");
              rate(s.market!, 4);
              note(
                s,
                `You reported it. ${mate} was gone by the end of the month. Nobody thanked you, and people started going quiet when you came into the kitchen.${mentorHere(s) ? ` ${mentor} moved a chair up next to yours.` : ""}`,
              );
            },
          },
        },
      };
    },
  },
  breakfast: {
    odds: 0.8,
    when: (s) => s.market!.name >= 50,
    show: (s) => {
      const m = s.market!;
      const gain = Math.min(40000, Math.round(m.pot * 0.3));
      return {
        title: "The breakfast show",
        text: "They want you on the sofa between a chef and a dog that can count. “Just tell people what to buy,” says the producer. “In one sentence. Smiling.”",
        answers: {
          dull: {
            label: "Tell them to buy a bit of everything and go outside",
            run: () => {
              deed(s, "breakfast");
              rate(m, 3);
              believe(m, 5);
              note(
                s,
                "You told four million people to buy a bit of everything and go outside. They cut to the dog early. You still get letters, and they’re all lovely.",
                3,
              );
            },
          },
          talk: {
            label: `Talk up what you own and sell it by lunch · about ${money(gain)}`,
            run: () => {
              m.pot += gain;
              deed(s, "breakfast");
              deed(s, "talked");
              deed(s, "ruined");
              rate(m, 8);
              note(
                s,
                `You said the name of something you owned, smiling. It doubled by eleven, and you’d sold it by twelve. You made ${money(gain)}. By Monday it was worth nothing, and somebody called ${cast(s).ruined} had bought it with a redundancy cheque.`,
              );
            },
          },
          no: {
            label: "Stay in bed",
            run: () => {
              deed(s, "breakfast");
              note(
                s,
                `They got ${cast(s).rival} instead. The dog got more of the questions right.`,
              );
            },
          },
        },
      };
    },
  },
  rival: {
    odds: 0.7,
    when: (s) =>
      s.market!.rank > 0 && s.age - s.market!.from >= 12 && !s.market!.hole,
    show: (s) => {
      const { rival } = cast(s);
      return {
        title: "The other side",
        text: `${rival} is in your waiting room, in a good suit that’s been let out and taken in. They’ve lost everything, on a bet you told them not to make. “I’ve taken the other side of you for years,” they say. “I know how you think. I’d be cheap.”`,
        answers: {
          hire: {
            label: "Give them a desk, and tell them to argue",
            run: () => {
              deed(s, "rival");
              deed(s, "hired");
              believe(s.market!, 6);
              rate(s.market!, 3);
              note(
                s,
                `You hired ${rival} to disagree with you. They’ve been magnificent at it. You’ve never been so annoyed, or so careful.`,
                3,
              );
            },
          },
          no: {
            label: "Buy them lunch and wish them luck",
            run: () => {
              deed(s, "rival");
              note(
                s,
                `You bought ${rival} lunch. They had the soup, and told you your biggest mistake, for nothing. It took you a year to see they were right.`,
              );
            },
          },
        },
      };
    },
  },
  boiler: {
    odds: 0.6,
    when: (s) =>
      s.age - s.market!.from >= 2 &&
      s.people.friend.trust >= 50 &&
      !overseas(s),
    show: (s) => {
      const { friend } = s.people;
      return {
        title: `${friend.name}’s savings`,
        text: `${friend.name} has ${money(friendly)} in a building society, earning about a sandwich a year. “You’re good at this. Just put it wherever yours goes.”`,
        answers: {
          yes: {
            label: "Take it",
            run: () => {
              deed(s, "boiler");
              deed(s, "friend in");
              note(
                s,
                `You took ${friend.name}’s ${money(friendly)}. They didn’t ask for a receipt. You wrote one anyway, and they used it as a bookmark.`,
              );
            },
          },
          no: {
            label: "Send them to the Harbour Fund",
            run: () => {
              deed(s, "boiler");
              friend.trust = clamp(friend.trust + 3);
              note(
                s,
                `You filled in the Harbour Fund form for ${friend.name} and bought them the sandwich.`,
              );
            },
          },
        },
      };
    },
  },
  stickers: {
    odds: 0.8,
    when: (s) => !!kid(s) && !overseas(s),
    show: (s) => {
      const c = kid(s)!;
      return {
        title: "A call from the school",
        text: `${c.name} has bought every shiny sticker in the year and is letting people have them back at four times the price. There’s a waiting list. The teacher uses the word “cornered”.`,
        answers: {
          stop: {
            label: "Make them give everybody’s money back",
            run: () => {
              deed(s, "stickers");
              note(
                s,
                `${c.name} paid everybody back, out of a tin, with a list. Two children asked if they could stay in.`,
              );
            },
          },
          proud: {
            label: "Ask what they paid",
            run: () => {
              deed(s, "stickers");
              deed(s, "proud");
              note(
                s,
                `You asked ${c.name} what they’d paid. It was very good. You said the right thing in front of the teacher and shook hands in the car.`,
                4,
              );
            },
          },
        },
      };
    },
  },
  student: {
    odds: 0.8,
    when: (s) =>
      s.age - s.market!.from >= 14 && s.market!.name >= 30 && !s.market!.hole,
    show: () => ({ title: "", text: "", answers: {} }),
  },
  faced: {
    promised: true,
    when: (s) => since(s, "ruined") >= 20 && !did(s, "faced"),
    show: () => ({ title: "", text: "", answers: {} }),
  },
  echo: {
    promised: true,
    when: (s) =>
      !!s.market!.end && s.age >= s.market!.to + 21 && !did(s, "echo"),
    show: () => ({ title: "", text: "", answers: {} }),
  },
};
scenes.student.show = (s) => {
  const m = s.market!;
  return {
    title: "Somebody in the good chair",
    text: "She’s nineteen, she’s from the college across the road and she’s been let in by mistake. She’s reading the second page. Nobody told her to. “This bit doesn’t add up,” she says, and it doesn’t.",
    answers: {
      teach: {
        label: "Pull up a chair",
        run: () => {
          deed(s, "student");
          believe(m, 3);
          note(
            s,
            "You taught her on Tuesdays. In the second month she stopped you making a mistake, and apologised for it. You told her never to do that. Apologise, you meant.",
            5,
          );
        },
      },
      out: {
        label: "Show her where the door is",
        run: () => {
          deed(s, "turned away");
          deed(s, "student no");
          note(
            s,
            `You showed her the door. She works for ${cast(s).rival} now. She’s very good.`,
          );
        },
      },
    },
  };
};
scenes.faced.show = (s) => {
  const { ruined, client } = cast(s);
  const was = did(s, "ruined")!.age;
  // The one you never met, or the family of the one you did.
  const stranger = did(s, "talked") || did(s, "knew") || did(s, "asked:inside");
  const who = stranger ? ruined : `${client}’s nephew`;
  const what = did(s, "knew")
    ? "It was one of the flats. You remember the suitcase."
    : did(s, "talked")
      ? "It was a redundancy cheque, and you were on the breakfast show, smiling."
      : stranger
        ? "They’d sold you their shares, on a Tuesday, and heard the news on the Thursday."
        : "It was everything the family had. You remember the marmalade.";
  return {
    title: "Somebody you ought to know",
    text: `It takes you a minute. You were ${was}. ${who} has sat down at your table in the café with a tray. “You won’t remember me,” they say, and then they tell you, and you do. ${what} They’re not angry. They wanted to see if you’d got old too.`,
    answers: {
      sorry: {
        label: "Say you’re sorry, and don’t explain",
        run: () => {
          deed(s, "faced");
          deed(s, "sorry");
          note(
            s,
            `You said you were sorry, and didn’t explain. ${who} ate their whole lunch. “It took me nine years,” they said. “I’m a florist now. I’d never have been a florist.” You paid for both. They let you.`,
            4,
          );
        },
      },
      explain: {
        label: "Say that everybody knew the risks",
        run: () => {
          deed(s, "faced");
          note(
            s,
            `You said everybody knew the risks. ${who} nodded, and moved the tray to another table, and ate facing you.`,
            -6,
          );
        },
      },
    },
  };
};
const echoes: Record<End, [title: string, text: string]> = {
  quit: [
    "An old password",
    "The bank has found an account in your name with four dollars in it. They’d like to know if you want to do anything with it.",
  ],
  legend: [
    "The film",
    "They’re making a film about the year the home loans went. You’re in it for eleven minutes. The actor is taller, and shouts.",
  ],
  loved: [
    "The dull fund",
    "It’s still going. They’ve asked you to speak at the annual meeting. You’ve got nine minutes, and there’ll be scones.",
  ],
  taught: [
    "A second page",
    "One of your old students runs the Market Office now. She’s put one sentence on the wall in the entrance, and it’s yours, and they’d like you to come and see it.",
  ],
  sold: [
    "Your name on the door",
    "The fund still has your name on it. It’s done something awful with some pensions. A reporter wants to know how you feel about your name.",
  ],
  blown: [
    "A young man with a system",
    "Your neighbour’s boy has a system. He’s nineteen, he’s borrowed the money and he’d like to show you the chart.",
  ],
  banned: [
    "The ban",
    "A letter says the ban can be reviewed after twenty years. There’s a form. Question four is “What did you learn?”, with a space for two lines.",
  ],
  prison: [
    "Visiting day",
    "A woman running a class in your old prison wants somebody to talk to the ones who are in for numbers. She says they won’t listen to anybody who hasn’t been.",
  ],
};
scenes.echo.show = (s) => {
  const end = s.market!.end!;
  const [title, text] = echoes[end];
  const lines: Record<
    End,
    [yes: string, did: string, no: string, didnt: string]
  > = {
    quit: [
      "Bet the four dollars, for old times’ sake",
      "You bet four dollars on winter wheat. You checked it eleven times in a week. Then you closed the account again, quickly.",
      "Give it to the bank",
      "You let the bank keep the four dollars, and slept beautifully.",
    ],
    legend: [
      "Go to the opening night",
      "You went to the opening. They’d left out the people with suitcases. You mentioned it to the director, and he said it tested badly.",
      "Watch it at home, with the sound off",
      "You watched it with the sound off. It’s quite good like that. You look worried, and you were.",
    ],
    loved: [
      "Do the nine minutes",
      "You said that nothing had happened, and that it had gone on not happening for years, thanks to everybody in the room. They stood up. You had two scones.",
      "Send a note",
      "You sent a note saying “Same as last year.” They’ve framed it.",
    ],
    taught: [
      "Go and see it",
      "It says “Read the second page.” Underneath, in smaller letters, it says who said it. You told her it wasn’t yours, it was somebody’s in a cardigan, and she’s having it changed.",
      "Ask her to take it down",
      "You asked her to take it down. She wrote back that she’d read your letter, both pages, and no.",
    ],
    sold: [
      "Say how you feel",
      "You said you were ashamed of it. It ran under a photograph of the door. Somebody unscrewed the letters that night, and posted them to you.",
      "Say it isn’t your name any more",
      "You said it was only a name. They printed that too, on its own, in large type.",
    ],
    blown: [
      "Show him your old statements",
      "You got the box down and let him read them. It took all afternoon. He asked if you’d thought about using his system. He rang in the autumn, and you went round.",
      "Admire the chart",
      "You said it was a very nice chart. It was. They always are.",
    ],
    banned: [
      "Fill in the form",
      "You used both lines and then the margin. They lifted it. You’ve never used it. You wanted to be allowed to not.",
      "Put it in the drawer",
      "You put the form in the drawer. You did fill in question four, though, just for yourself.",
    ],
    prison: [
      "Go back in and talk to them",
      "You went back through the same door, with a visitor’s badge. You told them the numbers were people. One of them wrote it down. It’s one more than listened when it was you.",
      "Write them a letter",
      "You wrote them a letter. It’s pinned up in the classroom, next to the times table.",
    ],
  };
  const [yes, went, no, stayed] = lines[end];
  const answer = (label: string, line: string, mood: number): Answer => ({
    label,
    run: () => {
      deed(s, "echo");
      note(s, line, mood);
    },
  });
  return {
    title,
    text: `You were ${s.market!.to} when you ${ends[end]}. ${text}`,
    answers: { yes: answer(yes, went, 3), no: answer(no, stayed, 1) },
  };
};

function build(s: Life, key: string): Choice {
  const { title, text, answers } = scenes[key].show(s);
  return {
    title,
    text,
    options: Object.fromEntries(
      Object.entries(answers).map(([a, x]) => [
        `market:ev:${key}:${a}`,
        x.label,
      ]),
    ),
  };
}
// The one thing the menu won’t let you walk past.
export const owing = (s: Life) => (s.market!.short ? build(s, "call") : null);

// Scenes that can still find you once you’ve stopped.
const afterwards = ["faced", "echo"];
export function marketBirthday(s: Life): Choice | null {
  const m = s.market;
  if (!m || cutOff(s) || s.age >= s.end || s.late?.due.length || s.crime?.case)
    return null;
  // What you owe is yours in any life. Nothing else calls round uninvited in an older save.
  if (!m.end && m.short) return build(s, "call");
  if (!m.end && caught(s)) {
    const { client } = cast(s);
    const hole = m.hole;
    deed(s, "exposed");
    deed(s, "ruined");
    finish(
      s,
      "banned",
      `Too many clients asked for their money in the same week. ${money(hole)} of it had never existed. ${client} was at the front of the queue with a folding chair.`,
    );
    charge(s, 85);
    return s.choice;
  }
  if (!mixed(s)) return null;
  const open = (key: string) =>
    (!m.end || afterwards.includes(key)) && scenes[key].when(s);
  const due = Object.keys(scenes).find(
    (key) => scenes[key].promised && key !== "caught" && open(key),
  );
  if (due) return build(s, due);
  if (m.end || quietYear(s, true) || chance(s, "pace") >= 0.35) return null;
  const pool = Object.keys(scenes).filter(
    (key) =>
      !scenes[key].promised &&
      !met(s, key) &&
      roll(s.seed, "market:scene:" + key) < scenes[key].odds! &&
      open(key),
  );
  return pool.length
    ? build(s, pool[Math.floor(chance(s, "scene") * pool.length)])
    : null;
}
const met = (s: Life, key: string) =>
  key === "lunch"
    ? ["money", "right", "stop"].some((why) => did(s, "why:" + why))
    : !!did(s, key) || !!did(s, key + " no");
export function reply(s: Life, id: string) {
  const [, , key, answer] = id.split(":");
  const m = s.market;
  if (!m || !Object.hasOwn(scenes, key)) return false;
  // `life.ts` has already checked the answer was on the screen. This checks it still makes sense.
  if (!answers(s, key, answer)) return false;
  scenes[key].show(s).answers[answer].run();
  return true;
}
const answers = (s: Life, key: string, answer: string) =>
  (key === "call" ? s.market!.short > 0 : true) &&
  Object.hasOwn(scenes[key].show(s).answers, answer);
