# pi-config

My personal setup for the [Pi coding agent](https://pi.dev). I use it as the `~/.config/pi/agent` submodule in my [dotfiles](https://github.com/maxdswain/.dotfiles), but you can also take individual extensions or skills.

## What's inside

| Extension | What it does |
| --- | --- |
| [Interactive subagents](extensions/subagents/) | Runs a worker, scout, or researcher in its own terminal pane. Start Pi inside tmux or Herdr; the extension picks the backend automatically. Adapted from [pi-interactive-subagents](https://github.com/amosblomqvist/pi-interactive-subagents). |
| [Browser](extensions/browser/README.md) | Drives headless Chromium to interact with pages, inspect console and network activity, and take screenshots. |
| [Web fetch](extensions/web-fetch/) | Fetches a URL and returns its readable content as Markdown. |
| [Ask user question](extensions/ask-user-question.ts) | Lets the agent pause and ask you a question with selectable answers. |
| [Context](extensions/context.ts) | Adds `/context` to visualize how much of the context window is in use. |

The [PDF reader skill](skills/pdf-reader/SKILL.md) extracts, searches, and renders PDF pages. [settings.json](settings.json) selects `openai-codex/gpt-6.3-astra` with high thinking and pins four Pi packages: `pi-tasks`, `pi-codex-search`, [pi-usage](https://github.com/narumiruna/pi-extensions/tree/main/packages/pi-usage) (`/usage` shows provider usage and limits), and [observational memory](https://github.com/amosblomqvist/pi-observational-memory) (`/om on` to enable it for a session).

## Use this config

For a fresh Pi install, clone into the default agent directory:

```sh
git clone https://github.com/maxdswain/pi-config.git ~/.pi/agent
cd ~/.pi/agent
```

If you're using my [dotfiles](https://github.com/maxdswain/.dotfiles), skip the clone and run `cd ~/.config/pi/agent` instead. Install the extension dependencies, then start Pi:

```sh
npm ci --prefix extensions/web-fetch
(cd extensions/browser && npm ci && npx playwright-core install chromium)
pi
```
