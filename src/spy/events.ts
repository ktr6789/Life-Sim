import type { Life } from "../life";
import { arrest } from "../crime/law";
import { begin, remember } from "../crime/state";
import { children } from "../relationships/parenting";
import { clamp, money } from "../relationships/shared";
import { atSea } from "../sea/state";
import { quietYear, yearRoll } from "../storyMix";
import { Desk } from "./desk";
import {
  alive,
  canSpy,
  names,
  note,
  queue,
  mole,
  suspects,
  type Spy,
} from "./state";
import { scenes, parentOf, type Context, type Line } from "./scenes";

export function charge(s: Life) {
  const p = s.spy!;
  p.end = "charged";
  p.inquiry = 0;
  const c = begin(s);
  remember(c, "secrets", s.age);
  arrest(s, "secrets", 85);
}
export function spyYear(s: Life) {
  const p = s.spy;
  if (p?.end === "retired") s.cash += 4800;
}
export function event(s: Life, d: Desk, p: Spy, answering = false) {
  if (p.inquiry && s.age >= p.inquiry) {
    d.add("admit", "Give evidence · face a charge of selling secrets", () =>
      charge(s),
    );
    d.add("deny", "Deny it · risk a trial", () => {
      p.inquiry = 0;
      if (p.sales > 1 || yearRoll(s, "spy:witness") < 0.55) {
        charge(s);
        return;
      }
      p.end = "burned";
      note(
        s,
        "The witness wouldn’t come into court. They let you go. Your photograph was on every front page.",
        -7,
      );
    });
    return d.choice(
      "The second salary",
      "A clerk in Kestane kept both sets of books. Your signature is in one. The prosecutor has offered to hear you out.",
    );
  }
  if (p.demand && s.age >= p.demand) {
    const i = p.sources.findIndex(alive);
    if (i >= 0 && !p.end && p.side === "both")
      d.add("betray", "Give them " + names[i] + "’s name · $6,000", () => {
        p.demand = 0;
        p.inquiry ||= s.age + 2;
        p.sales++;
        s.cash += 6000;
        p.sources[i].state = "walked";
        note(
          s,
          `${names[i]} recognised the man who came asking questions. You got one last call. “How much?”`,
          -10,
        );
      });
    d.add("refuse", "Refuse · let them publish your file", () => {
      p.demand = 0;
      if (p.sales) p.inquiry ||= s.age + 2;
      if (!p.end) p.end = "burned";
      if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 12);
      note(
        s,
        "The story ran on page three. Your address was wrong. The rest was right.",
        -7,
      );
    });
    d.add("warn", "Tell the service first · risk prosecution", () => {
      p.demand = 0;
      p.side = "confessed";
      if (p.sales) p.inquiry ||= s.age + 2;
      if (!p.end) p.post = "basement clerk";
      note(
        s,
        "You named your other employer. The woman taking notes asked you to slow down. She was doing two jobs too.",
      );
    });
    return d.choice(
      "A call from Kestane",
      i >= 0 && !p.end && p.side === "both"
        ? "They want the name of a source. They have your file ready for the morning papers."
        : "They want you back on the payroll. Your file goes to the papers in the morning.",
    );
  }
  if (p.archive && s.age >= p.archive) {
    const lost = p.sources.findIndex((a) => a.state === "dead");
    const safe = p.sources.findIndex((a) => a.state === "safe");
    d.add("open", "Release your copy · lose any silence pension", () => {
      p.archive = 0;
      if (p.end === "retired") p.end = "resigned";
      note(
        s,
        p.hunt === "wrong" && lost < 0
          ? "You released the dates that cleared your colleague. A copy went straight to the appointments board."
          : lost >= 0
            ? `The family of ${names[lost]} finally learnt who signed the order. You got a letter with no greeting.`
            : safe >= 0
              ? `${names[safe]} sent a correction. “You’ve got the date wrong. I kept the ticket.”`
              : "The archive opened on a wet Tuesday. Your first application had three spelling mistakes.",
      );
    });
    d.add("seal", "Keep the names out", () => {
      p.archive = 0;
      note(
        s,
        "They displayed a blank page under glass. A class of nine-year-olds copied it into their books.",
      );
    });
    return d.choice(
      "Twenty-five years under seal",
      lost >= 0
        ? `The family of ${names[lost]} want the file on the death.`
        : p.hunt === "wrong"
          ? "The person you wrongly accused wants the record put straight."
          : "The archive wants your account of the Orvela years. The official one runs to six lines.",
    );
  }
  const due = p.history?.due
    .filter((x) => x.age <= s.age)
    .sort((a, b) => a.age - b.age)[0];
  if (due) return present(s, due.key);
  if (
    p.end ||
    s.missing === undefined ||
    s.seed === 42 ||
    (!answering && quietYear(s, true)) ||
    yearRoll(s, "spy:visit") >= 0.22 ||
    s.age - p.family < 4
  )
    return null;
  const who =
    (!p.asked.includes("child") &&
      children(s).find((c) => c.age >= 7 && c.age < 18)) ||
    null;
  const partner = s.dating && !p.asked.includes("partner");
  const role = who ? "child" : partner ? "partner" : "friend";
  if (p.asked.includes(role)) return null;
  const person = partner ? s.people.peer : s.people.friend;
  const name = who?.name ?? person.name;
  const remember = (told: boolean) => {
    p.asked.push(role);
    p.family = s.age;
    if (partner) p.partner = { name, told };
    if (role === "child") p.childLie = !told;
    if (role === "friend") p.friendLie = !told;
  };
  d.add("tell", "Say who you work for. Leave out the names", () => {
    remember(true);
    p.heat = Math.min(4, p.heat + 1);
    if (!who) person.trust = clamp(person.trust + 6);
    note(
      s,
      who
        ? `${name} wanted to know which pass got you into the canteen.`
        : partner
          ? `${name} took your hand. “Now can we talk about my job?”`
          : `${name} let you finish. “I knew that bit. I wanted to know if you’d tell me.”`,
      3,
    );
  });
  d.add("cover", "Stick to the trade story", () => {
    remember(false);
    p.lies++;
    if (!who) person.trust = clamp(person.trust - 10);
    note(
      s,
      who
        ? `${name} wrote “sells things, possibly” on the school form.`
        : partner
          ? `${name} folded the job offer in half. “I’ll make my own plans, then.”`
          : `${name} took out the diary. You’d been in two places at once on six Thursdays.`,
      -4,
    );
  });
  return d.choice(
    "What you do on Thursdays",
    who
      ? `${name} has found two staff passes with different jobs on them.`
      : partner
        ? `${name} has been offered a job away. “Can you come too? And don’t tell me to ask the trade office. I did.”`
        : `${name} rang your office to arrange a birthday drink. Nobody at the trade desk knew your extension.`,
  );
}
export function spyBirthday(s: Life) {
  if (!s.spy || !canSpy(s) || s.crime?.case || s.late?.due.length || atSea(s))
    return null;
  const p = s.spy;
  const priority = event(s, new Desk(s, "event"), p);
  if (priority) return priority;
  if (s.missing === undefined || s.seed === 42 || quietYear(s, true))
    return null;
  // Three recruits can already bring nine letters. Leave room for other paths
  // until the service has used roughly a quarter of the years since joining.
  const visits =
    Object.keys(p.history?.seen ?? {}).length +
    p.asked.length +
    Number(!p.archive);
  const busy = visits * 4 > s.age - p.from;
  if (yearRoll(s, "spy:scene") >= (p.end ? 0.075 : busy ? 0.025 : 0.27))
    return null;
  const c = context(s);
  const keys = Object.keys(scenes).filter((key) => {
    const scene = scenes[key];
    return (
      !scene.due &&
      p.history?.seen[key] === undefined &&
      (scene.after === "either" || !!scene.after === !!p.end) &&
      (!scene.when || scene.when(c))
    );
  });
  return keys.length
    ? present(s, keys[Math.floor(yearRoll(s, "spy:which") * keys.length)])
    : null;
}
export function context(s: Life): Context {
  const parent = parentOf(s);
  return {
    s,
    p: s.spy!,
    parent: parent ? s.people[parent].name : "Your parent",
    friend: s.people.friend.name || "Your friend",
    peer: (s.dating && s.people.peer.name) || "Your former partner",
    child: children(s).find((c) => c.age >= 18)?.name || "Your grown child",
    mole: suspects[mole(s)],
  };
}
const say = (text: Line, c: Context) =>
  typeof text === "string" ? text : text(c);
