# Roadmap

Ideas for after the MVP. Nothing here is planned in detail yet.

## Ideas
- **Priority watchlist.** Order "Plan to watch" by priority (drag to reorder, or tiers like "next up / soon / someday"), so the top of the list answers "what do I watch tonight?".
- **New episode alerts** for titles I'm watching. AniList gives each airing anime its next episode and airing time; TMDB has air dates for TV.
- **New season alerts** for titles I've finished. Probably needs AniList as a second source: it lists announced seasons early, and TMDB sometimes adds a new anime season to the old one (decision 0003).
- **Recommendations** based on what I score highly, starting from the similar titles TMDB and AniList already offer. TMDB's terms don't allow using its data for machine learning (decision 0003).
- **What people say about a title.** Start with links to its Reddit search and IMDb page; showing comments inside the app needs a check of what each site allows.
- **Rewatches.** Each time I watch something has its own dates and progress, and the earlier ones are kept.
- **Opening it to other people.** The checklist is in decision 0004.
- JSON export and import.
- Stats: hours watched, genres, scores over time.
- **Profile customization, maybe gamified (TBD).** A profile with titles and other things to unlock or pick, possibly earned by watching. What you earn, and how, is still open.
- Import from MyAnimeList, AniList and Letterboxd exports.
- Install as an app (PWA).
- An "On hold" status.

## Open questions
- **How alerts reach me.** The server can check for new episodes on a schedule. Are they shown in the app, pushed by the browser, or sent by email?
- Does a priority list replace sorting "Plan to watch", or sit alongside it?
