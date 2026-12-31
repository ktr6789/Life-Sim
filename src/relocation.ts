import { homeIncome } from "./homeLife";
import type { Life, Choice } from "./life";
import {
  city,
  clamp,
  currentHousing,
  money,
  rentIn,
} from "./relationships/shared";
import { changeHome } from "./neighbours";
import { fieldsOf } from "./land/state";
import { retirementAge } from "./retirementWork";
import { children } from "./relationships/parenting";
import { seated } from "./parliament";
import { movePolitics, serving } from "./politics/state";
import { inOffice } from "./publicLife";
import { wage } from "./lifestyle/wages";
import { income } from "./workload";
import { rentalIncome } from "./rentals";

export const visitCost = 800;
function residence(s: Life) {
  const since = s.memories.find((k) => k.startsWith("city:arrival:"));
  return since ? s.age - Number(since.slice("city:arrival:".length)) : 0;
}
function adjustment(s: Life, place: string) {
  if (place === "Wellington")
    return s.track === "marine" || s.track === "radio"
      ? 600
      : s.track === "trade"
        ? -100
        : 100;
  return place === "Sydney"
    ? 0
    : s.track === "trade"
      ? 400
      : s.track === "tech"
        ? -300
        : -200;
}
export function localPay(s: Life, base: number) {
  return wage(s, base) + adjustment(s, city(s));
}
function offer(s: Life, overseas: boolean) {
  const place = overseas
    ? "Wellington"
    : city(s) === "Sydney"
      ? "Newcastle"
      : "Sydney";
  const movingCost = overseas || city(s) === "Wellington" ? 6000 : 3000;
  const home = currentHousing(s) === "together" ? "together" : "studio";
  const pay =
    s.age >= retirementAge || !s.pay
      ? s.pay
      : s.pay - adjustment(s, city(s)) + adjustment(s, place);
  return { place, home, pay, rent: rentIn(s, home, place), movingCost };
}
export function relocation(
  s: Life,
  otherCosts: number,
  overseas = false,
): Choice {
  const { place, home, pay, rent, movingCost } = offer(s, overseas);
  const reason = fieldsOf(s)
    ? "You’ve got a farm two hours from here. Sell it or leave it before you move city."
    : s.mortgage !== undefined
      ? "Sell your flat before relocating."
      : s.used.includes("move")
        ? "You already moved this year."
        : s.cash < movingCost
          ? "Save " + money(movingCost - s.cash) + " more to move."
          : s.energy < 20
            ? "Moving takes 20 energy."
            : "";
  const options: Record<string, string> = {};
  const citizen = s.memories.includes("city:citizen");
  const prepared = citizen || s.memories.includes("city:visit");
  let status = "";
  if (overseas) {
    status = "Wellington, New Zealand · Game costs use the same dollars. ";
    if (!prepared) {
      status += "Take a scouting trip before moving ($800 and 20 energy). ";
      if (s.cash >= visitCost && s.energy >= 20)
        options["city:visit"] = "Visit Wellington · $800 · 20 energy";
    } else
      status += citizen
        ? "You hold both citizenships. "
        : "After three years here you can take a second citizenship and stand for council. ";
    options["city:compare"] = "Back to Australian cities";
  } else if (city(s) === "Wellington") {
    status = citizen
      ? "You hold Australian and New Zealand citizenship. "
      : "Years in Wellington · " +
        residence(s) +
        ". After three consecutive years you can take a second citizenship for 20 energy. Leaving resets the count. ";
    if (!citizen && residence(s) >= 3 && s.energy >= 20)
      options["city:citizen"] = "Take dual citizenship · 20 energy";
  } else options["city:overseas"] = "Explore Wellington, New Zealand";
  if (!reason && (!overseas || prepared))
    options[overseas ? "city:settle" : "city:go"] =
      "Move to " + place + " · " + money(movingCost) + " · 20 energy";
  options["city:back"] = "Stay in " + city(s);
  const earned =
    income(s, pay) + homeIncome(s, rent + otherCosts) + rentalIncome(s);
  const balance = earned - rent - otherCosts;
  const dependents = children(s).filter((c) => c.monthly);
  return {
    title: "A move to " + place,
    text:
      status +
      "Monthly income " +
      money(earned) +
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
      (place !== "Sydney"
        ? "Distance costs " +
          (overseas ? 10 : 5) +
          " trust with " +
          s.people.friend.name +
          ". "
        : "") +
      (dependents.length
        ? (dependents.length === 2 ? "Your children" : "Your child") +
          " will need time to settle in (−5 mood). "
        : "") +
      (s.business ? "Tideway will need new local clients. " : "") +
      (seated(s) || serving(s)
        ? "Moving ends your parliamentary term. "
        : inOffice(s)
          ? "Moving ends your council term. "
          : "") +
      reason,
    options,
  };
}
export function changeCity(s: Life, id: string, otherCosts: number) {
  const overseas = ["city:settle", "city:visit", "city:compare"].includes(id);
  if (
    s.age < 24 ||
    (overseas && city(s) === "Wellington") ||
    !Object.hasOwn(relocation(s, otherCosts, overseas).options, id)
  )
    return false;
  if (id === "city:back") return true;
  if (id === "city:overseas" || id === "city:compare") {
    s.choice = relocation(s, otherCosts, id === "city:overseas");
    return true;
  }
  if (id === "city:visit" || id === "city:citizen") {
    if (id === "city:visit") s.cash -= visitCost;
    s.energy -= 20;
    s.memories.push(id);
    s.log.push({
      age: s.age,
      text:
        id === "city:visit"
          ? "You spent a week in Wellington viewing studios and meeting employers. A neighbour showed you the steps straight down to the harbour. You can now move through Compare cities."
          : "You became a New Zealand citizen and kept your Australian citizenship. You can now run for council in Wellington.",
    });
    return true;
  }
  const { place, home, pay, movingCost } = offer(s, overseas);
  leaveDistrict(s);
  s.cash -= movingCost;
  s.energy -= 20;
  s.used.push("move");
  s.pay = pay;
  s.home = home === "together" ? "Studio with " + s.people.peer.name : "Studio";
  if (overseas) {
    s.memories = s.memories.filter((k) => k !== "city:newcastle");
    s.memories.push("city:arrival:" + s.age);
    s.people.friend.trust = clamp(s.people.friend.trust - 10);
  } else if (place === "Newcastle") {
    s.memories.push("city:newcastle");
    s.people.friend.trust = clamp(s.people.friend.trust - 5);
  } else {
    const returned =
      city(s) === "Wellington" ? "city:backFromNZ" : "city:returned";
    s.memories = s.memories.filter(
      (key) => key !== "city:newcastle" && !key.startsWith("city:arrival:"),
    );
    if (!s.memories.includes(returned)) s.memories.push(returned);
  }
  const dependents = children(s).filter((c) => c.monthly);
  let text = overseas
    ? "You moved to Wellington. The wind took your shopping list all the way down the hill on your first morning."
    : place === "Newcastle"
      ? "You moved to Newcastle. The first morning, you followed the coal ships along the breakwall."
      : "You returned to Sydney. " +
        s.people.friend.name +
        " brought takeaway and helped unpack.";
  if (dependents.length) {
    text +=
      " " +
      dependents.map((c) => c.name).join(" and ") +
      " kept asking when you could visit the old neighbourhood.";
    s.mood = clamp(s.mood - 5);
  }
  s.log.push({ age: s.age, text });
  movePolitics(s);
  changeHome(s);
  return true;
}

export function leaveDistrict(s: Life) {
  if (seated(s) && s.parliament) s.parliament.resigned = true;
  if (inOffice(s) && s.civic) s.civic.resigned = true;
  if (s.business) s.business.lost = true;
}
