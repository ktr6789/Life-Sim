import { expect, it } from "vitest";
import { start, act, actions, careerPath, cost, display } from "../src/life";

it("starts at birth with no bills, future memories or adult actions, and can jump to the original leaver", () => {
  const baby = start(42, "Arun");
  expect(baby.age).toBe(0);
  expect(baby.log.map((entry) => entry.age)).toEqual([0]);
  expect(baby.cash).toBe(0);
  expect(cost(baby)).toBe(0);
  expect(Object.keys(actions(baby))).toEqual([
    "mum:time",
    "dad:time",
    "play:book",
    "play:ball",
  ]);
  expect(act(baby, "food")).toBe(baby);
  expect(act(baby, "skipSchool")).toEqual(start(42, "Arun", 18));
});

it("two years of running unlock a 5K with one energy cost and a lasting result", () => {
  const adult = act(start(42, "Jo", 18), "trade");
  expect(act(adult, "fiveK")).toBe(adult);
  const first = act(adult, "run");
  expect(act(first, "run")).toBe(first);
  const second = act(first, "age");
  expect(act(second, "fiveK")).toBe(second);
  const trained = act(second, "run");
  expect(act(trained, "fiveK")).toBe(trained);
  const ready = act(act(trained, "age"), "host");
  const event = act(ready, "fiveK");
  expect(event.choice?.options["race:pair"]).toBeTruthy();
  expect(act(event, "race:cancel")).toEqual(ready);
  const solo = act(event, "race:time");
  expect(solo.energy).toBe(ready.energy - 20);
  expect(solo.log.at(-1)?.text).toContain("minutes");
  expect(solo).toEqual(act(JSON.parse(JSON.stringify(event)), "race:time"));
  expect(act(solo, "run")).toBe(solo);
  expect(act(solo, "fiveK")).toBe(solo);
  const next = act(solo, "age");
  expect(act(next, "fiveK")).toBe(next);
  expect(act(next, "run").log.at(-1)?.text).toContain("finish line");
  const pair = act(event, "race:pair");
  expect(pair.people.friend.closeness).toBeGreaterThan(
    ready.people.friend.closeness,
  );
  const volunteer = act(event, "race:help");
  expect(volunteer.mood).toBeGreaterThan(ready.mood);
  const hurt = act(act(ready, "friend:talk"), "friend:betray");
  const alone = act(hurt, "fiveK");
  expect(alone.choice?.options["race:time"]).toBeTruthy();
  expect(act(alone, "race:pair")).toBe(alone);
});

it("a guest can offer housing years later, provided you kept in touch", () => {
  let s = act(start(42, "Arun", 18), "food");
  for (let i = 0; i < 2; i++) s = act(s, "age");
  expect(s.choice?.options.host).toBeTruthy();
  s = act(s, "host");
  for (let i = 0; i < 3; i++) s = act(s, "age");
  expect(s.choice?.options.share).toBeTruthy();
  expect(act(s, "share").home).toContain(s.people.friend.name);
  for (const [choice, rent] of [
    ["share", 1900],
    ["studio", 3000],
    ["stay", 950],
  ] as const) {
    const moved = act(s, choice);
    expect(moved.cash).toBe(s.cash);
    expect(cost(moved)).toBe(rent);
    expect(act(moved, "age").cash).toBe(s.cash + 12 * (s.pay - rent));
  }
});

it("a rental loan needs $1,200 available both at the offer and after a reload", () => {
  const teen = act(act(start(42, "Jo", 18), "food"), "age");
  const offerAt = (cash: number) =>
    act({ ...teen, cash, pay: cost(teen) }, "age");
  const low = offerAt(1199);
  expect(low.choice?.options.lendRent).toBeUndefined();
  expect(act(low, "lendRent")).toBe(low);
  const exact = offerAt(1200);
  expect(exact.choice?.options.lendRent).toBeTruthy();
  const stale = { ...JSON.parse(JSON.stringify(exact)), cash: 1199 };
  expect(act(stale, "lendRent")).toBe(stale);
  expect(act(exact, "lendRent").cash).toBe(0);
});