export function present(s: Life, key: string) {
  const scene = scenes[key];
  const options: Record<string, string> = {};
  scene.answers.forEach(([label, fx, , risk], i) => {
    if (fx.cash && fx.cash < 0 && s.cash < -fx.cash) return;
    const price = fx.cash
      ? " · " + (fx.cash > 0 ? "receive " : "pay ") + money(Math.abs(fx.cash))
      : "";
    options["spy:scene:" + key + ":" + i] =
      label + price + (risk ? " · " + risk[0] + "% risk of trouble" : "");
  });
  return { title: scene.title, text: say(scene.text, context(s)), options };
}
export function answer(s: Life, id: string) {
  const p = s.spy;
  const [, , key, index] = id.split(":");
  if (
    !p ||
    !Object.hasOwn(scenes, key) ||
    p.history?.seen[key] !== undefined ||
    !Object.hasOwn(present(s, key).options, id)
  )
    return false;
  const i = Number(index);
  const [, effect, result, risk] = scenes[key].answers[i];
  const [, fx, line] =
    risk && yearRoll(s, "spy:risk:" + key) * 100 < risk[0]
      ? risk
      : ([0, effect, result] as const);
  const h = (p.history ??= { seen: {}, due: [] });
  h.seen[key] = i;
  h.due = h.due.filter((d) => d.key !== key);
  if (fx.next) queue(p, fx.next[0], s.age + fx.next[1]);
  s.cash += fx.cash ?? 0;
  p.heat = Math.min(4, Math.max(0, p.heat + (fx.heat ?? 0)));
  p.briefs += fx.briefs ?? 0;
  p.official += fx.official ?? 0;
  if (fx.source) {
    const [j, delta] = fx.source;
    const a = p.sources[j];
    if (alive(a)) a.trust = Math.min(5, Math.max(1, a.trust + delta));
  }
  for (const who of ["friend", "peer"] as const)
    if (fx[who] && (who === "friend" || s.dating))
      s.people[who].trust = clamp(s.people[who].trust + fx[who]!);
  note(s, say(line, context(s)), fx.mood);
  return true;
}
