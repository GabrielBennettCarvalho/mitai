# Mitai

Mitai (見たい, "I want to watch") is a watch tracker for anime, TV and movies: what I've watched, what I'm watching, and what I want to watch. Built by Gabriel, a CS student at IST, Portugal, as a portfolio project. Long-term plans are in `docs/ROADMAP.md` and past decisions in `docs/decisions/`. Read them only when planning features, not on every task.

## Current phase: MVP
Build only this:
1. Add a title by searching (AniList for anime, TMDB for movies/TV) or by typing it in by hand
2. Status per title: Plan to watch / Watching / Completed / Dropped
3. Episode progress (with a +1 button), score 1–10, notes, start and finish dates
4. Library view with filters (status, type), search and sort
5. Saved in localStorage, plus JSON export/import

Nothing beyond the MVP gets built until the MVP is pleasant to use every day.

## Stack and architecture
- **App:** TypeScript (strict) + Vite + React. Plain React: no framework and no state-management library unless we agree to add one.
- **Tests:** Vitest. **Lint:** ESLint. CI runs typecheck, lint, tests and build on every push and PR.
- **Storage:** localStorage for now, behind the `LibraryStore` interface, so a backend can replace it later without touching the rules.
- **Metadata:** search goes through the `MetadataSource` interface. The UI never calls AniList or TMDB directly.
- Keep it simple. Ask before adding a dependency.

## Code structure
```
docs/             ROADMAP.md, decisions/
src/
  domain/         rules and types: pure TS, with the LibraryStore and MetadataSource interfaces
  sources/        AniListSource, TmdbSource
  storage/        LocalStorageStore, export/import
  ui/             React, grouped by feature (library/, search/, entry/), shared pieces in components/
```
- **Dependencies point inward.** `ui`, `sources` and `storage` use `domain`. `domain` never imports React, browser APIs or `fetch`.
- **Domain rules are pure functions on immutable data** (decision 0002). They take the current time as an argument instead of reading the clock, so they are easy to test.
- One module, one job. Small files with clear names.
- In `ui/`, code used by one feature lives in that feature's folder. It moves to `components/` once a second feature uses it.

## Engineering, not vibe coding
Claude writes a lot of the code, but I must be able to understand and defend every part of it in an interview.
- **Design before code.** Anything non-trivial starts with a plan that says *why*, not just *what*, and names the alternatives.
- **Nothing gets merged that I can't explain.** If a PR is too big to review properly, split it.
- **Tests are part of done.** Domain logic, sources and storage get unit tests. A bug fix comes with a test that reproduces the bug. A change is done when `npm run typecheck`, `npm run lint` and `npm test` pass, not when it looks like it works.
- **Fix causes, not symptoms.**
- **Name the shortcuts.** If something is a workaround, say so in the summary and leave a `TODO` explaining why.
- **No speculative code.** No abstractions or features "for later" beyond the agreed interfaces (`LibraryStore`, `MetadataSource`).
- **I write parts myself too.** When a piece is a good exercise (small, self-contained, teaches something real), offer it to me before writing it. Keep it to about an hour, because I also have exams. Set it up with the types, a stub and failing tests, then review what I write. I can say "you do it", and then Claude writes it as normal. Plumbing (config, boilerplate, CI) stays with Claude.

## How to work with me
- Mark Claude's suggestions as *proposed*, never *decided*.
- **Record few decisions.** Write a file in `docs/decisions/` only when a choice is hard to undo, shapes the architecture, or would surprise someone reading the code (stack, storage, data model, external APIs). Naming, styling, library-sized details and anything easy to change don't get one: the commit message is enough.
- Before a non-trivial change, give a short plan (files touched, approach, trade-offs) and wait for an OK.
- After a change, summarise what changed and why in a few lines. Don't paste whole files into chat.
- When a change adds tooling, config or a new pattern, end the summary with a short **New to this?** section: one line per item saying what it's for.
- Push back when I'm over-complicating things or drifting past the current phase.
- When I ask "why", explain properly.
- Be token-efficient: read only the files you need and keep replies short.
- Git: feature branches, small and clearly described commits, and a PR for each change.