it("a rental loan can be repaid or gifted just once before choosing housing at 23", () => {
  const offer = untilChoice(act(start(42, "Jo", 18), "trade"));
  expect(offer.age).toBe(20);
  const lent = act(JSON.parse(JSON.stringify(offer)), "lendRent");
  expect(lent.cash).toBe(offer.cash - 1200);
  expect(lent.energy).toBe(offer.energy);
  expect(lent.helped).toBe(false);
  expect(act(lent, "lendRent")).toBe(lent);
  const due = untilChoice(lent);
  expect(due.age).toBe(23);
  expect(act(due, "studio")).toBe(due);
  const repaid = act(JSON.parse(JSON.stringify(due)), "takeRepayment");
  expect(repaid.cash).toBe(due.cash + 1200);
  const gift = act(due, "giftRent");
  expect(gift.cash).toBe(due.cash);
  expect(gift.people.friend.trust).toBe(due.people.friend.trust + 10);
  const close = JSON.parse(JSON.stringify(due));
  close.people.friend.trust = 96;
  expect(act(close, "giftRent").people.friend.trust).toBe(100);
  for (const housing of [repaid, gift]) {
    expect(housing.age).toBe(23);
    expect(housing.choice?.options.share).toBeUndefined();
    expect(housing.choice?.options.stay).toBeTruthy();
    expect(act(housing, "takeRepayment")).toBe(housing);
    expect(act(housing, "giftRent")).toBe(housing);
    const moved = act(housing, "studio");
    expect(moved.home).toBe("Studio");
    expect(moved.cash).toBe(housing.cash);
    expect(act(moved, "takeRepayment")).toBe(moved);
  }
});

it.each(["host", "decline"])(
  "choosing %s skips rental loan repayment",
  (answer) => {
    const offer = untilChoice(act(start(42, "Jo", 18), "trade"));
    const next = act(offer, answer);
    expect(next.cash).toBe(offer.cash);
    expect(act(next, "lendRent")).toBe(next);
    const housing = untilChoice(next);
    expect(housing.age).toBe(23);
    expect(housing.choice?.options.studio).toBeTruthy();
    expect(act(housing, "takeRepayment")).toBe(housing);
    expect(act(housing, "giftRent")).toBe(housing);
  },
);

it("housing comparisons are free and a confirmed move changes the next year's costs", () => {
  let s = act(start(42, "Arun", 18), "food");
  for (const command of ["age", "age", "host", "age", "age", "age", "studio"])
    s = act(s, command);
  expect(act(s, "move")).toBe(s);
  const renter = act(s, "age");
  const compare = act(renter, "move");
  expect(compare.choice?.options.studio).toBeUndefined();
  expect(compare.choice?.options.share).toBeTruthy();
  expect(compare.choice?.options.stay).toBeTruthy();
  expect(act(compare, "cancelMove")).toEqual(renter);
  const moved = act(JSON.parse(JSON.stringify(compare)), "share");
  expect(moved.home).toBe("Flat with Maya");
  expect(moved.energy).toBe(renter.energy - 20);
  expect(moved.cash).toBe(renter.cash);
  expect(act(moved, "move")).toBe(moved);
  const next = act(moved, "age");
  expect(next.cash).toBe(renter.cash + 12 * (renter.pay - 1900));
  const again = act(act(next, "passFair"), "move");
  expect(again.choice?.options.share).toBeUndefined();
  expect(act(again, "stay").home).toBe("Family home");
  const hurt = act(act(renter, "friend:talk"), "friend:betray");
  expect(act(hurt, "move").choice?.options.share).toBeUndefined();
  const tired = ["run", "game", "practice", "visit"].reduce(act, renter);
  expect(tired.energy).toBeLessThan(20);
  expect(act(tired, "move")).toBe(tired);
  let retired = renter;
  for (let i = 0; i < 70 && retired.age < 65; i++)
    retired = act(
      retired,
      retired.choice ? Object.keys(retired.choice.options)[0] : "age",
    );
  expect(retired.age).toBe(65);
  expect(act(retired, "move").choice?.options.stay).toBeUndefined();
});

it("requires opt-in and mutual agreement, and hides past entries when off", () => {
  let s = act(act(act(start(42, "Arun", 18), "trade"), "age"), "date");
  expect(act(s, "ask")).toBe(s);
  s = act(s, "toggle");
  expect(act(s, "sex")).toBe(s);
  const ask = act(s, "ask");
  expect(ask.choice?.options.sex).toBeTruthy();
  expect(act(ask, "toggle").choice).toBeNull();
  const entry = act(ask, "sex").log.at(-1)!;
  expect(display(entry, true)).toContain("had sex");
  expect(display(entry, false)).not.toContain("sex");
  expect(act({ ...s, age: 17 }, "ask").choice).toBeNull();
});
it("reaches retirement and death without blocking on previous decisions", () => {
  for (let seed = 0; seed < 50; seed++) {
    let s = start(seed, "Jay");
    for (let n = 0; n < 200 && s.age < s.end; n++) {
      // These two return to the same year on purpose, so neither can be the only answer.
      const options = Object.keys(s.choice?.options ?? {}).filter(
        (id) => id !== "reviewBudget" && id !== "drift:budget",
      );
      s = act(s, s.choice ? options[seed % options.length] : "age");
    }
    expect(s.age).toBe(s.end);
    expect(s.job).toBe("Retired");
  }
});

