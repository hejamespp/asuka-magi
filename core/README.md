# Agent Standup (command line)

Your Claude Code, Codex and Mistral Vibe sessions as a live team call, without any editor. Free, MIT, and by default it never calls Claude: it reads the session files Claude Code, Codex, Mistral Vibe and Cowork already write, and calls Claude only to translate a call held in another language (French, Spanish or Brazilian Portuguese, or German, Danish, Japanese, Korean or Chinese once you say yes), or for the optional jokes.

```bash
npx @double_geste/agent-standup            # then open http://localhost:4747   (add --open to open it for you)
npx @double_geste/agent-standup status     # ✋ 1 needs you · ⚙ 3 working
```

Install once for status bars (faster than npx): `npm i -g @double_geste/agent-standup`

- **Claude Code status line**: in `~/.claude/settings.json` add `{ "statusLine": { "type": "command", "command": "agent-standup statusline" } }`
- **tmux**: `set -g status-right '#(agent-standup status --here)'`
- **Anything else**: `agent-standup status --json`

Full documentation, the VS Code extension, the desktop app and the demo: https://agent-standup.com · https://github.com/Atoll92/agent-standup.git

Unofficial: not affiliated with Anthropic, OpenAI or Mistral AI.
