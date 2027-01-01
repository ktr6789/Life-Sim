import { expect, it } from "vitest";
import { act, actions, start, type Life } from "../src/life";
import { carries, genderOf } from "../src/persona/gender";
import { cast, subject, voice } from "../src/persona/pronouns";
import { found, giftPlan, tastesOf } from "../src/persona/tastes";
import { connectionActions, available } from "../src/relationships/connections";
import { warning } from "../src/relationships/pregnancy";
import { exportBackup, readBackup } from "../src/save";

const people = new Map([
  ["Maya", "f"],
  ["Leo", "m"],
  ["Ren", "m"],
  ["Robin", "x"],
] as const);
const say = voice(people);
const save = async (s: Life) =>
  readBackup(new File([await exportBackup(s)], "p.json"));

it("says she or he for one named person, and fixes the verb", () => {
  for (const [was, is] of [
    ["Maya laughed until they cried.", "Maya laughed until she cried."],
    ["You told Leo. They were fine.", "You told Leo. He was fine."],
    [
      "“I want it,” says Leo. They mean it.",
      "“I want it,” says Leo. He means it.",
    ],
    ["Maya is late. They don’t ring.", "Maya is late. She doesn’t ring."],
    ["Leo stops. They’ve lost their keys.", "Leo stops. He’s lost his keys."],
    [
      "You drove Maya home and thanked them.",
      "You drove Maya home and thanked her.",
    ],
    ["Leo made it themselves.", "Leo made it himself."],
    ["Leo rang. Do they know?", "Leo rang. Does he know?"],
    ["Leo sat down. Did they know?", "Leo sat down. Did he know?"],
    [
      "Maya waits. They laugh and go home.",
      "Maya waits. She laughs and goes home.",
    ],
  ])
    expect(say(was)).toBe(is);
});
it("leaves groups, strangers, things and quotations alone", () => {
  for (const text of [
    "Maya and Leo waved. They were late.",
    "The neighbours rang. They want their ladder.",
    "Leo has married Maya. They met when Leo reversed into them.",
    "Ren’s hands are cold and he put them in your pocket.",
    "You helped Maya look for the keys. They were in the door.",
    "Maya met the students. They all clapped.",
    "Leo said, “They’re closing.”",
    "Maya Quist rings. They’re printing in the morning.",
    "Robin waved. They were late.",
    "This is the one Leo told you about. They’ve ordered a railway.",
    "Nobody rang. They never do.",
  ])
    expect(say(text)).toBe(text);
});
it("makes the buttons agree with the person the choice is about", () => {
  const who = subject("Maya is at the door.", people);
  expect(say("Ask them in", who)).toBe("Ask her in");
  expect(subject("Maya and Leo are at the door.", people)).toBe(null);
  expect(subject("Robin is at the door.", people)).toBe(null);
});
it("knows the people the stories bring, and puts your own first", () => {
  const s = start(9, "Wren", 18);
  const line = "Silas Grenfell buys what’s next to what they’ve got.";
  expect(voice(cast(s))(line)).toBe(line.replace("they’ve", "he’s"));
  s.people.friend.name = "Silas";
  s.genders = { Silas: "f" };
  expect(voice(cast(s))("Silas waved. They were late.")).toBe(
    "Silas waved. She was late.",
  );
});
it("keeps gender through school, a save and the next generation", async () => {
  const s: Life = { ...start(9, "Wren"), gender: "f", into: "m" };
  expect((await save(s)).gender).toBe("f");
  expect(act(s, "skipSchool")).toMatchObject({ gender: "f", into: "m" });
  expect(genderOf(s, s.people.mum.name)).toBe("f");
  expect(genderOf(s, s.people.dad.name)).toBe("m");
  expect(genderOf(s, s.people.peer.name)).toBe("m");
  await expect(save({ ...s, gender: "z" as "f" })).rejects.toThrow();
  const grown: Life = {
    ...start(9, "Wren", 18),
    into: "m",
    age: 20,
    choice: null,
  };
  expect(connectionActions(grown).introductions).toBeTruthy();
  expect(available(grown).map((p) => p.name)).not.toContain("Mina");
});
it("only lets somebody who could be pregnant be pregnant", () => {
  const s: Life = { ...start(9, "Wren", 18), age: 25, dating: true };
  const peer = s.people.peer.name;
  const as = (gender: "f" | "m", into: "f" | "m") =>
    carries({ ...s, gender, into }, peer);
  expect(as("f", "m")).toBe("you");
  expect(as("m", "f")).toBe("them");
  expect(as("f", "f")).toBe("nobody");
  expect(as("m", "m")).toBe("nobody");
  expect(carries(s, peer)).toBe(null);
  for (let seed = 1; seed < 40; seed++)
    expect(warning({ ...s, seed, gender: "m", into: "m" }, "partner")).toBe("");
});
it("finds out what people like, and gives a present", async () => {
  let s = act(start(9, "Wren", 18), "food");
  const { name } = s.people.friend;
  const { likes, dislikes } = tastesOf(s, name);
  expect(new Set([...likes, ...dislikes]).size).toBe(5);
  expect(found(s, name).left).toBe(5);
  const shelf = Object.keys(giftPlan(s, "friend").options);
  const liked = shelf.find((id) => likes.some((x) => id.endsWith(":" + x)))!;
  expect(actions(s)["gift:friend"]).toBeTruthy();
  s = act(s, "gift:friend");
  expect(act(s, "gift:back").choice).toBe(null);
  const after = act(s, liked);
  expect(after.people.friend.closeness).toBe(s.people.friend.closeness + 12);
  expect(after.cash).toBe(s.cash - 30);
  expect(found(after, name).likes).toHaveLength(1);
  expect(actions(after)["gift:friend"]).toBeUndefined();
  expect((await save(after)).tastes).toEqual(after.tastes);
  expect(actions({ ...s, choice: null, cash: 5 })["gift:friend"]).toBe(
    undefined,
  );
  const visited = act({ ...s, choice: null }, "visit");
  expect(found(visited, name).left).toBe(4);
});
