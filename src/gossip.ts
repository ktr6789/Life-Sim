import { away } from "./crime";
import type { Choice, Life } from "./life";
import { luck } from "./luck";
import { clamp, known, money } from "./relationships/shared";
import { canSchedule } from "./workload";

export type Gossip = {
  since: number;
  // The year of the latest post or quiet spell. Zero means none yet.
  acted: number;
  readers: number;
  // How close people are to working out who you are, from 0 to 10.
  heat: number;
  // People you have hurt with something false or cruel.
  harm: number;
  crane?: { age: number; took: boolean };
  // Whether you told your friend the truth.
  friend?: { age: number; honest: boolean };
  // The year your name came out. You must then choose how to answer.
  outed?: number;
  named?: true;
  ended?: { age: number; why: "deleted" | "sold" };
  // The partner who knows it’s you.
  told?: string;
};
const fromAge = 18,
  maxReaders = 60000,
  maxHeat = 10,
  risk = 4,
  falseChance = 40,
  craneReaders = 2000,
  craneFee = 6000,
  craneWait = 3,
  friendReaders = 3000,
  claim = 2500,
  sellFrom = 2000,
  saleWait = 2;
const energy = { kind: 15, true: 25, rumour: 10, quiet: 0 };

const whole = (n: unknown, low: number, high: number) =>
  Number.isInteger(n) && (n as number) >= low && (n as number) <= high;
export function validGossip(s: Life) {
  const g = s.gossip;
  if (g === undefined) return true;
  if (!g || !whole(g.since, fromAge, s.age)) return false;
  const year = (n: unknown) => whole(n, g.since, s.age);
  return (
    (g.acted === 0 || year(g.acted)) &&
    whole(g.readers, 0, maxReaders) &&
    whole(g.heat, 0, maxHeat) &&
    whole(g.harm, 0, s.age - g.since + 1) &&
    (g.crane === undefined ||
      (!!g.crane && year(g.crane.age) && typeof g.crane.took === "boolean")) &&
    (g.friend === undefined ||
      (!!g.friend &&
        year(g.friend.age) &&
        typeof g.friend.honest === "boolean")) &&
    (g.told === undefined ||
      (typeof g.told === "string" && !!g.told && g.told.length <= 80)) &&
    (g.outed === undefined || year(g.outed)) &&
    (g.named === undefined || (g.named === true && g.outed !== undefined)) &&
    (g.ended === undefined ||
      (!!g.ended &&
        year(g.ended.age) &&
        ["deleted", "sold"].includes(g.ended.why)))
  );
}
export const canGossip = (s: Life) => s.age >= fromAge && !s.gossip?.ended;
const exposed = (g: Gossip) => g.outed !== undefined && !g.named;
const income = (g: Gossip) => Math.round(g.readers / 200) * 10;
const price = (g: Gossip) => Math.round(g.readers / 50) * 10;
const chanceOut = (g: Gossip) => (g.outed === undefined ? g.heat * risk : 0);

const partner = (s: Life) =>
  s.dating && known(s, "peer") ? s.people.peer : undefined;

