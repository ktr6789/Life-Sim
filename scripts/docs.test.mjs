import {
  mkdtempSync,
  mkdirSync,
  copyFileSync,
  writeFileSync,
  rmSync,
} from "node:fs";
import { join, resolve } from "node:path";
import { tmpdir } from "node:os";
import { execFileSync, spawnSync } from "node:child_process";
import assert from "node:assert/strict";
import { test, vi } from "vitest";

const lookup = (...args) =>
  execFileSync(process.execPath, ["scripts/graph.mjs", "lookup", ...args], {
    encoding: "utf8",
    env: { ...process.env, CONTEXT_GRAPH_CLI: "missing" },
  });

// Each lookup starts its own Node process, which is slow on a busy machine.
vi.setConfig({ testTimeout: 20_000 });

test("plain English routes to the right guide, graph topic and decision", () => {
  const result = lookup("pop the question");
  assert.match(
    result,
    /^Graph @romance.*\ndocs\/design\/relationships.md:\d+ Dating and family/,
  );
  assert.match(result, /docs\/decisions\/relationships\.md:\d+ D46 /);
  assert.match(lookup("phone updates"), /^Graph @github-pages/);
  assert.match(lookup("promotion", "--design"), /^docs\/design\/careers\.md/);
  assert.match(lookup("parent"), /^Graph @parents/);
});
test("filter by decision or design and respect byte budgets", () => {
  assert.match(
    lookup("D135", "--decisions"),
    /^docs\/decisions\/development\.md:\d+ D135 /,
  );
  assert.doesNotMatch(lookup("marriage", "--design"), /decisions\/|Graph/);
  const result = lookup("marriage", "--budget", "130");
  assert.ok(Buffer.byteLength(result) <= 130);
  assert.ok(!result.includes("\uFFFD"));
});

test("architecture searches stay within implementation guides", () => {
  const result = lookup("housing", "--architecture").trim().split("\n");
  assert.match(result[0], /work-housing\.md/);
  assert.match(
    lookup("promotion", "--architecture"),
    /^docs\/architecture\/work-housing\.md/,
  );
  assert.match(
    lookup("phone updates", "--architecture"),
    /^docs\/architecture\/saves\.md/,
  );
  for (const line of result) assert.ok(line.startsWith("docs/architecture/"));
});

test("decision IDs are unique across guides", () => {
  const dir = mkdtempSync(join(tmpdir(), "life-docs-"));
  try {
    mkdirSync(join(dir, "docs", "decisions"), { recursive: true });
    const check = () =>
      spawnSync(
        process.execPath,
        [resolve("scripts/graph.mjs"), "docs-check"],
        { cwd: dir, encoding: "utf8" },
      );
    copyFileSync("context.graph.json", join(dir, "context.graph.json"));
    writeFileSync(
      join(dir, "docs", "INDEX.md"),
      "[One](decisions/one.md) [Two](decisions/two.md)",
    );
    const row = (file, id) =>
      writeFileSync(
        join(dir, "docs", "decisions", file + ".md"),
        "| " + id + " | Decision | Reason |",
      );
    row("one", "D01");
    row("two", "D02");
    const valid = check();
    assert.equal(valid.status, 0, valid.stderr);
    row("two", "D01");
    const result = check();
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /Duplicate D01/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
