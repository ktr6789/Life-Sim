import type { Life } from "../life";
import { clamp, spendEnergy } from "./shared";
import { vary } from "../wording";
export const peerActivities = {
  "peer:trivia": "Team up for trivia",
  "peer:coast": "Walk the coastal track",
};
export const closeToPeer = (s: Life) => s.people.peer.closeness >= 40;
const firstPeerActivity = (s: Life) =>
  s.memories.find((key) => Object.hasOwn(peerActivities, key));

const projects = [
  {
    id: "peer:hostTrivia",
    requires: "peer:triviaWin",
    label: "Host trivia together",
    chat: "Ask about the quiz night",
    story: (name: string) =>
      `You and ${name} hosted trivia at the community hall. For the picture round you used photos of local shopfronts. The baker got his own one wrong.`,
    followUp: (name: string) =>
      `${name} showed you the sign-up sheet for the next quiz night. The baker has volunteered to run a blind tasting round.`,
  },
  {
    id: "peer:whaleCount",
    requires: "peer:calf",
    label: "Lead a whale count",
    chat: "Ask about the whale count",
    story: (name: string) =>
      `You and ${name} handed out tally sheets at the headland. A girl in a yellow raincoat spotted the same whale twice and showed everyone how to recognise its crooked fin.`,
    followUp: (name: string) =>
      `${name} sent you the new whale count guide. The girl in the yellow raincoat drew every fin on the cover.`,
  },
];

function projectUpdate(s: Life) {
  return projects.find(
    ({ id }) => s.memories.includes(id) && !s.memories.includes(id + ":chat"),
  );
}

function repeatOuting(s: Life, activity: string) {
  const { name } = s.people.peer;
  const trivia = activity === "peer:trivia";
  const project = trivia ? "peer:hostTrivia" : "peer:whaleCount";
  const reunion = project + ":return";
  if (s.memories.includes(project) && !s.memories.includes(reunion)) {
    s.memories.push(reunion);
    return trivia
      ? `The baker ran a blind tasting at trivia. You guessed lime. ${name} wrote down lemon myrtle and slid the last biscuit into your pocket for the walk home.`
      : `Halfway along the coastal track, ${name} spotted a crooked fin. You checked the drawings from the whale count. The very same whale was back.`;
  }

  const stories = trivia
    ? [
        `You and ${name} lost a point for spelling the quizmaster’s name wrong. He’d been wearing a name tag all evening.`,
        `${name} tapped out a rhythm on the table. You recognised the song just as the music round ended.`,
        `You drew a map of the train network on a napkin. ${name} added the one station you’d missed and won you both a bowl of chips.`,
      ]
    : [
        `You and ${name} stopped on the coastal track to watch a kestrel hanging perfectly still in the wind.`,
        `Rain caught you halfway to Bronte. ${name} made room under a tiny umbrella. You got one dry shoulder each.`,
        `You and ${name} took the steps down to the rock pool and spent ten minutes watching a crab rearrange its pebbles.`,
      ];
  // Keep one position per activity even when years pass between outings.
  const prefix = activity + ":story:";
  const index = s.memories.findIndex((key) => key.startsWith(prefix));
  const previous = stories.findIndex(
    (_, i) => s.memories[index] === prefix + i,
  );
  const next = (previous + 1) % stories.length;
  if (index < 0) s.memories.push(prefix + next);
  else s.memories[index] = prefix + next;
  return stories[next];
}

export function activityInvitation(s: Life): Life["choice"] {
  if (!closeToPeer(s) || s.energy < 20 || s.memories.includes("peer:invited"))
    return null;
  // Someone who left angry doesn't ring about whales.
  const ex = partedFrom(s);
  if (ex && (ex.temper === "bitter" || s.age < ex.age + 2)) return null;
  const activity = firstPeerActivity(s);
  if (!activity) return null;
  const trivia = activity === "peer:trivia";
  const name = s.people.peer.name;
  return {
    title: trivia ? "One point short" : "Back to the headland",
    text: trivia
      ? `${name} texts. "Three hearts in an octopus. I've done my homework. Want to try for first place at trivia on Thursday?"`
      : `${name} calls. "Someone spotted whales off Bronte this morning. I've borrowed binoculars. Coming?"`,
    options: {
      "peer:join": trivia
        ? "Enter as a team (20 energy)"
        : "Walk to the lookout (20 energy)",
      "peer:pass": "Sit this one out",
    },
  };
}
const partedFrom = (s: Life) =>
  s.dating
    ? undefined
    : s.exes?.find((e) => e.id === (s.connections?.active ?? "original"));
