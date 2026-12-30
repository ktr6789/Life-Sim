import type { Choice, Life } from "../life";
import { careers, changeCareer } from "../careers";
import { away } from "../crime/state";
import { feedable } from "./habit";
import { clamp, money, spendEnergy } from "../relationships/shared";
import { localPay } from "../relocation";
import { retirementAge } from "../retirementWork";
import { by, type Story } from "./events";
import { back, canEnlist } from "./join";
import {
  asRole,
  carry,
  cast,
  cheer,
  deed,
  did,
  first,
  elsewhere,
  isBranch,
  leave,
  note,
  payLine,
  shift,
  since,
  takeRank,
} from "./state";

// Out of uniform and out of work. The old job, a security firm or a café will take you.
export const adrift = (s: Life) =>
  !!s.service &&
  s.service.left !== undefined &&
  isBranch(s.track) &&
  !elsewhere(s) &&
  !s.pay &&
  s.age < retirementAge &&
  s.age < s.end &&
  !away(s);
const door = (s: Life) => {
  const last = s.service!.past.at(-1);
  if (!last || !["resigned", "pension", "injured"].includes(last.how)) return 0;
  return Math.min(2, Math.max(0, last.rank - 1));
};
function oldJob(s: Life) {
  const job = [...(s.pastJobs ?? [])]
    .reverse()
    .find((j) => !isBranch(j.track) && j.track !== "security");
  // Students and apprentices never finished, so there’s nothing to go back to.
  return job && !((job.track === "tech" || job.track === "trade") && !job.rank)
    ? job
    : undefined;
}
export function civilianPlan(s: Life): Choice {
  const options: Record<string, string> = {};
  const add = (key: string, text: string, track: string, rank: number) => {
    const [name, pay] = careers[track][rank];
    options["svc:civ:" + key] =
      `${text} as ${asRole(name)} · ${money(localPay({ ...s, track }, pay))}/mo`;
  };
  if (!s.used.includes("svc:civ")) {
    const job = oldJob(s);
    if (job) add("old", "Ask for your old job back", job.track, job.rank);
    add("security", "Work for Brightwatch Security", "security", door(s));
    if (job?.track !== "food") add("cafe", "Start again at a café", "food", 0);
  }
  if (canEnlist(s)) options["svc:recruit"] = "Look at the uniformed services";
  return {
    title: "Civilian life",
    text:
      `You’re out of uniform and out of work. ` +
      (s.service!.pension
        ? `Your pension pays ${money(s.service!.pension)} a month. `
        : "") +
      `Employers love your references and aren’t sure what you’d do all day. The local job board and part-time college are open from 24 too.`,
    options: { ...options, ...back },
  };
}
export function civilian(s: Life, way: string) {
  if (!adrift(s) || !Object.hasOwn(civilianPlan(s).options, "svc:civ:" + way))
    return false;
  const job = way === "old" ? oldJob(s)! : undefined;
  const track = job ? job.track : way === "security" ? "security" : "food";
  const rank = job ? job.rank : way === "security" ? door(s) : 0;
  if (way === "security") s.service!.door = rank;
  s.used.push("svc:civ");
  changeCareer(s, track, (life) => takeRank(life, rank));
  s.used.push("careerChange", "raise");
  note(
    s,
    (job
      ? "Your old boss had kept your mug. Somebody else’s name was on it now, over yours. "
      : way === "security"
        ? "You joined Brightwatch Security. The uniform has a badge shaped like a badge. "
        : "You started at a café. You shouted “behind” so loudly that a customer sat down on the floor. ") +
      payLine(s),
  );
  return true;
}

const served = (s: Life) =>
  s.service!.past.reduce((n, p) => n + p.to - p.from, 0);
const leftFor = (s: Life) => s.age - (s.service!.left ?? s.age);
const proud = (s: Life) =>
  !["dismissed", "convicted", "failed"].includes(s.service!.how ?? "failed");

