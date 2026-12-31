import { communal } from "./belief/state";
import { away } from "./crime/state";
import type { Life } from "./life";
import { inCare } from "./lateLife/state";
import { apart, brood, isOwn, present } from "./raising/state";
import { currentHousing, faraway, sharesHome } from "./relationships/shared";
import { current as overseas } from "./abroad/state";
import { offWorld } from "./orbit/state";
import { atSea } from "./sea/state";
import { yearRoll } from "./storyMix";
import { vary } from "./wording";
import { onJob } from "./working/state";

// One line for a year that asked nothing of you. Each says only what’s true of this life,
// and nothing here changes anything, so a later scene can’t contradict it.
export function ordinaryLines(s: Life): string[] {
  const { peer, friend } = s.people;
  const housing = currentHousing(s);
  const settled = !overseas(s) && !inCare(s) && !atSea(s) && !offWorld(s);
  const lines = [
    "It rained on eleven Saturdays in a row. You counted, which was something to do on Saturdays.",
    "You read the same book twice, because you’d forgotten you’d read it. You guessed the ending and felt clever for an evening.",
    "You lost a glove in the autumn and found it in the spring, in the other coat. The other glove had gone by then.",
    "You meant to write a letter all year. In December you bought the stamps.",
    "You learned to make one soup properly. You had a lot of soup.",
    "There was a warm week when nobody expected one. You ate outside every night of it, in a jumper.",
    "You broke the good mug. You’ve been polite to the second-best one ever since.",
    "You tried getting up early for a month. The mornings were lovely and you were no use to anybody after lunch.",
    "You found a coin on the pavement in March and another in the same place in May. You still look.",
    "You stood in a queue for an hour behind somebody who knew everything about bees. Now you know some of it.",
    "You had a cold that lasted from one public holiday to the next.",
    "A storm took the power out for a night. You played cards by torchlight and went to bed at nine.",
    "You threw out a drawer of cables. A week later you needed one of them.",
    "You tried to give up sugar. It went well until the afternoon.",
    ...(s.age < 40
      ? [
          "Somebody younger than you called you “sensible”. You thought about it on the way home.",
          "You bought a proper winter coat, with a lining, on purpose. You’d never done that before.",
        ]
      : []),
    ...(s.age >= 40 && s.age < 60
      ? [
          "You made a noise getting out of a chair. You’d heard it before, but never from you.",
          "You started holding menus a little further away. The waiter moved the candle without being asked.",
          "A song you’d danced to came on in the supermarket. You stood by the rice until it finished.",
          "You pulled a muscle reaching for the remote. You told people it was gardening.",
        ]
      : []),
    ...(s.age >= 60
      ? [
          "A boy offered you his seat on the bus. You took it, and were annoyed as far as the bridge.",
          "You told a story and got to the end, and everybody had been kind enough not to say they’d heard it.",
          "You’ve reached the age when people hold the door from too far away. You had to hurry.",
          "You found your handwriting on an old shopping list. You’d underlined “lemons” three times, and you can’t think why.",
          "You nodded off in front of the news and woke up in front of the weather. Nothing much had happened in either.",
          "You looked up an old teacher. You’re older now than they were then, which seems like a mistake.",
        ]
      : []),
  ];
  if (settled) {
    lines.push(
      `You and ${friend.name} forgot each other’s birthdays, in the same year, and called it even.`,
      "The shop on the corner changed hands. The new owner has moved the bread, and people are still talking about it.",
      "The council dug up your road, filled it in, and dug it up again. You got to know the man with the sign.",
      "A magpie took against you in September. You went the long way round until November.",
      "It was so hot in February that the tar went soft. You walked home in the shade of a bus.",
      "They repainted the lines on your road. For a week it looked like somewhere else.",
      "The nights drew in around May, as usual, and as usual you said so to everybody.",
      "There was a week of thick fog in June. Somebody you know well walked straight past you.",
    );
    if (housing === "farm")
      lines.push(
        "The gate dropped on its hinge. You lifted it with your foot every day for a year and never fixed it.",
        "A frost came late and turned the whole place white. You stood in it with your tea until the tea was cold.",
        "The rain came at the right time, for once. You didn’t say so out loud, in case.",
      );
    else {
      lines.push(
        "The kitchen tap started to drip. You got used to the rhythm, and slept badly the night after you fixed it.",
        "You put up a shelf. It’s nearly level. A pencil takes about a minute to get to the end.",
        "You defrosted the freezer and found something labelled “Tuesday”. You ate it on a Thursday.",
        "You moved the table to the window for a year. The light was better and the draught was worse.",
      );
      if (["studio", "share", "together"].includes(housing))
        lines.push(
          "Somebody upstairs took up the clarinet in January. By December you could name the tune.",
          "The lease came round again and you signed it without reading it. So did the landlord, by the look of it.",
          "You painted over the mark on the wall. Now there’s a cleaner mark on the wall.",
        );
      if (housing === "owned")
        lines.push(
          "You bled the radiators and felt like a person who owns radiators.",
          "You spent a weekend choosing between two whites for the hall. You can’t tell which one won.",
        );
    }
  }
  if (onJob(s) && settled)
    lines.push(
      "They changed the coffee at work. Three people wrote emails about it, and one of them was you.",
      "Your chair at work was replaced with a better one. You missed the squeak.",
      "Somebody at work had your lunch in October. You know who, and they know you know.",
      "You got a new password at work every six weeks. By the end of the year they were all about the weather.",
      "There was a fire drill at work in the rain. You stood in the car park and learned everybody’s first name.",
      "You covered for a colleague over the summer and found out what they do all day. It’s quite a lot.",
      "Work gave everybody the same umbrella. On wet nights nobody goes home with their own.",
      "You had a whole month at work when nothing went wrong. People got nervous.",
    );
  else if (s.job === "Retired" && settled)
    lines.push(
      "You still wake up at the time you used to leave for work. You lie there and enjoy not going.",
      "You went in to town on a Tuesday, because you could. So had everybody else your age.",
      "You did the crossword every day and finished it on four of them. You’ve kept those four.",
      "You lost track of which day it was, twice, and neither day seemed to mind.",
    );
  // Only a couple who are getting on have evenings like these.
  const close =
    s.dating &&
    !faraway(s) &&
    settled &&
    peer.closeness >= 45 &&
    peer.trust >= 45;
  if (close) {
    lines.push(
      `You and ${peer.name} had the same argument about the same map. You were both right, about different roads.`,
      `${peer.name} got a haircut in the spring. You noticed on the third day, and said it was the light.`,
      `You and ${peer.name} went back to a café you’d liked. It’s a shop for phone covers now. You had a look round anyway.`,
      `${peer.name} laughed so hard at something in July that you had to leave the cinema. Neither of you can explain it to anybody.`,
      `You had flu in the winter, and ${peer.name} brought you toast. Then ${peer.name} had it, and you found out how hard the toast had been.`,
      `You and ${peer.name} agreed not to do presents this year. You both cheated, and by about the same amount.`,
    );
    if (sharesHome(s))
      lines.push(
        `${peer.name} has a system for the dishwasher. You’ve been told it twice and you’re still not allowed near it.`,
        `You and ${peer.name} did a jigsaw of a harbour that took until Easter. There’s a piece missing. You each think the other one’s got it.`,
        `${peer.name} started leaving notes on the fridge. You started answering them. By winter it was most of a conversation.`,
        `You learned to sleep through ${peer.name}’s alarm. ${peer.name} never has.`,
        `You and ${peer.name} ate dinner at the table all year instead of the sofa. You both missed the sofa.`,
      );
  }
  for (const c of brood(s)) {
    const { name, age } = c;
    if (!settled || !isOwn(c)) continue;
    if (present(s, c) && !apart(s, c)) {
      if (age >= 1 && age <= 3)
        lines.push(
          `${name} would only eat things that were beige. You ate the rest, standing up.`,
          `${name} found out about “why”. You got as far as the moon before you ran out of answers.`,
          `${name} hid your keys in a boot. It took four days and a new set of keys to find them.`,
        );
      if (age >= 4 && age <= 10)
        lines.push(
          `${name} lost a tooth and then lost it again, down the sink. You wrote the tooth fairy a covering letter.`,
          `${name} wore the same raincoat every day from March to June. It hardly rained.`,
          `You learned the names of nineteen dinosaurs from ${name}. You’ve been corrected on the pronunciation of eleven.`,
          `${name} came home from school with somebody else’s jumper all year. It was never the same somebody.`,
          `${name} drew you with six fingers and a very good hat. It’s still on the fridge.`,
          `You ran in the parents’ race at ${name}’s sports day. You weren’t last. ${name} has told everybody you weren’t last.`,
        );
      if (age >= 11 && age <= 17)
        lines.push(
          `${name} grew so fast that every pair of trousers was wrong by the end of the term.`,
          `${name} answered most of your questions this year with “fine”. You’ve learned to tell six of them apart.`,
          `${name} ate a loaf of bread a day for a month. You started hiding one.`,
          `You drove ${name} somewhere at six in the morning, and neither of you spoke, and it was one of the best hours of the year.`,
          `${name} explained your phone to you, slowly. You used to be the one who tied the shoes.`,
        );
    }
    if (age >= 19 && c.kid.gone === undefined && c.kid.warm >= 45)
      lines.push(
        `${name} rang to ask how long to boil an egg, and stayed on for an hour and a half.`,
        `${name} came to lunch and washed up without being asked. You both pretended not to notice.`,
        `${name} sent you a photograph of a sunset with no message. You sent one back of your dinner.`,
        `You found one of ${name}’s old school socks behind a radiator. You put it in the post.`,
      );
  }
  return lines;
}
export function ordinaryYear(s: Life) {
  if (
    s.missing === undefined ||
    s.seed === 42 ||
    s.age <= 18 ||
    away(s) ||
    s.dropout ||
    communal(s) ||
    // Something worth reading has happened already.
    s.log.some((x) => x.age === s.age && x.saved === undefined)
  )
    return;
  const lines = ordinaryLines(s);
  const text = vary(
    s,
    lines,
    Math.floor(yearRoll(s, "ordinary") * lines.length),
  );
  if (!s.log.some((x) => x.text === text)) s.log.push({ age: s.age, text });
}
