// What a year’s outing together came to. They go round in order, so you’ll see them all first.
type Line = (name: string) => string;
export const outings: {
  dog: Line[];
  cat: Line[];
  guest: ((name: string, guest: string) => string)[];
} = {
  dog: [
    (n) =>
      `${n} stopped at every bench along the foreshore. You made a few new friends.`,
    (n) =>
      `${n} recognised the path to the bay and brought you the lead before breakfast.`,
    (n) =>
      `${n} found a stick that was mostly a tree. It took the two of you to get it home.`,
    (n) => `${n} met the sea, and barked at it until it went out.`,
    (n) =>
      `You threw a ball for an hour. ${n} watched you do it, and then watched you fetch it.`,
    (n) =>
      `It rained sideways. You and ${n} had the whole beach, and neither of you could say why that was good.`,
    (n) =>
      `${n} rolled in something. You drove home with your head out of the window too.`,
    (n) =>
      `You got lost on the headland. ${n} didn’t, and waited at each corner for you to catch up.`,
  ],
  cat: [
    (n) =>
      `You spent an hour cutting tunnels through boxes. ${n} sat on the roof.`,
    (n) =>
      `${n} finally tried the maze when you hid the last treat inside a paper cup.`,
    (n) =>
      `You built a castle, with a drawbridge. ${n} got into the bag it came in.`,
    (n) =>
      `You waved a feather on a string until your arm ached. ${n} was very encouraging.`,
    (n) =>
      `You bought ${n} a bed shaped like a shark. It’s where you keep the post now.`,
    (n) =>
      `You lay on the floor to see what ${n} sees. It was mostly skirting board, and quite peaceful.`,
    (n) =>
      `${n} brought you a sock, set it down and waited. You said thank you. It seemed to be the right answer.`,
    (n) =>
      `You did the crossword with ${n} lying on it. Between you, you got four.`,
  ],
  guest: [
    (n, g) =>
      `${g} tried to take a photo of you and ${n}. The best one was mostly nose.`,
    (n, g) =>
      `You took ${g} along. ${n} went straight to ${g} and leaned. You tried not to mind.`,
    (n, g) =>
      `${g} told ${n} something, a long way behind you, and wouldn’t say what it was.`,
    (n, g) =>
      `${g} brought a sandwich. ${n} and ${g} had different memories of what happened to it.`,
    (n, g) =>
      `${g} did ${n}’s voice all afternoon. It was nothing like the one you do.`,
    (n, g) =>
      `You and ${g} didn’t talk much. ${n} sat between you, and that did instead.`,
  ],
};
export const dogSchool: Line[] = [
  (n) =>
    `You took ${n} to dog school in a church hall. ${n} ate the certificate, and another dog’s certificate.`,
  (n) =>
    `The second class was about patience. ${n} sat still for four minutes. You lasted three.`,
  (n) =>
    `${n} passed. So did you. The teacher said one of you had been a pleasure to have in the class.`,
];
export const catSchool: Line[] = [
  (n) =>
    `You taught ${n} to sit, by waiting until ${n} was sitting and then saying it.`,
  (n) =>
    `${n} learned to come to a whistle. So did next door’s cat, and a boy called Anton.`,
  (n) =>
    `${n} can open the fridge. You only meant to teach the cupboard. There’s a hook on it now.`,
];
