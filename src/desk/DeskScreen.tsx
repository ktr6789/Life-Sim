import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { Life } from "../life";
import { Face } from "../look/Face";
import { Glyph } from "../look/Glyph";
import { Label, Prose } from "../look/Label";
import { menuPicture } from "../look/menuPictures";
import { money } from "../relationships/shared";
import { pagesOf } from ".";
import type { Block, Deed, Desk } from "./types";

// Two years is the least you can draw a line between.
function Chart({
  life,
  title,
  name,
  cash,
}: {
  life: Life;
  title: string;
  name: string;
  cash?: boolean;
}) {
  const c = life.charts?.[name];
  if (!c || c.points.length < 2) return null;
  const show = (n: number) => (cash ? money(n) : String(n));
  const top = Math.max(...c.points);
  const low = Math.min(...c.points, cash ? 0 : top);
  const x = (i: number) => (i / (c.points.length - 1)) * 300;
  const y = (n: number) => 86 - ((n - low) / (top - low || 1)) * 78;
  const line = c.points.map((n, i) => `${x(i)},${y(n)}`).join(" ");
  const best = c.points.indexOf(top);
  return (
    <figure className="chart">
      <figcaption>
        {title}
        <small>
          Best {show(top)} at {c.from + best}. Now {show(c.points.at(-1)!)}.
        </small>
      </figcaption>
      <svg viewBox="0 0 300 92" preserveAspectRatio="none" aria-hidden="true">
        <polygon points={`0,92 ${line} 300,92`} />
        <polyline points={line} />
      </svg>
      <div aria-hidden="true">
        <span>{c.from}</span>
        <span>{life.age}</span>
      </div>
    </figure>
  );
}
export function DeskScreen({
  life: s,
  desks,
  desk,
  pick,
  play,
  decide,
  say,
  news,
}: {
  life: Life;
  desks: Desk[];
  desk: Desk;
  pick: (id: string) => void;
  play: (steps: string[]) => void;
  decide: () => void;
  say: (text: string) => string;
  // What your last move here did.
  news: string[];
}) {
  const [name, setName] = useState("");
  const pages = pagesOf(desk, s);
  const page = pages.find((p) => p.name === name) ?? pages[0];
  const row = ({ steps, label }: Deed) => {
    const id = steps.at(-1)!;
    const art = menuPicture(id, label);
    const text = say(label);
    return (
      <button
        className={art ? "row pictured" : "row"}
        key={id}
        aria-label={text}
        onClick={() => play(steps)}
      >
        <Glyph name={art} />
        <span>
          <Label text={text} />
        </span>
        <ArrowRight size={17} />
      </button>
    );
  };
  const draw = (b: Block, i: number) => {
    if (b.kind === "figures")
      return (
        <dl className="figures" key={i}>
          {b.items.map(([label, value, down]) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd className={down ? "down" : undefined}>{value}</dd>
            </div>
          ))}
        </dl>
      );
    if (b.kind === "bars")
      return (
        <section className="card" key={i}>
          {b.title && <h4>{b.title}</h4>}
          {b.items.map(({ label, value, note, bad }) => (
            <div className={bad ? "gauge bad" : "gauge"} key={label}>
              <span>{label}</span>
              <b>{value}</b>
              <i>
                <i style={{ width: value + "%" }} />
              </i>
              {note && <small>{note}</small>}
            </div>
          ))}
        </section>
      );
    if (b.kind === "say")
      return (
        <section className={b.title ? "card urgent" : "desk-say"} key={i}>
          {b.title && <h4>{b.title}</h4>}
          <Prose text={say(b.text)} />
        </section>
      );
    if (b.kind === "people")
      return (
        <section className="card" key={i}>
          {b.title && <h4>{b.title}</h4>}
          {b.items.map((p) => (
            <div className="staff" key={p.role + p.name}>
              <Face
                life={s}
                name={p.name}
                age={p.age ?? 45}
                warmth={p.warmth}
              />
              <span>
                <b>{p.name}</b>
                <small>{p.role}</small>
                {p.note && <small>{say(p.note)}</small>}
                {p.warmth !== undefined && (
                  <span className="close-bar" aria-hidden="true">
                    <i style={{ width: p.warmth + "%" }} />
                  </span>
                )}
              </span>
            </div>
          ))}
        </section>
      );
    if (b.kind === "goals") {
      const left = b.items.filter(([, now, need]) => now < need);
      return (
        <section className="card" key={i}>
          <h4>
            Goals{" "}
            <small>
              {b.items.length - left.length} of {b.items.length} done
            </small>
          </h4>
          {left.slice(0, 3).map(([text, now, need]) => (
            <div className="gauge" key={text}>
              <span>{text}</span>
              {need > 1 && (
                <b>
                  {Math.max(0, now).toLocaleString("en-US")}/
                  {need.toLocaleString("en-US")}
                </b>
              )}
              <i>
                <i
                  style={{
                    width: Math.max(0, Math.min(100, (now / need) * 100)) + "%",
                  }}
                />
              </i>
            </div>
          ))}
          {!left.length && <p>You’ve done the lot. Now enjoy it.</p>}
        </section>
      );
    }
    if (b.kind === "chart")
      return (
        <Chart key={i} life={s} title={b.title} name={b.key} cash={b.money} />
      );
    return (
      <section className="desk-deeds" key={i}>
        {b.title && <h4>{b.title}</h4>}
        {b.deeds.map(row)}
        {!b.deeds.length && <p>{b.none}</p>}
      </section>
    );
  };
  return (
    <>
      {desks.length > 1 && (
        <div className="desk-switch" role="group" aria-label="What you run">
          {desks.map((d) => (
            <button
              key={d.id}
              aria-pressed={d.id === desk.id}
              onClick={() => pick(d.id)}
            >
              {d.tab}
            </button>
          ))}
        </div>
      )}
      {news.length > 0 && (
        <section className="contact-update" role="status">
          {news.map((line) => (
            <p key={line}>{say(line)}</p>
          ))}
        </section>
      )}
      {s.choice && (
        <section className="decision">
          <strong>{say(s.choice.title)}</strong>
          <button onClick={decide}>
            Decide <ArrowRight size={17} />
          </button>
        </section>
      )}
      {pages.length > 1 && (
        <div className="desk-tabs" role="group" aria-label={desk.title(s)}>
          {pages.map((p) => (
            <button
              key={p.name}
              aria-pressed={p === page}
              onClick={() => setName(p.name)}
            >
              {p.name}
            </button>
          ))}
        </div>
      )}
      <div className="desk-page">{page?.blocks.map(draw)}</div>
    </>
  );
}
