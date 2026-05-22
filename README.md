# Reporank — GitHub Repo Analyzer

A lightweight, no-framework web app to compare GitHub repositories side-by-side. Add multiple repos and instantly see stats, commit activity charts, and a sortable comparison table.

## Features

- **Repository Cards** — stars, forks, open issues, language badge, last push date
- **Comparison Table** — sortable by any column (stars, forks, license, size, and more)
- **Activity Chart** — commit history over the last 52 weeks per repo (Chart.js)
- **Light/Dark Mode** — respects system preference automatically
- **Optional GitHub Token** — 5,000 req/hr vs 60 req/hr unauthenticated
- **Error Handling** — clear messages for 404s, rate limits, bad tokens, and timeouts

## How to Run

**Requirements:** Node.js (any recent version)

```bash
git clone https://github.com/darker98/Reporank.git
cd Reporank
npx serve .
```

Then open `http://localhost:3000` in your browser.

No install, no build step. `npx serve .` is required because ES modules don't load over `file://`.

## Sample Repos to Try

**High activity — chart loads immediately:**
- `facebook/react`
- `microsoft/vscode`
- `vercel/next.js`
- `tailwindlabs/tailwindcss`

**Interesting comparisons:**
- `vuejs/vue` vs `facebook/react` vs `sveltejs/svelte` - frontend framework rivalry
- `expressjs/express` vs `axios/axios` vs `lodash/lodash` - popular utility libraries

**Edge case testing:**
- `torvalds/linux` - triggers activity unavailable warning (403 on stats endpoint)
- `nonexistent/fakerepo` - tests 404 handling
- Add the same repo twice - tests duplicate detection

## GitHub Token Setup (Optional but Recommended)

Without a token you get 60 requests/hour. With one, 5,000/hour.

1. Go to github.com → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Click **Generate new token (classic)**
3. Give it a name (e.g. `reporank`) - **leave all scopes unchecked** (public data needs no permissions)
4. Copy the token and paste it into the token field in the app header, then click Save

Your token is stored in memory only and is never sent anywhere except `api.github.com`.

## Error Handling

| Error | Cause | What the app does |
|---|---|---|
| 404 | Repo not found | Error card with message |
| 403 | Rate limit reached | Error card + banner prompting token setup |
| 401 | Invalid token | Error card with message |
| 408 / Timeout | GitHub API slow | Error card with retry suggestion |
| 5xx | GitHub server error | Error card with status code |
| 202 on activity | GitHub still computing stats | Retries up to 5 times, then shows warning on card |

## Technical Stack

- Vanilla HTML5, CSS3, ES Modules - no framework, no bundler
- Chart.js 4.4.1 via CDN
- GitHub REST API v3

## File Structure

```
Reporank/
├── index.html
├── README.md
├── css/
│   ├── base.css          # CSS variables, light/dark mode, reset
│   ├── layout.css        # Header, main grid, containers
│   └── components.css    # Cards, buttons, table, badges, spinner
└── js/
    ├── main.js           # App entry point, event wiring, data flow
    ├── api/
    │   ├── github.js     # All GitHub API fetch calls
    │   └── rateLimit.js  # Rate limit status
    ├── components/
    │   ├── repoCard.js   # Repo card render, skeleton, error, activity states
    │   ├── table.js      # Sortable comparison table
    │   └── chart.js      # Chart.js activity chart wrapper
    ├── state/
    │   └── store.js      # Central state (repos, token)
    └── utils/
        ├── parseInput.js # Parses owner/repo and GitHub URLs
        ├── formatters.js # Numbers, dates, file sizes
        └── errors.js     # Classifies API errors into user-facing messages
```

## Limitations

- Commit activity may be unavailable for very large repos (e.g. `torvalds/linux`) or repos with low recent activity - the app shows a warning on the card in this case
- Public repos only - private repos require OAuth which is not implemented
- 52-week activity chart requires GitHub to have cached the stats; new or inactive repos may never return data within the retry window

## License

MIT