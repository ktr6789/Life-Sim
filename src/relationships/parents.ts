import { availableExtras } from "../familyBudget";
import { careWindow } from "./parentCare";
import type { Life } from "../life";
import { vary } from "../wording";
import { away } from "../crime/state";
import { leftOut } from "../storyMix";
import {
  clamp,
  familyParents,
  parentLabel,
  spendEnergy,
  withinEnergy,
} from "./shared";

function familyLunch(s: Life, id: "mum" | "dad", who: string) {
  const stories = [
    [
      "bake",
      `${who} lifted the lid of the recipe tin after lunch. You had each made a lemon slice. You cut both into squares and swapped half the trays.`,
    ],
    [
      "cook",
      `You and ${who} made dumplings for lunch. Every single one stayed shut. "I miss eating the broken ones over the sink."`,
    ],
    [
      "route",
      `${who} brought a paper bag to lunch. You knew the smell before you saw the buns from the bakery on your old shortcut home.`,
    ],
    [
      "plan",
      `You met ${who} for lunch by the ticket machine. The station had three new entrances, but neither of you had to ask where to wait.`,
    ],
  ];
  for (const [action, story] of stories) {
    const memory = id + ":" + action;
    if (
      s.memories.includes(memory) &&
      !s.memories.includes(memory + ":lunch")
    ) {
      s.memories.push(memory + ":lunch");
      return story;
    }
  }
  return vary(
    s,
    [
      `You had lunch with ${who} and left with enough leftovers for a week.`,
      `${who} was in the garden when you got there. Lunch was at three.`,
      `You fixed ${who}’s phone over lunch. It had been on silent since spring.`,
      `${who} told you a story you’d heard before. This time it had a different ending.`,
      `You did the crossword with ${who}. You weren’t allowed to hold the pen.`,
    ],
    0,
  );
}

function adviceStory(s: Life, id: "mum" | "dad", who: string) {
  const rehearsal = id + ":presentation";
  const callback = rehearsal + ":career";
  if (s.age < 18) {
    if (s.memories.includes(rehearsal))
      return `You lined up the kitchen chairs again. This time ${who} sat in the back row and put a hand up just as you were getting to the good bit.`;
    s.memories.push(rehearsal);
    return `${who} helped you practise a class presentation. The kitchen chairs stood in for your classmates.`;
  }
  if (s.memories.includes(rehearsal) && !s.memories.includes(callback)) {
    s.memories.push(callback);
    return s.people[id].strict
      ? `${who} lined up the kitchen chairs like you used to after school. “Convince them you deserve a raise.” By the third try you’d stopped saying sorry.`
      : `${who} turned the kitchen chairs into an interview panel. “That one looks familiar,” you said. “Same one who always puts a hand up at the end.”`;
  }
  return vary(s, [
    s.people[id].strict
      ? `${who} talked you through asking for a raise. You practised until you stopped apologising for asking.`
      : `${who} told you about a terrible first job and taught you how to spot a bad offer.`,
    `You asked ${who} about work. The advice was good and it took an hour to arrive.`,
    `${who} read your work email aloud in the voice of the person who’d get it. You rewrote it.`,
    `“Write it down, sleep on it, then send half of it,” said ${who}. You did.`,
  ]);
}

