// node_modules/.bin/esbuild scripts/medic-balance.ts --bundle --platform=node --outfile=.medic.cjs
// node .medic.cjs 30   or   node .medic.cjs read 5
import { act, actions, start, type Life } from "../src/life";
import { mixStories } from "../src/storyMix";
import { validMedic } from "../src/medic/validate";
const read = process.argv[2] === "read";
const total = Number(process.argv[read ? 3 : 2] || 20);
const years = [0, 0, 0],
  calls = [0, 0, 0];
for (let seed = 1; seed <= total; seed++) {
  let s: Life = act(mixStories(start(seed * 1009, "Jo", 18)), "food");
  s.end = 88;
  const kind = seed % 5;
  let steps = 0;
  function play(id: string) {
    const m = s.medic;
    const a = act(s, id);
    if (a === s || ++steps > 1800 || !validMedic(a))
      throw Error([seed, s.age, id, JSON.stringify(a.medic)].join(" "));
    if (read) {
      if (id.startsWith("medic:event"))
        console.log(s.age, s.choice!.text, s.choice!.options[id]);
      for (const l of a.log.slice(s.log.length))
        if (
          id.startsWith("medic:") ||
          l.text.match(
            /Salt End|tuition|roster|payroll|inspector|register|training|hospital keys|medical|practice|diploma|last list/,
          )
        )
          console.log(l.age, l.text);
    }
    s = a;
  }
  if (read) console.log("Life", seed);
  while (s.age < s.end) {
    if (s.choice) {
      const ids = Object.keys(s.choice.options);
      play(
        ids[0].startsWith("medic:event:")
          ? ids[(seed + s.age) % ids.length]
          : ids[0],
      );
      continue;
    }
    if (actions(s)["medic:home"] && !s.medic?.end) {
      for (let j = 0; j < 4; j++) {
        play("medic:home");
        const m = s.medic;
        const keys = Object.keys((s as Life).choice!.options).map((k) =>
          k.slice(6),
        );
        const choices = [
          "join:" + ["fake", "bond", "exam", "exam", "bond"][kind],
          "study",
          "cram",
          ...(m?.post
            ? []
            : [
                "post:back",
                "post:" + ["luxury", "gp", "emergency", "vet", "gp"][kind],
                "post:gp",
              ]),
          ...(kind === 2 ? ["post:chief", "post:surgery"] : []),
          ...(m && m.fatigue >= 50 ? ["rest"] : []),
          ...(kind === 0 && s.age % 3 === 0 ? ["private"] : []),
          keys.find((k) => k.startsWith("take:")),
          "close",
        ];
        const key = choices.find((k) => k && keys.includes(k))!;
        play("medic:" + key);
        if (key === "close") break;
        if (s.medic?.file) {
          const opts = (s as Life).choice!.options;
          if (opts["medic:look:0"]) play("medic:look:0");
          play("medic:call:" + (kind === 3 && s.age % 3 === 0 ? 1 : 0));
          break;
        }
      }
    }
    const i = s.medic?.end || s.age >= 65 ? 1 : s.medic?.post ? 0 : 2;
    const age = s.age;
    play("age");
    if (s.age > age) {
      years[i]++;
      if (
        Object.keys((s as Life).choice?.options ?? {})[0]?.startsWith("medic:")
      )
        calls[i]++;
    }
  }
  if (read) console.log(s.age, s.medic?.end, s.medic?.years, s.medic?.due);
}
console.log({ years, calls, rates: calls.map((c, i) => c / years[i]) });
