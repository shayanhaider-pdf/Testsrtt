# Add the Arena Picks Home Screen widget

This companion script runs in [Scriptable](https://apps.apple.com/us/app/scriptable/id1405459188), a free iPhone app for custom widgets. It reads current rankings directly from Arena's public dataset and checks the zero-price model catalog before filling slot three. It needs no API key.

1. Install Scriptable on the iPhone.
2. Open the linked `ArenaPicksWidget.js` file and copy its full contents. In Scriptable, tap **+**, create a script named **Arena Picks**, paste the code, and save it.
3. Long-press the iPhone Home Screen, tap **+**, search for **Scriptable**, and add a medium widget (small also works, with less room for long names).
4. Long-press the new widget, choose **Edit Widget**, set its script to **Arena Picks**, and put one of these in the **Parameter** field: `writing`, `webdev`, `code`, or `reasoning`.
5. To keep multiple categories visible, add multiple Scriptable widgets and give each a different parameter. To switch a single widget, edit its parameter. Tap the widget to open the matching official Arena leaderboard.

The category sources are Arena Text · Creative Writing, WebDev, Text · Coding, and Text · Math (used as the closest official reasoning benchmark). The free badge means the model currently has zero prompt and completion token pricing in OpenRouter; provider limits and availability may apply. iOS decides when to refresh widgets, so refresh timing is not guaranteed. If a live source cannot be verified, the script shows an unavailable state instead of substituting a paid model.

The web app is a separate, switchable dashboard and can also be saved to the iPhone Home Screen from Safari with **Share → Add to Home Screen**. The Scriptable version is the actual Home Screen widget card.
