import { expect, it } from "vitest";
import { act, actions, start } from "../src/life";
import { about } from "../src/look/about";
import { drawn } from "../src/look/Glyph";
import { menuPicture, menus } from "../src/look/menuPictures";
import { sumClass } from "../src/look/Label";
import { kindOf, pieces, split } from "../src/look/parts";
import { kindsOf, money } from "../src/look/Words";
import { contacts } from "../src/relationships/shared";
import { mixStories } from "../src/storyMix";

const whole = (label: string) => {
  const { name, rest } = split(label);
  return name + rest.map((part) => part.join + part.text).join("");
};
const together = (text: string) =>
  pieces(text)
    .map((piece) =>
      "say" in piece
        ? piece.say
        : piece.facts.map((f) => f.label + f.join + f.value + f.end).join(""),
    )
    .join("");

it("pulls an option apart into a name, a detail and tags", () => {
  expect(split("Climb the tower · Bring rope · $60 · 20 energy")).toEqual({
    name: "Climb the tower",
    rest: [
      { text: "Bring rope", join: " · " },
      { text: "$60", tag: "cost", join: " · " },
      { text: "20 energy", tag: "energy", join: " · " },
    ],
  });
  expect(split("Post it · reach +9, strain +16").rest).toEqual([
    { text: "reach +9", tag: "gain", join: " · " },
    { text: "strain +16", tag: "loss", join: ", " },
  ]);
});
it("knows when more, or a monthly sum, is bad news", () => {
  expect(kindOf("damage +1 or +2 if you lose")).toBe("loss");
  expect(kindOf("−2 damage")).toBe("gain");
  expect(kindOf("$80/mo to keep")).toBe("cost");
  expect(kindOf("$3,100/mo")).toBe("gain");
});
it("never loses or changes a word, in anything a life can say", () => {
  for (const seed of [3, 91, 700]) {
    let s = act(mixStories(start(seed, "Jo", 18)), "food");
    for (let i = 0; i < 240 && s.age < 70; i++) {
      const options = s.choice?.options ?? {};
      const list = Object.keys(options);
      if (s.choice) expect(together(s.choice.text)).toBe(s.choice.text);
      const open = actions(s);
      for (const label of [...Object.values(options), ...Object.values(open)])
        expect(whole(label)).toBe(label);
      for (const id of contacts) expect(about(s, id)).not.toMatch(/undefined/);
      const ids = Object.keys(open).filter((id) => id !== "age");
      const next = list.length
        ? act(s, list[(i + seed) % list.length])
        : i % 2 && ids.length
          ? act(s, ids[(i * 13) % ids.length])
          : act(s, "age");
      s = next === s ? act({ ...s, choice: null }, "age") : next;
    }
  }
});
it("has a drawing for every picture in a menu", () => {
  for (const name of Object.values(menus).flatMap(Object.values))
    expect(drawn(name), name).toBe(true);
  expect(menuPicture("pet:dog")).toBe("dog");
  expect(menuPicture("pet:later")).toBeUndefined();
  expect(menuPicture("market:see:coffee", "Think again")).toBeUndefined();
});
it("colours names by who they are, and savings as a gain", () => {
  const s = act(start(42, "Jo", 18), "food");
  const kinds = kindsOf({ ...s, dating: true });
  expect(kinds[s.people.mum.name]).toBe("kin");
  expect(kinds[s.people.friend.name]).toBe("pal");
  expect(kinds[s.people.peer.name]).toBe("love");
  expect(money("You put away $17,376 once everything was paid.")).toBe(
    "sum up",
  );
});
it("breaks a long read into short paragraphs without cutting anybody off", () => {
  const short = "The ceiling leaks. The tray is full.";
  expect(pieces(short)).toEqual([{ say: short }]);
  const plain = "The rain came in again and nobody had a bucket. ".repeat(12);
  const parts = pieces(plain);
  expect(parts.length).toBeGreaterThan(2);
  for (const part of parts)
    expect("say" in part && part.say.split(" ").length).toBeLessThan(50);
  expect(together(plain)).toBe(plain);
  const speech = "“" + "I saw the van. It was blue. ".repeat(12) + "So there.”";
  expect(pieces(speech)).toEqual([{ say: speech }]);
});
it("colours money by whole words, so rental income isn’t a bill", () => {
  expect(sumClass("Net rental income", "$400/mo")).toBe("sum up");
  expect(sumClass("Rent", "$400/mo")).toBe("sum down");
  expect(sumClass("Debts", "$400")).toBe("sum down");
  expect(sumClass("Income", "-$400")).toBe("sum down");
  expect(sumClass("Coffee", "$4")).toBe("sum");
});
