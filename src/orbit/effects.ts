import type { Life } from "../life";
import { leaveHome } from "../homeLife/state";
import { loseJob } from "../justice";
import { clamp, money } from "../relationships/shared";
import { endRelationship } from "../relationships/romance";
import { leave as leaveService, serving as uniformed } from "../service/state";
import { startAfresh } from "../working/state";
import type { Ctx, Fx } from "./context";
import {
  add,
  deed,
  finish,
  kids,
  later,
  littleOnes,
  meters,
  onStaff,
  setPost,
  title,
  type Meter,
  type Post,
} from "./state";

const labels: Record<Meter, string> = {
  ready: "training",
  favour: "standing with the Office",
  crew: "crew trust",
  body: "health",
  fame: "fame",
  tibby: "Tibby’s trust",
  baxter: "Baxter’s respect",
};
const signed = (n: number) => (n > 0 ? "+" : "−") + Math.abs(n);
// Everything that happens today is on the button. What comes back in twenty years isn’t.
export function terms(c: Ctx, fx: Fx) {
  const { s, o } = c;
  const list: string[] = [];
  if (fx.cash)
    list.push(fx.cash < 0 ? money(-fx.cash) : "receive " + money(fx.cash));
  if (fx.energy) list.push(-fx.energy + " energy");
  if (fx.mood) list.push("mood " + signed(fx.mood));
  for (const key of meters)
    if (fx[key])
      list.push(
        (key === "favour" && o.post === "upward"
          ? "standing at Upward"
          : labels[key]) +
          " " +
          signed(fx[key]!),
      );
  if (fx.fitness) list.push("fitness " + signed(fx.fitness));
  if (fx.skill) list.push("skills " + signed(fx.skill));
  if (fx.peer && s.dating) list.push("trust at home " + signed(fx.peer));
  if (fx.kids && littleOnes(s).length)
    list.push("closer to your children " + signed(fx.kids));
  if (fx.friend) list.push(`trust with ${c.friend} ` + signed(fx.friend));
  if (fx.mum && c.parent) list.push(`trust with ${c.parent} ` + signed(fx.mum));
  if (o.aboard) {
    if (fx.wear) list.push("damage " + signed(fx.wear));
    if (fx.work) list.push("research " + signed(fx.work));
  }
  if (fx.lose) list.push("Tibby won’t live");
  if (fx.gone) list.push("Tibby leaves");
  if (fx.split) list.push(`${c.peer} leaves`);
  if (fx.seat === 0) list.push("you don’t go");
  if (fx.seat === 1) list.push("wait another year");
  if (fx.out || (fx.end && fx.end !== "lost"))
    list.push("your career here ends");
  return list.join(", ");
}
export const affordable = (s: Life, fx: Fx) =>
  (!fx.cash || fx.cash > 0 || -fx.cash <= Math.max(0, s.cash)) &&
  -(fx.energy ?? 0) <= s.energy;

