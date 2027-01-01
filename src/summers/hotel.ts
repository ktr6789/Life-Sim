import type { Scene } from "./scenes";
import { did, first, host, old } from "./state";

// The Hotel Miramonte, which is named after a mountain.
export const hotel: Record<string, Scene> = {
  fausto: {
    at: "hotel",
    after: { key: "lift", years: 8 },
    when: (_, q) => old(q),
    scene: (_, q) =>
      did(q, "lift", 0)
        ? {
            title: "One bag",
            text: "Fausto’s back. He’s been round the world eleven times and carried soup through a hurricane. He’s very brown, and he’s got a gold tooth. He’s standing in the lobby with one bag. Celestine’s just asked him if he has a reservation.",
            answers: [
              {
                label: "Say that he’s with you",
                line: "She gave him the room with the bucket. In the morning he was in his old jacket, laying the tables, and she was telling him that he was doing it wrong.",
                mood: 13,
                yours: 8,
              },
              {
                label: "Ask him what the sea was like",
                line: "“Flat, mostly,” said Fausto. He was looking past you, at the front desk. “You can’t imagine how much of it isn’t here.” Celestine dropped the key twice before she gave it to him.",
                mood: 12,
                yours: 5,
              },
            ],
          }
        : {
            title: "Four pages",
            text: "Fausto and Celestine got married in April. Nobody was told. He’s still in his white jacket, and he’s still bringing the soup. His resignation’s in a frame behind the front desk, all four pages of it. She’s corrected the spelling.",
            answers: [
              {
                label: "Ask why nobody told you",
                line: "“You were in the lift,” said Celestine. “We put you down as a witness.” It’s on the certificate. They’ve done your signature quite well.",
                mood: 13,
                yours: 8,
              },
              {
                label: "Send for champagne",
                line: "Fausto brought it, and opened it, and poured it, and then had to be told to sit down.",
                cash: -120,
                mood: 14,
                yours: 8,
              },
            ],
          },
  },
  lift: {
    at: "hotel",
    when: (_, q) => old(q),
    scene: () => ({
      title: "Between floors",
      text: "You’re stuck in the lift with Fausto, the waiter. It likes it here, he says. There’s an envelope in his top pocket. It’s his resignation. There’s a job for him on a ship. He’s been going to hand it in for eleven years.",
      answers: [
        {
          label: "Tell him to hand it in",
          line: "The lift started, as if it had been waiting for that. He walked straight across the lobby with the envelope held out flat in front of him, like a tray.",
          mood: 5,
        },
        {
          label: "Ask him to read it to you",
          line: "It’s four pages long. It’s mostly about how Celestine says good morning. You both looked at the floor numbers for a while. “Yes,” said Fausto. “I see.” He put it back in his pocket.",
          mood: 9,
          yours: 4,
        },
      ],
    }),
  },
  mountain: {
    at: "hotel",
    after: { key: "view", years: 9 },
    when: (_, q) => old(q),
    scene: (s, q) => ({
      title: "Behind the cement works",
      text: `They’ve pulled down the cement works. It took the dust a week to settle. You’re on the front steps with Celestine, who’s ${47 + s.age - first(q)}. There’s a mountain. It’s enormous, and it’s pink. She’s got hold of your sleeve. “I made it up,” says Celestine. “I’ve always made it up.”`,
      answers: [
        {
          label: "Say that it’s a bit small",
          line: "She laughed until the cook came out to see who it was. Then she went in and put the prices up.",
          edge: 20,
          yours: 8,
          mood: 18,
        },
        {
          label: "Say nothing",
          line: "You stood there until it got dark and you couldn’t see it any more. Then you stood there for a bit longer, because now you knew.",
          edge: 15,
          yours: 10,
          mood: 18,
        },
      ],
    }),
  },
  view: {
    at: "hotel",
    when: (_, q) => old(q),
    scene: () => ({
      title: "The mountain",
      text: "The Miramonte’s named after a mountain. What you can see is a cement works. Celestine tells everybody that the mountain’s just behind it, in the cloud. Now the couple from room six have asked you, as somebody who’s been here before, if you’ve ever actually seen it.",
      answers: [
        {
          label: "Say that it’s pink, in the mornings",
          line: "You could hear yourself saying it. They’ve booked for next year. Celestine sent you up a basket of fruit every day until you left.",
          yours: 8,
          edge: 3,
          mood: 6,
        },
        {
          label: "Say that you haven’t",
          line: "They’d gone by lunch, and they weren’t the only ones. Celestine carried their cases out herself. “It’s there,” she said to you, on the way past.",
          edge: -7,
          yours: -3,
          mood: -4,
        },
      ],
    }),
  },
  paste: {
    post: true,
    at: "hotel",
    after: { key: "countess", years: 5 },
    scene: () => ({
      title: "Eleven boxes",
      text: "The Countess has died, in room one, with all her pearls on. She’s left the Miramonte eleven boxes of jewels, and every one of them is glass. There’s a brooch for you, in a twist of tissue. You took it to a man at the market, and he’s gone quite pale.",
      answers: [
        {
          label: "Sell it, and mend the roof",
          line: "It had been in somebody’s coat pocket, probably, a very long time ago. It’s a roof now. It doesn’t leak at all. People say that they miss the buckets.",
          edge: 26,
          yours: 12,
          mood: 11,
        },
        {
          label: "Sell it, and keep the money",
          line: "You bought something sensible. There’s another bucket out at the Miramonte. They’ve put it next to your table.",
          cash: 9000,
          yours: -20,
          mood: -3,
        },
      ],
    }),
  },
  countess: {
    at: "hotel",
    when: (_, q) => old(q),
    scene: () => ({
      title: "Room one",
      text: "The Countess has lived in room one for nineteen years, and nobody’s ever given her a bill. You’ve just met a man at the bus stop who used to know her. She isn’t a countess. She had the cloakroom at the opera. She’s waving at you now, across the dining room, with a fork.",
      answers: [
        {
          label: "Wave back",
          line: "You’re to call her Mitzi. She told you a story about a grand duke and his hat, and you could tell that she’d had the hat in her hands.",
          mood: 9,
          yours: 6,
        },
        {
          label: "Tell Celestine",
          line: "“She came in the snow, in somebody else’s coat,” said Celestine. “I’ve known since the first night. Eat your egg.”",
          mood: 6,
          yours: 3,
        },
      ],
    }),
  },
  guide: {
    at: "hotel",
    after: { key: "star", years: 2, answers: [0] },
    when: (_, q) => old(q),
    scene: () => ({
      title: "Toast",
      text: "The guidebook’s come out, and the Miramonte’s lost its star. “A quiet table, overlooked,” it says. “Toast.” There are nine people in a dining room for sixty. Celestine’s still got the page from your notebook up in the kitchen. It says, “Hm.”",
      answers: [
        {
          label: "Own up, and write to the guidebook",
          line: "Celestine didn’t shout. She asked you what the fish had been like. The small man’s written back. He’ll come again, he says, and he’d like some bread.",
          energy: 10,
          edge: -3,
          yours: 6,
          mood: -4,
        },
        {
          label: "Say that nobody reads guidebooks",
          line: "She gave you the best table. You sat at it by yourself, in the middle of the room, with the flower.",
          edge: -14,
          mood: -9,
        },
      ],
    }),
  },
  star: {
    at: "hotel",
    when: (_, q) => old(q),
    scene: () => ({
      title: "There’s a flower on your soup",
      text: "There’s a flower on your soup. Then there’s a fish that you didn’t order, and the cook’s watching you through the hatch. They think that you’re the inspector from the guidebook. At table nine, a small man in a grey suit has been waiting for bread since seven.",
      answers: [
        {
          label: "Write something down in a notebook",
          line: "You said “Hm” at the fish, and they opened a bottle. You’ve never eaten so well. The small man had toast.",
          mood: 12,
        },
        {
          label: "Point at table nine",
          line: "Four waiters turned round at once. You got your own soup back, without the flower. It had been perfectly all right.",
          edge: 6,
          yours: 7,
          mood: 5,
        },
      ],
    }),
  },
  chain: {
    at: "hotel",
    when: (_, q) => q.edge <= 50 && q.went.length >= 4,
    scene: (s, q) => {
      const h = host(s, q);
      return {
        title: "Four hundred hotels",
        text: `Some people with four hundred hotels would like to have four hundred and one. They’d mend the roof. They’d take out the lift, and the cook, and the lamp that hums. ${h.name} has asked you to sit in on the meeting, as the nearest thing to a customer that ${h.they}’s got.`,
        answers: [
          {
            label: "Tell them what it’s like here",
            line: "They stayed for dinner, and then they were stuck in the lift until two. They’ve lent the money for the roof instead. They’ve only asked to be told when there’s soup.",
            energy: 10,
            odds: 55,
            edge: 32,
            yours: 12,
            mood: 13,
            lose: {
              line: "They wrote down everything you said. It’s in the brochure for a different hotel. It’s still raining on the stairs.",
              edge: -8,
              yours: 5,
              mood: -7,
            },
          },
          {
            label: "Say that a roof’s a roof",
            line: "They bought half of it, mended half of it and lost interest. There’s a screen in the lift now, with adverts on it for other lifts.",
            edge: 16,
            yours: -5,
            mood: -2,
          },
        ],
      };
    },
  },
};
