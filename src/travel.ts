import type { Choice, Life } from "./life";
import { clamp } from "./relationships/shared";

const railFare = 800;
export const postcards = {
  "trip:rail":
    "You sent a postcard from Melbourne with a sketch of your sleeper cabin.",
  "trip:ferry":
    "You sent a postcard from the harbour with a sketch of a gull stealing a chip.",
};

export function tripMemory(s: Life) {
  if (s.memories.includes("trip:rail")) return postcards["trip:rail"];
  if (s.memories.includes("trip:ferry")) return postcards["trip:ferry"];
}

export function canTravel(s: Life) {
  return s.age >= 70 && s.energy >= 20 && !tripMemory(s);
}

export function planTrip(s: Life, money: (amount: number) => string): Choice {
  const options: Record<string, string> = {};
  const affordable = s.cash >= railFare;
  if (affordable) options["trip:rail"] = "Overnight train · " + money(railFare);
  options["trip:ferry"] = "Harbour ferry · free";
  options["trip:later"] = "Decide later";
  const budget = affordable
    ? `The train to Melbourne covers both of you with ${money(s.cash - railFare)} left in savings.`
    : `The train to Melbourne costs ${money(railFare)} for two. You have ${money(s.cash)} in savings.`;
  return {
    title: "A trip together",
    text: `${s.people.friend.name} has two free ferry passes. ${budget} Choose one trip for 20 energy.`,
    options,
  };
}

export function finishTrip(s: Life, id: string) {
  if (id === "trip:later") return true;
  if (!canTravel(s) || !Object.hasOwn(postcards, id)) return false;
  const train = id === "trip:rail";
  if (train && s.cash < railFare) return false;
  if (train) s.cash -= railFare;
  s.energy -= 20;
  s.mood = clamp(s.mood + 5);
  const friend = s.people.friend;
  friend.closeness = clamp(friend.closeness + 5);
  s.memories.push(id);
  const journey = train
    ? `You and ${friend.name} stayed up in the sleeper cabin guessing the names of towns from their station lights. At dawn you rolled into Melbourne.`
    : `You and ${friend.name} rode the ferry to Manly. A gull pinched a chip from your lunch before you’d even unwrapped the fish.`;
  const recipient = s.memories.includes("letter")
    ? "You sent the next class a postcard to go with your letter."
    : s.memories.includes("reunion")
      ? "You signed a postcard to the school, your names side by side like the old class roll."
      : "You signed a postcard together and posted it to your old school.";
  s.log.push({ age: s.age, text: journey + " " + recipient });
  return true;
}
