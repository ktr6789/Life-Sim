import type { Life } from "../life";
import { careers, changeCareer } from "../careers";
import { isBranch } from "../service/state";
import { localPay } from "../relocation";
import { clamp, city, money, rentIn } from "../relationships/shared";
import { commitmentOptions } from "../relationships/commitment";
import { retirementAge } from "../retirementWork";
import { yearRoll } from "../storyMix";
import {
  balance,
  demanding,
  leave,
  mark,
  mate,
  note,
  parent,
  remembers,
  type Street,
  type Road,
  type Hill,
  type Land,
} from "./state";

export type Offer = (key: string, label: string, run: () => void) => void;
const wins = (s: Life, key: string, pct: number) =>
  yearRoll(s, "drift:" + key) * 100 < pct;
export function street(
  s: Life,
  d: Street,
  offer: Offer,
  appoint?: (life: Life) => void,
) {
  const friend = s.people.friend;
  const name = mate(s);
  const family = parent(s);
  if (family)
    offer(
      "family",
      "Call " + s.people[family].name + " · family home · $950/mo",
      () => {
        leave(s, "Family home");
        note(
          s,
          s.people[family].name +
            " answered on the first ring. The small room still had your height marked on the door.",
          8,
        );
      },
    );
  if (d.bed !== "sofa" && city(s) === "Sydney") {
    const chance = friend.trust >= 45 ? 85 : friend.trust >= 20 ? 35 : 0;
    offer(
      "sofa",
      "Ask " + friend.name + " for a sofa · " + chance + "%",
      () => {
        if (wins(s, "sofa", chance)) {
          d.bed = "sofa";
          friend.trust = clamp(friend.trust - 5);
          note(
            s,
            friend.name +
              " gave you the spare key. “My sister’s coming soon. I can’t promise how long.”",
            5,
          );
        } else
          note(
            s,
            friend.name +
              " rang back from the stairwell. “There are six of us in here already.”",
            -3,
          );
      },
    );
  }
  if (s.vehicle && d.bed !== "car")
    offer("car", "Sleep in your car · running costs continue", () => {
      d.bed = "car";
      note(
        s,
        "You folded the back seat down. In the morning you knew the timetable of every bus on the route.",
      );
    });
  const chance = d.mate === "here" ? 80 : 45;
  if (d.bed !== "hostel")
    offer("bed", "Queue for a hostel bed · " + chance + "%", () => {
      if (wins(s, "bed", chance)) {
        d.bed = "hostel";
        d.papers = Math.max(1, d.papers);
        note(
          s,
          "You got a bunk and a locker. The desk takes letters for you.",
          6,
        );
      } else
        note(s, "By the time you reached the desk, the last key was gone.", -4);
    });
  if (d.mate === "alone")
    offer("meet", "Share the library table with " + name, () => {
      d.mate = "here";
      note(
        s,
        name +
          " showed you which desk has a socket. You took turns watching the bags. Tomorrow they’ll save you a place in the hostel queue.",
        6,
      );
    });
  if (!d.papers)
    offer("post", "Arrange a postal address at the day centre", () => {
      d.papers = 1;
      note(
        s,
        "The form for people with no address asked for your address. The day centre let you use theirs.",
      );
    });
  else if (d.papers === 1)
    offer("forms", "Collect your ID and file the housing forms", () => {
      d.papers = 2;
      note(
        s,
        "You laid out every letter in date order. The clerk stamped the lot and gave you a number.",
        4,
      );
    });
  else {
    const odds = (d.bed === "street" ? 25 : 55) + (d.mate === "here" ? 15 : 0);
    const retired = s.age >= retirementAge;
    const rent = rentIn(city(s), "studio");
    // A uniformed service won’t take you back this way, so a café does.
    const uniform = isBranch(s.track);
    const [job, pay] = uniform ? careers.food[0] : careers[s.track][s.rank];
    offer(
      "lease",
      "Interview for a studio · " +
        money(rent) +
        "/mo" +
        (retired
          ? ""
          : " and work as " + job + " · " + money(localPay(s, pay)) + "/mo") +
        " · " +
        odds +
        "%",
      () => {
        if (!wins(s, "lease", odds)) {
          note(
            s,
            "Another applicant got the keys. The clerk left your file on top for next year.",
            -4,
          );
          return;
        }
        leave(s, "Studio");
        mark(s, "lease");
        if (!retired && uniform) changeCareer(s, "food", appoint!);
        else if (!retired) appoint!(s);
        note(
          s,
          "You signed a lease. You spent the first evening turning the light on and off without asking anyone.",
          12,
        );
      },
    );
  }
  return (
    [
      "A bank wants ID. The ID office wants somewhere to post it.",
      "You can get mail now. The forms need a copy of your ID.",
      "Your file is in. A bed and someone to vouch for you improve your chances.",
    ][d.papers] +
    (d.mate === "here" ? " " + name + " saves your place in the queue." : "")
  );
}

