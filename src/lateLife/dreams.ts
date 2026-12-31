import type { Life } from "../life";
import { arrest } from "../crime/law";
import {
  begin as beginCrime,
  remember,
  shift as shiftCrime,
} from "../crime/state";
import { available, becomePartner } from "../relationships/connections";
import { exAction } from "../relationships/exes";
import { clamp, money } from "../relationships/shared";
import type { Scene, Story } from "./events";
import {
  begin,
  cast,
  chance,
  cheer,
  deed,
  did,
  due,
  free,
  grown,
  kin,
  movePlace,
  nemesis,
  note,
  percent,
  placed,
  placedName,
  shift,
  tire,
  warm,
  wins,
  type Job,
} from "./state";

export const plots = {
  turn: {
    name: "Rob the man who robbed your friend",
    text: "A man called Craig talked your friend out of $25,000 over the phone. He works from a unit behind a tyre shop, and he keeps it in cash because he doesn’t trust banks.",
    take: 25000,
    base: 44,
    kind: "theft",
  },
  fake: {
    name: "Sell a lost painting by a painter you invented",
    text: "You’ve made up a dead painter, two mistresses and a fire. All you need now is a painting and somebody rich who’d rather not look stupid.",
    take: 60000,
    base: 32,
    kind: "fraud",
  },
  vault: {
    name: "Empty the deposit boxes under the Quayside bank",
    text: "The lift engineers’ door hasn’t been locked since 1998. Nobody has ever looked twice at three pensioners with a trolley.",
    take: 180000,
    base: 16,
    kind: "burglary",
  },
} as const;
export function plotOdds(s: Life, job: Job) {
  return percent(
    plots[job.kind].base +
      job.ready * 13 +
      Math.min(16, (s.crime?.craft ?? 0) / 5) +
      (s.service ? 4 : 0) -
      (s.late?.fog ?? 0) / 4,
  );
}
export function doJob(s: Life) {
  const l = begin(s);
  const job = l.job!;
  const plot = plots[job.kind];
  const c = cast(s);
  const won = wins(s, "job", plotOdds(s, job));
  delete l.job;
  const record = beginCrime(s);
  record.jobs++;
  shiftCrime(record, { craft: 6, heat: won ? 8 : 15 });
  if (won) {
    record.stash += plot.take;
    record.earned += plot.take;
    remember(record, plot.kind, s.age);
    deed(s, "job:won", job.kind);
    cheer(s, 25);
    shift(s, { say: 6 });
    note(
      s,
      {
        turn: `Craig opened the door to ${c.hands} selling raffle tickets. By the time he’d found his glasses, ${c.driver} had the money in a tartan trolley. You gave him a raffle ticket. It was a real raffle.`,
        fake: `The buyer cried in front of it. You nearly did too. ${c.hands} had painted it on a Tuesday, between the dentist and choir.`,
        vault: `You were in there for four hours, twenty minutes of which was ${c.driver} needing the toilet. The papers said it was a highly trained gang from overseas. You had the page framed.`,
      }[job.kind] +
        ` Your share is ${money(plot.take)}, hidden with your other cash in Street life.`,
    );
    return;
  }
  cheer(s, -8);
  if (wins(s, "job:caught", 55)) {
    deed(s, "job:caught", job.kind);
    note(
      s,
      {
        turn: `Craig had a camera and a very fast nephew. ${c.driver} stalled the van twice. The officer who arrested you called you “my love” and did the handcuffs up loosely.`,
        fake: "The expert asked what the painter died of. You and your partner answered together. You gave different answers.",
        vault: `The alarm was silent, which you had taken as a good sign. You were found sitting on an upturned crate sharing a pork pie. ${c.talker} asked for it to be taken into consideration.`,
      }[job.kind],
    );
    warm(s, -8);
    arrest(s, plot.kind, 52 + Math.round(chance(s, "evidence") * 25));
    return;
  }
  deed(s, "job:lost", job.kind);
  note(
    s,
    {
      turn: "The unit was empty. Craig had moved to a bigger one. You waited three hours for him in case, and ate the sandwiches.",
      fake: "The buyer looked at it for a long time and said, “How much for the frame?” You got forty dollars.",
      vault: `The door was locked. Somebody had finally noticed. ${c.driver} had left the engine running, and you had to queue to get out of the car park.`,
    }[job.kind],
  );
}

