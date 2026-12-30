import { leftOut } from "../storyMix";
import type { Choice, Life } from "../life";
import { campus, classmate } from "../secondary";
import { spouse } from "./friendWedding";
import {
  city,
  clamp,
  currentHousing,
  money,
  spendEnergy,
  withinEnergy,
} from "./shared";

const id = "mail:oldclass";
const replyYears = 3;
const resultYears = 2;
const evening = 20;
const planning = 40;
// Below this the friend doesn't write at all. Below 45 People calls them guarded.
const estranged = 20;
const guarded = 45;
const fares: Record<string, number> = { Newcastle: 50, Wellington: 600 };

// Saved in memories as oldclass:<reply>:<age>. The plain "reunion" key belongs
// to the time capsule at 70.
type Reply = "go" | "organise" | "send";
const record = /^oldclass:(go|organise|send):(\d+)$/;

// The school fair decides what people remember and which classmate comes back.
const fairs = {
  fairGame: {
    hook: "Someone found your school game. It still runs, sort of.",
    scene:
      "Your magpie game was set up beside the tea urn. Four people queued, which beat the school fair by one.",
    story: "the day three people played your magpie game",
    who: "the one who came back twice to play your game at the fair",
    gift: "a hand-drawn map of every level, magpie included",
  },
  fairFood: {
    hook: "People still talk about the toasties.",
    scene:
      "Within ten minutes someone had put you back on toasties. You sold out before eight.",
    story: "the toasties that sold out before noon",
    who: "the one who reached your toastie stall at five past twelve and went hungry",
    gift: "a photo of a homemade toastie, burnt on one side",
  },
  fairRun: {
    hook: "The teachers still bring up the relay.",
    scene:
      "The teachers offered you a relay rematch, then looked at the stairs. Both sides settled for cake.",
    story: "the relay the teachers won by a shoelace",
    who: "the one who ran in your relay with a shoe undone",
    gift: "one very old shoelace, framed",
  },
  photo: {
    hook: "I found the class photo. We all look terrible.",
    scene:
      "The class photo was pinned up by the door. Nobody could name the kid in the second row with their eyes shut.",
    story: "the class photo and the kid with their eyes shut",
    who: "the kid from the class photo with their eyes shut",
    gift: "a new photo with their eyes wide open",
  },
};
function fair(s: Life) {
  const key = (["fairGame", "fairFood", "fairRun"] as const).find((k) =>
    s.memories.includes(k),
  );
  return fairs[key ?? "photo"];
}

// One more school memory joins the evening, if the save has any.
function schoolDays(s: Life, close: boolean) {
  const has = (key: string) => s.memories.includes(key);
  const friend = s.people.friend.name;
  const lines: string[] = [];
  const project = campus(s)?.project;
  if (project && has("class:enter")) {
    const name = classmate(s);
    lines.push(
      has("class:won")
        ? `${name} had brought the first prize you won together with ${project}. You agreed to share custody.`
        : has("class:compete") && !has("class:repair")
          ? `${name} was there. You told the whole table who really drew the plans for ${project}.`
          : `${name} was wearing the paper medal from your class project.`,
    );
  }
  if (has("shifts"))
    lines.push(
      "The corner bakery had sent the bread rolls. You restacked them without thinking.",
    );
  if (has("tutor"))
    lines.push(
      "One of the kids you coached is now the deputy principal. Your name badge had a fourth spelling.",
    );
  if (has("school:award"))
    lines.push(
      "The scholarship board still had your name on it, in gold paint and slightly crooked.",
    );
  if (has("race"))
    lines.push(
      "You walked one lap of the big fig tree. It took longer than you remembered.",
    );
  if (close) {
    if (has("map"))
      lines.push(
        `The chalk treasure map is long gone. You and ${friend} still walked straight to the X.`,
      );
    if (has("hideClues"))
      lines.push(
        `A bottle cap medal was pinned to the noticeboard. ${friend} denied everything.`,
      );
    if (has("raceAgain"))
      lines.push(
        `You and ${friend} looked at the library steps for a while and agreed to walk up them.`,
      );
    if (has("peelContest"))
      lines.push(
        `${friend} had brought two mandarins. You lost again, by a full centimetre this time.`,
      );
  }
  return lines.length ? " " + lines[(s.seed >>> 3) % lines.length] : "";
}

function past(s: Life) {
  for (const key of s.memories) {
    const match = record.exec(key);
    if (match) return { reply: match[1] as Reply, age: Number(match[2]) };
  }
  return null;
}
const opens = (s: Life) => 43 + (s.seed % 8);
const forgotten = (s: Life) => ["Odile", "Bruno", "Farida"][(s.seed >>> 2) % 3];
const isClose = (s: Life) =>
  s.people.friend.trust >= guarded &&
  (!s.memories.includes("betrayed") || s.memories.includes("apologised"));

