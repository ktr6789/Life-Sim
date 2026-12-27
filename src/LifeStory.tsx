import { careerPath, money, type Life } from "./life";
import { sharedMemories } from "./contactHistory";
import { contacts, known } from "./relationships/shared";

export function LifeStory({ life }: { life: Life }) {
  return (
    <article className="life-story">
      <div className="story-title">
        <strong>{life.name}</strong>
        Sydney · {life.age} years
      </div>
      <h4>Work and home</h4>
      <p>{careerPath(life).join(" → ")}</p>
      <p>
        {life.home} · {money(life.cash)} in savings
      </p>
      {life.memories.includes("mentor") && (
        <p>
          You coached the next school fair organisers. They chose you as a
          referee for their first jobs.
        </p>
      )}
      <h4>People in your story</h4>
      {contacts
        .filter((id) => known(life, id))
        .map((id) => {
          const memories = sharedMemories(life, id);
          const name = life.people[id].name;
          return (
            <section key={id}>
              <strong>
                {id === "mum" ? "Mum · " : id === "dad" ? "Dad · " : ""}
                {name}
              </strong>
              {id === "mum" || id === "dad" ? (
                <div>
                  You lost {id === "mum" ? "Mum" : "Dad"} at{" "}
                  {life.people[id].lostAt}.
                </div>
              ) : (
                <div>
                  {id === "friend"
                    ? "You met during your school years."
                    : "You met at a friend’s housewarming."}
                </div>
              )}
              {memories.length > 0 && (
                <ul>
                  {memories.map((line) => (
                    <li key={line}>{line}</li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
    </article>
  );
}
