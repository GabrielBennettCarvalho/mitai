# Mitai

Mitai (見たい, "I want to watch") is a watch tracker for anime, TV and movies: what I've watched, what I'm watching, and what I want to watch. Built by Gabriel, a CS student at IST, Portugal, as a portfolio project. Long-term plans are in `docs/ROADMAP.md` and past decisions in `docs/decisions/`. Read them only when planning features, not on every task.

## Current phase: MVP
Build only this:
1. Add a title by searching TMDB in any language, or by typing it in by hand
2. Status per title: Plan to watch / Watching / Completed / Dropped
3. Progress in episodes watched across the series (with a +1 button), score 1–10 for the whole series, notes, start and finish dates
4. Home opens on what I'm watching now; the full library has filters (status, type), search and sort
5. Saved on our server behind a login, with only my account at first

Build one thin path end to end first: search for a series, add it, see it in the list. Nothing beyond the MVP gets built until the MVP is pleasant to use every day.

## Stack and architecture
- **App:** TypeScript (strict) + Vite + React. Plain React: no framework and no state-management library unless we agree to add one.
- **Tests:** Vitest. **Lint:** ESLint. CI runs typecheck, lint, tests and build on every push and PR.
- **API:** our own, in TypeScript, with Hono for the endpoints and Drizzle to talk to Postgres (decision 0004). Login and hosting are not chosen yet.
- **Data:** the shared catalogue (copied from outside sources) is kept apart from each user's library. Every library row belongs to a user, and the API checks that on every request.
- **Metadata:** TMDB for everything (decision 0003). Only our API calls it, through the `MetadataSource` interface, and the key stays on the server.
- Keep it simple. Ask before adding a dependency.

## Code structure
One repository with npm workspaces. Run the scripts in the root `package.json`.
```
docs/             ROADMAP.md, decisions/
domain/src/       @mitai/domain: types, rules, library filtering, the MetadataSource interface
  testing/        makeTitle and makeEntry, for tests only
web/src/          @mitai/web: the React site
  api/client.ts   the only code that calls our API
  router.tsx      page addresses, Link and navigate
  ui/             library/, search/, layout/, theme/, shared pieces in components/
  ui/styles/      tokens.css has every colour and size
api/src/          @mitai/api: the server
  app.ts          the endpoints; server.ts starts them
  db/             tables (schema.ts) and queries
  tmdb/           TmdbSource, the only code that talks to TMDB
api/migrations/   generated SQL: change schema.ts, then run `npm run db:generate --workspace api`
```
- **Run it:** `npm run dev:api` (port 3000) and `npm run dev` (the site, port 5173), in two terminals. The TMDB token goes in `api/.env`, copied from `api/.env.example`. Never commit it or paste it in chat.
- **Local database:** PGlite, which is Postgres inside Node, saved in `api/.data/`. Tests use one in memory.
- **No login yet:** the API uses one fixed user and only listens on this computer. It must not be deployed until there is a login.
- **Dependencies point inward.** `web` and `api` use `domain` through `@mitai/domain` and never import each other. `domain` never imports React, browser APIs, `fetch` or the database; its `tsconfig.json` makes browser code a compile error.
- **Domain rules are pure functions on immutable data** (decision 0002). They take the current time as an argument instead of reading the clock, so they are easy to test.
- One module, one job. Small files with clear names.
- **Styling:** each component has its own `.module.css` next to it. Colours and sizes come only from `tokens.css`, which has a light and a dark value for each. Text needs 4.5:1 contrast and controls 3:1, so measure before changing a colour. Yellow means "do this" and nothing else.
- In `ui/`, code used by one feature lives in that feature's folder. It moves to `components/` once a second feature uses it.

## Engineering, not vibe coding
Claude writes a lot of the code, but I must be able to understand and defend every part of it in an interview.
- **Design before code.** Anything non-trivial starts with a plan that says *why*, not just *what*, and names the alternatives.
- **Nothing gets merged that I can't explain.** If a PR is too big to review properly, split it.
- **Tests are part of done.** Domain logic, sources and storage get unit tests. A bug fix comes with a test that reproduces the bug. A change is done when `npm run typecheck`, `npm run lint` and `npm test` pass, not when it looks like it works.
- **Fix causes, not symptoms.**
- **Name the shortcuts.** If something is a workaround, say so in the summary and leave a `TODO` explaining why.
- **No speculative code.** No abstractions or features "for later" beyond the agreed interface (`MetadataSource`).
- **I write parts myself too, but exercises are not the focus.** Once a design is agreed, offer me a piece if writing it teaches something real (small, self-contained, about an hour, because I also have exams). If I take it, set it up with a stub and failing tests, then review what I write. Otherwise Claude writes it and I review. Plumbing (config, boilerplate, CI) stays with Claude.

## Designing together
Deciding what exists and why is the part I most want to be in, more than filling in functions.
- **Agree on the domain first.** Types, rules and what a feature does are settled with me before any code, stub or test. If Claude made up a type or a rule, say so.
- **Ask me how I'd use it, then propose something concrete.** I know what I want from the app; Claude knows more about how to build it. Don't hand me the modelling as homework or quiz me on simple things.
- **Bring me the real engineering trade-offs.** For each one: the options, what each makes easy or hard, how costly it is to undo, which one Claude would pick, and what would change its mind. Typical ones: what is one record, my data vs data copied from an API, stored vs calculated, browser vs server.
- **Don't ask about trivia.** If it's easy to change later, pick something sensible and mention it in one line.
- **One decision at a time,** starting with the one that affects the most.
- **Past decisions can be reopened** when a new idea puts them in question. Say which one and why.

## How to work with me
- Mark Claude's suggestions as *proposed*, never *decided*.
- **Record few decisions.** Write a file in `docs/decisions/` only when a choice is hard to undo, shapes the architecture, or would surprise someone reading the code (stack, storage, data model, external APIs). Naming, styling, library-sized details and anything easy to change don't get one: the commit message is enough.
- Before a non-trivial change, give a short plan (files touched, approach, trade-offs) and wait for an OK.
- After a change, summarise what changed and why in a few lines. Don't paste whole files into chat.
- When a change adds tooling, config or a new pattern, end the summary with a short **New to this?** section: one line per item saying what it's for.
- Push back when I'm over-complicating things or drifting past the current phase.
- When I ask "why", explain properly.
- When I correct how we work, update this file and tell me what changed. Keep it short: rewrite or remove old rules instead of piling up new ones.
- Be token-efficient: read only the files you need and keep replies short.
- Git: feature branches, small and clearly described commits, and a PR for each change.