// Nobody goes to trivia this year with an ex they fell out with.
export const justSplit = (s: Life) => {
  const ex = partedFrom(s);
  return !!ex && ex.age === s.age && ex.temper !== "kind";
};
export function peerOptions(s: Life) {
  if (justSplit(s)) return { "peer:chat": "Hand back the keys" };
  const options: Record<string, string> = {};
  options["peer:chat"] = s.dating
    ? "Talk about your future"
    : (projectUpdate(s)?.chat ?? "Get to know each other");
  const wentOut = s.used.some(
    (key) =>
      Object.hasOwn(peerActivities, key) ||
      projects.some(({ id }) => id === key),
  );
  if (!wentOut) {
    Object.assign(options, peerActivities);
    if (s.age >= 24 && !s.dating && closeToPeer(s)) {
      for (const { id, requires, label } of projects)
        if (s.memories.includes(requires) && !s.memories.includes(id))
          options[id] = label;
    }
  }
  return options;
}
export function interactPeer(s: Life, command: string): boolean {
  const note = (text: string) => s.log.push({ age: s.age, text });
  const project = projects.find(({ id }) => id === command);
  if (project) {
    const peer = s.people.peer;
    peer.closeness = clamp(peer.closeness + 8);
    s.memories.push(command);
    note(project.story(peer.name));
    return true;
  }
  if (command === "peer:pass") {
    s.memories.push("peer:invited");
    note(
      `You told ${s.people.peer.name} you couldn't make it. "No worries. Catch you later!"`,
    );
    return true;
  }
  const joining = command === "peer:join";
  if (joining || Object.hasOwn(peerActivities, command)) {
    const peer = s.people.peer;
    const first = firstPeerActivity(s);
    if (joining) {
      if (!first) return false;
      s.memories.push(
        "peer:invited",
        first === "peer:trivia" ? "peer:triviaWin" : "peer:calf",
      );
      s.used.push(first);
      spendEnergy(s, 20);
    }
    peer.trust = clamp(peer.trust + 6);
    peer.closeness = clamp(peer.closeness + 10);
    const trivia = (joining ? first : command) === "peer:trivia";
    if (trivia) s.skill = clamp(s.skill + 5);
    else s.fitness = clamp(s.fitness + 5);
    if (!joining && s.memories.includes(command)) {
      note(repeatOuting(s, command));
      return true;
    }
    if (!joining) s.memories.push(command);
    if (trivia) {
      note(
        joining
          ? `You and ${peer.name} won trivia by one point. The deciding question was about squid.`
          : `You and ${peer.name} came second at trivia. Neither of you will ever forget how many hearts an octopus has.`,
      );
    } else {
      note(
        joining
          ? `${peer.name} spotted the first spout. A calf surfaced beside its mother before you could get the binoculars in focus.`
          : `You and ${peer.name} took the coastal track to Bronte. You spent half an hour on the headland looking for whales.`,
      );
    }
    return true;
  }
  if (command === "peer:chat") {
    const peer = s.people.peer;
    peer.trust = clamp(peer.trust + 8);
    peer.closeness = clamp(peer.closeness + 10);
    const update = !s.dating && projectUpdate(s);
    if (update) {
      s.memories.push(update.id + ":chat");
      note(
        update.id === "peer:hostTrivia" &&
          s.memories.includes("peer:hostTrivia:return")
          ? `${peer.name} showed you the next quiz night menu. The baker wants you both to suggest a mystery ingredient this time.`
          : update.followUp(peer.name),
      );
      return true;
    }
    note(
      justSplit(s)
        ? `You met ${peer.name} to hand back the keys. You talked about the weather and almost managed it.`
        : s.dating
          ? vary(
              s,
              [
                `You and ${peer.name} talked about what you each want from the next few years.`,
                `You and ${peer.name} made a list of places to live one day. Neither of you put this one on it.`,
                `${peer.name} told you something they’d been putting off. It was smaller than they’d made it.`,
                `You and ${peer.name} planned the next five years on the back of a gas bill, then paid the gas bill.`,
                `${peer.name} asked what you’d do with one more day a week. You talked until it was the next one.`,
              ],
              0,
            )
          : vary(
              s,
              [
                `You and ${peer.name} went for a walk and traded embarrassing stories from school.`,
                `You and ${peer.name} had one coffee that lasted three hours. Most of it was about school.`,
                `${peer.name} showed you photos from before you met. There was a period with a hat.`,
                `You helped ${peer.name} carry a table up four flights. It didn’t fit through the door.`,
              ],
              0,
            ),
    );
    return true;
  }
  return false;
}
