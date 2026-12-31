import type { Life } from "../life";
import { propertyPlan, changeProperty, saleProceeds } from "../property";
import { grandchildren } from "../relationships/grandchildren";
import { children } from "../relationships/parenting";
import { clamp, money } from "../relationships/shared";
import { garageAction } from "../vehicle";
import type { Story } from "./events";
import {
  begin,
  careAge,
  cast,
  chance,
  cheer,
  deed,
  did,
  due,
  favourite,
  free,
  grown,
  kin,
  movePlace,
  note,
  percent,
  placeRate,
  shift,
  tire,
  warm,
  warmth,
  wins,
} from "./state";

export const early = (s: Life) =>
  Math.floor(Math.max(0, s.cash) / 4 / 1000) * 1000;
export const setWill = (s: Life, id: string) => {
  s.memories = s.memories.filter((k) => !k.startsWith("will:"));
  s.memories.push(id);
};
export function sellCar(s: Life) {
  if (s.vehicle) garageAction(s, "car:sell", 0);
}
export function sellFlat(s: Life) {
  if (s.mortgage !== undefined)
    changeProperty(s, "unit:sell", 0, propertyPlan(s, 0));
}
// How likely a tribunal is to leave you in charge of yourself.
export function hearingOdds(s: Life) {
  const l = begin(s);
  const k = kin(s);
  return percent(
    30 +
      l.say * 0.45 -
      l.fog * 0.6 +
      (k.id ? (warmth(s, k.id) - 40) / 4 : 0) +
      (s.track === "law" ? 12 : 0) +
      (s.politics?.best ? 6 : 0) -
      (did(s, "scammed") ? 12 : 0),
  );
}
export function placeInCharge(s: Life) {
  const l = begin(s);
  const k = kin(s);
  l.guard = { name: k.name, ...(k.id ? { id: k.id } : {}), since: s.age };
  delete l.job;
  l.say = Math.min(l.say, 20);
  deed(s, "guarded", k.name);
}

