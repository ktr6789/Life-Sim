import { expect, it } from "vitest";
import { act, start, actions } from "../src/life";
import { enlist, takeRank } from "../src/service/state";
import { openDesks, pagesOf, settle, take } from "../src/desk";
import { chartYear } from "../src/desk/charts";
import { readBackup, exportBackup } from "../src/save";

function both() {
  const s = take({ ...act(start(42, "Jo", 18), "food"), choice: null }, [
    "spy:home",
    "spy:join:desk",
    "spy:close",
  ])!;
  enlist(s, "army");
  takeRank(s, 1);
  s.energy = 100;
  s.cash = 3000;
  return s;
}
it("keeps posting and source decisions open and records both careers", async () => {
  const s = both();
  const all = openDesks(s, actions(s));
  for (const [id, step] of [
    ["service", "svc:posts"],
    ["spy", "spy:home:source0"],
  ]) {
    const desk = all.find((d) => d.id === id)!;
    expect(desk).toBeDefined();
    const deed = pagesOf(desk, s)
      .flatMap((p) =>
        p.blocks.flatMap((b) => (b.kind === "deeds" ? b.deeds : [])),
      )
      .find((d) => d.steps.at(-1) === step)!;
    const next = settle(desk, take(s, deed.steps)!);
    expect(next.choice?.options[desk.close]).toBeTruthy();
    expect(act(next, desk.close).choice).toBeNull();
  }
  const trained = take(s, ["service", "svc:crew:run"])!;
  expect(trained.fitness).toBe(Math.min(100, s.fitness + 4));
  expect(take(trained, ["service", "svc:crew:study"])).toBeUndefined();
  trained.spy!.heat = 2;
  const brief = take(trained, [
    "spy:home",
    "spy:home:official",
    "spy:official:correction",
  ])!;
  expect(brief.spy!.worked).toBe(s.age);
  expect(brief.spy!.heat).toBe(0);
  chartYear(brief);
  const saved = await readBackup(
    new File([await exportBackup(brief)], "life.json"),
  );
  expect(saved.charts?.service.points).toEqual([trained.service!.standing]);
  expect(saved.charts?.spy.points).toEqual([brief.spy!.briefs]);
});

it("uses the same energy and annual limits for every crew action", () => {
  const s = both();
  takeRank(s, 2);
  s.service!.scars = 15;
  for (const [action, cost] of Object.entries({
    study: 15,
    cover: 10,
    break: 5,
    supper: 5,
    lead: 20,
    mentor: 20,
  })) {
    const steps = ["service", "svc:crew:" + action];
    const next = take(s, steps)!;
    expect(next.energy).toBe(s.energy - cost);
    expect(next.used).toContain("svc:crew");
    expect(take({ ...s, energy: cost - 1 }, steps)).toBeUndefined();
    expect(take(s, steps)).toEqual(next);
  }
});

it("counts source favours and embassy work as the year's assignment", async () => {
  const s = both();
  const p = s.spy!;
  p.official = 1;
  p.heat = 1;
  Object.assign(p.sources[0], { state: "working", trust: 3, risk: 1 });
  for (const [page, action] of [
    ["source0", "rent"],
    ["source0", "credit"],
    ["source0", "omit"],
    ["official", "review"],
    ["official", "summit"],
    ["official", "study"],
  ]) {
    const next = take(s, [
      "spy:home",
      "spy:home:" + page,
      "spy:" + page + ":" + action,
    ])!;
    expect(next.energy).toBe(85);
    expect(next.spy!.worked).toBe(s.age);
    expect(next.choice!.options["spy:home:official"]).toBeUndefined();
    const saved = await readBackup(
      new File([await exportBackup(next)], "life.json"),
    );
    expect(saved.spy).toEqual(next.spy);
    if (action === "credit")
      expect(saved.spy!.sources[0].state).toBe("frightened");
    if (action === "omit") expect(saved.spy!.sources[0].risk).toBe(0);
    if (action === "rent") expect(saved.spy!.sources[0].trust).toBe(5);
    if (action === "review") expect(saved.spy!.briefs).toBe(1);
  }
});
