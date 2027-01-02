import { luck } from "./luck";
import type { Choice, Life } from "./life";
import { city, clamp, money } from "./relationships/shared";

const topics = {
  city: "Street photography",
  food: "Kitchen stories",
  music: "Studio diary",
  film: "Director’s notes",
  game: "Game development",
  club: "Match day",
};
type Topic = keyof typeof topics;
export type Composer = { topic: Topic; live?: boolean; offer?: boolean };
type Deal = {
  age: number;
  // A hidden advert is settled on the next birthday.
  stage: "open" | "hidden" | "exposed";
  // Followers who left, until you apologise.
  lost?: number;
  caught?: boolean;
};
export type Channel = {
  last: number;
  followers: number;
  posts: number;
  income: number;
  spam: boolean;
  remaining: number;
  topic?: Topic;
  latest?: string;
  deal?: Deal;
};
const empty: Channel = {
  last: 0,
  followers: 0,
  posts: 0,
  income: 0,
  spam: false,
  remaining: 0,
};
const dealFollowers = 500,
  dealGap = 3,
  exposure = 50;
function validDeal(s: Life, c: Channel) {
  const d = c.deal;
  if (d === undefined) return true;
  return (
    !!d &&
    c.posts > 0 &&
    Number.isInteger(d.age) &&
    d.age >= 18 &&
    d.age <= s.age &&
    (d.caught === undefined || d.caught === true) &&
    (d.stage === "exposed"
      ? d.age < s.age &&
        d.caught === true &&
        Number.isSafeInteger(d.lost) &&
        d.lost! > 0
      : d.lost === undefined &&
        (d.stage === "open" || (d.stage === "hidden" && d.age === s.age)))
  );
}
export function validChannel(s: Life) {
  const c = s.channel;
  if (c === undefined) return true;
  return (
    !!c &&
    s.age >= 13 &&
    [c.last, c.followers, c.posts, c.income, c.remaining].every(
      (n) => Number.isSafeInteger(n) && n >= 0,
    ) &&
    c.last <= s.age &&
    c.remaining <= 3 &&
    typeof c.spam === "boolean" &&
    validDeal(s, c) &&
    (c.posts === 0
      ? c.topic === undefined &&
        c.latest === undefined &&
        !c.remaining &&
        !c.spam &&
        !c.followers &&
        !c.income
      : s.age >= 18 &&
        !!c.topic &&
        Object.hasOwn(topics, c.topic) &&
        typeof c.latest === "string")
  );
}
function subjects(s: Life) {
  const list: Partial<Record<Topic, string>> = {
    city: "The last bus through " + city(s),
    food: "Three ways to rescue burnt toast",
  };
  const single = s.music?.catalogue.at(-1);
  if (single) list.music = "Behind “" + single.title + "”";
  if (s.studio?.credit)
    list.film = "A scene we cut from “" + s.studio.credit + "”";
  if (s.memories.includes("friend:release"))
    list.game = "The bug that nearly shipped";
  if (s.football?.seasons) list.club = "From the stands at " + s.football.club;
  return list;
}
function trend(s: Life): Topic {
  const keys = Object.keys(subjects(s)) as Topic[];
  return keys[(s.age + s.seed) % keys.length];
}
const back = { "feed:back": "Back to life" };
function canDeal(s: Life) {
  const c = s.channel;
  return (
    !!c?.topic &&
    s.age >= 18 &&
    s.energy >= 20 &&
    c.followers >= dealFollowers &&
    (!c.deal || (c.deal.stage === "open" && s.age - c.deal.age >= dealGap))
  );
}
const dealPay = (c: Channel) => Math.min(2000, c.followers);
function dealPlan(c: Channel): Choice {
  return {
    title: "Kettle & Co want a mention",
    composer: { topic: c.topic!, offer: true },
    text: `They will pay you to praise a kettle that takes nine minutes to boil. Any answer except going back takes 20 energy and leaves this year’s post free. If you hide that it is an advert, there is a ${exposure}% chance your followers find out by your next birthday and half of them leave. An honest review earns no money and brings in a quarter more followers.`,
    options: {
      "feed:label": "Label it as an advert · earn " + money(dealPay(c)),
      "feed:hide": "Hide that it’s an advert · earn " + money(2 * dealPay(c)),
      "feed:review": "Turn them down and post an honest review",
      ...back,
    },
  };
}
function settleDeal(s: Life, c: Channel, key: string) {
  s.energy -= 20;
  const caught = c.deal?.caught;
  c.deal = {
    age: s.age,
    stage: key === "hide" ? "hidden" : "open",
    ...(caught ? { caught } : {}),
  };
  const pay = key === "review" ? 0 : dealPay(c) * (key === "hide" ? 2 : 1);
  const growth = key === "review" ? Math.floor(c.followers / 4) : 0;
  s.cash += pay;
  c.income += pay;
  c.followers += growth;
  s.log.push({
    age: s.age,
    text:
      key === "review"
        ? `You timed the Kettle & Co kettle against a pan of water. The pan won. ${growth} new followers.`
        : key === "label"
          ? `You labelled your Kettle & Co advert in the first line and earned ${money(pay)}.`
          : `You told Dayline you had simply fallen in love with a kettle. Kettle & Co paid you ${money(pay)}.`,
  });
}
function settleSecret(s: Life, c: Channel) {
  const d = c.deal;
  if (d?.stage !== "hidden" || d.age >= s.age) return;
  if (luck(s, 4) >= exposure) {
    d.stage = "open";
    return;
  }
  d.stage = "exposed";
  d.caught = true;
  d.lost = Math.ceil(c.followers / 2);
  c.followers -= d.lost;
  s.log.push({
    age: s.age,
    text: `A follower posted the invoice from your hidden Kettle & Co advert. ${d.lost} people unfollowed you on Dayline.`,
  });
}
export function socialPlan(s: Life, composer?: Composer): Choice {
  const c = s.channel ?? empty;
  const options: Record<string, string> = {};
  if (composer?.offer && canDeal(s)) return dealPlan(c);
  const available = subjects(s);
  const ready = c.last !== s.age && s.energy >= 20;
  if (ready && s.age >= 18 && composer && available[composer.topic]) {
    if (composer.live && s.energy >= 40) {
      return {
        title: "Before going live",
        composer,
        text: "A bot is flooding similar streams with fake ticket links. Restrict chat to followers for fewer tips, or keep chat open. Unblocked spam halves growth on future posts.",
        options: {
          "feed:filter": "Followers only · $100 tips",
          "feed:open": "Open chat · $200 tips",
          ...back,
        },
      };
    }
    options["feed:clip"] = "Post a public clip · 20 energy";
    if (s.energy >= 40) options["feed:live"] = "Host a livestream · 40 energy";
    return {
      title: "Publish on Dayline",
      composer,
      text:
        available[composer.topic] +
        ". A public clip earns advert money once you have 300 followers, while a live show brings tips and twice as many new followers.",
      options: { ...options, ...back },
    };
  }
  const friend = s.people.friend.name;
  let text = "";
  if (c.spam) options["feed:block"] = "Block the ticket bot and remove spam";
  if (ready)
    options["feed:private"] = "Send a photo to " + friend + " only · 20 energy";
  if (s.age < 18)
    text += "You get one post a year, and only to friends until you’re 18. ";
  else {
    text +=
      c.followers +
      " followers · " +
      c.posts +
      " public posts · " +
      money(c.income) +
      " earned. Trending now · " +
      topics[trend(s)] +
      ". You get one post a year, and twice as many people find it if it’s about what’s trending. ";
    if (c.latest) text += "Latest · " + c.latest + ". ";
    if (c.spam) text += "Ticket spam is slowing your growth. ";
    if (canDeal(s)) options["feed:offer"] = "Read an offer from Kettle & Co";
    if (c.deal?.stage === "exposed") {
      text += `${c.deal.lost} followers left over your hidden advert. An apology takes 20 energy and wins back half. `;
      if (s.energy >= 20) options["feed:sorry"] = "Post an apology · 20 energy";
    }
    if (c.remaining) {
      text +=
        "Your editor has " +
        c.remaining +
        " annual clips left on " +
        topics[c.topic!] +
        ". ";
      options["feed:stop"] = "Cancel remaining clips · no refund";
    } else if (c.topic && c.last === s.age && s.cash >= 600) {
      options["feed:hire"] = "Hire an editor · $600 upfront · 3 annual clips";
      text +=
        "An editor can publish one public " +
        topics[c.topic] +
        " clip each birthday without spending your energy. No refunds. ";
    }
    if (ready)
      for (const key of Object.keys(available) as Topic[])
        options["feed:" + key] = topics[key] + " · " + available[key];
  }
  if (!ready)
    text +=
      c.last === s.age
        ? "You’ve already shared this year."
        : "Sharing needs 20 energy.";
  return { title: "Dayline", text, options: { ...options, ...back } };
}
function publish(
  s: Life,
  c: Channel,
  topic: Topic,
  mode: "clip" | "filter" | "open" | "editor",
) {
  const live = mode === "filter" || mode === "open";
  const growth =
    ((live ? 300 : 150) * (trend(s) === topic ? 2 : 1)) / (c.spam ? 2 : 1);
  c.followers += growth;
  const pay = live
    ? mode === "open"
      ? 200
      : 100
    : c.followers >= 300
      ? Math.floor(c.followers / 2)
      : 0;
  c.income += pay;
  s.cash += pay;
  c.last = s.age;
  c.posts++;
  c.topic = topic;
  c.latest =
    mode === "editor"
      ? topics[topic] + " · Part " + c.posts
      : (live ? "Live · " : "Clip · ") + subjects(s)[topic];
  if (mode === "open") c.spam = true;
  s.log.push({
    age: s.age,
    text:
      (mode === "editor" ? "Your editor published " : "You shared ") +
      c.latest +
      " on Dayline. " +
      growth +
      " new followers · " +
      money(pay) +
      (live ? " in tips." : " in ads."),
  });
}
export function socialYear(s: Life) {
  const c = s.channel;
  if (c) settleSecret(s, c);
  if (c?.remaining && c.topic && c.last < s.age) {
    publish(s, c, c.topic, "editor");
    c.remaining--;
  }
}
export function socialAction(s: Life, id: string, composer?: Composer) {
  if (s.age < 13 || !Object.hasOwn(socialPlan(s, composer).options, id))
    return false;
  if (id === "feed:back") return true;
  const key = id.slice(5);
  if (Object.hasOwn(topics, key)) {
    s.choice = socialPlan(s, { topic: key as Topic });
    return true;
  }
  if (key === "live") {
    s.choice = socialPlan(s, { topic: composer!.topic, live: true });
    return true;
  }
  const c = (s.channel ??= { ...empty });
  if (key === "offer") {
    s.choice = dealPlan(c);
    return true;
  }
  if (key === "private") {
    c.last = s.age;
    s.energy -= 20;
    const friend = s.people.friend;
    friend.trust = clamp(friend.trust + 5);
    s.log.push({
      age: s.age,
      text:
        "You sent a photo of two crooked shadows to " +
        friend.name +
        ". A second photo came back with a third shadow drawn in.",
    });
  } else if (key === "hire") {
    s.cash -= 600;
    c.remaining = 3;
  } else if (key === "stop") c.remaining = 0;
  else if (key === "block") c.spam = false;
  else if (key === "label" || key === "hide" || key === "review")
    settleDeal(s, c, key);
  else if (key === "sorry") {
    const returned = Math.floor(c.deal!.lost! / 2);
    s.energy -= 20;
    c.followers += returned;
    c.deal!.stage = "open";
    delete c.deal!.lost;
    s.log.push({
      age: s.age,
      text: `You read your apology on Dayline while the kettle failed to boil behind you. ${returned} followers came back.`,
    });
  } else if (key === "clip" || key === "filter" || key === "open") {
    s.energy -= key === "clip" ? 20 : 40;
    publish(s, c, composer!.topic, key);
  } else return false;
  s.choice = socialPlan(s);
  return true;
}
export function channelStory(s: Life) {
  const c = s.channel;
  return c?.posts
    ? "On Dayline you shared " +
        c.posts +
        " public posts with " +
        c.followers +
        " followers and earned " +
        money(c.income) +
        ". Your last post was “" +
        c.latest +
        "”." +
        (c.deal?.caught
          ? " Your followers once caught you posting a hidden advert."
          : "")
    : null;
}
