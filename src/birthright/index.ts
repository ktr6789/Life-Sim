import { episode, resolve } from "./scenes";
import { annual } from "./annual";
import type { Life, Choice } from "../life";
import { away, begin as record, shift as heat } from "../crime/state";
import { serving, shift, soil } from "../politics/state";
import { atHome } from "../homeLife/state";
import { available, becomePartner } from "../relationships/connections";
import { clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { families, lead, note, truth, type Birthright } from "./state";

const growing = {
  old: [
    [
      "Kit drew a line down the nursery carpet. Your half has the door.",
      "Give Kit a key",
      "Charge a biscuit for entry",
    ],
    [
      "The trustees want a speech. Kit has crossed your name off the programme.",
      "Learn it anyway",
      "Play drums in the kitchen",
    ],
  ],
  royal: [
    [
      "Orra needs a portrait for its smallest stamp.",
      "Sit very still",
      "Give the stamp a moustache",
    ],
    [
      "The ambassador expects you to name all twelve islands.",
      "Learn the ferry timetable",
      "Name twelve chips instead",
    ],
  ],
  hard: [
    [
      "Another move. The last box has no bottom.",
      "Help pack with the good tape",
      "Spend the evening with your friend",
    ],
    [
      "The power bill is red. There’s a tip for a sure thing on the back.",
      "Call the power company together",
      "Stay late at the school library",
    ],
  ],
  famous: [
    [
      "A photographer asks for another first day of school.",
      "Go back through the gate",
      "Duck behind your friend",
    ],
    [
      "A reporter offers a lift to school in exchange for a look inside the house.",
      "Give a tour of the front step",
      "Learn the back way home",
    ],
  ],
};
const due = (s: Life, b: Birthright) =>
  !b.settled && s.age >= s.people[lead(s)].lostAt;
const reckoning = (s: Life, b: Birthright) =>
  s.age >= 32 &&
  !s.lineage &&
  b.status === "open" &&
  b.decision !== "pending" &&
  !b.reckoning;
const canWork = (s: Life) =>
  !s.dropout && !serving(s) && !atHome(s) && !s.empire?.firm && s.energy >= 20;
export function birthYear(s: Life) {
  const b = s.birthright;
  if (!b || s.age >= s.end) return;
  // Keep first-edition menus intact until the next birthday.
  b.history ??= {};
  annual(s, b, due(s, b));
  if (b.kind === "hard" && b.status === "open" && !due(s, b) && s.age >= 6) {
    if (yearRoll(s, "rent-risk") < (truth(s) ? 0.32 : 0.15)) {
      b.balance = Math.min(120000, b.balance + 4800);
      if (s.age < 18) {
        s.mood = clamp(s.mood - 9);
        s.skill = clamp(s.skill - 3);
        s.people.friend.closeness = clamp(s.people.friend.closeness - 4);
        note(
          s,
          "The bet lost. Another van, another address. Your friend kept sending postcards to the tyre shop.",
        );
      } else note(s, "The family borrowed another $4,800 after a bad tip.");
    }
    if (s.age >= 19 && b.decision === "yes") {
      const pay = Math.min(b.balance, 600, Math.max(0, s.cash));
      s.cash -= pay;
      b.balance -= pay;
      if (pay) note(s, "You sent " + money(pay) + " home for the loan.");
      if (!b.balance) {
        b.status = "clear";
        note(s, "The lender sent back the spare key.");
      }
    }
  }
  if (s.age < 19) return;
  if (
    b.kind === "old" &&
    b.status === "open" &&
    !due(s, b) &&
    (away(s) || b.standing < 20 || s.people[lead(s)].trust < 25)
  ) {
    b.status = "cut";
    note(
      s,
      "Kit called a vote while you were out. The trustees froze your allowance.",
    );
  }
  if (b.kind === "royal" && (b.status === "open" || b.status === "crown")) {
    if (away(s) || serving(s) || s.dropout || s.age % 3 === 0)
      b.standing = clamp(b.standing - (away(s) ? 25 : 5));
    if (b.standing < 15) {
      b.status = "exile";
      note(
        s,
        "Orra cancelled your passport. The consulate asked for the spoon back.",
      );
    }
  }
  if (
    (b.kind === "royal" || b.kind === "famous") &&
    b.status === "open" &&
    b.standing >= 65 &&
    yearRoll(s, "flash") < 0.3
  ) {
    s.mood = clamp(s.mood - 4);
    if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 3);
    if (s.crime?.heat) heat(s.crime, { heat: 4 });
    note(
      s,
      "A paper printed your street number. For a week the doorbell went off at breakfast.",
    );
  }
  if (b.status === "house" && s.age % 3 === 0) {
    if (s.cash >= 1350000) {
      s.cash -= 1350000;
      note(s, "Grebe Hall needed another $1,350,000 in roof repairs.");
    } else {
      b.status = "lost";
      note(
        s,
        "You couldn’t meet the repair levy. Kit took over Grebe Hall and its debts.",
      );
    }
  }
}

