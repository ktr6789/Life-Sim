import {
  begin,
  cast as streetCast,
  remember,
  shift as street,
} from "../crime/state";
import type { Life } from "../life";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { retirementAge } from "../retirementWork";
import { roll } from "../storyMix";
import { by, type Story } from "./events";
import { feedable } from "./habit";
import { sitTest, testOdds } from "./join";
import {
  branches,
  type Branch,
  carry,
  cast,
  chance,
  cheer,
  deed,
  did,
  fall,
  first,
  hurt,
  leave,
  medal,
  note,
  pensionFor,
  pensionYears,
  shift,
  since,
  takeRank,
} from "./state";
import { calls, injure } from "./duty";

const lucky = (s: Life, tag: string, percent: number) =>
  chance(s, tag) * 100 < percent;
// Money nobody can explain goes where the crime system keeps it.
function pocket(s: Life, amount: number, heat: number) {
  const c = begin(s);
  c.stash += amount;
  c.earned += amount;
  street(c, { heat });
  remember(c, "fraud", s.age);
}
export function sack(s: Life, text: string) {
  leave(s, "dismissed");
  cheer(s, -20);
  note(s, text);
}
const buddyBent = (s: Life) =>
  s.service!.buddy === "with" && roll(s.seed, "svc:bent") < 0.5;
const bentName = (s: Life) => did(s, "bribe")?.name ?? cast(s).crook;
// Whoever offered the money can’t come back if they’ve died or gone.
const stillAround = (s: Life) =>
  bentName(s) !== cast(s).buddy || s.service!.buddy === "with";
const versionRisk = { truth: 20, story: 40, blame: 15 };
const mission = (s: Life) => (s.fitness >= 70 ? 75 : s.fitness >= 50 ? 65 : 50);
const signal = (s: Life) =>
  Math.min(85, 30 + 20 * (s.age - (s.service!.under ?? s.age)));

