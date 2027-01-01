import type { Life } from "./life";
import { storyDetails, storySnapshot } from "./story";
import { spoken } from "./persona/pronouns";
import { downloadText } from "./download";

export function downloadStory(text: string) {
  downloadText("Years Between - Life story.txt", text, "text/plain");
}

export function StoryDownload({ life }: { life: Life }) {
  return (
    <>
      <button
        className="row"
        type="button"
        onClick={() => downloadStory(storySnapshot(life).text)}
      >
        Download life story
      </button>
      <small>Text keepsake only. You can’t resume a game from this file.</small>
    </>
  );
}

export function LifeStory({ life }: { life: Life }) {
  const story = storyDetails(life);
  const { say } = spoken(life);
  return (
    <article className="life-story">
      <div className="story-title">
        <strong>{story.name}</strong>
        {story.lifespan}
      </div>
      <StoryDownload life={life} />
      <h4>Work and home</h4>
      {story.work.map((line) => (
        <p key={line}>{say(line)}</p>
      ))}
      {story.pets.length > 0 && (
        <>
          <h4>Pets</h4>
          {story.pets.map((line) => (
            <p key={line}>{say(line)}</p>
          ))}
        </>
      )}
      {story.ambitions.length > 0 && (
        <>
          <h4>Personal ambitions</h4>
          {story.ambitions.map((line) => (
            <p key={line}>{say(line)}</p>
          ))}
        </>
      )}
      {story.race && (
        <>
          <h4>By the bay</h4>
          <p>{story.race}</p>
        </>
      )}
      {story.school && (
        <>
          <h4>Back at school</h4>
          <p>{story.school}</p>
        </>
      )}
      <h4>People in your story</h4>
      {story.people.map(({ id, title, detail, memories }) => (
        <section key={id}>
          <strong>{title}</strong>
          <div>{say(detail)}</div>
          {memories.length > 0 && (
            <ul>
              {memories.map((line) => (
                <li key={line}>{say(line)}</li>
              ))}
            </ul>
          )}
        </section>
      ))}
    </article>
  );
}
