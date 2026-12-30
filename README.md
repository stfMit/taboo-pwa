# Taboo Pass & Play (PWA)

A mobile-first, offline-first Progressive Web App for playing the **Taboo** party game on a single phone passed from player to player — only one device is needed for the whole table. Built with React, Vite and plain JavaScript; game UI, rules and card decks are in Romanian.

Status: no code yet. The planned increments are listed in `docs/ROADMAP.md`, and the complete game rules adapted for pass-and-play are in `docs/GAME_RULES.md`.

## Features

| Feature | Interface | Since |
| --- | --- | --- |
| None yet | | |

## Requirements

- Node.js 22 or newer, with npm
- Git, and GitHub CLI (`gh`) for pull requests
- A modern browser (mobile or desktop DevTools mobile emulation) for manual and PWA checks
- A coding agent that reads skills, for example Antigravity CLI (`agy`)

## Development workflow

Every change is a task that goes through eight phases, each one a skill in `.agents/skills/`; the rules are in `AGENTS.md`. A task starts with `/task-scoping`, which takes the next roadmap item when it gets no request. The later phases (`/task-planning`, `/task-plan-critique`, `/task-development`, `/task-code-review`, `/task-testing`, `/task-gitops`, `/task-doc-updates`) find the task from the current branch. The files of a task are in `work/<slug>/` while it is open and in `work/done/<slug>/` after it is finished.

The skills do not depend on this project; `.agents/README.md` explains how to use them in another one.
