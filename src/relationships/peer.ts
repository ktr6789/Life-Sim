import type { Life } from "../life";
import { clamp } from "./shared";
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

export function activityInvitation(s: Life): Life["choice"] {
  if (!closeToPeer(s) || s.memories.includes("peer:invited")) return null;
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
export function peerOptions(s: Life) {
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
      s.energy -= 20;
    } else if (!first) s.memories.push(command);
    peer.trust = clamp(peer.trust + 6);
    peer.closeness = clamp(peer.closeness + 10);
    if ((joining ? first : command) === "peer:trivia") {
      s.skill = clamp(s.skill + 5);
      note(
        joining
          ? `You and ${peer.name} won trivia by one point. The deciding question was about squid.`
          : `You and ${peer.name} came second at trivia. Neither of you will ever forget how many hearts an octopus has.`,
      );
    } else {
      s.fitness = clamp(s.fitness + 5);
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
      note(update.followUp(peer.name));
      return true;
    }
    note(
      s.dating
        ? `You and ${peer.name} talked about what you each want from the next few years.`
        : `You and ${peer.name} went for a walk and traded embarrassing stories from school.`,
    );
    return true;
  }
  return false;
}