export const familyStories: Record<string, Story> = {
  circling: {
    odds: 0.75,
    yearly: 0.2,
    when: (s) => s.age >= 66 && (s.mortgage !== undefined || s.cash >= 20000),
    scene: (s) => {
      const k = kin(s);
      const other = grown(s).find((c) => c.id !== k.id);
      return {
        title: "The tape measure",
        text: `${k.who} is measuring your dresser. “Just curious,” ${k.name} says. There’s a small green sticker on the back of the clock. ${other ? `There’s a yellow one on the bookcase. ${other.name} uses yellow.` : "You look, and there’s one on the kettle too."}`,
        answers: {
          stickers: [
            "Put a sticker on yourself and say nothing",
            () => {
              cheer(s, 10);
              warm(s, 3);
              note(
                s,
                `You came down to lunch with a green sticker on your forehead. It took ${k.name} until pudding. Nobody’s measured anything since, not while you’re in.`,
              );
            },
          ],
          sell: [
            "Sell the dresser to a stranger that afternoon",
            () => {
              s.cash += 900;
              warm(s, -9);
              cheer(s, 9);
              deed(s, "dresser");
              note(
                s,
                `You sold the dresser to a man with a trailer for ${money(900)}. There’s a pale shape on the wall where it used to be. You make a point of dusting it.`,
              );
            },
          ],
          ask: [
            "Ask what they’d each really like",
            () => {
              warm(s, 9);
              shift(s, { say: -3 });
              note(
                s,
                `${k.name} wanted the wooden spoon. Not the dresser. The spoon with the burnt end. You both had to look out of the window for a bit.`,
              );
            },
          ],
        },
      };
    },
  },
  dinner: {
    forced: true,
    scene: (s) => {
      const k = kin(s);
      return {
        title: "Pass the gravy",
        text: `You wait until everybody has sat down. “I’ve been to see the solicitor,” you say, and you’ve never heard so many forks stop. ${k.name} says, “Oh, you don’t have to talk about that,” and leans in.`,
        answers: {
          hint: [
            "Say it’s all still up for grabs",
            () => {
              const l = begin(s);
              warm(s, 7);
              l.say = clamp(l.say + 14);
              setWill(
                s,
                grown(s).length > 1 ? "will:late:contest" : "will:late:cats",
              );
              deed(s, "dangled");
              due(s, "contest");
              note(
                s,
                `You said you hadn’t decided. ${k.name} did the washing-up. Someone fixed the gate. You’ve had more visitors this month than in the last ten years, and you’re enjoying every one of them.`,
              );
            },
          ],
          cut: [
            `Cut ${k.name} out in front of everyone`,
            () => {
              if (k.id) warm(s, -35, k.id);
              else shift(s, { say: -5 });
              const other = grown(s).find((c) => c.id !== k.id);
              setWill(s, other ? "will:" + other.id : "will:late:cats");
              deed(s, "cut off", k.name);
              due(s, "tribunal");
              note(
                s,
                `You told ${k.name}, by name, over the parsnips. ${other ? `${other.name} gets it. ${other.name} asked for the salt.` : "It all goes to the cat sanctuary."} ${k.name} folded a napkin into a very small square and went to sit in the car.`,
              );
            },
          ],
          fair: [
            grown(s).length > 1
              ? "Tell them it’s equal shares and that’s that"
              : "Tell them it’s simple and nobody needs to worry",
            () => {
              if (grown(s).length > 1) setWill(s, "will:late:split");
              else if (k.id) setWill(s, "will:" + k.id);
              warm(s, 6);
              cheer(s, 4);
              deed(s, "fair");
              note(
                s,
                `You told them. There was a pause. “Is that it?” said ${k.name}, and it was, and somebody passed the gravy.`,
              );
            },
          ],
        },
      };
    },
  },
  contest: {
    idle: true,
    forced: true,
    when: (s) => grown(s).length > 0,
    scene: (s) => {
      const best = favourite(s)!;
      const other = grown(s).find((c) => c.id !== best.id);
      return {
        title: "Two casseroles",
        text: other
          ? `${best.name} and ${other.name} have both turned up with a casserole. They’re standing either side of the cooker, not looking at each other. “You try mine first,” says ${other.name}.`
          : `${best.name} has brought a casserole, a brochure for a cruise and a pen. The pen is just there. Nobody has mentioned the pen.`,
        answers: {
          enjoy: [
            "Have a plate of everything and ask for seconds",
            () => {
              cheer(s, 9);
              warm(s, -5);
              shift(s, { say: 5 });
              s.cash += 500;
              note(
                s,
                "You ate for two hours. You let slip that the garage needed clearing. By dark it was clear. Someone left $500 “for bits”.",
              );
            },
          ],
          stop: [
            "Tell them both to sit down and stop it",
            () => {
              setWill(s, other ? "will:late:split" : "will:" + best.id);
              warm(s, 12);
              deed(s, "fair");
              note(
                s,
                `You told them it was settled, and fair, and had been for a week. ${best.name} started laughing first. Both casseroles were terrible. ${other ? "Neither of them can cook, and it’s your fault." : "You ordered chips."}`,
              );
            },
          ],
        },
      };
    },
  },
  loan: {
    odds: 0.65,
    yearly: 0.17,
    when: (s) => grown(s).length > 0 && early(s) >= 5000 && free(s),
    scene: (s) => {
      const k = kin(s);
      const sum = early(s);
      return {
        title: "While you can see us enjoy it",
        text: `${k.name} has made a spreadsheet. If you gave them ${money(sum)} now, it says, they could stop renting, and it would only be what they’d get anyway. The column is headed “After”. After what, it doesn’t say.`,
        answers: {
          give: [
            `Give them the ${money(sum)}`,
            () => {
              s.cash -= sum;
              if (k.id) warm(s, 18, k.id);
              const other = grown(s).find((c) => c.id !== k.id);
              if (other) warm(s, -8, other.id);
              deed(s, "early", k.name);
              due(s, "spent");
              note(
                s,
                `You gave ${k.name} ${money(sum)}. They cried, and then so did you, and then they changed the heading on the column.${other ? ` ${other.name} heard about it within the hour.` : ""}`,
              );
            },
          ],
          loan: [
            "Say it’s a loan, with interest, in writing",
            () => {
              if (k.id) warm(s, -8, k.id);
              shift(s, { say: 5 });
              note(
                s,
                `You drew up terms. ${k.name} read them. “This is worse than the bank.” You were quite proud. They went to the bank.`,
              );
            },
          ],
          no: [
            "Say you’re planning to live to a hundred and five",
            () => {
              if (k.id) warm(s, -6, k.id);
              cheer(s, 5);
              note(
                s,
                `${k.name} said, “Of course, we all hope so,” and closed the laptop, and you saw them add a row.`,
              );
            },
          ],
        },
      };
    },
  },
  spent: {
    forced: true,
    when: (s) => !!did(s, "early"),
    scene: (s) => {
      const name = did(s, "early")!.name!;
      const good = chance(s, "spent") < 0.55;
      return {
        title: good ? "The spare room has your name on it" : "A jet ski",
        text: good
          ? `${name} drives you out to see what your money bought. It’s small and it leaks and there’s a door with a paper sign on it. The sign says your name. Under it, in smaller letters, “Weekends. Knock.”`
          : `${name} bought a jet ski. There’s also a trailer for the jet ski. There’s no water within eighty kilometres of where ${name} lives.`,
        answers: {
          go: [
            good ? "Bring a bag every other weekend" : "Ask for a go on it",
            () => {
              cheer(s, 14);
              warm(s, 6);
              note(
                s,
                good
                  ? `You kept a toothbrush there. ${name} learned that you hum. You learned that ${name} does too.`
                  : `You had a go. You were ${s.age}, in a wetsuit, doing sixty across a reservoir. ${name} has the video. You’ve never been so angry and so happy.`,
              );
            },
          ],
          say: [
            good ? "Mention the leak" : "Say what you think",
            () => {
              warm(s, -12);
              shift(s, { say: 4 });
              note(
                s,
                good
                  ? "You mentioned the leak. You mentioned the gutters. The sign was gone by the next visit."
                  : `You said what you thought in the driveway, at some length. A neighbour turned off a mower to hear. ${name} sold it at a loss, and told you the figure.`,
              );
            },
          ],
        },
      };
    },
  },
  keys: {
    odds: 0.8,
    yearly: 0.22,
    when: (s) => s.age >= 72 && !!s.vehicle,
    scene: (s) => {
      const k = kin(s);
      const risk = percent(20 + (100 - begin(s).body) / 3 + begin(s).fog / 2);
      return {
        title: "A very small bump",
        text: `It was a very small bump, and the letterbox was in a stupid place. ${k.who} is standing by the car with a hand out, palm up. “I’m not asking,” says ${k.name}, asking.`,
        answers: {
          give: [
            "Hand over the keys and sell the car",
            () => {
              sellCar(s);
              shift(s, { say: -10 });
              cheer(s, -10);
              warm(s, 9);
              deed(s, "keys");
              note(
                s,
                "You gave up the keys. The bus stop is four minutes away. You sat at it the first day and let three of them go past, because you could.",
              );
            },
          ],
          test: [
            `Take a driving test to prove them wrong · ${100 - risk}% to pass`,
            () => {
              if (wins(s, "keys", 100 - risk)) {
                cheer(s, 16);
                shift(s, { say: 12 });
                deed(s, "drove on");
                note(
                  s,
                  `You passed with two minor faults. You’ve had it laminated. ${k.name} was made to hold it.`,
                );
              } else {
                sellCar(s);
                shift(s, { say: -14 });
                cheer(s, -12);
                deed(s, "keys");
                note(
                  s,
                  "The examiner asked you to pull over and then asked to swap seats. He drove you home very gently and didn’t put the radio on. The car went that week.",
                );
              }
            },
          ],
          hide: [
            `Hide the spare set and drive at night · ${risk}% risk of a crash`,
            () => {
              if (wins(s, "night drive", risk)) {
                sellCar(s);
                s.cash -= 3500;
                shift(s, { body: -18, say: -22 });
                cheer(s, -16);
                warm(s, -8);
                deed(s, "crash");
                due(s, "tribunal");
                note(
                  s,
                  `You hit the front of a bakery at four in the morning. Nobody was in it but the bread. You broke a wrist, you owe ${money(3500)}, and the sign now says “Bak”.`,
                );
              } else {
                cheer(s, 12);
                shift(s, { say: 2 });
                deed(s, "night drives");
                note(
                  s,
                  "You drive at night now, with the window down, at exactly the speed limit. There’s a fox who knows your car.",
                );
              }
            },
          ],
        },
      };
    },
  },
  form: {
    odds: 0.7,
    yearly: 0.2,
    when: (s) =>
      s.age >= 70 && free(s) && (begin(s).say < 78 || begin(s).fog >= 15),
    scene: (s) => {
      const k = kin(s);
      return {
        title: "Just in case",
        text: `${k.who} has brought a form. There are sticky arrows where you sign. “It’s only if something happens,” ${k.name} says. “It just means I could do the bank for you.” You read it. It means ${k.name} could do the bank now.`,
        answers: {
          sign: [
            `Sign it, and let ${k.name} run your money`,
            () => {
              placeInCharge(s);
              if (k.id) warm(s, 8, k.id);
              note(
                s,
                `You signed at all four arrows. ${k.name} pays the bills now and gives you an envelope on Fridays. ${k.id ? "You used to give them an envelope on Fridays." : "Your name is spelled wrong on it."}`,
              );
            },
          ],
          change: [
            "Cross out one word and sign",
            () => {
              shift(s, { say: 8 });
              deed(s, "crossed out");
              note(
                s,
                "You crossed out “now” and wrote “when I’m gaga”, and had it witnessed by the postman. It turned out to be legal. The postman’s very careful with your parcels.",
              );
            },
          ],
          shred: [
            "Feed it to the shredder while they watch",
            () => {
              if (k.id) warm(s, -14, k.id);
              shift(s, { say: 4 });
              cheer(s, 8);
              due(s, "tribunal");
              note(
                s,
                `The shredder took it a page at a time. ${k.name} watched all nine go through. “Right,” said ${k.name}, and you knew that “right”. You taught it to them, or somebody did.`,
              );
            },
          ],
        },
      };
    },
  },
  tribunal: {
    forced: true,
    // Nobody can drag you back there every year.
    when: (s) =>
      s.age >= 66 &&
      free(s) &&
      !begin(s).deeds.some(
        (d) =>
          ["won tribunal", "settled", "freed"].includes(d.key) &&
          s.age - d.age < 5,
      ),
    scene: (s) => {
      const k = kin(s);
      const odds = hearingOdds(s);
      return {
        title: "In the matter of you",
        text: `${k.name} has asked a tribunal to decide whether you can manage your own affairs. It’s in a room above a building society. There’s a jug of water. ${did(s, "scammed") ? "They have the bank statement. " : ""}${did(s, "crash") ? "They have a photograph of the bakery. " : ""}The chair speaks to you slowly and quite loudly.`,
        answers: {
          fight: [
            `Speak for yourself · ${odds}% to stay in charge`,
            () => {
              if (wins(s, "tribunal", odds)) {
                shift(s, { say: 25 });
                cheer(s, 18);
                deed(s, "won tribunal");
                note(
                  s,
                  `You corrected the chair’s grammar, named the last nine budgets and asked who was paying for ${k.name}’s barrister. You were found to be of sound mind and, in the written decision, “trenchant”.`,
                );
              } else {
                placeInCharge(s);
                cheer(s, -22);
                note(
                  s,
                  `You did well until they asked you the year. You knew it. You just didn’t have it on you. ${k.name} is in charge of your money now and had the decency not to look pleased.`,
                );
              }
            },
          ],
          lawyer: [
            s.cash >= 6000
              ? `Hire a lawyer in a very good coat · $6,000 · ${percent(odds + 22)}%`
              : null,
            () => {
              s.cash -= 6000;
              if (wins(s, "tribunal", percent(odds + 22))) {
                shift(s, { say: 20 });
                cheer(s, 12);
                deed(s, "won tribunal");
                warm(s, -6);
                note(
                  s,
                  `Your lawyer asked ${k.name} three questions about the dresser. There wasn’t a fourth. You went home in a taxi, in charge of the taxi.`,
                );
              } else {
                placeInCharge(s);
                cheer(s, -18);
                note(
                  s,
                  `The coat was the best thing about it. ${k.name} is in charge of your money now. The first thing they had to pay was your lawyer.`,
                );
              }
            },
          ],
          deal: [
            `Settle in the corridor · ${k.name} sees the accounts, you hold the card`,
            () => {
              shift(s, { say: -12 });
              if (k.id) warm(s, 10, k.id);
              deed(s, "settled");
              note(
                s,
                `You settled it by the vending machine. ${k.name} can look but not touch. You buy one unexplained thing a month, to keep them interested.`,
              );
            },
          ],
        },
      };
    },
  },
  movein: {
    odds: 0.6,
    yearly: 0.18,
    when: (s) =>
      s.age >= careAge + 2 &&
      !s.late?.place &&
      !s.dating &&
      grown(s).some((c) => c.age >= 24 && warmth(s, c.id) >= 45),
    scene: (s) => {
      const c = grown(s)
        .filter((x) => x.age >= 24)
        .sort((a, b) => warmth(s, b.id) - warmth(s, a.id))[0];
      const flat = s.mortgage !== undefined;
      return {
        title: "The back room",
        text: `“It’s only full of boxes,” says ${c.name}. “You’d have your own kettle.” ${c.name} has obviously rehearsed this in the car. ${flat ? `Your flat would fetch ${money(saleProceeds(s))} if you sold it.` : "You’d give up your lease."}`,
        answers: {
          go: [
            `Move in with ${c.name} · ${money(placeRate(s, "child"))}/mo${flat ? " and keep the flat" : ""}`,
            () => {
              movePlace(s, "child", c.id);
              warm(s, 6, c.id);
              shift(s, { say: -8 });
              cheer(s, 6);
              deed(s, "moved in", c.name);
              note(
                s,
                `You moved into ${c.name}’s back room with your own kettle. There are rules about shoes. You’re the one who made up the rules about shoes.`,
              );
            },
          ],
          sell: [
            flat ? `Sell the flat and move in with ${c.name}` : null,
            () => {
              sellFlat(s);
              movePlace(s, "child", c.id);
              warm(s, 9, c.id);
              shift(s, { say: -14 });
              deed(s, "moved in", c.name);
              note(
                s,
                `You posted your own keys through your own letterbox, then had to ring the agent to get your glasses back. ${c.name} had painted the back room the yellow you like.`,
              );
            },
          ],
          no: [
            "Say you’d kill each other by Easter",
            () => {
              warm(s, -3, c.id);
              shift(s, { say: 5 });
              note(
                s,
                `“Oh, thank God,” said ${c.name}, and then, “I mean, are you sure?” You had a very nice lunch.`,
              );
            },
          ],
        },
      };
    },
  },
  flat: {
    odds: 0.6,
    yearly: 0.16,
    when: (s) => s.age >= 70 && s.mortgage !== undefined && free(s),
    scene: (s) => {
      const k = kin(s);
      return {
        title: "Too many stairs",
        text: `${k.who} has counted the stairs. Twenty-two. ${k.name} has also spoken to an agent, only to get an idea, and the idea is ${money(saleProceeds(s))} after costs. “You rattle around in here,” says ${k.name}. It’s a two-bedroom flat.`,
        answers: {
          sell: [
            `Sell up, rent a studio and hand over half`,
            () => {
              const half = Math.floor(Math.max(0, saleProceeds(s)) / 2);
              sellFlat(s);
              s.cash -= half;
              if (k.id) warm(s, 14, k.id);
              shift(s, { say: -8 });
              deed(s, "gave house", k.name);
              note(
                s,
                `You gave ${k.name} ${money(half)} and a jar of odd screws. They only wanted one of those, and were polite about the screws.`,
              );
            },
          ],
          lift: [
            s.cash >= 9000 ? "Put in a stairlift instead · $9,000" : null,
            () => {
              s.cash -= 9000;
              shift(s, { body: 8, say: 6 });
              cheer(s, 10);
              note(
                s,
                "You had a stairlift put in. It does 0.3 kilometres an hour. You’ve asked for a seat belt and a horn.",
              );
            },
          ],
          stay: [
            "Say they’ll carry you out of it",
            () => {
              if (k.id) warm(s, -7, k.id);
              cheer(s, 4);
              deed(s, "stayed put");
              note(
                s,
                "You said they’d carry you out feet first. Then you went upstairs, to make the point, and had to stay there for a while.",
              );
            },
          ],
        },
      };
    },
  },
  runaway: {
    odds: 0.65,
    yearly: 0.2,
    when: (s) => grandchildren(s).some((g) => g.age >= 14 && g.age <= 22),
    scene: (s) => {
      const g = grandchildren(s).find((x) => x.age >= 14 && x.age <= 22)!;
      return {
        title: `${g.name} on the step`,
        text: `It’s ten at night and ${g.name} is on the step with a rucksack and one shoe undone. “Can I stay here? Don’t tell ${g.parent}.” Your phone is already ringing. It’s ${g.parent}.`,
        answers: {
          hide: [
            "Say you haven’t seen them",
            () => {
              warm(s, -8, g.id);
              cheer(s, 10);
              deed(s, "hid grandchild", g.name);
              note(
                s,
                `You said you hadn’t seen a soul. ${g.name} stayed eight days, told you the whole of it, and fixed your phone so it stopped shouting. ${g.parent} worked it out from the shopping.`,
              );
            },
          ],
          broker: [
            `Tell ${g.parent} they’re safe and to come on Sunday`,
            () => {
              warm(s, 10, g.id);
              tire(s, 10);
              cheer(s, 6);
              deed(s, "peacemaker", g.name);
              note(
                s,
                `You gave ${g.parent} until Sunday to calm down and ${g.name} until Sunday to think. You did the talking at lunch. You’d had this row before, from the other chair.`,
              );
            },
          ],
          send: [
            "Send them straight home",
            () => {
              cheer(s, -8);
              note(
                s,
                `You paid for the taxi. ${g.name} looked at you through the back window. You’d thought it was the right thing. It probably was.`,
              );
            },
          ],
        },
      };
    },
  },
  rift: {
    odds: 0.7,
    yearly: 0.2,
    when: (s) => !!s.sibling && s.sibling.bond < 50 && s.age >= 66,
    scene: (s) => {
      const b = s.sibling!;
      return {
        title: `${b.name}’s handwriting`,
        text: `There’s a parcel from ${b.name}. No note. It’s the good scissors, the ones you accused ${b.name} of taking in the year the family things were divided up. So it was ${b.name}. You knew it was ${b.name}.`,
        answers: {
          ring: [
            "Ring them up",
            () => {
              b.rift = false;
              b.bond = clamp(b.bond + 35);
              cheer(s, 14);
              deed(s, "scissors", b.name);
              note(
                s,
                `“You took your time,” said ${b.name}. You talked until the phone was hot. Neither of you mentioned the scissors. You use them every day.`,
              );
            },
          ],
          back: [
            "Post them back, unwrapped",
            () => {
              b.rift = true;
              cheer(s, 5);
              deed(s, "scissors back", b.name);
              note(
                s,
                `You posted them back with a bill for forty years’ use. They came back again in March. It’s the most you’ve been in touch since the funeral.`,
              );
            },
          ],
          keep: [
            "Keep them and say nothing",
            () => {
              cheer(s, -5);
              note(
                s,
                `You put them in the drawer. They cut beautifully. ${b.name} rang once, let it go four times and hung up.`,
              );
            },
          ],
        },
      };
    },
  },
  carerask: {
    forced: true,
    when: (s) => !s.late?.carer && !s.late?.place,
    scene: (s) => {
      const name = cast(s).carer;
      return {
        title: "Tuesdays and Fridays",
        text: `The agency sends ${name}, who has strong forearms, a small gold crucifix and an opinion about your fridge. “I come Tuesdays and Fridays,” says ${name}. “I don’t do ironing and I don’t do sulking.” It’s $1,100 a month.`,
        answers: {
          hire: [
            "Take them on · $1,100/mo",
            () => {
              hireCarer(s);
              note(
                s,
                `${name} started on the Tuesday. By the Friday the fridge was clean, the pills were in a box with the days on, and you’d been told off twice. You felt better than you had in a year.`,
              );
            },
          ],
          no: [
            "Send them away",
            () => {
              shift(s, { say: 3, body: -3 });
              note(
                s,
                `You sent ${name} away. You did the stairs on your bottom that evening, with some style, with nobody there to see it.`,
              );
            },
          ],
        },
      };
    },
  },
  tin: {
    odds: 0.9,
    yearly: 0.4,
    when: (s) => !!s.late?.carer && s.age > s.late.carer.since,
    scene: (s) => {
      const c = begin(s).carer!;
      const k = kin(s);
      return {
        title: "The biscuit tin",
        text: `There was ${money(1400)} in the biscuit tin and now there’s ${money(900)}. You might have spent it. You might have moved it. ${k.name} says it’s obviously ${c.name}. ${c.name} is in the next room, singing, doing your sheets.`,
        answers: {
          sack: [
            `Sack ${c.name}`,
            () => {
              const { bent, taken } = c;
              delete begin(s).carer;
              deed(s, bent ? "caught carer" : "wronged carer", c.name);
              cheer(s, bent ? -4 : -16);
              shift(s, { body: -5 });
              note(
                s,
                bent
                  ? `${c.name} didn’t argue. The bank went through it with you afterwards. It wasn’t only the tin. It was ${money(taken)}. You miss the singing, which makes you furious.`
                  : `${c.name} folded the last sheet first. In June you found $500 in the pocket of your good coat, with a note in your own writing. It said, “Put this somewhere safe.”`,
              );
            },
          ],
          watch: [
            "Mark the notes and wait",
            () => {
              if (c.bent) {
                const back = Math.round(c.taken / 2);
                s.cash += back;
                delete begin(s).carer;
                deed(s, "caught carer", c.name);
                shift(s, { say: 10 });
                cheer(s, 6);
                note(
                  s,
                  `You put a dot on every note. ${c.name} paid the milkman with one. You had tea together while you waited for the police, and ${c.name} told you where the iron was. You got ${money(back)} back.`,
                );
              } else {
                shift(s, { say: 4 });
                cheer(s, 4);
                deed(s, "trusted carer", c.name);
                note(
                  s,
                  `Nothing moved for a month except by you. On the last day ${c.name} said, “You can stop counting now.” ${c.name} had known since the first dot, and had made you a cake.`,
                );
              }
            },
          ],
          nothing: [
            `Say nothing. You’d rather have ${c.name} than the money`,
            () => {
              deed(s, "kept carer", c.name);
              cheer(s, 6);
              if (k.id) warm(s, -5, k.id);
              note(
                s,
                `You put another ${money(500)} in the tin and left it on the side. ${k.name} said you were being robbed. You said there were lonelier ways to spend it.`,
              );
            },
          ],
        },
      };
    },
  },
  kindness: {
    odds: 0.8,
    yearly: 0.3,
    when: (s) =>
      !!s.late?.carer && s.age >= s.late.carer.since + 2 && s.cash > 5000,
    scene: (s) => {
      const c = begin(s).carer!;
      const k = kin(s);
      return {
        title: "The good chair",
        text: `${c.name} has moved the good chair to where the sun comes in at four, without being asked. You’ve told ${c.name} things in that chair you never told anyone. ${k.name} rang today to ask if you were still paying for “the help”.`,
        answers: {
          will: [
            `Leave everything to ${c.name}`,
            () => {
              setWill(s, "will:late:carer");
              deed(s, "carer will", c.name);
              warm(s, -14);
              cheer(s, 8);
              due(s, "tribunal");
              note(
                s,
                `You changed your will on a Friday, with the window cleaner as a witness. ${c.name} doesn’t know, or says so. ${k.name} knows. The solicitor’s receptionist plays netball with ${k.name}.`,
              );
            },
          ],
          trip: [
            s.cash >= 3000
              ? `Take ${c.name} to see their mother · $3,000`
              : null,
            () => {
              s.cash -= 3000;
              cheer(s, 18);
              deed(s, "carer trip", c.name);
              note(
                s,
                `You flew to a town with one road and met ${c.name}’s mother, who’s ninety-one and beat you at cards. She held your face in both hands and said something. ${c.name} wouldn’t translate it.`,
              );
            },
          ],
          thanks: [
            "Say thank you, out loud, for once",
            () => {
              cheer(s, 7);
              note(
                s,
                `You said thank you. ${c.name} said, “Are you ill?” and took your temperature. It was normal.`,
              );
            },
          ],
        },
      };
    },
  },
};

export function hireCarer(s: Life) {
  begin(s).carer = {
    name: cast(s).carer,
    since: s.age,
    bent: chance(s, "bent") < 0.4,
    taken: 0,
  };
  shift(s, { body: 8 });
  if (!did(s, "carer")) deed(s, "carer", cast(s).carer);
}
export const homeWith = (s: Life) =>
  children(s).find((c) => c.id === s.late?.place?.id)?.name ?? "";
