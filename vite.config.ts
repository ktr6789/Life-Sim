import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { defineConfig } from "vite";

const git = (...args: string[]) =>
  execFileSync("git", args, { encoding: "utf8" }).trim();
// Raise "version" in package.json for a new release. The last number counts merges to main since then.
function version() {
  const [major, minor] = JSON.parse(
    readFileSync("package.json", "utf8"),
  ).version.split(".");
  let publishes = "0-local";
  if (process.env.GITHUB_ACTIONS) {
    const raised = git(
      ...["log", "--first-parent", "-m", "-1", "--format=%H"],
      ...['-G"version": "', "--", "package.json"],
    ).split("\n")[0];
    publishes = git("rev-list", "--first-parent", "--count", raised + "..HEAD");
  }
  return `${major}.${minor}.${publishes}`;
}

export default defineConfig({
  base: "./",
  define: {
    "import.meta.env.VITE_VERSION": JSON.stringify(version()),
  },
  build: { license: { fileName: "licenses.txt" } },
});
