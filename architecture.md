# Arena Picks — Architecture and design

## Design direction

Arena Picks uses a warm, luminous utility style: a calm editorial field guide rather than a generic admin dashboard. Its core principles are immediate scanability, honest provenance, one-thumb category switching, and clear loading/error states. The design uses a chalk background, ink-blue text, vivid citron for the free recommendation, and muted green metadata. The interface keeps a compact masthead, a grouped searchable picker, a vertical ranked list, and a source/status footer. It respects reduced-motion preferences and uses native system sans typography.

The brand is a fast field guide for people who need a strong model and a genuinely free fallback. The wordmark uses overlapping rings and citron (#C9ED69) as its signature color.

## Architecture

The project contains a React 19 + TypeScript + Vite client and an optional Express server. It has no required database. `shared/arenaCategories.ts` defines the public Arena board/category catalog, its leaderboard links, and each category's input/output modality and modality-price requirements. The searchable client picker and Scriptable widget use the same 83 category definitions.

`shared/arenaData.ts` is the single source for reading Arena's public Hugging Face `latest` dataset rows, reading OpenRouter's public model catalog, ranking the top two, and selecting a distinct third model only when exact name matching and all free-route checks pass. Prompt and completion prices must be explicitly zero; required inputs and outputs must be supported; and required or listed modality-specific prices must also be explicitly zero. Unknown, paid, or incompatible routes never fill the free slot. Browser requests have no server proxy or private API key; the browser and upstream providers control CORS, availability, rate limits, and caching outside the app's local memory cache.

The Express API in `server/arenaApi.ts` remains available for server-based hosting and re-exports the shared data behavior. GitHub Pages cannot run Express, so the Pages build uses direct public-source browser requests. `pnpm build:pages` runs Vite with `--base=/Testsrtt/` and `--outDir=../docs`, then removes unused Manus-only files and adds `.nojekyll`. Branch-based Pages publishing can serve `main` / `docs` without an Actions workflow.

The client stores the selected category in local storage, offers manual refresh, and shows source publication/retrieval times. It links to Arena and dataset sources. The generated site is publicly readable because the GitHub repository is public.

`ios-widget/ArenaPicksWidget.js` reads Arena and OpenRouter directly, accepts a catalog `<dataset-config>__<category>` parameter, and is independent of the website deployment. The browser PWA can be added to an iPhone Home Screen; a live Home Screen widget still requires the Scriptable app because iOS does not create native widgets directly from web pages.
