# 0003: TMDB for everything, progress counted in episodes

Status: accepted. Replaces the first version, which used AniList for anime.

## Decision
- **TMDB is the only source** for anime, TV and movies. Our API calls it, so the key stays on the server. A title can also be added by hand, with no source.
- **Progress is the number of episodes watched across the whole series** ("31 of 38"), not a season and episode. Specials don't count. The season is only shown, when the source has it.
- **The catalogue keeps every name TMDB knows for a title** (original, translated, alternative), so searching the library works in any language too.

## Why
We compared six anime on both sites in December 2026 (Attack on Titan, Frieren, Demon Slayer, Jujutsu Kaisen, Bleach, One Piece):
- **Episode totals matched on all six. Season splits did not.** TMDB has Frieren and Jujutsu Kaisen as one season each; AniList splits them into two and three entries. A stored "season 2, episode 3" would depend on a split that isn't reliable.
- TMDB already has the whole series together (0004). On AniList we would have to follow sequel links, which mix in movies and recaps.
- TMDB search found the right series first for 18 names in several languages, whatever language the site was set to.

## Known limits
- Some anime show as one long season. TMDB's community episode groups could fix that, but a series can have several and we would have to pick.
- Some endings are filed under specials. Attack on Titan reaches 87 of 87 without its last two episodes.
- Some stories finish in movies. TMDB says Demon Slayer has ended at 63 episodes, and its final movies are separate titles.

The API gave the same totals as the comparison for all six.

## What TMDB's terms ask of us
From the [API terms](https://www.themoviedb.org/api-terms-of-use), read in December 2026:
- **Nothing cached for more than 6 months.** Every catalogue title must be refreshed or removed before then. `titles.refreshed_at` records when; the refresh itself is not built yet.
- **Credit them:** their logo, smaller than ours, and the exact notice from section 3 of the terms.
- **No money:** no ads, fees or paid features without a written agreement.
- **No machine learning or AI with their data,** so no recommendation model of our own trained on it.
- **They can end access at any time,** and we would have to delete everything that came from them. What users recorded is in separate tables and would stay.
- **Use the API, not their web pages.** Reading the site with scripts is not allowed. The comparison above did that before we had read the terms.

## Alternatives
- **AniList for anime:** better at announced seasons (it already lists Frieren's third). Worth adding later just for new-season alerts.
- **TVmaze:** no key needed, but no movies.
- **OMDb:** needs a key too, and has less data.
