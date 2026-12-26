import type { Life } from "../life";
import { clamp } from "./shared";
export const peerActivities = {
  "peer:trivia": "Team up for trivia",
  "peer:coast": "Walk the coastal track",
};
export const closeToPeer = (s: Life) => s.people.peer.closeness >= 40;
const firstPeerActivity = (s: Life) =>
  s.memories.find((key) => Object.hasOwn(peerActivities, key));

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
    : "Get to know each other";
  if (!s.used.some((key) => Object.hasOwn(peerActivities, key)))
    Object.assign(options, peerActivities);
  return options;
}
export function interactPeer(s: Life, command: string): boolean {
  const note = (text: string) => s.log.push({ age: s.age, text });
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
      s.memories.push("peer:invited");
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
    note(
      s.dating
        ? `You and ${peer.name} talked about what you each want from the next few years.`
        : `You and ${peer.name} went for a walk and traded embarrassing stories from school.`,
    );
    return true;
  }
  return false;
}
