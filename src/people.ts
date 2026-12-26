import type { Life } from "./life";

export const contacts = ["mum", "dad", "friend", "peer"] as const;
export type Contact = (typeof contacts)[number];
type Person = { name: string; closeness: number; trust: number };
type Parent = Person & { strict: boolean; lostAt: number };
export type People = { mum: Parent; dad: Parent; friend: Person; peer: Person };
export const clamp = (n: number) => Math.min(100, Math.max(0, n));

export function createPeople(seed: number): People {
  const parent = (name: string, strict: boolean, lostAt: number): Parent => ({
    name,
    strict,
    lostAt,
    trust: 60,
    closeness: 65,
  });
  return {
    mum: parent(
      ["Priya", "Grace", "Nadia"][seed % 3],
      seed % 2 === 0,
      57 + (seed % 8),
    ),
    dad: parent(
      ["Dev", "James", "Omar"][Math.floor(seed / 3) % 3],
      seed % 2 !== 0,
      50 + (seed % 7),
    ),
    friend: {
      name: ["Maya", "Leo", "Riley"][seed % 3],
      trust: 60,
      closeness: 50,
    },
    peer: {
      name: ["Alex", "Sam", "Jamie"][Math.floor(seed / 3) % 3],
      trust: 40,
      closeness: 20,
    },
  };
}

export function known(s: Life, id: Contact) {
  if (id === "friend") return s.age >= 5;
  if (id === "peer") return s.age >= 19;
  return true;
}
export const eligible = (s: Life) => s.nsfw && s.age >= 19 && s.dating;

type Outing = {
  id: string;
  label: string;
  available: (life: Life) => boolean;
  benefit: "skill" | "fitness" | "mood";
  story: (name: string) => string;
};

const outings: Outing[] = [
  {
    id: "friend:parkrun",
    label: "Run a relay in the park",
    available: (s) => s.memories.includes("fairRun"),
    benefit: "fitness",
    story: (name) =>
      `You and ${name} took turns running laps with a water bottle for a baton. You still remembered the handover from the school fair.`,
  },
  {
    id: "friend:toasties",
    label: "Recreate the fair toasties",
    available: (s) => s.memories.includes("fairFood"),
    benefit: "mood",
    story: (name) =>
      `You and ${name} made the toasties that sold out at school. For once you got to eat one while the cheese was still hot.`,
  },
  {
    id: "friend:breakfast",
    label: "Meet for an early breakfast",
    available: (s) => s.helped,
    benefit: "mood",
    story: (name) =>
      `Over breakfast, ${name} told you what the spare key meant. "It was the first night in weeks I slept right through."`,
  },
  {
    id: "friend:arcade",
    label: "Revive your school game",
    available: (s) => s.memories.includes("fairGame"),
    benefit: "skill",
    story: (name) =>
      `${name} still knew the trick to dodging the magpie. You spent the evening building a second level just to catch them out.`,
  },
];

const peerActivities = {
  "peer:trivia": "Team up for trivia",
  "peer:coast": "Walk the coastal track",
};
export const closeToPeer = (s: Life) => s.people.peer.closeness >= 40;
const firstPeerActivity = (s: Life) =>
  s.memories.find((key) => Object.hasOwn(peerActivities, key));

function datingInterest(s: Life) {
  const preference = s.seed % 7;
  if (preference === 1) return "friends";
  if ((preference === 2 || preference === 3) && !closeToPeer(s)) return "wait";
  return "interested";
}

export const isEx = (s: Life) => s.memories.includes("peer:end");
const distance = ["peer:apart1", "peer:apart2", "peer:apart3"];

