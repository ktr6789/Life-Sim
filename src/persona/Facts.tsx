import type { Life } from "../life";
import type { Contact } from "../relationships/shared";
import { genderOf, personWord } from "./gender";
import { birthdayOf, family, found, quirkOf, tastesOf, thing } from "./tastes";

const list = (words: string[]) =>
  words.length < 2
    ? words.join("")
    : words.slice(0, -1).join(", ") + " and " + words.at(-1);
// A line under somebody you can’t sit down and get to know from here.
export function Sketch({
  life,
  name,
  age,
}: {
  life: Life;
  name: string;
  age: number;
}) {
  const word = personWord(genderOf(life, name), age);
  if (age < 3) return <p className="sketch">{word}</p>;
  const { likes, dislikes } = tastesOf(life, name);
  return (
    <p className="sketch">
      {word} · Likes {list(likes.slice(0, 2).map(thing))} · Can’t stand{" "}
      {thing(dislikes[0])}
    </p>
  );
}
export function Facts({
  life,
  id,
  age,
  gone,
}: {
  life: Life;
  id: Contact;
  age?: number;
  gone?: boolean;
}) {
  const { name } = life.people[id];
  const g = genderOf(life, name);
  const { likes, dislikes, left } = found(life, name, family(id));
  const facts = [
    ["Gender", g === "x" ? "Non-binary" : g === "f" ? "Female" : "Male"],
    ...(age !== undefined && !gone ? [["Age", String(age)]] : []),
    ["Birthday", birthdayOf(life, name)],
  ];
  return (
    <section className="about-them">
      <dl>
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <p className="quirk">{quirkOf(life, name)}</p>
      {likes.length > 0 && (
        <p className="tastes likes">
          <b>Likes</b>
          {likes.map((x) => (
            <span key={x}>{thing(x)}</span>
          ))}
        </p>
      )}
      {dislikes.length > 0 && (
        <p className="tastes dislikes">
          <b>Can’t stand</b>
          {dislikes.map((x) => (
            <span key={x}>{thing(x)}</span>
          ))}
        </p>
      )}
      {left > 0 && !gone && (
        <small>
          {left} {left === 1 ? "thing" : "things"} left to find out. Spend time
          together or try a present.
        </small>
      )}
    </section>
  );
}
