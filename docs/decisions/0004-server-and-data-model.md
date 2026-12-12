# 0004: Our own API, with the catalogue separate from each user's library

Status: accepted. Replaces the storage and hosting parts of 0001.

## Decision
- **One record per whole series**, with its seasons inside. The score is for the series, not per season.
- **Two kinds of data, kept apart:**
  - **Catalogue:** title, poster, seasons, episode counts. Copied from an outside source, shared by all users, and refreshed over time.
  - **Library:** one user's status, progress, score, notes and rewatches, pointing at a series in the catalogue. A catalogue refresh never touches it.
- **Store what the user chose, calculate the rest.** Status is stored. "Up to date" and "3 episodes left" are worked out from progress and the catalogue, so they stay right when a new episode comes out.
- **Only fill in dates we know.** Start and finish dates are set while following along (+1, or finishing something being watched). Catching up or marking an old show as Completed leaves them empty, and the user can fill them in. A wrong date looks just like a right one, so a guess would quietly spoil any statistics.
- **Keep a history of progress changes from the first +1.** The entry only holds the current total. Charts like "episodes per day" need to know when, and what isn't recorded can't be recovered later. Each row also says whether it came from watching episodes or from changing the status, because marking a series Completed can add 28 episodes at once.
- **A series that is still being released can't be Completed.** Having seen every episode so far leaves it Watching. It becomes Completed on the last episode of a series that has ended.
- **A TypeScript API with Postgres** holds both. The site only talks to our API.
- **Drizzle for the database, Hono for the endpoints.** With Drizzle, changing a column breaks the code that uses it at compile time, and its queries stay close to SQL. It's still below version 1.0, so updates may need changes on our side. The site gets its types from `domain` instead of from Hono, because importing them from `api` would pull server code into the site's type check. Prisma hides more of the SQL; Express is better known but does less for us.
- **One repository, three packages:** `domain`, `web` and `api`. Both sides use the same types and rules, and a change to both is one commit. Two repositories would mean publishing or copying `domain`.
- **Built for many users, opened to one.** Every library row belongs to a user and the API checks that on every request. At first only Gabriel's account can log in.

## Why
- I think of progress as "halfway through the series", so status, score and rewatches belong to the series.
- The two kinds of data change for different reasons. Mixed together, refreshing a series could damage what the user wrote.
- A server gives us sync, new-season alerts while the app is closed, and a place to keep API keys.
- Adding a user to every row now is cheap. Adding it later means migrating data and rechecking every query.

## Alternatives
- **One record per season:** matches AniList and keeps progress simple, but the series' own score and rewatches have no home. Would win if I scored each season.
- **Supabase:** far less work and login is included, but the rules would live in the browser or in SQL, and it's hard to leave.
- **A Python API:** about the same work for the API itself, but the site and the API could no longer share types and rules. Would win for a Python-focused CV, or if we build our own recommendations (which could still be a separate service later).

## Consequences
- It takes longer to get something usable, and the API and database need hosting. So we build one thin path first: search for a series, add it, see it in the list.
- Login uses an existing library or provider, never our own password code.

## Before letting other people in
Open sign-up, rate limits, account deletion and data export (GDPR), and an email to TMDB to confirm that a public, free site is fine. Their terms are vague about it. If we use AniList by then, check its terms too.
