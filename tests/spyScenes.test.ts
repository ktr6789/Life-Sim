import { it, expect } from "vitest";
import { act, start, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { readBackup, exportBackup } from "../src/save";
import { scenes } from "../src/spy/scenes";
import { context, present, spyBirthday } from "../src/spy/events";
import { queue, validSpy } from "../src/spy/state";
import { begin } from "../src/crime/state";
const life = () => {
  let s = act(mixStories(start(81, "Jo", 18)), "food");
  for (const id of ["home", "join:desk", "close"]) s = act(s, "spy:" + id);
  return s;
};
const resume = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "life.json"));
function clean(text: string) {
  expect(text.trim()).toBeTruthy();
  expect(text).not.toMatch(
    /undefined|NaN|null|  |^\s|\s$|^[,.’]|\b(?:says|asks) ,/,
  );
}
it("can answer every scene and resume before and after each answer", async () => {
  expect(Object.keys(scenes).length).toBeGreaterThanOrEqual(45);
  for (const [key, scene] of Object.entries(scenes)) {
    const s = life();
    s.cash = 50000;
    s.energy = 90;
    s.choice = present(s, key);
    clean(s.choice.title);
    clean(s.choice.text);
    const ids = Object.keys(s.choice.options);
    expect(ids.length, key).toBe(scene.answers.length);
    expect(
      Object.keys(present({ ...s, cash: -100, energy: 0 }, key).options).length,
      key,
    ).toBeGreaterThan(0);
    const broke = { ...s, cash: -100, energy: 0 };
    broke.choice = present(broke, key);
    const free = act(broke, Object.keys(broke.choice.options)[0]);
    expect(free.choice, key).toBeNull();
    expect(free.cash, key).toBeGreaterThanOrEqual(broke.cash);
    for (const id of ids) {
      clean(s.choice.options[id]);
      const before = await resume(s);
      const next = act(before, id);
      expect(next, id).not.toBe(before);
      expect(next.choice, id).toBeNull();
      clean(next.log.at(-1)!.text);
      expect((await resume(next)).spy, id).toEqual(next.spy);
    }
  }
});
it("distinguishes a partner who was told from one who found out, and lets either leave", async () => {
  const s = life();
  s.age = 30;
  s.dating = true;
  for (const told of [true, false]) {
    s.spy!.partner = { name: s.people.peer.name, told };
    const key = told ? "trusted" : "found";
    expect(scenes[key].when!(context(s))).toBe(true);
    expect(scenes[told ? "found" : "trusted"].when!(context(s))).toBe(false);
    const shown = present(s, key);
    const left = { ...s, dating: false, choice: shown };
    expect(scenes[key].when!(context(left))).toBe(false);
    const before = await resume(left);
    const next = act(before, Object.keys(shown.options)[0]);
    expect(next.choice).toBeNull();
    expect(next.people.peer.trust).toBe(s.people.peer.trust);
    clean(next.log.at(-1)!.text);
    clean(present(left, key).text);
  }
});
it("delivers overdue threads in order through a court case, departure, quiet years and a death", async () => {
  let s = life();
  s = act(act(act(s, "spy:home"), "spy:home:source0"), "spy:source0:ask");
  s = act(s, "spy:close");
  queue(s.spy!, "return", 24);
  s.spy!.sources[0].state = "dead";
  s.spy!.end = "resigned";
  s.age = 26;
  s.pace = "quiet";
  begin(s).case = { kind: "fraud", evidence: 50 };
  expect(spyBirthday(s)).toBeNull();
  delete s.crime!.case;
  s = await resume(s);
  s.choice = spyBirthday(s);
  expect(s.choice?.text).toContain("Brinna’s family");
  s = act(s, "spy:scene:ledger:0");
  s.age++;
  expect(spyBirthday(s)?.title).toBe("A clean mug");
  expect(s.spy!.history!.due.map((d) => d.key)).toEqual(["return", "stone"]);
  expect(validSpy(s)).toBe(true);
  s.spy!.history!.due[0].key = "invented";
  expect(validSpy(s)).toBe(false);
});
