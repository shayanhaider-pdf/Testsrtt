# Arena Picks

Arena Picks is an iPhone-friendly browser app and Scriptable companion for exploring all 83 catalogued LLM Arena categories. It shows the two highest-ranked Arena models and a third recommendation only when a distinct model has an explicitly verified $0 OpenRouter route for that category's modalities and any required modality-specific costs. If that cannot be confirmed, the third slot stays unavailable rather than substituting a paid or incompatible model.

The public source repository is [shayanhaider-pdf/Testsrtt](https://github.com/shayanhaider-pdf/Testsrtt). The GitHub Pages project site is intended to be [https://shayanhaider-pdf.github.io/Testsrtt/](https://shayanhaider-pdf.github.io/Testsrtt/).

## GitHub Pages hosting

GitHub Pages only serves static files; it does not run this project's Express server. The browser therefore reads Arena leaderboard rows from Hugging Face's public dataset-server and the free-route catalog from OpenRouter's public model API. The ranking and strict zero-price checks are shared with the Express API and the Scriptable data model. No API key is shipped in the browser.

To build the static website locally, install dependencies and run:

```sh
pnpm install --frozen-lockfile
pnpm build:pages
```

This writes the site into `docs/`, with Vite configured for the `/Testsrtt/` repository path. To publish it, open **Settings → Pages** in the GitHub repository, choose **Deploy from a branch**, then select branch **main** and folder **/docs**. GitHub Pages may take a few minutes to finish its first build. The current publishing method does not rely on a GitHub Actions workflow.

After changing source code, run the checks below and rebuild `docs/` before committing the source and updated static output. Because the source repository is public, the source and the deployed static files are publicly readable. The website itself only fetches data from the two public upstream services; their availability, CORS policy, rate limits, and data freshness are outside this repository's control.

## Development and checks

```sh
pnpm dev          # Express + Vite development server
pnpm dev:static   # Vite-only local static frontend
pnpm check        # TypeScript check
pnpm test         # Unit and browser-data-path tests
pnpm build        # Express server and frontend production build
pnpm build:pages  # Static GitHub Pages build into docs/
```

## iPhone use

For the switchable browser app, open the Pages URL in Safari, tap **Share**, then **Add to Home Screen**. For an actual live Home Screen widget card, install the Scriptable app and import [`ios-widget/ArenaPicksWidget.js`](ios-widget/ArenaPicksWidget.js). Set its widget parameter to a category's `dataset-config__category` value; the searchable catalog lists all available values. The web app is not itself a native iOS widget.

## Project map

- `client/` — React 19 + TypeScript + Vite user interface.
- `shared/arenaCategories.ts` — the 83-option Arena catalog and task modality profiles.
- `shared/arenaData.ts` — browser/server data fetching, caching, ranking, name matching, and strict free-route verification.
- `server/` — optional Express API and the original server deployment path.
- `ios-widget/ArenaPicksWidget.js` — standalone Scriptable widget implementation.
- `docs/` — generated GitHub Pages site; regenerate with `pnpm build:pages`.

Arena rankings are based on Arena's public vote leaderboard and are not an endorsement. OpenRouter free routes can have availability or usage limits even when their published route pricing is $0.
