# project-agentizer

**English** · [Español](README.es.md)

Two [OpenCode](https://opencode.ai) agents that onboard a project for AI-assisted development:

- **`project-agentizer`** explores a project, asks what it cannot infer, and drafts its `AGENTS.md` (plus a `DESIGN.md` when the project has a UI). It only writes Markdown, asks before every write, and runs read-only Git commands only.
- **`agent-designer`** designs and audits project-specific OpenCode agents: scope, permissions, skills, and collaboration. `project-agentizer` hands off to it once the documentation is approved and OpenCode is the target platform.

## Requirements

- OpenCode V2
- Node.js 18 or newer (for the installer only)

## Install

Globally, for every project (`~/.config/opencode/agents`):

```sh
npx github:jescobaro/project-agentizer
```

For the current project only (`.opencode/agents`):

```sh
npx github:jescobaro/project-agentizer --project
```

| Option | Effect |
|---|---|
| `--project` | Install into `./.opencode/agents` |
| `--dir <path>` | Install into a custom agents directory |
| `--uninstall` | Remove the agents; asks before removing a locally modified file |
| `--force` | Overwrite or remove without asking |
| `--dry-run` | Show what would happen without writing anything |

The installer never overwrites an agent you have changed unless you confirm or pass `--force`. OpenCode reloads agents automatically; run `/reload` if they do not appear.

To install manually, copy the files in [`agents/`](agents/) into one of those directories.

## Use

Select **project-agentizer** as the primary agent in a project, or ask your current agent:

```text
Use the project-agentizer subagent to onboard this project.
```

It will ask which coding-agent platforms the project targets, gather context, show the `AGENTS.md` / `DESIGN.md` drafts for approval, and only then write them.

### Language

Both agents reply in the language you write in (English when it is unclear), but everything they produce — documentation, agent definitions, code, and examples — is written in English. Ask explicitly if you want a specific file in another language.

## Configure

Neither agent pins a model, so they use the session's model. To choose one, add an override to your `opencode.jsonc`:

```jsonc
{
  "agents": {
    "project-agentizer": { "model": "anthropic/claude-sonnet-5-5" },
    "agent-designer": { "model": "anthropic/claude-opus-5-5#high" }
  }
}
```

### Optional companions

`agent-designer` uses these when they are installed and works without them:

- the `find-skills` skill, to search for skills to recommend;
- a `skill-builder` subagent, to create custom skills.

### Recommended Git safety policies

Both agents already restrict their own shell access to read-only Git. To hard-deny destructive Git commands for every agent, add global policies to `~/.config/opencode/opencode.jsonc`:

```jsonc
{
  "policies": [
    { "action": "tool.use", "resource": "shell:git push *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git reset *--hard*", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git clean *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git rebase *", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git commit *--amend*", "effect": "deny" },
    { "action": "tool.use", "resource": "shell:git restore *", "effect": "deny" }
  ]
}
```

## Development

```sh
npm test
```

## License

[MIT](LICENSE)
