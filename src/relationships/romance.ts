import { rememberEx } from "./exes";
import { settle, terms } from "./divorce";
import { closeMoney } from "./sharedMoney";
import type { Life } from "../life";
import { vary } from "../wording";
import {
  clamp,
  currentHousing,
  city,
  rentIn,
  money,
  spendEnergy,
  withinEnergy,
} from "./shared";
import { closeToPeer, peerActivities } from "./peer";
export const eligible = (s: Life) => s.nsfw && s.age >= 19 && s.dating;
function datingInterest(s: Life) {
  if (s.connections && s.connections.active !== "original") return "interested";
  const preference = s.seed % 7;
  if (preference === 1) return "friends";
  if ((preference === 2 || preference === 3) && !closeToPeer(s)) return "wait";
  return "interested";
}

export const isEx = (s: Life) => s.memories.includes("peer:end");
export function datingStart(s: Life) {
  const key = s.memories.find((id) => id.startsWith("peer:since:"));
  if (!key) return null;
  const age = Number(key.slice("peer:since:".length));
  return Number.isInteger(age) && age >= 19 && age <= s.age ? age : null;
}
export function married(s: Life) {
  return s.memories.includes("vows:quiet") || s.memories.includes("vows:hall");
}
const distance = ["peer:apart1", "peer:apart2", "peer:apart3"];

export function endRelationship(s: Life, text: string, agreement?: string) {
  rememberEx(s, agreement);
  if (currentHousing(s) === "together") {
    s.home = "Studio";
    text += ` You kept the studio. Living alone costs ${money(rentIn(city(s), "studio"))} a month before child expenses.`;
  }
  if (married(s)) {
    s.memories.push("peer:divorce");
    text += " You finalised the divorce.";
  }
  closeMoney(s, "split");
  s.dating = false;
  s.memories = s.memories.filter(
    (key) =>
      !distance.includes(key) &&
      key !== "peer:promise" &&
      key !== "peer:ritual",
  );
  s.memories.push("peer:end");
  s.people.peer.closeness = clamp(s.people.peer.closeness - 15);
  s.log.push({ age: s.age, text });
}

// A partner’s death. Their name stays in your story and out of your contacts.
export function losePartner(s: Life) {
  const peer = s.people.peer;
  if (married(s)) s.cash += 20000;
  if (currentHousing(s) === "together") s.home = "Studio";
  closeMoney(s, "loss");
  s.dating = false;
  s.memories = s.memories.filter(
    (k) => !/^peer:(apart\d|promise|ritual)$/.test(k) && k !== "will:partner",
  );
  s.memories.push("peer:lost:" + s.age);
  peer.closeness = 0;
  if (s.lovers) {
    delete s.lovers.open;
    s.lovers.risk = 0;
  }
  s.mood = clamp(s.mood - 25);
  const mind = (s.mind ??= {
    stress: 0,
    struggling: false,
    waiting: false,
    reason: "grief",
  });
  mind.reason = "grief";
  mind.stress = Math.min(10, mind.stress + 4);
}

export function partnerTime(s: Life) {
  return s.used.some(
    (key) =>
      key === "date" ||
      key === "wedding" ||
      key === "propose" ||
      key === "peer:chat" ||
      /^heart:do:(learn|gesture|out|help|letter|terms)$/.test(key) ||
      Object.hasOwn(peerActivities, key),
  );
}

export function partnerYear(s: Life) {
  if (!s.dating || s.age === s.end || s.memories.includes("peer:ritual"))
    return;
  const together = partnerTime(s);
  const index = s.memories.findIndex((key) => distance.includes(key));
  const previous =
    index < 0 ? -1 : distance.indexOf(s.memories.splice(index, 1)[0]);
  if (s.memories.includes("peer:promise")) {
    const peer = s.people.peer;
    if (!together) {
      endRelationship(
        s,
        `"I can't keep waiting for us to find time." ${peer.name} ended the relationship.`,
      );
      return;
    }
    s.memories = s.memories.filter((key) => key !== "peer:promise");
    peer.trust = clamp(peer.trust + 8);
    s.log.push({
      age: s.age,
      text: `${peer.name} noticed you kept your promise to make time together.`,
    });
  }
  if (together) return;
  s.people.peer.closeness = clamp(s.people.peer.closeness - 3);
  s.memories.push(distance[Math.min(previous + 1, distance.length - 1)]);
}

export function partnerCheckIn(s: Life): Life["choice"] {
  if (!s.dating || !s.memories.includes("peer:apart3")) return null;
  const checkIn = {
    title: "Two separate lives",
    text: `${s.people.peer.name} puts down the phone. "I miss us. Can we make time for each other? If another year goes by like this, I can't stay."`,
    options: {
      "peer:ritual": "Make Sunday breakfast a tradition (20 energy)",
      "peer:promise": "Promise to make time before your next birthday",
      "peer:discussSplit": "Discuss ending the relationship",
    },
  };
  return withinEnergy(s, checkIn, "peer:ritual", 20, "A weekly breakfast");
}
const closedToDating = (s: Life) =>
  isEx(s) || s.memories.includes("peer:friendsOnly");

