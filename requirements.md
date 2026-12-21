# Arena Picks — Product requirements

## User goal
Give Muhammad a quick, touch-friendly way to compare LMArena model rankings for Writing, Web Development, Code, and Reasoning on an iPhone.

## Category mappings
The app uses official Arena categories and names the source mapping explicitly: Writing uses Text Arena · Creative Writing; Web development uses WebDev Arena; Code uses Text Arena · Coding; Reasoning uses Text Arena · Math (math problems and quantitative reasoning). Each category links directly to its corresponding Arena leaderboard.

## Ranking and free-pick behavior
For a selected category, show the two highest-ranked distinct Arena models followed by the highest-ranked additional model in that category that is independently verified as free. The third recommendation slot is always free and clearly labeled, even when its Arena rank is lower than third. Show the model's original Arena rank and score so the layout never misrepresents the leaderboard order.

Free means that the current OpenRouter public model catalog lists the matched text model at exactly $0 for both prompt and completion tokens. Provider rate limits, account eligibility, availability, and other usage rules may still apply. Arena alone does not identify consumer-free access. Match by normalized model display name only; if no exact match can be verified, leave the third slot unavailable rather than substitute a paid model.

Arena rankings and publication date come from Arena's official `lmarena-ai/leaderboard-dataset` on Hugging Face. Show snapshot date and last retrieval time, link the official Arena page and dataset, and never label sample or stale data as live. If an upstream source fails, display an error or explicitly indicate last successful data.

## Interface
Provide large touch controls, legible ranking and score, compact model cards, loading/error/no-free-match states, refresh, and local persistence of the selected category. Use a responsive PWA manifest, icons, and iPhone Add-to-Home-Screen guidance.

## Platform constraint
A PWA can be saved to an iPhone Home Screen and opens standalone, but it is not a native iOS Home Screen or Lock Screen widget and cannot refresh while fully closed. Represent it accurately as a Home Screen web app; don't claim native WidgetKit capability.
