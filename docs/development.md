# Development

## Run locally

For a quick Windows preview, double-click **Years-Between.html** in the `dist` folder after `npm run build`. It opens directly in Chrome, including offline. Keep using the same file location and browser profile. This standalone copy has its own local save and cannot open your localhost save. Use the web preview below for installation or an existing browser life.

Use Node 24 and run `npm ci` on first checkout. Run `npm run dev` for development. For offline play run `npm run build` followed by `npm run preview` and open the printed localhost address online once. Keep using the same browser, hostname and port to access the same life. Clearing site data deletes the save.

Run `npm test` for simulation checks. After building, run `npm run test:ui` with Google Chrome installed for the browser checks. Check Settings for the version (the first two numbers come from `package.json`, and the last counts merges to `main` since they changed, or `0-local` for local builds). Open or return to the game online, or select **Check for updates** in Settings. If offline, reconnect and try again. Tap **Update available** above the journal to reload once the download finishes. If you have the game open in two tabs, tap it in each. The second tab can reload the downloaded version offline. For older copies without this button, close all game tabs and installed windows after the download and reopen. Existing version 1 and 2 saves upgrade on load. Older builds cannot open the upgraded save.

## Development checks

Follow [AGENTS.md](../AGENTS.md). Run `npm run check` at a code checkpoint for simulation, production build and two-worker Chrome tests. The browser runner starts a private preview on a free loopback port under `/Life-Sim/` and closes it on completion. To resume the original local save use `npm run preview -- --host 127.0.0.1 --port 4180 --strictPort` after building. Test new lives in an isolated browser.

### Context Graph

The repository includes `node scripts/graph.mjs lookup "basketball"` and `node scripts/graph.mjs docs-check`. Both work without an installed skill. For `context`, `impact` and `remember`, the launcher needs a separate Context Graph CLI. If unavailable, follow [the index](INDEX.md) and search by action ID or symbol, for example `rg 'playCup|hoop:' src tests e2e`.

Use `node scripts/graph.mjs context '@friendship'` or `npm run --silent graph -- impact "src/people.ts#interact"`. The launcher looks for the installed skill in `~/.agents/skills` and `~/.codex/skills`. For another install set `CONTEXT_GRAPH_CLI` to its `scripts/graph.cjs`. Gameplay and CI do not require this optional tool.

Start with a [topic](../ARCHITECTURE.md#current-simulation-and-storage) and open matching lines. Results default to 2,000 bytes of graph output, excluding diagnostics. Use `--budget 800` for a smaller query or `--depth 2` for indirect callers. For a chain use `path "first ID" "second ID"`. Use `--fresh` only to diagnose a stale cache. Check action strings, CSS and JSON fixtures directly when the graph cannot resolve them.

### Read-only Git

Prefer normal Git when available. For a stale checkout where Git cannot update its metadata, run `npm run --silent changes` and compare the printed commit to current GitHub main. If they match, review the listed paths against that commit. If the baseline is missing or the remote moved, reconcile the local files with current main first. Never assume a local edit was published just because the index is stale.

When publication is authorised, use a single GitHub tree and commit with the verified remote parent and a non-forced update guarded by the expected branch SHA. After verifying the remote commit and its tree, run `npm run changes -- --record COMMIT_SHA TREE_SHA` with both full IDs. Only the exact matching working tree can be recorded. The ignored local snapshot compares regular files and their Git blob IDs. It cannot sync Git, check the network, or detect permission-only changes. Review `git status -sb` as well.

## Deployment

[GitHub Actions](https://github.com/ktr6789/Life-Sim/actions/workflows/game.yml) runs installation, simulation tests, a production build and Chrome tests on pull requests and pushes to `main`. Only a successful main build publishes `dist` to GitHub Pages. Keep the Pages source set to GitHub Actions. Browser tests serve the production build under `/Life-Sim/` to catch broken relative paths and offline reloads.