function parentReference(s: Life, key: string) {
  const id = key === "mum" ? "mum" : "dad";
  return s.lineage ? s.people[id].name : parentLabel(s, id);
}
function revisitMemory(s: Life, id: "mum" | "dad", who: string) {
  const stories = [
    [
      "recipe",
      `You opened the recipe tin to check the baking time. Under “until golden”, ${who} had written “long enough to do the washing up”.`,
    ],
    [
      "finish",
      `You played the reunion recording. Before the first story, you heard ${who}'s voice asking if the little red light meant it was working.`,
    ],
    [
      "boats",
      s.memories.includes(id + ":rematch")
        ? `You folded a paper boat and wrote “Still a draw” on the side. You could hear ${who} arguing about the finish of your rematch.`
        : `You floated a paper boat down the gutter, just like you used to with ${who}.`,
    ],
    [
      "cook",
      `You pinched the dumplings shut the way ${who} showed you. You ate the broken ones standing over the sink.`,
    ],
    [
      "route",
      `You took the shortcut past the bakery. You could still hear yourself explaining every turn to ${who}.`,
    ],
    [
      "plan",
      `You stopped by the ticket machine where you and ${who} had agreed to meet if you missed the bus. You let the next one go.`,
    ],
  ].filter(([key]) => s.memories.includes(id + ":" + key));
  stories.push(
    [
      "photo",
      `You found ${who}’s handwriting on the back of a family photo and sat with it for a while.`,
    ],
    [
      "laugh",
      `You laughed at a joke and heard a little of ${who} in the sound.`,
    ],
  );

  // Keep just the last story for each parent, even across years of visits.
  if (s.lineage && id === "mum") stories.unshift(["legacy", s.lineage.memory]);
  const prefix = id + ":remember:";
  const index = s.memories.findIndex((key) => key.startsWith(prefix));
  const last = stories.findIndex(([key]) => prefix + key === s.memories[index]);
  const [key, text] = stories[(last + 1) % stories.length];
  if (index < 0) s.memories.push(prefix + key);
  else s.memories[index] = prefix + key;
  return text;
}