export function dinnerInvitation(s: Life): Life["choice"] {
  // Saying no here is final, so a tired year waits for the next birthday.
  if (!closeToPeer(s) || s.energy < 20) return null;
  if (!s.dating && s.memories.includes("peer:wait") && !closedToDating(s))
    return {
      title: "Dinner for two",
      text: `${s.people.peer.name} calls. "Remember when I asked for time? I'd like to take you out for dinner this weekend. As a date, if you're still interested."`,
      options: {
        "peer:acceptDate": "Go on a date (20 energy)",
        "peer:friendsOnly": "Keep things platonic",
      },
    };
  return null;
}
export function romanceOptions(s: Life) {
  const options: Record<string, string> = {};
  const breakup = married(s)
    ? "Discuss divorce (0 energy)"
    : "End relationship (0 energy)";
  if (s.energy >= 20) {
    if (s.dating || (!closedToDating(s) && !s.memories.includes("peer:wait")))
      options.date =
        (s.dating ? "Go on a date with " : "Ask out ") + s.people.peer.name;
    if (s.dating && !s.used.includes("date"))
      options["peer:plan"] = "Plan a date";
    if (eligible(s)) options.ask = "Talk about sex";
  }
  if (s.dating) options["peer:breakup"] = breakup;
  return options;
}
export function interactRomance(s: Life, command: string): boolean {
  const note = (text: string) => s.log.push({ age: s.age, text });
  if (command === "peer:ritual" || command === "peer:promise") {
    s.memories = s.memories.filter((key) => !distance.includes(key));
    s.memories.push(command);
    if (command === "peer:promise") {
      note(
        `You promised to talk, go on a date or share an activity before your next birthday. ${s.people.peer.name} said they'd leave if nothing changed.`,
      );
      return true;
    }
    spendEnergy(s, 20);
    s.people.peer.closeness = clamp(s.people.peer.closeness + 8);
    note(
      `You and ${s.people.peer.name} set aside Sunday mornings. Even in busy years, there's time for toast and a second cup of tea.`,
    );
    return true;
  }
  if (command === "peer:breakup" || command === "peer:discussSplit") {
    const agreement = married(s) ? terms(s) : null;
    s.choice = {
      title: married(s) ? "End the marriage?" : "End the relationship?",
      text:
        `You and ${s.people.peer.name} can stay friends, but you can’t ask them out again. If you get back together, it’ll be because they ask.` +
        (currentHousing(s) === "together"
          ? ` You’ll keep the studio at ${money(rentIn(city(s), "studio"))} a month before child expenses.`
          : "") +
        (agreement?.text ?? ""),
      options: {
        ...agreement?.options,
        [command === "peer:discussSplit" ? "peer:resume" : "peer:cancel"]:
          "Stay together",
        ...(agreement && !agreement.agreed
          ? {}
          : { "peer:end": agreement ? "Confirm divorce" : "Confirm breakup" }),
      },
    };
    return true;
  }
  if (command === "peer:cancel") return true;
  if (command === "peer:resume") {
    s.choice = partnerCheckIn(s);
    return true;
  }
  if (
    s.dating &&
    married(s) &&
    [
      "peer:court",
      "peer:divide",
      "peer:buyout",
      "peer:sofa",
      "peer:weekends",
    ].includes(command)
  ) {
    const result = settle(s, command);
    if (!result) return false;
    endRelationship(s, result, command);
    return true;
  }
  if (command === "peer:end") {
    endRelationship(
      s,
      `You told ${s.people.peer.name} you wanted to end the relationship. It was a quiet walk home.`,
    );
    return true;
  }
  if (command === "peer:friendsOnly") {
    s.memories.push(command);
    note(
      `You told ${s.people.peer.name} you'd rather stay friends. "Thanks for telling me. See you next week?"`,
    );
    return true;
  }
  if (command === "date" || command === "peer:acceptDate") {
    const peer = s.people.peer;
    if (command === "peer:acceptDate") {
      s.used.push("date");
      spendEnergy(s, 20);
    }
    const interest = s.dating ? "interested" : datingInterest(s);
    if (interest === "wait") {
      s.memories.push("peer:wait");
      note(
        `${peer.name} said, "I'd like to get to know you better first. Let me be the one to ask next time."`,
      );
      return true;
    }
    if (interest === "friends") {
      s.memories.push("peer:friendsOnly");
      note(
        `${peer.name} shook their head. "I like spending time with you, but I'd like to stay friends." You thanked them for being honest.`,
      );
      return true;
    }
    note(
      s.dating
        ? vary(s, [
            `You took ${peer.name} to the little restaurant where you first got together.`,
            `You and ${peer.name} got dressed up, found the restaurant shut and ate noodles on a wall.`,
            `You cooked for ${peer.name}. The smoke alarm got involved during the second course.`,
            `You and ${peer.name} saw a play. You both hated it and talked about it for a week.`,
            `${peer.name} picked the place this time. You had to look up half the menu.`,
            `You took ${peer.name} rowing. You went in a circle, then in the other circle.`,
            `You and ${peer.name} walked home the long way with your shoes in your hands.`,
            `You and ${peer.name} went to an auction for fun and came home with a lamp.`,
          ])
        : `Over dinner, you and ${peer.name} decided to start dating.`,
    );
    if (!s.dating) s.memories.push("peer:since:" + s.age);
    s.dating = true;
    peer.closeness = clamp(peer.closeness + 25);
    return true;
  }
  return false;
}