export function gossipPlan(s: Life): Choice {
  const g = s.gossip;
  const options: Record<string, string> = {};
  const back = { "anon:back": "Log out" };
  const title = g?.named ? "What Everyone Heard" : "Overheard on the 14 Bus";
  if (!g)
    return {
      title: "An anonymous account",
      text: "Everyone on the 14 bus talks as if nobody is listening. You could post what you hear, without your name on it. More readers bring advert money and tips. They also bring people who want to know who you are.",
      options: { "anon:start": "Start Overheard on the 14 Bus", ...back },
    };
  const friend = s.people.friend.name;
  const text = [];
  if (exposed(g)) {
    text.push(
      `Your name is out. ${g.harm ? "Someone you wrote about is standing across the road." : "The baker served you last and said nothing."} You can put your name on it, or take it all down.`,
    );
    options["anon:own"] =
      `Put your name on every post${g.harm ? ` · pay ${money(claim * g.harm)} in claims` : ""}`;
    options["anon:delete"] = "Delete everything";
    return { title, text: text.join(" "), options: { ...options, ...back } };
  }
  text.push(
    `${g.readers.toLocaleString("en-AU")} readers bring in ${money(income(g))} a year.`,
  );
  if (g.named)
    text.push("It has your name on it now, so people choose their words.");
  else
    text.push(
      `There is a ${chanceOut(g)}% chance of being found out by next year.`,
    );
  if (g.readers >= craneReaders && !g.crane) {
    text.push(
      `Des Crane builds flats. A tip says the wall on Pike Street is cracked. Des has sent ${money(craneFee)} and a photo of your front door.`,
    );
    options["anon:crane:print"] = "Print the story about the wall";
    options["anon:crane:take"] = `Keep the ${money(craneFee)} and say nothing`;
  }
  if (g.readers >= friendReaders && !g.friend && !g.named) {
    text.push(
      `${friend} reads you a post over lunch, watches your face and asks, “Is this you?”`,
    );
    options["anon:friend:yes"] = `Tell ${friend} the truth`;
    options["anon:friend:no"] = "Laugh and say no";
  }
  const love = partner(s);
  if (love && !g.named && g.told !== love.name) {
    text.push(
      `${love.name} doesn’t know, and has started quoting your posts to you in bed.`,
    );
    options["anon:tell"] =
      `Tell ${love.name} it’s you · one more person who could let it slip`;
  }
  if (g.acted === s.age) text.push("You have said enough for one year.");
  else {
    if (s.energy >= energy.kind)
      options["anon:kind"] =
        `Post the funny, harmless things · ${energy.kind} energy`;
    if (s.energy >= energy.true)
      options["anon:true"] =
        `Check a real story and post it · ${energy.true} energy${g.named ? "" : " · more people looking for you"}`;
    if (s.energy >= energy.rumour && !g.named)
      options["anon:rumour"] =
        `Post a juicy rumour · ${energy.rumour} energy · ${falseChance}% chance it’s false`;
    if (!g.named) options["anon:quiet"] = "Go quiet for a year";
  }
  if (g.readers >= sellFrom && !g.named)
    options["anon:sell"] = `Sell the account · ${money(price(g))}`;
  options["anon:delete"] = "Delete the account";
  return { title, text: text.join(" "), options: { ...options, ...back } };
}
const grow = (g: Gossip, by: number) =>
  (g.readers = Math.min(maxReaders, Math.max(0, Math.round(g.readers + by))));
// Word spreads more slowly as fewer people are left to hear it.
const spread = (g: Gossip, base: number, rate: number) =>
  grow(g, base + g.readers * rate * (1 - g.readers / maxReaders));
const warm = (g: Gossip, by: number) =>
  (g.heat = Math.min(maxHeat, Math.max(0, g.heat + by)));
