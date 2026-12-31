import { available, becomePartner } from "../relationships/connections";
import type { Scene, Story } from "./events";
import {
  bond,
  first,
  hire,
  move,
  part,
  promoteOver,
  startAfresh,
  who,
  mixed,
} from "./state";

// The boss, the rival, the friend and the trainee. They have careers of their own.
export const peopleStories: Record<string, Story> = {
  rival: {
    odds: 0.8,
    yearly: 0.25,
    when: ({ w }) => w.served >= 1 && w.served <= 15,
    scene: ({ rival, boss, able }) => ({
      title: `${rival} has started early`,
      text: `${rival} does your job, at the next desk, slightly faster. ${rival} has colour-coded something. ${boss} came by this morning, stood between the two of you and patted ${rival} on the shoulder with one hand and your chair with the other.`,
      answers: {
        war: [
          "Beat them",
          able(50),
          {
            say: `You came in at seven. ${rival} came in at half past six. By August you were both there at five, in the dark, not saying hello. You won. ${boss} thought you were married.`,
            standing: 10,
            rival: -15,
            energy: -10,
            did: ["war", "RIVAL"],
          },
          {
            say: `You came in at seven. ${rival} came in at half past six. In August you fell asleep on the stapler. ${rival} put a coat over you and took a photo.`,
            standing: -4,
            rival: -12,
            energy: -15,
            did: ["war", "RIVAL"],
          },
        ],
        lunch: [
          `Ask ${rival} to lunch`,
          {
            say: `${rival} had been told that you were the one to beat. You compared notes. ${boss} had patted a lot of chairs. You’re not friends, but there’s a biscuit sometimes.`,
            rival: 25,
            spark: 4,
            did: ["lunch", "RIVAL"],
          },
        ],
        slow: [
          "Let them have it",
          {
            say: `You went home at five. ${rival} was still there, colouring. You’ve always felt slightly guilty about how good that evening was.`,
            mood: 6,
            standing: -4,
            rival: 4,
          },
        ],
      },
    }),
  },
  passed: {
    odds: 0.55,
    yearly: 0.08,
    when: ({ w }) => w.served >= 5,
    scene: ({ s, rival, boss, liked }) => ({
      title: "Somebody you know very well",
      text: `${boss} is leaving, and the new boss is “somebody you all know very well”. Everybody’s smiling at you. You’ve started to stand up. ${rival} is already standing up.`,
      answers: {
        clap: [
          "Turn standing up into clapping",
          {
            say: `You clapped. Nobody was fooled. ${rival} asked you in for a chat on the first day, and had got two chairs of exactly the same height. You noticed that. You hadn’t wanted to.`,
            mood: -8,
            rival: 12,
            did: ["passed over", "RIVAL"],
            then: () => promoteOver(s, "rival"),
          },
        ],
        appeal: [
          `Ask ${boss} why, before the leaving cake`,
          liked(25),
          {
            say: `${boss} looked at the list again and went grey. It should have been the other name. They announced it twice in one day. ${rival} sat down very slowly. You’ll need to watch ${rival}.`,
            standing: 12,
            nod: true,
            rival: -25,
            mood: 10,
            did: ["list", "RIVAL"],
            then: () => part(s, "boss", "moved"),
          },
          {
            say: `${boss} said it was very close. It hadn’t been, and you could see it hadn’t. ${rival} heard you’d asked.`,
            mood: -14,
            rival: -12,
            did: ["passed over", "RIVAL"],
            then: () => promoteOver(s, "rival"),
          },
        ],
        out: [
          "Sit down. Then stand up again and keep going",
          {
            say: `You kept going, through the clapping, past the cake and out into the car park. It had turned into a lovely evening. ${rival} sent your coat on. It had been folded.`,
            mood: 6,
            spark: 10,
            out: "quit",
            did: ["passed over", "RIVAL"],
          },
        ],
      },
    }),
  },
  trainee: {
    odds: 0.95,
    yearly: 0.35,
    when: ({ w, has, s }) => !has("kid") && w.served >= 3 && s.age >= 25,
    scene: ({ s, boss }) => {
      const name = first(peek(s));
      return {
        title: "This is your new trainee",
        text: `${boss} has brought you somebody called ${name}, who’s nineteen, has written “WORK” on a new notebook and has already said sorry to the door. You’re to teach them everything you know. ${name} has asked if there’s an order.`,
        answers: {
          teach: [
            "Teach them everything",
            {
              say: `You taught ${name} everything. It took a year. Some of it you hadn’t known you knew. ${name} filled the notebook and bought another, and wrote “WORK 2” on it.`,
              energy: -10,
              spark: 10,
              standing: 3,
              did: ["taught", name],
              then: () => {
                hire(s, "kid");
                bond(s, "kid", 25);
              },
            },
          ],
          some: [
            "Teach them nearly everything",
            {
              say: `You taught ${name} nearly everything. When they asked about the rest you said it came with time. ${name} wrote down “time”.`,
              standing: 4,
              did: ["held back", name],
              then: () => {
                hire(s, "kid");
                bond(s, "kid", -10);
              },
            },
          ],
          coffee: [
            "Teach them how you take your coffee",
            {
              say: `${name} made you very good coffee for a year and learned everything else from somebody nicer.`,
              mood: 4,
              spark: -4,
              did: ["coffee", name],
              then: () => {
                hire(s, "kid");
                bond(s, "kid", -30);
              },
            },
          ],
        },
      };
    },
  },
  overtaken: {
    odds: 0.7,
    yearly: 0.14,
    when: ({ s, has }) =>
      has("kid") && s.age - who(s, "kid")!.from >= 5 && s.age < 63,
    scene: ({ s, kid, bond: close, did, liked }) => {
      const warm = close("kid") >= 55;
      return {
        title: `${kid} has the big office`,
        text: `You once showed ${kid} where the toilets were. As of today ${kid} is your boss. ${
          warm
            ? `${kid} has come to tell you in person, looks about nine, and says, “Is it weird? It’s weird.”`
            : did("coffee")
              ? `The first email has gone round. At the bottom it says, “I take mine white.”`
              : `The first email has gone round. It’s about standards. You recognise a sentence in it, because it’s yours.`
        }`,
        answers: {
          proud: [
            warm
              ? "Say it’s weird, and that you’re proud"
              : "Knock, and say well done",
            {
              say: warm
                ? `You said both. ${kid} hugged you, then remembered, and shook your hand instead. There’s always a chair for you in there. It’s the good one.`
                : `${kid} said thanks, and waited to see if there was anything else. There was, but you kept it.`,
              mood: warm ? 6 : -5,
              spark: warm ? 6 : -3,
              kid: 10,
              did: ["overtaken", kid],
              then: () => promoteOver(s, "kid"),
            },
          ],
          advice: [
            "Offer to help “until you find your feet”",
            liked(warm ? 65 : 30),
            {
              say: `${kid} nearly cried. You ran most of it for a year, from the next room, by raising and lowering your eyebrows.`,
              standing: 12,
              nod: true,
              did: ["overtaken", kid],
              then: () => promoteOver(s, "kid"),
            },
            {
              say: `“I think I’ve found them,” said ${kid}, looking at them. You both looked at them.`,
              mood: -10,
              standing: -4,
              did: ["overtaken", kid],
              then: () => promoteOver(s, "kid"),
            },
          ],
          leave: [
            "You’re not taking orders from a notebook",
            {
              say: `You left. ${kid} made a speech. It was generous, and accurate, and you could tell who’d taught them to do it.`,
              mood: -6,
              out: "quit",
              did: ["overtaken", kid],
            },
          ],
        },
      };
    },
  },
  favourite: {
    odds: 0.6,
    yearly: 0.12,
    when: ({ w, bond }) => w.standing >= 58 || bond("boss") >= 60,
    scene: ({ s, boss, mate, rival }) => ({
      title: "The favourite",
      text: `It’s you. ${boss} laughs at your jokes. ${boss} laughed at something you said about a drain. You’ve been given the window, the Friday and a small cake, and ${rival} has started calling you “your highness”. ${mate} did, too. That one was less funny.`,
      answers: {
        enjoy: [
          "Enjoy it",
          {
            say: `You enjoyed it. The view’s of a car park, but it’s your car park. Lunch has got quieter.`,
            boss: 12,
            standing: 6,
            mate: -14,
            rival: -10,
            nod: true,
            did: ["favourite", "BOSS"],
            next: ["n:fall", 3],
          },
        ],
        spend: [
          `Spend it on ${mate}`,
          {
            say: `You got ${mate} the day shift, a new chair and an apology from 2009. ${boss} said, “You’ve got a lot of friends.” It wasn’t altogether a compliment.`,
            boss: -6,
            mate: 22,
            spark: 8,
            did: ["favourite spent", "MATE"],
          },
        ],
        bad: [
          "Be slightly worse until it stops",
          {
            say: `You told a joke that nobody could have laughed at. ${boss} managed it. In the end you had to be late for a month.`,
            standing: -6,
            mate: 8,
            mood: 5,
            then: () => move(s, 0, 2),
          },
        ],
      },
    }),
  },
  monster: {
    odds: 0.6,
    yearly: 0.09,
    // Nobody’s replaced in the week they arrive.
    when: ({ s, w }) =>
      w.served >= 2 && !(mixed(s) && (who(s, "boss")?.from ?? 0) > s.age - 2),
    scene: ({ s, boss, mate, liked }) => {
      const next = first(peek(s, "boss"));
      const arrive = () => {
        part(s, "boss", "moved");
        bond(s, "boss", -35);
      };
      return {
        title: "The new one throws things",
        text: `${boss} has gone, and nobody was allowed a card. The new boss is ${next}. ${next} has taken the clock down and put up a whiteboard with everybody’s name on it and a score. You’re a four. ${mate} is a minus one. A mug has just hit the wall.`,
        answers: {
          four: [
            "Keep your head down and be a four",
            {
              say: `You were a four all year. You learned to tell from the footsteps. ${mate} got to minus six, and seemed freer than anybody.`,
              mood: -12,
              stress: 2,
              spark: -10,
              did: ["monster", next],
              next: ["n:monster", 8],
              then: arrive,
            },
          ],
          catch: [
            "Catch the next mug",
            liked(50),
            {
              say: `You caught it. You put it back on the desk, with the handle facing ${next}. It was extremely quiet. It’s still there. Nothing’s been thrown since. You’re an eight.`,
              standing: 10,
              spark: 12,
              mood: 10,
              did: ["mug", next],
              then: () => {
                arrive();
                bond(s, "boss", 25);
              },
            },
            {
              say: `It was a very heavy mug. You’ve got a scar through one eyebrow, and $3,500 that you’re not allowed to talk about.`,
              cash: 3500,
              body: -4,
              did: ["mug", next],
              then: arrive,
            },
          ],
          score: [
            `Come in early and give ${next} a score`,
            55,
            {
              say: `You wrote “${next}: 2”. Nobody ever owned up, and all day people found a reason to walk past. The whiteboard went on the Thursday. The two was still faintly on it.`,
              mood: 14,
              mate: 10,
              did: ["scored", next],
              then: arrive,
            },
            {
              say: `You wrote “${next}: 2”. ${next} had come in even earlier, and was sitting behind the door.`,
              standing: -12,
              stress: 2,
              did: ["scored", next],
              then: arrive,
            },
          ],
        },
      };
    },
  },
  goodone: {
    odds: 0.6,
    yearly: 0.1,
    when: ({ bond, was, w }) => bond("boss") >= 52 && !was && w.served >= 3,
    scene: ({ s, boss, firm }) => {
      const them = who(s, "boss")!;
      return {
        title: `${boss} is going`,
        text: `${boss} is the only boss you’ve ever had who read things before signing them. ${boss} has handed in a letter, and is going round turning everybody’s chair up to the right height. At yours, ${boss} stops. “I’m starting something. It’ll probably fail. Come with me?”`,
        answers: {
          come: [
            "Get your coat",
            55,
            {
              say: `Nobody at ${firm} had believed in it. It worked. There were four of you, in a room above a dentist, and you’ve never laughed so much. You did the same job as before and it was a completely different job.`,
              cash: 5000,
              spark: 25,
              mood: 14,
              did: ["followed", boss],
              then: () => {
                startAfresh(s);
                them.now = "here";
                them.bond = 85;
                move(s, 15);
                hire(s, "rival");
                hire(s, "mate");
              },
            },
            {
              say: `It failed in eleven months. ${boss} paid everybody first and then sold the car. You’d do it again. You both say that, whenever you meet.`,
              cash: -1500,
              spark: 18,
              mood: 4,
              out: "laidoff",
              did: ["followed", boss],
            },
          ],
          stay: [
            "Say you can’t",
            {
              say: `${boss} said of course, and did your chair. Whoever came next put a plant on the letter tray. You sat there at exactly the right height and missed them.`,
              mood: -10,
              spark: -8,
              did: ["let go", boss],
              next: ["n:goodone", 6],
              then: () => part(s, "boss", "moved"),
            },
          ],
        },
      };
    },
  },
  funeral: {
    odds: 0.3,
    yearly: 0.06,
    when: ({ s, bond }) => s.age >= 38 && bond("mate") >= 50,
    scene: ({ s, mate, boss, rival }) => ({
      title: `${mate}’s coat is still on the hook`,
      text: `${mate} died on Sunday, mowing the lawn. The mug’s in the rack. The phone keeps ringing, and it’s people who don’t know. ${boss} has said that everyone can have an hour for the funeral, if they make it up. The family have asked if somebody from work would say something.`,
      answers: {
        speak: [
          "Say something",
          {
            say: `You told them about the hat, the barge and the thing with the stapler. ${mate}’s children hadn’t known that ${mate} was funny. You could hear them learning it. You kept the mug. Nobody uses it.`,
            mood: -14,
            spark: 6,
            did: ["mate:died", "MATE"],
            then: () => part(s, "mate", "dead"),
          },
        ],
        hour: [
          "Take the hour. And then take the day",
          {
            say: `Nobody went back. ${rival} bought the first round, and cried, which nobody had been ready for. ${boss} sat in an empty building with the phones. The coat’s still there.`,
            mood: -10,
            boss: -8,
            rival: 20,
            did: ["mate:died", "MATE"],
            then: () => part(s, "mate", "dead"),
          },
        ],
        work: [
          "You’ve got a deadline",
          {
            say: `You met the deadline. Somebody younger got the desk, and moved the mug. It took you until March, on a bus, over nothing at all.`,
            standing: 5,
            mood: -20,
            spark: -14,
            did: ["mate:missed", "MATE"],
            then: () => part(s, "mate", "dead"),
          },
        ],
      },
    }),
  },
  stealing: {
    odds: 0.5,
    yearly: 0.1,
    when: ({ bond }) => bond("mate") >= 45,
    scene: ({ s, mate, boss, able }) => ({
      title: "It’s always a Tuesday",
      text: `The money goes missing on Tuesdays. You’ve worked it out before ${boss} has. ${mate} works Tuesdays. ${mate}’s mother is in a home that costs more than you both earn, and ${mate} has been eating other people’s crusts.`,
      answers: {
        say: [
          `Tell ${mate} that you know`,
          {
            say: `${mate} put it all on the table, in little bags, with the dates on. They’d been keeping a list so they could pay it back. You put in $2,000 of your own and nobody ever knew. ${mate} would walk into the sea for you.`,
            cash: -2000,
            mate: 30,
            spark: 8,
            did: ["tuesdays", "MATE"],
          },
        ],
        fix: [
          "Make the books say it was mice",
          able(55),
          {
            say: `It’s the only set of accounts in the country with a line for mice. ${boss} bought a cat. The cat’s called Tuesday, and only you and ${mate} know why.`,
            mate: 18,
            mood: 8,
            stress: 1,
            did: ["mice", "MATE"],
          },
          {
            say: `${boss} asked how a mouse would carry coins. You and ${mate} went down the stairs together, with a box each.`,
            mate: 18,
            out: "sacked",
            shunned: 2,
            did: ["mice", "MATE"],
          },
        ],
        report: [
          `Tell ${boss}`,
          {
            say: `You told ${boss}. The police were kind about it, and that seemed to make it worse. The mother was moved somewhere with a smell. You get Tuesdays off now. You asked.`,
            standing: 8,
            boss: 10,
            spark: -16,
            mood: -14,
            did: ["reported mate", "MATE"],
            next: ["framed", 6],
            then: () => part(s, "mate", "sacked"),
          },
        ],
      },
    }),
  },
  crush: {
    odds: 0.6,
    yearly: 0.12,
    when: ({ s }) =>
      s.age <= 58 && !s.lovers?.affair && available(s).length > 0,
    scene: ({ s, mate, partner, liked }) => {
      const p = available(s)[0];
      return {
        title: "The person from the third floor",
        text: `${p.name} from the third floor has been down to borrow a hole punch four times this week. ${p.name} doesn’t have any paper. You’ve started ironing. ${mate} has noticed, and hums when ${p.name} comes in. ${
          partner
            ? `${partner} has noticed the ironing.`
            : "You’re not seeing anyone. You’ve mentioned that, twice, near the third floor."
        }`,
        answers: (partner
          ? {
              punch: [
                `Give ${p.name} the hole punch to keep`,
                {
                  say: `${p.name} looked at it, and then at you, and said “right”. Nobody came down after that. You went home and told ${partner} about it, more or less. You both laughed, and then you did the dishes with a lot of care.`,
                  partner: 6,
                  mood: -4,
                  did: ["crush:no", p.name],
                },
              ],
              drink: [
                `Go for one drink · ${partner} doesn’t know`,
                {
                  say: `It was one drink, and then it was five Thursdays. ${mate} doesn’t hum any more. You’ve got a hole punch at home now, and can’t explain it.`,
                  mood: 10,
                  partner: -6,
                  did: ["crush:affair", p.name],
                  next: ["third-floor", 2],
                  then: () => {
                    const l = (s.lovers ??= { risk: 0, flings: 0, seen: [] });
                    l.affair = {
                      id: p.id,
                      name: p.name,
                      since: s.age,
                      bond: 40,
                    };
                    l.risk = Math.min(100, l.risk + 20);
                  },
                },
              ],
            }
          : {
              ask: [
                `Ask ${p.name} what the holes are for`,
                liked(60),
                {
                  say: `“Honestly?” said ${p.name}. “I’ve been making confetti.” You’re going out. Everybody knew before you did. ${mate} won $40.`,
                  mood: 18,
                  spark: 8,
                  did: ["crush:yes", p.name],
                  next: ["third-floor", 3],
                  then: () => becomePartner(s, p.id, p.name, 58),
                },
                {
                  say: `“Ring binders,” said ${p.name}. It really was ring binders. You’ve still got the iron.`,
                  mood: -8,
                  did: ["crush:no", p.name],
                },
              ],
              wait: [
                "Just hand it over again",
                {
                  say: `You handed it over for a year. ${p.name} left in the spring. The hole punch was on your chair, with a bow on it.`,
                  mood: -6,
                  did: ["crush:no", p.name],
                },
              ],
            }) as Scene["answers"],
      };
    },
  },
  "third-floor": {
    forced: true,
    scene: ({ s, whom, boss, mate }) => {
      const name = whom("crush:affair", whom("crush:yes", "Robin"));
      const together =
        s.lovers?.affair?.name === name ||
        (!!s.dating && s.people.peer.name === name);
      return {
        title: together ? "This is not a drill" : "One kettle",
        text: together
          ? `The fire alarm went off, and the whole building went out on to the grass. You and ${name} came out last, from the stationery cupboard, buttoned to each other’s coats. ${boss} was holding the register. There’s a policy. It’s being written now, on ${boss}’s knee.`
          : `You and ${name} don’t speak now, but there’s only one kettle. It takes four minutes. ${name} has just put it on, and you’ve just walked in with a cup. ${mate} was already there, and has started reading the first aid poster out loud.`,
        answers: {
          smile: [
            together
              ? "Answer to both names on the register"
              : "Say something about the weather",
            {
              say: together
                ? `You said “here” twice. There was some applause. The policy says that nobody may fetch envelopes in twos, and people call it by your name.`
                : `You said it looked like rain. ${name} said it did, didn’t it. ${mate} says it was the bravest thing they’ve ever stood next to.`,
              mood: 6,
              standing: together ? -5 : 0,
              did: "kettle",
            },
          ],
          stairs: [
            together
              ? "Walk round the block until everyone’s gone in"
              : "Give up tea",
            {
              say: together
                ? "It’s a long block. You did it nine times, in the wrong coat."
                : "You gave up tea. You sleep wonderfully. You miss it every single day.",
              body: 4,
              mood: together ? 2 : -3,
              did: "gave up tea",
            },
          ],
        },
      };
    },
  },
  ill: {
    odds: 0.45,
    yearly: 0.08,
    when: ({ s, w }) => s.age >= 34 && w.served >= 6,
    scene: ({ s, rival, boss }) => ({
      title: `${rival} asks for a favour`,
      text: `${rival} has asked you to step outside, and you’ve taken off your jacket, in case. ${rival} is ill. It’s the serious kind. There’s treatment on Wednesdays until June, and if ${boss} finds out they’ll lose the big job. There’s nobody else to ask. “I know what I’m like,” says ${rival}.`,
      answers: {
        cover: [
          "Cover the Wednesdays",
          {
            say: `You did two jobs every Wednesday and told ${boss} that ${rival} had a thing about dentists. In June ${rival} came in with no eyebrows and all the clear results on one sheet of paper, and put it on your desk without a word, slightly crooked. They’d never put anything down crooked before.`,
            energy: -20,
            rival: 55,
            spark: 14,
            did: ["wednesdays", "RIVAL"],
            next: ["n:wednesdays", 7],
          },
        ],
        trade: [
          "Cover them, for the big job",
          {
            say: `${rival} said yes. ${rival} would’ve said yes to anything. You did the big job very well. Nobody asked how you’d got it, and you’ve worked out what you’ll say.`,
            standing: 14,
            rival: -10,
            nod: true,
            spark: -20,
            did: ["traded", "RIVAL"],
          },
        ],
        tell: [
          `Mention it to ${boss}`,
          {
            say: `${boss} was very understanding, and gave ${rival} all the time in the world. ${rival} heard about it on a ward. They got better, somewhere else. You didn’t send a card, because you couldn’t think of what to put.`,
            standing: 5,
            spark: -26,
            mood: -12,
            did: ["told on", "RIVAL"],
            next: ["sued", 4],
            then: () => part(s, "rival", "moved"),
          },
        ],
      },
    }),
  },
  complaint: {
    odds: 0.6,
    yearly: 0.12,
    when: ({ bond }) => bond("rival") < 25,
    scene: ({ s, rival, boss, mate, liked }) => ({
      title: "An anonymous complaint",
      text: `Somebody has complained about you. It’s anonymous. It says you’re “abrasive before eleven”, and the word “regarding” is spelled the way only ${rival} spells it. ${boss} has to take it seriously, and is trying to.`,
      answers: {
        spell: [
          `Ask everybody to write the word “regarding”`,
          liked(55),
          {
            say: `You did it as a quiz, with a prize. ${rival} won a mug. ${boss} looked at the paper, and at the complaint, and at the mug. It says “Team Player”.`,
            standing: 6,
            rival: -10,
            mood: 14,
            did: ["quiz", "RIVAL"],
          },
          {
            say: `It turned out half the office spells it like that. So that’s eleven people who might think you’re abrasive.`,
            standing: -6,
            mood: -8,
          },
        ],
        nice: [
          "Be unbearably pleasant before eleven",
          {
            say: `“GOOD MORNING, ${rival.toUpperCase()}.” Every day, with your whole face. By the third week there was a second complaint, asking for the old one back.`,
            mood: 10,
            rival: -4,
            did: "good morning",
          },
        ],
        back: [
          "Write one back",
          50,
          {
            say: `You wrote eleven pages, with an index. ${rival} asked for a transfer. ${mate} asked to borrow the index.`,
            spark: -6,
            standing: -2,
            did: ["saw off", "RIVAL"],
            then: () => part(s, "rival", "moved"),
          },
          {
            say: `You wrote eleven pages. ${rival} had written twelve. You were both sent on a course, in the same car.`,
            standing: -8,
            rival: 8,
            did: "the course",
          },
        ],
      },
    }),
  },
  asleep: {
    odds: 0.45,
    yearly: 0.08,
    when: ({ w }) => w.served >= 2,
    scene: ({ boss, mate }) => ({
      title: "There’s a toothbrush by the kitchen sink",
      text: `You came in at six to find your keys, and ${boss} was asleep under the big table with a rolled-up coat. There’s a suitcase. There’s a very small Christmas tree. ${boss} opens one eye and says, “I’m doing an inventory.”`,
      answers: {
        home: [
          "Say you’ve got a sofa",
          {
            say: `${boss} had your sofa for five weeks, and cried at a programme about otters. You’ve never been able to be afraid of ${boss} since. You’ve never been able to ask for a rise, either.`,
            boss: 35,
            partner: -6,
            mood: 3,
            spark: 6,
            did: ["sofa", "BOSS"],
          },
        ],
        count: [
          "“Nine chairs,” you say, and find your keys",
          {
            say: `“Nine chairs,” said ${boss}, and wrote it down. There was a bacon roll on your desk every Friday from then on. It’s never been mentioned.`,
            boss: 18,
            mood: 6,
            did: ["inventory", "BOSS"],
          },
        ],
        tell: [
          `Tell ${mate}`,
          {
            say: `You told ${mate}, and only ${mate}. By ten somebody had put a chocolate on the big table, where a pillow would go. ${boss} worked it out from the chocolate.`,
            boss: -25,
            mate: 6,
            mood: -6,
            did: ["chocolate", "BOSS"],
          },
        ],
      },
    }),
  },
  matetop: {
    odds: 0.45,
    yearly: 0.07,
    when: ({ w, was }) => w.served >= 6 && !was,
    scene: ({ s, mate, boss, liked }) => ({
      title: `${mate} got it`,
      text: `${boss} has moved upstairs and ${mate} has the job. You went for a drink, and it was wonderful until ${mate} put the bill on expenses. “Nothing’s going to change,” ${mate} said. On Monday ${mate} is wearing a jacket.`,
      answers: {
        same: [
          "Act as if nothing’s changed",
          liked(50),
          {
            say: `You called ${mate} what you’ve always called ${mate}, in front of the directors. There was a pause. Then ${mate} called you yours. It’s a strange place to work now, and nobody wants to leave.`,
            mate: 12,
            spark: 8,
            standing: 6,
            did: ["mate:boss", "MATE"],
            then: () => promoteOver(s, "mate"),
          },
          {
            say: `You called ${mate} what you’ve always called ${mate}, in front of the directors. “Could we not?” said ${mate}. That was the end of it, really, though you both turned up for years.`,
            mate: -25,
            mood: -12,
            did: ["mate:boss", "MATE"],
            then: () => promoteOver(s, "mate"),
          },
        ],
        distance: [
          "Knock before you go in",
          {
            say: `You knocked. ${mate} looked up, and you both saw that it was going to be like this. ${mate} is fair to you. It’s awful.`,
            mate: -10,
            standing: 5,
            mood: -6,
            did: ["mate:boss", "MATE"],
            then: () => promoteOver(s, "mate"),
          },
        ],
      },
    }),
  },
  reference: {
    odds: 0.5,
    yearly: 0.1,
    when: ({ s, has }) => has("kid") && s.age - who(s, "kid")!.from >= 2,
    scene: ({ s, kid, bond: close, partner }) => ({
      title: `${kid} has an interview`,
      text: `${kid} is after a job at the best place there is, and has put you down as a referee. They’ve rung. They’d like to know about ${kid}’s “weaknesses”. ${
        close("kid") >= 55
          ? `The honest answer is that ${kid} is better than you, and you’d be lost without them.`
          : `${kid} hasn’t looked you in the eye for a year.`
      } ${partner ? `${partner} is` : "Everybody at the next desk is"} listening.`,
      answers: {
        praise: [
          "Tell them there aren’t any",
          {
            say: `You told them to take ${kid} and never let go. ${kid} went on the Friday, and got to the door, and came back for the mug. Your days have got longer and very quiet.`,
            spark: 8,
            mood: -5,
            did: ["sent off", kid],
            next: ["n:sentoff", 8],
            then: () => part(s, "kid", "moved"),
          },
        ],
        keep: [
          "“Punctuality,” you say, after a pause",
          {
            say: `It was the pause that did it. ${kid} didn’t get the job, and couldn’t think why. You bought ${kid} a coffee to cheer them up. They thanked you for being so kind.`,
            spark: -20,
            mood: -8,
            standing: 3,
            did: ["held on to", kid],
            next: ["framed", 5],
          },
        ],
      },
    }),
  },

  // These wait for somebody you let down.
  "cut-lunch": {
    forced: true,
    scene: ({ s, whom, boss }) => {
      const name = whom("cut", "Glenn");
      return {
        title: "The soup",
        text: `${name} has found out who wrote the list. ${name} hasn’t shouted. ${name} has just come to the canteen on the last day, sat down opposite you with a tray, and started eating soup. Neither of you has said anything for four minutes. People are leaving.`,
        answers: {
          sorry: [
            "“I should have told you”",
            {
              say: `“Yes,” said ${name}. Then they finished the soup, and yours. You’ve sent a birthday card every year. In the ninth year there was one back. It had soup on the front.`,
              mood: -8,
              spark: 8,
              did: "soup:sorry",
              then: () => part(s, "mate", "sacked"),
            },
          ],
          orders: [
            `“It was ${boss}, not me”`,
            {
              say: `“It had your fonts,” said ${name}. You’ve changed your fonts.`,
              mood: -14,
              spark: -10,
              did: "soup:fonts",
              then: () => part(s, "mate", "sacked"),
            },
          ],
        },
      };
    },
  },
  framed: {
    forced: true,
    scene: ({ s, whom, did, liked }) => {
      const key = ["te:framed", "sold out", "reported mate", "held on to"].find(
        did,
      );
      const name = whom(key ?? "", "Glenn");
      return {
        title: `${name} is across the table`,
        text: `It’s the biggest meeting of the year. The other side has sent its new director. It’s ${name}. ${name} has very good shoes now, and has read your file, and shakes your hand for slightly too long. “I’ve always wondered,” ${name} says, “whether you’d recognise me.”`,
        answers: {
          own: [
            "Tell the room what you did to them",
            {
              say: `You told the room. It took about a minute. ${name} looked at the table. “Shall we start?” ${name} said, and gave you a fair price, which is the worst thing anybody’s ever done to you.`,
              spark: 18,
              standing: -6,
              mood: 4,
              did: ["faced", name],
            },
          ],
          bluff: [
            "“Remind me?”",
            liked(35),
            {
              say: `${name} smiled, and said it’d come to you. It has come to you, most nights, at about four.`,
              mood: -8,
              stress: 2,
              did: ["bluffed", name],
            },
            {
              say: `${name} reminded you. There were slides. You lost the contract, the big meeting room and the ability to hear the word “remind”.`,
              standing: -20,
              mood: -14,
              did: ["bluffed", name],
            },
          ],
          run: [
            "Hand in your notice in the toilets",
            {
              say: `You wrote it on a paper towel. ${name} was at the next sink when you came out, and passed you another one, to dry your hands.`,
              out: "quit",
              mood: -8,
              did: ["fled", name],
            },
          ],
        },
      };
    },
  },
  sued: {
    forced: true,
    scene: ({ whom, did, able }) => {
      const key = ["tr:hushed", "corlett silent", "did for", "told on"].find(
        did,
      );
      const name = whom(key ?? "", "Glenn");
      return {
        title: "You’ve been served",
        text: `A man with a clipboard asked if you were you, and you said yes, like an idiot. ${name} is suing. It’s all in there, with dates. Reading it’s like reading a very good review of somebody you wouldn’t want to meet.`,
        answers: {
          settle: [
            "Settle, and say it was true",
            {
              say: `You paid ${name}, and signed a page that said it had all happened. ${name} framed it. You’ve seen it. It’s in the hall, next to a child’s drawing of a horse.`,
              cash: -9000,
              spark: 12,
              mood: -4,
              did: ["settled", name],
            },
          ],
          fight: [
            "Fight it",
            able(40),
            {
              say: `You won. ${name}’s lawyer patted ${name} on the back. You went out by the same door, and there was only one taxi, and you both stood there.`,
              cash: -3000,
              spark: -14,
              mood: -10,
              did: ["beat in court", name],
            },
            {
              say: `You lost. The judge used the word “relish”. It was in the paper, with the photo from your lanyard.`,
              cash: -18000,
              standing: -20,
              spark: -4,
              mood: -14,
              did: ["lost to", name],
            },
          ],
        },
      };
    },
  },
  owes: {
    odds: 0.8,
    yearly: 0.12,
    when: ({ w, s }) =>
      w.people.some(
        (p) => p.role === "boss" && p.now === "behind" && s.age - p.from >= 8,
      ) && s.rank >= 1,
    scene: ({ s, w, mate }) => {
      const old = w.people.find(
        (p) => p.role === "boss" && p.now === "behind",
      )!;
      const name = first(old.name);
      return {
        title: "A familiar signature",
        text: `There’s a pile of forty applications, and one of them is from ${name}, who was your boss, once. ${name} has left ten years off the dates and spelled “enthusiastic” wrong. ${
          old.bond < 40
            ? "You remember being shouted at about a fork."
            : `You remember ${name} driving you home in the snow.`
        } ${mate} doesn’t know who it is, and has put it in the no pile.`,
        answers: {
          hire: [
            "Take it out of the no pile",
            {
              say: `${name} started on the Monday, and had bought a new pen. They called you by your surname until you asked them to stop. They’re very good. They were always very good. You hadn’t been in a position to notice.`,
              spark: 8,
              standing: 3,
              did: ["hired back", name],
            },
          ],
          interview: [
            "Interview them. Ask about the gap",
            {
              say: `You asked where they saw themselves in five years. ${name} looked at you for a long while. “About here,” ${name} said. You’d looked forward to it for weeks, and it lasted nine minutes.`,
              mood: -6,
              spark: -6,
              did: ["interviewed", name],
            },
          ],
          leave: [
            "Leave it where it is",
            {
              say: `You left it. You signed the letter yourself. You’d learned the letter from ${name}.`,
              mood: -5,
              did: ["turned down", name],
            },
          ],
        },
      };
    },
  },
};
// The name a new arrival will have, before they’re taken on.
function peek(s: Parameters<typeof hire>[0], role: "kid" | "boss" = "kid") {
  const copy = structuredClone(s);
  if (role === "boss") part(copy, "boss", "moved");
  return role === "boss" ? who(copy, "boss")!.name : hire(copy, "kid").name;
}
