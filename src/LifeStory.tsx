import { careerPath, money, type Life } from "./life";
import { sharedMemories } from "./contactHistory";
import { contacts, known } from "./relationships/shared";

// Both the screen and download use these public details, never the raw journal.
function storyDetails(life: Life) {
  const work = [
    careerPath(life).join(" → "),
    life.home + " · " + money(life.cash) + " in savings",
  ];
  if (life.memories.includes("mentor"))
    work.push(
      "You coached the next school fair organisers. They chose you as a referee for their first jobs.",
    );

  const people = contacts
    .filter((id) => known(life, id))
    .map((id) => {
      const parent = id === "mum" || id === "dad";
      const role = id === "mum" ? "Mum" : "Dad";
      const name = life.people[id].name;
      return {
        id,
        title: parent ? role + " · " + name : name,
        detail: parent
          ? "You lost " + role + " at " + life.people[id].lostAt + "."
          : id === "friend"
            ? "You met during your school years."
            : "You met at a friend’s housewarming.",
        memories: sharedMemories(life, id),
      };
    });
  return {
    name: life.name,
    lifespan: "Sydney · " + life.age + " years",
    work,
    people,
  };
}

function downloadStory(life: Life) {
  const story = storyDetails(life);
  const text = [
    "Years Between",
    story.name,
    story.lifespan,
    "",
    "Work and home",
    ...story.work,
    "",
    "People in your story",
    ...story.people.flatMap((person) => [
      "",
      person.title,
      person.detail,
      ...person.memories.map((line) => "• " + line),
    ]),
    "",
  ].join("\n");
  const link = document.createElement("a");
  link.download = "Years Between - Life story.txt";
  link.href = URL.createObjectURL(
    new Blob([text], { type: "text/plain;charset=utf-8" }),
  );
  link.click();
  // Give mobile browsers time to start reading the file.
  setTimeout(() => URL.revokeObjectURL(link.href), 60000);
}

export function StoryDownload({ life }: { life: Life }) {
  return (
    <>
      <button className="row" type="button" onClick={() => downloadStory(life)}>
        Download life story
      </button>
      <small>Text keepsake only. You can’t resume a game from this file.</small>
    </>
  );
}

export function LifeStory({ life }: { life: Life }) {
  const story = storyDetails(life);
  return (
    <article className="life-story">
      <div className="story-title">
        <strong>{story.name}</strong>
        {story.lifespan}
      </div>
      <StoryDownload life={life} />
      <h4>Work and home</h4>
      {story.work.map((line) => (
        <p key={line}>{line}</p>
      ))}
      <h4>People in your story</h4>
      {story.people.map(({ id, title, detail, memories }) => (
        <section key={id}>
          <strong>{title}</strong>
          <div>{detail}</div>
          {memories.length > 0 && (
            <ul>
              {memories.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