function endRelationship(s: Life, text: string) {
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

export function partnerTime(s: Life) {
  return s.used.some(
    (key) =>
      key === "date" ||
      key === "peer:chat" ||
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
  return {
    title: "Two separate lives",
    text: `${s.people.peer.name} puts down the phone. "I miss us. Can we make time for each other? If another year goes by like this, I can't stay."`,
    options: {
      "peer:ritual": "Make Sunday breakfast a tradition (20 energy)",
      "peer:promise": "Promise to make time before your next birthday",
      "peer:discussSplit": "Discuss ending the relationship",
    },
  };
}
const closedToDating = (s: Life) =>
  isEx(s) || s.memories.includes("peer:friendsOnly");

export function peerInvitation(s: Life): Life["choice"] {
  if (!closeToPeer(s)) return null;
  if (!s.dating && s.memories.includes("peer:wait") && !closedToDating(s))
    return {
      title: "Dinner for two",
      text: `${s.people.peer.name} calls. "Remember when I asked for time? I'd like to take you out for dinner this weekend. As a date, if you're still interested."`,
      options: {
        "peer:acceptDate": "Go on a date (20 energy)",
        "peer:friendsOnly": "Keep things platonic",
      },
    };
  if (s.memories.includes("peer:invited")) return null;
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

export function socialOptions(s: Life, id: Contact) {
  const options: Record<string, string> = {};
  if (!known(s, id) || s.choice || s.age >= s.end) return options;
  const breakup = "End relationship (0 energy)";
  if (s.energy < 20) {
    if (id === "peer" && s.dating) options["peer:breakup"] = breakup;
    return options;
  }
  if (id === "friend") {
    if (
      !s.used.includes("visit") &&
      !outings.some((o) => s.used.includes(o.id))
    ) {
      options.visit = "Catch up with " + s.people.friend.name;
      if (s.age >= 18 && s.people.friend.trust >= 45)
        for (const outing of outings)
          if (outing.available(s)) options[outing.id] = outing.label;
    }
    options["friend:talk"] = "Have a heart-to-heart";
    if (
      s.age >= 18 &&
      s.age < 65 &&
      s.people.friend.trust >= 45 &&
      !s.memories.includes("friend:interview")
    )
      options["friend:interview"] = "Help prepare for a job interview";
    if (s.memories.includes("betrayed") && !s.memories.includes("apologised"))
      options["friend:repair"] = "Apologise for sharing the secret";
  }
  if (id === "peer") {
    options["peer:chat"] = s.dating
      ? "Talk about your future"
      : "Get to know each other";
    if (!s.used.some((key) => Object.hasOwn(peerActivities, key)))
      Object.assign(options, peerActivities);
    if (s.dating || (!closedToDating(s) && !s.memories.includes("peer:wait")))
      options.date =
        (s.dating ? "Go on a date with " : "Ask out ") + s.people.peer.name;
    if (s.dating && !s.used.includes("date"))
      options["peer:plan"] = "Plan a date";
    if (eligible(s)) options.ask = "Talk about sex";
    if (s.dating) options["peer:breakup"] = breakup;
  }
  if (id === "mum" || id === "dad") {
    const person = s.people[id];
    if (s.age >= person.lostAt) {
      if (!s.used.includes(id + ":remember"))
        options[id + ":remember"] = "Revisit a memory";
      return options;
    }
    options[id + ":time"] =
      s.age < 2
        ? "Reach for a cuddle"
        : s.age < 18
          ? "Spend time together"
          : "Visit for lunch";
    if (s.age >= 5)
      options[id + ":advice"] =
        s.age < 18 ? "Ask for help with school" : "Ask for career advice";
    const asked = (action: string) =>
      s.used.includes("mum:" + action) || s.used.includes("dad:" + action);
    if (s.age >= 6 && s.age < 18 && !asked("money"))
      options[id + ":money"] = "Ask for $20 pocket money";
    if (s.age >= 8 && s.age < 18 && !asked("outing"))
      options[id + ":outing"] = "Ask to go to the night market";
    if (person.trust < 60)
      options[id + ":repair"] = "Apologise and make amends";
  }
  for (const key of s.used) delete options[key];
  return options;
}

function heartToHeart(s: Life) {
  const friend = s.people.friend;
  const { name, trust } = friend;
  const guarded = trust < 45;
  if (!guarded) friend.closeness = clamp(friend.closeness + 8);

  const callbacks = [
    [
      "friend:listen",
      `${name} tried out the last line on you again. This time there was no hesitation.`,
    ],
    [
      "friend:critique",
      `"Let's leave the editing to me," ${name} said. You changed the subject.`,
    ],
    [
      "friend:rehearse",
      `${name} still has the page you marked up before the reading. In the margin, in your handwriting: "Wait for them to stop laughing."`,
    ],
    [
      "friend:attend",
      `${name} told you why you got that little nod at the library. "I was checking you were still awake."`,
    ],
  ];
  const callback = callbacks.find(([id]) => s.memories.includes(id));
  const kept = s.memories.includes("keptSecret");
  const lines = guarded
    ? [
        `${name} changed the subject. It might take a few more visits to feel comfortable talking again.`,
        `You asked how things were going. "Fine," said ${name}, and asked how you were doing instead.`,
        `${name} folded the corner of a page back and forth. You let the silence sit for a while.`,
      ]
    : [
        kept
          ? `${name} let you read another story. This time, your name was in the dedication.`
          : `${name} showed you a new notebook. You waited for an invitation before opening it.`,
        `You told ${name} about a day you wished you could do over. Together you came up with three better endings.`,
        `${name} asked what you were afraid of. You both said the same thing at once, then laughed so hard you forgot to be embarrassed.`,
      ];

  // Keep one marker for the last conversation, even across decades of visits.
  const index = s.memories.findIndex((id) => id.startsWith("friend:topic:"));
  const previous = index < 0 ? "" : s.memories.splice(index, 1)[0];
  const prefix = "friend:topic:" + (callback?.[0] ?? "notebook") + ":";
  if (callback && !previous.startsWith(prefix)) {
    s.memories.push(prefix + "recall");
    return callback[1];
  }
  const last = lines.findIndex((_, i) => previous === prefix + i);
  const next = (last + 1) % lines.length;
  s.memories.push(prefix + next);
  return lines[next];
}

function afterSchool(s: Life): Life["choice"] {
  const { name } = s.people.friend;
  const idea = s.memories.includes("coding")
    ? [
        "playtest",
        "Test the magpie game",
        `${name} pulls up a chair. "Bet I can beat your game without touching the handlebars."`,
      ]
    : s.memories.includes("athletics")
      ? [
          "relay",
          "Practise baton changes",
          `${name} waves a rolled-up newspaper. "Show me how you pass the baton without looking back?"`,
        ]
      : s.memories.includes("map")
        ? [
            "trail",
            "Follow the clues",
            `${name} has drawn a tiny X on a scrap of paper. "I hid something better than a biscuit this time."`,
          ]
        : [
            "sprint",
            "Race round the playground",
            `${name} taps the fig tree. "First one round the playground gets to pick the next finish line."`,
          ];
  const [activity, label, text] = idea;
  return {
    title: "After school",
    text,
    options: {
      ["friend:" + activity]: label,
      "friend:snack": "Share a snack and chat instead",
    },
  };
}

export function interact(s: Life, command: string): boolean {
  const [id, action] = command.split(":");
  const note = (text: string) => s.log.push({ age: s.age, text });
  const friend = s.people.friend;
  const outing = outings.find((o) => o.id === command);
  if (outing) {
    friend.closeness = clamp(friend.closeness + 12);
    friend.trust = clamp(friend.trust + 6);
    s[outing.benefit] = clamp(s[outing.benefit] + 5);
    note(outing.story(friend.name));
    return true;
  }
  if (command === "visit" && s.age < 18) {
    s.choice = afterSchool(s);
    return true;
  }
  const catchUp = (text: string) => {
    if (s.age < 12 && !s.memories.some((key) => key.startsWith("playground:")))
      s.memories.push("playground:" + action);
    friend.closeness = clamp(friend.closeness + 8);
    friend.trust = clamp(friend.trust + 12);
    note(text);
    return true;
  };
  switch (command) {
    case "friend:relay":
      s.fitness = clamp(s.fitness + 4);
      return catchUp(
        `By the fifth lap, ${friend.name} could take the baton at a sprint. You picked up the sports pages on the way back.`,
      );
    case "friend:playtest":
      s.skill = clamp(s.skill + 4);
      return catchUp(
        `${friend.name} found a gap in the fence. You spent the afternoon figuring out how the cyclist got off the map.`,
      );
    case "friend:trail":
      s.skill = clamp(s.skill + 4);
      return catchUp(
        `You solved ${friend.name}'s clues. Inside a matchbox under the bench was a medal made from a bottle cap.`,
      );
    case "friend:sprint":
      s.fitness = clamp(s.fitness + 4);
      return catchUp(
        `You and ${friend.name} raced until neither of you could remember who was winning.`,
      );
    case "friend:snack":
      s.mood = clamp(s.mood + 6);
      return catchUp(
        `You split a mandarin with ${friend.name} and tried to get the peel off in one piece.`,
      );
    case "visit": {
      const visits = [
        `You made dumplings with ${friend.name} and took the leftovers home.`,
        `You and ${friend.name} walked to the shops for milk and took the long way back.`,
        `You called ${friend.name} for five minutes. By the time you hung up, your tea was cold.`,
        `You played cards with ${friend.name}. Neither of you could remember the rules, so you made up your own.`,
      ];
      return catchUp(visits[(s.seed + s.age) % visits.length]);
    }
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
  if (command === "peer:ritual" || command === "peer:promise") {
    s.memories = s.memories.filter((key) => !distance.includes(key));
    s.memories.push(command);
    if (command === "peer:promise") {
      note(
        `You promised to talk, go on a date or share an activity before your next birthday. ${s.people.peer.name} said they'd leave if nothing changed.`,
      );
      return true;
    }
    s.energy -= 20;
    s.people.peer.closeness = clamp(s.people.peer.closeness + 8);
    note(
      `You and ${s.people.peer.name} set aside Sunday mornings. Even in busy years, there's time for toast and a second cup of tea.`,
    );
    return true;
  }
  if (command === "peer:breakup" || command === "peer:discussSplit") {
    s.choice = {
      title: "End the relationship?",
      text: `You can still spend time with ${s.people.peer.name} as friends, but you won't be able to date again in this life.`,
      options: {
        [command === "peer:discussSplit" ? "peer:resume" : "peer:cancel"]:
          "Stay together",
        "peer:end": "Confirm breakup",
      },
    };
    return true;
  }
  if (command === "peer:cancel") return true;
  if (command === "peer:resume") {
    s.choice = partnerCheckIn(s);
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
      s.energy -= 20;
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
        ? `You took ${peer.name} to the little restaurant where you first got together.`
        : `Over dinner, you and ${peer.name} decided to start dating.`,
    );
    s.dating = true;
    peer.closeness = clamp(peer.closeness + 25);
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
  if (id === "friend") {
    switch (action) {
      case "rehearseReview":
      case "passReview":
        s.memories = s.memories.filter((key) => key !== "review:pending");
        s.memories.push("review:answered");
        if (action === "passReview") {
          note(
            `You thanked ${friend.name} and decided to prepare on your own.`,
          );
        } else {
          s.energy -= 20;
          s.skill = clamp(s.skill + 10);
          friend.closeness = clamp(friend.closeness + 6);
          s.memories.push(command);
          note(
            `${friend.name} stopped you every time you said "we". By the end, you could explain exactly what you'd contributed.`,
          );
        }
        return true;
      case "interview":
        friend.trust = clamp(friend.trust + 6);
        s.memories.push(command);
        note(
          `You ran a mock interview for ${friend.name}. Halfway through the second round, the rehearsed answers gave way to stories about real work.`,
        );
        return true;
      case "talk":
        if (
          friend.trust < 45 ||
          s.memories.includes("keptSecret") ||
          s.memories.includes("betrayed")
        )
          note(heartToHeart(s));
        else
          s.choice = {
            title: "For your eyes only",
            text: `${friend.name} hands you a notebook full of stories. “Nobody else knows I write. Can we keep it that way?”`,
            options: {
              "friend:keep": "Read one together and keep it private",
              "friend:betray": "Show someone your favourite page anyway",
            },
          };
        return true;
      case "rehearse":
        friend.closeness = clamp(friend.closeness + 10);
        s.memories.push(command);
        note(
          `You timed ${friend.name}'s story at the kitchen table. At the library that night, the laughter lasted a full minute longer than you'd allowed for.`,
        );
        return true;
      case "attend":
        s.memories.push(command);
        friend.trust = clamp(friend.trust + 8);
        note(
          `You sat where ${friend.name} could see you and left your phone in your pocket. Halfway through the story, you got a tiny nod.`,
        );
        return true;
      case "listen":
        s.memories.push(command);
        friend.trust = clamp(friend.trust + 10);
        note(
          `You listened all the way through, even when ${friend.name} read the last line three different ways. "There. Now I know which one I like."`,
        );
        return true;
      case "critique":
        s.memories.push(command);
        friend.trust = clamp(friend.trust - 8);
        note(
          `You suggested cutting the first paragraph. "I asked you to listen," ${friend.name} said. You heard the notebook snap shut.`,
        );
        return true;
      case "busy":
        note(
          `You told ${friend.name} you couldn't give the story your full attention tonight. "Fair enough. I'll try it on the cat."`,
        );
        return true;
      case "pass":
        note(
          `You couldn't make it to the library. You sent ${friend.name} a good luck message before the doors opened.`,
        );
        return true;
      case "keep":
        friend.trust = clamp(friend.trust + 12);
        friend.closeness = clamp(friend.closeness + 8);
        s.memories.push("keptSecret");
        note(
          `You kept ${friend.name}’s stories private. You were the first person to hear the ending.`,
        );
        return true;
      case "betray":
        friend.trust = clamp(friend.trust - 45);
        friend.closeness = clamp(friend.closeness - 15);
        s.memories.push("betrayed");
        note(
          `Word got back to ${friend.name}. “I only gave that notebook to you.”`,
        );
        return true;
      case "repair":
        friend.trust = clamp(friend.trust + 10);
        s.memories.push("apologised");
        note(
          `You told ${friend.name} you were wrong to share the story. “Thanks. I still need time.”`,
        );
        return true;
    }
  }
  if (id !== "mum" && id !== "dad") return false;
  const who = id === "mum" ? "Mum" : "Dad";
  const person = s.people[id];
  switch (action) {
    case "record":
      person.closeness = clamp(person.closeness + 6);
      s.memories.push(command);
      note(
        `You recorded ${who} telling stories about the old photos. You promised to edit the recordings for the next family reunion.`,
      );
      return true;
    case "decline":
      note(
        `You told ${who} you couldn't take on the project. You spent the afternoon labelling photos together instead.`,
      );
      return true;
    case "finish":
      s.energy -= 40;
      person.trust = clamp(person.trust + 10);
      s.memories.push(command);
      note(
        `You edited late into the night. At the reunion, everyone went quiet for ${who}'s first story. By the third they were all shouting corrections.`,
      );
      return true;
    case "cancel":
      person.trust = clamp(person.trust - 12);
      note(
        `You gave ${who} the unedited recordings. "I wish you'd told me sooner. I could've asked someone else."`,
      );
      return true;
    case "advice":
      s.skill = clamp(s.skill + 5);
      person.closeness = clamp(person.closeness + 4);
      note(
        s.age < 18
          ? `${who} helped you practise a class presentation. The kitchen chairs stood in for your classmates.`
          : person.strict
            ? `${who} talked you through asking for a raise. You practised until you stopped apologising for asking.`
            : `${who} told you about a terrible first job and taught you how to spot a bad offer.`,
      );
      return true;
    case "remember":
      s.mood = clamp(s.mood + 5);
      if (s.memories.includes(id + ":finish")) {
        note(
          `You played the reunion recording. Before the first story, you heard ${who}'s voice asking if the little red light meant it was working.`,
        );
        return true;
      }
      note(
        s.memories.includes(id + ":boats")
          ? `You floated a paper boat down the gutter, just like you used to with ${who}.`
          : `You found ${who}’s handwriting on the back of a family photo and sat with it for a while.`,
      );
      return true;
    case "money":
      if (person.trust < 50)
        note(`${who} wants to rebuild trust before handing you money again.`);
      else {
        s.cash += 20;
        note(`${who} gave you $20 to spend however you like.`);
      }
      return true;
    case "outing": {
      const allowed =
        person.trust >= 55 &&
        (!person.strict || s.age >= 14 || person.trust >= 75);
      s.choice = {
        title: "The night market",
        text: allowed
          ? `${who} says you and ${friend.name} can go if you're home by nine.`
          : `${who} is worried about you and ${friend.name} coming home after dark. “Not on your own.”`,
        options: allowed
          ? {
              [id + ":go"]: "Go and be home by nine",
              [id + ":stay"]: "Stay home together",
            }
          : {
              [id + ":negotiate"]: `Ask ${who} to come too`,
              [id + ":stay"]: "Stay home together",
              [id + ":sneak"]: "Sneak out and risk losing trust",
            },
      };
      return true;
    }
    case "go":
    case "negotiate":
      s.memories.push("market:" + command);
      friend.closeness = clamp(friend.closeness + 8);
      person.trust = clamp(person.trust + 6);
      note(
        action === "go"
          ? `You shared hot doughnuts with ${friend.name} and made it home at 8:59. ${who} noticed.`
          : `${who} agreed to come along. You and ${friend.name} lost sight of the stalls while ${who} tried every free sample.`,
      );
      return true;
    case "stay":
      s.memories.push("market:" + command);
      person.closeness = clamp(person.closeness + 6);
      note(`You stayed in with ${who} and made your own market noodles.`);
      return true;
    case "sneak": {
      const caught = (s.seed + s.age) % 3 !== 1 || person.strict;
      friend.closeness = clamp(friend.closeness + 10);
      if (caught) {
        person.trust = clamp(person.trust - 25);
        s.memories.push("market:" + id + ":caught");
      }
      note(
        caught
          ? `You slipped out. ${who} was waiting at the bus stop when you got back. “I thought we had a deal.”`
          : `You and ${friend.name} caught the last bus home. ${who} never found out.`,
      );
      return true;
    }
    case "route":
      person.trust = clamp(person.trust + 9);
      note(
        `You walked ${who} through the route home, right down to the shortcut past the bakery. "You've really thought this through."`,
      );
      return true;
    case "cook":
      person.closeness = clamp(person.closeness + 8);
      note(
        `You and ${who} tried to make dumplings. Only three stayed shut. You ate the evidence over the sink.`,
      );
      return true;
    case "plan":
      person.trust = clamp(person.trust + 8);
      note(
        `You and ${who} picked a meeting spot by the ticket machine and agreed what to do if you missed the bus.`,
      );
      return true;
    case "space":
      note(
        `You asked for some time to think. ${who} left the bus timetable on the table.`,
      );
      return true;
    case "repair":
      person.trust = Math.min(60, person.trust + 12);
      note(
        `You apologised to ${who} and agreed to check in next time. It helped, but trust takes time.`,
      );
      return true;
  }
  if (action === "time") {
    if (s.age >= 5 && s.age < 18 && !s.memories.includes(id + ":boats"))
      s.memories.push(id + ":boats");
    person.closeness = clamp(person.closeness + 8);
    s.mood = clamp(s.mood + 5);
    note(
      s.age < 2
        ? `${who} held you against a shoulder and hummed until you fell asleep.`
        : s.age < 5
          ? `You made a blanket fort with ${who}. You insisted on a doorbell.`
          : s.age < 18
            ? `You and ${who} spent the afternoon folding paper boats and racing them down the gutter.`
            : `You had lunch with ${who} and left with enough leftovers for a week.`,
    );
    return true;
  }
  return false;
}

export function marketCheckIn(s: Life): Life["choice"] {
  const index = s.memories.findIndex((key) => key.startsWith("market:"));
  if (index < 0) return null;
  const [, id, outcome] = s.memories.splice(index, 1)[0].split(":");
  const who = id === "mum" ? "Mum" : "Dad";
  if (outcome !== "caught") {
    const memory =
      outcome === "go"
        ? "You made it home with a minute to spare."
        : outcome === "negotiate"
          ? "Thanks for taking me along. I still think about those free samples."
          : "Remember the noodles we made instead of going out? I liked having that evening with you.";
    return {
      title: "Market season",
      text: `${who} spots a poster for the night market. "${memory} Want to show me how you'd get home on your own, or shall we try another recipe?"`,
      options: {
        [id + ":route"]: "Talk through the route home",
        [id + ":cook"]: "Make dumplings together",
      },
    };
  }
  return {
    title: "The last bus",
    text: `${who} unfolds a timetable. "That night I waited at the bus stop, I had no idea where you were. What if you hadn't made the last bus?"`,
    options: {
      [id + ":plan"]: "Make a backup plan together",
      [id + ":space"]: "Ask for time to think",
    },
  };
}

export function reviewOffer(s: Life): Life["choice"] {
  if (
    !s.memories.includes("review:pending") ||
    s.people.friend.trust < 45 ||
    s.age >= 65
  )
    return null;
  return {
    title: "A practice run",
    text: `${s.people.friend.name} calls. "Remember when you helped me practise for my interview? My turn. Want to run through your case for a promotion?"`,
    options: {
      "friend:rehearseReview": "Practise together (20 energy)",
      "friend:passReview": "Prepare on your own",
    },
  };
}

export function writingRequest(s: Life): Life["choice"] {
  if (s.age === 36 && s.memories.includes("friend:attend"))
    return {
      title: "Just listen",
      text: `${s.people.friend.name} rings while you're washing up. "At the library, you put your phone away before I even got on stage. I remember that. Can I read you something over the phone? No advice this time. I just need to hear it out loud."`,
      options: {
        "friend:listen": "Put down the dishes and listen",
        "friend:critique": "Offer editing tips anyway",
        "friend:busy": "Say you can't talk tonight",
      },
    };
  if (s.age !== 34) return null;
  const betrayed = s.memories.includes("betrayed");
  if (!betrayed && !s.memories.includes("keptSecret")) return null;
  const { name, trust } = s.people.friend;
  const title = "Five minutes at the mic";
  const pass = "Wish them luck from home";
  if (betrayed && (!s.memories.includes("apologised") || trust < 60))
    return {
      title,
      text: `${name} sends a flyer. "I'm reading at the library tonight. After what happened with my notebook, I want to choose who hears this one. Could you sit up front? No recordings, please."`,
      options: {
        "friend:attend": "Sit up front and keep your phone away",
        "friend:pass": pass,
      },
    };
  const opening = betrayed
    ? "Your apology meant a lot. You've shown up for me since then, too."
    : "Remember that notebook you kept quiet about?";
  return {
    title,
    text: `${name} calls. "${opening} I'm reading a story at the library tonight. Five minutes, then they ring a bell. Can you time me?"`,
    options: {
      "friend:rehearse": "Practise together before the reading",
      "friend:pass": pass,
    },
  };
}

export function familyRequest(s: Life): Life["choice"] {
  if (s.age === 40) {
    const id = (["mum", "dad"] as const).find((parent) =>
      s.memories.includes(parent + ":record"),
    );
    if (!id) return null;
    const who = id === "mum" ? "Mum" : "Dad";
    return {
      title: "The reunion is tomorrow",
      text: `${who} texts you a photo of the speakers already set up in the hall. "How long will the stories run?" You still have hours of audio to cut down.`,
      options: {
        [id + ":finish"]: "Stay up and finish the edit (40 energy)",
        [id + ":cancel"]: "Admit you won't have it ready",
      },
    };
  }
  if (s.age !== 38) return null;
  const { mum, dad } = s.people;
  const id =
    mum.closeness === dad.closeness
      ? s.seed % 2 === 0
        ? "mum"
        : "dad"
      : mum.closeness > dad.closeness
        ? "mum"
        : "dad";
  const who = id === "mum" ? "Mum" : "Dad";
  return {
    title: "A shoebox of photos",
    text: `${who} calls. "I can still name everyone in these photos. Who else will remember them? Could you record me and put the stories together for the family reunion in two years?"`,
    options: {
      [id + ":record"]: "Record the stories and promise to edit them",
      [id + ":decline"]: "Just help label the photos",
    },
  };
}

export function familyBirthday(s: Life) {
  for (const id of ["mum", "dad"] as const) {
    const parent = s.people[id];
    if (s.age !== parent.lostAt) continue;
    s.mood = clamp(s.mood - 12);
    const who = id === "mum" ? "Mum" : "Dad";
    s.log.push({
      age: s.age,
      text: `${who} passed away. ${parent.closeness >= 80 ? "You kept reaching for the phone to share little bits of your day." : "The family gathered to sort through old photographs."}`,
    });
  }
}
