# GitHub Repo Analyzer

A lightweight, no-framework web app to compare GitHub repositories side-by-side. Add multiple repos, view detailed stats, commit activity charts, and a sortable comparison table—all in real-time.

## Features

- **Search & Add** multiple GitHub repositories instantly
- **Repository Cards** with key stats: stars, forks, open issues, language, and last push date
- **Comparison Table** with sortable columns (stars, forks, license, size, and more)
- **Activity Chart** showing commit history over the last 52 weeks (powered by Chart.js)
- **Light/Dark Mode** support (respects system preference)
- **Optional GitHub Token** support for higher rate limits (5,000 req/hr vs 60/hr)
- **Error Handling** with helpful messages for common issues (404, rate limits, bad tokens, timeouts)

## How to Run

1. **Clone or download this repository:**
   ```bash
   git clone https://github.com/yourusername/github-repo-analyzer.git
   cd github-repo-analyzer
   ```

2. **Start a local server** (requires Node.js/npm):
   ```bash
   npx serve .
   ```

3. **Open your browser:**
   Navigate to `http://localhost:3000`

## GitHub Token Setup (Optional but Recommended)

To increase your rate limit from 60 to 5,000 requests per hour:

1. Go to [GitHub Personal Access Tokens](https://github.com/settings/tokens)
2. Click **"Generate new token (classic)"**
3. Give it a name (e.g., "Repo Analyzer")
4. **No scopes needed** — this app only reads public repository data
5. Click **"Generate token"** and copy it
6. Paste it into the **"GitHub Token"** field in the app and click **"Save"**

**Note:** Your token is stored in memory only and is never sent anywhere except to `api.github.com`.

## Error Handling

The app gracefully handles common errors:

- **404** — Repository not found
- **403** — Rate limit reached (add a GitHub token for more requests)
- **401** — Invalid or expired GitHub token
- **408 / Timeout** — GitHub API is slow; retry in a moment
- **5xx** — GitHub API error; try again shortly

If a repository fetch fails, an error card appears with the reason. Commit activity failures are silent (the chart just won't include that repo).

## Rate Limits

- **Without Token:** 60 requests per hour per IP
- **With Token:** 5,000 requests per hour per user
- Current remaining requests and reset time are shown in the header

## Technical Stack

- **No Framework** — Vanilla HTML5, CSS3, and ES Modules
- **No Bundler** — Plain JavaScript modules, no webpack/vite
- **No Dependencies** — Except Chart.js (loaded from CDN) and a static server
- **Browser Support** — Modern browsers (Chrome, Firefox, Safari, Edge)

## File Structure

```
github-repo-analyzer/
├── index.html              # Main HTML entry point
├── README.md               # This file
│
├── css/
│   ├── base.css            # CSS variables, light/dark mode, reset
│   ├── layout.css          # Header, main, grid, container layouts
│   └── components.css      # Cards, buttons, tables, badges
│
├── js/
│   ├── main.js             # App initialization and orchestration
│   │
│   ├── api/
│   │   ├── github.js       # Fetch repos and commit activity
│   │   └── rateLimit.js    # Fetch rate limit info
│   │
│   ├── components/
│   │   ├── repoCard.js     # Render individual repo cards
│   │   ├── table.js        # Render sortable comparison table
│   │   └── chart.js        # Render Chart.js bar chart
│   │
│   ├── state/
│   │   └── store.js        # Global state management
│   │
│   └── utils/
│       ├── parseInput.js   # Parse GitHub URLs
│       ├── formatters.js   # Format numbers, dates, sizes
│       └── errors.js       # Classify API errors
```

## Architecture

- **ES Modules** — All JS files use `import`/`export` for clean separation
- **State Management** — Single centralized `store` object
- **API Layer** — All GitHub API calls in `js/api/` only
- **Component Layer** — UI components only read from state, never fetch directly
- **Utilities** — Shared formatting, parsing, and error handling

## Limitations

- Commit activity chart requires 52 weeks of data (may not exist for very new repos)
- Comparison table only shows repos with successful fetches (status === 'ready')
- Personal/private repos not supported (public data only)

## Future Enhancements

- Export comparison data (CSV, JSON)
- Save favorite repo groups
- Advanced filtering and search
- Trending repos view
- Collaboration network analysis

## License

MIT — Feel free to use and modify.
