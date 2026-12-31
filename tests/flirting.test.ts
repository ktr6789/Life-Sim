import { describe, expect, it } from "vitest";
import { act as applyAction, start, type Life } from "../src/life";
import { socialOptions } from "../src/people";
import { exportBackup, readBackup } from "../src/save";
import { bars, flirtBirthday, flirtYear } from "../src/relationships/flirting";

const grown = (seed: number, patch: Partial<Life> = {}): Life => {
  const s = applyAction(start(seed, "Jo", 18), "food");
  Object.assign(s, { age: 24, choice: null, energy: 100, nsfw: true }, patch);
  return s;
};
const validLife = async (s: Life) => {
  try {
    return !!(await readBackup(new File([await exportBackup(s)], "life.json")));
  } catch {
    return false;
  }
};
const labels = (s: Life, id: "mum" | "dad" | "friend" | "peer") =>
  bars(s, id).map((b) => b.label);
const seeds = Array.from({ length: 60 }, (_, i) => i + 1);
const tried = (action: string, prepare: (s: Life) => void = () => {}) =>
  seeds.map((seed) => {
    const before = grown(seed);
    prepare(before);
    return { before, after: applyAction(before, action) };
  });
const sparked = (s: Life) => {
  s.sparks = [{ id: "original", love: 20, lust: 80, nights: 0 }];
};
const staying = tried("flirt:seduce:peer", sparked).find(
  (x) => x.after.choice,
)!.after;

describe("flirting", () => {
  it("shows lust only for somebody you’ve flirted with, and never for family", async () => {
    const { after } = tried("flirt:say:peer").find(
      (x) => x.after.sparks?.[0].lust,
    )!;
    expect(labels(grown(2), "peer")).toEqual(["Closeness", "Trust"]);
    expect(labels(after, "peer")).toContain("Lust");
    expect(labels({ ...after, nsfw: false }, "peer")).not.toContain("Lust");
    for (const id of ["mum", "dad"] as const) {
      expect(labels(after, id)).toEqual(["Closeness", "Trust"]);
      expect(Object.keys(socialOptions(after, id)).join()).not.toMatch(/flirt/);
      expect(applyAction(after, "flirt:say:" + id)).toBe(after);
    }
  });

  it("is only for adults", async () => {
    const s = grown(3, { age: 18 });
    expect(socialOptions(s, "friend")).not.toHaveProperty("flirt:say:friend");
    expect(applyAction(s, "flirt:say:friend")).toBe(s);
  });

  it("works sometimes, fails sometimes and takes a final no as final", async () => {
    const all = tried("flirt:say:peer").map((x) => x.after);
    expect(all.some((s) => s.sparks![0].lust > 0)).toBe(true);
    expect(all.some((s) => !s.sparks![0].lust && !s.sparks![0].no)).toBe(true);
    expect(all.every((s) => s.energy === 90)).toBe(true);
    const no = all.find((s) => s.sparks![0].no)!;
    const later = { ...no, used: [], energy: 100 };
    const left = Object.keys(socialOptions(later, "peer")).join();
    expect(left).not.toMatch(/flirt|date/);
    for (const s of all) expect(await validLife(s)).toBe(true);
  });

  it("lets two people who aren’t dating spend the night, or say goodnight", async () => {
    const night = applyAction(staying, "flirt:night:peer");
    expect(night.dating).toBe(false);
    expect(night.sparks![0].nights).toBe(1);
    expect(night.log.at(-1)!.private).toBe("solo");
    expect(await validLife(night)).toBe(true);
    const bye = applyAction(staying, "flirt:bye:peer");
    expect(bye.sparks![0].nights).toBe(0);
    expect(bye.choice).toBeNull();
  });

  it("keeps seducing behind the switch, and clears it when switched off", async () => {
    const s = grown(2, { nsfw: false });
    sparked(s);
    expect(socialOptions(s, "peer")).not.toHaveProperty("flirt:seduce:peer");
    expect(applyAction(staying, "toggle").choice).toBeNull();
  });

  it("asks what it was, and can turn into dating", async () => {
    const s = structuredClone(staying);
    s.choice = null;
    s.sparks![0].nights = 1;
    s.choice = flirtBirthday(s);
    const together = applyAction(s, "flirt:talk:peer:date");
    expect(together.dating).toBe(true);
    expect(await validLife(together)).toBe(true);
    const over = applyAction(s, "flirt:talk:peer:over");
    expect(Object.keys(socialOptions(over, "peer")).join()).not.toMatch(
      /flirt/,
    );
  });

  it("fades when nothing happens, and grows with a close partner", async () => {
    const s = grown(2);
    sparked(s);
    flirtYear(s);
    expect(s.sparks![0]).toMatchObject({ love: 17, lust: 72 });
    s.dating = true;
    s.people.peer.closeness = s.people.peer.trust = 90;
    flirtYear(s);
    expect(s.sparks![0].love).toBe(25);
  });

  it("puts a relationship at risk when it’s somebody else", async () => {
    const s = grown(2, { dating: true });
    s.sparks = [{ id: "friend", love: 10, lust: 80, nights: 0 }];
    s.choice = {
      title: "x",
      text: "x",
      options: { "flirt:night:friend": "x" },
    };
    const used = applyAction(
      { ...s, used: ["baby:check"] },
      "flirt:night:friend",
    );
    expect(used.lovers!.risk).toBe(22);
  });

  it("rejects broken records and accepts lives from before", async () => {
    const s = grown(2);
    expect(await validLife(s)).toBe(true);
    for (const bad of [
      [{ id: "friend", love: 101, lust: 0, nights: 0 }],
      [{ id: "friend", love: 1, lust: 0.5, nights: 0 }],
      [null],
    ])
      expect(await validLife({ ...s, sparks: bad as never })).toBe(false);
  });
});
