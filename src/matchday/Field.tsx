import type { CSSProperties } from "react";
import { stand, type Frame } from "./frames";
import {
  goal,
  high,
  wide,
  type Pick,
  type Scene,
  type Spot,
  type Sport,
} from "./types";

// A pitch or a court with everybody on it as a dot. It’s only a picture of what the words say,
// so screen readers skip it.
function Grass() {
  return (
    <>
      <rect width={wide} height={high} className="turf" />
      {[0, 2, 4, 6].map((i) => (
        <rect key={i} x={i * 15} width={15} height={high} className="stripe" />
      ))}
      <g className="lines">
        <rect x={1} y={1} width={103} height={66} />
        <path d="M52.5 1V67" />
        <circle cx={52.5} cy={34} r={9} />
        <path d="M1 14H17.5V54H1M1 25H6.5V43H1M17.5 27A9 9 0 0 1 17.5 41" />
        <path d="M104 14H87.5V54H104M104 25H98.5V43H104M87.5 27A9 9 0 0 0 87.5 41" />
      </g>
      <path className="net" d="M104 30V38M1 30V38" />
    </>
  );
}
function Wood() {
  return (
    <>
      <rect width={wide} height={high} className="wood" />
      {[1, 2, 3, 4, 5, 6, 7].map((i) => (
        <path key={i} className="plank" d={`M0 ${i * 8.5}H${wide}`} />
      ))}
      <rect x={77} y={23} width={27} height={22} className="key" />
      <g className="lines">
        <rect x={1} y={1} width={103} height={66} />
        <rect x={77} y={23} width={27} height={22} />
        <path d="M77 26A8 8 0 0 0 77 42" />
        <path d="M104 5H92A31 31 0 0 0 92 63H104" />
        <path d="M1 25A9 9 0 0 1 1 43" />
      </g>
      <path className="net" d="M100 29V39" />
      <circle className="rim" cx={96} cy={34} r={2.4} />
    </>
  );
}
const at = ([x, y]: Spot, ms: number): CSSProperties => ({
  transform: `translate(${x}px, ${y}px)`,
  transitionDuration: ms + "ms",
});
function aim(sport: Sport, scene: Scene, pick: Pick): Spot {
  if (pick.kind === "pass") return scene.mates[pick.mate ?? 0];
  return pick.kind === "shoot" && sport === "basketball"
    ? goal.basketball
    : pick.to;
}
// Leans in on a football moment, when it all happens at one end.
const zoom = 1.5;
function camera(sport: Sport, scene?: Scene) {
  const whole = "translate(0px, 0px) scale(1)";
  if (!scene || sport !== "football") return whole;
  const spots = [
    scene.you,
    ...scene.picks.map((pick) => aim(sport, scene, pick)),
  ];
  const xs = spots.map(([x]) => x);
  const ys = spots.map(([, y]) => y);
  const room = wide - wide / zoom;
  const left =
    Math.min(...xs) >= room + 4
      ? room
      : Math.max(...xs) <= wide - room - 4
        ? 0
        : -1;
  if (left < 0) return whole;
  const middle = (Math.min(...ys) + Math.max(...ys)) / 2;
  const top = Math.min(
    high - high / zoom,
    Math.max(0, middle - high / zoom / 2),
  );
  return `translate(${-left * zoom}px, ${-top * zoom}px) scale(${zoom})`;
}
// Numbers sit at different points along each arrow, so two shots at one goal don’t collide.
const along = [0.5, 0.62, 0.42];
export function Field({
  sport,
  frame,
  scene,
  near,
  hot,
}: {
  sport: Sport;
  frame: Frame;
  // What you can do, when it’s your turn to decide.
  scene?: Scene;
  // The scene to lean in on.
  near?: Scene;
  hot?: number;
}) {
  const from = scene && stand(sport, scene).frame.you;
  return (
    <svg
      className={"field " + sport}
      viewBox={`0 0 ${wide} ${high}`}
      aria-hidden="true"
    >
      <g className="camera" style={{ transform: camera(sport, near) }}>
        {sport === "football" ? <Grass /> : <Wood />}
        {frame.them.map((spot, i) => (
          <rect
            key={"t" + i}
            className="them"
            x={-1.7}
            y={-1.7}
            width={3.4}
            height={3.4}
            rx={0.7}
            style={at(spot, frame.ms)}
          />
        ))}
        {frame.us.map((spot, i) => (
          <circle
            key={"u" + i}
            className="us"
            r={1.9}
            style={at(spot, frame.ms)}
          />
        ))}
        <g className="me" style={at(frame.you, frame.ms)}>
          <circle className="halo" r={3.7} />
          <circle r={2.3} />
        </g>
        {scene &&
          from &&
          scene.picks.map((pick, i) => {
            const to = aim(sport, scene, pick);
            const long = Math.hypot(to[0] - from[0], to[1] - from[1]) || 1;
            // On a short one the number goes past the end, clear of everybody.
            const share = long < 15 ? 1 + 5.5 / long : along[i];
            const x = Math.min(101, from[0] + (to[0] - from[0]) * share);
            const y = from[1] + (to[1] - from[1]) * share;
            return (
              <g
                key={i}
                className={
                  "aim" + (hot === i ? " hot" : hot === undefined ? "" : " dim")
                }
              >
                <path
                  className={
                    pick.kind === "carry" || pick.kind === "stop"
                      ? "run"
                      : undefined
                  }
                  d={`M${from[0]} ${from[1]}L${to[0]} ${to[1]}`}
                />
                <circle cx={to[0]} cy={to[1]} r={1} />
                <g transform={`translate(${x} ${y})`}>
                  <circle className="spot" r={2.9} />
                  <text y={1.45}>{i + 1}</text>
                </g>
              </g>
            );
          })}
        <circle className="ball" r={1.15} style={at(frame.ball, frame.ms)} />
        {frame.mark && (
          <circle
            className={"flash " + frame.mark}
            cx={frame.ball[0]}
            cy={frame.ball[1]}
            r={6}
          />
        )}
      </g>
    </svg>
  );
}
