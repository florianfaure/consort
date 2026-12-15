# consortui

Install [Consort](https://consort.naybe-design.workers.dev)'s React blocks and components as source, and give your agents a skill and an MCP server to build with them.

Consort is a free, open-source library of React 19 + Tailwind CSS v4 blocks and components, with motion, sounds and accessibility built in.

## Add

```bash
npx consortui add inbox
```

Each item arrives as plain files in your project, with the Consort pieces it is built from, the npm packages it needs and the theme. `consortui` runs the [shadcn CLI](https://ui.shadcn.com/docs/cli) for you, with each item's full address: no registry to declare first. Its flags go to shadcn as they are: `-y`, `--overwrite`, `--cwd <dir>`, `--path <dir>`, `--dry-run`.

```bash
npx consortui list         # the blocks and components
npx consortui list --all   # every item that installs
```

## MCP

```bash
claude mcp add consort -- npx -y consortui mcp
```

For Cursor, VS Code, Codex and other clients, the command is `npx` with the arguments `-y consortui mcp`. The server gives your agent three tools: `list_items`, `get_item` (an item's props, keyboard behaviour, notes for AI and full source) and `install_command`.

## Skill

```bash
npx consortui skill            # .claude/skills/consort/, in this project
npx consortui skill --global   # ~/.claude/skills/consort/, for every project
```

Teaches your agent to build with Consort: which item for which job, the theme, the motion and the sounds. `--dir <folder>` installs it for an agent that reads skills from elsewhere. Run it again to update it.

## Docs

[consort.naybe-design.workers.dev/docs/cli](https://consort.naybe-design.workers.dev/docs/cli), [/docs/skill](https://consort.naybe-design.workers.dev/docs/skill) and [/docs/mcp](https://consort.naybe-design.workers.dev/docs/mcp).

MIT licensed.