type Option = (id: string, label: string, apply: () => void) => void;
// Build and resolve from the same options so a stale or edited save cannot unlock a payout.
function plan(s: Life, b: Birthright, add: Option) {
  const parent = lead(s),
    p = s.people[parent],
    alive = s.age < p.lostAt;
  const change = (by: number) => {
    b.standing = clamp(b.standing + by);
    if (alive) p.trust = clamp(p.trust + by);
  };
  const close = (status: Birthright["status"], line: string) => {
    b.status = status;
    b.balance = 0;
    note(s, line);
  };
  const publicWork = (amount: number, line: string) => {
    s.energy -= 20;
    s.cash += amount;
    b.visits++;
    change(7);
    if (s.politics) shift(s.politics, { voice: 3 });
    note(s, line + " You earned " + money(amount) + ".");
  };
  if (s.age < 18) {
    const teen = s.age >= 14;
    const [text, yes, no] = growing[b.kind][teen ? 1 : 0];
    add("help", yes, () => {
      if (teen) b.teen = true;
      else b.child = true;
      change(10);
      s.skill = clamp(s.skill + 3);
      if (b.kind === "hard") b.balance = Math.max(1, b.balance - 600);
      note(
        s,
        {
          old: teen
            ? "Kit hid the lectern. You gave the speech from the stairs."
            : "You took the key to a locksmith. Kit kept both copies.",
          royal: teen
            ? "You recited the stops in order. The ambassador missed the boat."
            : "Your photograph went on the biscuit tins too.",
          hard: "You helped stretch the household budget by $600.",
          famous: teen
            ? "The front step got a two-page spread."
            : "The paper spelt your name right for once.",
        }[b.kind],
      );
    });
    add("hide", no, () => {
      if (teen) b.teen = true;
      else b.child = true;
      change(-8);
      s.mood = clamp(s.mood + 6);
      s.people.friend.trust = clamp(s.people.friend.trust + 6);
      note(
        s,
        "You and " +
          s.people.friend.name +
          " made a private joke of it. It lasted longer than the fuss.",
      );
    });
    return text;
  }
  const care = s.memories.some((k) => k.startsWith(parent + ":care:"));
  if (due(s, b)) {
    const trusted = b.standing + (care ? 12 : 0) + (p.trust - 60) / 2;
    const settle = (status: Birthright["status"], line: string) => {
      b.settled = true;
      close(status, line);
    };
    const pre =
      p.name +
      " died. Personal savings are handled separately in People. " +
      (care ? "The family remembers who turned up to help. " : "");
    if (b.kind === "old" && (b.status === "open" || b.status === "cut")) {
      const win = b.status === "open" && trusted >= (truth(s) ? 65 : 40);
      if (win)
        add("liquidate", "Sell immediately · $26 million", () => {
          s.cash += 26000000;
          settle(
            "sold",
            "The hotel group kept the name and demolished the house.",
          );
        });
      if (win)
        add("keep", "Keep the house · $1,350,000 upkeep every third year", () =>
          settle(
            "house",
            "The front key still worked. Kit had changed all the others.",
          ),
        );
      else if (s.cash >= 3500)
        add("contest", "Contest the will · risk $3,500", () => {
          s.cash -= 3500;
          if (yearRoll(s, "probate") < 0.25 + trusted / 200)
            settle(
              "house",
              "The court found a later will in the piano stool. You kept Grebe Hall and its repair bills.",
            );
          else settle("lost", "Kit had a witness. You had a bill for $3,500.");
        });
      if (!win && s.cash < 3500)
        add("object", "Read your objection into the record", () => {
          s.skill = clamp(s.skill + 5);
          settle(
            "lost",
            "Kit got the house. The minutes ran to nineteen pages.",
          );
        });
      add("yield", "Let Kit have it", () =>
        settle("lost", "Kit got the house. You took the piano stool."),
      );
      return (
        pre +
        (win
          ? "The will leaves you Grebe Hall."
          : "Kit produced a will leaving you out. A challenge costs $3,500.") +
        " Any unused trust goes to repairs."
      );
    }
    if (b.kind === "royal" && b.status === "open") {
      if (
        ((trusted >= 45 && b.history?.spare?.[1] !== 0) ||
          (b.history?.coup?.[1] === 1 && b.standing >= 45)) &&
        !serving(s) &&
        !s.dropout
      )
        add("crown", "Accept the crown", () =>
          settle(
            "crown",
            "You swore the oath on the ferry. The palace was being rewired.",
          ),
        );
      add("spokesperson", "Stand aside and campaign for a republic", () => {
        if (s.politics) shift(s.politics, { voice: 15 });
        s.people.friend.trust = clamp(s.people.friend.trust + 10);
        settle(
          "left",
          "You gave your first speech as a citizen. Ivo sent a polite note asking you to stop.",
        );
      });
      add("pass", "Stand aside", () =>
        settle("left", "Your cousin took the oath. You took the next ferry."),
      );
      return (
        pre +
        "Orra needs a new sovereign. The council requires standing and no foreign office. A promise to stand aside binds you unless you seize the council."
      );
    }
    if (b.kind === "hard" && b.status === "open") {
      if (s.cash >= b.balance)
        add("settle", "Clear the family loan · " + money(b.balance), () => {
          s.cash -= b.balance;
          settle(
            "clear",
            "The bank released the guarantor. Your aunt slept through the night.",
          );
        });
      if (s.cash < b.balance)
        add(
          "guarantee",
          "Take the remaining " +
            money(b.balance) +
            " out of savings and credit",
          () => {
            s.cash -= b.balance;
            settle(
              "clear",
              "Dot kept the van. The next statement had your name at the top.",
            );
          },
        );
      add("write", "Let the lender claim the van", () =>
        settle("written", "The van went at auction. The bank closed the file."),
      );
      return (
        pre +
        "Your aunt guaranteed the last " +
        money(b.balance) +
        ". She needs the van for work."
      );
    }
    if (b.kind === "famous" && b.status === "open") {
      if (b.decision !== "yes" || trusted >= 70)
        add("archive", "Give the tapes to the library", () =>
          settle("archive", "The library gave the tapes a shelf of their own."),
        );
      add("seal", "Seal the tapes", () =>
        settle("private", "You put the last broadcast back in its tin."),
      );
      add("auction", "Auction the tapes · $2,500,000", () => {
        s.cash += 2500000;
        settle("sold", "A collector bought the tapes for $2,500,000.");
      });
      return (
        pre +
        "The station sent back forty years of recordings. The library checks for previous leaks."
      );
    }
    add("sendphoto", "Send the photograph to a friend", () => {
      b.settled = true;
      s.people.friend.trust = clamp(s.people.friend.trust + 8);
      note(
        s,
        "Your friend spotted you straight away. You were the one looking out of the frame.",
      );
    });
    add("remember", "Take the family photograph", () => {
      b.settled = true;
      s.mood = clamp(s.mood + 3);
      note(
        s,
        "On the back of the photograph someone had written every name. Even the dog’s.",
      );
    });
    return pre + "There was a photograph tucked inside the will.";
  }
  if (
    b.status === "open" &&
    b.decision === "pending" &&
    s.age >= 21 &&
    !s.lineage
  ) {
    const decide = (yes: boolean, line: string) => {
      b.decision = yes ? "yes" : "no";
      change(yes ? 10 : -12);
      note(s, line);
    };
    switch (b.kind) {
      case "old":
        add("bury", "Hide the ledger · risk police attention", () => {
          decide(
            true,
            "You sealed the rent ledger behind the panelling. Kit kept a copy.",
          );
          heat(record(s), { heat: truth(s) ? 22 : 8 });
          if (s.politics) soil(s, "expenses");
        });
        add("tell", "Give it to the tenants · risk being cut off", () => {
          decide(
            false,
            "The tenants found ten years of double charges. Kit called an emergency meeting.",
          );
          change(-10);
        });
        return "Grebe Hall billed its tenants twice for the same roof. Kit wants the ledger gone.";
      case "royal": {
        const match = available(s)[0];
        add("delay", "Cancel the announcement quietly", () => {
          decide(
            false,
            "You left the engagement notice undated. Ivo booked the church for a jumble sale.",
          );
          s.skill = clamp(s.skill + 4);
        });
        if (!s.dating && match)
          add("match", "Agree to court " + match.name, () => {
            decide(true, "You agreed to the palace introduction.");
            if (truth(s) && b.standing < 60)
              note(
                s,
                match.name +
                  " refused. The palace had booked the church already.",
              );
            else {
              becomePartner(s, match.id, match.name, 55);
              note(
                s,
                "You and " +
                  match.name +
                  " began dating. The wedding could wait.",
              );
            }
          });
        add("refuse", "Refuse the match", () =>
          decide(false, "You sent the ring back in a padded envelope."),
        );
        return (
          "The palace wants an engagement by spring. " +
          (s.dating
            ? "Your partner saw the announcement first."
            : "The other family has a say too.")
        );
      }
      case "hard":
        add("pledge", "Send up to $600 each year from spare cash", () =>
          decide(true, "You put the family loan on your calendar."),
        );
        add("separate", "Keep separate accounts", () =>
          decide(false, "You opened your own account. The calls kept coming."),
        );
        return (
          "The family owes " +
          money(b.balance) +
          ". The lender wants regular payments. You can stop them later."
        );
      case "famous":
        add("exclusive", "Sell the story · $6,000", () => {
          s.cash += 6000;
          decide(
            true,
            "You sold a story about the night the newsreader cried on air.",
          );
          p.trust = clamp(p.trust - 35);
          if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 10);
        });
        add("protect", "Protect the family", () => {
          decide(false, "The editor offered twice as much. You hung up twice.");
          p.trust = clamp(p.trust + 25);
        });
        return "A Sunday editor wants the story behind the longest silence on television.";
    }
  }
  if (reckoning(s, b)) {
    const together = b.decision === "yes";
    const answer = (by: number, text: string) => {
      b.reckoning = true;
      change(by);
      if (s.sibling) s.sibling.bond = clamp(s.sibling.bond + by);
      note(s, text);
    };
    switch (b.kind) {
      case "old":
        add("resign", "Give Kit your seat and lose trust access", () => {
          answer(
            -12,
            "Kit took the chair. Your place card went through the shredder.",
          );
          b.status = "cut";
        });
        add("fight", "Force a vote", () => {
          if (b.visits >= 4 || !truth(s))
            answer(
              12,
              "The tenants came to the meeting with receipts. Kit lost by two votes.",
            );
          else {
            answer(
              -20,
              "Kit had collected proxies all winter. Your allowance stopped.",
            );
            b.status = "cut";
          }
          if (together) heat(record(s), { heat: 12 });
        });
        return together
          ? "Kit is circulating a copy of the hidden ledger. A vote will attract police attention."
          : "Kit wants you off the board. Four years working for the trust will secure the votes.";
      case "royal":
        add("speak", "Defend the ferry crews in public", () => {
          answer(
            -15,
            "The palace cut your microphone. The crowd finished the speech.",
          );
          if (s.politics) shift(s.politics, { voice: 12 });
          s.people.friend.trust = clamp(s.people.friend.trust + 8);
        });
        add("silent", "Read the palace statement", () => {
          answer(10, "You read the speech. The ferries sailed empty.");
          if (s.politics) shift(s.politics, { standing: -10 });
          if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 8);
        });
        return "Orra’s ferry crews are on strike. The palace wants you to announce a splendid year for shipping.";
      case "hard":
        add("organise", "Help find another driver", () => {
          answer(
            4,
            "Dot split the route. The new driver brought a gearbox from home.",
          );
          s.skill = clamp(s.skill + 3);
        });
        if (s.cash >= 1800)
          add("repair", "Pay $1,800 to save the van", () => {
            s.cash -= 1800;
            answer(
              12,
              "You paid the mechanic. The first delivery was a bag of oranges to your door.",
            );
            if (!truth(s)) {
              b.balance = Math.max(0, b.balance - 3000);
              if (!b.balance) b.status = "clear";
              note(s, "A new route paid up to $3,000 off the loan.");
            }
          });
        add("decline", "Leave the repair bill at home", () => {
          answer(-10, "The van sat on bricks for a month.");
          b.balance = Math.min(120000, b.balance + 1800);
        });
        return (
          p.name +
          " calls from the garage. The van needs a gearbox. A new route might cover the cost. Otherwise the family will borrow again."
        );
      case "famous":
        add("correct", "Go on air and correct the record", () => {
          answer(
            15,
            "You played the uncut tape. The station withdrew the story.",
          );
          if (together) {
            s.cash -= Math.min(200000, Math.max(0, s.cash));
            note(s, "The editor sent a bill for damages of up to $200,000.");
          }
        });
        add("ignore", "Leave the headline alone", () => {
          answer(
            -15,
            "The clipping went up behind the bar. Your calls went to voicemail.",
          );
          s.mood = clamp(s.mood - 6);
        });
        return together
          ? "The editor changed one word in your interview. A correction may cost $200,000."
          : "The station put words in your parent’s mouth. The original tape could prove it.";
    }
  }
  const work = canWork(s);
  const info =
    "Family standing " +
    b.standing +
    "/100. One action a year. Paid work takes 20 energy. ";
  switch (b.kind) {
    case "old":
      if (b.status === "house") {
        add("sell", "Sell your interest · $26,000,000", () => {
          s.cash += 26000000;
          close(
            "sold",
            "Kit bought your share for $26,000,000. The roof leaked that afternoon.",
          );
        });
        if (work)
          add("tour", "Run house tours · $195,000", () =>
            publicWork(
              195000,
              "You showed visitors the draught where a window used to be.",
            ),
          );
        return (
          info +
          "Grebe Hall costs $1,350,000 every third year. Miss a levy and Kit takes over."
        );
      }
      if (b.status === "cut" && s.energy >= 20)
        add("appeal", "Make your case · 20 energy", () => {
          s.energy -= 20;
          change(10);
          if (b.standing >= 45 && p.trust >= 35) {
            b.status = "open";
            note(s, "The trustees reinstated you by one vote.");
          } else
            note(
              s,
              "Kit adjourned the meeting before the vote. Your aunt stayed to listen.",
            );
        });
      if (b.status === "open" && b.balance) {
        const draw = Math.min(b.balance, b.history ? 270000 : 3000);
        if (work)
          add("trust", "Work for the trust · " + money(draw), () => {
            b.balance -= draw;
            publicWork(draw, "You spent a season sorting leases.");
          });
        add("spend", "Blow the remaining trust on a party", () => {
          s.mood = 100;
          close(
            "spent",
            "You hired an orchestra for the ducks. Kit got the house.",
          );
        });
      }
      add("leave", "Walk away from the house and trust", () =>
        close("left", "You left the keys in the letterbox."),
      );
      return (
        info +
        money(b.balance) +
        " in trust. " +
        (b.status === "cut"
          ? "Kit has frozen your share."
          : "The $90,000 yearly allowance needs 40 standing, 40 parent trust and a fixed address. Prison can cost you the lot.")
      );
    case "royal":
      if (work)
        add(
          "duty",
          "Open the ferry season · " +
            money(b.status === "crown" ? 950000 : 165000),
          () =>
            publicWork(
              b.status === "crown" ? 950000 : 165000,
              "You cut the ribbon. The ferry took it with it.",
            ),
        );
      add("abdicate", "Abdicate and leave court", () =>
        close(
          "left",
          "You surrendered the title. Your first ordinary passport photo was dreadful.",
        ),
      );
      return (
        info +
        (b.status === "crown" ? "Sovereign" : "Heir") +
        " of Orra. Before succession the $180,000 allowance needs 50 standing, a fixed address and no foreign office. Prison or foreign office can mean exile."
      );
    case "hard": {
      const amount = Math.min(12000, b.balance);
      if (s.cash >= amount)
        add("pay", "Pay down " + money(amount), () => {
          s.cash -= amount;
          b.balance -= amount;
          change(8);
          if (!b.balance)
            close(
              "clear",
              "The loan was gone. The last receipt went on the fridge.",
            );
          else note(s, "You paid " + money(amount) + " off the family loan.");
        });
      if (b.decision === "yes")
        add("stop", "Stop regular payments", () => {
          b.decision = "no";
          change(-8);
          note(s, "You cancelled the transfer.");
        });
      if (b.decision === "no")
        add("resume", "Send up to $600 a year", () => {
          b.decision = "yes";
          change(8);
          note(s, "You restarted payments.");
        });
      if (work)
        add("van", "Work the van route · split $8,000", () => {
          publicWork(4000, "You delivered bread before dawn.");
          b.balance = Math.max(0, b.balance - 4000);
          if (!b.balance) close("clear", "The last delivery cleared the debt.");
        });
      add("leave", "Get out · lose family trust", () => {
        change(-30);
        s.skill = clamp(s.skill + 5);
        close(
          "left",
          "You took a training place across town and changed your number.",
        );
      });
      return (
        info +
        money(b.balance) +
        " owed. " +
        (b.decision === "yes" ? "Sending up to $600 annually. " : "") +
        "The family still takes bets."
      );
    }
    case "famous":
      if (work)
        add(
          "name",
          b.status === "archive"
            ? "Curate a screening · $85,000"
            : "Use the name for a speaking job",
          () => {
            if (
              b.status === "archive" ||
              yearRoll(s, "booking") <
                (truth(s) ? 0.35 : 0.8) + (b.decision === "yes" ? -0.2 : 0)
            )
              publicWork(
                b.status === "archive" ? 85000 : 175000,
                "You spoke for ten minutes. The questions were all about the news.",
              );
            else {
              s.energy -= 20;
              s.mood = clamp(s.mood - 4);
              note(
                s,
                "The producer saw your surname. ‘We’ve had enough of that family.’",
              );
            }
          },
        );
      if (work)
        add("quiet", "Take anonymous editing work · $14,000", () => {
          s.skill = clamp(s.skill + 3);
          publicWork(14000, "You cut a minute of dead air.");
          b.standing = clamp(b.standing - 14);
        });
      add("privacy", "Withdraw from public life and seal the tapes", () =>
        close("private", "You took the family name off the doorbell."),
      );
      return (
        info +
        "A booking pays $175,000 if the producer says yes. High visibility brings photographers."
      );
  }
}
function milestone(s: Life, b: Birthright) {
  if (s.age < 18) return s.age >= 14 ? !b.teen : s.age >= 8 && !b.child;
  return (
    due(s, b) ||
    reckoning(s, b) ||
    (!s.lineage &&
      b.status === "open" &&
      b.decision === "pending" &&
      s.age >= 21)
  );
}
function event(s: Life, b: Birthright) {
  return milestone(s, b) || !!episode(s, b);
}
export function birthLabel(s: Life) {
  const b = s.birthright;
  if (!b || away(s) || s.used.includes("birth:family") || s.age >= s.end)
    return;
  if (
    event(s, b) ||
    (s.age >= 18 &&
      ["open", "cut", "house", "crown", "archive"].includes(b.status))
  )
    return "Born into it · " + families[b.kind];
}
function build(s: Life) {
  const b = s.birthright!;
  const options: Record<string, string> = {},
    effects = new Map<string, () => void>();
  const add: Option = (id, label, apply) => {
    options["birth:" + id] = label;
    effects.set("birth:" + id, apply);
  };
  const scene = !milestone(s, b) && episode(s, b);
  if (scene)
    scene.answers.forEach((answer, i) =>
      add(scene.id + ":" + i, answer[0], () =>
        resolve(s, b, scene.id, i, answer),
      ),
    );
  const text = scene ? scene.text : plan(s, b, add);
  if (!event(s, b)) options["birth:back"] = "Leave it this year";
  return { choice: { title: families[b.kind], text, options }, effects };
}
export function birthPlan(s: Life): Choice {
  return build(s).choice;
}
export function birthBirthday(s: Life) {
  if (!birthLabel(s) || !event(s, s.birthright!)) return null;
  return birthPlan(s);
}
export function birthAction(s: Life, id: string) {
  if (!birthLabel(s)) return false;
  const { choice, effects } = build(s);
  if (!Object.hasOwn(choice.options, id)) return false;
  effects.get(id)?.();
  s.used.push("birth:family");
  return true;
}
