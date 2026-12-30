import type { Life, Choice } from "./life";
import { city, clamp, money } from "./relationships/shared";
import { branchClosure, employers } from "./invest";
const places = ["Sydney", "Newcastle", "Wellington"] as const;
type Place = (typeof places)[number];
const editions = {
  Sydney: [
    "Old tram depot opens as a food hall",
    "Harbour night market adds a second pier",
    "Open-air film season sells out",
    "Ferry festival books a third weekend",
    "Shop closures leave market stalls empty",
    "Community kitchen takes over vacant shops",
  ],
  Newcastle: [
    "Ocean baths reopen after repairs",
    "New bike trail brings weekend visitors",
    "Boat show attracts record bookings",
    "Shipyard commissions six new ferries",
    "Shipyard postpones its next launch",
    "Repair café opens in an empty warehouse",
  ],
  Wellington: [
    "Neighbourhood theatres share a stage",
    "Waterfront studios invite local artists",
    "Harbour film crews book out hotels",
    "Animation festival expands into the hills",
    "Several film shoots put on hold",
    "Costume exchange offers a second life to old sets",
  ],
};
export function outlook(s: Life, place: Place = city(s)) {
  const index = (s.seed + s.age + 2 * places.indexOf(place)) % 6;
  const level = index < 2 ? 0 : index < 4 ? 1 : -1;
  const conditions =
    level === 1
      ? "Strong hiring"
      : level === -1
        ? "Fewer openings"
        : "Steady hiring";
  return {
    level,
    conditions,
    pay: 600 + 300 * level,
    headline: editions[place][index],
  };
}
const back = { "news:back": "Back to life" };
function personal(s: Life) {
  const lines: string[] = [];
  if (branchClosure(s.seed, s.age) && s.track)
    lines.push(employers[s.track] + " reports branch closures.");
  const song = s.music?.catalogue.at(-1);
  if (song?.age === s.age)
    lines.push("“" + song.title + "” debuts at #" + song.debut + ".");
  if (s.basketball?.age === s.age && s.basketball.games[2]?.won)
    lines.push("You won the 3x3 basketball final.");
  if (s.football?.age === s.age && s.football.matches.length === 6)
    lines.push(s.football.club + " finishes the season.");
  if (s.channel?.posts)
    lines.push("Dayline · " + s.channel.followers + " followers.");
  if (s.used.includes("news:volunteer"))
    lines.push("You volunteered at the community desk.");
  return lines.join(" ");
}
export function bulletin(s: Life, regions = false): Choice {
  if (regions)
    return {
      title: "Across the region",
      text: places
        .map((p) => {
          const market = outlook(s, p);
          return (
            p +
            " · " +
            market.headline +
            ". " +
            market.conditions +
            " · " +
            money(market.pay) +
            " per event shift."
          );
        })
        .join(" "),
      options: { "news:local": "Read local news", ...back },
    };
  const market = outlook(s);
  const options: Record<string, string> = {
    "news:regions": "Compare regional news",
  };
  const done = s.used.includes("news:responded");
  if (!done && s.energy >= 20) {
    options["news:shift"] = "Take an event shift · " + money(market.pay);
    options["news:volunteer"] = "Volunteer at the community desk · recognition";
    if (s.business && s.business.stake !== 35)
      options["news:contract"] =
        "Send Tideway to clean up · " + money(market.pay * 2) + " to business";
  }
  return {
    title: city(s) + " Dispatch",
    text:
      market.headline +
      ". " +
      market.conditions +
      ". " +
      (market.level > 0
        ? "Employers are interviewing more newcomers."
        : market.level < 0
          ? "Open roles face tougher competition."
          : "Hiring follows the usual requirements.") +
      (personal(s) && " " + personal(s)) +
      (done
        ? " You’ve already taken part this year."
        : " Choose one local opportunity a year for 20 energy."),
    options: { ...options, ...back },
  };
}
export function respondToNews(s: Life, id: string) {
  if (s.age < 18) return false;
  if (id === "news:back") return true;
  if (id === "news:regions" || id === "news:local") {
    s.choice = bulletin(s, id === "news:regions");
    return true;
  }
  if (!Object.hasOwn(bulletin(s).options, id)) return false;
  const market = outlook(s);
  let text: string;
  if (id === "news:shift") {
    s.cash += market.pay;
    text =
      "You earned " + money(market.pay) + " running the event sign-in desk.";
  } else if (id === "news:contract" && s.business) {
    s.business.cash += market.pay * 2;
    text =
      "Tideway cleared the site before sunrise. The organisers paid " +
      money(market.pay * 2) +
      " into the business account.";
  } else if (id === "news:volunteer") {
    s.mood = clamp(s.mood + 4);
    s.used.push(id);
    if (!s.memories.includes(id)) s.memories.push(id);
    text =
      "You volunteered at the community desk. The local paper printed a photo of you drawing directions on a takeaway bag.";
  } else return false;
  s.energy -= 20;
  s.used.push("news:responded");
  s.log.push({
    age: s.age,
    text: city(s) + " Dispatch · " + market.headline + ". " + text,
  });
  return true;
}
