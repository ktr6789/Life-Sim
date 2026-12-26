// Read-only Git fallback for a checkout whose HEAD cannot follow GitHub.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  writeFileSync,
} from "node:fs";

const git = (args, input) =>
  execFileSync("git", args, { encoding: "utf8", input });
const cache = ".context-graph/published.json";
const [flag, commit, tree] = process.argv.slice(2);
const recording = flag === "--record";
const sha = (value) => /^[a-f0-9]{40}$/.test(value);
if (recording ? !sha(commit) || !sha(tree) : flag || !existsSync(cache)) {
  console.error(
    "No usable baseline. After verifying GitHub main, run npm run changes -- --record COMMIT_SHA TREE_SHA.",
  );
  process.exit(1);
}

// Ask Git for blob IDs using the checkout's line-ending rules. Never stage files.
const tracked = git(["ls-files", "--stage", "-z"]).split("\0").filter(Boolean);
const modes = new Map();
for (const entry of tracked) {
  const match = /^(100644|100755) [a-f0-9]{40} 0\t(.+)$/.exec(entry);
  if (!match)
    throw Error(
      "Unsupported index entry or merge conflict. Inspect git status.",
    );
  modes.set(match[2], match[1]);
}
const others = git(["ls-files", "--others", "--exclude-standard", "-z"])
  .split("\0")
  .filter(Boolean);
const paths = [...modes.keys(), ...others].filter((path) => existsSync(path));
if (paths.some((path) => /[\r\n"]/.test(path) || !lstatSync(path).isFile()))
  throw Error("Unsupported path or file type. Inspect git status.");
const ids = git(["hash-object", "--stdin-paths"], paths.join("\n") + "\n")
  .trim()
  .split("\n");
if (ids.length !== paths.length || !ids.every(sha))
  throw Error("Incomplete Git blob list");
const files = new Map(
  paths.map((path, i) => [path, [modes.get(path) || "100644", ids[i]]]),
);

// Reproduce the regular-file Git tree in memory. Reject a snapshot if even one
// tracked or unignored file differs from the specified published tree.
function treeId(entries) {
  const folders = new Map();
  const rows = [];
  for (const [path, [mode, id]] of entries) {
    const slash = path.indexOf("/");
    if (slash < 0) rows.push([path, mode, id]);
    else {
      const dir = path.slice(0, slash);
      if (!folders.has(dir)) folders.set(dir, []);
      folders.get(dir).push([path.slice(slash + 1), [mode, id]]);
    }
  }
  for (const [dir, children] of folders)
    rows.push([dir, "40000", treeId(children)]);
  const key = ([name, mode]) =>
    Buffer.from(name + (mode === "40000" ? "/" : ""));
  rows.sort((a, b) => Buffer.compare(key(a), key(b)));
  const body = Buffer.concat(
    rows.flatMap(([name, mode, id]) => [
      Buffer.from(mode + " " + name + "\0"),
      Buffer.from(id, "hex"),
    ]),
  );
  return createHash("sha1")
    .update("tree " + body.length + "\0")
    .update(body)
    .digest("hex");
}

if (recording) {
  const actual = treeId(files);
  if (actual !== tree)
    throw Error(
      "Working files differ from the supplied tree. Baseline unchanged.",
    );
  mkdirSync(".context-graph", { recursive: true });
  writeFileSync(cache, JSON.stringify({ commit, tree, files: [...files] }));
  console.log("Verified working files against tree", tree, "for", commit);
} else {
  const saved = JSON.parse(readFileSync(cache, "utf8"));
  const prior = new Map(saved.files);
  if (!sha(saved.commit) || treeId(prior) !== saved.tree)
    throw Error("Invalid cached comparison. Verify main again.");
  console.log(
    "Local comparison only. Verify GitHub main still matches",
    saved.commit,
  );
  console.log("Base tree", saved.tree);
  const changes = [];
  for (const path of new Set([...prior.keys(), ...files.keys()])) {
    if (!files.has(path)) changes.push("D " + path);
    else if (!prior.has(path)) changes.push("A " + path);
    else if (String(files.get(path)) !== String(prior.get(path)))
      changes.push("M " + path);
  }
  console.log(changes.join("\n") || "No local changes since this checkpoint.");
}