export function road(s: Life, d: Road, offer: Offer) {
  const friend = s.people.friend;
  if (d.ride !== "hitch")
    offer("hitch", "Hitch inland · keep any vehicle", () => {
      d.ride = "hitch";
      note(
        s,
        "A removalist took you inland. You spent six hours holding a fern upright.",
        5,
      );
    });
  if (d.ride !== "van" && s.vehicle?.model === "Van")
    offer("van", "Move into your van · running costs continue", () => {
      d.ride = "van";
      note(
        s,
        "You hung a curtain behind the seats. At dawn you slid it back on a different beach.",
        6,
      );
    });
  if (d.ride !== "boat")
    offer("boat", "Ask for a bunk on a fishing boat · 60%", () => {
      if (wins(s, "boat", 60)) {
        d.ride = "boat";
        mark(s, "boat");
        note(
          s,
          "The skipper gave you a bunk under the radio. The weather report became your alarm clock.",
        );
      } else
        note(
          s,
          "The skipper’s nephew got the bunk. You helped cast off anyway.",
        );
    });
  const boat = d.ride === "boat";
  const pay =
    (boat ? 8400 : d.ride === "van" ? 6500 : 4500) +
    Math.min(d.seasons, 4) * 800;
  const chance = d.seasons >= 3 ? 95 : boat ? 65 : 80;
  if (Number.isSafeInteger(s.cash + pay))
    offer(
      "season",
      (boat ? "Work the trawler" : "Follow the harvest") +
        " · " +
        chance +
        "% for " +
        money(pay) +
        " net",
      () => {
        if (!wins(s, "season", chance)) {
          note(
            s,
            boat
              ? "The boat spent the season on blocks. You got board but no share."
              : "Hail took the crop. You worked for meals until the next lift came.",
            -4,
          );
          return;
        }
        balance(s, pay);
        d.seasons++;
        note(
          s,
          (boat
            ? "You came ashore with salt in your cuffs. "
            : d.seasons >= 3
              ? "You ran the picking crew. The new hands called you boss. "
              : "You learned to pick peaches without leaving your thumbs on them. ") +
            "You cleared " +
            money(pay) +
            ".",
          5,
        );
      },
    );
  offer("visit", "Spend the season back with " + friend.name, () => {
    s.used.push("drift:visit");
    friend.trust = clamp(friend.trust + 15);
    friend.closeness = clamp(friend.closeness + 10);
    if (s.dating) s.used.push("peer:chat");
    note(
      s,
      friend.name +
        " kept your old chair. You spent a month finding out what they’d left out of the postcards.",
      8,
    );
  });
  return (
    "You’ve worked " +
    d.seasons +
    " paid seasons. Three get you first call. A van from Transport opens more farms. Each season away costs 3 trust with " +
    friend.name +
    "."
  );
}

export function land(s: Life, d: Land, offer: Offer) {
  if (d.build < 2) {
    const cost = d.build ? 3000 : 1000;
    const stage = d.build ? "cabin" : "shed";
    if (s.cash >= cost)
      offer("build", "Put up the " + stage + " · " + money(cost), () => {
        s.cash -= cost;
        d.build++;
        note(
          s,
          d.build === 1
            ? "You slept under a tin roof. It took a storm to find all the holes."
            : "You fitted the last window. The first thing you grew on the sill was a row of onions.",
          7,
        );
      });
    if (Number.isSafeInteger(s.cash + 2000))
      offer("fence", "Mend fences for the neighbours · earn $2,000", () => {
        balance(s, 2000);
        note(
          s,
          "You worked along the boundary for $2,000. Each neighbour put it in a different place.",
        );
      });
    return (
      "You need " +
      money(cost) +
      " for a " +
      stage +
      ". A cabin gives you somewhere to store a harvest."
    );
  }
  const odds = d.crops >= 2 ? 85 : 60;
  if (Number.isSafeInteger(s.cash + 5000))
    offer(
      "grow",
      "Plant a market garden · " + odds + "% for $5,000 net",
      () => {
        if (wins(s, "grow", odds)) {
          d.crops++;
          balance(s, 5000);
          note(
            s,
            "You sold $5,000 worth of beans at the gate. You kept the crooked ones.",
            6,
          );
        } else {
          d.crops = Math.max(0, d.crops - 1);
          note(
            s,
            "The creek went dry in January. You ate the seed potatoes in March.",
            -6,
          );
        }
      },
    );
  offer("walkers", "Give passing hikers a place to stop", () => {
    if (d.crops >= 2) {
      mark(s, "legend");
      note(
        s,
        "You hung a kettle on the gate. A walker told you the legend of the person who lives here. Apparently you’re nine feet tall.",
        9,
      );
    } else
      note(
        s,
        "You shared the last of the tea. Someone left a map with your place marked in pencil.",
        4,
      );
  });
  return (
    "Harvests to your name · " +
    d.crops +
    ". After two, the track past your gate gets busy. A failed crop costs a season of progress."
  );
}

