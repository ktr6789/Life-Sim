import type { Scene } from "./scenes";
import { first, host, old } from "./state";

// Lake Ombre, and the two brothers who don’t speak.
export const lake: Record<string, Scene> = {
  bicycle: {
    at: "lake",
    after: { key: "bell", years: 4, answers: [0] },
    when: (_, q) => old(q),
    scene: () => ({
      title: "The bicycle",
      text: "The rope’s down. Emil and Lorenz Falk have got forty years to catch up on, and they’re doing it at the top of their voices outside your tent. It’s two in the morning. They’ve got as far as a bicycle.",
      answers: [
        {
          label: "Take them out a bottle",
          line: "You were told about the bicycle from both sides. You’re a witness now. It’s going on again next year.",
          mood: 12,
          yours: 8,
        },
        {
          label: "Ask them to keep it down",
          line: "“Forty years,” said Lorenz. “Of course,” said Emil. You lay there and listened to them whisper. It was much louder, and you wouldn’t have swapped it.",
          mood: 11,
          yours: 5,
        },
      ],
    }),
  },
  across: {
    at: "lake",
    after: { key: "bell", years: 6, answers: [1] },
    when: (_, q) => old(q),
    scene: () => ({
      title: "The other side of it",
      text: "Lorenz Falk has died. The grass on his half’s up to your knees. Emil hasn’t taken the rope down. He mows right up to it, and stops. “Somebody’s got to be on the other side of it,” says Emil.",
      answers: [
        {
          label: "Tell him what you found in the tower",
          line: "He was quiet for so long that you thought he hadn’t heard. Then he untied his end of the rope, and walked all the way round, and untied Lorenz’s.",
          mood: -6,
          yours: 6,
        },
        {
          label: "Move your tent across",
          line: "You put it up on Lorenz’s side. Emil came to the rope that evening and told you that you’d done it wrong. He came every evening.",
          mood: 7,
          yours: 12,
        },
      ],
    }),
  },
  bell: {
    at: "lake",
    after: { key: "rope", years: 4 },
    when: (_, q) => old(q),
    scene: () => ({
      title: "The dry year",
      text: "It hasn’t rained since March, and the old village has come up out of the lake. The night it was flooded, somebody rang the church bell. The Falks’ father rowed back to look, and never came out. Each brother thinks that it was the other. You’ve climbed the tower. There’s what’s left of a goat, tied to the bell rope.",
      answers: [
        {
          label: "Fetch them both",
          line: "They came up from opposite sides and stood on the same step. “That’s Duchess,” said Lorenz. “I thought that you’d untied her,” said Emil. That was all. Then Emil had to sit down, and Lorenz sat down next to him.",
          energy: 10,
          mood: 6,
          yours: 12,
          edge: 5,
        },
        {
          label: "Untie it, and say nothing",
          line: "You buried it where the school used to be. It rained in September, and the lake closed over. The rope’s still up, and they’re both still sure.",
          mood: -5,
        },
      ],
    }),
  },
  rope: {
    at: "lake",
    soon: true,
    when: (_, q) => old(q) && q.went.length >= 2,
    scene: () => ({
      title: "Two halves",
      text: "Emil Falk runs one half of the campsite, and his brother Lorenz runs the other. They haven’t spoken since they were boys. There’s a rope down the middle. The tap’s on Lorenz’s side and the toilet’s on Emil’s. You’re on the rope. “Whose are you?” say both of them, separately.",
      answers: [
        {
          label: "Lorenz’s, for the tap",
          line: "You had water. Everything else had to be asked for across a rope, in writing.",
          mood: 4,
          yours: 3,
        },
        {
          label: "Emil’s, for the other thing",
          line: "You gave it some thought, and you stand by it. You washed in the lake.",
          mood: 5,
          yours: 3,
        },
        {
          label: "Sleep across it",
          line: "You had your head with Lorenz and your feet with Emil. They each charged you half, and they’ve each told you what the other one’s half is like.",
          mood: 7,
          yours: 8,
        },
      ],
    }),
  },
  professor: {
    post: true,
    at: "lake",
    after: { key: "canoe", years: 5, answers: [0] },
    scene: () => ({
      title: "The clearest picture yet",
      text: "You’re on the front of a science magazine. It’s the clearest picture of the monster that’s ever been taken. A professor’s worked out, from the way that it swims, that it’s getting on, and in some pain, and is probably the last one.",
      answers: [
        {
          label: "Frame it",
          line: "It’s in your hall. People say that it looks sad. You say that it looks as if it’s enjoying itself.",
          mood: 13,
        },
        {
          label: "Write to the professor",
          line: "You wrote, “It’s fine, thank you.” The professor’s having the letter tested.",
          mood: 13,
        },
      ],
    }),
  },
  canoe: {
    at: "lake",
    after: { key: "monster", years: 5 },
    when: (_, q) => old(q),
    scene: (s, q) => ({
      title: "How long can you hold your breath?",
      text: `Emil Falk has shown you the monster. It’s a canoe, upside down, with a neck on it. He gets underneath and swims. He’s done it every August since the shop stopped paying. He’s ${55 + s.age - first(q)}. He’d like to know how long you can hold your breath.`,
      answers: [
        {
          label: "Get under the canoe",
          line: "You did the whole length of the bay. There were screams from the shore. Nothing that you’ve ever been paid for has gone so well.",
          energy: 20,
          fit: 4,
          mood: 18,
          yours: 12,
          edge: 10,
        },
        {
          label: "Say that it’s time the monster retired",
          line: "He took the neck off that night, with a spanner. If anybody asks, you saw it heading north.",
          mood: 5,
          yours: 5,
        },
      ],
    }),
  },
  monster: {
    at: "lake",
    when: (_, q) => old(q),
    scene: () => ({
      title: "There’s a leaflet",
      text: "There’s a leaflet about the monster. It’s two dollars. You’ve just seen it. It went across the lake at dusk with its head up, breathing like somebody who should have stopped years ago. There’s a reporter at the gate who’d pay to hear about that.",
      answers: [
        {
          label: "Tell the reporter",
          line: "There were four coaches by the weekend. It had a kindly face, you’re supposed to have said.",
          cash: 1200,
          edge: 10,
          mood: 5,
        },
        {
          label: "Say that it was a log",
          line: "The reporter wrote down “log”, and went home. In the morning there was a cake outside your tent, with no note. It was slightly wet.",
          mood: 8,
          yours: 10,
        },
      ],
    }),
  },
  level: {
    at: "lake",
    when: (_, q) => q.edge <= 50 && q.went.length >= 4,
    scene: (s, q) => ({
      title: "Four metres",
      text: "The water company’s called a meeting. There are biscuits. They’d like the lake to be four metres higher, because there are people who are thirsty. They’re very polite about it. Then they ask if anybody from the campsite would like to say something, and everybody looks at you.",
      answers: [
        {
          label: "Say something",
          line: "You’d meant to talk about the history of the valley, and you talked about a tap. A man from the water company blew his nose. They’ve gone to look at a different valley.",
          energy: 10,
          odds: 55,
          edge: 32,
          yours: 12,
          mood: 13,
          lose: {
            line: "You’d written it all down, and it was very good, and they thanked you for it. Then they painted a white line round all the trees.",
            edge: -10,
            yours: 5,
            mood: -8,
          },
        },
        {
          label: "Say that people have got to drink",
          line: `Nobody spoke to you at breakfast. On the last day ${host(s, q).name} said, “You weren’t wrong,” and didn’t look up.`,
          edge: -5,
          yours: -5,
          mood: -4,
        },
      ],
    }),
  },
};
