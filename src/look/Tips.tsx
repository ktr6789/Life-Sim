import { useEffect, useRef, useState } from "react";
import type { Life } from "../life";
import { nextTip, stopTips, tipSeen, type TipId } from "./tipList";

// One line at a time during a first life, about whatever is on the screen.
export function Tips({ life }: { life: Life }) {
  const [, redraw] = useState(0);
  const shown = useRef<TipId | null>(null);
  const tip = nextTip(life);
  const id = tip?.id ?? null;
  // Doing what a tip describes counts as reading it.
  useEffect(() => {
    if (shown.current && shown.current !== id) tipSeen(shown.current);
    shown.current = id;
  }, [id]);
  if (!tip) return null;
  return (
    <section className="tip" aria-label="Tip">
      <p role="status">{tip.text}</p>
      <div>
        <button
          onClick={() => {
            tipSeen(tip.id);
            redraw((n) => n + 1);
          }}
        >
          Got it
        </button>
        <button
          onClick={() => {
            stopTips();
            redraw((n) => n + 1);
          }}
        >
          No more tips
        </button>
      </div>
    </section>
  );
}