it("stops at the school decision and resumes the same choice after a reload", () => {
  const a = start(42, "Arun", 18);
  expect(a.choice?.title).toBe("What comes after school?");
  expect(act(a, "age")).toEqual(a);
  const restored = JSON.parse(JSON.stringify(a));
  expect(act(restored, "tech")).toEqual(act(a, "tech"));
  expect(act(a, "tech").job).toContain("student");
});

it("the games night releases a finished project on its third step", () => {
  let s = start(42, "Arun", 18);
  for (const id of ["trade", "host", "stay", "passFair"])
    s = act(untilChoice(s), id);
  s = act(act(act(s, "game"), "age"), "game");
  s = untilChoice(s);
  expect(s.age).toBe(30);
  const release = act(s, "build");
  expect(release.log.at(-1)?.text).toContain("released a game");
  expect(release.cash).toBeGreaterThan(s.cash);
  expect(actions(release).game).toContain("1/3");
  const letter = act(release, "skipYears");
  expect(letter.age).toBe(31);
  expect(letter).toEqual(act(release, "age"));
  expect(letter.choice?.options["friend:playtestCue"]).toBeTruthy();
  const test = act(JSON.parse(JSON.stringify(letter)), "friend:playtestCue");
  expect(test.people.friend.closeness).toBeGreaterThan(
    letter.people.friend.closeness,
  );
  expect(test.energy).toBe(letter.energy - 20);
  expect(test.project).toBe(0);
  expect(act(test, "friend:playtestCue")).toBe(test);
  const cue = act(letter, "friend:visualCue");
  expect(cue.skill).toBeGreaterThan(letter.skill);
  expect(cue.energy).toBe(letter.energy - 20);
  const pass = act(letter, "friend:passCue");
  expect(pass.energy).toBe(letter.energy);
  expect(act(pass, "age").choice).toBeNull();
  let sequel = test;
  for (const id of ["game", "age", "game", "age", "game", "age"])
    sequel = act(sequel, id);
  expect(sequel.age).toBe(34);
  expect(sequel.choice).toBeNull();
  expect(
    sequel.memories.filter((key) => key === "friend:release"),
  ).toHaveLength(1);
});

it("a release waits for the housing decision before bringing player feedback", () => {
  let s = act(start(42, "Jo", 18), "food");
  for (const id of [
    "age",
    "age",
    "host",
    "game",
    "age",
    "game",
    "age",
    "game",
    "age",
  ])
    s = act(s, id);
  expect(s.age).toBe(23);
  expect(s.choice?.options.studio).toBeTruthy();
  expect(
    act(act(s, "studio"), "age").choice?.options["friend:visualCue"],
  ).toBeTruthy();
});

it("skips quiet years exactly like annual play through anniversaries, decisions and retirement", () => {
  const nextYear = (s: ReturnType<typeof start>, age: number) => {
    for (let i = s.age; i < age; i++) s = act(s, "age");
    return s;
  };
  const skipTo = (life: ReturnType<typeof start>, ...stops: number[]) => {
    for (const age of stops) {
      const skipped = act(life, "skipYears");
      expect(skipped.age).toBe(age);
      expect(skipped).toEqual(nextYear(life, age));
      life = skipped;
    }
    return life;
  };
  let s = start(42, "Arun", 18);
  expect(act(s, "skipYears")).toBe(s);
  for (const id of ["food", "host", "stay", "returnFair", "rest"])
    s = act(untilChoice(s), id);
  s = act(s, "date");
  const check = skipTo(s, 31, 34);
  expect(check.choice?.options["peer:ritual"]).toBeTruthy();
  s = act(check, "peer:ritual");
  const request = skipTo(s, 35, 38);
  expect(request.choice?.options["mum:record"]).toBeTruthy();
  expect(act(request, "skipYears")).toBe(request);
  s = act(request, "mum:decline");
  const mentor = skipTo(s, 40, 45, 47, 48);
  expect(act(mentor, "skipYears")).toBe(mentor);
  const retired = skipTo(act(mentor, "mentor"), 50, 55, 56, 59, 60, 65);
  expect(retired.age).toBe(65);
  expect(retired.job).toBe("Retired");
  const reunion = act(retired, "skipYears");
  expect(reunion.age).toBe(70);
  expect(reunion.choice?.options.reunion).toBeTruthy();
  const last = act(reunion, "letter");
  expect(act(last, "skipYears")).toBe(last);
});

