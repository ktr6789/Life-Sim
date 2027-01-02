import type { Life } from "../life";
import { inOffice } from "../publicLife";
import { seated } from "../parliament";
import { vary } from "../wording";
import { clamp, money } from "../relationships/shared";
import { yearRoll } from "../storyMix";
import { Desk, hunt, source } from "./desk";
import { event, answer } from "./events";
import {
  alive,
  canSpy,
  join,
  names,
  note,
  type Spy,
  type Way,
  gone,
} from "./state";
export { canSpy, type Spy } from "./state";
export { spyYear, spyBirthday } from "./events";

const title = "Spies and diplomats";
function entry(s: Life, d: Desk) {
  const offer = (way: Way, label: string) =>
    d.add(way, label, () => join(s, way));
  offer("desk", "Take a junior posting at the trade desk");
  if (s.student || s.degree || s.track === "tech")
    offer(
      "college",
      "Have a quiet word after the university lecture · Vasko knows your tutor",
    );
  if (
    s.service &&
    [s.service, ...s.service.past].some(
      (v) => v.branch === "army" || v.branch === "police",
    )
  )
    offer(
      "uniform",
      "Take a reference from your old unit · one briefing on file",
    );
  if (s.con)
    offer(
      "con",
      "Take the offer from the woman who saw through your act · easier introductions",
    );
  if (s.abroad?.some((a) => a.language >= 40))
    offer(
      "language",
      "Interpret for the delegation · credit for two agreements",
    );
  if (s.eye)
    offer("eye", "Bring the porter’s evidence from your private practice");
  if (s.crime?.record.length || s.crime?.open.length || s.con)
    offer("forced", "Let Kestane bury your file · they’ll own you");
  return d.choice(
    title,
    "Orvela needs a trade delegation. The same office runs a small intelligence service. You can stay on the public side. Your ordinary job makes good cover. One assignment a year costs 15 energy. In 25 years the archive will ask for your file.",
  );
}
function official(s: Life, d: Desk, p: Spy) {
  if (s.cash >= 400 && s.skill < 100)
    d.work("study", "Take evening language classes · $400, +4 skill", () => {
      s.cash -= 400;
      s.skill = clamp(s.skill + 4);
      note(
        s,
        "You read last year’s treaty without help. You owe the interpreter an apology.",
      );
    });
  if (p.heat > 0)
    d.work(
      "correction",
      "Correct the public record · clear suspicion, lose one briefing if you have one",
      () => {
        p.heat = 0;
        p.briefs = Math.max(0, p.briefs - 1);
        note(
          s,
          "You read the correction aloud. The minister had a train to catch. They missed it.",
        );
      },
    );
  d.work(
    "summit",
    "Chair the summit · 60% chance of two agreements, otherwise +2 suspicion",
    () => {
      if (yearRoll(s, "spy:summit") < 0.6) {
        p.official += 2;
        note(
          s,
          "You got both sides to sign before lunch. After lunch they signed again for the cameras.",
        );
      } else {
        p.heat += 2;
        note(
          s,
          "You booked a round table. They still found a way to argue over who sat at the head.",
        );
      }
    },
  );
  if (p.official)
    d.work(
      "review",
      "Reopen a treaty · trade one agreement for a sound briefing",
      () => {
        p.official--;
        p.briefs++;
        note(
          s,
          "You found two different dates for the same handover. The minister read your note and cancelled the ceremony.",
        );
      },
    );
  const pay =
    p.post === "ambassador" ? 9000 : p.post === "junior diplomat" ? 3000 : 6000;
  d.work("trade", "Negotiate a trade agreement · " + money(pay), () => {
    s.cash += pay;
    p.official++;
    p.heat = Math.max(0, p.heat - 1);
    note(
      s,
      vary(s, [
        "You got the tax taken off children’s shoes. Both ministers claimed it had been their idea.",
        "The first boatload of pears went through without a search. The growers sent you a box of the small ones.",
        "You spent February arguing over the word ‘fresh’. The fish merchants sent flowers.",
        "You got a cold store opened at the border. The first consignment through was ice cream.",
        "You stayed late to settle the price of wool. Someone had knitted a scarf by the time you signed.",
        "You negotiated a common size for a sack of flour. The bakers still wanted to know whose scales you’d used.",
        "The port dropped the charge for empty crates. A grocer sent you a drawing of an empty crate.",
        "You got books through customs without a fee. Two publishers asked you to lunch.",
      ]) +
        " You earned " +
        money(pay) +
        ".",
      2,
    );
  });
  d.work("party", "Give a reception · help a source and cool suspicion", () => {
    p.heat = Math.max(0, p.heat - 2);
    const a = p.sources.findIndex(alive);
    if (a >= 0) {
      const friend = p.sources[a];
      friend.risk = 0;
      friend.trust = Math.min(5, friend.trust + 1);
      friend.state = "working";
    }
    note(
      s,
      a >= 0
        ? vary(s, [
            `You invited half the port. ${names[a]} could talk to you in full view for once.`,
            `${names[a]} won the raffle. You had a quiet word on the way up to the stage.`,
            `You introduced ${names[a]} to the guests as an expert on shipping. Nobody disagreed.`,
          ])
        : vary(s, [
            "The two delegations refused to share a table. By ten they were singing the same song in different keys.",
            "The interpreters went home first. Everyone managed very well with the pudding trolley.",
            "You borrowed a piano for the evening. It took until Tuesday to get it out again.",
            "Someone had put the flags out backwards. The minister turned the table round.",
            "The speeches ran so long that the kitchen sent out breakfast.",
            "A junior clerk brought a pack of cards. By midnight the ambassadors owed each other money.",
            "You spent the reception finding a coat. You were thanked for your discretion.",
          ]),
      2,
    );
  });
  if (p.official >= 2 && p.crisis === "waiting") {
    d.work("talk", "Offer a joint inquiry · trade away one agreement", () => {
      p.official--;
      p.crisis = "settled";
      note(
        s,
        "You let both governments appoint a chairman. The trawler crews were home before anyone had found a second chair.",
        6,
      );
    });
    d.work(
      "stand",
      "Demand the crews back · a briefing or sea time helps",
      () => {
        if (p.briefs || s.sea || yearRoll(s, "spy:talks") < 0.3) {
          p.crisis = "settled";
          note(
            s,
            "You could name every boat on the bank. The minister stopped calling it a naval exercise. The crews came home.",
            4,
          );
        } else {
          p.crisis = "failed";
          p.heat = 5;
          note(
            s,
            "Kestane shut the port. The families watched your speech in silence.",
            -6,
          );
        }
      },
    );
  }
  if (p.post === "junior diplomat" && p.official >= 4 && p.crisis === "settled")
    d.work("ambassador", "Accept the ambassadorship", () => {
      p.post = "ambassador";
      note(
        s,
        "You presented your papers in Orvela. The band knew the first verse.",
        6,
      );
    });
  if (p.post === "junior diplomat" && p.briefs >= 3)
    d.work("chief", "Take charge of the station", () => {
      p.post = "station chief";
      note(
        s,
        vary(
          s,
          [
            "You got the station diary. Three names in it were people you’d been told were dead.",
            "You were put in charge of the station. This time you knew where the spare keys were.",
          ],
          0,
        ),
        4,
      );
    });
  if (p.post === "station chief" && p.briefs >= 5 && p.hunt === "right")
    d.work("head", "Become head of the service", () => {
      p.post = "head of the service";
      note(
        s,
        "You now signed the orders. There was nobody left to ask whether you should.",
        5,
      );
    });
  return d.choice(
    "The embassy",
    p.official >= 2 && p.crisis === "waiting"
      ? "Kestane has detained two Orvela trawlers. Both sides have sent ships. The families are at the gate."
      : "Four agreements and a peaceful settlement put you in line for ambassador. Three sound briefings earn a station. Five and a solved leak take a station chief to the top.",
  );
}
function exit(s: Life, d: Desk, p: Spy) {
  const finish = (end: Spy["end"], text: string) => {
    p.end = end;
    note(s, text);
  };
  if (p.end) {
    if (!p.book)
      d.add("book", "Publish the cleared memoir · $2,000", () => {
        p.book = true;
        s.cash += 2000;
        note(
          s,
          "They cut every name, both maps and a recipe for soup. Your forty pages earned $2,000.",
        );
      });
    return d.choice(
      "After the service",
      "Your file says “" +
        p.end +
        "”. " +
        (p.end === "retired" ? "Silence pays $4,800 a year. " : "") +
        (p.inquiry ? "The inquiry is still open." : ""),
    );
  }
  if (p.post !== "basement clerk") {
    if (p.side !== "both")
      d.work(
        "sell",
        "Sell a paper to Kestane · $12,000 and a second employer",
        () => {
          p.side = "both";
          p.sales++;
          s.cash += 12000;
          p.heat += 2;
          p.demand = s.age + 1;
          note(
            s,
            "The money arrived before you got home. So did a request for next year’s list.",
            -3,
          );
        },
      );
    else {
      d.work(
        "again",
        "Give Kestane another file · $8,000 and an inquiry",
        () => {
          p.sales++;
          s.cash += 8000;
          p.heat += 2;
          p.demand = 0;
          p.inquiry ||= s.age + 2;
          note(
            s,
            "They paid you in full. A clerk kept the receipt. The auditors will see it in two years.",
          );
        },
      );
      d.work("confess", "Tell your own side · accept recall", () => {
        p.side = "confessed";
        p.heat = 5;
        if (p.sales) p.inquiry ||= s.age + 2;
        note(
          s,
          "You put both passes on the table. The director recognised one of the signatures.",
        );
      });
    }
    if (p.briefs || p.official >= 2)
      d.work(
        "leak",
        "Give the detention list to a reporter · lose your post",
        () => {
          finish(
            "leaked",
            "The paper printed the names of people held without trial. By Friday eleven were home. By Monday you were out of a job.",
          );
          if (inOffice(s) || seated(s)) s.mood = clamp(s.mood - 8);
        },
      );
  }
  if (p.side === "both" || p.heat >= 2)
    d.add(
      "defect",
      "Defect to Kestane · take a new identity and $15,000",
      () => {
        s.cash += 15000;
        s.name = "Rilka";
        if (s.dating) s.people.peer.trust = clamp(s.people.peer.trust - 30);
        finish(
          "defected",
          "Your new papers said Rilka. Your oldest friend rang on your birthday. You let it ring out.",
        );
        s.people.friend.trust = clamp(s.people.friend.trust - 25);
      },
    );
  if (s.age - p.from >= 10 && p.side !== "both")
    d.add("retire", "Sign the silence clause · $4,800 a year", () =>
      finish(
        "retired",
        "The pension came with a list of things you could never say in public. The list was longer than your contract.",
      ),
    );
  if (p.post !== "junior diplomat" && p.post !== "basement clerk")
    d.add("teach", "Hand the station files to your deputy", () => {
      for (const a of p.sources) if (alive(a)) a.state = "safe";
      finish(
        "handed on",
        "You stayed until your deputy had found a safe place for everyone still on the books. Then you gave up the key.",
      );
    });
  d.add("quit", "Resign without a pension", () =>
    finish(
      "resigned",
      "You returned the pass. The woman at the gate waved you through out of habit.",
    ),
  );
  return d.choice(
    "Other loyalties",
    "A second salary can land you in prison. Leaving won’t stop an inquiry. Ten years in the service earn a pension if you have only one employer." +
      (inOffice(s) || seated(s)
        ? " As an elected politician you’ll have to defend any leak in public."
        : ""),
  );
}
function screen(s: Life, d: Desk) {
  const p = s.spy;
  if (!p) return d.page === "join" ? entry(s, d) : null;
  if (d.page === "event") return event(s, d, p, true);
  if (d.page === "exit") return exit(s, d, p);
  if (p.end) return null;
  const base = p.post === "basement clerk";
  const ready = p.worked !== s.age && s.energy >= 15 && !gone(s);
  if (d.page === "home") {
    const go = (page: string, label: string) =>
      d.add(page, label, () => {
        s.choice = menu(s, page);
      });
    if (ready) {
      if (base)
        d.work("return", "Serve a year in records · regain clearance", () => {
          p.post = "junior diplomat";
          p.heat = 0;
          note(
            s,
            "You found the original treaty in a file marked Catering. They let you upstairs again.",
          );
        });
      else {
        go("official", "The embassy · trade and promotion");
        names.forEach((name, i) =>
          go("source" + i, name + " · " + p.sources[i].state),
        );
        if (p.hunt === "open") go("hunt", "Investigate the missing minutes");
      }
    }
    go("exit", "Other loyalties and leaving");
    return d.choice(
      title,
      `You’re the ${p.post}. Cover — ${s.job || "trade assistant"}. Agreements ${p.official}. Sound briefings ${p.briefs}. Suspicion ${p.heat} of 5. ${p.side === "both" ? "Kestane expects another file." : ""} ${p.inquiry ? "An inquiry is coming." : ""} ${gone(s) ? "You’ve been away for most of this year." : p.worked === s.age ? "You’ve done this year’s assignment." : s.energy < 15 ? "An assignment needs 15 energy." : "One assignment this year · 15 energy."}`,
    );
  }
  if (!ready || base) return null;
  if (d.page === "official") return official(s, d, p);
  if (d.page === "hunt" && p.hunt === "open") return hunt(d, p);
  const i = names.findIndex((_, i) => d.page === "source" + i);
  return i < 0 ? null : source(d, p, i);
}
function menu(s: Life, page: string) {
  const d = new Desk(s, page);
  const choice = screen(s, d)!;
  if (page !== "home" && s.spy && !s.spy.end)
    choice.options["spy:home"] = "Back to the desk";
  choice.options["spy:close"] = "Back to life";
  return choice;
}
export const spyPlan = (s: Life) =>
  menu(s, !s.spy ? "join" : s.spy.end ? "exit" : "home");
export function spyAction(s: Life, id: string) {
  if (!canSpy(s)) return false;
  if (id.startsWith("spy:scene:")) return answer(s, id);
  if (id === "spy:close") return true;
  if (id === "spy:home") {
    s.choice = spyPlan(s);
    return true;
  }
  const page = id.split(":")[1];
  if (page === "event" && (s.crime?.case || s.late?.due.length || gone(s)))
    return false;
  const d = new Desk(s, page);
  if (!screen(s, d)) return false;
  const run = d.runs.get(id);
  if (!run) return false;
  run();
  if (!s.choice && page !== "event") s.choice = spyPlan(s);
  return true;
}
