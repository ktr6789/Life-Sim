import type { Life } from "../life";
import { vary } from "../wording";
import { clamp, currentHousing, spendEnergy, withinEnergy } from "./shared";
type Outing = {
  id: string;
  label: string;
  available: (life: Life) => boolean;
  benefit: "skill" | "fitness" | "mood";
  story: (name: string, life: Life) => string;
  revisit: (name: string) => string;
};

const outings: Outing[] = [
  {
    id: "friend:geocache",
    revisit: (name) =>
      `You and ${name} checked the tin by the harbour. Someone had drawn a little podium in the logbook and signed it "Gold medallist, age 7".`,
    label: "Go geocaching by the harbour",
    available: (s) => s.memories.includes("hideClues"),
    benefit: "skill",
    story: (name) =>
      `You found a tin tucked under a harbour lookout. While you signed the logbook, ${name} slipped in a bottle cap threaded with ribbon. "Next kid gets a medal too."`,
  },
  {
    id: "friend:stairs",
    revisit: (name) =>
      `This time you drew a chalk finish line by the library. ${name} beat you by a shoelace and insisted on a photo before the rain washed it away.`,
    label: "Race back to the library steps",
    available: (s) => s.memories.includes("raceAgain"),
    benefit: "fitness",
    story: (name) =>
      `You and ${name} raced to the library steps. A new ramp split the finish line in two. You each claimed a win and walked back arguing about the rules.`,
  },
  {
    id: "friend:market",
    revisit: (name) =>
      `You and ${name} peeled your mandarins in complete silence. The fruit seller leaned over the counter. "Are we allowed to clap yet?"`,
    label: "Settle the mandarin contest at the markets",
    available: (s) => s.memories.includes("peelContest"),
    benefit: "mood",
    story: (name) =>
      `You picked two mandarins at the markets. When ${name} pulled out a tape measure, you laughed so hard your peel snapped halfway round.`,
  },
  {
    id: "friend:parkrun",
    revisit: (name) =>
      `Halfway round the oval, ${name} stopped to unscrew the baton. You'd both forgotten how thirsty a relay makes you.`,
    label: "Run a relay in the park",
    available: (s) => s.memories.includes("fairRun"),
    benefit: "fitness",
    story: (name) =>
      `You and ${name} took turns running laps with a water bottle for a baton. You still remembered the handover from the school fair.`,
  },
  {
    id: "friend:toasties",
    revisit: (name) =>
      `You and ${name} tried a blind taste test. The expensive cheese lost three votes to one, counting second helpings.`,
    label: "Recreate the fair toasties",
    available: (s) => s.memories.includes("fairFood"),
    benefit: "mood",
    story: (name) =>
      `You and ${name} made the toasties that sold out at school. For once you got to eat one while the cheese was still hot.`,
  },
  {
    id: "friend:breakfast",
    revisit: (name) =>
      `The café had changed hands. You and ${name} squeezed into your usual booth and spent breakfast trying to remember the old owner's name.`,
    label: "Meet for an early breakfast",
    available: (s) => s.helped,
    benefit: "mood",
    story: (name) =>
      `Over breakfast, ${name} told you what the spare key meant. "It was the first night in weeks I slept right through."`,
  },
  {
    id: "friend:unpack",
    label: "Sort through old books",
    available: (s) => s.age >= 21 && s.memories.includes("friend:rentalSearch"),
    benefit: "mood",
    story: (name) =>
      `You helped ${name} open the last box of books from the rental you found together. A folded list of places to call still marked a page in a detective novel. “I never did find out who took the pearls.”`,
    revisit: (name) =>
      `You spotted the detective novel on ${name}’s bookshelf. The list had moved all the way to the last page. “The parrot,” said ${name}. “Can you believe it?”`,
  },
  {
    id: "friend:housewarming",
    label: "Visit their new place",
    available: (s) =>
      s.age >= 24 &&
      (s.memories.includes("giftRent") || s.memories.includes("takeRepayment")),
    benefit: "mood",
    story: (name, s) =>
      s.memories.includes("giftRent")
        ? `“Your gift covered the deposit,” said ${name}, opening the front door. The old kettle was already boiling. You drank tea out of the only two mugs unpacked.`
        : `${name} had taped a copy of the bank transfer to the fridge. “Mattress and kettle,” you read aloud. “And now a table,” said ${name}, pouring the tea.`,
    revisit: (name) =>
      `You found the mugs without asking. “You know your way around now,” said ${name}. The old kettle still needed a tap on the lid.`,
  },
  {
    id: "friend:arcade",
    revisit: (name) =>
      `You watched ${name} coast through the second level backwards. "The magpie only looks left." You opened the code together.`,
    label: "Revive your school game",
    available: (s) => s.memories.includes("fairGame"),
    benefit: "skill",
    story: (name) =>
      `${name} still knew the trick to dodging the magpie. You spent the evening building a second level just to catch them out.`,
  },
];

