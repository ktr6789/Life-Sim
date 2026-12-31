import { useEffect, useRef, useState } from "react";
import type { Life } from "../life";

const watched = [
  ["mood", "Mood"],
  ["skill", "Skills"],
  ["fitness", "Fitness"],
  ["cash", ""],
] as const;
type Change = { text: string; up: boolean };
// What the last thing you did did to you. The numbers are all in your profile, so
// these are only decoration: hidden from screen readers, and gone in a moment.
export function Changes({ life }: { life: Life }) {
  const before = useRef(life);
  const [shown, show] = useState<{ key: number; list: Change[] }>();
  useEffect(() => {
    const was = before.current;
    before.current = life;
    // A different life, or a birthday that moved everything at once.
    if (was === life || was.seed !== life.seed || life.age - was.age > 1)
      return;
    const list = watched.flatMap(([key, label]) => {
      const by = Math.round(life[key] - was[key]);
      if (!by || (key === "fitness" && by === -1)) return [];
      const size = Math.abs(by).toLocaleString("en-US");
      return [
        {
          up: by > 0,
          text:
            (by > 0 ? "+" : "−") +
            (key === "cash" ? "$" + size : size + " " + label.toLowerCase()),
        },
      ];
    });
    if (!list.length) return;
    show({ key: Date.now(), list });
    const timer = setTimeout(() => show(undefined), 2600);
    return () => clearTimeout(timer);
  }, [life]);
  return shown ? (
    <div className="changes" key={shown.key} aria-hidden="true">
      {shown.list.map(({ text, up }) => (
        // Written by the stylesheet, so nothing that reads the page reads it twice.
        <i key={text} className={up ? "up" : "down"} data-text={text} />
      ))}
    </div>
  ) : null;
}
