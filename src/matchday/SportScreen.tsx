import { useEffect, useRef, useState, type ReactNode } from "react";
import type { Choice, Life } from "../life";
import { play as sound } from "../look/sound";
import { Label, Prose } from "../look/Label";
import { plays } from "../basketball";
import { cupScene } from "./cup";
import { Card, Career, SeasonSoFar } from "./Card";
import { clockText, outcome, sceneOf, score, type Live } from "./engine";
import { Field } from "./Field";
import { replay, rest, stand, type Frame } from "./frames";
import type { Scene, Sport } from "./types";

const backs = ["side:back", "kick:back", "hoop:back"];
// Closing a sports page puts it down instead of leaving a decision open behind you.
export const wayOut = (c: Choice | null | undefined) =>
  c ? backs.find((id) => Object.hasOwn(c.options, id)) : undefined;
export function sportOf(c: Choice): Sport | undefined {
  const ids = Object.keys(c.options);
  if (ids.some((id) => id.startsWith("hoop:"))) return "basketball";
  if (ids.some((id) => id.startsWith("kick:"))) return "football";
  const mine = ids.find((id) => /^side:(football|basketball)/.test(id));
  return mine?.split(":")[1] as Sport | undefined;
}
const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

export function SportScreen({
  life: s,
  choice: c,
  play,
  buttons,
}: {
  life: Life;
  choice: Choice;
  play: (id: string) => void;
  buttons: (keys: string[]) => ReactNode;
}) {
  const sport = sportOf(c)!;
  const ids = Object.keys(c.options);
  const cup =
    ids.includes("hoop:shoot") ||
    (!!s.basketball?.last && c.title === "Cup results");
  const live = cup
    ? undefined
    : ids.some((id) => id.startsWith("kick:")) && s.football?.age === s.age
      ? s.football.live
      : s.sides?.[sport]?.season?.age === s.age
        ? s.sides[sport]!.season!.live
        : undefined;
  const moment = ids.filter((id) => /:do:\d$/.test(id));
  const season =
    ids.some((id) => /:(play|next|finish)$/.test(id)) ||
    c.title === "Season complete";
  if (cup) {
    const b = s.basketball!;
    const on = ids.includes("hoop:shoot");
    return (
      <Match
        stamp={`cup${s.age}:${b.games.length}`}
        sport="basketball"
        scene={on ? cupScene(s) : undefined}
        frames={
          b.last
            ? () =>
                replay("basketball", {
                  scene: "cup" + b.last!.read,
                  pick: plays.indexOf(b.last!.play),
                  ok: !!b.games.at(-1)?.won,
                })
            : undefined
        }
        text={<Prose text={c.text} />}
        picks={on ? ["hoop:shoot", "hoop:pass", "hoop:drive"] : []}
        labels={c.options}
        play={play}
        good={b.games.at(-1)?.won}
        rest={buttons(ids.filter((id) => !plays.includes(id.slice(5))))}
      />
    );
  }
  if (live && (moment.length || season)) {
    const said = outcome(live);
    return (
      <Match
        stamp={`${live.key}:${live.at}:${live.scene}`}
        sport={sport}
        live={live}
        scene={sceneOf(live)}
        frames={live.last ? () => replay(sport, live.last!) : undefined}
        said={said}
        good={live.last?.ok}
        text={
          moment.length ? (
            <p>{sceneOf(live).say}</p>
          ) : (
            <Prose text={said ? c.text.replace(said, "").trim() : c.text} />
          )
        }
        picks={moment}
        labels={c.options}
        play={play}
        after={
          moment.length ? undefined : <SeasonSoFar life={s} sport={sport} />
        }
        rest={buttons(
          ids.filter(
            (id) =>
              !moment.includes(id) && !(moment.length && backs.includes(id)),
          ),
        )}
      />
    );
  }
  return (
    <>
      <Prose text={c.text} />
      {season ? (
        <SeasonSoFar life={s} sport={sport} />
      ) : (
        <Card life={s} sport={sport} />
      )}
      {buttons(ids)}
      {!season && <Career life={s} sport={sport} />}
    </>
  );
}
function Match({
  stamp,
  sport,
  live,
  scene,
  frames,
  said,
  good,
  text,
  picks,
  labels,
  play,
  after,
  rest: others,
}: {
  // Changes each time something happens.
  stamp: string;
  sport: Sport;
  live?: Live;
  scene?: Scene;
  frames?: () => Frame[];
  said?: string;
  good?: boolean;
  text: ReactNode;
  picks: string[];
  labels: Record<string, string>;
  play: (id: string) => void;
  after?: ReactNode;
  rest: ReactNode;
}) {
  const now = scene ? stand(sport, scene).frame : rest(sport);
  // What’s on the board until the ball has finished moving.
  const [board, setBoard] = useState({ stamp, live });
  const [frame, setFrame] = useState<Frame>();
  const [hot, setHot] = useState<number>();
  const list = useRef<HTMLDivElement>(null);
  const stop = useRef<() => void>(undefined);
  const moving = board.stamp !== stamp;
  const begun = useRef(stamp);
  useEffect(() => {
    if (begun.current === stamp) return;
    begun.current = stamp;
    setHot(undefined);
    const steps = frames && !still() ? frames() : [];
    const timers: ReturnType<typeof setTimeout>[] = [];
    const finish = () => {
      timers.forEach(clearTimeout);
      stop.current = undefined;
      setFrame(undefined);
      setBoard({ stamp, live });
      if (frames) void sound(good ? "good" : "bad");
      // The button you pressed has gone, so carry on from the new ones.
      requestAnimationFrame(() => {
        if (!document.activeElement?.closest("button"))
          list.current?.querySelector("button")?.focus({ preventScroll: true });
      });
    };
    let wait = 40;
    steps.forEach((step) => {
      timers.push(setTimeout(() => setFrame(step), wait));
      wait += step.ms + 110;
    });
    if (!steps.length) return finish();
    timers.push(setTimeout(finish, wait + 750));
    stop.current = finish;
  }, [stamp]);
  useEffect(() => () => stop.current?.(), []);
  const shown = moving ? board.live : live;
  // Watches the moment you’ve just played until it’s over.
  const from = board.live?.scene ? sceneOf(board.live) : undefined;
  const points = shown && score(shown);
  return (
    <div className={moving ? "matchday moving" : "matchday"}>
      {shown && points && (
        <div className="scoreboard">
          <span>{shown.club}</span>
          <b>
            {points[0]}–{points[1]}
          </b>
          <span>{shown.vs}</span>
          <small>
            {clockText(shown)}
            {shown.over && shown.rate && shown.count
              ? ` · You got ${(shown.rate / 10).toFixed(1)}`
              : ""}
          </small>
        </div>
      )}
      <div className="stage" onClick={() => stop.current?.()}>
        <Field
          sport={sport}
          frame={
            frame ??
            (moving && board.live?.scene
              ? stand(sport, sceneOf(board.live)).frame
              : now)
          }
          scene={moving ? undefined : scene}
          near={moving ? (from ?? scene) : scene}
          hot={hot}
        />
        {moving && !!frames && (
          <button className="skip-play" onClick={() => stop.current?.()}>
            Skip
          </button>
        )}
      </div>
      <p className="key-to" aria-hidden="true">
        <i className="k-me" /> You <i className="k-us" /> Your team{" "}
        <i className="k-them" /> Them
      </p>
      <div className="below">
        {said && (
          <p role="status" className={"said " + (good ? "good" : "bad")}>
            {moving && !frame?.mark ? "" : said}
          </p>
        )}
        {text}
        <div ref={list}>
          {picks.map((id, i) => (
            <button
              key={stamp + id}
              className="row pick"
              aria-label={labels[id]}
              onClick={() => play(id)}
              onPointerEnter={() => setHot(i)}
              onPointerLeave={() => setHot(undefined)}
              onFocus={() => setHot(i)}
              onBlur={() => setHot(undefined)}
            >
              <b aria-hidden="true">{i + 1}</b>
              <span>
                <Label text={labels[id]} />
              </span>
            </button>
          ))}
          {others}
          {after}
        </div>
        {live?.over && live.feed.length > 0 && (
          <details className="career">
            <summary>How it went</summary>
            {live.feed.map((line, i) => (
              <p key={i}>{line}</p>
            ))}
          </details>
        )}
      </div>
    </div>
  );
}
