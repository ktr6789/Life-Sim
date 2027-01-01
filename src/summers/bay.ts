import type { Scene } from "./scenes";
import { did, host, old } from "./state";

// Wrack Bay, which is falling into the sea.
export const bay: Record<string, Scene> = {
  broom: {
    at: "bay",
    after: { key: "stick", years: 5, answers: [1] },
    when: (_, q) => old(q),
    scene: () => ({
      title: "Chalet two",
      text: "Chalet two went in the night, with the kettle on. They’d got out by about an hour. Morwenna’s standing at the edge with the broom handle. She’s holding it up against a new one. She’s looked from one to the other, and now she’s looking at you.",
      answers: [
        {
          label: "Say that you knew",
          line: "“I know you did,” said Morwenna. “You’ve never been able to look at that broom.” She gave you the other end of the new one. You measure it together now, and it takes twice as long.",
          mood: -6,
          yours: 8,
          edge: 6,
        },
        {
          label: "Say that old wood does that",
          line: "“Does it,” said Morwenna. She measures by herself now. She’s always finished by the time you get up.",
          mood: -9,
          yours: -12,
        },
      ],
    }),
  },
  stick: {
    at: "bay",
    when: (_, q) => old(q) && q.edge > 20,
    scene: () => ({
      title: "The broom handle",
      text: "Morwenna Garraway measures the cliff every morning, end over end, with a broom handle. You’re holding the other end today. She’s used the same one for thirty years, and it’s worn down. It’s a good hand shorter than she thinks it is. So there’s a good deal less cliff.",
      answers: [
        {
          label: "Tell her",
          line: "She didn’t speak until the afternoon. Then she got everybody out of bed and had all the chalets moved back up the hill, on logs, behind a tractor. Yours looks at a hedge now.",
          mood: -2,
          edge: 14,
          yours: 5,
        },
        {
          label: "Say nothing",
          line: "“Plenty left,” she said. You said that there was. She smiled at you and wrote it down in the book, with all the others.",
          mood: 2,
        },
      ],
    }),
  },
  latin: {
    post: true,
    at: "bay",
    after: { key: "bone", years: 7, answers: [0] },
    scene: () => ({
      title: "In the big hall",
      text: "They’ve finished putting it together. It’s in the big hall at the museum. It’s nineteen metres long and it’s smiling. They’ve named it after you. They’ve spelled you wrong.",
      answers: [
        {
          label: "Go and see it",
          line: "There’s a button that you can press to hear the noise it made. They’ve had to guess. It’s a bit like a door. You let some children have a go, after a while.",
          cash: -60,
          owe: true,
          mood: 11,
        },
        {
          label: "Write to them about the spelling",
          line: "It’s too late, because it’s in Latin. You’re wrong in every museum in the world.",
          mood: 9,
        },
      ],
    }),
  },
  bone: {
    at: "bay",
    when: (_, q) => q.edge > 30,
    scene: () => ({
      title: "Under chalet five",
      text: "Some of the cliff’s come down, and there’s something in what’s left. It’s got a flipper the size of a door. A woman from the museum has cried on it. She’d need to dig out ten metres to get at the rest, she says, and there’d be money.",
      answers: [
        {
          label: "Let her dig",
          line: "It came out in a hundred and twelve crates. You can hear the sea from your bed now. You couldn’t before.",
          cash: 5000,
          edge: -14,
          mood: 4,
        },
        {
          label: "Ask her to leave it where it is",
          line: "She tucked her own coat round it. The sea took it that winter, flipper first. You like to think that it swam.",
          mood: 5,
          yours: 5,
        },
      ],
    }),
  },
  paint: {
    at: "bay",
    after: { key: "wall", years: 7, answers: [0] },
    scene: (s, q) => ({
      title: "The wall",
      text: `Somebody’s painted the wall. It’s the sea, life size, with the waves in the right places and a ship on it. ${did(q, "next") ? "Bee’s got blue in her hair, and isn’t saying." : `${host(s, q).name} has got blue in ${host(s, q).their} hair, and isn’t saying.`} There’s one square with nothing on it, and a pot of paint with your name on the lid.`,
      answers: [
        {
          label: "Paint yourself in, waving",
          line: "You look like a scarecrow, drowning. Everybody’s been very kind about it. People wave back.",
          mood: 11,
          yours: 8,
        },
        {
          label: "Paint a window",
          line: "You painted a window, with the sea in it. People keep trying to open it.",
          mood: 11,
          yours: 6,
        },
      ],
    }),
  },
  wall: {
    at: "bay",
    when: (_, q) => q.went.length >= 4 && q.edge <= 60,
    scene: (s, q) => ({
      title: "Five each",
      text: "The council will pay half towards a wall. It’s concrete, and it’s three metres high. You’d never fall in the sea, and you’d never see it. The chalets have voted. It’s five each, and they’re all looking at you.",
      answers: [
        {
          label: "Vote for the wall",
          line: "It was up by the spring. It’s very good. You sit behind it with your sandwiches and listen to the sea telling you about itself.",
          cash: -2500,
          edge: 28,
          mood: -4,
        },
        {
          label: "Vote for the view",
          line: `${host(s, q).name} bought everybody a drink, including the five who weren’t speaking to you. You all watched the sun go down, and you paid a good deal more attention than usual.`,
          edge: -4,
          mood: 9,
          yours: 8,
        },
      ],
    }),
  },
};