export function hill(s: Life, d: Hill, offer: Offer) {
  const friend = s.people.friend;
  const strict = demanding(s);
  const leader = d.role === "closed" || d.role === "open";
  if (!leader) {
    offer("serve", "Run the kitchen for a year", () => {
      d.years = Math.min(5, d.years + 1);
      if (d.years === 2) {
        d.role = "keeper";
        note(
          s,
          strict
            ? "You got the office key. The minutes of the last meeting were written before it began."
            : "You got the office key. The accounts were pinned to the door, down to the last bag of flour.",
          4,
        );
      } else
        note(
          s,
          "You fed forty people. The spare plate went to a late arrival with everything they owned in a pillowcase.",
          4,
        );
    });
    if (strict && d.years && !d.phone && d.years < 5) {
      const gift = Math.max(0, s.cash);
      offer(
        "give",
        "Give up your phone and " +
          money(gift) +
          " cash · gain a year of standing · lose 12 trust with " +
          friend.name,
        () => {
          s.cash -= gift;
          d.phone = true;
          d.years = Math.min(5, d.years + 1);
          if (d.years >= 2) d.role = "keeper";
          friend.trust = clamp(friend.trust - 12);
          note(
            s,
            "They put your phone in a drawer with your name on it. The key went home with the founder. You gave the Table " +
              money(gift) +
              ".",
            -6,
          );
        },
      );
    }
    if (d.role === "keeper") {
      if (strict && d.proof < 2)
        offer("books", "Compare receipts with the account book", () => {
          d.proof++;
          note(
            s,
            d.proof === 1
              ? "The roof fund paid for a boat. You kept the invoice."
              : "You found both sets of accounts. One was for visitors.",
          );
        });
      if (d.proof === 2)
        offer(
          "expose",
          "Give both books to the paper · leave for a temporary room · $650/mo",
          () => {
            d.friend = false;
            leave(s);
            mark(s, "expose");
            note(
              s,
              "The paper printed both totals. By Friday the gate was open and a line of people had come for their things.",
              8,
            );
          },
        );
      if (d.years >= 4)
        for (const open of [true, false])
          offer(
            open ? "open" : "closed",
            open
              ? "Take over · share the keys and accounts"
              : "Take over · control the money · draw $6,000 a year · lose 25 trust with " +
                  friend.name,
            () => {
              d.role = open ? "open" : "closed";
              d.phone = false;
              mark(s, d.role);
              if (!open) {
                friend.trust = clamp(friend.trust - 25);
                d.friend = false;
              }
              note(
                s,
                open
                  ? "You put the accounts on the kitchen wall. Three people left. By tea two of them were back as visitors."
                  : "You took the founder’s chair. Your first visitor asked for their own pay. You made them wait.",
              );
            },
          );
    }
  }
  if (d.role === "closed")
    offer("reform", "End the allowance and return the keys", () => {
      d.role = "open";
      mark(s, "open");
      note(
        s,
        "You unlocked the drawer and took your name off the payroll. Nobody asked you to chair the next meeting.",
      );
    });
  if (!d.friend && !d.phone && d.role !== "closed") {
    const odds = friend.trust >= 50 ? 70 : 20;
    offer(
      "recruit",
      "Invite " + friend.name + " to move in · " + odds + "%",
      () => {
        d.friend = wins(s, "recruit", odds);
        note(
          s,
          d.friend
            ? friend.name +
                " moved into the end room. They brought a pasta machine and a list of questions."
            : friend.name +
                " read the rules twice. “You can have my pasta machine.”",
        );
      },
    );
  }
  if (d.years && commitmentOptions(s).wedding)
    offer(
      "vows",
      "Marry " + s.people.peer.name + " under the pear trees · 20 energy",
      () => {
        s.energy -= 20;
        s.used.push("wedding");
        s.memories.push("vows:quiet");
        mark(s, "vows");
        s.people.peer.trust = clamp(s.people.peer.trust + 10);
        note(
          s,
          "You married " +
            s.people.peer.name +
            " under the pear trees. Everyone brought a chair. Nobody remembered a table.",
          10,
        );
      },
    );
  const rules =
    d.role === "open"
      ? "You run an open house."
      : d.role === "closed"
        ? "You keep the keys. Your allowance is $6,000 a year."
        : "Kitchen service · " +
          d.years +
          ". Two years earn the office key. Four put you in line to lead.";
  const letters = d.phone
    ? " Letters home go through the office. You lose 3 trust a year with your friend and any partner."
    : strict && d.years && !leader
      ? " The founder wants your phone and cash. You can refuse."
      : " Everyone sets an extra place for tomorrow.";
  return (
    rules +
    letters +
    (d.friend ? " " + friend.name + " lives here too." : "") +
    (s.dating && !remembers(s, "vows")
      ? " Engaged couples can marry here after a year of service."
      : "")
  );
}
