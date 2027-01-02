import type { Choice, Life } from "./life";
import { city, money, clamp } from "./relationships/shared";
import { childInfo, children, type ChildId } from "./relationships/parenting";
import { needsService } from "./vehicle";
import { visitCost } from "./relocation";

const walks = {
  Sydney:
    "A rain shower emptied the promenade. For ten minutes the entire bay belonged to a man doing cartwheels.",
  Newcastle:
    "A swimmer at the ocean baths showed you how to read the tide marks on the wall.",
  Melbourne:
    "A tiny laneway cinema was showing a silent comedy. The projectionist did all the voices.",
  Wellington:
    "The wind whipped a tourist map into a tree. A passing jogger pointed out a better route up the hill.",
  local:
    "You followed a street you usually pass without a glance and found a courtyard full of lemon trees.",
};
type Destination = keyof typeof walks;
type Companion = "solo" | "friend" | "partner" | ChildId;
type Route = "day" | "drive" | "budget" | "hotel";
export type Holiday = { place: Destination; guest?: Companion; route?: Route };
type Packages = Partial<Record<Route, { cost: number; label: string }>>;
function packages(s: Life, place: Destination, guest: Companion): Packages {
  if (place === "local") return { day: { cost: 0, label: "Day out on foot" } };
  const count = guest === "solo" ? 1 : 2;
  const overseas = place === "Wellington" || city(s) === "Wellington";
  const fare = overseas ? visitCost : place === "Melbourne" ? 400 : 180;
  const mode = overseas ? "Flights" : "Train";
  const list: Packages = {
    budget: { cost: fare * count, label: mode + " and guesthouse" },
    hotel: {
      cost: fare * count + 350,
      label: mode + " and hotel · extra mood",
    },
  };
  if (!overseas && s.vehicle && !needsService(s.vehicle))
    list.drive = {
      cost: (place === "Melbourne" ? 180 : 60) + 70 * count,
      label: "Drive and stay in a cabin",
    };
  return list;
}
function company(s: Life) {
  const guests: Partial<Record<Companion, string>> = {
    solo: "Travel alone",
    friend: s.people.friend.name,
  };
  if (s.dating) guests.partner = s.people.peer.name;
  for (const child of children(s))
    if (child.age >= 0) guests[child.id] = child.name;
  return guests;
}
function destinations(s: Life) {
  return (Object.keys(walks) as Destination[]).filter((d) => d !== city(s));
}
const cancel = { "away:cancel": "Cancel holiday" };
const label = (s: Life, d: Destination) => (d === "local" ? city(s) : d);
export function canBook(s: Life) {
  return s.age >= 18 && s.energy >= 20 && !s.used.includes("holiday");
}
export function holidayPlan(s: Life, holiday?: Holiday): Choice {
  const options: Record<string, string> = {};
  const guests = company(s);
  const { place, guest, route } = holiday ?? {};
  const child = childInfo(s, guest === "second" ? "second" : "child");
  let title = "Choose a destination",
    text =
      "You pay for everyone who comes, but not until the last choice. One holiday each year · 20 energy.";
  if (!place || !destinations(s).includes(place)) {
    for (const d of destinations(s))
      options["away:" + d] = d === "local" ? "A free day in " + city(s) : d;
  } else if (!guest || !Object.hasOwn(guests, guest)) {
    title = "Who’s coming?";
    text = "Choose company for " + label(s, place) + ".";
    for (const [key, name] of Object.entries(guests))
      options["away:" + key] = name;
  } else {
    const list = packages(s, place, guest);
    const trip = route && Object.hasOwn(list, route) ? list[route] : undefined;
    const cost = trip?.cost ?? 0;
    const party =
      label(s, place) +
      (guest === "solo" ? " on your own" : " with " + guests[guest]);
    if (!trip || cost > Math.max(0, s.cash)) {
      title = "Travel and stay";
      text =
        party +
        ". Savings · " +
        money(s.cash) +
        ". Total prices include everyone.";
      for (const [key, p] of Object.entries(list)) {
        if (p.cost <= Math.max(0, s.cash))
          options["away:" + key] = p.label + " · " + money(p.cost);
        else text += " " + p.label + " costs " + money(p.cost) + ".";
      }
    } else {
      title = "Book your holiday";
      text =
        party +
        ". " +
        trip.label +
        " · " +
        money(cost) +
        " total · 20 energy. Choose the highlight to confirm.";
      options["away:walk"] = "Explore on foot";
      if (
        place === "Wellington" &&
        !s.memories.includes("city:visit") &&
        !s.memories.includes("city:citizen")
      )
        options["away:scout"] = "Scout homes and jobs for a future move";
      if (
        (guest === "child" || guest === "second") &&
        child &&
        child.age >= 5 &&
        child.age < 18
      ) {
        options["away:radio"] = "Record a travel diary · Storytelling";
        options["away:boat"] = "Build a model boat · Making things";
      }
    }
  }
  return { title, text, holiday, options: { ...options, ...cancel } };
}
export function bookHoliday(s: Life, id: string, h?: Holiday) {
  if (id === "away:cancel") return true;
  if (!canBook(s) || !Object.hasOwn(holidayPlan(s, h).options, id))
    return false;
  const key = id.slice(5);
  if (!h) {
    s.choice = holidayPlan(s, { place: key as Destination });
    return true;
  }
  if (!destinations(s).includes(h.place)) return false;
  if (!h.guest) {
    s.choice = holidayPlan(s, { ...h, guest: key as Companion });
    return true;
  }
  if (!Object.hasOwn(company(s), h.guest)) return false;
  if (!h.route) {
    s.choice = holidayPlan(s, { ...h, route: key as Route });
    return true;
  }
  const { guest, place, route } = h;
  const trip = packages(s, place, guest)[route];
  if (!trip || trip.cost > Math.max(s.cash, 0)) return false;
  s.used.push("holiday");
  s.energy -= 20;
  s.cash -= trip.cost;
  s.mood = clamp(s.mood + (route === "hotel" ? 15 : 8));
  if (guest === "friend" || guest === "partner") {
    const contact = guest === "friend" ? s.people.friend : s.people.peer;
    contact.closeness = clamp(contact.closeness + 6);
  }
  const child = childInfo(s, guest === "second" ? "second" : "child");
  let text = walks[place];
  if (key === "scout") {
    s.memories.push("city:visit");
    text =
      "You compared flats and met local employers. You can now move to Wellington through Compare cities from age 24.";
  } else if (child && (key === "radio" || key === "boat")) {
    const radio = key === "radio";
    s.memories.push(
      child.id + (radio ? ":stories:" : ":build:") + child.age + ":holiday",
    );
    text =
      child.name +
      (radio
        ? " interviewed the baker about the secret ingredient. The recording ends with two minutes of chewing."
        : " built a boat out of driftwood. It sailed for three glorious seconds.");
  }
  const destination = label(s, place);
  s.memories.push("holiday:" + s.age + ":" + destination);
  s.log.push({
    age: s.age,
    text:
      "You explored " +
      destination +
      (guest === "solo" ? " on your own" : " with " + company(s)[guest]) +
      ". " +
      trip.label +
      " · " +
      money(trip.cost) +
      ". " +
      text,
  });
  return true;
}
export function travelStory(s: Life) {
  const trips = s.memories
    .filter((k) => k.startsWith("holiday:"))
    .map((k) => k.split(":")[2]);
  return trips.length
    ? "Holidays · " +
        trips.length +
        ". Places explored · " +
        [...new Set(trips)].join(", ") +
        "."
    : null;
}
