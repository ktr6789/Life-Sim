import { pieces, split } from "./parts";

// The dots stay in the page for screen readers and for copying. They just aren’t drawn.
const Unseen = ({ text }: { text: string }) => (
  <span className="hidden">{text}</span>
);
export function Label({ text }: { text: string }) {
  const { name, rest } = split(text);
  return (
    <span className="label">
      <span className="label-name">{name}</span>
      {rest.map(({ text: part, tag, join }, i) => (
        <span className={tag ? "tag " + tag : "label-more"} key={i}>
          <Unseen text={join} />
          {part}
        </span>
      ))}
    </span>
  );
}
export function Prose({ text }: { text: string }) {
  return (
    <div className="prose">
      {pieces(text).map((piece, i) =>
        "say" in piece ? (
          <p key={i}>{piece.say}</p>
        ) : (
          <p className="facts" key={i}>
            {piece.facts.map(({ label, value, join, end }, j) => (
              <span className="fact" key={j}>
                {label && <span className="fact-name">{label}</span>}
                <Unseen text={join} />
                <b>{value}</b>
                <Unseen text={end} />
              </span>
            ))}
          </p>
        ),
      )}
    </div>
  );
}
