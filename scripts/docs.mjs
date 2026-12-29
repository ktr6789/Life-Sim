import { readFileSync, readdirSync, existsSync } from "node:fs";
import { posix as path } from "node:path";

const read = (file) => readFileSync(file, "utf8");
const files = [
  ...readdirSync(".").filter((f) => f.endsWith(".md")),
  ...readdirSync("docs", { recursive: true })
    .filter((f) => f.endsWith(".md"))
    .map((f) => "docs/" + f.replaceAll("\\", "/")),
];
const pages = new Map(files.map((f) => [f, read(f).split(/\r?\n/)]));
const { topics } = JSON.parse(read("context.graph.json"));
// Reuse the human index to break ties between sections matching the same term.
const guides = new Map();
for (const line of pages.get("docs/INDEX.md")) {
  const match = line.match(/\]\(([^)]+)\).*@([\w-]+)/);
  if (match) guides.set(match[2], "docs/" + match[1]);
}
const aliases = [
  [
    /pop the question|marry|wedding|engagement|marriage|divorce|dating/,
    "marriage",
    "romance",
  ],
  [/\b(?:promotions?|careers?|jobs?|employment)\b/, "career", "careers"],
  [/\brent|housing|flatmate|housemate/, "housing", "housing"],
  [
    /phone update|update available|service worker|deployment/,
    "update available",
    "github-pages",
  ],
  [/backup|restore|save game|save slots/, "save", "backups"],
  [/parent|childhood|recipe tin/, "parent", "parents"],
];

