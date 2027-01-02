import { scenesOf, type Live } from "./engine";
import { goal, type Scene, type Spot, type Sport } from "./types";

// Where everybody is, and where they go next. Nothing here changes the match.
export type Frame = {
  you: Spot;
  us: Spot[];
  them: Spot[];
  ball: Spot;
  // How long it takes to get here.
  ms: number;
  mark?: "in" | "out";
};
const shape: Record<Sport, { us: Spot[]; them: Spot[] }> = {
  football: {
    us: [
      [7, 34],
      [34, 12],
      [30, 27],
      [30, 42],
      [34, 56],
      [52, 18],
      [48, 34],
      [52, 50],
      [70, 12],
      [70, 56],
    ],
    them: [
      [101, 34],
      [88, 14],
      [92, 27],
      [92, 41],
      [88, 54],
      [76, 18],
      [72, 34],
      [76, 50],
      [56, 22],
      [56, 46],
      [44, 34],
    ],
  },
  basketball: {
    us: [
      [66, 12],
      [66, 56],
      [82, 20],
      [82, 50],
    ],
    them: [
      [70, 34],
      [74, 18],
      [74, 50],
      [88, 26],
      [88, 42],
    ],
  },
};
const gap = ([a, b]: Spot, [c, d]: Spot) => Math.hypot(a - c, b - d);
const towards = ([a, b]: Spot, [c, d]: Spot, share: number): Spot => [
  a + (c - a) * share,
  b + (d - b) * share,
];
// The scene says who matters. Everybody else keeps to their usual place, shuffled up or back.
function fill(named: Spot[], usual: Spot[], shift: number, keeper?: Spot) {
  const free = usual.map(([x, y], i): Spot => [
    i || usual.length < 10 ? Math.min(98, Math.max(6, x + shift)) : x,
    y,
  ]);
  const team: Spot[] = free.map((spot) => spot);
  const taken = new Set<number>(usual.length >= 10 ? [0] : []);
  if (keeper) team[0] = keeper;
  const slots = named.map((spot) => {
    let best = -1;
    for (let i = 0; i < free.length; i++)
      if (
        !taken.has(i) &&
        (best < 0 || gap(free[i], spot) < gap(free[best], spot))
      )
        best = i;
    taken.add(best);
    team[best] = spot;
    return best;
  });
  return { team, slots };
}
export function stand(sport: Sport, scene: Scene) {
  const ball = scene.ball ?? scene.you;
  const shift = sport === "football" ? (ball[0] - 70) * 0.35 : 0;
  if (scene.three)
    return {
      frame: {
        you: scene.you,
        us: scene.mates,
        them: scene.foes,
        ball: [scene.you[0] + 1.8, scene.you[1] + 1.2],
        ms: 600,
      } as Frame,
      mates: scene.mates.map((_, i) => i),
      foes: scene.foes.map((_, i) => i),
    };
  const ours = fill(scene.mates, shape[sport].us, shift);
  const theirs = fill(scene.foes, shape[sport].them, shift, scene.keeper);
  const frame: Frame = {
    you: scene.you,
    us: ours.team,
    them: theirs.team,
    ball: scene.ball ?? [scene.you[0] + 1.8, scene.you[1] + 1.2],
    ms: 600,
  };
  return { frame, mates: ours.slots, foes: theirs.slots };
}
export const rest = (sport: Sport): Frame => ({
  you: [60, 34],
  us: shape[sport].us,
  them: shape[sport].them,
  ball: [52.5, 34],
  ms: 600,
});
// What you did, as a few steps.
export function replay(sport: Sport, last: NonNullable<Live["last"]>): Frame[] {
  const scene = scenesOf[sport][last.scene];
  const pick = scene.picks[last.pick];
  const { frame: start, mates, foes } = stand(sport, scene);
  const rim = goal[sport];
  const drift = (f: Frame, to: Spot): Frame => ({
    ...f,
    us: f.us.map((p, i) =>
      i || sport !== "football" ? towards(p, to, 0.06) : p,
    ),
    them: f.them.map((p, i) =>
      i || sport !== "football" ? towards(p, to, 0.12) : p,
    ),
  });
  const keeper = start.them[0];
  // A miss ends in the keeper’s arms or off the rim.
  const missed: Spot =
    sport === "football"
      ? !/keeper|legs|gloves/i.test(pick.lose)
        ? [104.5, pick.to[1] < 34 ? 24 : 44]
        : [keeper[0] - 1.5, keeper[1]]
      : [rim[0] - 9, rim[1] + (last.pick % 2 ? 12 : -12)];
  const end = (f: Frame): Frame => ({
    ...f,
    ball: last.ok ? pick.to : missed,
    them:
      sport === "football"
        ? f.them.map((p, i) => (i ? p : [p[0], last.ok ? 34 : missed[1]]))
        : f.them,
    ms: 420,
    mark: last.ok ? "in" : "out",
  });
  const frames = [{ ...start, ms: 0 }];
  if (pick.kind === "shoot") frames.push(end(drift(start, pick.to)));
  else if (pick.kind === "pass") {
    const slot = mates[pick.mate ?? 0];
    const target = towards(start.us[slot], rim, 0.15);
    const sent = drift(start, target);
    sent.us = sent.us.map((p, i) => (i === slot ? target : p));
    sent.ball = [target[0] + 1.6, target[1]];
    sent.ms = 620;
    frames.push(sent, end(sent));
  } else if (pick.kind === "carry") {
    const moved = drift(start, pick.to);
    moved.you = last.ok ? pick.to : towards(start.you, pick.to, 0.45);
    moved.ms = 760;
    const thief = foes[0];
    if (!last.ok)
      moved.them = moved.them.map((p, i) =>
        i === thief ? [moved.you[0] + 2.5, moved.you[1]] : p,
      );
    moved.ball = last.ok
      ? [pick.to[0] + 1.8, pick.to[1] + 1.2]
      : [moved.you[0] + 4, moved.you[1] - 1];
    frames.push(moved);
    if (!last.ok)
      frames.push({
        ...moved,
        ball: towards(moved.ball, [40, 34], 0.5),
        ms: 480,
        mark: "out",
      });
  } else {
    const met = drift(start, pick.to);
    met.you = pick.to;
    met.ms = 560;
    frames.push(met);
    const away: Spot = sport === "football" ? [62, 12] : [50, 40];
    const conceded: Spot = sport === "football" ? [1, 34] : rim;
    const loose: Spot = sport === "football" ? [6, 54] : [88, 58];
    frames.push({
      ...met,
      ball: last.ok ? away : last.conceded ? conceded : loose,
      ms: 560,
      mark: last.ok ? "in" : "out",
    });
  }
  return frames;
}