// Whatever you did for a living stops. The old trade stays on file, like any other gap.
export function giveUpWork(s: Life) {
  if (uniformed(s)) leaveService(s, "resigned");
  leaveHome(s);
  if (s.working && s.pay > 0) {
    startAfresh(s);
    s.working.due = [];
    s.working.out = { since: s.age, how: "quit" };
  }
  if (s.living) {
    delete s.living.role;
    delete s.living.cut;
  }
  loseJob(s);
  delete s.workload;
}
export function join(s: Life, post: Post) {
  const o = s.orbit!;
  if (!onStaff(s)) giveUpWork(s);
  if (o.post !== post) {
    delete o.seat;
    delete o.asked;
  }
  setPost(s, post);
  if (post === "corps") {
    deed(s, "in");
    // Dr Arai has just been through all of you with a camera.
    o.body = Math.max(o.body, 55);
    later(s, "meet", 1);
  }
}
// You hand in the pass, or somebody takes it.
export function part(s: Life) {
  const o = s.orbit!;
  if (onStaff(s)) loseJob(s);
  delete o.post;
  delete o.seat;
  o.rank = 0;
}
// Another story hired you, moved you or locked you up. The record follows.
export function reconcileOrbit(s: Life) {
  const o = s.orbit!;
  if (!o.post || s.age >= s.end) return;
  if (s.job === title(o) && !s.dropout && !(s.politics?.role ?? 0)) return;
  const line =
    o.post === "upward"
      ? "You left Upward. Rex Halcyon hugged you, and kept the lanyard."
      : o.post === "control"
        ? "You left mission control. You still answer the phone with “Copy”."
        : o.post === "chair"
          ? "You gave up Bridie Strood’s old chair. You’d only just got it to stop squeaking."
          : `You left the astronaut corps${o.seat === undefined ? "" : ", with your name still on the door"}. Dr Arai kept your chart, in case.`;
  if (s.job === title(o)) loseJob(s);
  part(s);
  s.log.push({ age: s.age, text: line });
}
export function apply(s: Life, fx: Fx, key: string) {
  const o = s.orbit!;
  const way = o.way;
  s.cash += fx.cash ?? 0;
  s.energy = clamp(s.energy + (fx.energy ?? 0));
  s.mood = clamp(s.mood + (fx.mood ?? 0));
  s.fitness = clamp(s.fitness + (fx.fitness ?? 0));
  s.skill = clamp(s.skill + (fx.skill ?? 0));
  for (const id of meters) if (fx[id]) add(o, id, fx[id]!);
  if (fx.peer && s.dating) {
    const p = s.people.peer;
    p.trust = clamp(p.trust + fx.peer);
    p.closeness = clamp(p.closeness + Math.round(fx.peer / 2));
  }
  if (fx.kids) kids(s, fx.kids, Math.round(fx.kids / 2));
  if (fx.friend) {
    const f = s.people.friend;
    f.trust = clamp(f.trust + fx.friend);
    f.closeness = clamp(f.closeness + Math.round(fx.friend / 2));
  }
  const parent = (["mum", "dad"] as const).find(
    (id) => s.people[id].lostAt > s.age,
  );
  if (fx.mum && parent && !s.lineage) {
    const p = s.people[parent];
    p.trust = clamp(p.trust + fx.mum);
    p.closeness = clamp(p.closeness + Math.round(fx.mum / 2));
  }
  const a = o.aboard;
  if (a) {
    a.wear = clamp(
      a.wear + (fx.wear ?? 0) - (fx.wear && way === "book" ? 1 : 0),
    );
    a.work = clamp(
      a.work + (fx.work ?? 0) + (fx.work! > 0 && way === "science" ? 3 : 0),
    );
    if (fx.mark && !a.did.includes(fx.mark)) a.did.push(fx.mark);
    if (fx.deed === "early") a.step = 9;
  }
  // The panel asks you outright. Anywhere else it’s only a leaning, and it doesn’t change your mind.
  if (fx.way && (!way || key === "pick:panel")) o.way = fx.way;
  if (fx.deed) deed(s, fx.deed);
  if (fx.lose) {
    deed(s, "lost:" + fx.lose);
    if (a) a.with = a.with === "both" ? "baxter" : "none";
  }
  if (fx.gone) deed(s, "left:" + fx.gone);
  for (const [due, years] of fx.then ?? []) later(s, due, years);
  if (fx.split && s.dating)
    endRelationship(s, `You and ${s.people.peer.name} separated.`);
  if (fx.seat !== undefined) {
    delete o.aboard;
    if (fx.seat) o.seat = s.age + 1;
    else delete o.seat;
  }
  if (fx.post) join(s, fx.post);
  if (fx.out && !fx.end) part(s);
  if (fx.fatal) {
    part(s);
    finish(s, "lost");
    s.end = s.age;
  } else if (fx.end && !o.end) {
    part(s);
    finish(s, fx.end);
  }
}
