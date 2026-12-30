# Working on Years Between

Read [AGENTS.md](AGENTS.md) for the shared development workflow and [HANDOFF.md](HANDOFF.md) once at the start of each chat. The handoff records the latest checkpoint and suggested next work. Follow the owner’s latest request.

Before choosing work, read [the vision](AGENTS.md#know-the-vision-first) and the design and decision guides it links. The roadmap and handoff alone are not enough.

Use [the documentation index](docs/INDEX.md) to find a feature. For example, `node scripts/graph.mjs lookup "basketball"` and `node scripts/graph.mjs docs-check` work from the checkout alone. If the optional Context Graph CLI is unavailable, use the architecture guides and search the source, action IDs and tests directly.

Check [who works on what](AGENTS.md#who-works-on-what) before choosing a task, because the owner and a contributor have separate areas. Use separate branches and separate working directories for simultaneous edits. Check for upstream changes before publishing and preserve other contributors’ work. See [development and deployment](docs/development.md).