function kitchenMemory(s: Life) {
  if (currentHousing(s) !== "share") return;
  return [
    "friend:washUp",
    "friend:leaveDishes",
    "friend:roster",
    "friend:supper",
  ].find((key) => s.memories.includes(key));
}

export function friendOptions(s: Life) {
  const options: Record<string, string> = {};
  if (currentHousing(s) === "share") {
    const memory = kitchenMemory(s);
    if (!memory) options["friend:chores"] = "Talk about chores";
    if (memory === "friend:leaveDishes")
      options["friend:washUp"] = "Apologise and clean the kitchen";
  }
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
    s.memories.includes("friend:critique") &&
    !s.memories.includes("friend:retract")
  )
    options["friend:retract"] = "Apologise for giving unwanted advice";
  if (
    s.age >= 18 &&
    s.age < 65 &&
    s.people.friend.trust >= 45 &&
    !s.memories.includes("friend:interview")
  )
    options["friend:interview"] = "Help prepare for a job interview";
  if (s.memories.includes("betrayed") && !s.memories.includes("apologised"))
    options["friend:repair"] = "Apologise for sharing the secret";
  return options;
}
function heartToHeart(s: Life) {
  const friend = s.people.friend;
  const { name, trust } = friend;
  const guarded = trust < 45;
  if (!guarded) friend.closeness = clamp(friend.closeness + 8);

  const callbacks = new Map([
    [
      "friend:bookIntro",
      `${name} showed you a letter from a retired bus driver. “He recognised his route from the story. He wants me to know the last bus left at eleven fifteen.”`,
    ],
    [
      "friend:bookSeat",
      `${name} asked if you’d spotted the woman taking notes at the launch. “She runs a book club. They want me to come along and defend the ending.”`,
    ],
    [
      "friend:bookPass",
      `${name} sent you a picture of a library shelf. “That gap between the two big books? Mine’s out on loan again.”`,
    ],
    [
      "friend:retract",
      `${name} spotted the pencil behind your ear. "Planning to use that?" You put it down. "Good. Here goes."`,
    ],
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
  ]);
  // An apology can happen before or after the launch.
  const topic = [...s.memories].reverse().find((id) => callbacks.has(id));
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
  const prefix = "friend:topic:" + (topic ?? "notebook") + ":";
  if (topic && !previous.startsWith(prefix)) {
    s.memories.push(prefix + "recall");
    return callbacks.get(topic)!;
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

export function interactFriend(s: Life, command: string): boolean {
  const note = (text: string) => s.log.push({ age: s.age, text });
  const [id, action] = command.split(":");
  const friend = s.people.friend;
  const outing = outings.find((o) => o.id === command);
  if (outing) {
    friend.closeness = clamp(friend.closeness + 12);
    friend.trust = clamp(friend.trust + 6);
    s[outing.benefit] = clamp(s[outing.benefit] + 5);
    const returning = s.memories.includes(command);
    if (!returning) s.memories.push(command);
    note(
      returning ? outing.revisit(friend.name) : outing.story(friend.name, s),
    );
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
      switch (kitchenMemory(s)) {
        case "friend:roster":
          return catchUp(
            `You found a new job on the roster. “Choose the washing-up music.” ${friend.name} handed you the speaker.`,
          );
        case "friend:supper":
          return catchUp(
            `You and ${friend.name} made soup from everything left in the fridge. Neither of you could remember buying the fennel.`,
          );
        case "friend:leaveDishes":
          note(
            `${friend.name} looked at the sink. “Can we sort the dishes out first?”`,
          );
          return true;
        case "friend:washUp":
          return catchUp(
            `You washed, ${friend.name} dried, and you kept talking long after the last plate was put away.`,
          );
      }
      const visits = [
        `You made dumplings with ${friend.name} and took the leftovers home.`,
        `You and ${friend.name} walked to the shops for milk and took the long way back.`,
        `You called ${friend.name} for five minutes. By the time you hung up, your tea was cold.`,
        `You played cards with ${friend.name}. Neither of you could remember the rules, so you made up your own.`,
        `${friend.name} needed a second opinion on a coat. You gave the wrong one.`,
        `You and ${friend.name} sat in the car outside the shop and finished the conversation.`,
        `${friend.name} dropped off a pie dish you’d lent them. It had a pie in it.`,
        `You helped ${friend.name} look for their keys. They were in the door.`,
      ];
      return catchUp(vary(s, visits));
    }
  }
  if (id === "friend") {
    switch (action) {
      case "visualCue":
      case "playtestCue":
      case "passCue":
        s.memories.push(command);
        if (action === "passCue") {
          note(
            `You and ${friend.name} wrote back to say you couldn't promise an update. You kept the player's sketch.`,
          );
          return true;
        }
        spendEnergy(s, 20);
        if (action === "visualCue") {
          s.skill = clamp(s.skill + 5);
          note(
            `You drew a swinging bell above the crossing. With the sound off, ${friend.name} braked just in time.`,
          );
        } else {
          friend.closeness = clamp(friend.closeness + 8);
          note(
            `You and ${friend.name} tested two signals with the player. “Keep the striped gate. I can see it even when I'm watching the road.” You shipped the fix that night.`,
          );
        }
        return true;
      case "chores":
        s.choice = {
          title: "The last clean mug",
          text: `${friend.name} is eating cereal out of a mug. “Every bowl we own is in the sink. Can we work something out?”`,
          options: {
            "friend:roster": "Make a washing-up roster",
            "friend:supper": "Take turns cooking and washing up",
            "friend:leaveDishes": "Leave the dishes for them",
          },
        };
        return true;
      case "roster":
        s.memories.push(command);
        friend.trust = clamp(friend.trust + 8);
        note(
          `You pinned a roster to the fridge door. ${friend.name} drew a tiny crown beside the person on weekend duty.`,
        );
        return true;
      case "supper":
        s.memories.push(command);
        friend.closeness = clamp(friend.closeness + 8);
        note(
          `You cooked dinner while ${friend.name} tackled the sink. Tomorrow you swap jobs.`,
        );
        return true;
      case "leaveDishes":
        s.memories.push(command);
        friend.trust = clamp(friend.trust - 10);
        note(
          `You went out. When you got back, ${friend.name} had washed one bowl and put it in their room.`,
        );
        return true;
      case "washUp":
        s.memories.push(command);
        friend.trust = clamp(friend.trust + 6);
        note(
          `You scrubbed the kitchen and apologised to ${friend.name}. The missing bowl was back in the cupboard by morning.`,
        );
        return true;
      case "rehearseReview":
      case "passReview":
        s.memories = s.memories.filter((key) => key !== "review:pending");
        s.memories.push("review:answered");
        if (action === "passReview") {
          note(
            `You thanked ${friend.name} and decided to prepare on your own.`,
          );
        } else {
          spendEnergy(s, 20);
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
      case "bookIntro":
      case "bookSeat":
      case "bookPass":
        s.memories.push(command);
        if (action === "bookPass") {
          note(
            `You sent congratulations from home. ${friend.name} sent back a photo of the last book on the table, signed and set aside for you.`,
          );
          return true;
        }
        spendEnergy(s, 20);
        friend.closeness = clamp(friend.closeness + 5);
        note(
          action === "bookIntro"
            ? `You introduced ${friend.name} and their first book, Last Bus to Bronte. “The first time you read here, you had five minutes,” you said. “Tonight we’ve got the whole library.”`
            : `From the back row you watched ${friend.name} open their first book, Last Bus to Bronte. Halfway down the first page, they looked up and gave you a little nod.`,
        );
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
      case "retract":
        s.memories.push(command);
        friend.trust = clamp(friend.trust + 5);
        note(
          `"You asked me to listen. I'm sorry I started picking it apart." ${friend.name} paused. "Thanks. I'm keeping that paragraph."`,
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
        s.memories.push(command);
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
  return false;
}
export function playerFeedback(s: Life): Life["choice"] {
  if (!s.memories.includes("friend:release") || s.energy < 20) return null;
  const options = {
    "friend:visualCue": "Animate the warning bell (20 energy)",
    "friend:playtestCue":
      "Invite the player to test a fix together (20 energy)",
    "friend:passCue": "Explain you can't make an update",
  };
  if (Object.keys(options).some((key) => s.memories.includes(key))) return null;
  return {
    title: "A letter from a player",
    text: `${s.people.friend.name} forwards a sketch of the railway crossing in your game. “I can't hear the bell, so I never know when to stop my bike. Could you give me something to watch for?”`,
    options,
  };
}

export function reviewOffer(s: Life): Life["choice"] {
  if (
    !s.memories.includes("review:pending") ||
    s.people.friend.trust < 45 ||
    s.energy < 20 ||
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
  if (s.age === 43) {
    const has = (action: string) => s.memories.includes("friend:" + action);
    if (!has("rehearse") && !has("attend") && !has("pass")) return null;
    const { name } = s.people.friend;
    const introduce = has("rehearse") || has("listen") || has("retract");
    const request = has("retract")
      ? "Remember that paragraph we argued about? It opens the book. Thanks for apologising. Will you introduce me?"
      : has("listen")
        ? "You heard all three endings. Want to introduce me and find out which one made it?"
        : has("rehearse")
          ? "Leave the stopwatch at home this time. Will you introduce me?"
          : has("critique")
            ? "I’m doing the talking this time. There’s a seat at the back if you’d like to listen."
            : "I’ve saved you a seat at the library. Can you come?";
    const role = introduce ? "friend:bookIntro" : "friend:bookSeat";
    const launch = {
      title: "A book launch",
      text: `${name} sends a photo of a stack of books. “My first collection of short stories, Last Bus to Bronte. ${request}”`,
      options: {
        [role]: introduce
          ? `Introduce ${name} (20 energy)`
          : "Take a seat at the reading (20 energy)",
        "friend:bookPass": "Send congratulations from home",
      },
    };
    return withinEnergy(s, launch, role, 20, "Going");
  }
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
