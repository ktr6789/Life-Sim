import { useId, type ReactNode } from "react";
import { Glyph } from "./Glyph";

type Option = { id: string; label: string; picture?: string; note?: string };
// One answer out of a few, all on show. With pictures they’re cards, without they’re a strip.
export function Choices({
  legend,
  options,
  value,
  pick,
  help,
}: {
  legend: string;
  options: readonly Option[];
  value: string;
  pick: (id: string) => void;
  help?: ReactNode;
}) {
  const name = useId();
  const cards = options.some((o) => o.picture);
  return (
    <fieldset className={cards ? "choices cards" : "choices"}>
      <legend>{legend}</legend>
      {options.map((o) => (
        <label key={o.id}>
          <input
            type="radio"
            name={name}
            value={o.id}
            checked={value === o.id}
            onChange={() => pick(o.id)}
          />
          <Glyph name={o.picture} />
          <span>
            {o.label}
            {o.note && <small>{o.note}</small>}
          </span>
        </label>
      ))}
      {help && <small className="help">{help}</small>}
    </fieldset>
  );
}
