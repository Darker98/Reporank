# ANSWERS.md — Reporank

---

## 1. How to run

**Requirements:** Node.js installed (any recent version, only needed for the local server)

```bash
git clone https://github.com/darker98/Reporank.git
cd Reporank
npx serve .
```

Then open `http://localhost:3000` in your browser.

Sample repos to test the app: `facebook/react`, `microsoft/vscode`, `expressjs/express`, `axios/axios`

**Optional — GitHub token (recommended):**
Without a token you get 60 API requests/hour. To increase this to 5,000/hour:
1. Go to github.com → Settings → Developer settings → Personal access tokens → Tokens (classic)
2. Generate a new token with no scopes selected (public data needs no permissions)
3. Paste it into the token field in the app header and click Save

No environment files or build steps required. Everything runs from the single `npx serve .` command.

---

## 2. Stack choice

**Vanilla HTML + CSS + ES modules, Chart.js via CDN, GitHub REST API v3.**

The task was to build something useful on top of a public API. A no-framework, no-bundler approach was the right call here because:

- The app has one page, one data source, and a handful of components. React or Vue would add hundreds of kilobytes of overhead and a build step for no real benefit at this scale.
- ES modules give clean separation between files (api, components, state, utils) without needing Webpack or Vite.
- Chart.js via CDN handles the activity visualization without any install. It is well-documented and covers the bar chart use case in a few lines.

**A worse choice:** A full React + TypeScript setup with a bundler. It would have made the project harder to run on a fresh machine (requires `npm install`, a build step, and more config), added significant complexity to a problem that doesn't need it, and made the code harder to read for someone unfamiliar with the toolchain.

Another worse choice: Making raw `fetch` calls directly in event listeners with no module separation. It would work initially but become unmaintainable fast: all the API logic, error handling, and rendering would be tangled together.

---

## 3. One real edge case

**GitHub returning `202 Accepted` for commit activity stats.**

**File:** `js/api/github.js`, line 57: the `fetchCommitActivity` function specifically:

```js
if (response.status === 202) {
  return null;
}
```

**What happens without this:** GitHub returns `202` with an empty body when it hasn't yet computed commit activity stats for a repo (this happens on first request, or for repos that haven't been queried recently). Without this check, the code falls through to `return await response.json()` on line 64, which throws a JSON parse error on the empty body. That error propagates up, gets caught by the `.catch()` handler, and renders the repo card as an error state, even though the repo data itself loaded fine with a `200 OK`.

**With this handling:** `fetchCommitActivity` returns `null` cleanly. The retry logic in `main.js` (`fetchActivityWithRetry`) detects `null` and retries up to 5 times with a 5 second delay, giving GitHub time to compute the stats. If they never arrive (e.g. a 403 on large repos like `torvalds/linux`), the card shows a visible warning instead of breaking.

---

## 4. AI usage

**Tool used: Claude (claude.ai) throughout the project.**

**a) Initial project structure and Copilot prompt**
Asked Claude to design the module structure (api/, components/, state/, utils/) and then generate a comprehensive prompt to give to GitHub Copilot to scaffold all the files. Copilot generated the initial versions of every file from that prompt. The output was mostly correct structurally but had several bugs that needed fixing (see below).

**b) Debugging the 202 issue**
When repo cards were rendering as errors despite the API returning 200, I described the symptom to Claude. It identified that `fetchCommitActivity` was both inside `Promise.all` and called standalone, the `Promise.all` version was causing the entire chain to fail when activity returned 202. Claude suggested removing it from `Promise.all` and keeping only the standalone silent version. I kept this suggestion as-is.

**c) Retry logic for activity stats**
Claude wrote the `fetchActivityWithRetry` function. I changed the default values from `retries = 3, delay = 3000` to `retries = 5, delay = 5000` after observing that 3 retries wasn't enough for repos GitHub hadn't recently cached. The extra retries and longer delay gave GitHub more time to compute stats.

**d) The `section`/`container` swap in `table.js`**
Copilot generated `table.js` with `section` and `container` pointing to the wrong elements. `section` was using `.parentElement` which resolved to `<main>`, hiding the entire page. Claude spotted this when I pasted the file. I fixed it manually before Claude finished explaining, since the problem was obvious once pointed out.

---

## 5. Honest gap

**The state management is fragile.**

`store.js` is a plain mutable object. There's no reactivity, no immutability, and no guarantee that components are reading fresh data. When multiple async operations (repo fetch, activity retry loop) update the store and then call `renderTable` or `updateChart`, they each pass `store.getAllRepos()` at the moment of the call. If two operations race, one might render stale data.

This didn't cause visible bugs during testing but it's the kind of thing that breaks under heavier use. Like adding 5+ repos quickly, or having multiple activity retries firing simultaneously.

**What I'd do with another day:** Replace the plain object store with a simple event-driven store. Components subscribe to state changes rather than being called imperatively. Every `store.updateRepo()` call fires a `statechange` event, and `renderTable` / `updateChart` always read the latest state in response. This eliminates the race condition entirely and makes the data flow easier to reason about. It's about 50 lines of code and doesn't require any external library.
