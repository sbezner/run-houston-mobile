# Run Houston Mobile

iOS/Android app for [Run Houston](https://sbezner.github.io/run-houston2/) —
race discovery for runners in the Houston, TX metro area. Built with
[Expo](https://expo.dev) / React Native.

The app has no backend of its own. It fetches the same static JSON the
website serves (`data/races-upcoming.json`, `data/clubs.json` in the
[run-houston2](https://github.com/sbezner/run-houston2) repo, hosted on
GitHub Pages) and caches it locally for offline use. The data contract is
defined by `scripts/validate-data.py` in that repo.

## Features

- **Races** — upcoming races grouped by month, searchable, filterable by
  distance and surface, with countdowns.
- **Race detail** — register in-app browser, open location in Maps, add to
  calendar.
- **Clubs** — Houston-area running clubs, searchable, sortable by distance
  from you ("Near me").
- Light and dark mode, matching the website's palette.

## Development

```bash
npm install
npx expo start        # then press i for iOS simulator, a for Android
```

Type checking: `npx tsc --noEmit`

## Layout

| Path | Purpose |
|---|---|
| `src/app/` | expo-router routes: `(tabs)/index` (races), `(tabs)/clubs`, `race/[id]` |
| `src/components/` | Cards, badges, filter chips |
| `src/lib/api.ts` | Data fetch + offline cache (points at the site's `data/` URL) |
| `src/lib/format.ts` | Date/countdown/distance helpers |
| `src/constants/theme.ts` | Palette (mirrors the site CSS) and canonical distance order |