function category(file) {
  return file.match(/^docs\/(design|architecture|decisions)\//)?.[1] ?? "other";
}

function lookup(args) {
  const i = args.indexOf("--budget");
  const limit = i < 0 ? 2000 : Number(args.splice(i, 2)[1]);
  const filters = args.filter((a) => a.startsWith("--")).map((a) => a.slice(2));
  if (filters.some((f) => !["design", "decisions", "architecture"].includes(f)))
    throw Error("Unknown lookup option");
  const query = args
    .filter((a) => !a.startsWith("--"))
    .join(" ")
    .toLowerCase()
    .replace(/^@/, "")
    .trim();
  if (!query || !Number.isSafeInteger(limit) || limit < 1)
    throw Error(
      'Use lookup "topic" [--design | --decisions | --architecture] [--budget bytes]',
    );
  const [, keyword, topic] =
    aliases.find(([pattern]) => pattern.test(query)) ?? [];
  const words = query
    .replace("pop the question", "marriage")
    .split(/\W+/)
    .filter(
      (w) =>
        w.length > 2 &&
        ![
          "the",
          "and",
          "for",
          "how",
          "can",
          "with",
          "from",
          "when",
          "you",
          "add",
          "our",
        ].includes(w),
    );
  const score = (text) => {
    const s = text.toLowerCase();
    const tokens = s.split(/\W+/);
    return (
      (s.includes(query) ? 12 : 0) +
      (!s.includes(query) && keyword && s.includes(keyword) ? 5 : 0) +
      words.filter((w) => tokens.includes(w)).length
    );
  };
  const groups = new Map();
  for (const [file, lines] of pages) {
    const kind = category(file);
    if (filters.length && !filters.includes(kind)) continue;
    let heading = "";
    lines.forEach((line, n) => {
      if (/^#+ /.test(line)) heading = line.replace(/^#+ /, "");
      const id = line.match(/^\| (D\d+) \|/)?.[1];
      if (kind === "decisions" && !id) return;
      const relevance = score(line);
      const rank =
        relevance +
        (kind === "architecture" &&
        topic &&
        line.startsWith("| @" + topic + " |")
          ? filters.includes("architecture")
            ? 25
            : 5
          : 0) +
        (relevance && guides.get(topic) === file ? 3 : 0) +
        (id?.toLowerCase() === query ? 100 : 0);
      if (
        !rank ||
        ["docs/INDEX.md", "DECISIONS.md", "GAME_DESIGN.md"].includes(file)
      )
        return;
      if (/^d\d+$/i.test(query) && id?.toLowerCase() !== query) return;
      const key = id ?? file + heading;
      const desc = id
        ? line
            .split("|")
            .slice(1, 4)
            .map((c) => c.trim())
            .join(" · ")
        : heading;
      if (!groups.has(key) || groups.get(key).rank < rank)
        groups.set(key, {
          kind,
          rank,
          text:
            file +
            ":" +
            (n + 1) +
            " " +
            (id && !/^d\d+$/.test(query) && !filters.length
              ? desc.split(" · ").slice(0, 2).join(" · ")
              : desc),
        });
    });
  }
  const output = [];
  if (!filters.length && !/^d\d+$/.test(query)) {
    const hits = Object.keys(topics)
      .map((t) => [
        t,
        score(t + " " + topics[t]) + (topic === t || query === t ? 50 : 0),
      ])
      .filter(([, v]) => v)
      .sort((a, b) => b[1] - a[1]);
    if (hits.length)
      output.push(
        "Graph " +
          hits
            .slice(0, 3)
            .map(([t]) => "@" + t)
            .join(" "),
      );
  }
  const sorted = [...groups.values()].sort((a, b) => b.rank - a.rank);
  const counts = { design: 0, decisions: 0, architecture: 0, other: 0 };
  for (const hit of sorted)
    if (++counts[hit.kind] <= (filters.length ? 5 : 2)) output.push(hit.text);
  const text = (output.join("\n") || "No matches. Try docs/INDEX.md.") + "\n";
  const bytes = Buffer.from(text);
  let end = Math.min(limit, bytes.length);
  while ((bytes[end] & 192) === 128) end--;
  process.stdout.write(bytes.subarray(0, end));
}

function check() {
  const errors = [],
    ids = new Set(),
    links = new Map();
  for (const [file, lines] of pages) {
    const targets = [];
    for (const line of lines) {
      const id = line.match(/^\| (D\d+) \|/)?.[1];
      if (category(file) === "decisions" && id) {
        if (ids.has(id)) errors.push("Duplicate " + id);
        ids.add(id);
      }
      for (const [, target] of line.matchAll(/\]\(([^)]+)\)/g)) {
        if (/^\w+:/.test(target)) continue;
        const [name, anchor] = target.split("#");
        const dest = name ? path.join(path.dirname(file), name) : file;
        if (!existsSync(dest)) errors.push(file + " missing " + dest);
        targets.push(dest);
        if (
          anchor &&
          pages.has(dest) &&
          !pages.get(dest).some(
            (h) =>
              h.startsWith("#") &&
              h
                .replace(/^#+ /, "")
                .toLowerCase()
                .replace(/[^\p{L}\d -]/gu, "")
                .replaceAll(" ", "-") === anchor,
          )
        )
          errors.push(file + " missing " + target);
      }
    }
    links.set(file, targets);
  }
  const seen = new Set(["docs/INDEX.md"]);
  for (const f of seen) for (const dest of links.get(f) ?? []) seen.add(dest);
  for (const file of files)
    if (file.startsWith("docs/") && !seen.has(file))
      errors.push("Unlinked " + file);
  for (const topic of [...guides.keys(), ...aliases.map((a) => a[2])])
    if (!Object.hasOwn(topics, topic)) errors.push("Unknown topic " + topic);
  for (let n = 1; n <= ids.size; n++) {
    const expected = "D" + String(n).padStart(2, "0");
    if (!ids.has(expected)) errors.push("Missing " + expected);
  }
  if (!ids.size) errors.push("No decision rows found");
  if (errors.length) throw Error(errors.join("\n"));
  console.log(
    pages.size + " documents checked, " + ids.size + " distinct decisions",
  );
}
if (process.argv[2] === "docs-check") check();
else lookup(process.argv.slice(3));
