import type { Life } from "../life";
import { current as overseas } from "../abroad/state";
import { cast as crew } from "../crime/state";
import { spouse } from "../relationships/friendWedding";
import { money } from "../relationships/shared";
import type { Story } from "./events";
import { trades } from "./people";
import {
  begin,
  cast,
  deed,
  did,
  due,
  engage,
  face,
  faces,
  lost,
  parentOf,
  part,
  past,
  percent,
  portrait,
  since,
  so,
  take,
  wed,
  wins,
  mixed,
} from "./state";

const single = (s: Life) => !s.dating;
const alone = (s: Life) => single(s) && faces(s).length > 0;
const does = (s: Life, id: string) => trades[portrait(s, id).trade][0];
const visaFee = 12000;
// Somebody who has married your friend isn’t on the app.
const matchable = (s: Life, m: ReturnType<typeof past>[number]) =>
  m.how !== "died" &&
  m.nature !== "grip" &&
  !(mixed(s) && m.name === spouse(s));

export const singleStories: Record<string, Story> = {
  awful: {
    odds: 0.7,
    yearly: 0.28,
    style: ["romantic", "serial"],
    when: (s) => alone(s) && s.age < 60,
    scene: (s) => {
      const p = face(s);
      return {
        title: "It could only have gone worse with a fire",
        text: `${p.name} ${does(s, p.id)} and has a cold. You called ${p.name} by your cousin’s name. ${p.name} sneezed on the bread, then you both reached for it. Now there’s a small fire, in the menu, from the candle.`,
        answers: {
          again: [
            "Say, “Same time next week?”",
            () => {
              take(s, p, 40);
              so(
                s,
                { cheer: 12, hope: 8, deed: "awful", name: p.name },
                `${p.name} laughed so hard that the waiter came over with water, which was for the menu. You’re seeing ${p.name} again. It can’t go worse, and you’ve both said so out loud.`,
              );
            },
          ],
          kitchen: [
            "Leave through the kitchen",
            () =>
              so(
                s,
                { cheer: 3, hope: -3, deed: "fled", name: p.name },
                `You went out past the dishwashers. One of them opened the door for you without being asked. ${p.name} was already in the alley, unlocking a bike. You nodded to each other like spies.`,
              ),
          ],
          pay: [
            "Pay for the menu and go home",
            () =>
              so(
                s,
                { cheer: -4, cash: -30, hope: -4 },
                `You paid $30 for a burned menu and walked home with somebody else’s sneeze on your sleeve. You kept the menu. It’s got a good font.`,
              ),
          ],
        },
      };
    },
  },
  setup: {
    odds: 0.65,
    yearly: 0.2,
    when: alone,
    scene: (s) => {
      const p = face(s, 1);
      const { pal } = cast(s);
      return {
        title: "You two have so much in common",
        text: `${pal} has set you up with ${p.name}, who ${does(s, p.id)}. By the soup you’ve worked out what you have in common. It’s ${pal}. ${pal} owes both of you money.`,
        answers: {
          team: [
            `Go round to ${pal}’s together and ask for it`,
            () => {
              take(s, p, 42);
              so(
                s,
                { cheer: 10, cash: 200, hope: 6 },
                `${pal} opened the door, saw you both and said, “It worked, then.” You got $200 back. ${p.name} held your hand on the stairs, to look like more of a threat.`,
              );
            },
          ],
          soup: [
            "Finish the soup and shake hands",
            () =>
              so(
                s,
                { cheer: 2 },
                `You and ${p.name} agreed that it had been a lovely soup. You wave to each other at the lights now.`,
              ),
          ],
          never: [
            `Ban ${pal} from ever doing this again`,
            () =>
              so(
                s,
                { cheer: 4, hope: -2 },
                `${pal} promised. ${pal} has crossed a name off a list and you saw how long the list was.`,
              ),
          ],
        },
      };
    },
  },
  table9: {
    odds: 0.6,
    yearly: 0.16,
    style: ["single"],
    when: (s) => alone(s) && s.age >= 24 && s.age < 65,
    scene: (s) => {
      const p = face(s, 2);
      const { aunt } = cast(s);
      return {
        title: "Table nine",
        text: `At every wedding there’s a table by the toilets for people who came by themselves. You’re at it, with ${aunt}, a vicar, a boy of six and ${p.name}, who’s here with the band. “Your turn next,” says ${aunt}. ${aunt} has said it to the vicar as well.`,
        answers: {
          band: [
            `Help ${p.name} carry the drums out`,
            () => {
              take(s, p, 45);
              so(
                s,
                { cheer: 9, tire: 10, hope: 6 },
                `It was four trips. On the third, ${p.name} put down a cymbal and kissed you beside the bins. The cymbal fell over. It was the only thing that applauded.`,
              );
            },
          ],
          boy: [
            "Dance with the boy of six",
            () =>
              so(
                s,
                { cheer: 8, shape: 2 },
                "He stood on your shoes and gave you directions. He’s the best partner you’ve had in years. He left at nine, with his mother.",
              ),
          ],
          toast: [
            "Give a toast on behalf of table nine",
            () =>
              so(
                s,
                { cheer: 7, talk: 3, deed: "table nine" },
                `You toasted everyone who’d driven themselves. The vicar banged the table. “I’ve been married twice,” said ${aunt}, “and I didn’t enjoy either.” By midnight people were asking if there was room at nine.`,
              ),
          ],
        },
      };
    },
  },
  pact: {
    odds: 0.45,
    yearly: 0.25,
    when: (s) => alone(s) && s.age >= 33 && s.age <= 43,
    scene: (s) => {
      const p = face(s, 3);
      return {
        title: "You shook on it",
        text: `When you were both twenty-two, you and ${p.name} shook hands on a roof. If you were both single at this age, you’d marry each other and get a dog. ${p.name} ${does(s, p.id)} now. ${p.name} is on your step with a bottle and the original napkin. “It’s signed,” ${p.name} says.`,
        answers: {
          honour: [
            "Honour the napkin · you’ll be engaged",
            () => {
              take(s, p, 60, { strain: 15 });
              s.people.peer.trust = 65;
              engage(s);
              so(
                s,
                { cheer: 14, hope: 12, deed: "pact", name: p.name },
                `You said yes, for a joke, and neither of you laughed. You’re engaged to ${p.name}. You’ve known ${p.name} for half your life and have no idea how ${p.name} sleeps.`,
              );
            },
          ],
          amend: [
            "Renegotiate. Five more years",
            () =>
              so(
                s,
                { cheer: 6, due: "napkin" },
                `You crossed out the number and wrote a bigger one. ${p.name} initialled it. You drank the bottle on the step and were both a bit relieved, and one of you was a bit something else.`,
              ),
          ],
          burn: [
            `Tell ${p.name} you’d forgotten all about it`,
            () =>
              so(
                s,
                { cheer: -5, hope: -4, deed: "napkin burned", name: p.name },
                `You said you’d forgotten. ${p.name} said, “God, me too, I only found it moving house.” ${p.name} hasn’t moved house in nine years.`,
              ),
          ],
        },
      };
    },
  },
  napkin: {
    forced: true,
    when: alone,
    scene: (s) => {
      const p = face(s, 3);
      return {
        title: "The amended napkin",
        text: `${p.name} rang to say the clause is up early. There’s somebody at work. “I’m not asking you to do anything,” ${p.name} says. “I’m just reading you the contract.”`,
        answers: {
          go: [
            "Get in the car",
            () => {
              take(s, p, 62, { strain: 12 });
              so(
                s,
                { cheer: 16, hope: 15, deed: "pact", name: p.name },
                `You drove for two hours in your slippers. ${p.name} was on the kerb, holding the napkin and trying to look as if they often stood there.`,
              );
            },
          ],
          bless: [
            "Say you hope they’re happy",
            () => {
              deed(s, "passed", p.name);
              so(
                s,
                { cheer: -8, hope: -6 },
                `You said it well. ${p.name} said thank you. Neither of you hung up for a while, and then one of you did.`,
              );
            },
          ],
        },
      };
    },
  },
  gotaway: {
    odds: 0.8,
    yearly: 0.2,
    style: ["romantic", "true"],
    when: (s) =>
      since(s, "passed") >= 3 &&
      s.age < 75 &&
      // It’s about somebody you never went out with.
      !past(s).some((m) => m.name === did(s, "passed")!.name),
    scene: (s) => {
      const name = did(s, "passed")!.name!;
      const odds = percent(14 + begin(s).hope / 8);
      return {
        title: "And we ask you to join us",
        text: `The invitation is cream, with a raised edge. ${name} is getting married on the fourteenth. You said no to ${name} once. You’ve thought of eleven better ways to say yes. There’s a line on the card for dietary requirements.`,
        answers: {
          object: [
            s.dating
              ? null
              : `Go, and stand up when they ask if anyone objects · ${odds}%`,
            () => {
              if (wins(s, "gotaway", odds) && faces(s).length) {
                const p = faces(s).find((x) => x.name === name) ?? {
                  ...face(s, 3),
                  name,
                };
                take(s, p, 70, { strain: 20 });
                so(
                  s,
                  { cheer: 25, hope: 25, talk: 25, deed: "objected", name },
                  `You stood up. Two hundred people turned round. ${name} looked at you, said, “Oh, thank God,” and came down the aisle the wrong way. You got the night bus. ${name} was still wearing the flowers.`,
                );
              } else
                so(
                  s,
                  {
                    cheer: -22,
                    hope: -18,
                    talk: 25,
                    deed: "objected badly",
                    name,
                  },
                  `You stood up. ${name} said, “Sit down,” quite gently. Somebody’s uncle held your elbow all the way to the car park. It’s on the video. They kept it in.`,
                );
            },
          ],
          kind: [
            "Go, sit at the back and mean it",
            () =>
              so(
                s,
                { cheer: 4, hope: 6, deed: "let go", name },
                `You sat at the back. ${name} looked happier than you’d have made them, and you were nearly sure of that by the cake.`,
              ),
          ],
          card: [
            "Write “no nuts” on the card and don’t go",
            () =>
              so(
                s,
                { cheer: -6, deed: "no nuts", name },
                `You stayed in on the fourteenth. You’re not allergic to nuts. They saved you a special meal and somebody had to sit beside it.`,
              ),
          ],
        },
      };
    },
  },
  palslove: {
    odds: 0.4,
    yearly: 0.12,
    style: ["breaker", "romantic"],
    when: (s) => faces(s).length > 0 && s.age >= 22 && s.age < 60,
    scene: (s) => {
      const { pal } = cast(s);
      const p = face(s, 4);
      const now = s.dating ? s.people.peer.name : "";
      return {
        title: `${pal}’s ${p.name}`,
        text: `${pal} has been with ${p.name} for two years and has never once laughed at the right part of ${p.name}’s stories. You have. Tonight ${pal} has gone up to bed, and there’s one inch of wine and a very loud clock.`,
        answers: {
          tell: [
            now
              ? `Say it out loud · ends things with ${now} and ${pal}`
              : `Say it out loud · you’ll lose ${pal} either way`,
            () => {
              if (now)
                part(
                  s,
                  `You told ${now} there was somebody else, and whose somebody else it was. ${now} rang ${pal} before you’d found your coat.`,
                  "left",
                );
              deed(s, "stole", p.name);
              if (wins(s, "palslove", 55)) {
                take(s, p, 65, { strain: 30 });
                so(
                  s,
                  { cheer: 12, talk: 18, hope: 8 },
                  `${p.name} had been waiting two years for somebody to say it. You left together at four in the morning, carrying your shoes. ${pal} has asked for the casserole dish back, through a third party.`,
                );
              } else
                so(
                  s,
                  { cheer: -18, talk: 18, hope: -12 },
                  `“Oh, no,” said ${p.name}, and then, “Oh, love, no.” ${p.name} told ${pal} at breakfast. You’ve lost the two people you’d normally ring about it.`,
                );
            },
          ],
          home: [
            "Drink the inch of wine and get your coat",
            () =>
              so(
                s,
                { cheer: -6, deed: "kept quiet", name: p.name },
                `You went home. You held the rings at the wedding. You gave a speech about luck and everybody said how much you’d meant it.`,
              ),
          ],
          distance: [
            `Tell ${pal} you’re busy on Fridays now`,
            () =>
              so(
                s,
                { cheer: -3 },
                `You took up an evening class to make it true. You can now upholster a chair. ${pal} asks what they did wrong, and there’s no way to answer.`,
              ),
          ],
        },
      };
    },
  },
  other: {
    odds: 0.5,
    yearly: 0.14,
    style: ["breaker", "digger"],
    when: (s) => alone(s) && s.age >= 21 && s.age < 62,
    scene: (s) => {
      const p = face(s, 5);
      return {
        title: "A white line on the finger",
        text: `You’ve been seeing ${p.name} for five months. ${p.name} never has weekends. Today ${p.name} reached for the salt, and there was a white line where a ring goes. “It’s basically over,” says ${p.name}. “It’s complicated.” It isn’t very.`,
        answers: {
          stay: [
            "Keep seeing them on weekdays",
            () => {
              due(s, "otherend");
              so(
                s,
                { cheer: 3, talk: 8, hope: -6, deed: "other", name: p.name },
                `You said you understood. You’ve got a whole life now that happens between five and seven, with the curtains shut.`,
              );
            },
          ],
          ring: [
            "Ring the house and ask who answers",
            () =>
              so(
                s,
                { cheer: -4, hope: 2, deed: "told the spouse", name: p.name },
                `A voice said hello. You told it everything, with dates. “Thank you,” the voice said. “You’re the third. You’re much the politest.”`,
              ),
          ],
          end: [
            "Finish your chips and go",
            () =>
              so(
                s,
                { cheer: -7, hope: -3 },
                `You finished your chips first. You’d paid for them. ${p.name} texted on the Saturday, which had never happened before, and you didn’t reply.`,
              ),
          ],
        },
      };
    },
  },
  otherend: {
    forced: true,
    when: (s) => alone(s) && !!did(s, "other"),
    scene: (s) => {
      const name = did(s, "other")!.name!;
      return {
        title: "After Christmas, definitely",
        text: `It’s been a year. ${name} was going to say something in spring, then after the exams, then after the operation. You know the name of the dog. You’ve seen it once, from a parked car.`,
        answers: {
          door: [
            "Knock on the front door · 30% chance they choose you",
            () => {
              if (wins(s, "otherend", 30)) {
                take(s, { ...face(s, 5), name }, 60, { strain: 40 });
                so(
                  s,
                  { cheer: 6, talk: 15, deed: "homewrecker", name },
                  `${name} came to the door, looked behind them, looked at you and went to get a bag. You’ve got what you wanted. It’s standing in your hall asking where the towels are.`,
                );
              } else
                so(
                  s,
                  { cheer: -20, hope: -15, talk: 12 },
                  `${name} came to the door and said, “Can I help you?” You said you were collecting for lifeboats. You were given two dollars. The dog wagged at you.`,
                );
            },
          ],
          stop: [
            "Stop. Don’t explain",
            () =>
              so(
                s,
                { cheer: -6, hope: 8, deed: "walked", name },
                `You stopped. It took ${name} three weeks to notice, because of half-term. You got your weekends back, and then you had to find out what to do with them.`,
              ),
          ],
          more: [
            "Give it one more year",
            () => {
              const l = begin(s);
              l.due = l.due.filter((k) => k !== "otherend");
              so(
                s,
                { cheer: -12, hope: -20, deed: "waited", name },
                `You gave it one more year. Then you saw the four of them at the airport, with matching luggage. The luggage was new.`,
              );
            },
          ],
        },
      };
    },
  },
  visa: {
    odds: 0.35,
    yearly: 0.14,
    style: ["digger"],
    // Somebody who needs papers wants a person who’s got some.
    when: (s) => alone(s) && s.age >= 21 && s.age < 58 && !overseas(s),
    scene: (s) => {
      const p = face(s, 6);
      return {
        title: "Purely administrative",
        text: `${p.name} ${does(s, p.id)}, has been here for eight years and has eleven weeks left. ${p.name} has made a folder with tabs. There’s ${money(visaFee)} in it for you, a questionnaire about toothpaste and a photo of the two of you on a beach you’ve never been to. It’s against the law, and ${p.name} has a tab for that as well.`,
        answers: {
          marry: [
            `Marry ${p.name} for ${money(visaFee)} · an inspector will call`,
            () => {
              take(s, p, 40, { strain: 35 });
              wed(s);
              due(s, "inspector");
              so(
                s,
                { cash: visaFee, cheer: 4, deed: "visa", name: p.name },
                `You married ${p.name} on a Wednesday, in front of two people from the car park. You kissed on the third try. ${p.name} takes the left side, for the inspector.`,
              );
            },
          ],
          free: [
            `Say you’ll do it for nothing, because it’s ${p.name}`,
            () => {
              take(s, p, 55, { strain: 20 });
              wed(s);
              due(s, "inspector");
              so(
                s,
                { cheer: 8, hope: 8, deed: "visa", name: p.name },
                `${p.name} looked at you over the folder for some time and wrote something down. You found out years later what it was. It said, “Oh no.”`,
              );
            },
          ],
          no: [
            "Help with the forms instead",
            () =>
              so(
                s,
                { cheer: 3, tire: 10 },
                `You spent six Sundays on the honest version. It worked, in the eleventh week, by four votes to three. ${p.name} sends a card every year on the date of the letter.`,
              ),
          ],
        },
      };
    },
  },
  inspector: {
    forced: true,
    when: (s) => s.dating && did(s, "visa")?.name === s.people.peer.name,
    scene: (s) => {
      const q = s.people.peer.name;
      const odds = percent(30 + s.people.peer.closeness * 0.6);
      return {
        title: "What colour is their toothbrush?",
        text: `The inspector has a nice cardigan and has looked in the bathroom. You’re in the kitchen. ${q} is in the bedroom with a second cardigan. “Just some easy ones,” says yours. “What does your partner do when they can’t sleep?”`,
        answers: {
          know: [
            `Answer. You find that you know · ${odds}%`,
            () => {
              if (wins(s, "inspector", odds))
                so(
                  s,
                  { cheer: 15, close: 18, strain: -15, deed: "passed visa" },
                  `“They get up and check the door, then they stand by the window and hum.” The inspector closed the file. That night you heard humming, and got up too. It hasn’t been administrative since.`,
                );
              else {
                const back = Math.min(Math.max(0, s.cash), 6000);
                part(
                  s,
                  `You said ${q} read a book. In the bedroom, ${q} was saying they’d never had trouble sleeping. ${q} was on a plane by the end of the month.`,
                  "ended",
                );
                so(
                  s,
                  { cash: -back, cheer: -18, hope: -8, deed: "failed visa" },
                  `The fine was ${money(back)}. The inspector said the cardigan was a gift, when you asked, for something to say.`,
                );
              }
            },
          ],
          truth: [
            "Tell the inspector the truth",
            () => {
              part(
                s,
                `You told the inspector. ${q} heard it through the wall and came in to shake hands with everybody.`,
                "ended",
              );
              so(
                s,
                { cheer: -10, deed: "failed visa" },
                `You got a warning and ${q} got two weeks. ${q} left you the folder. The last tab said, “If it turns real.” It was empty. It had just been labelled.`,
              );
            },
          ],
        },
      };
    },
  },
  out: {
    odds: 0.16,
    yearly: 0.14,
    when: (s) => s.age >= 34 && s.age < 74 && faces(s).length > 0,
    // Written so it fits whoever the player is.
    scene: (s) => {
      const p = face(s, 6);
      const now = s.dating ? s.people.peer.name : "";
      const { pal } = cast(s);
      return {
        title: "The answer to a question from school",
        text: `You’re ${s.age}. You were watching ${p.name} wipe down a bench at pottery, thinking about nothing, and you understood something about yourself. It goes back years. It explains a poster, a summer and most of a decade. You’ve only ever brought home the sort of person everybody expected. ${p.name} isn’t that sort.`,
        answers: {
          tell: [
            now ? `Tell ${now} first · it will end things` : `Tell ${pal}`,
            () => {
              deed(s, "came out");
              if (now) {
                const kind = s.people.peer.trust >= 45;
                part(
                  s,
                  kind
                    ? `You told ${now} at the kitchen table. ${now} held both your hands and cried, and then said, “The poster,” and you both laughed until it was awful again. ${now} is still who you’d ring in a fire.`
                    : `You told ${now} at the kitchen table. ${now} asked how long you’d known, and didn’t believe that it was since Thursday.`,
                  "left",
                );
                so(
                  s,
                  { cheer: kind ? 10 : -4, hope: 20 },
                  "You’ve started again, late, with the good saucepan. Some mornings you wake up and feel the size of it, like a room with the furniture taken out.",
                );
              } else
                so(
                  s,
                  { cheer: 20, hope: 25 },
                  `“I know,” said ${pal}. “I’ve known since the poster. I was being polite.” You sat down on the kerb. ${pal} sat down too. It was a bit cold and you were both extremely happy.`,
                );
            },
          ],
          ask: [
            now ? null : `Ask ${p.name} for a drink`,
            () => {
              take(s, p, 52, { strain: 10 });
              so(
                s,
                { cheer: 24, hope: 28, deed: "came out" },
                `${p.name} said, “I wondered when you’d notice.” You held hands on the main street, in daylight, at ${s.age}. Nobody looked. You’d been so ready for them to look.`,
              );
            },
          ],
          wait: [
            "Keep it to yourself, for now",
            () =>
              so(
                s,
                { cheer: -6, hope: -4 },
                "You told the kiln. You’ve still got it, whole, whenever you want it. It isn’t a bill. It hasn’t got a date on it.",
              ),
          ],
        },
      };
    },
  },
  widowed: {
    soon: true,
    odds: 0.9,
    yearly: 0.4,
    when: (s) =>
      single(s) && !!lost(s) && s.age - lost(s)!.to! >= 1 && !!face(s),
    scene: (s) => {
      const old = lost(s)!;
      const p = face(s, 1);
      const wore = old.wed !== undefined;
      return {
        title: "Two menus, please",
        text: `It’s the first time since ${old.name} died. ${p.name} lost somebody too, and picked a place with no candles, which was thoughtful. You’ve ordered what ${old.name} always had. You didn’t notice until it came.${wore ? " You’re still wearing the ring, and so is " + p.name + "." : ""}`,
        answers: {
          talk: [
            `Talk about ${old.name} all evening`,
            () => {
              take(s, p, 50, { strain: 12 });
              so(
                s,
                { cheer: 14, hope: 18, deed: "widow’s date", name: p.name },
                `You talked about ${old.name} until they put the chairs up. ${p.name} talked about somebody called Des, who’d whistled. “Next week we’ll talk about us,” said ${p.name}. You’d like there to be a next week.`,
              );
            },
          ],
          pudding: [
            "Get through to pudding, then go home",
            () =>
              so(
                s,
                { cheer: 4, hope: 10 },
                `You got through to pudding. In the taxi you told ${old.name} all about it, in your head, and ${old.name} asked what the pudding was.`,
              ),
          ],
          leave: [
            "Say you’re sorry, you thought you could",
            () =>
              so(
                s,
                { cheer: -4, hope: 3 },
                `${p.name} said not to be sorry, and had them put your dinner in a box. There was a note on the lid with a phone number and the words “no hurry, honestly”.`,
              ),
          ],
        },
      };
    },
  },
  ring: {
    odds: 0.6,
    yearly: 0.2,
    when: (s) => single(s) && past(s).some((m) => m.wed !== undefined),
    scene: (s) => {
      const m = past(s)
        .filter((x) => x.wed !== undefined)
        .at(-1)!;
      return {
        title: "In the drawer with the batteries",
        text: `You were looking for a battery and found the ring. It was in with the takeaway menus and a key to nothing. ${m.how === "died" ? `It still has the scratch from when ${m.name} shut it in the car door.` : `It cost ${m.name} two months’ pay, or so ${m.name} said, more than once.`} It still fits. You checked.`,
        answers: {
          sell: [
            "Sell it · $900",
            () =>
              so(
                s,
                { cash: 900, cheer: 5, hope: 6 },
                `The jeweller weighed it. That was the part that got you. You spent some of the $900 on a very good coat and called it ${m.name} for a week.`,
              ),
          ],
          sea: [
            "Throw it off the ferry",
            () =>
              so(
                s,
                { cheer: 8, hope: 9, deed: "ring" },
                `You threw it off the back of the ferry. It bounced off the rail and into a child’s hood. There was a conversation. The second throw was better.`,
              ),
          ],
          keep: [
            m.how === "died"
              ? "Put it on a chain"
              : "Put it back in the drawer",
            () =>
              so(
                s,
                { cheer: 2, hope: m.how === "died" ? 5 : -5 },
                m.how === "died"
                  ? `You wear it on a chain now, inside your shirt. It’s cold for the first minute each morning, and then it isn’t.`
                  : `You put it back with the batteries. You’ll find it again in about four years. You know that about yourself.`,
              ),
          ],
        },
      };
    },
  },
  settle: {
    odds: 0.7,
    yearly: 0.22,
    style: ["single"],
    when: (s) =>
      single(s) && s.age >= 27 && s.age < 60 && !!parentOf(s) && !overseas(s),
    scene: (s) => {
      const mum = s.people[parentOf(s)!].name;
      const { aunt } = cast(s);
      return {
        title: "Nobody’s getting any younger",
        text: `Sunday lunch, eight people. ${mum} asks if you’re seeing anybody, in the voice other families use for test results. ${aunt} puts down a fork. Somebody turns the gravy so the handle faces you.`,
        answers: {
          happy: [
            "Say you’re happy, and pass the gravy",
            () =>
              so(
                s,
                { cheer: 6, hope: 2, deed: "said so" },
                `“I’m happy,” you said. It went quiet while they checked. ${mum} rang later and said, “Were you being brave?” You said no. You’d been being honest. It took a second call.`,
              ),
          ],
          invent: [
            "Invent somebody · due home at Easter",
            () => {
              due(s, "easter");
              so(
                s,
                { cheer: 4, deed: "invented", name: "Florian" },
                `You’re seeing an architect called Florian. He came out of your mouth complete, with a boat. ${mum} has told the butcher. They’d love to meet him at Easter.`,
              );
            },
          ],
          bite: [
            `Ask ${aunt} how the divorce is going`,
            () => {
              const id = parentOf(s)!;
              s.people[id].closeness = Math.max(0, s.people[id].closeness - 5);
              so(
                s,
                { cheer: 5, talk: 3 },
                `${aunt} told you. It took until the cheese. Nobody has asked you anything about your life since, which has turned out to be a bit lonely.`,
              );
            },
          ],
        },
      };
    },
  },
  easter: {
    forced: true,
    when: (s) => alone(s) && !!parentOf(s) && !overseas(s),
    scene: (s) => {
      const p = face(s, 2);
      const mum = s.people[parentOf(s)!].name;
      return {
        title: "Florian, at last",
        text: `It’s Easter. There’s a place set for Florian, with a name card. ${p.name} ${does(s, p.id)}, owes you a favour and is standing on your parents’ step in a borrowed jacket, asking you what sort of boat it is.`,
        answers: {
          act: [
            `Go in with ${p.name} as Florian`,
            () => {
              if (wins(s, "easter", 60)) {
                take(s, p, 52, { strain: 15 });
                so(
                  s,
                  { cheer: 14, hope: 10, deed: "florian", name: p.name },
                  `${p.name} was magnificent. ${p.name} cried about the boat. On the drive home neither of you took the hand away, and there was nobody left to convince. Your family still says Florian.`,
                );
              } else
                so(
                  s,
                  { cheer: -6, talk: 5 },
                  `It fell apart at “So, load-bearing walls.” ${mum} took the name card and put it in the bin without looking at you. ${p.name} stayed for the lamb.`,
                );
            },
          ],
          kill: [
            "Announce that Florian was lost at sea",
            () =>
              so(
                s,
                { cheer: 3, deed: "widowed Florian" },
                `You said the boat had gone down. ${mum} held you for a long time. There was a collection. You gave it to the lifeboats, and you’ve got to look sad every Easter now.`,
              ),
          ],
          truth: [
            "Tell them",
            () =>
              so(
                s,
                { cheer: 4, hope: 6 },
                `You told them. ${mum} looked at the name card. “I liked him,” ${mum} said. “I like you better. You could have just come.”`,
              ),
          ],
        },
      };
    },
  },
  scam: {
    odds: 0.4,
    yearly: 0.12,
    style: ["romantic"],
    when: (s) => single(s) && s.age >= 30 && s.cash >= 6000,
    scene: (s) => {
      const loss = Math.min(18000, Math.floor(s.cash / 3 / 100) * 100);
      return {
        title: "Good morning beautiful soul",
        text: `Christian is a widowed engineer on an oil rig. He’s written to you every morning for seven months. He remembered your operation. He’s never been able to make the camera work. Now there’s a problem with a crane, and he needs ${money(loss)} until Friday.`,
        answers: {
          send: [
            `Send ${money(loss)}`,
            () =>
              so(
                s,
                { cash: -loss, cheer: -22, hope: -25, deed: "fooled" },
                `The crane was very expensive and then so was the helicopter. The bank explained it to you in a small room with tissues in it. What you miss is the good mornings.`,
              ),
          ],
          camera: [
            "Say you’ll send it when you’ve seen his face",
            () =>
              so(
                s,
                { cheer: -8, hope: -6 },
                `The camera came on for two seconds. It was a boy of about twenty in a room full of boys. You both looked at each other. “Sorry,” he typed. It was the first thing he’d written that sounded like him.`,
              ),
          ],
          crane: [
            "Tell him you’re also stuck under a crane",
            () =>
              so(
                s,
                { cheer: 12, hope: 2, deed: "out-craned" },
                `You kept him going for five weeks. You needed gift cards. He sent one. It was for a sandwich shop, and it worked.`,
              ),
          ],
        },
      };
    },
  },
  algorithm: {
    odds: 0.5,
    yearly: 0.16,
    style: ["serial"],
    when: (s) =>
      single(s) && s.age < 65 && past(s).some((m) => matchable(s, m)),
    scene: (s) => {
      const m = past(s)
        .filter((x) => matchable(s, x))
        .at(-1)!;
      const l = begin(s);
      return {
        title: "Ninety-eight per cent",
        text: `The app has asked you two hundred questions, including one about soup. It’s found your perfect match. It’s ${m.name}. You were together ${Math.max(1, m.to! - m.since) === 1 ? "a year" : m.to! - m.since + " years"}, and it ended badly enough for two sets of cutlery. ${m.name} has put “good listener”.`,
        answers: {
          wave: [
            "Press the wave",
            () =>
              so(
                s,
                { cheer: 6, hope: 5, deed: "waved", name: m.name },
                `${m.name} waved back. “Two hundred questions,” ${m.name} wrote, “and it didn’t ask the one about loading a dishwasher.” You talked until two and left it at that. You’ve still got ninety-eight per cent.`,
              ),
          ],
          report: [
            "Report the profile as misleading",
            () =>
              so(
                s,
                { cheer: 7, talk: 4 },
                `You reported “good listener”. The app wrote back to thank you for keeping the community safe. ${m.name} has changed it to “listener”.`,
              ),
          ],
          delete: [
            "Delete the app and go outside",
            () => {
              l.tried = s.age;
              so(
                s,
                { cheer: 5, hope: 4, shape: 2 },
                `You deleted it and went for a walk. You smiled at nine people. One of them asked if you were all right.`,
              );
            },
          ],
        },
      };
    },
  },
  nightbus: {
    odds: 0.6,
    yearly: 0.14,
    style: ["single", "serial"],
    when: (s) => alone(s) && s.age >= 25,
    scene: (s) => {
      const p = face(s, 3);
      return {
        title: "The seat by the engine",
        text: `The night bus broke down outside a town with one light. Everyone else has gone to sleep. ${p.name} ${does(s, p.id)}, has half a pie and is a very good talker. It’s five hours until the other bus. ${p.name} lives nine hundred kilometres from you.`,
        answers: {
          talk: [
            "Talk until the other bus comes, and swap no numbers",
            () =>
              so(
                s,
                { cheer: 12, hope: 6, deed: "night bus", name: p.name },
                `You told ${p.name} things you haven’t told anybody. At dawn you shook hands like people who’d signed something. You think about that pie at odd times, and it’s never sad.`,
              ),
          ],
          number: [
            "Write your number on the pie box",
            () => {
              take(s, p, 45, { strain: 30 });
              so(
                s,
                { cheer: 10, hope: 8 },
                `${p.name} rang before the bus had reached the ring road. Nine hundred kilometres turns out to be one long film and a sandwich. ${p.name} moved in the autumn, with one bag and the box.`,
              );
            },
          ],
          sleep: [
            "Eat the pie and go to sleep",
            () =>
              so(
                s,
                { cheer: 4 },
                `It was steak and onion. You slept on your coat until six and woke up owing somebody a pie.`,
              ),
          ],
        },
      };
    },
  },
  penpal: {
    place: "inside",
    odds: 0.6,
    yearly: 0.4,
    when: (s) => alone(s) && s.age < 70,
    scene: (s) => {
      const p = face(s, 4);
      return {
        title: "Opened by the censor",
        text: `Somebody called ${p.name} has written to you. It’s four pages, about nothing: a hedge, a bus driver, a row about marmalade. ${p.name} got your name from a list. ${crew(s).cell} says they’re all mad or all lonely. “Which are you?” ${p.name} has written at the end. “I’m the second one.”`,
        answers: {
          write: [
            "Write back, and tell the truth",
            () => {
              due(s, "gate");
              so(
                s,
                { cheer: 12, hope: 10, deed: "penpal", name: p.name },
                `You wrote back. You’ve had a letter every Tuesday since. You know that hedge better than any place you’ve lived.`,
              );
            },
          ],
          charm: [
            "Write back, and ask for money for the canteen",
            () =>
              so(
                s,
                { cash: 400, cheer: 3, talk: 6, hope: -4 },
                `${p.name} sent $400 over a year, and then a letter with no hedge in it. “I did wonder,” it said. That was the last one.`,
              ),
          ],
          bin: [
            `Give the letter to ${crew(s).cell}`,
            () =>
              so(
                s,
                { cheer: -2 },
                `${crew(s).cell} wrote back as you. They’ve been engaged since March. You’re told you’ve got lovely handwriting.`,
              ),
          ],
        },
      };
    },
  },
  gate: {
    forced: true,
    when: (s) => alone(s) && !!did(s, "penpal"),
    scene: (s) => {
      const name = did(s, "penpal")!.name!;
      return {
        title: "I’ll be the one with the marmalade",
        text: `${name} is shorter than the handwriting. ${name} has come on two buses with a flask and a jar, and is standing where you said you’d be, looking at every face but yours. You’ve got a hundred letters in a carrier bag.`,
        answers: {
          go: [
            "Say, “How’s the hedge?”",
            () => {
              take(s, { ...face(s, 4), name }, 65, { strain: 20 });
              so(
                s,
                { cheer: 20, hope: 20 },
                `${name} went pink from the collar up. You know everything about each other but how tall you are. You had tea from the lid of the flask, and passed it back and forth, and got on the wrong bus.`,
              );
            },
          ],
          leave: [
            "Walk past. You’re not who wrote those",
            () =>
              so(
                s,
                { cheer: -14, hope: -12, deed: "passed", name },
                `You walked past. ${name} waited until the last bus. A letter came on the Tuesday anyway. It was about the hedge.`,
              ),
          ],
        },
      };
    },
  },
  fire: {
    place: "adrift",
    odds: 0.6,
    yearly: 0.25,
    when: (s) => s.age < 74,
    scene: (s) => {
      const p = face(s, 5);
      const free = !s.dating && !!p;
      const name = p?.name ?? "somebody you used to know";
      return {
        title: "Room by the fire",
        text: `${free ? name + " has" : "A stranger has"} a coat with one sleeve and a dog’s blanket and has moved over to make room for you. Nobody’s asked what happened. There’s a tin of peaches going round. It gets to you with two left, and ${free ? name : "the stranger"} is watching to see what you do.`,
        answers: {
          share: [
            "Eat one and pass it back",
            () => {
              if (free) take(s, p, 45);
              so(
                s,
                { cheer: 12, hope: 10, deed: "peaches" },
                free
                  ? `“That’s how I decide about people,” said ${name}. You’ve been keeping each other’s place in queues since. It’s the least either of you has ever had, and you’ve split it down the middle.`
                  : `“That’s how I decide about people,” said the stranger. You talked about the person you’ve got, and how long since you’d rung them. In the morning there was a coin beside you for the phone.`,
              );
            },
          ],
          both: [
            "Eat both peaches",
            () =>
              so(
                s,
                { cheer: 2 },
                "You ate both. You were hungry and nobody said a word. The fire felt further off after that.",
              ),
          ],
        },
      };
    },
  },
};
