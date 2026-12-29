import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { storyDetails } from "../src/story";

it.each(["mum", "dad"] as const)(
  "growing up with %s carries through school, family memories and housing",
  (parent) => {
    const other = parent === "mum" ? "dad" : "mum";
    const s = start(42, "Jo", 0, parent);
    expect(actions(s)[parent + ":time"]).toBeTruthy();
    expect(act(s, other + ":time")).toBe(s);
    const school = act(s, "startSchool");
    expect(
      actions(act(school, Object.keys(school.choice!.options)[0]))[
        other + ":time"
      ],
    ).toBeUndefined();
    const adult = act(act(JSON.parse(JSON.stringify(s)), "skipSchool"), "food");
    expect(actions(adult)[other + ":time"]).toBeUndefined();
    adult.age = 37;
    adult.people[other].closeness = 100;
    const request = act(adult, "age");
    expect(request.choice?.options[parent + ":record"]).toBeTruthy();
    const accepted = act(request, parent + ":record");
    expect(
      act(accepted, "skipYears").choice?.options[parent + ":finish"],
    ).toBeTruthy();
    adult.home = "Studio";
    adult.age = adult.people[other].lostAt - 1;
    const noLoss = act(adult, "age");
    expect(noLoss.log.some((entry) => entry.text.includes("passed away"))).toBe(
      false,
    );
    adult.age = adult.people[parent].lostAt - 1;
    const loss = act(adult, "age");
    expect(loss.log.some((entry) => entry.text.includes("passed away"))).toBe(
      true,
    );
    expect(act(loss, "move").choice?.options.stay).toBeUndefined();
    const tin = act(loss, parent + ":recipe");
    expect(tin.memories).not.toContain(other + ":bake");
    expect(storyDetails(loss).people.map((p) => p.id)).toEqual([
      parent,
      "friend",
      "peer",
    ]);
  },
);

it("random households are reproducible and the original quick start stays intact", () => {
  const cast = (seed: number) =>
    storyDetails(start(seed, "Jo", 0, "random"))
      .people.map((p) => p.id)
      .join();
  const homes = Array.from({ length: 24 }, (_, seed) => cast(seed));
  expect(new Set(homes)).toEqual(new Set(["mum,dad", "mum", "dad"]));
  expect(homes).toEqual(Array.from({ length: 24 }, (_, seed) => cast(seed)));
  expect(start(42, "Jo")).toEqual(start(42, "Jo", 0, "both"));
});