export function postGossip(s: Life, id: string) {
  if (!canGossip(s) || !Object.hasOwn(gossipPlan(s).options, id)) return false;
  if (id === "anon:back") return true;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  const friend = s.people.friend;
  const [, action, key] = id.split(":");
  if (action === "start") {
    s.gossip = { since: s.age, acted: 0, readers: 50, heat: 0, harm: 0 };
    note(
      "You started an anonymous account called Overheard on the 14 Bus. The first post was about a man arguing with a melon.",
    );
    return true;
  }
  const g = s.gossip!;
  if (action === "tell") {
    const love = partner(s)!;
    g.told = love.name;
    love.trust = clamp(love.trust + 5);
    warm(g, 1);
    note(
      `You told ${love.name} about the account. There was a long silence, and then a request to be left out of it.`,
    );
    return true;
  }
  if (action === "crane") {
    const took = key === "take";
    g.crane = { age: s.age, took };
    if (took) s.cash += craneFee;
    else {
      grow(g, 1500);
      if (!g.named) warm(g, 2);
    }
    note(
      took
        ? "You kept Des Crane’s money and deleted the photo of the wall. You walk down a different street now."
        : "You printed the photo of the wall. Des Crane called it a shadow. Two engineers called it a crack.",
    );
  } else if (action === "friend") {
    const honest = key === "yes";
    g.friend = { age: s.age, honest };
    friend.closeness = clamp(friend.closeness + (honest ? 5 : 0));
    if (honest) warm(g, 1);
    note(
      honest
        ? `You told ${friend.name}, who already had a list of corrections.`
        : `You told ${friend.name} it wasn’t you. ${friend.name} said “good” and changed the subject.`,
    );
  } else if (action === "own") {
    g.named = true;
    g.heat = 0;
    grow(g, -g.readers / 2);
    if (g.harm) s.cash -= claim * g.harm;
    note(
      `You put your name on every post. Half your readers left, disappointed that you were only you.${g.harm ? ` People you had hurt made claims, and you paid ${money(claim * g.harm)}.` : ""}`,
    );
  } else if (action === "delete") {
    g.ended = { age: s.age, why: "deleted" };
    mood(g.harm ? 2 : -2);
    note(
      "You deleted the account. On the 14 bus, someone said it had never been that good.",
    );
  } else if (action === "sell") {
    s.cash += price(g);
    g.ended = { age: s.age, why: "sold" };
    note(
      `You sold the account for ${money(price(g))} to someone who paid in full and asked no questions, which should have been a question.`,
    );
  } else {
    g.acted = s.age;
    s.energy -= energy[action as keyof typeof energy];
    if (action === "kind") {
      spread(g, 150, 0.1);
      mood(3);
      note(
        "You posted a year of small, harmless things people said on the bus. A woman printed one and put it on her fridge.",
      );
    } else if (action === "true") {
      spread(g, 400, 0.2);
      if (!g.named) warm(g, 1);
      mood(2);
      note(
        [
          "You checked the figures and posted that the school roof money had been spent on a statue of the man who spent it.",
          "You posted, with receipts, that the raffle had been won by the same family for nine years.",
          "You posted what the bus company charges for lost umbrellas. They reopened the lost property office by lunch.",
        ][luck(s, 75) % 3],
      );
    } else if (action === "rumour") {
      spread(g, 700, 0.4);
      warm(g, 2);
      if (luck(s, 76) < falseChance) {
        g.harm++;
        mood(-6);
        note(
          "The rumour was false. The man lost his job before you took it down, and you sat behind him on the bus for a week.",
        );
      } else
        note(
          "The rumour was true, and by Friday everyone had known it all along.",
        );
    } else {
      warm(g, -3);
      grow(g, -g.readers * 0.1);
      note(
        "You went quiet for a year. People started guessing that you were dead.",
      );
    }
  }
  return true;
}
export function gossipYear(s: Life) {
  const g = s.gossip;
  if (!g) return;
  const note = (text: string) => s.log.push({ age: s.age, text });
  const mood = (by: number) => (s.mood = clamp(s.mood + by));
  if (g.crane && s.age === g.crane.age + craneWait) {
    if (g.crane.took) {
      mood(-15);
      note(
        "The wall on Pike Street came down at four in the morning. A woman and her son were asleep behind it. Nobody ever asked what you knew.",
      );
    } else {
      mood(6);
      note(
        "The wall on Pike Street came down with nobody behind it, because they had been moved out. A boy waved at you, not knowing why his mother was crying.",
      );
    }
  }
  if (g.ended) {
    if (g.ended.why === "sold" && s.age === g.ended.age + saleWait)
      note(
        "Overheard on the 14 Bus posted something about you. It was mostly true and quite well written.",
      );
    return;
  }
  s.cash += income(g);
  if (exposed(g) || away(s)) {
    grow(g, -g.readers * 0.2);
    return;
  }
  if (luck(s, 77) >= chanceOut(g)) return;
  g.outed = s.age;
  mood(-8);
  // Employers read it too.
  if (g.harm && canSchedule(s)) {
    s.skill = clamp(s.skill - 5);
    note(
      "Work moved your desk next to the printer. Nobody finishes a sentence near you.",
    );
  }
  const love = partner(s);
  if (love) {
    const knew = g.told === love.name;
    love.closeness = clamp(love.closeness + (knew ? 4 : -10));
    if (!knew) love.trust = clamp(love.trust - 15);
    note(
      knew
        ? `${love.name} walked into the bakery with you and stared at everyone until you were served.`
        : `${love.name} found out from the photo, read all of it in one night and asked what else there was.`,
    );
  }
  const friend = s.people.friend;
  const lied = g.friend && !g.friend.honest;
  if (lied) {
    friend.closeness = clamp(friend.closeness - 25);
    friend.trust = clamp(friend.trust - 25);
  }
  note(
    `Someone worked out that you run Overheard on the 14 Bus. By evening it had your photo on it.${lied ? ` ${friend.name} sent back the birthday present you had given them.` : ""}`,
  );
}
export function gossipStory(s: Life) {
  const g = s.gossip;
  if (!g?.acted) return null;
  return (
    "You ran an anonymous account about your neighbours" +
    (g.outed === undefined
      ? g.crane?.took
        ? ", and nobody ever learned what you were paid not to say."
        : ", and nobody ever found out."
      : g.named
        ? " until your name came out, and then you signed it."
        : " until your name came out.")
  );
}
