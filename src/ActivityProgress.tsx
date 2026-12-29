import { gamePayout, money, projectSteps, type Life } from "./life";
import { raceMemory, trainingYears } from "./running";
import { tripMemory } from "./travel";
import { activeAmbition } from "./ambitions";

function runningHint(life: Life) {
  const result = raceMemory(life);
  if (result) return result;
  const training = trainingYears(life);
  if (!training)
    return "Run in two different years to qualify for the community 5K.";
  if (training === 1)
    return "One more year of running to qualify for the community 5K.";
  if (life.age < 18) return "You qualify for the community 5K at 18.";
  if (life.used.includes("run"))
    return "Training complete. You can enter the 5K next year.";
  return "You qualify for the 5K. Taking part uses this year's run.";
}

function projectHint(life: Life) {
  const used = life.used.includes("game");
  if (life.project === 0 && life.memories.includes("friend:release"))
    return used
      ? "Game released. Start a new project next year."
      : "Game released. You can start another.";
  if (life.project === projectSteps - 1)
    return used
      ? "Ready to release next year."
      : `Ready to release. Your cut today would be ${money(gamePayout(life))}.`;
  return life.project
    ? "Test the level together next."
    : "Design a level, test it and release your game.";
}

export function ActivityProgress({ life }: { life: Life }) {
  const postcard = tripMemory(life);
  const goal = activeAmbition(life);
  return (
    <div className="activity-progress">
      {goal && (
        <section>
          <strong>Ambition · {goal.title}</strong>
          <small>
            {goal.next(life) ??
              (life.energy < 20
                ? "Ready when you have 20 energy."
                : "Ready to organise. Choose who to invite below.")}
          </small>
        </section>
      )}
      {postcard && (
        <section>
          <strong>Trip with {life.people.friend.name}</strong>
          <small>{postcard}</small>
        </section>
      )}
      <section>
        <strong>Running · Fitness {life.fitness}/100</strong>
        <small>{runningHint(life)}</small>
      </section>
      {life.age >= 18 && (
        <section>
          <strong>Game with {life.people.friend.name}</strong>
          <small>
            {life.project} of {projectSteps} steps complete
          </small>
          <progress
            aria-label="Game progress"
            max={projectSteps}
            value={life.project}
          />
          <small>{projectHint(life)}</small>
        </section>
      )}
    </div>
  );
}
