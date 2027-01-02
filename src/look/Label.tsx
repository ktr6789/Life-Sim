import { kindOf, pieces, split } from "./parts";
import { Cash } from "./Words";

// The dots stay in the page for screen readers and for copying. They just aren’t drawn.
const Unseen = ({ text }: { text: string }) => (
  <span className="hidden">{text}</span>
);
export function Label({ text }: { text: string }) {
  const { name, rest } = split(text);
  return (
    <span className="label">
      <span className="label-name">
        <Cash text={name} />
      </span>
      {rest.map(({ text: part, tag, join }, i) => (
        <span className={tag ? "tag " + tag : "label-more"} key={i}>
          <Unseen text={join} />
          {tag ? part : <Cash text={part} />}
        </span>
      ))}
    </span>
  );
}
// Whole words, so that “rental income” and “free” aren’t money going out.
const goesOut =
  /\b(owe[sd]?|owing|debts?|costs?|rent(?! income)|bills?|fees?|loans?|spent|repay\w*|premiums?|tax(es)?)\b/i;
export const sumClass = (label: string, value: string) =>
  !/\$\d/.test(value)
    ? undefined
    : /^-/.test(value) || goesOut.test(value + " " + label)
      ? "sum down"
      : kindOf(value) === "gain" ||
          /earn|pay|income|profit|prize|wage/i.test(label)
        ? "sum up"
        : "sum";
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {pieces(text).map((piece, i) =>
        "say" in piece ? (
          <p key={i}>
            {piece.say.split(/(?<=[.!?]”?\s)/).map((line, j) => (
              <Cash key={j} text={line} />
            ))}
          </p>
        ) : (
          <p className="facts" key={i}>
            {piece.facts.map(({ label, value, join, end }, j) => (
              <span className="fact" key={j}>
                {label && <span className="fact-name">{label}</span>}
                <Unseen text={join} />
                <b className={sumClass(label, value)}>{value}</b>
                <Unseen text={end} />
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
