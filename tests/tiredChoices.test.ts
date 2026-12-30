import { expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { familyRequest } from "../src/relationships/parents";
import {
  playerFeedback,
  reviewOffer,
  writingRequest,
} from "../src/relationships/friendship";
import { dinnerInvitation, partnerCheckIn } from "../src/relationships/romance";
import { activityInvitation } from "../src/relationships/peer";
import { healthSummary } from "../src/health";
import { bookPlan } from "../src/books";
import { bulletin } from "../src/news";
import { subjectPlan } from "../src/schoolResults";

const adult = (change: Partial<Life>): Life => ({
  ...act(start(42, "Jo", 18), "food"),
  choice: null,
  ...change,
});

it.each([
  [40, 40, "dad:record", "dad:finish", "dad:cancel", familyRequest],
  [45, 20, "dad:boats", "dad:rematch", "dad:passRace", familyRequest],
  [
    43,
    20,
    "friend:rehearse",
    "friend:bookIntro",
    "friend:bookPass",
    writingRequest,
  ],
  [
    43,
    20,
    "friend:attend",
    "friend:bookSeat",
    "friend:bookPass",
    writingRequest,
  ],
  [30, 20, "peer:apart3", "peer:ritual", "peer:promise", partnerCheckIn],
] as const)(
  "at %i a %i energy request after %s needs enough energy",
  async (age, cost, memory, tiring, free, request) => {
    const life = (energy: number) =>
      adult({ age, energy, memories: [memory], dating: age === 30 });
    const rested = request(life(cost))!;
    expect(rested.options[tiring]).toContain(`${cost} energy`);
    expect(rested.text).not.toContain("left.");
    const tired = request(life(cost - 5))!;
    expect(tired.options[tiring]).toBeUndefined();
    expect(tired.options[free]).toBeTruthy();
    expect(tired.text).toContain(`takes ${cost} energy. You have ${cost - 5}`);
    const offered = { ...life(cost - 5), choice: tired };
    expect(act(offered, tiring)).toBe(offered);
    expect(act(offered, free).energy).toBe(cost - 5);

    // Saves made before this check can still hold the tiring option.
    const saved = await readBackup(
      new File(
        [await exportBackup({ ...life(cost - 5), choice: rested })],
        "life.json",
      ),
    );
    const accepted = act(saved, tiring);
    expect(accepted.choice).toBeNull();
    expect(accepted.energy).toBe(0);
  },
);

it("invitations that can wait come back in a year when you have the energy", () => {
  const waiting = (energy: number, memories: string[]) => {
    const life = adult({ age: 30, energy, memories });
    life.people.peer.closeness = 60;
    life.people.friend.trust = 60;
    return life;
  };
  for (const [request, memory] of [
    [dinnerInvitation, "peer:wait"],
    [activityInvitation, "peer:trivia"],
    [reviewOffer, "review:pending"],
    [playerFeedback, "friend:release"],
  ] as const) {
    expect(request(waiting(15, [memory]))).toBeNull();
    expect(request(waiting(20, [memory]))).toBeTruthy();
  }
});

it("a hearing summary starts without a space", () => {
  const s = adult({
    wellness: {
      stage: "well",
      routine: "walk",
      hearing: { assessed: true },
    },
  });
  expect(healthSummary(s)).toMatch(/^Your assessment.*Weekly walks\.$/);
});

it("school, news and book summaries have single spaces", () => {
  const school = subjectPlan(start(42, "Jo")).text;
  expect(school).toContain("%. Choose a focus");
  const authored = adult({ age: 30 });
  authored.books = {
    catalogue: [{ genre: "mystery", copies: 200, deal: "print", year: 29 }],
    earned: 900,
    due: 0,
  } as Life["books"];
  const books = bookPlan(authored).text;
  expect(books).toMatch(/\S Book sales · /);
  expect(books).not.toContain("  ");
  for (let seed = 0; seed < 6; seed++) {
    const { text } = bulletin(adult({ seed }));
    expect(text).not.toContain("  ");
    expect(text).toMatch(/\. Choose one local opportunity/);
  }
});
