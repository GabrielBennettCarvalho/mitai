# 0003: AniList for anime, TMDB for movies and TV

Status: accepted

## Decision
Anime search uses the AniList GraphQL API (free, no key). Movie and TV search uses the TMDB API with a free read-only key. Both sit behind the `MetadataSource` interface. A title can also be added by hand, with no source at all.

## Why
- AniList has the best anime data (episode counts, airing schedule, sequels), with no key.
- TMDB covers both movies and TV and is the standard free source.

## Shortcut
The site is static, so the TMDB key ends up in the JavaScript bundle and anyone can read it. The key is read-only and free, so the risk is low. A small proxy (e.g. a serverless function) would hide it, once there is a backend.

## Alternatives
- **TVmaze:** no key needed, but it has TV only, no movies.
- **OMDb:** needs a key too, and has less data.
