import { leftOut } from "../storyMix";
import type { Choice, Life } from "../life";
import { children, childInfo, type ChildId } from "./parenting";
import { withinEnergy, spendEnergy } from "./shared";

type Child = ReturnType<typeof children>[number];
const prefix = (id: ChildId) => "teen:" + id;
const replies = ["leave", "pause", "join"] as const;
function reply(s: Life, id: ChildId) {
  return replies.find((key) => s.memories.includes(prefix(id) + ":" + key));
}

export function validTeenagers(s: Life) {
  const saved = s.memories.filter((k) => k.startsWith("teen:"));
  if (!saved.length) return true;
  return (
    saved.length ===
    children(s).filter((c) => c.age >= 15 && reply(s, c.id)).length
  );
}

export function teenActions(s: Life, c: Child): Record<string, string> {
  if (leftOut(s, "teenager")) return {};
  if (s.choice || s.age >= s.end || c.age !== 15 || reply(s, c.id)) return {};
  return {
    [prefix(c.id)]:
      c.id === "child"
        ? c.name + " and the choir"
        : c.name + " and the relay race",
  };
}

export function teenPlan(s: Life, id: ChildId): Choice | null {
  const c = childInfo(s, id);
  if (!c) return null;
  const key = prefix(id);
  const title = teenActions(s, c)[key];
  if (!title) return null;
  const choir = id === "child";
  const opening =
    c.stories > c.projects
      ? "Halfway through swapping stories,"
      : c.projects > c.stories
        ? "While you tidy up after one of your projects,"
        : "On the way home,";
  const question = choir
    ? "“They gave me the solo again. I love singing. I just want my Tuesdays back. Can I quit?”"
    : "“I ran my fastest lap today. Everyone wants me in the relay again, but I miss riding with my friends. Can I stop?”";
  const options = {
    [key + ":leave"]: choir
      ? "Help write a goodbye to the choir · free"
      : "Help hand the relay spot to a reserve · free",
    [key + ":pause"]: choir
      ? "Take a break and keep the spot for a term · free"
      : "Try a month off with a place to return to · free",
    [key + ":join"]: choir
      ? "Go along for a farewell rehearsal · 20 energy"
      : "Run one last practice lap together · 20 energy",
    "teen:later": "Decide later this year",
  };
  return withinEnergy(
    s,
    {
      title,
      text:
        opening +
        " " +
        c.name +
        " asks, " +
        question +
        " You can leave this to " +
        c.name +
        " by waiting until next year.",
      options,
    },
    key + ":join",
    20,
    choir ? "Going to rehearsal" : "Running together",
  );
}

// Each reply has the same three beats in the journal and the child's Life story.
function scenes(c: Child, answer: (typeof replies)[number]) {
  const n = c.name;
  if (c.id === "child") {
    switch (answer) {
      case "leave":
        return [
          `You helped ${n} write to the choir. The hardest part was finding a way to thank the pianist.`,
          `At 17, ${n} sent you a recording from the kitchen. The old choir pianist was tapping out the beat with two spoons.`,
          `At 21, ${n} slipped two spoons into your birthday card. “You're on percussion.”`,
        ];
      case "pause":
        return [
          `You helped ${n} ask for a term off. On the first empty Tuesday you both fell asleep halfway through a film.`,
          `At 17, ${n} was back singing in the chorus. Every second Tuesday was still film night.`,
          `At 21, ${n} called on a Tuesday. “Ready? Press play on three.”`,
        ];
      case "join":
        return [
          `You went to the last rehearsal with ${n}. The pianist waved you over to sing the low part.`,
          `At 17, ${n} turned the old solo into a duet. Your part had three notes, all circled in red.`,
          `At 21, ${n} sent you two tickets to a choir reunion. One said “Low voices, stage door.”`,
        ];
    }
  }
  switch (answer) {
    case "leave":
      return [
        `You stood beside ${n} as the reserve tried on the relay vest. They swapped numbers for a weekend ride.`,
        `At 17, ${n} and the old relay reserve opened a bike repair stall with one pump between them.`,
        `At 21, ${n} fitted a bell to your handlebars. The first repair was on the house.`,
      ];
    case "pause":
      return [
        `You helped ${n} arrange a month away from the track. The running shoes stayed by the door.`,
        `At 17, ${n} brought the relay team along on a Sunday ride. The sprinters came last up the hill.`,
        `At 21, ${n} drew you a cycling map. Every hill had a bakery marked at the top.`,
      ];
    case "join":
      return [
        `You ran a last lap with ${n}, passing a rolled-up sock for a baton.`,
        `At 17, ${n} organised a relay at the park. Everyone had to bring an odd sock.`,
        `At 21, ${n} posted you a single striped sock. “Park on Sunday?”`,
      ];
  }
}

export function teenReply(s: Life, command: string) {
  if (command === "teen:later") return true;
  const c = children(s).find((c) => command.startsWith(prefix(c.id) + ":"));
  if (!c || !Object.hasOwn(teenPlan(s, c.id)?.options ?? {}, command))
    return false;
  const answer = replies.find((a) => command === prefix(c.id) + ":" + a);
  if (!answer) return false;
  if (answer === "join") spendEnergy(s, 20);
  s.memories.push(command);
  s.log.push({ age: s.age, text: scenes(c, answer)[0] });
  return true;
}

const ages = [15, 17, 21];
export function teenMemories(s: Life, c: Child) {
  const answer = reply(s, c.id);
  return answer ? scenes(c, answer).filter((_, i) => ages[i] <= c.age) : [];
}

export function teenNews(s: Life) {
  if (s.age >= s.end || leftOut(s, "teenager")) return "";
  return children(s)
    .map((c) => {
      if (c.age === 15 && !reply(s, c.id))
        return c.id === "child"
          ? `${c.name} wants to leave the choir. Talk in People this year.`
          : `${c.name} is having second thoughts about the relay race. Open People to talk this year.`;
      const i = ages.indexOf(c.age);
      return i > 0 ? teenMemories(s, c)[i] : "";
    })
    .filter(Boolean)
    .join(" ");
}