export function parentOptions(s: Life, id: "mum" | "dad") {
  const options: Record<string, string> = {};
  const person = s.people[id];
  if (s.age >= person.lostAt) {
    if (!s.used.includes(id + ":remember"))
      options[id + ":remember"] = "Revisit a memory";
    if (
      !s.memories.includes("mum:recipe") &&
      !s.memories.includes("dad:recipe")
    )
      options[id + ":recipe"] = "Open the family recipe tin";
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
  if (s.age >= 6 && s.age < 18 && availableExtras(s) >= 20 && !asked("money"))
    options[id + ":money"] = "Ask for $20 pocket money";
  if (s.age >= 8 && s.age < 18 && !asked("outing"))
    options[id + ":outing"] = "Ask to go to the night market";
  if (person.trust < 60) options[id + ":repair"] = "Apologise and make amends";
  return options;
}
export function interactParent(s: Life, command: string): boolean {
  const note = (text: string) => s.log.push({ age: s.age, text });
  const [id, action] = command.split(":");
  const friend = s.people.friend;
  if (id !== "mum" && id !== "dad") return false;
  const who = parentReference(s, id);
  const person = s.people[id];
  if (
    ["route", "cook", "plan"].includes(action) &&
    !s.memories.includes(command)
  )
    s.memories.push(command);
  switch (action) {
    case "rematch":
      spendEnergy(s, 20);
      s.mood = clamp(s.mood + 5);
      person.closeness = clamp(person.closeness + 5);
      s.memories.push(command);
      note(
        `You and ${who} folded two boats from a takeaway menu. They crossed the chalk finish line stuck together. You called it a draw. ${who} demanded a photo finish.`,
      );
      return true;
    case "passRace":
      note(
        `You couldn't make the race. ${who} sent a photo of a paper boat with “Winner by default” written on the sail.`,
      );
      return true;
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
      spendEnergy(s, 40);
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
      note(adviceStory(s, id, who));
      return true;
    case "recipe": {
      const other = id === "mum" ? "dad" : "mum";
      const survivor = s.people[other];
      s.memories.push(command);
      s.mood = clamp(s.mood + 5);
      if (familyParents(s).includes(other) && s.age < survivor.lostAt) {
        survivor.closeness = clamp(survivor.closeness + 5);
        s.memories.push(other + ":bake");
        note(
          `You and ${parentLabel(s, other)} sorted through the family recipe tin. ${who}’s lemon slice was easy to find. It was the only card you could smell through the paper.`,
        );
      } else {
        note(
          `You opened the family recipe tin and found ${who}’s lemon slice recipe. A small, sticky thumbprint covered the last ingredient. You knew it by heart.`,
        );
      }
      return true;
    }
    case "remember":
      s.mood = clamp(s.mood + 5);
      note(revisitMemory(s, id, who));
      return true;
    case "money":
      if (person.trust < 50)
        note(`${who} wants to rebuild trust before handing you money again.`);
      else {
        s.used.push("budget:pocket");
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
        vary(s, [
          `You apologised to ${who} and agreed to check in next time. It helped, but trust takes time.`,
          `You said sorry to ${who} again. They were washing up. They handed you a tea towel.`,
          `You turned up when you’d told ${who} you would. They noticed, and said so.`,
        ]),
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
            : familyLunch(s, id, who),
    );
    return true;
  }
  return false;
}

export function marketCheckIn(s: Life): Life["choice"] {
  const index = s.memories.findIndex((key) => key.startsWith("market:"));
  if (index < 0) return null;
  const [, id, outcome] = s.memories.splice(index, 1)[0].split(":");
  const who = parentReference(s, id);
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

export function familyRequest(s: Life): Life["choice"] {
  if (s.age === 45) {
    const [id] = familyParents(s)
      .filter(
        (parent) =>
          s.age < s.people[parent].lostAt &&
          s.memories.includes(parent + ":boats"),
      )
      .sort((a, b) => s.people[b].closeness - s.people[a].closeness);
    if (!id) return null;
    const who = parentReference(s, id);
    const race = {
      title: "A paper boat rematch",
      text: `${who} sends a video of rainwater running down the gutter outside your old home. “Remember our paper boats? I’ve got a new folding trick. Free this afternoon?”`,
      options: {
        [id + ":rematch"]: `Race ${who} again (20 energy)`,
        [id + ":passRace"]: "Ask for a photo instead",
      },
    };
    return withinEnergy(s, race, id + ":rematch", 20, "Racing");
  }
  if (s.age === 40) {
    const id = familyParents(s).find((parent) =>
      s.memories.includes(parent + ":record"),
    );
    if (!id) return null;
    const who = parentReference(s, id);
    const deadline = {
      title: "The reunion is tomorrow",
      text: `${who} texts you a photo of the speakers already set up in the hall. "How long will the stories run?" You still have hours of audio to cut down.`,
      options: {
        [id + ":finish"]: "Stay up and finish the edit (40 energy)",
        [id + ":cancel"]: "Admit you won't have it ready",
      },
    };
    return withinEnergy(s, deadline, id + ":finish", 40, "Finishing the edit");
  }
  if (s.age !== 38 || leftOut(s, "shoebox")) return null;
  const living = familyParents(s).filter(
    (key) => s.people[key].lostAt > s.age + 2,
  );
  if (!living.length) return null;
  const [id] = living.sort(
    (a, b) =>
      s.people[b].closeness - s.people[a].closeness ||
      (a === (s.seed % 2 === 0 ? "mum" : "dad") ? -1 : 1),
  );
  const who = parentReference(s, id);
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
  for (const id of familyParents(s)) {
    const parent = s.people[id];
    if (parent.lostAt - s.age === careWindow)
      s.log.push({
        age: s.age,
        text:
          parentReference(s, id) +
          (away(s)
            ? " needs a hand with the errands now. You heard about it from somebody else."
            : " asked for help with errands. You can plan support in People."),
      });
    if (s.age !== parent.lostAt) continue;
    s.mood = clamp(s.mood - 12);
    const who = parentReference(s, id);
    s.log.push({
      age: s.age,
      text: away(s)
        ? `${who} passed away. You weren’t there.`
        : `${who} passed away. ${parent.closeness >= 80 ? "You kept reaching for the phone to share little bits of your day." : "The family gathered to sort through old photographs."}`,
    });
  }
}