const canLove = (s: Life) => !s.dating && available(s).length > 0;
export const dreamStories: Record<string, Story> = {
  bus: {
    idle: true,
    odds: 0.55,
    yearly: 0.2,
    when: (s) => !s.late?.place && s.age >= 64,
    scene: (s): Scene => ({
      title: "The wrong bus",
      text: `You’re on the 14 with a bag of library books when you see the coach in the next lane. It says ${cast(s).town}. The lights are red. The coach door is open. Nobody in the world is expecting you until Thursday.`,
      answers: {
        week: [
          "Get on, and be back by Thursday",
          () => {
            cheer(s, 16);
            warm(s, -4);
            shift(s, { say: -4 });
            deed(s, "bolted");
            note(
              s,
              `You got as far as ${cast(s).town}, slept in a room with a painted anchor on the wall and ate chips for breakfast. ${kin(s).name} had rung the police by Wednesday. The books were four dollars overdue.`,
            );
          },
        ],
        stay: [
          "Get on, and don’t come back · room $950/mo",
          () => {
            deed(s, "vanished");
            warm(s, -18);
            cheer(s, 20);
            shift(s, { say: 10 });
            movePlace(s, "bolt");
            note(
              s,
              `There’s a room above the bait shop in ${cast(s).town}. The landlord asked your name and you nearly gave a better one. You sent a postcard home. It said, “Not dead. Don’t.”`,
            );
          },
        ],
        books: [
          "Stay on the 14",
          () => {
            cheer(s, -3);
            note(
              s,
              "The lights changed. You took the books back. One of them was about Patagonia and you’d already read it.",
            );
          },
        ],
      },
    }),
  },
  dance: {
    idle: true,
    odds: 0.7,
    yearly: 0.22,
    when: canLove,
    scene: (s) => {
      const p = available(s)[0];
      return {
        title: "The last tango in the bowls club",
        text: `Thursday is dancing for the over-sixties. ${p.name} has a new hip, a silk scarf and no interest in going home. “I’ll be honest with you,” ${p.name} says, somewhere in the second verse. “I haven’t got time to play it cool.”`,
        answers: {
          yes: [
            "Say you haven’t either",
            () => {
              becomePartner(s, p.id, p.name, 62);
              cheer(s, 20);
              deed(s, "late love", p.name);
              due(s, "talk");
              note(
                s,
                `You and ${p.name} are going out, at ${s.age}. You lay awake after the first kiss like an idiot, then remembered you’re allowed to ring people at midnight. ${p.name} was awake too.`,
              );
            },
          ],
          friends: [
            "Offer to dance every Thursday, and only that",
            () => {
              cheer(s, 8);
              deed(s, "danced", p.name);
              note(
                s,
                `You danced with ${p.name} every Thursday for years and never once said what it was. Everyone else at the club had opinions.`,
              );
            },
          ],
          no: [
            "Say your knee hurts",
            () => {
              cheer(s, -5);
              note(
                s,
                `You said it was your knee. ${p.name} danced with a retired dentist. Your knee was fine. You walked home on it.`,
              );
            },
          ],
        },
      };
    },
  },
  talk: {
    forced: true,
    when: (s) => s.dating && grown(s).length > 0,
    scene: (s) => {
      const p = s.people.peer.name;
      const k = kin(s);
      return {
        title: "Somebody has to say it",
        text: `${k.name} waits until ${p} has gone to find the car. “We’re happy for you. We are. It’s just, how long have you known ${p}? And has ${p} asked about the money?”`,
        answers: {
          sign: [
            `Have ${p} sign away any claim`,
            () => {
              const peer = s.people.peer;
              peer.trust = clamp(peer.trust - 15);
              warm(s, 8);
              note(
                s,
                `${p} read the agreement twice and signed it with the pen from the lawyer’s desk. ${p} kept the pen. “I should get something.”`,
              );
            },
          ],
          marry: [
            `Tell ${k.name} you’re thinking of getting married`,
            () => {
              if (
                !s.memories.includes("vows:engaged") &&
                !s.memories.some((m) => m.startsWith("vows:"))
              )
                s.memories.push("vows:engaged");
              s.people.peer.trust = clamp(s.people.peer.trust + 12);
              warm(s, -12);
              shift(s, { say: 4 });
              deed(s, "engaged", p);
              note(
                s,
                `${k.name} went the colour of the tablecloth. ${p} came back in and asked what was so funny. You were, it turned out, engaged. You can plan the wedding in People.`,
              );
            },
          ],
          laugh: [
            "Say yes, and you’ve said you’re loaded",
            () => {
              cheer(s, 6);
              warm(s, -5);
              note(
                s,
                `${k.name} didn’t laugh. ${p} did, for most of the drive home, and then went a bit quiet.`,
              );
            },
          ],
        },
      };
    },
  },
  spark: {
    idle: true,
    odds: 0.4,
    yearly: 0.12,
    when: (s) => s.dating && !s.lovers?.affair && available(s).length > 0,
    scene: (s) => {
      const p = available(s)[0];
      const peer = s.people.peer;
      return {
        title: "Seat 4C",
        text: `You and ${p.name} have had adjoining seats at the matinee for two seasons. Today ${p.name} puts a hand over yours during the sad part and leaves it there. ${peer.name} is at home doing the gutters. You’re ${s.age}. You’d thought this sort of trouble had an upper limit.`,
        answers: {
          start: [
            `Turn your hand over · cheating on ${peer.name}`,
            () => {
              const l = (s.lovers ??= { risk: 0, flings: 0, seen: [] });
              l.affair = { id: p.id, name: p.name, since: s.age, bond: 45 };
              l.risk = clamp(l.risk + 15);
              cheer(s, 14);
              deed(s, "late affair", p.name);
              note(
                s,
                `You turned your hand over. You’ve bought a second phone and can’t work it. ${p.name} rings the landline and hangs up twice, like the war. You can see each other on A night out.`,
              );
            },
          ],
          tell: [
            `Tell ${peer.name} about it`,
            () => {
              peer.trust = clamp(peer.trust + 6);
              peer.closeness = clamp(peer.closeness + 6);
              note(
                s,
                `You told ${peer.name} at the foot of the ladder. ${peer.name} thought about it. “Well, you’ve still got it,” they said, and passed you down a handful of leaves.`,
              );
            },
          ],
          move: [
            "Move to row F",
            () => {
              cheer(s, -4);
              note(
                s,
                `You changed your seat. From row F you can see the back of ${p.name}’s head and roughly half the stage.`,
              );
            },
          ],
        },
      };
    },
  },
  crew: {
    idle: true,
    odds: 0.5,
    yearly: 0.18,
    when: (s) => !s.late?.job && !did(s, "job:won") && !s.late?.place,
    scene: (s) => {
      const c = cast(s);
      const old = s.crime?.jobs
        ? "“Don’t look like that,” you say. They all know what you used to do."
        : s.service
          ? "“You were in uniform,” says one of them. “You know how they think.”"
          : "None of you has ever stolen so much as a towel.";
      return {
        title: "Any other business",
        text: `The walking group has stopped walking. It meets in the garden centre café, and for three weeks running ${c.talker} has drawn the same floor plan on a napkin. ${c.driver} drove buses for forty years. ${c.hands} used to mend locks. ${old} “All I’m saying,” says ${c.talker}, “is who’d suspect us?”`,
        answers: {
          in: [
            "Say you’re in · you choose the job under Growing old",
            () => {
              begin(s).job = { kind: "vault", since: s.age, ready: 0 };
              cheer(s, 14);
              note(
                s,
                `You’re in. ${c.hands} made everyone hand in their napkins. Open Growing old when you’re ready to choose the job and prepare for it.`,
              );
            },
          ],
          bigger: [
            "Tell them it’s a terrible plan and take the napkin home",
            () => {
              deed(s, "napkin");
              cheer(s, 4);
              note(
                s,
                `You took the napkin home so nobody would do anything silly. Then you corrected it. Then you put it in the drawer with the takeaway menus, where it’s been a comfort.`,
              );
            },
          ],
          report: [
            `Ring ${c.talker}’s daughter`,
            () => {
              shift(s, { say: 4 });
              cheer(s, -8);
              deed(s, "snitched", c.talker);
              note(
                s,
                `${c.talker}’s daughter took away the car keys and the napkins. The group goes on real walks now. Nobody walks next to you.`,
              );
            },
          ],
        },
      };
    },
  },
  found: {
    odds: 0.85,
    yearly: 0.22,
    when: (s) =>
      !!placed(s) && !did(s, "found") && s.age - placed(s)!.age >= 18,
    scene: (s) => {
      const name = placedName(s);
      return {
        title: "A letter with careful handwriting",
        text: `“I’m not after anything,” it begins. ${name} is ${s.age - placed(s)!.age}, repairs church organs and has your ears. You recognise the date of birth before you recognise what you’re reading. There’s a photo of a room with a cot in it. You’ve got the same one.`,
        answers: {
          meet: [
            "Meet at the station café",
            () => {
              const well = wins(s, "found", 70);
              deed(s, "found", name);
              if (well) deed(s, "found:kept", name);
              cheer(s, well ? 22 : -4);
              note(
                s,
                well
                  ? `You were both forty minutes early and sat two tables apart, being polite. ${name} comes on the first Sunday now. You’re learning a whole person from the wrong end.`
                  : `${name} had one question and you didn’t have a good answer to it. You shook hands. You got a card at Christmas, signed with a surname.`,
              );
              if (grown(s).length) due(s, "newchild");
            },
          ],
          write: [
            "Write back and tell the truth on paper",
            () => {
              deed(s, "found", name);
              cheer(s, 8);
              note(
                s,
                `It took you nine drafts. The tenth was a page long and true. ${name} wrote back, “Thank you. That was the bit I didn’t have.”`,
              );
            },
          ],
          silent: [
            "Put it back in the envelope",
            () => {
              deed(s, "refused", name);
              cheer(s, -12);
              note(
                s,
                "You put it back in the envelope and the envelope in the piano stool. You don’t play any more. You know exactly where it is.",
              );
            },
          ],
        },
      };
    },
  },
  newchild: {
    forced: true,
    when: (s) => !!did(s, "found") && grown(s).length > 0,
    scene: (s) => {
      const name = did(s, "found")!.name ?? "Morgan";
      const k = kin(s);
      return {
        title: "One more for lunch",
        text: `${k.name} has counted the chairs. “There’s an extra one,” ${k.name} says. “Who’s the extra one?” In the hall, ${name} is wiping their feet for a very long time.`,
        answers: {
          tell: [
            "Introduce them properly",
            () => {
              const kind = wins(s, "newchild", 55);
              warm(s, kind ? 6 : -14);
              cheer(s, kind ? 10 : -6);
              note(
                s,
                kind
                  ? `You said it standing up. ${k.name} looked at ${name}’s ears, then at yours, and moved along one. “You’d better sit by me. You’ll need things explained.”`
                  : `You said it standing up. ${k.name} asked what else you’d forgotten to mention, and left before the potatoes. ${name} ate two helpings, out of nerves.`,
              );
            },
          ],
          lie: [
            "Say it’s the man about the piano",
            () => {
              cheer(s, -8);
              deed(s, "denied", name);
              note(
                s,
                `You said ${name} had come about the piano. ${name} played three notes, said it needed work and left. You haven’t had a first Sunday since.`,
              );
            },
          ],
        },
      };
    },
  },
  again: {
    odds: 0.6,
    yearly: 0.2,
    when: (s) =>
      !s.dating && !!s.exes?.some((e) => e.age <= s.age - 8) && !!oldFlame(s),
    scene: (s) => {
      const flame = oldFlame(s)!;
      return {
        title: `${flame.name}, of all people`,
        text: `It’s ${s.age - flame.age} years since you split up. ${flame.name} is in front of you at the chemist, arguing about a cream. You know the back of that head. You know what it’s going to say next.`,
        answers: {
          try: [
            "Ask if they fancy making the same mistake twice · 60% they agree",
            () => {
              deed(s, "asked again", flame.name);
              exAction(s, "ex:retry:" + flame.id);
            },
          ],
          sorry: [
            "Say sorry for your half of it",
            () => {
              cheer(s, 10);
              deed(s, "sorry", flame.name);
              note(
                s,
                `You said sorry for your half, there by the cough sweets. ${flame.name} said it had been more like sixty per cent, and squeezed your arm, and went back to the cream.`,
              );
            },
          ],
          duck: [
            "Hide behind the reading glasses",
            () => {
              cheer(s, -2);
              note(
                s,
                `You hid behind a rack of reading glasses wearing a pair of them. ${flame.name} said, “Lovely to see you,” without turning round.`,
              );
            },
          ],
        },
      };
    },
  },
  nemesis: {
    idle: true,
    odds: 0.7,
    yearly: 0.16,
    when: (s) => !did(s, "grudge"),
    scene: (s) => {
      const n = nemesis(s);
      return {
        title: "You recognised the cough",
        text: `${n.name}, who ${n.why}, is in the next chair at the clinic with one shoe off. Older. Smaller. ${n.name} looks at you for a while. “Do I know you?” they say.`,
        answers: grudgeAnswers(s),
      };
    },
  },
  call: {
    odds: 0.6,
    yearly: 0.2,
    when: (s) => s.cash >= 6000 && s.age >= 68 && free(s),
    scene: (s) => {
      const loss = Math.min(30000, Math.floor(s.cash / 4 / 100) * 100);
      const fall = percent(8 + (s.late?.fog ?? 0) / 1.5);
      return {
        title: "A nice young man from the bank",
        text: `He says your account is under attack and you have to move ${money(loss)} today. He’s very worried for you. In the background you can hear eleven other nice young men being worried for eleven other people.`,
        answers: {
          pay: [
            `Move the ${money(loss)} to the safe account`,
            () => {
              s.cash -= loss;
              cheer(s, -18);
              shift(s, { say: -15 });
              deed(s, "scammed");
              note(
                s,
                `The safe account wasn’t. ${money(loss)} went in the time it took to boil an egg. You told ${kin(s).name} about it a month later, looking at the egg cup.`,
              );
            },
          ],
          play: [
            `Keep him talking for as long as you can · ${fall}% risk you slip up`,
            () => {
              if (wins(s, "call", fall)) {
                s.cash -= loss;
                cheer(s, -15);
                shift(s, { say: -12 });
                deed(s, "scammed");
                note(
                  s,
                  `You were winning until he asked about your first pet and you told him, because nobody had asked about Biscuit in fifty years. It cost you ${money(loss)}.`,
                );
              } else {
                cheer(s, 14);
                deed(s, "hold music");
                note(
                  s,
                  "You kept him for three hours and forty minutes. You read him the numbers off a tin of peaches. Towards the end he told you about his mother.",
                );
              }
            },
          ],
          hang: [
            "Hang up and ring the real bank",
            () => {
              shift(s, { say: 3 });
              note(
                s,
                "You hung up and rang the real bank. You were on hold for fifty minutes. Nobody there was worried about you at all.",
              );
            },
          ],
        },
      };
    },
  },
  mic: {
    idle: true,
    odds: 0.4,
    yearly: 0.16,
    when: (s) => s.age >= 66 && s.energy >= 20 && (s.late?.fog ?? 0) < 45,
    scene: (s) => {
      const odds = percent(35 + s.mood / 5 + (s.skill >= 60 ? 8 : 0));
      return {
        title: "New faces night",
        text: `The pub by the station has an open microphone on Mondays. The oldest person ever to have a go was thirty-four. You’ve been writing things on the backs of envelopes for years. Most of them are about ${s.dating ? s.people.peer.name : "your knees"}.`,
        answers: {
          up: [
            `Put your name down · 20 energy · ${odds}% to go well`,
            () => {
              tire(s, 20);
              if (wins(s, "mic", odds)) {
                cheer(s, 24);
                deed(s, "comic");
                shift(s, { say: 5 });
                due(s, "tour");
                note(
                  s,
                  "Your first line got nothing. Your second line got a man called Baz to fall off a stool. You came off shaking and somebody’s boyfriend bought you a drink the colour of a swimming pool.",
                );
              } else {
                cheer(s, -8);
                deed(s, "died on stage");
                note(
                  s,
                  "You forgot the middle. You stood there holding the microphone like a torch. Then someone clapped, kindly, and that was the worst part. You went back the next Monday to watch.",
                );
              }
            },
          ],
          heckle: [
            "Go along and heckle",
            () => {
              cheer(s, 8);
              deed(s, "heckler");
              note(
                s,
                "You heckled a boy with a ukulele so well that he asked you to write for him. You sit by the exit now and he sends you a card at Christmas.",
              );
            },
          ],
          bin: [
            "Leave the envelopes in the drawer",
            () =>
              note(
                s,
                "You left the envelopes in the drawer. Someone’s going to find them one day and wonder about you.",
              ),
          ],
        },
      };
    },
  },
  tour: {
    forced: true,
    when: (s) => !!did(s, "comic"),
    scene: (s) => ({
      title: "Not dead yet",
      text: `A promoter with a very small beard wants you to do eleven towns in a van. He’d call the show “Not Dead Yet”. It pays $4,000 and you’d have to share a room with a magician.`,
      answers: {
        go: [
          "Get in the van · 40 energy · earn $4,000",
          () => {
            tire(s, 40);
            s.cash += 4000;
            cheer(s, 18);
            shift(s, { body: -6 });
            deed(s, "toured");
            note(
              s,
              `You did eleven towns. In Dubbo they stood up. The magician sawed in his sleep. You were ${s.age} and you signed somebody’s plaster cast.`,
            );
          },
        ],
        kin: [
          "Say no, but do a slot at the club every month",
          () => {
            cheer(s, 10);
            shift(s, { say: 4 });
            note(
              s,
              "You kept the Monday slot. You have regulars now. One of them brings their mother, to show her what’s possible.",
            );
          },
        ],
      },
    }),
  },
  library: {
    idle: true,
    odds: 0.5,
    yearly: 0.17,
    when: (s) => s.age >= 62 && !s.late?.place,
    scene: (s) => ({
      title: "Save the Sandgate library",
      text: "The council is selling the library to a man who owns forty-one gyms. A meeting has been called. There are nine of you, two flasks and a chain somebody used to use on a motorbike.",
      answers: {
        chain: [
          "Chain yourself to the returns desk · risk of arrest",
          () => {
            const won = wins(
              s,
              "library",
              45 + (s.politics || s.civic ? 12 : 0),
            );
            const l = begin(s);
            l.way = "rebel";
            deed(s, won ? "saved library" : "lost library");
            cheer(s, won ? 24 : 4);
            shift(s, { body: -5, say: won ? 6 : -6 });
            if (!won) s.cash -= 400;
            note(
              s,
              won
                ? "You were chained to that desk for six days. A constable brought you a cushion. On the seventh day the council found the money down the back of something, and the gym man bought a church instead."
                : "They cut you off on the third day with a tool like a parrot’s beak. You were fined $400. It’s a gym now. You’ve joined it, and you never put the weights back.",
            );
          },
        ],
        books: [
          "Borrow every book at once",
          () => {
            const won = wins(s, "borrow", 35);
            deed(s, won ? "saved library" : "lost library");
            cheer(s, 12);
            note(
              s,
              won
                ? "Six hundred people borrowed the lot in one Saturday. A library with no books can’t be cleared. While the lawyers thought about that, there was an election."
                : "You got four hundred people and nearly all the books. They sold it anyway. You still have the whole of the Cs in your hall.",
            );
          },
        ],
        sign: [
          "Sign the petition and go home",
          () => {
            note(
              s,
              "You signed the petition. It had three thousand names. The council thanked everyone for their interest.",
            );
            cheer(s, -2);
          },
        ],
      },
    }),
  },
  horse: {
    forced: true,
    when: (s) => !!did(s, "horse"),
    scene: (s) => {
      const name = "Sensible Shoes";
      const won = wins(s, "horse", 14);
      return {
        title: "The 3.40",
        text: `${name}, of which you own a leg and some of the neck, is running in a race that people have heard of. You’ve bought a hat. The trainer says the horse is “in a good place mentally”.`,
        answers: {
          run: [
            "Watch it run",
            () => {
              if (won) {
                s.cash += 150000;
                cheer(s, 30);
                deed(s, "horse won");
                note(
                  s,
                  `${name} won by the length of a bus. Your share came to ${money(150000)}. You kissed the horse. You kissed the trainer. You’ve been asked not to come into the enclosure again.`,
                );
              } else {
                cheer(s, 5);
                note(
                  s,
                  `${name} came ninth, stopped to look at the crowd and was thought to be happy. You still have a photograph of the two of you. Only one of you is wearing the hat.`,
                );
              }
            },
          ],
          sell: [
            "Sell your share this morning for $6,000",
            () => {
              s.cash += 6000;
              note(
                s,
                won
                  ? `You sold your leg for $6,000. ${name} won by the length of a bus. You’ve told nobody. You tell the kettle, sometimes.`
                  : `You sold your leg for $6,000. ${name} came ninth and bit an earl.`,
              );
              cheer(s, won ? -16 : 6);
            },
          ],
        },
      };
    },
  },
};