it.each(["food", "trade", "tech"])(
  "retirement work draws on a %s career once without changing the pension",
  (track) => {
    let worker = act(start(42, "Jo", 18), track);
    for (let i = 0; i < 70 && worker.age < 64; i++)
      worker = act(
        worker,
        worker.choice ? Object.keys(worker.choice.options)[0] : "age",
      );
    expect(worker.age).toBe(64);
    expect(act(worker, "returnWork")).toBe(worker);
    const retired = act(worker, "age");
    expect(actions(retired).returnWork).toBeTruthy();
    const offer = act(retired, "returnWork");
    expect(offer.choice?.text).toContain(careerPath(retired).at(-1));
    expect(act(offer, "retire:later")).toEqual(retired);
    expect(
      act(act(retired, "age"), "returnWork").choice?.options["retire:mentor"],
    ).toBeTruthy();
    const paid = act(offer, "retire:paid");
    const mentor = act(JSON.parse(JSON.stringify(offer)), "retire:mentor");
    expect(paid.cash).toBe(retired.cash + 1200);
    expect(mentor.cash).toBe(retired.cash);
    expect(mentor.mood).toBe(Math.min(100, retired.mood + 5));
    for (const result of [paid, mentor]) {
      expect(result.job).toBe("Retired");
      expect(result.pay).toBe(retired.pay);
      expect(result.rank).toBe(retired.rank);
      expect(result.energy).toBe(retired.energy - 20);
      expect(act(result, "returnWork")).toBe(result);
      const next = act(result, "age");
      expect(act(next, "returnWork")).toBe(next);
    }
    const messages = (s: typeof retired) =>
      s.log
        .filter(
          (entry) => entry.age >= 65 && entry.text.includes("message from"),
        )
        .map((entry) => entry.age);
    expect(messages(act(paid, "skipYears"))).toEqual([]);
    const skipped = act(JSON.parse(JSON.stringify(mentor)), "skipYears");
    expect(skipped.age).toBe(70);
    expect(messages(skipped)).toEqual([66]);
    expect(skipped).toEqual(untilChoice(mentor));
  },
);

function beforeCapsule() {
  let life = act(start(42, "Jo", 18), "trade");
  for (let i = 0; i < 75 && life.age < 69; i++)
    life = act(life, life.choice ? Object.keys(life.choice.options)[0] : "age");
  return life;
}

it.each([
  ["trip:rail", 800],
  ["trip:ferry", 0],
] as const)(
  "a retirement trip by %s costs %i once and brings school friends closer",
  (route, fare) => {
    const early = beforeCapsule();
    expect(early.age).toBe(69);
    expect(act(early, "trip")).toBe(early);
    const pending = act(early, "age");
    expect(act(pending, "trip")).toBe(pending);
    const ready = { ...act(pending, "letter"), cash: fare, energy: 20 };
    const offer = act(ready, "trip");
    expect(offer.choice?.options[route]).toBeTruthy();
    expect(act(offer, "trip:later")).toEqual(ready);
    const taken = act(JSON.parse(JSON.stringify(offer)), route);
    expect(taken.choice).toBeNull();
    expect(taken.log.at(-1)?.text).toContain("your letter");
    expect(taken.cash).toBe(0);
    expect(taken.energy).toBe(0);
    expect(taken.mood).toBe(ready.mood + 5);
    expect(taken.people.friend.closeness).toBe(
      ready.people.friend.closeness + 5,
    );
    const later = act(taken, "age");
    expect(act(later, "trip")).toBe(later);
    const happy = act(ready, "age");
    happy.mood = 98;
    happy.people.friend.closeness = 99;
    const capped = act(act(happy, "trip"), route);
    expect(capped.mood).toBe(100);
    expect(capped.people.friend.closeness).toBe(100);
  },
);