// Three decisions for each service, in the order a career meets them.
const commands: Record<Branch, string[]> = {
  police: [
    "A man has barricaded himself in a house with his two children. The negotiator thinks he’ll come out by morning. The officer at the back door thinks there isn’t a morning.",
    "A crowd of four hundred is outside a courthouse and somebody has parked a van across the only way out. A line of your people is between them. You can push through now or wait for them to get cold.",
    "A ferry has stopped answering its radio with a man on board who’s made threats before. Your boat crew is ready. The weather is not.",
  ],
  army: [
    "A patrol is cut off on the far side of a river, low on everything. You can send people across in the dark. You can wait for daylight and hope it’s quiet.",
    "A village has asked for help before the bridge goes. The bridge might go with your trucks on it. The engineers have shrugged, politely.",
    "A radio operator thinks they heard a call for help from an outpost everyone says is empty. It was four seconds long. Going to look means going at night.",
  ],
  fire: [
    "The chemical store is alight, and two workers aren’t on the list of people who got out. The roof has maybe ten minutes. Your crew is looking at you and already wearing masks.",
    "The wind has turned on a bushfire, and eleven people are sheltering in a pub at the end of one road. A crew says it can get there. It hasn’t said it can get back.",
    "A tunnel is full of smoke, and a driver is still on the phone from inside it. The fans will clear it in forty minutes. The driver has stopped making jokes.",
  ],
  ambulance: [
    "A flooded road, a full nursing home on the other side and one crew that says it can make it. The river people say it’ll rise another metre.",
    "A gas leak has emptied a street, except for a flat where someone is having a baby. Your crew has its boots on. The gas people want another hour.",
    "The helicopter can reach a climber if it leaves now. The pilot thinks so, anyway. The pilot said it very fast.",
  ],
};
export const workStories: Record<string, Story> = {
  exam: {
    forced: true,
    phase: "any",
    when: (s) => s.rank === 0 && s.service!.left === undefined,
    scene: (s) => ({
      title: "The final test",
      text: `${cast(s).teacher} has a clipboard and a new pen. A year comes down to one morning. ${
        s.service!.seen.includes("failed:" + s.service!.since)
          ? "You’ve failed once. There isn’t a third go."
          : "If you fail, you get one more try next year."
      }`,
      answers: {
        sit: [`Take the test · ${testOdds(s)}% chance`, () => sitTest(s)],
        quit: [
          "Walk out of the gate",
          () => {
            leave(s, "failed");
            note(
              s,
              `You walked out of the gate in your own clothes. ${first(cast(s).buddy)} waved from a window. You’re out of work.`,
            );
          },
        ],
      },
    }),
  },
  bribe: {
    phase: "duty",
    odds: 0.7,
    yearly: 0.16,
    when: (s) => s.rank < 4 && s.service!.years >= 1,
    scene: (s) => {
      const { buddy, crook } = cast(s);
      const who = buddyBent(s) ? buddy : crook;
      const name = first(who);
      return {
        title: by(s, {
          police: "An envelope in the glovebox",
          army: "The fuel that evaporated",
          fire: "A signature",
          ambulance: "The cupboard count",
        }),
        text: by(s, {
          police: `${who} puts an envelope in your lap. It’s from a club owner who’d like you to drive past more slowly. “Everybody on this shift has a new kitchen,” ${name} says.`,
          army: `${who} has been selling army fuel to a haulage firm, and the books need a second name on them. “It evaporates,” ${name} says, and puts an envelope on your bunk.`,
          fire: `${who} inspects buildings and has passed a block of flats with no working alarms. ${name} needs a second signature. The envelope comes with it.`,
          ambulance: `The painkillers in the drug cupboard keep coming up short. ${who} asks you to sign the count anyway and slides an envelope across. ${name} doesn’t look well.`,
        }),
        answers: {
          take: [
            `Take it · ${money(8000)} in cash you’ll have to hide`,
            () => {
              deed(s, "bribe", who);
              deed(s, "took", who);
              pocket(s, 8000, 12);
              carry(s, 6);
              note(
                s,
                `You took the envelope. It was easier than you’d expected, and you thought about that more than the money. ${name} started saving you a seat.`,
              );
            },
          ],
          quiet: [
            "Give it back and say nothing",
            () => {
              deed(s, "bribe", who);
              deed(s, "quiet", who);
              carry(s, 5);
              note(
                s,
                `You gave it back. ${name} said no hard feelings. You both knew that you knew.`,
              );
            },
          ],
          report: [
            `Report ${name} · nobody here will thank you`,
            () => {
              deed(s, "bribe", who);
              deed(s, "reported", who);
              if (who === buddy) s.service!.buddy = "jailed";
              shift(s, { standing: -10 });
              carry(s, 6, 2);
              s.service!.due.push("cold");
              note(
                s,
                `You reported ${who}. Two people in suits took your statement. ${name} was walked out past the whole of ${branches[s.service!.branch].crew} and got eighteen months.`,
              );
            },
          ],
        },
      };
    },
  },
  cold: {
    forced: true,
    phase: "duty",
    when: (s) => !!did(s, "reported"),
    scene: (s) => {
      const name = first(bentName(s));
      return {
        title: "The seat next to you",
        text: `Somebody has put cheese through the slots in your locker. It’s been a year since ${name} went to prison, and people still pick up their trays when you sit down. Last week you called for help on the radio and it took a long time to come.`,
        answers: {
          stay: [
            "Sit down and eat your lunch",
            () => {
              shift(s, { standing: 4 });
              carry(s, 8);
              deed(s, "stayed");
              note(
                s,
                "You ate alone in the middle of the room every day for five months. Then somebody new sat down because nobody had told them.",
              );
            },
          ],
          move: [
            "Ask for a move",
            () => {
              delete s.service!.unit;
              shift(s, { standing: -4, scars: -5 });
              note(
                s,
                "You moved to a building across town. Your name had got there first, but it had calmed down a bit on the way.",
              );
            },
          ],
          fold: [
            `Tell the appeal you might have been wrong · ${name} walks free`,
            () => {
              deed(s, "recanted", bentName(s));
              shift(s, { standing: 10 });
              carry(s, 14);
              note(
                s,
                `You told the appeal you couldn’t be certain. ${name} came out in June. The cheese stopped. People slapped you on the back and you let them.`,
              );
            },
          ],
        },
      };
    },
  },
  more: {
    phase: "duty",
    odds: 0.9,
    yearly: 0.4,
    when: (s) => since(s, "took") >= 1 && !!s.crime && stillAround(s),
    scene: (s) => {
      const name = first(bentName(s));
      return {
        title: "A bigger envelope",
        text: `${name} is back. This time it’s ${money(25000)} and it isn’t a question. “You’re already in,” ${name} says. “This is just what it costs to keep everybody comfortable.”`,
        answers: {
          take: [
            `Take the ${money(25000)} · much more police interest`,
            () => {
              pocket(s, 25000, 25);
              carry(s, 8, 1);
              deed(s, "deep");
              note(
                s,
                "You took it. You’ve started parking so you can see who’s parked near you.",
              );
            },
          ],
          stop: [
            "Say you’re finished · 40% chance they turn on you",
            () => {
              if (lucky(s, "turn", 40)) {
                street(s.crime!, { heat: 25 });
                shift(s, { standing: -12 });
                note(
                  s,
                  `You said you were finished. A month later an anonymous letter about you reached the right desk. It had ${name}’s spelling.`,
                );
              } else {
                cheer(s, 6);
                note(
                  s,
                  `You said you were finished. ${name} looked at you for a while and then asked if you were going to eat that sandwich.`,
                );
              }
            },
          ],
          confess: [
            "Tell the investigators everything · you’ll lose the job, not your freedom",
            () => {
              const c = s.crime!;
              c.open = c.open.filter((o) => o.kind !== "fraud");
              if (c.stash)
                note(s, `They took the ${money(c.stash)} you’d hidden.`);
              c.stash = 0;
              street(c, { heat: -20 });
              deed(s, "confessed", bentName(s));
              shift(s, { scars: -10 });
              sack(
                s,
                `You told them all of it, with dates. ${name} went to prison. You were dismissed on a Tuesday and slept that night for ten hours.`,
              );
            },
          ],
        },
      };
    },
  },
  cleared: {
    phase: "any",
    odds: 0.65,
    yearly: 0.2,
    when: (s) => since(s, "reported") >= 6 && !did(s, "recanted"),
    scene: (s) => ({
      title: "A letter with a crest on it",
      text: `Another investigation has finished. Eleven more people were in on what ${bentName(s)} was doing, some of them quite senior. The letter regrets how you were treated. It comes with a cheque and an invitation to speak to new recruits about integrity.`,
      answers: {
        speak: [
          "Give the talk",
          () => {
            s.cash += 12000;
            deed(s, "cleared");
            cheer(s, 10);
            note(
              s,
              `You banked ${money(12000)} and gave the talk. Somebody asked if you’d do it again. You told them about the cheese.`,
            );
          },
        ],
        bank: [
          "Bank the cheque and bin the letter",
          () => {
            s.cash += 12000;
            deed(s, "cleared");
            cheer(s, 6);
            note(
              s,
              `You banked ${money(12000)}. You took the letter out of the bin that evening, read it again and put it back.`,
            );
          },
        ],
      },
    }),
  },
  drunk: {
    phase: "duty",
    odds: 0.5,
    yearly: 0.13,
    when: (s) => s.service!.buddy === "with" && s.rank < 3,
    scene: (s) => {
      const { buddy } = cast(s);
      const name = first(buddy);
      return {
        title: `${name} smells of mint`,
        text: `It’s ten to seven. ${buddy} smells of mint, and under the mint of something else. ${name}’s hands are shaking on the locker door. “Bad week,” ${name} says. “I’m fine to drive.”`,
        answers: {
          cover: [
            "Say nothing and take the wheel · 30% chance it ends badly",
            () => {
              if (lucky(s, "drunk", 30)) {
                s.service!.buddy = "dead";
                deed(s, "buddy:covered", buddy);
                carry(s, 28, 4);
                cheer(s, -20);
                note(
                  s,
                  `You covered for ${name} all spring. In May ${name} went into a job half a second slow and didn’t come out. You were asked if there’d been any signs. You said no.`,
                );
              } else {
                deed(s, "covered", buddy);
                note(
                  s,
                  `You covered for ${name} for two months. Then ${name} got help without being told to, and never mentioned the mint again.`,
                );
              }
            },
          ],
          home: [
            s.energy >= 20
              ? `Drive ${name} home and ring in sick for both of you · 20 energy`
              : null,
            () => {
              spendEnergy(s, 20);
              deed(s, "drove", buddy);
              shift(s, { standing: -2 });
              note(
                s,
                `You drove ${name} home and sat in the kitchen until it was light. ${name} called you a name you’d never been called. In the summer they rang from a clinic to say thank you, and then called you it again.`,
              );
            },
          ],
          report: [
            `Report ${name}`,
            () => {
              s.service!.buddy = "gone";
              deed(s, "turnedin", buddy);
              shift(s, { standing: 3 });
              carry(s, 6);
              note(
                s,
                `You reported it. ${name} was gone by lunch. Your next partner checked their own breath whenever you got in the car.`,
              );
            },
          ],
        },
      };
    },
  },
  buddydies: {
    phase: "duty",
    odds: 0.32,
    yearly: 0.08,
    when: (s) =>
      s.service!.buddy === "with" && s.service!.years >= 3 && s.rank < 3,
    scene: (s) => {
      const { buddy } = cast(s);
      const name = first(buddy);
      // The scene stays the same whichever answer comes next.
      const lose = () => {
        s.service!.buddy = "dead";
        deed(s, "buddy:died", buddy);
        carry(s, 24, 4);
        cheer(s, -20);
      };
      return {
        title: `${name} swapped shifts with you`,
        text:
          `You’d wanted the Saturday off. ${buddy} took your shift and was killed on it, ` +
          by(s, {
            police:
              "at a routine stop on a road you’ve both driven a thousand times.",
            army: "in a convoy, in the seat you usually sit in.",
            fire: "in a warehouse that should’ve been empty.",
            ambulance: "at the roadside, by a driver looking at a phone.",
          }) +
          " Six hundred people in uniform are coming on Thursday. The family has asked for you.",
        answers: {
          speak: [
            "Speak at the funeral",
            () => {
              lose();
              shift(s, { scars: -6 });
              note(
                s,
                `You told six hundred people about the time ${name} got locked in a cell, a cupboard or a toilet, depending on who was telling it. They laughed. Then the band started and nobody could look at anyone.`,
              );
            },
          ],
          carry: [
            "Carry the coffin and say nothing",
            () => {
              lose();
              note(
                s,
                `You carried ${name} on your left shoulder. They read ${name}’s number out over the radio three times and nobody answered. It’s a thing they do. Nobody warns you.`,
              );
            },
          ],
          absent: [
            "Work the shift so someone else can go",
            () => {
              lose();
              shift(s, { scars: 6 });
              note(
                s,
                `You worked Thursday. It was quiet. At eleven every car, truck and radio in the city stopped for a minute, and you were alone in a yard.`,
              );
            },
          ],
        },
      };
    },
  },
  wrong: {
    phase: "duty",
    odds: 0.75,
    yearly: 0.14,
    when: (s) => s.service!.years >= 1 && s.rank < 4,
    scene: (s) => {
      const { buddy } = cast(s);
      const paired = s.service!.buddy === "with";
      const lie = (kind: "story" | "blame") => () => {
        s.service!.inquiry = kind;
        s.service!.due.push("inquiry");
        carry(s, 12, 2);
        note(
          s,
          kind === "story"
            ? "Four statements went in. They used the same three adjectives in the same order."
            : `You wrote that it was ${first(buddy)}’s decision. It took two lines.`,
        );
      };
      return {
        title: by(s, {
          police: "The back of the van",
          army: "The car that didn’t stop",
          fire: "The wrong floor",
          ambulance: "The second dose",
        }),
        text:
          by(s, {
            police:
              "You arrested a man called Terry Voss for shouting in a supermarket. He kept saying he couldn’t breathe and people say that a lot. When you opened the van he was dead. He was fifty-one and he’d been having a heart attack.",
            army: "A car came at the checkpoint in the dark and didn’t slow down. You gave the order. Inside were a couple called Voss, driving their daughter to a doctor, with a broken headlight. The daughter lived.",
            fire: "You searched the fourth floor and called it clear. It was the third. A man called Terry Voss was found there an hour later, by the door.",
            ambulance:
              "You gave a man called Terry Voss a dose. Your notes don’t show that he’d already had one. He died before the hospital, with his wife holding the drip.",
          }) +
          " There’ll be an inquiry. They want a statement from you by six.",
        answers: {
          truth: [
            `Write down exactly what happened · ${versionRisk.truth}% chance you’re dismissed`,
            () => {
              s.service!.inquiry = "truth";
              s.service!.due.push("inquiry");
              carry(s, 10, 2);
              note(
                s,
                "You wrote it all down, including the part where you’d been tired. Your union rep read it and put their head in their hands.",
              );
            },
          ],
          story: [
            `Agree on a version with the others · ${versionRisk.story}% chance it falls apart`,
            lie("story"),
          ],
          blame: [
            paired
              ? `Say it was ${first(buddy)}’s call · ${versionRisk.blame}% chance it falls apart`
              : null,
            lie("blame"),
          ],
        },
      };
    },
  },
  inquiry: {
    forced: true,
    phase: "duty",
    when: (s) => !!s.service!.inquiry,
    scene: (s) => {
      const v = s.service!;
      const { buddy } = cast(s);
      const version = v.inquiry ?? "truth";
      const end = (kind: keyof typeof versionRisk) => {
        delete v.inquiry;
        deed(s, "inquiry:" + kind, kind === "blame" ? buddy : undefined);
        if (lucky(s, "inquiry", versionRisk[kind])) {
          if (s.rank > 2 && kind === "truth") {
            takeRank(s, s.rank - 1);
            shift(s, { standing: -20 });
            note(
              s,
              `The inquiry said you’d been honest and wrong. They moved you down to ${s.job.toLowerCase()}. Mrs Voss shook your hand, which was harder.`,
            );
          } else
            sack(
              s,
              kind === "truth"
                ? "The inquiry thanked you for your honesty and dismissed you. It took a year to reach and four minutes to read out."
                : "One of the others kept notes. The inquiry read your statement next to a photograph that didn’t agree with it, and you were dismissed that afternoon.",
            );
          return;
        }
        if (kind === "truth") {
          shift(s, { standing: 4, scars: -4 });
          note(
            s,
            "The inquiry found a tired crew, a bad system and a person who told the truth about both. You kept your job. They changed a form.",
          );
        } else {
          carry(s, 10);
          if (kind === "blame") {
            v.buddy = "gone";
            note(
              s,
              `The inquiry believed you. ${first(buddy)} was dismissed and passed you on the stairs with a box. ${first(buddy)} held the door for you.`,
            );
          } else
            note(
              s,
              "The inquiry accepted the version. Mrs Voss sat through all of it with her coat on. She looked at each of you in turn, and you were last.",
            );
        }
      };
      return {
        title: "The inquiry",
        text: `There’s a long table, a jug of water and Mrs Voss in the front row. The chair reads your statement aloud and asks if you’d like to add anything. ${
          version === "truth"
            ? "It’s all true, and it sounds worse in someone else’s voice."
            : "It’s well written. That’s what’s wrong with it."
        }`,
        answers: {
          stand: [
            `Say it’s accurate · ${versionRisk[version]}% chance you’re dismissed`,
            () => end(version),
          ],
          change: [
            version === "truth"
              ? null
              : "Tell them what really happened · 60% chance you’re dismissed",
            () => {
              delete v.inquiry;
              deed(s, "inquiry:changed");
              shift(s, { scars: -8 });
              if (lucky(s, "changed", 60))
                sack(
                  s,
                  "You asked for your statement back and started again out loud. You were dismissed for the first one. Mrs Voss caught up with you on the steps and said thank you, and you had no idea what to do with that.",
                );
              else {
                shift(s, { standing: -15 });
                note(
                  s,
                  "You asked for your statement back and started again out loud. You kept your job by one vote. Half the building stopped talking to you and the other half started.",
                );
              }
            },
          ],
        },
      };
    },
  },
  order: {
    phase: "duty",
    odds: 0.75,
    yearly: 0.13,
    when: (s) => s.service!.years >= 2 && s.rank < 5,
    scene: (s) => {
      const { boss } = cast(s);
      return {
        title: by(s, {
          police: "Before the cameras get here",
          army: "No room on the trucks",
          fire: "Pull them out",
          ambulance: "The clock and the van",
        }),
        text: by(s, {
          police: `Forty families are sleeping in a park, and an important visitor is due at nine. ${boss} wants the tents gone by seven. It’s raining. “Whatever it takes, and nobody films it,” ${boss} says.`,
          army: `You’re leaving by morning. The interpreters who worked for you are at the gate with their children, and people have been to their houses asking for them. ${boss} says the trucks are full. You can see the trucks.`,
          fire: `There’s a warehouse full of someone’s expensive stock and a block of flats next to it. ${boss} has had a phone call. You’re to put the water on the warehouse.`,
          ambulance: `Every call over eight minutes counts as a failure. ${boss} wants crews to press “arrived” when they turn into the street. Last week somebody pressed it and then got lost.`,
        }),
        answers: {
          follow: [
            "Do it",
            () => {
              deed(s, "followed");
              shift(s, { standing: 10 });
              carry(s, 14, 2);
              note(
                s,
                by(s, {
                  police:
                    "You did it. The tents were gone by ten to seven. A child asked you to be careful with a drawing, and you were careful with it, and you put it in the truck.",
                  army: "You did it. The trucks left at five with a stack of folding chairs in the last one. Nobody at the gate shouted.",
                  fire: "You did it. The stock was fine. You could hear windows going on the other side the whole time.",
                  ambulance:
                    "You did it. Your times became the best in the city. You were asked to give a talk about them.",
                }),
              );
            },
          ],
          refuse: [
            "Refuse · 30% chance they dismiss you",
            () => {
              deed(s, "refused");
              if (lucky(s, "refuse", 30)) {
                sack(
                  s,
                  `You said no in front of witnesses, which was the part ${boss} couldn’t forgive. You were dismissed for something to do with paperwork.`,
                );
                return;
              }
              shift(s, { standing: -18 });
              note(
                s,
                by(s, {
                  police:
                    "You said no. So did the officer next to you, and then four more. The visitor drove past the tents at nine and waved.",
                  army: "You said no, and unloaded the folding chairs. Nineteen people got on. You were sent home early with a letter in your file.",
                  fire: "You said no and turned the hoses round. The flats were saved. The stock wasn’t. The bill was read out to you.",
                  ambulance:
                    "You said no and kept writing down the real times. You came bottom of a chart in the corridor. Somebody drew a crown on you.",
                }),
              );
            },
          ],
          leak: [
            "Do as you’re told and ring a journalist · 25% chance they trace it",
            () => {
              deed(s, "leaked");
              carry(s, 8);
              if (lucky(s, "leak", 25)) {
                sack(
                  s,
                  "It ran on the front page. So, two weeks later, did you. They’d checked who’d used the phone in the stairwell.",
                );
                return;
              }
              shift(s, { standing: 2 });
              note(
                s,
                `It ran on the front page. ${boss} called everyone in and promised to find out who. You nodded along with the others.`,
              );
            },
          ],
        },
      };
    },
  },
  rescue: {
    phase: "duty",
    odds: 0.85,
    yearly: 0.13,
    when: (s) => s.rank < 4,
    scene: (s) => {
      const { saved } = cast(s);
      const name = first(saved);
      const win = mission(s);
      return {
        title: by(s, {
          police: "Off the end of the pier",
          army: "The other side of the wall",
          fire: "Third floor, back bedroom",
          ambulance: "Under the bridge",
        }),
        text:
          by(s, {
            police: `A car has gone off the pier with someone in it. The divers are twelve minutes away. You can still see the roof light.`,
            army: `A building has come down in the night with someone calling from inside. The engineers are twenty minutes away and the wall is moving.`,
            fire: `Somebody is still inside, and your officer has just ordered everyone out. The ladder is twelve minutes away. You can hear a voice.`,
            ambulance: `Someone is trapped in a car under a railway bridge with the river coming up. The rescue crew is twelve minutes away. The water isn’t.`,
          }) + ` Later you’ll learn that they’re called ${saved}.`,
        answers: {
          go: [
            `Go in now · ${win}% chance you both come out · 1 in 60 that you die`,
            () => {
              if (chance(s, "rescue:death") < 1 / 60) {
                fall(
                  s,
                  `You went in after ${saved} and neither of you came out. They named a training room after you. Every new intake asks who you were, and somebody always knows.`,
                );
                return;
              }
              if (lucky(s, "rescue", win)) {
                deed(s, "saved", saved);
                medal(s);
                cheer(s, 15);
                carry(s, 4);
                note(
                  s,
                  `You went in and came out with ${saved}. A stranger’s phone caught the last ten seconds. You got a medal, and a bill for the radio you’d lost.`,
                );
                return;
              }
              deed(s, "lost", saved);
              carry(s, 22, 3);
              injure(s, false);
              note(
                s,
                `You got a hand to ${name} and couldn’t hold on. Everyone told you that you’d done everything. You’ve made a list of the things you didn’t do.`,
              );
            },
          ],
          wait: [
            "Wait for the crew with the right equipment · 45% chance they’re in time",
            () => {
              if (lucky(s, "rescue:wait", 45)) {
                deed(s, "waited", saved);
                shift(s, { standing: 4 });
                note(
                  s,
                  `You waited and talked to ${name} the whole time. The crew got there in nine minutes. It was the correct decision, and nobody makes a film about those.`,
                );
              } else {
                deed(s, "lost", saved);
                carry(s, 20, 3);
                note(
                  s,
                  `You waited, as you’d been trained to. ${name} stopped answering after seven minutes. The report says you acted properly. You know the page number.`,
                );
              }
            },
          ],
        },
      };
    },
  },
  lost: {
    phase: "duty",
    odds: 0.7,
    yearly: 0.12,
    when: (s) => s.service!.years >= 1 && !did(s, "lost") && s.rank < 4,
    scene: (s) => {
      const { lost } = cast(s);
      const lose = (scars: number) => {
        deed(s, "lost", lost);
        carry(s, scars, 3);
        cheer(s, -10);
      };
      return {
        title: `A boy called ${lost}`,
        text:
          by(s, {
            police: `${lost} was nine and went missing on the way home from swimming. You found him on the fourth day. You’d walked past the place on the first.`,
            army: `${lost} was nine and used to follow the patrol and correct your pronunciation. There was a night of shelling. In the morning you helped carry what was left of the roof.`,
            fire: `${lost} was nine and had hidden in a wardrobe, which is what children do. You’d looked in the bedroom. You hadn’t opened the wardrobe.`,
            ambulance: `${lost} was nine and had come off a bike. You worked on him for fifty minutes in the road. His mother held your sleeve the whole time and nobody asked her to let go.`,
          }) + ` The shift ends in an hour.`,
        answers: {
          funeral: [
            "Go to the funeral in your own clothes",
            () => {
              lose(16);
              note(
                s,
                `You sat at the back. ${lost}’s mother found you afterwards and gave you a cake to take home, because someone had to eat it all.`,
              );
            },
          ],
          shift: [
            "Finish the shift and take the next one",
            () => {
              lose(24);
              shift(s, { standing: 4 });
              note(
                s,
                "You finished the shift and signed up for the next. Everyone said how well you were doing.",
              );
            },
          ],
          talk: [
            "Tell someone you’re not all right",
            () => {
              lose(10);
              shift(s, { standing: -2 });
              note(
                s,
                `You told a colleague in the car park that you weren’t all right. They said, “No. Me neither,” and you both sat on the bonnet until it got dark.`,
              );
            },
          ],
        },
      };
    },
  },
  regular: {
    phase: "duty",
    odds: 0.6,
    yearly: 0.16,
    when: (s) => s.rank < 3,
    scene: (s) => {
      const { caller } = cast(s);
      return {
        title: `${caller} has rung again`,
        text: by(s, {
          police: `${caller} rings every Sunday night to report a prowler. The prowler is a bush. You’ve checked it eleven times. There are always two cups out.`,
          army: `${caller} lives next to the training area and rings every week to complain about the noise, including the weeks you’re not there. There’s always cake.`,
          fire: `${caller} rings every Sunday night about a smell of burning. It’s toast. It’s always toast. There are always two plates.`,
          ambulance: `${caller} rings every Sunday night with chest pains that stop when you get there. The kettle has always just boiled.`,
        }),
        answers: {
          tea: [
            "Sit down and have the tea",
            () => {
              deed(s, "tea", caller);
              cheer(s, 8);
              shift(s, { scars: -4 });
              note(
                s,
                `You had the tea. ${caller} told you about a spouse, a dog and a dance hall that burned down in 1961. You logged it as “area searched”.`,
              );
            },
          ],
          warn: [
            "Give a formal warning about wasting time",
            () => {
              deed(s, "warned", caller);
              shift(s, { standing: 2 });
              note(
                s,
                `You read ${caller} the warning from a card. They said they understood, dear. The phone didn’t ring on Sunday, or the one after.`,
              );
            },
          ],
          club: [
            s.energy >= 20
              ? "Find a lunch club and drive them there · 20 energy"
              : null,
            () => {
              spendEnergy(s, 20);
              deed(s, "club", caller);
              cheer(s, 6);
              note(
                s,
                `You found a lunch club and drove ${caller} there. They were running it by winter. You get called about the noise.`,
              );
            },
          ],
        },
      };
    },
  },
  tin: {
    phase: "any",
    yearly: 0.25,
    when: (s) => since(s, "tea") >= 4,
    scene: (s) => {
      const name = did(s, "tea")!.name!;
      return {
        title: "A biscuit tin",
        text: `${name} died in the spring, at home, at ninety-three. A solicitor has sent you a biscuit tin. In it are ${money(1140)} in small notes, a photo of a dance hall and a card that says “For the petrol”.`,
        answers: {
          keep: [
            `Keep it · ${money(1140)}`,
            () => {
              s.cash += 1140;
              deed(s, "tin", name);
              note(
                s,
                "You kept it. You put petrol in the car with it, as instructed, and cried at pump four.",
              );
            },
          ],
          give: [
            "Give it to the lunch club and keep the tin",
            () => {
              deed(s, "tin", name);
              cheer(s, 8);
              note(
                s,
                `The lunch club bought a kettle the size of a child. The tin holds your screws. The photo is on the fridge.`,
              );
            },
          ],
        },
      };
    },
  },
  viral: {
    phase: "duty",
    odds: 0.5,
    yearly: 0.12,
    scene: (s) => ({
      title: "Eleven million views",
      text: by(s, {
        police:
          "You chased a shoplifter through a fountain and fell over. So did the shoplifter. You apologised to each other. Someone set it to music.",
        army: "On parade, in front of a visiting general, a seagull took your hat. You kept marching. The seagull came back for the other person’s.",
        fire: "You were filmed giving mouth-to-mouth to a tortoise. The tortoise was asleep. It bit you, live, on the evening news.",
        ambulance:
          "You walked into the wrong birthday party, treated a clown for shock and sang half of the song. The patient was next door. They were fine.",
      }),
      answers: {
        laugh: [
          "Sign the T-shirts",
          () => {
            deed(s, "viral");
            cheer(s, 12);
            s.cash += 900;
            shift(s, { standing: -2 });
            note(
              s,
              "You signed T-shirts for charity and kept $900 for the hat, the ointment and the dry cleaning. Children point at you. You wave.",
            );
          },
        ],
        deny: [
          "Say it was somebody who looks like you",
          () => {
            deed(s, "viral");
            note(
              s,
              "You said it was somebody else. By Friday there was a framed photo of it in the canteen with your name on a small brass plate.",
            );
          },
        ],
      },
    }),
  },
  cards: {
    phase: "duty",
    odds: 0.6,
    yearly: 0.14,
    when: (s) => s.rank < 3,
    scene: (s) => {
      const name =
        s.service!.buddy === "with" ? first(cast(s).buddy) : cast(s).crook;
      return {
        title: "Ten past four",
        text: `Nothing has happened since midnight. The vending machine is humming in B flat. ${name} has produced a pack of cards, somebody has money, and the boss’s office is unlocked.`,
        answers: {
          play: [
            s.cash >= 400 ? "Join the card game · up to $400" : null,
            () => {
              const won = lucky(s, "cards", 45);
              s.cash += won ? 700 : -400;
              deed(s, "cards");
              // The same habit the casino feeds. The next bet comes more easily.
              feedable(s)?.(22, won ? -700 : 400);
              note(
                s,
                won
                  ? "You were $700 up when the alarm went. You played every night that month, and by the end of it nobody called it a game."
                  : "You were $400 down when the alarm went, and annoyed about the alarm. You played every night that month.",
              );
            },
          ],
          prank: [
            "Turn everything in the boss’s office round to face the wall",
            () => {
              cheer(s, 12);
              deed(s, "prank");
              shift(s, { standing: -2, scars: -4 });
              note(
                s,
                `You turned the desk, the chair, the certificates and the fish to face the wall. ${cast(s).boss} worked like that for a week and never said a word. It was the most frightened you’ve ever been.`,
              );
            },
          ],
          sleep: [
            "Sleep under the table",
            () => {
              s.energy = clamp(s.energy + 10);
              note(
                s,
                "You slept under the table for two hours in full kit. It was the best sleep you’d had in a year, which you decided not to think about.",
              );
            },
          ],
        },
      };
    },
  },
  known: {
    phase: "duty",
    odds: 0.95,
    yearly: 0.35,
    // Someone from your other life recognises the face above the uniform.
    when: (s) =>
      !!s.crime &&
      s.crime.mate === "in" &&
      (s.crime.jobs >= 2 || s.crime.rank > 0),
    scene: (s) => {
      const { mate, police } = streetCast(s);
      const c = s.crime!;
      return {
        title: `${mate} likes the uniform`,
        text:
          `${mate} is leaning on your car, laughing so much they have to hold the wing mirror. You’ve done ${c.jobs} ${c.jobs === 1 ? "job" : "jobs"} that your employer doesn’t know about. “I won’t say a word,” ${mate} says. “I just need ` +
          by(s, {
            police: "one address off the computer.",
            army: "six radios to fall off a truck.",
            fire: "the alarm code for a jeweller’s you inspected.",
            ambulance: "to borrow the van and a jacket, for an hour.",
          }) +
          "”",
        answers: {
          help: [
            `Do it · ${money(12000)}, and they’ll be back`,
            () => {
              deed(s, "crooked", mate);
              pocket(s, 12000, 16);
              c.jobs++;
              street(c, { loyalty: 12, respect: 6 });
              carry(s, 8, 1);
              note(
                s,
                `You did it in nine minutes, between two other jobs. ${mate} left ${money(12000)} in a lunchbox. It had a sandwich in it as well.`,
              );
            },
          ],
          refuse: [
            "Say no · 40% chance they tell your bosses",
            () => {
              street(c, { loyalty: -20 });
              if (lucky(s, "known", 40)) {
                deed(s, "exposed", mate);
                sack(
                  s,
                  `Photographs of you with ${mate} arrived at headquarters in a birthday card. You were dismissed. ${police} has asked to keep one.`,
                );
                street(c, { heat: 20 });
              } else
                note(
                  s,
                  `You said no. ${mate} looked hurt. “You’ve changed,” they said, and meant it as the worst thing they could think of.`,
                );
            },
          ],
          own: [
            "Tell your bosses about your past yourself · 45% chance you’re out",
            () => {
              deed(s, "ownup");
              if (lucky(s, "own", 45)) {
                sack(
                  s,
                  "You told them all of it. They thanked you, and a person from human resources cried, and you were dismissed by letter.",
                );
                return;
              }
              shift(s, { standing: -8, scars: -8 });
              street(c, { loyalty: -40 });
              c.left ??= s.age;
              c.rank = 0;
              c.rackets = [];
              note(
                s,
                `You told them all of it. ${cast(s).boss} was quiet and then said, “I stole a boat once.” It’s on your file. ${mate} has nothing left to sell.`,
              );
            },
          ],
        },
      };
    },
  },
  file: {
    phase: "duty",
    odds: 0.8,
    yearly: 0.25,
    when: (s) =>
      !!s.crime &&
      (!!did(s, "hid") ||
        (s.service!.branch === "police" && s.crime.open.length > 0)),
    scene: (s) => {
      const { police } = streetCast(s);
      const c = s.crime!;
      return {
        title: "An old file",
        text: `${police} sits down opposite you in the canteen with a tray and a folder. “I like a cold case with my lunch,” ${police} says. “This one’s funny. The description could be you.” ${police} eats a chip.${did(s, "hid") ? " You ticked no to question fourteen." : " You’re wearing the same uniform."}`,
        answers: {
          laugh: [
            "Laugh and ask to see it · 35% chance the folder gets thicker",
            () => {
              if (lucky(s, "file", 35)) {
                street(c, { heat: 30 });
                shift(s, { standing: -8 });
                carry(s, 6, 1);
                note(
                  s,
                  `You laughed. ${police} didn’t. Your fingerprints had been on file since the day you joined, and somebody has now thought to compare them.`,
                );
              } else {
                street(c, { heat: -5 });
                note(
                  s,
                  `You laughed and read it upside down. ${police} finished the chips and left the folder in the recycling, on the top, where you could see it.`,
                );
              }
            },
          ],
          help: [
            `Give ${police} somebody else`,
            () => {
              const { mate } = streetCast(s);
              deed(s, "sold", mate);
              if (c.mate === "in") c.mate = "inside";
              street(c, { heat: -25, loyalty: -40 });
              shift(s, { standing: 5 });
              carry(s, 10);
              note(
                s,
                `You said you’d heard a name. ${mate} was arrested on the Friday and never found out how. ${police} buys you a tea sometimes and watches you drink it.`,
              );
            },
          ],
          resign: [
            "Resign before they finish reading",
            () => {
              const paid = pensionFor(s, "pension");
              leave(
                s,
                s.service!.years >= pensionYears ? "pension" : "resigned",
              );
              deed(s, "ran");
              note(
                s,
                `You resigned that afternoon. ${police} signed your leaving card. It said “See you around”.` +
                  (paid ? ` Your pension is ${money(paid)} a month.` : ""),
              );
            },
          ],
        },
      };
    },
  },
  rookie: {
    phase: "duty",
    odds: 0.75,
    yearly: 0.16,
    when: (s) => s.rank >= 2 && s.rank < 5,
    scene: (s) => {
      const { rookie } = cast(s);
      return {
        title: `${rookie} stood still`,
        text: `${rookie} is twenty-two and three weeks into the job. Last night, when it mattered, ${rookie} stood still with their mouth open for forty seconds. Nobody died. Everybody saw. The crew wants them gone, and you write the report.`,
        answers: {
          coach: [
            s.energy >= 20
              ? "Write “no concerns” and train them yourself · 20 energy"
              : null,
            () => {
              spendEnergy(s, 20);
              deed(s, "coached", rookie);
              shift(s, { standing: 2 });
              note(
                s,
                `You trained ${rookie} every Sunday in an empty car park, shouting things at random while they tried to eat lunch. By autumn they’d stopped flinching.`,
              );
            },
          ],
          out: [
            "Write what you saw",
            () => {
              deed(s, "washed", rookie);
              shift(s, { standing: 3 });
              carry(s, 3);
              note(
                s,
                `You wrote what you saw. ${rookie} read it, signed it and asked if they could keep the pen.`,
              );
            },
          ],
          admit: [
            "Tell the crew about the first time you froze",
            () => {
              deed(s, "coached", rookie);
              shift(s, { standing: -3, scars: -6 });
              note(
                s,
                `You told the whole crew about your own forty seconds. There was a long quiet. Then somebody said theirs had been two minutes, and it turned into the best night you’d had there.`,
              );
            },
          ],
        },
      };
    },
  },
  command: {
    forced: true,
    phase: "duty",
    when: (s) => s.rank >= 3,
    scene: (s) => {
      const { rookie, boss } = cast(s);
      // Up to three of these in a life, never the same one twice.
      const call = calls(s) % 3;
      const send = Math.min(80, 45 + Math.round(s.skill * 0.3));
      const name = did(s, "sent:lost") ? "Somebody’s child" : rookie;
      const back = (key: string) => {
        deed(s, "call");
        deed(s, key);
      };
      return {
        title: ["Your call", "The same minute again", "One more night"][call],
        text:
          by(s, commands)[call] +
          " Whatever you say in the next minute, other people will be the ones who do it.",
        answers: {
          send: [
            `Send them in · ${send}% chance everyone comes back`,
            () => {
              back("sent");
              if (lucky(s, "send", send)) {
                const awarded = !did(s, "commended");
                if (awarded) {
                  medal(s);
                  deed(s, "commended");
                } else shift(s, { standing: 6 });
                cheer(s, 10);
                note(
                  s,
                  "You sent them. It worked. Everyone came back, filthy and shouting. You signed the forms with a hand that wouldn’t stay still" +
                    (awarded ? ", and were given a medal for theirs." : "."),
                );
                return;
              }
              deed(s, "sent:lost", rookie);
              shift(s, { standing: -22 });
              carry(s, 24, 4);
              cheer(s, -20);
              note(
                s,
                `You sent them. ${name} didn’t come back. You drove to the family yourself and stood on the step, and they thought at first that you were selling something.`,
              );
              if (s.service!.standing < 30 && s.rank > 2) {
                takeRank(s, s.rank - 1);
                note(
                  s,
                  `${boss} let you choose between a lower rank and no rank. You’re ${s.job.toLowerCase()} again.`,
                );
              }
            },
          ],
          hold: [
            "Hold them back · 50% chance waiting costs lives",
            () => {
              back("held");
              if (lucky(s, "hold", 50)) {
                deed(s, "held:lost");
                shift(s, { standing: -14 });
                carry(s, 18, 3);
                note(
                  s,
                  "You held them back and it was too late by the time it was safe. Your crew all went home that night. Two of them have never forgiven you for it.",
                );
              } else {
                shift(s, { standing: 8 });
                note(
                  s,
                  "You held them back. It took nine hours and everybody walked out. The papers gave it four lines on page eleven.",
                );
              }
            },
          ],
          lead: [
            s.energy >= 20 && s.fitness >= 45
              ? "Go in front yourself · 20 energy · 1 in 50 that you die"
              : null,
            () => {
              spendEnergy(s, 20);
              back("sent");
              if (chance(s, "lead:death") < 1 / 50) {
                fall(
                  s,
                  `You went in first, which people of your rank don’t do. Everyone behind you came back. They stood in two lines all the way down the road for you, and it was a long road.`,
                );
                return;
              }
              if (lucky(s, "lead", 30)) injure(s, false);
              shift(s, { standing: -4 });
              carry(s, 6);
              deed(s, "front");
              note(
                s,
                `You went in first. ${boss} shouted at you for twenty minutes about the chain of command, with the window open so your crew could hear. They still tell that story and it gets taller.`,
              );
            },
          ],
        },
      };
    },
  },
  minister: {
    phase: "duty",
    odds: 0.85,
    yearly: 0.3,
    when: (s) => s.rank === 5,
    scene: (s) => {
      const { boss } = cast(s);
      return {
        title: "A report with your name on it",
        text: `An audit says ${by(s, {
          police:
            "that 312 complaints were lost in a cupboard before your time",
          army: "that the vehicles you’ve been sending abroad have a fault, and everyone above you knew",
          fire: "that the breathing sets the service bought don’t work below zero",
          ambulance:
            "that four hundred people waited too long and nobody told the families",
        })}. The minister’s adviser would like it to come out in August, late on a Friday, with a different title. ${boss} has already left the room.`,
        answers: {
          publish: [
            "Publish it on Monday · 40% chance it ends your career",
            () => {
              deed(s, "published");
              if (lucky(s, "publish", 40)) {
                const paid = pensionFor(s, "pension");
                leave(
                  s,
                  s.service!.years >= pensionYears ? "pension" : "resigned",
                );
                note(
                  s,
                  "You published it on Monday. By Wednesday you’d resigned to spend more time with your family, who found out from the radio." +
                    (paid ? ` Your pension is ${money(paid)} a month.` : ""),
                );
              } else {
                medal(s);
                note(
                  s,
                  "You published it on Monday and stood next to it. It was the worst month of your life. People stopped you in the street, and about half of them wanted to shake your hand.",
                );
              }
            },
          ],
          bury: [
            "August, then",
            () => {
              deed(s, "buried");
              shift(s, { standing: 10 });
              carry(s, 14);
              note(
                s,
                "It came out on a Friday in August as “Learning Points (Annex C)”. You were given a very good dinner.",
              );
            },
          ],
        },
      };
    },
  },
  board: {
    forced: true,
    phase: "duty",
    when: (s) => !!did(s, "hurt"),
    scene: (s) => {
      const paid = Math.max(pensionFor(s, "injured"), pensionFor(s, "pension"));
      const fight = Math.min(85, 35 + Math.round(s.fitness * 0.6));
      return {
        title: "The medical board",
        text: `Two doctors watch you walk to the door and back. You’ve practised it. They have your scans and you have a limp you’re hoping to pass off as style.`,
        answers: {
          pension: [
            `Take the medical pension · ${money(paid)} a month for life`,
            () => {
              leave(s, "injured");
              cheer(s, -10);
              note(
                s,
                `You were discharged on medical grounds with ${money(s.service!.pension)} a month. They let you keep the boots. One is more worn than the other now.`,
              );
            },
          ],
          desk: [
            "Ask for light duties",
            () => {
              delete s.service!.unit;
              shift(s, { standing: -8, scars: -8 });
              note(
                s,
                "They gave you a desk by a window. People came to it to complain about the job you’d have given anything to be out doing.",
              );
            },
          ],
          fight: [
            s.energy >= 40
              ? `Train to pass the test again · 40 energy · ${fight}% chance`
              : null,
            () => {
              spendEnergy(s, 40);
              if (lucky(s, "fight", fight)) {
                s.fitness = clamp(s.fitness + 12);
                shift(s, { standing: 8 });
                deed(s, "back");
                note(
                  s,
                  "You passed the test in the rain with the whole crew pretending to be there for other reasons. Then you were sick in a bin.",
                );
              } else {
                leave(s, "injured");
                note(
                  s,
                  `You got within nine seconds. The examiner asked if you wanted to go again, and you both knew. You left with ${money(s.service!.pension)} a month.`,
                );
              }
            },
          ],
        },
      };
    },
  },
  under: {
    forced: true,
    phase: "duty",
    when: (s) => s.service!.under !== undefined,
    scene: (s) => {
      const v = s.service!;
      const peer = s.people.peer;
      const years = s.age - v.under!;
      const caught = 10 + years * 6;
      const win = signal(s);
      const stay = (cash: boolean) => () => {
        if (chance(s, "under:death") < 0.02) {
          fall(
            s,
            "They found out who you were. Nobody in the room had known your real name until then. It’s on the wall at headquarters now, in the right spelling.",
          );
          return;
        }
        if (lucky(s, "under", caught)) {
          delete v.under;
          delete v.post;
          deed(s, "burned");
          hurt(s, 25);
          carry(s, 22, 4);
          note(
            s,
            "Somebody’s cousin recognised you from a school sports day. You were left in a car park with one shoe. The operation closed and nobody was charged.",
          );
          return;
        }
        if (cash) {
          deed(s, "skimmed");
          pocket(s, 30000, 10);
          carry(s, 10);
          note(
            s,
            `You stayed, and put ${money(30000)} of Marlo Finch’s money behind a loose brick. The report says the count was approximate.`,
          );
        } else {
          carry(s, 6);
          note(
            s,
            "You stayed. Marlo Finch asked you to be a godparent. You held the baby and thought about which of you was lying more.",
          );
        }
      };
      return {
        title:
          years < 2 ? "A year as someone else" : "You answer to Marlow now",
        text:
          `You drive for Marlo Finch, who runs the container yards, remembers birthdays and has had two people killed. ` +
          (s.dating
            ? `You’ve seen ${peer.name} four times this year, in a motel, with the curtains shut. `
            : "Nobody has called you by your real name since the winter. ") +
          "Your handler says they could move now, or they could have the whole family if you hold on.",
        answers: {
          signal: [
            `Give the signal · ${win}% chance it holds up in court`,
            () => {
              delete v.under;
              delete v.post;
              if (lucky(s, "signal", win)) {
                deed(s, "finch");
                medal(s);
                shift(s, { standing: 12 });
                cheer(s, 8);
                note(
                  s,
                  "Nineteen doors went in at the same minute. Finch looked for you in the crowd, worried, and then saw which side you were standing on. You think about the look.",
                );
              } else {
                deed(s, "finch:lost");
                shift(s, { standing: -5 });
                carry(s, 6);
                note(
                  s,
                  "The case fell apart over a date on a form. Finch walked out in a good coat. You moved house, changed your number and got a plaque.",
                );
              }
            },
          ],
          stay: [
            `Stay another year · ${caught}% they find out · 1 in 50 that you die`,
            stay(false),
          ],
          skim: [
            `Stay, and keep some of what you carry · ${money(30000)} · same risks`,
            stay(true),
          ],
        },
      };
    },
  },
  twenty: {
    phase: "duty",
    yearly: 1,
    when: (s) => s.service!.years >= pensionYears && s.age < retirementAge - 2,
    scene: (s) => {
      const paid = pensionFor(s, "pension");
      return {
        title: "Twenty years",
        text: `A letter says you can go. The pension is ${money(paid)} a month now and grows with every year and rank. Half your intake has already left. One of them has a boat.`,
        answers: {
          go: [
            `Go now · ${money(paid)} a month for life`,
            () => {
              const name = branches[s.service!.branch].name;
              leave(s, "pension");
              cheer(s, 8);
              note(
                s,
                `You left ${name} with a cake, a clock and ${money(s.service!.pension)} a month. You woke at five the next morning and stood in the kitchen, ready.`,
              );
            },
          ],
          stay: [
            "Stay · you can take it whenever you leave",
            () => {
              shift(s, { standing: 3 });
              note(
                s,
                "You put the letter in a drawer. There was another letter in there, about the same thing, belonging to whoever had the desk before you.",
              );
            },
          ],
        },
      };
    },
  },
};
