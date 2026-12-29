import type { Life, Choice } from "./life";
import {
  city,
  clamp,
  currentHousing,
  money,
  rentIn,
} from "./relationships/shared";
import { retirementAge } from "./retirementWork";
import { childInfo } from "./relationships/parenting";
import { inOffice } from "./publicLife";

const movingCost = 3000;
function adjustment(s: Life, place: string) {
  return place === "Sydney"
    ? 0
    : s.track === "trade"
      ? 400
      : s.track === "tech"
        ? -300
        : -200;
}
export function localPay(s: Life, base: number) {
  return base + adjustment(s, city(s));
}
function offer(s: Life) {
  const place = city(s) === "Sydney" ? "Newcastle" : "Sydney";
  const home = currentHousing(s) === "together" ? "together" : "studio";
  const pay =
    s.age >= retirementAge || !s.pay
      ? s.pay
      : s.pay - adjustment(s, city(s)) + adjustment(s, place);
  return { place, home, pay, rent: rentIn(place, home) };
}
export function relocation(s: Life, otherCosts: number): Choice {
  const { place, home, pay, rent } = offer(s);
  const reason =
    s.mortgage !== undefined
      ? "Sell your flat before relocating."
      : s.used.includes("move")
        ? "You already moved this year."
        : s.cash < movingCost
          ? "Save " + money(movingCost - s.cash) + " more to move."
          : s.energy < 20
            ? "Moving takes 20 energy."
            : "";
  const options: Record<string, string> = {};
  if (!reason)
    options["city:go"] =
      "Move to " + place + " · " + money(movingCost) + " · 20 energy";
  options["city:back"] = "Stay in " + city(s);
  const balance = pay - rent - otherCosts;
  const child = childInfo(s);
  return {
    title: "A move to " + place,
    text:
      "Monthly income " +
      money(pay) +
      ". " +
      (home === "together"
        ? "Share a studio with " + s.people.peer.name
        : "Rent your own studio") +
      " for " +
      money(rent) +
      " a month. After all costs, " +
      money(Math.abs(balance)) +
      (balance < 0 ? " short" : " left") +
      " each month. " +
      (place === "Newcastle"
        ? "Distance costs 5 trust with " + s.people.friend.name + ". "
        : "") +
      (child && child.age >= 0 && child.age < 18
        ? "Your child will need time to settle in (−5 mood). "
        : "") +
      (s.business ? "Tideway will need new local clients. " : "") +
      (inOffice(s) ? "Moving ends your council term. " : "") +
      reason,
    options,
  };
}
export function changeCity(s: Life, id: string, otherCosts: number) {
  if (s.age < 24 || !Object.hasOwn(relocation(s, otherCosts).options, id))
    return false;
  if (id === "city:back") return true;
  const { place, home, pay } = offer(s);
  if (inOffice(s) && s.civic) s.civic.resigned = true;
  s.cash -= movingCost;
  s.energy -= 20;
  s.used.push("move");
  s.pay = pay;
  s.home = home === "together" ? "Studio with " + s.people.peer.name : "Studio";
  if (place === "Newcastle") {
    s.memories.push("city:newcastle");
    s.people.friend.trust = clamp(s.people.friend.trust - 5);
  } else {
    s.memories = s.memories.filter((key) => key !== "city:newcastle");
    if (!s.memories.includes("city:returned")) s.memories.push("city:returned");
  }
  if (s.business) s.business.lost = true;
  const child = childInfo(s);
  let text =
    place === "Newcastle"
      ? "You moved to Newcastle. The first morning, you followed the coal ships along the breakwall."
      : "You returned to Sydney. " +
        s.people.friend.name +
        " brought takeaway and helped unpack.";
  if (child && child.age >= 0 && child.age < 18) {
    text +=
      " " +
      child.name +
      " kept asking when you could visit the old neighbourhood.";
    s.mood = clamp(s.mood - 5);
  }
  s.log.push({ age: s.age, text });
  return true;
}
