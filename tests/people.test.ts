import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { skipPastFamilyNews } from "./skip";

it("only flatmates can settle the dishes, and the agreement shapes later catch-ups", () => {
  let s = act(start(42, "Jo", 18), "food");
  for (const id of ["age", "age", "host", "age", "age", "age"]) s = act(s, id);
  const studio = act(s, "studio");
  expect(act(studio, "friend:chores")).toBe(studio);
  const flat = act(s, "share");
  const talk = act(flat, "friend:chores");
  expect(talk.choice?.options["friend:roster"]).toBeTruthy();
  expect(talk.energy).toBe(flat.energy - 20);
  const roster = act(JSON.parse(JSON.stringify(talk)), "friend:roster");
  expect(roster.energy).toBe(talk.energy);
  expect(roster.people.friend.trust).toBeGreaterThan(flat.people.friend.trust);
  const later = act(roster, "age");
  expect(act(later, "friend:chores")).toBe(later);
  expect(act(later, "visit").log.at(-1)?.text).toContain("roster");
  const moved = act(act(later, "move"), "studio");
  expect(act(moved, "visit").log.at(-1)?.text).not.toContain("roster");
  const cook = act(talk, "friend:supper");
  expect(cook.people.friend.closeness).toBeGreaterThan(
    flat.people.friend.closeness,
  );
  expect(act(cook, "visit").log.at(-1)?.text).toContain("soup");
  const mess = act(talk, "friend:leaveDishes");
  expect(mess.people.friend.trust).toBeLessThan(flat.people.friend.trust);
  expect(act(mess, "visit").people.friend).toEqual(mess.people.friend);
  const alone = act(act(act(mess, "age"), "move"), "studio");
  expect(act(alone, "friend:washUp")).toBe(alone);
  const clean = act(mess, "friend:washUp");
  expect(clean.people.friend.trust).toBeGreaterThan(mess.people.friend.trust);
  expect(act(act(clean, "age"), "friend:washUp").log).toEqual(
    act(clean, "age").log,
  );
});

