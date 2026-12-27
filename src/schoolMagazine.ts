import type { Choice, Life } from "./life";

export function magazineRequest(life: Life): Choice {
  const story = life.memories.includes("letter")
    ? "The student editors found your letter about being brave at school. They want to print it for the next class."
    : life.memories.includes("reunion")
      ? "The student editors want to print your account of finding two familiar names side by side on the class roll."
      : "The student editors want a story from your school days for a special issue about the time capsule.";
  return {
    title: "The school magazine",
    text:
      story +
      " They send a proof and ask for permission before it goes to print.",
    options: {
      byline: "Publish with my name",
      anonymous: "Publish without my name",
      keepPrivate: "Keep the story private",
    },
  };
}

export function magazineOutcome(life: Life) {
  if (life.memories.includes("byline"))
    return `You found your school magazine story pinned to the library wall. Under “${life.name}” someone had pencilled “I sat there too.”`;
  if (life.memories.includes("anonymous"))
    return "The library sent you a photo of your unsigned school magazine story. Pupils had filled the margins with memories of their own.";
  if (life.memories.includes("keepPrivate"))
    return "You found the school magazine proof in its sealed envelope. You made tea and read it again, just for yourself.";
  return null;
}
