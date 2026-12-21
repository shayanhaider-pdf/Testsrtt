# Arena Picks — Product requirements

## User goal
Give Muhammad a quick, touch-friendly way to compare LMArena rankings on iPhone, with a searchable picker for all categories represented by Arena's current public leaderboard dataset. Keep Writing, Web Development, Code, and Reasoning easy to find.

## Category catalog
Use the official `lmarena-ai/leaderboard-dataset` category identifiers and display the available board and category options across Text, Vision, Code/WebDev, Search, Document, Image, Video, and Agent leaderboards, including the Agent aggregate separately from capability and signal/index boards. Group and search the choices so the catalog remains usable on a phone. Each selection must show its board/category provenance and link to the corresponding official Arena leaderboard. Do not synthesize rankings for a public Arena page without a matching `latest` dataset category, and do not duplicate retired or auxiliary analysis subsets. The legacy choices remain mapped as Writing → Text Arena · Creative Writing; Web development → WebDev Arena · Overall; Code → Text Arena · Coding; Reasoning → Text Arena · Math. The Scriptable widget must accept the corresponding category parameter for every selection.

## Ranking and free-pick behavior
For a selected category, show its two highest-ranked distinct Arena models followed by the highest-ranked additional model in that category that is independently verified as free. The third recommendation slot is always reserved for a free model, clearly labeled, even when its Arena rank is lower than third. Show the model's original Arena rank and score so the layout never misrepresents leaderboard order. If no eligible model can be verified, keep the third slot unavailable; never substitute a paid or incompatible model.

Free means the current OpenRouter public model catalog lists an exact-name match at exactly $0 for prompt and completion, with every input/output modality required by that Arena category. Any listed modality-specific price required for the selected task must also be explicitly $0. Search, image, video, vision, and document picks must not be represented as free unless their corresponding route is supported and its relevant price is verified. Provider rate limits, account eligibility, availability, and other usage rules may still apply.

## Data and provenance
Arena rankings and publication date come from the official Hugging Face dataset-server `latest` rows. Show snapshot date and last retrieval time, link the official Arena page and dataset, and never label sample or stale data as live. If an upstream source fails, display an error or explicitly indicate last successful data.

## Interface and iPhone support
Provide large touch controls, a searchable/grouped category selector, legible rankings and scores, compact model cards, loading/error/no-free-match states, refresh, and local persistence of the selected category. Use a responsive PWA manifest, icons, and iPhone Add-to-Home-Screen guidance. Provide a Scriptable companion that renders an actual Home Screen widget and accepts category parameters.

## Platform constraint
A PWA can be saved to an iPhone Home Screen and opens standalone, but it is not a native iOS Home Screen or Lock Screen widget and cannot refresh while fully closed. The Scriptable companion is the actual widget card; represent these two install paths accurately.
