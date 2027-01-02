import type { Life } from "../life";
import { clamp, spendEnergy } from "../relationships/shared";
import { cast, chance, cheer, note, onDuty, shift } from "./state";

function extra(s: Life) {
  const choices = new Map<string, { label: string; run: () => void }>();
  if (!onDuty(s) || s.service!.under || s.used.includes("svc:crew"))
    return choices;
  const v = s.service!,
    { buddy, boss, rookie } = cast(s);
  function offer(id: string, label: string, cost: number, run: () => void) {
    if (s.energy >= cost)
      choices.set("svc:crew:" + id, {
        label: label + " · " + cost + " energy",
        run: () => {
          spendEnergy(s, cost);
          s.used.push("svc:crew");
          run();
        },
      });
  }
  if (s.fitness < 100)
    offer("run", "Run the hills · +4 fitness", 15, () => {
      s.fitness = clamp(s.fitness + 4);
      note(
        s,
        "You ran the hill before breakfast. By September you could eat breakfast first.",
      );
    });
  if (s.skill < 100)
    offer("study", "Study for the board · +3 skill", 15, () => {
      s.skill = clamp(s.skill + 3);
      note(
        s,
        "You borrowed the manual from the library. Someone had underlined the whole thing.",
      );
    });
  offer(
    "cover",
    "Cover the holiday roster · +5 standing, +4 strain",
    10,
    () => {
      shift(s, { standing: 5, scars: 4 });
      note(
        s,
        "You worked every public holiday. You know which cafés open on Christmas Day.",
      );
    },
  );
  if (v.scars > 0)
    offer("break", "Insist on your leave · −8 strain, −2 standing", 5, () => {
      shift(s, { scars: -8, standing: -2 });
      note(
        s,
        `You left the phone in a drawer. ${boss} left eleven messages about the drawer.`,
      );
    });
  if (v.buddy === "with" && s.cash >= 120)
    offer("supper", `Take ${buddy} out · $120, −4 strain, +3 mood`, 5, () => {
      s.cash -= 120;
      shift(s, { scars: -4 });
      cheer(s, 3);
      note(
        s,
        `${buddy} brought a list of things you couldn’t talk about at dinner. Work was the entire list.`,
      );
    });
  const odds = Math.min(90, 40 + Math.floor(s.skill / 2));
  offer(
    "lead",
    `Lead a shift · ${odds}% chance of +8 standing, otherwise −4`,
    20,
    () => {
      const ok = chance(s, "crew:lead") * 100 < odds;
      shift(s, { standing: ok ? 8 : -4 });
      note(
        s,
        ok
          ? `You got everyone home on time. ${boss} asked for a copy of your roster.`
          : "You had six people on at noon and nobody at one. You stayed until midnight.",
      );
    },
  );
  if (s.rank >= 2)
    offer("mentor", `Coach ${rookie} · +3 standing, +2 skill`, 20, () => {
      shift(s, { standing: 3 });
      s.skill = clamp(s.skill + 2);
      note(
        s,
        `${rookie} asked why you did it that way. By Friday you were doing it their way.`,
      );
    });
  return choices;
}
export const crewOptions = (s: Life) =>
  Object.fromEntries([...extra(s)].map(([key, item]) => [key, item.label]));
export function crewAction(s: Life, id: string) {
  const item = extra(s).get(id);
  if (!item) return false;
  item.run();
  return true;
}
