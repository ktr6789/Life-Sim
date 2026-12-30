import type { Life } from "../life";
import { endRelationship } from "../relationships/romance";
import { children } from "../relationships/parenting";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { by, type Story } from "./events";
import {
  carry,
  cast,
  chance,
  cheer,
  deed,
  leave,
  note,
  shift,
  since,
  young,
} from "./state";

const near = (s: Life, closeness: number, trust = 0) => {
  const peer = s.people.peer;
  peer.closeness = clamp(peer.closeness + closeness);
  peer.trust = clamp(peer.trust + trust);
};
const bookSession = (s: Life) => {
  if (s.mind) {
    s.mind.stress = Math.max(0, s.mind.stress - 4);
    if (s.mind.stress <= 2) s.mind.struggling = false;
  }
  shift(s, { scars: -28 });
};

export const homeStories: Record<string, Story> = {
  homecoming: {
    forced: true,
    phase: "duty",
    when: (s) => s.dating || !!young(s),
    scene: (s) => {
      const peer = s.people.peer;
      const kid = young(s);
      return {
        title: "Everything has moved",
        text: s.dating
          ? `The forks are in a different drawer. ${peer.name} has learned to fix the boiler, and there’s a way of doing Sundays that you’re not part of. ${kid ? `${kid.name} is polite to you. ` : ""}“It’s good you’re back,” ${peer.name} says, and hands you a tea with sugar in it. You don’t take sugar.`
          : `The forks are in a different drawer. ${kid!.name} is three centimetres taller, polite to you and used to being asked twice by somebody else.`,
        answers: {
          leave: [
            s.energy >= 20
              ? "Take all your leave and learn the new drawers · 20 energy"
              : null,
            () => {
              spendEnergy(s, 20);
              if (s.dating) near(s, 14, 6);
              cheer(s, 8);
              shift(s, { scars: -6 });
              note(
                s,
                s.dating
                  ? `You took five weeks off and got under everybody’s feet. By the third week ${peer.name} was complaining about you in the normal way.`
                  : `You took five weeks off and did every school run. In the third week ${kid!.name} held your hand as far as the corner.`,
              );
            },
          ],
          stories: [
            "Tell the funny stories and leave the rest out",
            () => {
              if (s.dating) near(s, 3, -4);
              shift(s, { scars: 3 });
              note(
                s,
                s.dating
                  ? `You told the one about the goat. ${peer.name} laughed, waited and didn’t ask what was under it.`
                  : `You told the one about the goat until ${kid!.name} could do the voices.`,
              );
            },
          ],
          work: [
            "Go back in early. They’re short",
            () => {
              if (s.dating) near(s, -10, -6);
              shift(s, { standing: 5 });
              note(
                s,
                "You went back in after nine days. Nobody at work asked why. Nobody at home did either, which was worse.",
              );
            },
          ],
        },
      };
    },
  },
  quiet: {
    phase: "duty",
    odds: 1,
    yearly: 0.35,
    when: (s) => s.dating && s.service!.scars >= 45,
    scene: (s) => {
      const peer = s.people.peer;
      return {
        title: "You were in the garden",
        text: `It’s 3 am and ${peer.name} has found you in the garden again, in your socks, checking the gate. “You come home and you’re not here,” ${peer.name} says. “I can do the hours. I can’t do this. Talk to me, or talk to somebody.”`,
        answers: {
          talk: [
            `Tell ${peer.name} about it`,
            () => {
              near(s, 10, 10);
              shift(s, { scars: -14 });
              deed(s, "told", peer.name);
              note(
                s,
                `You told ${peer.name} about it on the back step until the birds started. ${peer.name} didn’t say it wasn’t your fault. They said, “Right. So that’s what it is.”`,
              );
            },
          ],
          help: [
            "Book the service counsellor",
            () => {
              near(s, 6, 6);
              bookSession(s);
              deed(s, "talked");
              shift(s, { standing: -2 });
              note(
                s,
                "You went every Wednesday. The counsellor had a plant that was clearly dying, and in the end you brought it some water. That was the session where you talked.",
              );
            },
          ],
          fine: [
            "Say you’re fine",
            () => {
              near(s, -14, -8);
              shift(s, { scars: 6 });
              if (peer.closeness < 35 && chance(s, "garden") < 0.5)
                endRelationship(
                  s,
                  `You said you were fine. ${peer.name} had packed by the weekend. “I hope somebody gets to meet you one day,” they said.`,
                );
              else
                note(
                  s,
                  `You said you were fine. ${peer.name} went back to bed and left the landing light on for you. You checked the gate once more.`,
                );
            },
          ],
        },
      };
    },
  },
  shop: {
    phase: "duty",
    odds: 1,
    yearly: 0.35,
    when: (s) => s.service!.scars >= 60,
    scene: (s) => ({
      title: "Aisle six",
      text: "Somebody dropped a pallet in the supermarket. When you were next aware of things you were behind the freezers with your back to the wall, and a boy in an apron was asking if you’d like some water. You’d left the trolley. You’d left your shoes.",
      answers: {
        doctor: [
          "Tell the service doctor · months off the job and it goes on your file",
          () => {
            bookSession(s);
            shift(s, { standing: -12, scars: -12 });
            deed(s, "talked");
            s.energy = clamp(s.energy + 10);
            note(
              s,
              "They took you off duty for four months. You did jigsaws, breathing and a surprising amount of pottery. In the autumn you went back to the same shop and bought the same things.",
            );
          },
        ],
        nothing: [
          "Shop online from now on",
          () => {
            carry(s, 8, 2);
            cheer(s, -8);
            note(
              s,
              "You order it all online now. You’ve got to know the driver. You’ve started asking him to knock softly.",
            );
          },
        ],
        out: [
          "Hand in your notice before it happens at work",
          () => {
            const v = s.service!;
            leave(s, v.years >= 20 ? "pension" : "resigned");
            shift(s, { scars: -10 });
            note(
              s,
              "You handed in your notice and gave the reason as “personal”. The form had a box for that. It was quite a small box." +
                (v.pension
                  ? ` Your pension is ${money(v.pension)} a month.`
                  : ""),
            );
          },
        ],
      },
    }),
  },
  kid: {
    phase: "duty",
    odds: 0.75,
    yearly: 0.22,
    when: (s) => !!young(s),
    scene: (s) => {
      const kid = young(s)!;
      return {
        title: `${kid.name} is wearing your hat`,
        text: `${kid.name} is standing in the hall in your hat and boots with a torch. They’ve arrested a teddy, put it out and given it a bandage. Then they ask, in the same voice, “Are you going to die at work?”`,
        answers: {
          promise: [
            "Promise you won’t",
            () => {
              deed(s, "promised", kid.name);
              cheer(s, 5);
              carry(s, 4);
              note(
                s,
                `You promised. ${kid.name} said, “OK,” and went back to the teddy. You sat in the car for ten minutes before you could start it.`,
              );
            },
          ],
          honest: [
            "Say it’s unlikely, and tell them who’d look after them",
            () => {
              deed(s, "honest", kid.name);
              shift(s, { scars: -2 });
              note(
                s,
                `You told the truth. ${kid.name} thought about it and asked if they’d get your bike. You said yes. It seemed to help you both.`,
              );
            },
          ],
          safe: [
            "Ask for safer work for a while",
            () => {
              deed(s, "safer", kid.name);
              shift(s, { standing: -7, scars: -10 });
              cheer(s, 6);
              note(
                s,
                `You asked for safer work. You were home for tea four nights a week. ${kid.name} stopped asking and started complaining about your cooking.`,
              );
            },
          ],
        },
      };
    },
  },
  grown: {
    phase: "any",
    odds: 0.45,
    yearly: 0.3,
    when: (s) =>
      (s.service!.past.some((p) => p.how !== "failed") ||
        s.service!.years >= 5) &&
      children(s).some((c) => c.age >= 17 && c.age <= 24),
    scene: (s) => {
      const kid = children(s).find((c) => c.age >= 17 && c.age <= 24)!;
      return {
        title: "The same form",
        text: `${kid.name} has left a form on the kitchen table where you’d be sure to see it. It’s ${by(
          s,
          {
            police: "from the police",
            army: "from the army",
            fire: "from the fire service",
            ambulance: "from the ambulance service",
          },
        )}. It needs a character reference. ${kid.name} has put your name.`,
        answers: {
          sign: [
            "Sign it",
            () => {
              deed(s, "signed", kid.name);
              cheer(s, 5);
              note(
                s,
                `You signed it. ${kid.name} did one summer as a volunteer and decided it wasn’t for them. You’ve never been so proud of anybody for quitting.`,
              );
            },
          ],
          tell: [
            "Tell them what it’s really like",
            () => {
              deed(s, "warnedkid", kid.name);
              shift(s, { scars: -6 });
              note(
                s,
                `You told ${kid.name} the parts you’d always skipped. It took until midnight. They put the form in a drawer and hugged you as if you were the child.`,
              );
            },
          ],
          bin: [
            "Lose the form",
            () => {
              deed(s, "binned", kid.name);
              cheer(s, -4);
              note(
                s,
                `The form got lost. ${kid.name} knew, and you knew they knew. It comes up at Christmas.`,
              );
            },
          ],
        },
      };
    },
  },
  thanks: {
    phase: "any",
    odds: 0.85,
    yearly: 0.2,
    when: (s) => since(s, "saved") >= 7,
    scene: (s) => {
      const { saved } = cast(s);
      const name =
        s.service!.deeds.find((d) => d.key === "saved")?.name ?? saved;
      const years = since(s, "saved");
      return {
        title: `Somebody called ${name}`,
        text: `There’s a person at the door holding a baby and a very large plant. “You won’t remember me,” they say. It’s ${name}. It’s been ${years} years. They’ve practised a speech and can’t find the start of it.`,
        answers: {
          in: [
            "Ask them in",
            () => {
              deed(s, "thanked", name);
              cheer(s, 18);
              shift(s, { scars: -18 });
              note(
                s,
                `${name} stayed until dark. The baby has your first name as a middle one. You put the plant in the window. You’ve had bad nights since, and on those you water it.`,
              );
            },
          ],
          door: [
            "Say it was just the job",
            () => {
              deed(s, "thanked", name);
              cheer(s, 4);
              note(
                s,
                `You said it was just the job. ${name} nodded, gave you the plant and got as far as the gate before they came back and hugged you anyway.`,
              );
            },
          ],
        },
      };
    },
  },
  mother: {
    phase: "any",
    odds: 0.7,
    yearly: 0.16,
    when: (s) => since(s, "lost") >= 4,
    scene: (s) => {
      const name = s.service!.deeds.find((d) => d.key === "lost")!.name!;
      const years = since(s, "lost");
      return {
        title: "A letter in blue ink",
        text: `It’s from ${name}’s mother. It’s been ${years} years. She’s been told that people like you don’t get told how things turn out, and she thought you might be carrying it about. She’d like to meet, at a café by the water, if you would.`,
        answers: {
          go: [
            "Go",
            () => {
              deed(s, "mother", name);
              shift(s, { scars: -22 });
              cheer(s, 6);
              note(
                s,
                `You went. She’d brought photos, and they were all from before. She asked what you remembered and you told her. She held your sleeve again when it was time to go.`,
              );
            },
          ],
          write: [
            "Write back",
            () => {
              shift(s, { scars: -8 });
              note(
                s,
                "You wrote back. It took eleven drafts and came to four lines. She sends a card every year on the day before, never on the day.",
              );
            },
          ],
          no: [
            "Put it in a drawer",
            () => {
              carry(s, 5);
              note(
                s,
                "You put it in a drawer. You know exactly which one. You’ve moved house since, and it came with you.",
              );
            },
          ],
        },
      };
    },
  },
};
