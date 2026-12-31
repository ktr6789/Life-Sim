import type { Life } from "../life";

const key = "years-tips";
const tips = [
  {
    id: "answer",
    when: (s: Life) => !!s.choice && s.age < s.end,
    text: () =>
      "Somebody needs an answer from you. Nothing else happens until you decide. You can’t get it wrong, but you may have to live with it.",
  },
  {
    id: "energy",
    when: (s: Life) => s.age >= 5 && !s.used.length && s.energy >= 40,
    text: (s: Life) =>
      `You have ${s.energy} energy this year. Spend it in Things to do, or on somebody in People. It comes back every birthday.`,
  },
  {
    id: "birthday",
    when: (s: Life) => s.age >= 5 && s.used.length > 0,
    text: (s: Life) =>
      `Done with this year? Tap Turn ${s.age + 1}. Anything you didn’t get round to is gone.`,
  },
  {
    id: "people",
    when: (s: Life) => s.age >= 7,
    text: () =>
      "Tap somebody in People to see how close you are. Leave them too long and they’ll drift, or talk about you.",
  },
  {
    id: "money",
    when: (s: Life) => s.age >= 18 && !!s.track,
    text: () =>
      "Money shows what comes in and what goes out before your next birthday. It’s worth a look before you quit anything.",
  },
  {
    id: "finder",
    when: (s: Life) => s.age >= 19,
    text: () =>
      "Looking for trouble, love, God or a job? Things to do has a search box. Try typing what you want to be.",
  },
  {
    id: "story",
    when: (s: Life) => s.age >= s.end,
    text: () =>
      "That was a whole life. Life story keeps it, and if you raised a child you can carry on as them.",
  },
] as const;
export type TipId = (typeof tips)[number]["id"];

// "a,b" is what’s been read. Nothing saved means tips are off.
const read = () => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};
const write = (value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Without storage, there are no tips.
  }
};
export function startTips() {
  try {
    // Browser tests start inside a life, where tips would only get in the way.
    if (localStorage.getItem("years-title") === "off") return;
  } catch {
    return;
  }
  write("");
}
export const stopTips = () => write(null);
export function tipSeen(id: TipId) {
  const seen = read();
  if (seen === null || seen.split(",").includes(id)) return;
  write([...seen.split(",").filter(Boolean), id].join());
}
export function nextTip(life: Life) {
  const seen = read();
  if (seen === null) return null;
  const tip = tips.find(
    (t) =>
      !seen.split(",").includes(t.id) &&
      (t.id === "story" || life.age < life.end) &&
      t.when(life),
  );
  return tip ? { id: tip.id, text: tip.text(life) } : null;
}
