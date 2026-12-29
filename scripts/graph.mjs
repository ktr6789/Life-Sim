import { spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";

if (["lookup", "docs-check"].includes(process.argv[2])) {
  await import("./docs.mjs");
} else {
  const cli =
    process.env.CONTEXT_GRAPH_CLI ||
    [".agents", ".codex"]
      .map((dir) =>
        join(homedir(), dir, "skills", "context-graph", "scripts", "graph.cjs"),
      )
      .find((file) => existsSync(file));
  if (!cli || !existsSync(cli)) {
    console.error(
      "Set CONTEXT_GRAPH_CLI to the installed graph.cjs path or use targeted source searches.",
    );
    process.exit(1);
  }
  const [command = "map", ...args] = process.argv.slice(2);
  if (command !== "remember" && command !== "watch") {
    if (!args.includes("--budget")) args.push("--budget", "2000");
    if (
      ["context", "deps", "impact"].includes(command) &&
      !args.includes("--depth")
    )
      args.push("--depth", "1");
  }
  const result = spawnSync(process.execPath, [cli, ".", command, ...args], {
    stdio: "inherit",
  });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}