export function reunionMail(s: Life) {
  if (leftOut(s, "reunion")) return {};
  const options: Record<string, string> = {};
  if (
    !s.lineage &&
    !past(s) &&
    s.people.friend.trust >= estranged &&
    s.age >= opens(s) &&
    s.age <= opens(s) + replyYears
  )
    options[id] = "A school reunion";
  return options;
}
export function reunionChoice(s: Life, message: string): Choice | null {
  const title = reunionMail(s)[message];
  if (!title) return null;
  const friend = s.people.friend.name;
  const fare = fares[city(s)] ?? 0;
  const affordable = !fare || s.cash >= fare;
  const cost = fare ? " · " + money(fare) : "";
  const { hook } = fair(s);
  const from =
    currentHousing(s) === "share"
      ? `${friend} has left a note on the fridge.`
      : `${friend} writes to you.`;
  const text =
    from +
    (isClose(s)
      ? ` “Our year is having a reunion in the old school hall. ${hook} Are you in?” Going brings you closer. Helping to organise it is more tiring and earns more trust.`
      : ` “The school asked me to pass this on. Our year is having a reunion in the old hall.” There’s a smaller line on the back. “${hook}” ${friend} is still guarded, so going or helping to organise it will only mend a little.`) +
    ` You can also stay home and send a story to be read out, which lifts your mood. Staying away won’t cost you any trust.` +
    (fare
      ? ` The school is in Sydney. Fares from ${city(s)} are ${money(fare)}` +
        (affordable ? "." : ", which is more than you have in savings.")
      : "") +
    ` Reply before age ${opens(s) + replyYears + 1}.`;
  const options: Record<string, string> = {};
  if (affordable) {
    options["reply:go"] = `Go for the evening · ${evening} energy${cost}`;
    if (s.energy >= planning)
      options["reply:organise"] =
        `Help organise it · ${planning} energy${cost}`;
  }
  options["reply:send"] = "Stay home and send a story · free";
  options["reply:later"] = "Decide later";
  const choice = { title, text, options, message };
  if (!affordable) return choice;
  return s.energy < evening
    ? withinEnergy(s, choice, "reply:go", evening, "Going")
    : withinEnergy(s, choice, "reply:organise", planning, "Organising");
}
export function reunionReply(s: Life, answer: string) {
  const reply = answer.slice("reply:".length) as Reply;
  const friend = s.people.friend;
  const close = isClose(s);
  const note = (text: string) => s.log.push({ age: s.age, text });
  s.memories.push("oldclass:" + reply + ":" + s.age);
  if (reply === "send") {
    s.mood = clamp(s.mood + 5);
    note(
      `You stayed home and wrote about ${fair(s).story}. ${friend.name} read it out at the reunion and reported one loud laugh from the back.`,
    );
    return;
  }
  const organised = reply === "organise";
  const closeness = organised ? 4 : 8;
  const trust = organised ? 10 : 2;
  friend.closeness = clamp(friend.closeness + (close ? closeness : 3));
  friend.trust = clamp(friend.trust + (close ? trust : organised ? 5 : 1));
  s.cash -= fares[city(s)] ?? 0;
  spendEnergy(s, organised ? planning : evening);
  note(
    (organised
      ? "You helped organise the school reunion. "
      : "You went to the school reunion. ") +
      fair(s).scene +
      schoolDays(s, close),
  );
  const partner = spouse(s);
  note(
    (!close
      ? `${friend.name} kept to the other side of the hall, then brought you a cup of tea.`
      : partner
        ? `${partner} came along and asked for the worst stories about ${friend.name}. You had prepared.`
        : `You and ${friend.name} stayed behind to stack the chairs.`) +
      (organised
        ? " You had tracked down everyone in your year except one."
        : " On the way out someone said goodbye to you by name. You couldn’t think of theirs."),
  );
}
// Runs once each birthday.
export function reunionYear(s: Life) {
  const start = past(s);
  if (!start || s.age !== start.age + resultYears) return;
  const { who, gift } = fair(s);
  const name = forgotten(s);
  const friend = s.people.friend;
  let text: string;
  if (start.reply === "organise") {
    const together = friend.trust >= estranged;
    if (together) friend.closeness = clamp(friend.closeness + 6);
    text =
      `The one person you couldn’t find for the reunion found you. It was ${name}, ${who}. They sent ${gift}. ` +
      (together
        ? `You, ${friend.name} and ${name} held the reunion again over the phone. Everyone brought their own sandwiches.`
        : `The two of you held the reunion again over the phone. You each brought your own sandwiches.`);
  } else if (start.reply === "go") {
    s.mood = clamp(s.mood + 8);
    text = `A letter came from the stranger who said goodbye at the reunion. It was ${name}, ${who}. They sent ${gift}. You admitted you’d forgotten their name. They’d noticed. You write to each other now.`;
  } else {
    s.mood = clamp(s.mood + 5);
    text = `The loud laugh from the back of the reunion wrote to you. It was ${name}, ${who}. They sent ${gift}, along with two pages of corrections to your story.`;
  }
  s.log.push({ age: s.age, text });
}
export function reunionMemories(s: Life) {
  const start = past(s);
  if (!start) return [];
  const lines = [
    {
      go: "You went to your school reunion.",
      organise: "You helped organise your school reunion.",
      send: "Your story was read out at your school reunion.",
    }[start.reply],
  ];
  if (s.age >= start.age + resultYears)
    lines.push(
      `You heard from ${forgotten(s)}, a classmate you had forgotten.`,
    );
  return lines;
}