it("the closer parent follows up on a recording promise even after a reload", () => {
  let s = act(act(start(42, "Jo", 18), "food"), "dad:time");
  for (let i = 0; i < 30 && s.age < 38; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  expect(s.choice?.options["dad:record"]).toBeTruthy();
  const promised = act(s, "dad:record");
  const follow = act(JSON.parse(JSON.stringify(promised)), "skipYears");
  expect(follow.age).toBe(40);
  expect(follow).toEqual(act(act(promised, "age"), "age"));
  expect(act(follow, "mum:finish")).toBe(follow);
  const kept = act(follow, "dad:finish");
  const missed = act(follow, "dad:cancel");
  expect(kept.energy).toBe(45);
  expect(missed.energy).toBe(85);
  expect(kept.people.dad.trust).toBeGreaterThan(s.people.dad.trust);
  expect(missed.people.dad.trust).toBeLessThan(s.people.dad.trust);
  expect(missed.people.mum).toEqual(s.people.mum);
  expect(act(kept, "dad:finish")).toBe(kept);
  expect(skipPastFamilyNews(kept).choice?.options.mentor).toBeTruthy();
  const remember = (life: typeof s) => {
    const retired = skipPastFamilyNews(act(skipPastFamilyNews(life), "mentor"));
    return act(retired, "dad:remember").log.at(-1)?.text;
  };
  expect(remember(kept)).toContain("Dad's voice");
  expect(remember(missed)).not.toContain("Dad's voice");
});

function afterFamilyPhotos(life: ReturnType<typeof start>) {
  for (let i = 0; i < 50 && life.age < 38; i++)
    life = act(life, life.choice ? Object.keys(life.choice.options)[0] : "age");
  const decline = life.choice?.options["mum:decline"]
    ? "mum:decline"
    : "dad:decline";
  return skipPastFamilyNews(act(life, decline));
}

it("the closer parent offers a paper boat rematch and remembers only a race you accepted", () => {
  const both = act(act(atNine(), "mum:time"), "dad:time");
  const offer = afterFamilyPhotos(act(both, "dad:advice"));
  expect(offer.age).toBe(45);
  expect(offer.choice?.options["dad:rematch"]).toBeTruthy();
  expect(act(offer, "mum:rematch")).toBe(offer);
  const raced = act(JSON.parse(JSON.stringify(offer)), "dad:rematch");
  expect(raced.energy).toBe(offer.energy - 20);
  expect(raced.mood).toBe(offer.mood + 5);
  expect(raced.people.dad.closeness).toBe(offer.people.dad.closeness + 5);
  expect(raced.people.mum).toEqual(offer.people.mum);
  const passed = act(offer, "dad:passRace");
  expect(passed.choice).toBeNull();
  expect(passed.energy).toBe(offer.energy);
  expect(passed.mood).toBe(offer.mood);
  expect(passed.people).toEqual(offer.people);
  const recall = (life: typeof offer) => {
    const retired = skipPastFamilyNews(act(skipPastFamilyNews(life), "mentor"));
    expect(retired.age).toBe(65);
    return act(retired, "dad:remember").log.at(-1)?.text;
  };
  expect(recall(raced)).toContain("rematch");
  expect(recall(passed)).not.toContain("rematch");
});

it("a paper boat rematch needs a shared childhood race and Mum wins a tie", () => {
  const mum = act(atNine(), "mum:time");
  const tied = afterFamilyPhotos(act(mum, "dad:time"));
  expect(tied.choice?.options["mum:rematch"]).toBeTruthy();
  expect(tied.choice?.options["dad:rematch"]).toBeUndefined();
  let closerDad = mum;
  for (let i = 0; i < 3; i++)
    closerDad = act(act(closerDad, "dad:advice"), "age");
  expect(
    afterFamilyPhotos(closerDad).choice?.options["mum:rematch"],
  ).toBeTruthy();
  expect(afterFamilyPhotos(start(42, "Jo", 18)).age).toBe(48);
});

it.each([
  ["dinner:potluck", 40, 0],
  ["dinner:table", 20, 180],
] as const)(
  "a group dinner via %s brings both guests closer once a year",
  (id, energy, cost) => {
    const young = act(start(42, "Jo", 18), "trade");
    expect(act(young, "groupDinner")).toBe(young);
    const met = act(young, "age");
    const plan = act(met, "groupDinner");
    expect(plan.choice?.options[id]).toBeTruthy();
    expect(act(plan, "dinner:cancel")).toEqual(met);
    const first = act(JSON.parse(JSON.stringify(plan)), id);
    expect(first.energy).toBe(met.energy - energy);
    expect(first.cash).toBe(met.cash - cost);
    for (const guest of ["peer", "friend"] as const)
      expect(first.people[guest].closeness).toBe(
        met.people[guest].closeness + 5,
      );
    expect(first.dating).toBe(false);
    expect(act(first, "groupDinner")).toBe(first);
    const next = act(act(first, "age"), "host");
    const second = act(
      act(next, "groupDinner"),
      cost ? "dinner:potluck" : "dinner:table",
    );
    expect(second.log.at(-1)?.text).toContain("tradition");
    const later = act(JSON.parse(JSON.stringify(second)), "age");
    const third = act(act(later, "groupDinner"), id);
    expect(third.energy).toBe(later.energy - energy);
    expect(third.log.at(-1)?.text).not.toContain("tradition");
  },
);

it.each(["photo", "question"])(
  "the group dinner keeps the %s tradition chosen at the second meal",
  (detail) => {
    let s = act(start(42, "Jo", 18), "trade");
    for (const id of ["age", "groupDinner", "dinner:table", "age", "host"])
      s = act(s, id);
    if (detail === "question") s = act(s, "peer:trivia");
    const second = act(act(s, "groupDinner"), "dinner:potluck");
    expect(second.log.at(-1)?.text).toContain(detail);
    const birthday = act(JSON.parse(JSON.stringify(second)), "age");
    expect(birthday.age).toBe(21);
    const next = act(
      birthday,
      detail === "question" ? "peer:pass" : "peer:trivia",
    );
    expect(next.choice).toBeNull();
    if (detail === "photo") expect(next.log.at(-1)?.text).toContain("octopus");
    const third = act(act(next, "groupDinner"), "dinner:table");
    expect(third.log.at(-1)?.text).toContain(detail);
  },
);

it("a group dinner checks cash and energy before planning and again on reload", () => {
  const met = act(act(start(42, "Jo", 18), "trade"), "age");
  const short = { ...met, cash: 179, energy: 39 };
  expect(act(short, "groupDinner")).toBe(short);
  const tired = { ...met, energy: 19 };
  expect(act(tired, "groupDinner")).toBe(tired);
  const free = act({ ...met, cash: 0, energy: 40 }, "groupDinner");
  expect(free.choice?.options["dinner:table"]).toBeUndefined();
  expect(act(free, "dinner:potluck").energy).toBe(0);
  const paid = act({ ...met, cash: 180, energy: 20 }, "groupDinner");
  expect(paid.choice?.options["dinner:potluck"]).toBeUndefined();
  expect(act(paid, "dinner:table").cash).toBe(0);
  const restored = JSON.parse(JSON.stringify(act(met, "groupDinner")));
  for (const [id, patch] of [
    ["dinner:table", { cash: 179 }],
    ["dinner:table", { energy: 19 }],
    ["dinner:potluck", { energy: 39 }],
  ] as const) {
    const stale = { ...restored, ...patch };
    expect(act(stale, id)).toBe(stale);
  }
});

it.each([
  ["quiz", "first job"],
  ["photos", "group photo"],
  ["toasties", "toastie"],
])(
  "friends host one retirement dinner for the %s tradition",
  (tradition, detail) => {
    let s = start(42, "Jo", 18);
    if (tradition === "toasties") {
      s = act(start(42, "Jo"), "startSchool");
      for (const id of ["map", "lead", "coding", "shifts", "fairFood"]) {
        s = act(s, id);
        while (!s.choice && s.age < 18) s = act(s, "age");
      }
    }
    for (const id of [
      "trade",
      "age",
      "groupDinner",
      "dinner:table",
      "age",
      "host",
    ])
      s = act(s, id);
    if (tradition === "quiz") s = act(s, "peer:trivia");
    s = act(act(s, "groupDinner"), "dinner:potluck");
    expect(s.log.at(-1)?.text).toContain("tradition");
    if (tradition === "photos")
      s = act(act(act(s, "age"), "groupDinner"), "dinner:table");
    for (let i = 0; i < 70 && s.age < 64; i++)
      s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
    expect(
      act(s, "groupDinner").choice?.options["dinner:guest"],
    ).toBeUndefined();
    const retired = act(s, "age");
    expect(retired.age).toBe(65);
    const plan = act(retired, "groupDinner");
    expect(plan.choice?.options["dinner:guest"]).toBeTruthy();
    expect(act(plan, "dinner:cancel")).toEqual(retired);
    const deferred = act(act(plan, "dinner:cancel"), "age");
    expect(
      act(deferred, "groupDinner").choice?.options["dinner:guest"],
    ).toBeTruthy();
    const guest = act(JSON.parse(JSON.stringify(plan)), "dinner:guest");
    expect(guest.log.at(-1)?.text).toContain(detail);
    expect(guest.cash).toBe(retired.cash);
    expect(guest.energy).toBe(retired.energy - 20);
    for (const id of ["friend", "peer"] as const)
      expect(guest.people[id].closeness).toBe(retired.people[id].closeness + 5);
    expect(act(guest, "groupDinner")).toBe(guest);
    const next = act(act(guest, "age"), "groupDinner");
    expect(next.choice?.options["dinner:guest"]).toBeUndefined();
    expect(act(next, "dinner:potluck").energy).toBe(next.energy - 40);
    const broke = act({ ...retired, cash: 0, energy: 20 }, "groupDinner");
    expect(act(broke, "dinner:guest").energy).toBe(0);
  },
);

it("a group dinner remains available after retirement and caps both bonds", () => {
  let life = act(start(42, "Jo", 18), "trade");
  for (let i = 0; i < 70 && life.age < 65; i++)
    life = act(life, life.choice ? Object.keys(life.choice.options)[0] : "age");
  expect(life.age).toBe(65);
  expect(
    act(life, "groupDinner").choice?.options["dinner:guest"],
  ).toBeUndefined();
  life.people.friend.closeness = 98;
  life.people.peer.closeness = 99;
  const result = act(act(life, "groupDinner"), "dinner:potluck");
  expect(result.people.friend.closeness).toBe(100);
  expect(result.people.peer.closeness).toBe(100);
});

it("a peer can become a trusted friend without dating, and only after you meet", () => {
  const young = act(start(42, "Jo", 18), "trade");
  expect(act(young, "peer:chat")).toBe(young);
  const met = act(young, "age");
  const chat = act(met, "peer:chat");
  expect(chat.people.peer.trust).toBeGreaterThan(met.people.peer.trust);
  expect(chat.people.peer.closeness).toBeGreaterThan(met.people.peer.closeness);
  expect(chat.dating).toBe(false);
  expect(actions(act(chat, "toggle")).ask).toBeUndefined();
  expect(act(chat, "peer:chat")).toBe(chat);
});

it.each(["mum", "dad"] as const)(
  "only %s recalls practising the school presentation once during career advice",
  (parent) => {
    const command = parent + ":advice";
    const other = parent === "mum" ? "dad" : "mum";
    let life = act(atNine(), command);
    expect(life.log.at(-1)?.text).toContain("kitchen chairs");
    for (let i = 0; i < 25 && (life.age < 18 || life.choice); i++)
      life = act(
        life,
        life.choice ? Object.keys(life.choice.options)[0] : "age",
      );
    expect(life.age).toBe(18);
    const adult = act(JSON.parse(JSON.stringify(life)), other + ":advice");
    expect(adult.log.at(-1)?.text).not.toContain("kitchen chairs");
    const advice = act(adult, command);
    expect(advice.skill).toBe(adult.skill + 5);
    expect(advice.people[parent].closeness).toBe(
      adult.people[parent].closeness + 4,
    );
    expect(advice.log.at(-1)?.text).toContain("kitchen chairs");
    const later = act(act(advice, "age"), command);
    expect(later.log.at(-1)?.age).toBe(19);
    expect(later.log.at(-1)?.text).not.toContain("kitchen chairs");
  },
);

it("parents offer advice into adulthood and are remembered after they die", () => {
  let s = act(start(42, "Jo", 18), "food");
  expect(actions(s)["dad:advice"]).toBeTruthy();
  const advice = act(s, "dad:advice");
  expect(advice.skill).toBeGreaterThan(s.skill);
  s = advice;
  for (let i = 0; i < 80 && s.age < 65; i++)
    s = act(s, s.choice ? Object.keys(s.choice.options)[0] : "age");
  expect(s.age).toBe(65);
  expect(s.log.filter((x) => x.text.includes("passed away"))).toHaveLength(2);
  expect(act(s, "mum:time")).toBe(s);
  expect(act(s, "dad:advice")).toBe(s);
  expect(act(s, "dad:remember").mood).toBeGreaterThan(s.mood);
});

function reachBirthday(life: ReturnType<typeof start>, age: number) {
  for (let i = 0; i < 80 && life.age < age; i++)
    life = act(life, life.choice ? Object.keys(life.choice.options)[0] : "age");
  expect(life.age).toBe(age);
  return life;
}

it("opening Dad's recipe tin with Mum gives them one special lunch", () => {
  const young = act(start(42, "Jo", 18), "food");
  const before = reachBirthday(young, young.people.dad.lostAt - 1);
  expect(act(before, "dad:recipe")).toBe(before);
  const loss = act(before, "age");
  expect(act(loss, "mum:recipe")).toBe(loss);
  const tired = { ...loss, energy: 19 };
  expect(act(tired, "dad:recipe")).toBe(tired);
  expect(actions(loss)["dad:recipe"]).toBeTruthy();
  const shared = act(loss, "dad:recipe");
  expect(shared.energy).toBe(loss.energy - 20);
  expect(shared.mood).toBe(loss.mood + 5);
  expect(shared.people.dad).toEqual(loss.people.dad);
  expect(shared.people.mum.closeness).toBe(loss.people.mum.closeness + 5);
  expect(act(shared, "dad:recipe")).toBe(shared);
  const lunch = act(act(JSON.parse(JSON.stringify(shared)), "age"), "mum:time");
  expect(lunch.log.at(-1)?.text).toContain("recipe tin");
  const next = act(act(lunch, "age"), "mum:time");
  expect(next.log.at(-1)?.text).not.toContain("recipe tin");
  const later = reachBirthday(next, 65);
  expect(act(later, "mum:recipe")).toBe(later);
  expect(act(later, "dad:recipe")).toBe(later);
});

it.each(["mum", "dad"] as const)(
  "opening the recipe tin alone adds it only to %s's memories",
  (parent) => {
    const other = parent === "mum" ? "dad" : "mum";
    const retired = reachBirthday(act(start(42, "Jo", 18), "food"), 65);
    const ready = { ...retired, mood: 98 };
    const solo = act(ready, parent + ":recipe");
    expect(solo.energy).toBe(ready.energy - 20);
    expect(solo.mood).toBe(100);
    expect(solo.people).toEqual(ready.people);
    let life: typeof solo = JSON.parse(JSON.stringify(solo));
    expect(act(life, other + ":recipe")).toBe(life);
    const stories = [];
    for (let i = 0; i < 4; i++) {
      life = act(life, other + ":remember");
      expect(life.log.at(-1)?.text).not.toContain("recipe tin");
      life = act(life, parent + ":remember");
      stories.push(life.log.at(-1)?.text);
      life = act(life, "age");
    }
    expect(stories.join(" ")).toContain("recipe tin");
  },
);

it("a school friend can confide in you, remember a betrayal and withdraw the housing invitation", () => {
  const s = act(start(42, "Jo", 18), "trade");
  const secret = act(s, "friend:talk");
  expect(secret.choice?.options["friend:keep"]).toBeTruthy();
  const housing = (answer: string) => {
    let next = act(secret, answer);
    for (const id of ["age", "age", "host", "age", "age", "age"])
      next = act(next, id);
    return next;
  };
  expect(housing("friend:keep").choice?.options.share).toBeTruthy();
  expect(housing("friend:betray").choice?.options.share).toBeUndefined();
  const fallout = act(secret, "friend:betray");
  expect(actions(fallout)["friend:repair"]).toBeTruthy();
  expect(act(fallout, "friend:repair").people.friend.trust).toBeLessThan(
    s.people.friend.trust,
  );
});

it("an unseen outing stays private and a final curfew check waits for the career choice", () => {
  const s = atNine();
  s.seed = 43;
  s.people.dad.trust = 45;
  const hidden = act(act(s, "dad:outing"), "dad:sneak");
  expect(hidden.log.at(-1)?.text).toContain("never found out");
  expect(act(hidden, "age").choice).toBeNull();

  let teen = atNine();
  for (let i = 0; i < 14 && teen.age < 17; i++)
    teen = act(teen, teen.choice ? Object.keys(teen.choice.options)[0] : "age");
  teen = act(teen, Object.keys(teen.choice!.options)[0]);
  const adult = act(act(act(teen, "dad:outing"), "dad:go"), "age");
  expect(adult.choice?.options.trade).toBeTruthy();
  const check = act(adult, "trade");
  expect(check.choice?.text).toContain("minute to spare");
  expect(act(check, "dad:cook").track).toBe("trade");
});

function atNine() {
  let s = act(act(start(42, "Jo"), "startSchool"), "map");
  for (let i = 0; i < 4; i++) s = act(s, "age");
  return act(s, "team");
}

it("a cautious parent can negotiate an outing, a broken promise damages only that bond and needs repair", () => {
  const s = atNine();
  const ask = act(s, "mum:outing");
  expect(ask.choice?.options["mum:negotiate"]).toBeTruthy();
  expect(act(ask, "age")).toBe(ask);
  const agreed = act(ask, "mum:negotiate");
  expect(agreed.people.mum.trust).toBeGreaterThan(s.people.mum.trust);
  expect(act(agreed, "dad:outing")).toBe(agreed);
  const broken = act(JSON.parse(JSON.stringify(ask)), "mum:sneak");
  expect(broken.people.mum.trust).toBeLessThan(s.people.mum.trust);
  expect(broken.people.dad).toEqual(s.people.dad);
  expect(act(broken, "mum:money").cash).toBe(0);
  const repaired = act(broken, "mum:repair");
  expect(repaired.people.mum.trust).toBeGreaterThan(broken.people.mum.trust);
  expect(repaired.people.mum.trust).toBeLessThan(s.people.mum.trust);
  expect(act(s, "dad:outing").choice?.options["dad:go"]).toBeTruthy();
  const paid = act(s, "dad:money");
  expect(paid.cash).toBe(20);
  expect(act(paid, "mum:money")).toBe(paid);
});

it("a child can bond with one parent independently before meeting classmates", () => {
  const s = start(42, "Jo");
  expect(actions(s)["mum:time"]).toBeTruthy();
  expect(actions(s)["dad:time"]).toBeTruthy();
  const next = act(s, "mum:time");
  expect(next.people.mum.closeness).toBeGreaterThan(s.people.mum.closeness);
  expect(next.people.dad).toEqual(s.people.dad);
  expect(next.energy).toBe(s.energy - 20);
  expect(act(next, "mum:time")).toBe(next);
  expect(act(next, "visit")).toBe(next);
  expect(act(next, "skipSchool").people.mum).toEqual(next.people.mum);
  expect(act(next, "startSchool").people.mum).toEqual(next.people.mum);
});

function writingNight(answer: string, visits = 0, apologise = false) {
  let s = act(act(act(start(42, "Jo", 18), "trade"), "friend:talk"), answer);
  if (apologise) s = act(s, "friend:repair");
  for (let i = 0; i < 20 && s.age < 30; i++) {
    if (s.choice) s = act(s, Object.keys(s.choice.options)[0]);
    if (visits-- > 0) s = act(s, "visit");
    s = act(s, "age");
  }
  return act(act(s, "rest"), "skipYears");
}

it.each([
  ["rehearse", "bookIntro"],
  ["listen", "bookIntro"],
  ["retract", "bookIntro"],
  ["critique", "bookSeat"],
  ["busy", "bookSeat"],
  ["pass", "bookSeat"],
])("the book launch after %s offers %s or a free decline", (reply, role) => {
  const atReading = reply === "rehearse" || reply === "pass";
  let life = writingNight(atReading ? "friend:keep" : "friend:betray");
  if (!atReading) life = act(act(life, "friend:attend"), "skipYears");
  if (reply === "retract") life = act(life, "friend:critique");
  const offer = afterFamilyPhotos(act(life, "friend:" + reply));
  expect(offer.age).toBe(43);
  const other = role === "bookIntro" ? "friend:bookSeat" : "friend:bookIntro";
  expect(act(offer, other)).toBe(offer);
  const accepted = act(JSON.parse(JSON.stringify(offer)), "friend:" + role);
  expect(accepted.choice).toBeNull();
  expect(accepted.energy).toBe(offer.energy - 20);
  expect(accepted.people.friend.closeness).toBe(
    offer.people.friend.closeness + 5,
  );
  expect(accepted.log.at(-1)?.text).toContain("book");
  const passed = act(offer, "friend:bookPass");
  expect(passed.choice).toBeNull();
  expect(passed.energy).toBe(offer.energy);
  expect(passed.people.friend).toEqual(offer.people.friend);
  expect(passed.log.at(-1)?.text).toContain("book");
});

it("a late apology changes the next heart-to-heart after the book launch", () => {
  const call = act(
    act(writingNight("friend:betray"), "friend:attend"),
    "skipYears",
  );
  const launch = afterFamilyPhotos(act(call, "friend:critique"));
  const guest = act(launch, "friend:bookSeat");
  const talk = act(guest, "friend:talk");
  expect(talk.log.at(-1)?.text).toContain("book club");
  const apology = act(act(talk, "age"), "friend:retract");
  expect(act(apology, "friend:talk").log.at(-1)?.text).toContain("pencil");
});

it("quiet years skip the book launch without a library invitation", () => {
  const life = act(start(42, "Jo", 18), "trade");
  const next = afterFamilyPhotos(life);
  expect(next.age).toBe(48);
  expect(next.choice?.options.mentor).toBeTruthy();
});

it("keeping the notebook private earns a rehearsal before the first public reading", () => {
  const s = writingNight("friend:keep");
  expect(s.age).toBe(34);
  expect(s.choice?.options["friend:rehearse"]).toBeTruthy();
  const read = act(JSON.parse(JSON.stringify(s)), "friend:rehearse");
  expect(read.people.friend.closeness).toBeGreaterThan(
    s.people.friend.closeness,
  );
  expect(act(read, "friend:rehearse")).toBe(read);
  expect(act(read, "skipYears").age).toBe(38);
  expect(act(read, "friend:talk").log.at(-1)?.text).toContain("reading");
});

it("after betrayal, a private rehearsal needs both an apology and rebuilt trust", () => {
  for (const s of [
    writingNight("friend:betray", 4),
    writingNight("friend:betray", 0, true),
  ]) {
    expect(s.choice?.options["friend:attend"]).toBeTruthy();
    expect(act(s, "friend:rehearse")).toBe(s);
    const attend = act(s, "friend:attend");
    expect(attend.people.friend.trust).toBeGreaterThan(s.people.friend.trust);
    expect(act(s, "friend:pass").people.friend).toEqual(s.people.friend);
  }
  const repaired = writingNight("friend:betray", 3, true);
  expect(repaired.choice?.options["friend:rehearse"]).toBeTruthy();
  expect(repaired.choice?.text).toContain("apology");
});

it("respecting the no-recording request leads to a call two years later", () => {
  const invitation = writingNight("friend:betray");
  expect(act(act(invitation, "friend:pass"), "skipYears").age).toBe(38);
  const attended = act(invitation, "friend:attend");
  const call = act(JSON.parse(JSON.stringify(attended)), "skipYears");
  expect(call.age).toBe(36);
  expect(call).toEqual(act(act(attended, "age"), "age"));
  expect(call.choice?.options["friend:listen"]).toBeTruthy();
  expect(act(call, "friend:rehearse")).toBe(call);
  const listened = act(call, "friend:listen");
  expect(listened.people.friend.trust).toBeGreaterThan(
    call.people.friend.trust,
  );
  expect(actions(listened)["friend:repair"]).toBeTruthy();
  expect(act(call, "friend:critique").people.friend.trust).toBeLessThan(
    call.people.friend.trust,
  );
  expect(act(call, "friend:busy").people.friend).toEqual(call.people.friend);
  expect(act(listened, "skipYears").age).toBe(38);
});

it("heart-to-hearts remember the call and vary even when trust is low", () => {
  const call = act(
    act(writingNight("friend:betray"), "friend:attend"),
    "skipYears",
  );
  for (const [reply, detail] of [
    ["friend:listen", "last line"],
    ["friend:critique", "editing"],
  ]) {
    const after = act(call, reply);
    const talk = act(after, "friend:talk");
    expect(talk.log.at(-1)?.text).toContain(detail);
    expect(talk.people.friend).toEqual(after.people.friend);
    const next = act(
      act(JSON.parse(JSON.stringify(talk)), "age"),
      "friend:talk",
    );
    expect(next.log.at(-1)?.text).not.toBe(talk.log.at(-1)?.text);
  }
});

it("close friends have distinct conversations after rehearsing together", () => {
  let s = act(writingNight("friend:keep"), "friend:rehearse");
  const lines = new Set();
  for (let i = 0; i < 3; i++) {
    s = act(s, "friend:talk");
    lines.add(s.log.at(-1)?.text);
    s = act(s, "age");
  }
  expect(lines.size).toBe(3);
});

it("the parent who caught you at the market checks in next birthday", () => {
  const broken = act(act(atNine(), "mum:outing"), "mum:sneak");
  const call = act(JSON.parse(JSON.stringify(broken)), "age");
  expect(call.choice?.text).toContain("bus stop");
  expect(act(call, "dad:plan")).toBe(call);
  const plan = act(call, "mum:plan");
  expect(plan.people.mum.trust).toBeGreaterThan(broken.people.mum.trust);
  expect(plan.people.mum.trust).toBeLessThan(60);
  expect(plan.people.dad).toEqual(broken.people.dad);
  expect(act(call, "mum:space").people).toEqual(broken.people);
  expect(act(plan, "age").choice).toBeNull();
});

it("negotiating at eight leads to more independence after the school decision at nine", () => {
  let s = act(act(start(42, "Jo"), "startSchool"), "map");
  for (let i = 0; i < 3; i++) s = act(s, "age");
  const outing = act(s, "mum:outing");
  const birthday = act(act(outing, "mum:negotiate"), "age");
  expect(birthday.choice?.options.team).toBeTruthy();
  const check = act(JSON.parse(JSON.stringify(birthday)), "team");
  expect(check.choice?.text).toContain("samples");
  const ready = act(check, "mum:route");
  expect(act(ready, "mum:outing").choice?.options["mum:go"]).toBeTruthy();
  expect(
    act(act(check, "mum:cook"), "mum:outing").choice?.options["mum:go"],
  ).toBeUndefined();
  const stayed = act(act(act(outing, "mum:stay"), "age"), "team");
  expect(stayed.choice?.text).toContain("noodles");
  expect(act(stayed, "mum:cook").people.mum.closeness).toBeGreaterThan(
    stayed.people.mum.closeness,
  );
});

it.each([
  ["cook", "dumplings"],
  ["route", "bakery"],
  ["plan", "ticket machine"],
])(
  "a market %s memory follows the right parent into adulthood",
  (reply, detail) => {
    const outing = act(atNine(), "mum:outing");
    const follow = act(
      act(outing, reply === "plan" ? "mum:sneak" : "mum:negotiate"),
      "age",
    );
    let life = act(follow, "mum:" + reply);
    expect(life.memories).toContain("mum:" + reply);
    for (let i = 0; i < 25 && (life.age < 18 || life.choice); i++)
      life = act(
        life,
        life.choice ? Object.keys(life.choice.options)[0] : "age",
      );
    expect(life.age).toBe(18);
    const lunch = act(JSON.parse(JSON.stringify(life)), "mum:time");
    expect(lunch.log.at(-1)?.text).toContain(detail);
    expect(act(act(lunch, "age"), "mum:time").log.at(-1)?.text).toContain(
      "leftovers",
    );
    expect(act(life, "dad:time").log.at(-1)?.text).not.toContain(detail);
    let retired = lunch;
    for (let i = 0; i < 80 && retired.age < 65; i++)
      retired = act(
        retired,
        retired.choice ? Object.keys(retired.choice.options)[0] : "age",
      );
    expect(retired.age).toBe(65);
    const first = act(retired, "mum:remember");
    expect(act(first, "mum:remember")).toBe(first);
    const dad = act(first, "dad:remember");
    expect(dad.log.at(-1)?.text).not.toContain(detail);
    const next = act(
      act(JSON.parse(JSON.stringify(dad)), "age"),
      "mum:remember",
    );
    expect(next.log.at(-1)?.text).not.toBe(first.log.at(-1)?.text);
    expect([first, next].some((s) => s.log.at(-1)?.text.includes(detail))).toBe(
      true,
    );
  },
);

it("school catch-ups offer the friend's playground idea and a quieter alternative for one energy cost", () => {
  const school = act(start(42, "Jo"), "startSchool");
  const maps = act(school, "map");
  const outing = act(maps, "visit");
  expect(outing.choice?.options["friend:trail"]).toBeTruthy();
  expect(act(outing, "friend:sprint")).toBe(outing);
  const trail = act(outing, "friend:trail");
  expect(trail.skill).toBeGreaterThan(maps.skill);
  expect(trail.energy).toBe(maps.energy - 20);
  expect(trail.people.friend.trust).toBeGreaterThan(maps.people.friend.trust);
  expect(act(trail, "visit")).toBe(trail);
  const races = act(act(school, "race"), "visit");
  const sprint = act(races, "friend:sprint");
  expect(sprint.fitness).toBeGreaterThan(races.fitness);
  const quiet = act(races, "friend:snack");
  expect(quiet.mood).toBeGreaterThan(races.mood);
  expect(quiet.fitness).toBe(races.fitness);
  expect(quiet.people.friend.closeness).toBeGreaterThan(
    races.people.friend.closeness,
  );
});

function firstYear(game: string, activity: string, club: string) {
  let s = act(act(start(42, "Jo"), "startSchool"), game);
  s = act(act(s, "visit"), activity);
  for (let i = 0; i < 7; i++) {
    if (s.age === 9) s = act(s, "team");
    s = act(s, "age");
  }
  return act(s, club);
}

it("a friend brings back a shared game at thirteen without losing a parent's check-in", () => {
  const teen = firstYear("map", "friend:trail", "athletics");
  const outing = act(act(teen, "dad:outing"), "dad:go");
  const invite = act(outing, "age");
  expect(invite.age).toBe(13);
  expect(invite.choice?.text).toContain("bottle cap");
  expect(act(invite, "raceAgain")).toBe(invite);
  const yes = act(JSON.parse(JSON.stringify(invite)), "hideClues");
  expect(yes.people.friend.closeness).toBeGreaterThan(
    invite.people.friend.closeness,
  );
  expect(yes.choice?.options["dad:route"]).toBeTruthy();
  const no = act(invite, "passLunch");
  expect(no.people.friend).toEqual(invite.people.friend);
  expect(no.choice).toEqual(yes.choice);
  const race = act(firstYear("race", "friend:sprint", "coding"), "age");
  expect(race.choice?.options.raceAgain).toBeTruthy();
  const snack = act(firstYear("race", "friend:snack", "coding"), "age");
  expect(snack.choice?.text).toContain("mandarin");
  expect(snack.choice?.options.raceAgain).toBeUndefined();
});

it("teen catch-ups follow the club you joined, and a hurt friend can sit lunch out", () => {
  const sport = firstYear("map", "friend:trail", "athletics");
  const training = act(sport, "visit");
  expect(training.choice?.options["friend:relay"]).toBeTruthy();
  expect(act(training, "friend:relay").fitness).toBeGreaterThan(sport.fitness);
  const code = firstYear("race", "friend:sprint", "coding");
  const testGame = act(code, "visit");
  expect(testGame.choice?.options["friend:playtest"]).toBeTruthy();
  expect(act(testGame, "friend:playtest").skill).toBeGreaterThan(code.skill);
  const betrayed = act(act(code, "friend:talk"), "friend:betray");
  expect(act(betrayed, "age").choice).toBeNull();
});

it("adult friends can revisit their school game or catch up quickly, once a year", () => {
  const s = act(start(42, "Jo", 18), "trade");
  expect(actions(s)["friend:arcade"]).toBeTruthy();
  expect(actions(s)["friend:parkrun"]).toBeUndefined();
  const game = act(s, "friend:arcade");
  expect(game.skill).toBeGreaterThan(s.skill);
  expect(game.people.friend.closeness).toBeGreaterThan(
    s.people.friend.closeness,
  );
  expect(game.energy).toBe(s.energy - 20);
  expect(act(game, "visit")).toBe(game);
  const replay = act(
    act(JSON.parse(JSON.stringify(game)), "age"),
    "friend:arcade",
  );
  expect(replay.log.at(-1)?.text).toContain("second level");
  expect(replay.log.at(-1)?.text).not.toBe(game.log.at(-1)?.text);
  expect(replay.memories.filter((id) => id === "friend:arcade")).toHaveLength(
    1,
  );
  expect(actions(game)["friend:talk"]).toBeTruthy();
  const quick = act(s, "visit");
  expect(quick.choice).toBeNull();
  expect(quick.people.friend.trust).toBeGreaterThan(game.people.friend.trust);
  expect(act(quick, "friend:arcade")).toBe(quick);
  expect(actions(act(quick, "age"))["friend:arcade"]).toBeTruthy();
  const hurt = act(act(s, "friend:talk"), "friend:betray");
  expect(act(hurt, "friend:arcade")).toBe(hurt);
  expect(actions(hurt).visit).toBeTruthy();
});

it("school fair choices and the spare key unlock different adult outings", () => {
  let s = firstYear("race", "friend:sprint", "athletics");
  for (const id of ["age", "raceAgain", "age", "age", "tutor", "age", "age"])
    s = act(s, id);
  expect(s.age).toBe(17);
  const graduate = (fair: string) => act(act(act(s, fair), "age"), "trade");
  const runner = graduate("fairRun");
  const cook = graduate("fairFood");
  expect(actions(runner)["friend:toasties"]).toBeUndefined();
  expect(actions(cook)["friend:parkrun"]).toBeUndefined();
  expect(act(runner, "friend:parkrun").fitness).toBeGreaterThan(runner.fitness);
  expect(act(cook, "friend:toasties").mood).toBeGreaterThan(cook.mood);
  const key = act(act(runner, "age"), "age");
  expect(actions(act(key, "decline"))["friend:breakfast"]).toBeUndefined();
  const host = act(key, "host");
  expect(actions(host)["friend:breakfast"]).toBeTruthy();
  const breakfast = act(host, "friend:breakfast");
  expect(act(breakfast, "friend:parkrun")).toBe(breakfast);
  expect(
    act(act(act(breakfast, "age"), "age"), "age").choice?.options.share,
  ).toBeTruthy();
});

it("the rental search leads to one box of books and a later bookshelf visit", () => {
  const offer = act(act(act(start(42, "Jo", 18), "trade"), "age"), "age");
  const search = act(offer, "decline");
  expect(search.cash).toBe(offer.cash);
  expect(search.energy).toBe(offer.energy);
  expect(search.helped).toBe(false);
  const outing = "friend:unpack";
  expect(act(search, outing)).toBe(search);
  const ready = act(JSON.parse(JSON.stringify(search)), "age");
  expect(ready.age).toBe(21);
  expect(actions(ready)[outing]).toBeTruthy();
  const visit = act(ready, "visit");
  expect(act(visit, outing)).toBe(visit);
  const first = act(ready, outing);
  expect(first.log.at(-1)?.text).toContain("box of books");
  expect(first.cash).toBe(ready.cash);
  expect(first.energy).toBe(ready.energy - 20);
  expect(act(first, "visit")).toBe(first);
  expect(act(first, "friend:arcade")).toBe(first);
  const again = act(act(JSON.parse(JSON.stringify(first)), "age"), outing);
  expect(again.log.at(-1)?.text).toContain("bookshelf");
  expect(again.memories.filter((id) => id === outing)).toHaveLength(1);
  const housing = act(again, "age");
  expect(housing.age).toBe(23);
  expect(housing.choice?.options.studio).toBeTruthy();
  expect(housing.choice?.options.share).toBeUndefined();
  expect(act(housing, "takeRepayment")).toBe(housing);
  expect(act(housing, "giftRent")).toBe(housing);
});

it.each(["host", "lendRent"])(
  "choosing %s skips the rental search outing",
  (choice) => {
    const offer = act(act(act(start(42, "Jo", 18), "trade"), "age"), "age");
    const later = act(act(offer, choice), "age");
    expect(act(later, "friend:unpack")).toBe(later);
  },
);

function rentalFriend(answer: string, ...settlement: string[]) {
  let life = act(start(42, "Jo", 18), "trade");
  for (const id of [
    "age",
    "age",
    answer,
    "age",
    "age",
    "age",
    ...settlement,
    "studio",
  ])
    life = act(life, id);
  return life;
}

it.each([
  ["giftRent", "deposit"],
  ["takeRepayment", "bank transfer"],
])(
  "a housewarming after %s uses the annual visit and recalls the kettle",
  (reply, detail) => {
    const early = rentalFriend("lendRent", reply);
    const outing = "friend:housewarming";
    expect(early.age).toBe(23);
    expect(act(early, outing)).toBe(early);
    const ready = act(early, "age");
    const visit = act(ready, "visit");
    expect(act(visit, outing)).toBe(visit);
    const first = act(JSON.parse(JSON.stringify(ready)), outing);
    expect(first.log.at(-1)?.text).toContain(detail);
    expect(first.log.at(-1)?.text).toContain("kettle");
    expect(first.energy).toBe(ready.energy - 20);
    expect(first.people.friend.trust).toBe(ready.people.friend.trust + 6);
    expect(first.people.friend.closeness).toBe(
      ready.people.friend.closeness + 12,
    );
    expect(first.mood).toBe(ready.mood + 5);
    expect(act(first, "visit")).toBe(first);
    expect(act(first, "friend:arcade")).toBe(first);
    const next = act(act(first, "age"), "returnFair");
    const again = act(next, outing);
    expect(again.log.at(-1)?.text).toContain("kettle");
    expect(again.log.at(-1)?.text).not.toBe(first.log.at(-1)?.text);
    expect(again.memories.filter((id) => id === outing)).toHaveLength(1);
  },
);

it("a housewarming needs a settled loan and at least 45 trust", () => {
  const outing = "friend:housewarming";
  for (const reply of ["host", "decline"]) {
    const friend = act(rentalFriend(reply), "age");
    expect(act(friend, outing)).toBe(friend);
  }
  const friend = act(rentalFriend("lendRent", "takeRepayment"), "age");
  friend.people.friend.trust = 44;
  expect(act(friend, outing)).toBe(friend);
  friend.people.friend.trust = 45;
  expect(actions(friend)[outing]).toBeTruthy();
});

it("quick adult visits vary across birthdays and replay after a reload", () => {
  const s = act(start(42, "Jo", 18), "trade");
  const first = act(s, "visit");
  const next = act(first, "age");
  const second = act(next, "visit");
  expect(second.log.at(-1)?.text).not.toBe(first.log.at(-1)?.text);
  expect(second).toEqual(act(JSON.parse(JSON.stringify(next)), "visit"));
});

it("the housewarming peer shares one yearly activity without using a school friend visit or starting romance", () => {
  const before = act(start(42, "Jo", 18), "trade");
  expect(act(before, "peer:trivia")).toBe(before);
  const met = act(before, "age");
  const trivia = act(met, "peer:trivia");
  expect(trivia.skill).toBeGreaterThan(met.skill);
  expect(trivia.energy).toBe(met.energy - 20);
  expect(trivia.people.peer.trust).toBeGreaterThan(met.people.peer.trust);
  expect(trivia.people.friend).toEqual(met.people.friend);
  expect(act(trivia, "peer:coast")).toBe(trivia);
  expect(actions(trivia).visit).toBeTruthy();
  const walk = act(met, "peer:coast");
  expect(walk.fitness).toBeGreaterThan(met.fitness);
  const chat = act(walk, "peer:chat");
  expect(chat.people.peer.closeness).toBeGreaterThanOrEqual(40);
  expect(chat.dating).toBe(false);
  expect(actions(act(chat, "toggle")).ask).toBeUndefined();
});

it("a new friend invites you back on a free birthday and accepts a no without penalty", () => {
  const met = act(act(start(42, "Jo", 18), "food"), "age");
  const play = act(met, "peer:trivia");
  expect(act(act(act(play, "age"), "host"), "age").choice).toBeNull();
  const birthday = act(act(play, "peer:chat"), "age");
  expect(birthday.choice?.options.host).toBeTruthy();
  const invite = act(act(JSON.parse(JSON.stringify(birthday)), "host"), "age");
  expect(invite.choice?.text).toContain("octopus");
  const declined = act(invite, "peer:pass");
  expect(declined.choice).toBeNull();
  expect(declined.people).toEqual(invite.people);
  expect(declined.energy).toBe(invite.energy);
  expect(actions(declined)["peer:coast"]).toBeTruthy();
  expect(act(declined, "age").choice).toBeNull();
  const yes = act(invite, "peer:join");
  expect(yes.energy).toBe(invite.energy - 20);
  expect(yes.people.peer.closeness).toBeGreaterThan(
    invite.people.peer.closeness,
  );
  expect(yes.dating).toBe(false);
  expect(act(yes, "peer:coast")).toBe(yes);
  expect(act(yes, "age").choice).toBeNull();
  const walk = act(act(met, "peer:coast"), "peer:chat");
  const coast = act(act(act(walk, "age"), "decline"), "age");
  expect(coast.choice?.text).toContain("whales");
  expect(act(coast, "peer:join").log.at(-1)?.text).toContain("spout");
});

it.each([
  ["peer:trivia", "peer:coast", "octopus"],
  ["peer:coast", "peer:trivia", "whales"],
])(
  "repeat outings remember both activities but invite you back to %s first",
  (first, second, clue) => {
    let life = act(start(42, "Jo", 18), "trade");
    for (const id of ["age", first, "age", "host", second])
      life = act(life, id);
    const invite = act(JSON.parse(JSON.stringify(life)), "age");
    expect(invite.choice?.text).toContain(clue);
    const pass = act(invite, "peer:pass");
    for (const activity of [first, second]) {
      const again = act(pass, activity);
      expect(again.energy).toBe(pass.energy - 20);
      expect(again.log.at(-1)?.text).not.toMatch(/octopus|looking for whales/);
      const later = act(act(again, "age"), activity);
      expect(later.log.at(-1)?.text).not.toMatch(/octopus|looking for whales/);
      expect(later.log.at(-1)?.text).not.toBe(again.log.at(-1)?.text);
    }
  },
);

it.each([
  [
    "peer:trivia",
    "peer:hostTrivia",
    "peer:whaleCount",
    "quiz night",
    "blind tasting",
  ],
  [
    "peer:coast",
    "peer:whaleCount",
    "peer:hostTrivia",
    "whale count",
    "crooked fin",
  ],
])(
  "a friend group project follows an accepted %s invitation",
  (activity, project, other, detail, callback) => {
    let invite = act(start(42, "Jo", 18), "trade");
    for (const id of ["age", activity, "peer:chat", "age", "host", "age"])
      invite = act(invite, id);
    expect(invite.choice?.options["peer:join"]).toBeTruthy();
    const move = (reply: string) =>
      act(act(act(act(invite, reply), "age"), "age"), "studio");
    const early = move("peer:join");
    expect(early.age).toBe(23);
    expect(act(early, project)).toBe(early);
    const passed = act(move("peer:pass"), "age");
    expect(act(passed, project)).toBe(passed);
    const ready = act(JSON.parse(JSON.stringify(early)), "age");
    expect(actions(ready)[project]).toBeTruthy();
    expect(act(ready, other)).toBe(ready);
    const dating = act(ready, "date");
    expect(dating.dating).toBe(true);
    expect(act(dating, project)).toBe(dating);
    const outing = act(ready, activity);
    expect(act(outing, project)).toBe(outing);
    const hosted = act(ready, project);
    expect(hosted.energy).toBe(ready.energy - 20);
    expect(hosted.people.peer.closeness).toBe(ready.people.peer.closeness + 8);
    expect(hosted.dating).toBe(false);
    expect(act(hosted, "peer:trivia")).toBe(hosted);
    expect(act(hosted, "peer:coast")).toBe(hosted);
    if (activity === "peer:trivia") {
      const fair = act(act(hosted, "age"), "returnFair");
      const tasted = act(fair, activity);
      expect(act(tasted, "peer:chat").log.at(-1)?.text).toContain(
        "mystery ingredient",
      );
    }
    const chat = act(JSON.parse(JSON.stringify(hosted)), "peer:chat");
    expect(chat.log.at(-1)?.text).toContain(detail);
    const later = act(act(chat, "age"), "returnFair");
    expect(act(later, project)).toBe(later);
    const normal = act(later, "peer:chat");
    expect(normal.log.at(-1)?.text).toContain("school");
    expect(normal.log.at(-1)?.text).not.toContain(detail);
    const reunion = act(normal, activity);
    expect(reunion.log.at(-1)?.text).toContain(callback);
    const next = act(JSON.parse(JSON.stringify(reunion)), "age");
    const again = act(next, activity);
    expect(again.energy).toBe(next.energy - 20);
    expect(again.log.at(-1)?.text).not.toContain(callback);
    expect(again.log.at(-1)?.text).not.toMatch(/octopus|looking for whales/);
  },
);

it("you can apologise once for editing when asked to listen", () => {
  const call = act(
    act(writingNight("friend:betray"), "friend:attend"),
    "skipYears",
  );
  const apology = "friend:retract";
  expect(actions(act(call, "friend:listen"))[apology]).toBeUndefined();
  const hurt = act(call, "friend:critique");
  const sorry = act(JSON.parse(JSON.stringify(hurt)), apology);
  expect(sorry.people.friend.trust).toBeGreaterThan(hurt.people.friend.trust);
  expect(sorry.people.friend.trust).toBeLessThan(call.people.friend.trust);
  expect(actions(sorry)["friend:repair"]).toBeTruthy();
  const next = act(sorry, "age");
  expect(act(next, apology)).toBe(next);
  expect(act(next, "friend:talk").log.at(-1)?.text).toContain("pencil");
});

it.each([
  ["map", "friend:trail", "hideClues", "friend:geocache", "bottle cap"],
  ["race", "friend:sprint", "raceAgain", "friend:stairs", "library"],
  ["race", "friend:snack", "peelContest", "friend:market", "mandarin"],
])(
  "adult outings remember %s and %s only after accepting the school invitation",
  (game, activity, reply, outing, detail) => {
    const invite = act(firstYear(game, activity, "athletics"), "age");
    function graduate(answer: string) {
      let s = act(invite, answer);
      for (const id of [
        "age",
        "age",
        "tutor",
        "age",
        "age",
        "fairRun",
        "age",
        "trade",
      ])
        s = act(s, id);
      expect(s.age).toBe(18);
      return s;
    }
    const declined = graduate("passLunch");
    expect(act(declined, outing)).toBe(declined);
    const adult = graduate(reply);
    const trip = act(JSON.parse(JSON.stringify(adult)), outing);
    expect(trip.log.at(-1)?.text).toContain(detail);
    expect(trip.energy).toBe(adult.energy - 20);
    expect(act(trip, "visit")).toBe(trip);
  },
);
