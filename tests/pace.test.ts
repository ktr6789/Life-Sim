import { describe, expect, it } from "vitest";
import { act, start, type Life } from "../src/life";
import { exportBackup, readBackup } from "../src/save";
import { mixStories } from "../src/storyMix";

const share = (pace: "quiet" | "normal" | "busy") => {
  let years = 0;
  let asked = 0;
  for (let n = 1; n <= 12; n++) {
    let s = act(mixStories(start(n * 13, "Jo", 18)), "food");
    s = act(s, "pace:" + pace);
    for (let i = 0; i < 600 && s.age < s.end && s.age < 60; i++) {
      if (s.choice) {
        const ids = Object.keys(s.choice.options);
        const next = ids
          .map((_, j) => act(s, ids[(j + n + i) % ids.length]))
          .find((x) => x !== s);
        if (!next) throw Error("Stuck at " + s.choice.title);
        s = next;
        continue;
      }
      const next = act({ ...s, cash: Math.max(s.cash, 3000) }, "age");
      if (next.age > s.age) {
        years++;
        if (next.choice) asked++;
      }
      s = next;
    }
  }
  return asked / years;
};

describe("how much happens", () => {
  it("gives quieter and busier lives", () => {
    const [quiet, normal, busy] = (["quiet", "normal", "busy"] as const).map(
      share,
    );
    console.log("pace", quiet, normal, busy);
    expect(quiet).toBeLessThan(normal - 0.08);
    expect(normal).toBeLessThan(busy - 0.03);
    expect(quiet).toBeGreaterThan(0.25);
  }, 30000);

  it("saves the choice, carries it on and rejects anything else", async () => {
    const s = act(start(5, "Jo", 18), "food");
    const quiet = act(s, "pace:quiet");
    expect(quiet.pace).toBe("quiet");
    expect(act(quiet, "pace:normal")).not.toHaveProperty("pace");
    expect(act(s, "pace:frantic")).toBe(s);
    const save = async (x: Life) =>
      readBackup(new File([await exportBackup(x)], "life.json"));
    expect((await save(quiet)).pace).toBe("quiet");
    await expect(save({ ...s, pace: "frantic" as never })).rejects.toThrow();
  });
});