export const afterStories: Record<string, Story> = {
  poach: {
    phase: "duty",
    odds: 0.5,
    yearly: 0.12,
    when: (s) => s.rank >= 2 && s.service!.years >= 8 && s.age < 60,
    scene: (s) => {
      const rank = Math.min(2, s.rank - 1);
      const [name, pay] = careers.security[rank];
      const amount = money(localPay({ ...s, track: "security" }, pay));
      return {
        title: "Lunch with Brightwatch",
        text: `A person with very white teeth is buying you lunch. Brightwatch Security guards office towers and the occasional prince. They’d like you as ${asRole(name)} at ${amount} a month, with ${money(15000)} for signing. “Nobody shoots at a car park,” they say.`,
        answers: {
          go: [
            `Take it · leave the service · ${money(15000)} now`,
            () => {
              const v = s.service!;
              leave(s, v.years >= 20 ? "pension" : "resigned");
              v.door = rank;
              changeCareer(s, "security", (life) => takeRank(life, rank));
              s.used.push("careerChange", "raise");
              s.cash += 15000;
              deed(s, "poached");
              note(
                s,
                `You took the job and the ${money(15000)}. On your first day a revolving door broke down, and four people ran towards you with radios. ${payLine(s)}` +
                  (v.pension ? ` Your pension adds ${money(v.pension)}.` : ""),
              );
            },
          ],
          stay: [
            "Eat the lunch and say no",
            () => {
              cheer(s, 4);
              shift(s, { standing: 2 });
              note(
                s,
                "You had the fish, the pudding and the good coffee, and said no. You were back on shift by three with a stain on your shirt.",
              );
            },
          ],
        },
      };
    },
  },
  civvy: {
    phase: "after",
    odds: 0.9,
    yearly: 0.7,
    when: (s) => leftFor(s) >= 1 && leftFor(s) <= 6 && served(s) >= 4,
    scene: (s) => {
      const gamble = feedable(s);
      return {
        title: "Nobody runs",
        text:
          by(s, {
            police:
              "You sit facing the door in restaurants. You know what everyone in the queue is wearing. ",
            army: "You iron your shirts at 5 am. You’re early for everything by the length of a war. ",
            fire: "You count the exits. You lie awake waiting for a bell that isn’t there. ",
            ambulance:
              "You hear a siren and look for your boots. You’ve diagnosed two people on the bus. ",
          }) +
          "People ask what you used to do and then tell you about their cousin. The days are very long and nothing in them is anybody’s fault.",
        answers: {
          group: [
            s.energy >= 20
              ? "Join the Thursday walk for people who’ve left · 20 energy"
              : null,
            () => {
              spendEnergy(s, 20);
              shift(s, { scars: -14 });
              cheer(s, 10);
              deed(s, "walkers");
              note(
                s,
                "Nine of you walk round a reservoir every Thursday. The rule is that you can say anything as long as you keep moving. Someone always brings a flask of something that isn’t tea.",
              );
            },
          ],
          alone: [
            "Get used to it by yourself",
            () => {
              carry(s, 4);
              cheer(s, -8);
              if (gamble) gamble(18);
              note(
                s,
                gamble
                  ? "You got used to it, mostly in the betting shop. It’s warm, it has rules and somebody’s always about to win."
                  : "You built a shed. Then you built a second shed, to keep the things from the first shed in.",
              );
            },
          ],
          teach: [
            proud(s) ? "Teach first aid at the community hall" : null,
            () => {
              cheer(s, 7);
              shift(s, { scars: -6 });
              s.skill = clamp(s.skill + 5);
              deed(s, "taught");
              note(
                s,
                "You teach first aid on Mondays. In the third term one of your pupils kept their own father alive on a kitchen floor for eleven minutes. They brought you a cake shaped like a heart. The medical kind.",
              );
            },
          ],
        },
      };
    },
  },
  sofa: {
    phase: "after",
    odds: 0.6,
    yearly: 0.2,
    when: (s) => leftFor(s) >= 2 && served(s) >= 4,
    scene: (s) => {
      const paired = s.service!.buddy === "with";
      const { buddy, rookie } = cast(s);
      const who = paired ? buddy : did(s, "washed") ? "Sorley" : rookie;
      const name = first(who);
      return {
        title: "A car with steamed-up windows",
        text: `${paired ? `${who}, your old partner,` : `${who}, who you used to work with,`} is living in a car behind the leisure centre. The uniform is still on a hanger in the back, in its plastic. “Between places,” ${name} says, and offers you half a biscuit.`,
        answers: {
          room: [
            s.cash >= 2000
              ? `Give ${name} your spare room until they’re sorted · ${money(2000)}`
              : null,
            () => {
              s.cash -= 2000;
              deed(s, "housed", who);
              cheer(s, 6);
              note(
                s,
                `${name} stayed for seven months, cost you ${money(2000)} in food and alphabetised your spices. They have a flat now, and a job with boats. You get a call every Sunday at six, on the dot.`,
              );
            },
          ],
          help: [
            s.energy >= 20
              ? "Spend a week on the phone finding them a place · 20 energy"
              : null,
            () => {
              spendEnergy(s, 20);
              deed(s, "housed", who);
              note(
                s,
                `You spent forty-one hours on hold and got ${name} a room with a lock. You still know the hold music. You both sing it.`,
              );
            },
          ],
          go: [
            "Empty your wallet and go home",
            () => {
              carry(s, 8);
              deed(s, "drove by", who);
              note(
                s,
                `You gave ${name} what was in your wallet. The car was gone a week later. You’ve looked for it in every car park since.`,
              );
            },
          ],
        },
      };
    },
  },
  truth: {
    phase: "any",
    odds: 0.85,
    yearly: 0.2,
    when: (s) =>
      since(s, "inquiry:story") >= 8 || since(s, "inquiry:blame") >= 8,
    scene: (s) => {
      const blamed = did(s, "inquiry:blame")?.name;
      return {
        title: "Mrs Voss at the bus stop",
        text: `Mrs Voss is at your bus stop. She’s much smaller. She doesn’t recognise you, or she’s being kind. She tells you her bus is late, that it’s mild for the time of year and that she still doesn’t know what happened, not really.`,
        answers: {
          tell: [
            "Tell her",
            () => {
              deed(s, "told voss");
              shift(s, { scars: -20 });
              cheer(s, -4);
              note(
                s,
                `You told her, and three buses went past. She said, “Thank you. I’d worked most of it out.” ${blamed ? `Then she said you should ring ${blamed}, and you did.` : "Then she said she’d been angry with the wrong person for years, and it was a relief to have the right one."}`,
              );
            },
          ],
          bus: [
            "Agree that it’s mild",
            () => {
              carry(s, 10);
              deed(s, "kept quiet");
              note(
                s,
                "You agreed that it was mild. Her bus came. You help people on with their bags, so you helped her on with hers.",
              );
            },
          ],
        },
      };
    },
  },
  history: {
    phase: "any",
    odds: 0.85,
    yearly: 0.15,
    when: (s) =>
      ["followed", "refused", "leaked"].some((key) => since(s, key) >= 6),
    scene: (s) => {
      const which = (["followed", "refused", "leaked"] as const).find(
        (key) => since(s, key) >= 6,
      )!;
      const { boss } = cast(s);
      return {
        title: "Somebody is making a documentary",
        text:
          `They have the photographs, the orders and a very soft voice. ${boss} has said they don’t remember. ` +
          (which === "followed"
            ? "You’re in the third photograph, at the edge, doing as you were told. They’d like to know what you were thinking."
            : which === "refused"
              ? "They’ve found the person who said no. They’d like to know if it was worth it."
              : "They’d love to know who made that phone call. They say it changed the law."),
        answers: {
          talk: [
            which === "followed"
              ? "Sit in the chair and answer"
              : which === "refused"
                ? "Tell them what it cost"
                : "Tell them it was you",
            () => {
              deed(s, "filmed:" + which);
              shift(s, { scars: -12 });
              cheer(s, which === "followed" ? -6 : 10);
              note(
                s,
                which === "followed"
                  ? "You sat in the chair. They asked what you were thinking, and you said you’d been thinking about breakfast. They left it in. People have written to you, both kinds."
                  : which === "refused"
                    ? "You told them what it cost. Two of the people from that night had been trying to find you for years. They’d opened a restaurant. You don’t pay there."
                    : "You told them. An old colleague rang after it went out. “We always knew,” they said. “You’re a terrible liar. Nobody could prove it.”",
              );
            },
          ],
          no: [
            "Say you don’t remember either",
            () => {
              carry(s, 6);
              note(
                s,
                "You said you didn’t remember. They thanked you softly. It went out in October with a line at the end about who’d declined to take part.",
              );
            },
          ],
        },
      };
    },
  },
  salute: {
    phase: "any",
    odds: 0.8,
    yearly: 0.16,
    when: (s) => since(s, "coached") >= 10,
    scene: (s) => {
      const name = did(s, "coached")!.name!;
      return {
        title: `${name} has an office`,
        text: `${name}, who once stood still for forty seconds, has just been put in charge of a whole region. There’s a ceremony. ${name} has saved you a seat in the front row, next to their mother, who already knows everything about you.`,
        answers: {
          go: [
            "Sit next to the mother",
            () => {
              deed(s, "salute", name);
              cheer(s, 14);
              shift(s, { scars: -8 });
              note(
                s,
                `${name} stopped in the middle of the speech, mouth open, for four long seconds, looking right at you. Then they winked. Only two people in the room understood it, and one of them was crying.`,
              );
            },
          ],
          card: [
            "Send a card",
            () => {
              cheer(s, 5);
              note(
                s,
                `You sent a card that said “Forty seconds, my arse”. ${name} has it on the wall, behind the flag, where the visitors can’t see.`,
              );
            },
          ],
        },
      };
    },
  },
  turnout: {
    phase: "after",
    odds: 0.9,
    yearly: 0.14,
    when: (s) => s.age >= 52 && served(s) >= 6,
    scene: (s) => {
      const v = s.service!;
      const { buddy, boss } = cast(s);
      const paired = v.buddy === "with";
      const who = paired ? buddy : boss;
      const name = first(who);
      const lose = (key: string) => {
        if (paired) v.buddy = "dead";
        deed(s, key, who);
      };
      return {
        title: "Dress uniform, if you still have it",
        text: `${who} has died, in bed, of something ordinary. ${paired ? "You shared a car, a flask and most of your twenties and thirties with them. " : "They shouted at you for the best years of your life. "}The service is on Friday, with a full turnout. ${proud(s) ? "Your uniform is in the wardrobe. It’s shrunk." : "You haven’t had a uniform since the day they took it off you."}`,
        answers: {
          wear: [
            proud(s) ? "Wear the uniform, open at the back" : null,
            () => {
              lose("turnout");
              shift(s, { scars: -10 });
              cheer(s, 4);
              note(
                s,
                `Four hundred people lined the road. Your jacket was held together with a bulldog clip, and so were at least six others. When ${name} went past, every arm went up at once. You hadn’t forgotten how.`,
              );
            },
          ],
          back: [
            "Stand at the back in a coat",
            () => {
              lose(proud(s) ? "turnout" : "turnout:back");
              note(
                s,
                proud(s)
                  ? `You stood at the back in a coat. Somebody you’d trained moved over and then moved the whole row over, so that you ended up at the front.`
                  : `You stood across the road in a coat. A few of them saw you. One of them, after a while, nodded.`,
              );
            },
          ],
          miss: [
            "Stay at home",
            () => {
              lose("turnout:missed");
              carry(s, 6);
              note(
                s,
                `You stayed at home and polished your shoes for the whole length of the service. Nobody asked you to. They’re very good shoes now.`,
              );
            },
          ],
        },
      };
    },
  },
  tinbox: {
    phase: "after",
    odds: 0.75,
    yearly: 0.16,
    when: (s) => s.service!.medals > 0 && s.age >= 50,
    scene: (s) => {
      const n = s.service!.medals;
      const lost = did(s, "buddy:died")?.name ?? did(s, "buddy:covered")?.name;
      const it = n === 1 ? "it" : "them";
      return {
        title: n === 1 ? "A medal in a sock" : `${n} medals in a sock`,
        text: `You’re looking for a passport and find a sock with ${n === 1 ? "a medal" : `${n} medals`} in it. You’d forgotten which drawer. ${n === 1 ? "It’s" : "They’re"} lighter than you remember. Nobody has asked about ${it} for years.`,
        answers: {
          wear: [
            `Wear ${it} to the shops`,
            () => {
              cheer(s, 8);
              deed(s, "wore");
              note(
                s,
                `You wore ${it} to the shops. The boy on the till asked if ${n === 1 ? "it was" : "they were"} real, then what for, and a queue of nine people let you finish.`,
              );
            },
          ],
          give: [
            lost ? `Leave ${it} with ${first(lost)}` : null,
            () => {
              shift(s, { scars: -12 });
              deed(s, "gave", lost);
              note(
                s,
                `You left ${it} on ${first(lost!)}’s headstone. Next year ${n === 1 ? "it was" : "they were"} still there, polished. You’ve never found out who does it.`,
              );
            },
          ],
          sell: [
            `Sell ${it} · ${money(n * 450)}`,
            () => {
              s.cash += n * 450;
              deed(s, "sold medals");
              note(
                s,
                `You got ${money(n * 450)}. The dealer said people usually cry. You said you’d done that already and asked for a receipt.`,
              );
            },
          ],
        },
      };
    },
  },
};
