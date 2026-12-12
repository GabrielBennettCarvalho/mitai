# 0001: React + TypeScript + Vite, localStorage first

Status: accepted for React, TypeScript and Vite. The localStorage and static hosting parts are replaced by 0004.

## Decision
A single-page app built with React, TypeScript in strict mode and Vite, hosted as a static site (GitHub Pages). Data is kept in the browser's localStorage, with JSON export/import.

## Why
- React + TypeScript is the stack that shows up most in job ads, and a static site is free to host.
- localStorage means no backend, accounts or hosting costs, so the first version is small enough to finish.
- Export/import keeps data from being trapped in one browser, and protects against the browser clearing it.

## Alternatives
- **Backend from day one** (e.g. Supabase or a small API with a database): syncs between devices and shows more on a CV, but adds auth, hosting and a much bigger first step.
- **Plain HTML/JS:** fewer moving parts, but less relevant to jobs.

## Consequences
- No sync between devices yet. All storage goes through the `LibraryStore` interface, so a backend can be added later without changing the rules or the UI.
