# Arena Picks — Architecture and design

## Design direction
Three styles considered: dark instrument panel (0.03), paper editorial rankings (0.02), and warm luminous utility (0.05). Selected: **warm luminous utility**, a calm editorial field guide rather than a generic admin dashboard.

- **Core principles:** immediate scanability, honest provenance, one-thumb switching, and clear states.
- **Color philosophy:** warm chalk background, ink-blue text, vivid citron for the free pick, and muted green metadata.
- **Layout paradigm:** left-aligned compact masthead, grouped searchable category picker, vertical ranked list, and a source/status footer.
- **Signature elements:** oversized rank numerals, citrus FREE marker, and a provenance strip.
- **Interaction and motion:** instant category switch, 160–220 ms transitions, persisted selection, visible refresh state; respect reduced motion.
- **Typography:** native system sans, tabular score numerals, tracked uppercase labels.
- **Brand:** “Arena Picks” is a fast field guide for people who need a strong model and a genuinely free fallback; candid, quick, useful. Wordmark uses overlapping rings; the ownable color is citron (#C9ED69).

## Architecture
- Existing stack: React 19 + TypeScript + Vite client with Express server; no database is selected or required.
- `shared/arenaCategories.ts` defines the current public board/category catalog, dataset config/category identifiers, official leaderboard links, and task modality requirements. The Agent aggregate config is distinct from its capability and signal/index boards. The client picker groups/searches this list; the API and Scriptable widget resolve the same identifiers.
- `server/arenaData.ts` reads Arena's official Hugging Face dataset-server `latest` rows for the selected board/category and computes the top two plus best distinct exact-name free match.
- Free eligibility is cross-checked via OpenRouter's public model catalog: prompt and completion prices must be exactly zero, the model must support each required input/output modality, and any required modality-specific pricing must also be zero. Unverified, paid, or incompatible models cannot fill slot three.
- `server/arenaApi.ts` provides a read-only endpoint at `/api/arena/:category`; five-minute in-memory response cache limits upstream traffic. No external credentials or database are needed.
- Client keeps the selected category in local storage, offers manual refresh, shows source publication/retrieval times, and links to Arena and dataset source pages.
- The Scriptable widget reads Arena and OpenRouter directly, accepts the shared catalog's `<dataset-config>__<category>` parameter, and is not dependent on public deployment of the PWA.
- PWA files live under `client/public`: application-owned manifest, icon and route manifest. PWA installation yields standalone Home Screen access, not a native iOS widget or background-refresh service.
- `/` is the only page route; APIs remain under `/api/`.
