# 0002: Domain rules are pure functions on immutable data

Status: accepted

## Decision
Rules such as "reaching the last episode marks a title Completed" are pure functions: `(entry, input, now) => newEntry`. They never change their input and never read the clock themselves; the caller passes `now`.

## Why
- React re-renders when state is a *new* object. If the rules changed an object in place, the reference would stay the same and React would not see the change.
- React's StrictMode runs state updates twice in development. A pure update gives the same result both times; a mutating "+1 episode" would add 2.
- Entries are saved as JSON. Plain objects survive `JSON.parse`; class instances lose their methods and would need rebuilding.
- Passing `now` in makes the functions deterministic, so tests can check dates without mocking the clock.
- Pure functions are the easiest thing to unit test: input in, output out.

## Alternatives
- **A `Library` class that changes its entries in place** (the style used in CS Gacha): natural for OOP, but awkward with React state and harder to test in isolation.
- **A state library (Redux, Zustand):** not needed at this size.
