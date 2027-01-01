// npx esbuild scripts/reading.ts --bundle --platform=node --outfile=.reading.cjs
// node .reading.cjs audit 54 [first seed]  or  node .reading.cjs print parent 126
import { readFileSync, readdirSync } from "node:fs";
import { start, type Choice } from "../src/life";
import { mixStories } from "../src/storyMix";
import { storySnapshot } from "../src/story";
import { momentAt } from "../src/look/moments";
import { Player, lives } from "./whole-lives";

const [mode, arg, seed] = process.argv.slice(2);
const long = new Map<
  string,
  { count: number; title: string; id: string; body: string }
>();
function measure(c: Choice) {
  for (const [id, body] of [["", c.text], ...Object.entries(c.options)]) {
    const count = body.trim().split(/\s+/).length;
    if (count > (id ? 14 : 60))
      long.set(id + "\n" + body, { count, title: c.title, id, body });
  }
}

class Reader extends Player {
  override do(id: string) {
    if (this.s.choice) measure(this.s.choice);
    return super.do(id);
  }
}
function play(name: string, seed: number) {
  const plan = lives[name];
  const p = new Reader(mixStories(start(seed, "Jo", 0, "random")), {
    ...plan,
    year: (s) => (s.age < 18 ? [] : plan.year(s)),
    says: [
      new RegExp("^" + (plan.begin ?? "food") + "$"),
      ...(plan.says ?? []),
    ],
  });
  p.reading = mode === "print";
  p.tell();
  p.live(200, false);
  if (p.reading) {
    console.log(p.story.join("\n"));
    console.log(storySnapshot(p.s).text);
  }
  const marked = new Set(
    p.s.log
      .filter((e) => e.fromAge === undefined && momentAt(p.s, e.age))
      .map((e) => e.age),
  );
  console.error(name, seed, p.s.age, marked.size, "marked years");
}

// Match runs of words around substitutions. Show ties rather than guessing a file.
function phrases(body: string) {
  const words = body.match(/[\p{L}0-9]+/gu) ?? [];
  return words.slice(2).map((_, i) => words.slice(i, i + 3).join(" "));
}
function report() {
  const needed = new Set([...long.values()].flatMap((r) => phrases(r.body)));
  const index = new Map<string, string[]>();
  for (const file of readdirSync("src", {
    recursive: true,
    encoding: "utf8",
  })) {
    if (!file.endsWith(".ts")) continue;
    const path = "src/" + file.replaceAll("\\", "/");
    for (const part of new Set(phrases(readFileSync(path, "utf8")))) {
      if (!needed.has(part)) continue;
      const hits = index.get(part) ?? [];
      hits.push(path);
      index.set(part, hits);
    }
  }
  const files = new Map<string, string[]>();
  for (const { body, count, id, title } of [...long.values()].sort(
    (a, b) => b.count - a.count,
  )) {
    const scores = new Map<string, number>();
    for (const part of phrases(body))
      for (const file of index.get(part) ?? [])
        scores.set(file, (scores.get(file) ?? 0) + 1);
    let best = 0,
      found: string[] = [];
    for (const [file, score] of scores) {
      if (score > best) {
        best = score;
        found = [];
      }
      if (score && score === best) found.push(file);
    }
    const file = found.join(" / ") || "unmatched";
    const group = files.get(file) ?? [];
    group.push(count + "\t" + (id || "text") + "\t" + title + "\t" + body);
    files.set(file, group);
  }
  for (const [file, rows] of files)
    for (const row of rows) console.log(file + "\t" + row);
}
if (mode === "print") play(arg, Number(seed ?? lives[arg].seed));
if (mode === "audit") {
  const names = Object.keys(lives);
  for (let i = 0; i < Number(arg ?? 27); i++)
    play(names[i % names.length], Number(seed ?? 1001) + i);
  report();
}
