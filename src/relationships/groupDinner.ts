import type { Choice, Life } from "../life";
import { retirementAge } from "../retirementWork";
import { mixed } from "../friends/state";
import { justSplit } from "./peer";
import { clamp, known } from "./shared";

const potluck = {
  id: "dinner:potluck",
  label: "Host a potluck",
  energy: 40,
  cost: 0,
};
const table = {
  id: "dinner:table",
  label: "Book a table",
  energy: 20,
  cost: 180,
};

const guestMeal = {
  id: "dinner:guest",
  label: "Let them host · free",
  energy: 20,
  cost: 0,
};

function retirementDinner(s: Life) {
  if (s.age < retirementAge || s.memories.includes(guestMeal.id)) return;
  const { friend, peer } = s.people;
  if (s.memories.includes("dinner:quiz"))
    return `${friend.name} opened the retirement quiz with a question about your first job. You got it wrong. ${peer.name} had brought an old payslip as proof.`;
  if (s.memories.includes("dinner:toasties"))
    return `${peer.name} served a retirement toastie named after you. ${friend.name} handed you the recipe. The last step was “Put your feet up.”`;
  if (s.memories.includes("dinner:photos"))
    return `${friend.name} set the timer for a group photo. You and ${peer.name} squeezed into the frame, elbows overlapping just like at your first dinner together.`;
}

function availableMeals(s: Life) {
  if (!known(s, "peer") || s.used.includes("groupDinner")) return [];
  const meals = [potluck, table];
  if (retirementDinner(s)) meals.unshift(guestMeal);
  return meals.filter(
    ({ cost, energy }) => s.energy >= energy && (!cost || s.cash >= cost),
  );
}

export function canPlanDinner(s: Life) {
  // Not in the year that you handed back the keys.
  return availableMeals(s).length > 0 && !(mixed(s) && justSplit(s));
}

export function dinnerPlans(
  s: Life,
  money: (amount: number) => string,
): Choice {
  const options: Record<string, string> = {};
  const { friend, peer } = s.people;
  let text = `Invite ${friend.name} and ${peer.name} to dinner once a year. Hosting is free and takes ${potluck.energy} energy.`;
  for (const { id, label, cost, energy } of availableMeals(s)) {
    options[id] =
      label + (cost ? " · " + money(cost) : "") + " · " + energy + " energy";
    if (cost)
      text += ` After paying for all three, you’ll have ${money(s.cash - cost)} left in savings.`;
  }
  if (options[guestMeal.id])
    text +=
      " To celebrate your retirement, your friends have offered to host once. You can save their invitation for another year.";
  if (!options[table.id])
    text += ` A restaurant meal for three costs ${money(table.cost)}. You have ${money(s.cash)}.`;
  if (s.dating)
    text += " Group dinners don’t count as one-on-one time with your partner.";
  options["dinner:cancel"] = "Decide later";
  return { title: "Dinner for three", text, options };
}

function dinnerStory(s: Life, hosting: boolean) {
  const friend = s.people.friend.name;
  const peer = s.people.peer.name;
  if (!s.memories.includes("dinner:first")) {
    s.memories.push("dinner:first");
    return hosting
      ? `You introduced ${friend} and ${peer} over three different desserts. Nobody had brought a main course. You put a pot of pasta on.`
      : `You booked a corner table for three. By the time the dumplings arrived, ${friend} and ${peer} had compared notes on your worst jokes.`;
  }
  const traditions = [
    {
      id: "dinner:quiz",
      eligible: s.memories.includes("peer:trivia"),
      plan: "Everyone brings one trivia question. No sea creatures allowed.",
      story: `${peer} tried to sneak in a question about mermaids. ${friend} called for a vote. You ruled that half a fish still counts.`,
    },
    {
      id: "dinner:toasties",
      eligible: s.memories.includes("fairFood"),
      plan: "Everyone invents a new toastie filling and you vote on the best one.",
      story: `${friend} proposed a banana and curry toastie. You and ${peer} voted for plain cheese before the pitch was over.`,
    },
    {
      id: "dinner:photos",
      eligible: true,
      plan: "Everyone brings a photo and tells the story behind it.",
      story: `${friend} passed around a school photo. ${peer} spotted you straight away. “You still do that thing with your eyebrows.”`,
    },
  ];
  const tradition = traditions.find(({ id }) => s.memories.includes(id));
  if (!tradition) {
    const chosen = traditions.find(({ eligible }) => eligible)!;
    s.memories.push(chosen.id);
    return `Over ${hosting ? "dinner at home" : "a shared platter"}, ${friend} and ${peer} started a dinner tradition. ${chosen.plan}`;
  }
  if (!s.memories.includes("dinner:reunion")) {
    s.memories.push("dinner:reunion");
    return (
      (hosting ? "At your kitchen table, " : "Between courses, ") +
      tradition.story
    );
  }
  const stories = hosting
    ? [
        `${peer} brought enough soup for twelve. You and ${friend} spent the rest of dinner matching lids to containers.`,
        `You found ${friend} and ${peer} in the kitchen writing down your recipe. Nobody believed you’d made it up.`,
      ]
    : [
        `${friend} talked you into ordering the hottest dish on the menu. ${peer} quietly ordered three glasses of milk.`,
        `The waiter remembered your usual order. You, ${friend} and ${peer} surprised him by swapping plates.`,
      ];
  const marker = hosting ? "dinner:homeTurn" : "dinner:tableTurn";
  const previous = s.memories.indexOf(marker);
  if (previous < 0) s.memories.push(marker);
  else s.memories.splice(previous, 1);
  return stories[previous < 0 ? 0 : 1];
}

export function finishDinner(s: Life, id: string) {
  if (id === "dinner:cancel") return true;
  const meal = availableMeals(s).find((item) => item.id === id);
  if (!meal) return false;
  s.cash -= meal.cost;
  s.energy -= meal.energy;
  s.used.push("groupDinner");
  for (const guest of [s.people.friend, s.people.peer])
    guest.closeness = clamp(guest.closeness + 5);
  if (id === guestMeal.id) {
    s.log.push({ age: s.age, text: retirementDinner(s)! });
    s.memories.push(id);
  } else {
    s.log.push({ age: s.age, text: dinnerStory(s, id === potluck.id) });
  }
  return true;
}