it("a retirement trip rechecks the fare and energy even after restoring a choice", () => {
  const ready = act(act(beforeCapsule(), "age"), "reunion");
  const broke = act({ ...ready, cash: 799 }, "trip");
  expect(broke.choice?.options["trip:rail"]).toBeUndefined();
  expect(broke.choice?.options["trip:ferry"]).toBeTruthy();
  expect(act(broke, "trip:rail")).toBe(broke);
  const tired = { ...ready, energy: 19 };
  expect(act(tired, "trip")).toBe(tired);
  const restored = JSON.parse(JSON.stringify(act(ready, "trip")));
  expect(restored.choice?.options["trip:rail"]).toBeTruthy();
  const short = { ...restored, cash: 799 };
  expect(act(short, "trip:rail")).toBe(short);
  const exhausted = { ...restored, energy: 19 };
  expect(act(exhausted, "trip:rail")).toBe(exhausted);
  expect(act(exhausted, "trip:ferry")).toBe(exhausted);
});

it("the school magazine remembers your capsule decision and respects your byline", () => {
  let s = start(42, "Jo", 18);
  for (const id of ["food", "decline", "studio", "passFair", "rest"])
    s = act(untilChoice(s), id);
  for (let i = 0; i < 55 && s.age < 70; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  expect(s.choice?.options.letter).toBeTruthy();
  const later = (life: typeof s, years: number) => {
    for (let i = 0; i < years; i++) life = act(life, "age");
    return life;
  };
  const visit = later(act(s, "reunion"), 3);
  expect(visit.choice?.text).toContain("class roll");
  const letter = later(act(s, "letter"), 3);
  expect(letter.choice?.text).toContain("letter");
  expect(act(letter, "age")).toBe(letter);
  for (const [answer, detail] of [
    ["byline", "Jo"],
    ["anonymous", "unsigned"],
    ["keepPrivate", "sealed envelope"],
  ]) {
    const reply = act(JSON.parse(JSON.stringify(letter)), answer);
    expect(reply.choice).toBeNull();
    expect(act(reply, answer)).toBe(reply);
    const result = later(reply, 2);
    expect(result.age).toBe(75);
    expect(result.log.at(-1)?.text).toContain(detail);
    if (answer !== "byline")
      expect(result.log.at(-1)?.text).not.toContain("Jo");
  }
});

it("groups quiet years without double counting savings or swallowing player actions", () => {
  let s = start(42, "Arun", 18);
  for (const id of ["food", "host", "stay", "passFair", "rest"])
    s = act(untilChoice(s), id);
  expect(s.age).toBe(30);
  const before = s;
  for (let i = 0; i < 5; i++) s = act(s, "age");
  expect(s.cash - before.cash).toBe(147000);
  expect(s.log.slice(before.log.length)).toMatchObject([
    { age: 35, fromAge: 31, text: expect.stringContaining("$147,000") },
  ]);
  s = act(act(s, "visit"), "age");
  expect(s.log.at(-2)?.text).toContain(s.people.friend.name);
  expect(s.log.at(-1)?.text).toContain("$29,400");
});

it("turns the fair into a matching paid opportunity, with a later invitation only if accepted", () => {
  let s = act(start(42, "Arun"), "startSchool");
  for (const id of [
    "race",
    "lead",
    "athletics",
    "tutor",
    "fairRun",
    "trade",
    "decline",
    "studio",
  ]) {
    s = untilChoice(act(s, id));
  }
  expect(s.age).toBe(25);
  expect(s.choice?.text).toContain("relay");
  expect(s.log.some((e) => e.text.includes("school game"))).toBe(false);
  const paid = act(s, "returnFair");
  expect(paid.cash).toBe(s.cash + 500);
  expect(act(paid, "returnFair")).toBe(paid);
  const later = (state: typeof s) => {
    while (state.age < 48)
      state = state.choice
        ? act(state, Object.keys(state.choice.options)[0])
        : act(state, "age");
    return state;
  };
  expect(later(paid).choice?.options.mentor).toBeTruthy();
  expect(later(act(s, "passFair")).choice?.options.mentor).toBeUndefined();
});

function untilChoice(s: ReturnType<typeof start>) {
  while (!s.choice && s.age < s.end) s = act(s, "age");
  return s;
}

it("carries playground memories through both school stages and settles only actual weekend wages", () => {
  const first = act(start(42, "Arun"), "startSchool");
  const maps = untilChoice(act(first, "map"));
  const races = untilChoice(act(first, "race"));
  expect(maps.age).toBe(9);
  expect(maps.choice?.text).toContain("treasure map");
  expect(races.choice?.text).toContain("race track");
  const high = untilChoice(act(maps, "team"));
  expect(high.job).toBe("High school");
  expect(high.age).toBe(12);
  const teen = untilChoice(act(high, "coding"));
  expect(teen.age).toBe(15);
  expect(teen.cash).toBe(0);
  const fair = untilChoice(act(teen, "shifts"));
  expect(fair.cash).toBe(2400);
  expect(fair.age).toBe(17);
  expect(fair.choice?.options.fairGame).toBeTruthy();
  const grad = untilChoice(act(fair, "fairGame"));
  expect(grad.age).toBe(18);
  expect(grad.cash).toBe(2400);
  expect(grad.log.every((entry) => entry.text && entry.age <= 18)).toBe(true);
  expect(grad.choice?.options).toEqual(start(42, "Arun", 18).choice?.options);
  expect(act(act(grad, "food"), "age").cash).toBe(31800);
  const volunteer = untilChoice(act(teen, "tutor"));
  expect(volunteer.cash).toBe(0);
  expect(volunteer.skill).toBeGreaterThan(fair.skill);
});

it.each(["shifts", "tutor"])(
  "a %s invitation follows school experience and pays only for completed work",
  (path) => {
    let s = act(start(42, "Jo"), "startSchool");
    for (const id of ["map", "lead", "coding", path, "fairFood"])
      s = untilChoice(act(s, id));
    const adult = act(s, "trade");
    const offer = act(adult, "weekend");
    expect(offer.choice?.text).toContain(
      path === "shifts" ? "bakery" : "primary school",
    );
    expect(act(offer, "weekend:later")).toEqual(adult);
    const paid = act(JSON.parse(JSON.stringify(offer)), "weekend:paid");
    expect(paid.cash).toBe(adult.cash + 500);
    expect(paid.pay).toBe(adult.pay);
    expect(paid.energy).toBe(adult.energy - 20);
    expect(act(paid, "weekend:paid")).toBe(paid);
    const next = act(paid, "age");
    expect(act(next, "weekend")).toBe(next);
    const teach = act(offer, "weekend:teach");
    expect(teach.cash).toBe(adult.cash);
    expect(teach.energy).toBe(adult.energy - 20);
    expect(teach.skill).toBeGreaterThan(adult.skill);
    expect(act(teach, "weekend")).toBe(teach);
    const quick = act(start(42, "Jo", 18), "trade");
    expect(act(quick, "weekend")).toBe(quick);
  },
);

it.each([
  { skill: 50, preview: "+10 skills", result: 60 },
  { skill: 99, preview: "+1 skill", result: 100 },
  { skill: 100, preview: "Skills at maximum", result: 100 },
])(
  "weekend teaching at $skill skills previews the actual gain",
  ({ skill, preview, result }) => {
    for (const path of ["shifts", "tutor"]) {
      let s = act(start(42, "Jo"), "startSchool");
      for (const id of ["map", "lead", "coding", path, "fairFood"])
        s = untilChoice(act(s, id));
      const offer = act({ ...act(s, "trade"), skill }, "weekend");
      const label =
        path === "shifts" ? "Train the new starter" : "Coach the volunteer";
      expect(offer.choice?.options["weekend:teach"]).toBe(
        label + " · " + preview,
      );
      expect(act(offer, "weekend:teach").skill).toBe(result);
    }
  },
);

it("skipping infancy reaches the same first day and school actions as individual years", () => {
  const baby = start(42, "Arun");
  let s = baby;
  for (let i = 1; i <= 5; i++) s = act(s, "age");
  expect(act(baby, "startSchool")).toEqual(s);
  expect(s.job).toBe("Primary school");
  expect(s.choice?.options.map).toBeTruthy();
  expect(act(s, "age")).toBe(s);
  s = act(s, "map");
  expect(s.choice).toBeNull();
  expect(actions(s)).toHaveProperty("study");
  for (const id of [
    "date",
    "ask",
    "sex",
    "raise",
    "practice",
    "game",
    "skipSchool",
    "startSchool",
  ])
    expect(act(s, id)).toBe(s);
  const studied = act(s, "study");
  expect(studied.skill).toBeGreaterThan(s.skill);
  expect(act(studied, "study")).toBe(studied);
});