export function oldFlame(s: Life) {
  for (const e of s.exes ?? []) {
    const active = s.connections?.active ?? "original";
    const other = s.connections?.others.find((o) => o.id === e.id);
    const lost =
      e.id === active
        ? s.memories.some((k) => k.startsWith("peer:lost:"))
        : !!other?.memories.some((k) => k.startsWith("peer:lost:"));
    const name = e.id === active ? s.people.peer.name : other?.person.name;
    if (name && !lost && e.age <= s.age - 8)
      return { id: e.id, name, age: e.age };
  }
  return null;
}
export function grudgeAnswers(s: Life): Scene["answers"] {
  const n = nemesis(s);
  const settle = (how: string, text: string, by: number) => {
    deed(s, "grudge", n.name);
    deed(s, "grudge:" + how, n.name);
    cheer(s, by);
    note(s, text);
  };
  return {
    say: [
      "Say all of it, in order, at last",
      () =>
        settle(
          "said",
          `You said all of it. It took six minutes and you’d had it word-perfect for decades. ${n.name} listened with one shoe off. “That was you?” they said. “I’ve felt awful about that my whole life.” You didn’t know where to put your face.`,
          8,
        ),
    ],
    trip: [
      "Kick the shoe under the vending machine",
      () =>
        settle(
          "shoe",
          `You kicked it a good three metres. ${n.name} went in to see the doctor in a sock. You’ve had holidays you enjoyed less.`,
          16,
        ),
    ],
    lunch: [
      n.ex ? null : "Say no, and ask them to lunch",
      () =>
        settle(
          "forgave",
          `You had lunch. ${n.name} turned out to be funny, and frightened of the same things. You had lunch every week until there was only one of you to have it.`,
          14,
        ),
    ],
    wait: [
      n.ex ? null : "Say nothing, and outlive them",
      () =>
        settle(
          "outlived",
          `You said they must be thinking of somebody else. ${n.name} died in the spring. You sent flowers. The card said, “Finally.” The florist rang to check.`,
          4,
        ),
    ],
  };
}
