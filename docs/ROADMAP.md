# Roadmap

Ideas for after the MVP. Nothing here is planned in detail yet.

## Ideas
- **Priority watchlist.** Order "Plan to watch" by priority (drag to reorder, or tiers like "next up / soon / someday"), so the top of the list answers "what do I watch tonight?".
- **New episode alerts** for titles I'm watching. AniList gives each airing anime its next episode and airing time; TMDB has air dates for TV.
- **New season alerts** for titles I've finished. AniList links a show to its sequels ("relations"); TMDB lists a show's seasons.
- Syncing between devices (needs accounts and a backend).
- Stats: hours watched, genres, scores over time.
- Import from MyAnimeList, AniList and Letterboxd exports.
- Install as an app (PWA).
- An "On hold" status.

## Open questions
- **Alerts without a server.** Checking for new episodes while the app is open needs no backend, but you'd only see alerts when you open it. Real notifications while it's closed need a server, or a scheduled job (a GitHub Actions cron, say) plus web push. Which is worth it?
- Does a priority list replace sorting "Plan to watch", or sit alongside it?
