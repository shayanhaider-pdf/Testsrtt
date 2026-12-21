# Add the Arena Picks Home Screen widget

This companion script runs in [Scriptable](https://apps.apple.com/us/app/scriptable/id1405459188), a free iPhone app for custom widgets. It reads the selected board's current rankings from Arena's public dataset and checks OpenRouter's public model catalog for an exact-name, zero-cost, modality-compatible match. It needs no API key.

1. Install Scriptable on your iPhone.
2. Open the linked `ArenaPicksWidget.js` file and copy its full contents. In Scriptable, tap **+**, create a script named **Arena Picks**, paste the code, and save it.
3. Long-press the iPhone Home Screen, tap **+**, search for **Scriptable**, and add a medium widget (small also works, with less room for long names).
4. Long-press the widget, choose **Edit Widget**, set its script to **Arena Picks**, and set **Parameter** to the value shown in Arena Picks under **Add to your iPhone Home Screen**. Examples: `text__creative_writing`, `vision__ocr`, `text_to_image__photorealistic`, `agent__overall`, `agent_capability__code`. The earlier shortcuts `writing`, `webdev`, `code`, and `reasoning` still work.
5. To keep multiple categories visible, add multiple Scriptable widgets and give each a different parameter. To switch one widget, edit its parameter. Tap the widget to open its matching official Arena leaderboard.

The searchable app picker includes all categories represented by the current Arena leaderboard dataset across Text, Vision, Code/WebDev, Search, Document, Image, Video, and Agent boards. The original Writing, Web development, Code, and Reasoning choices remain available. The script reads the same dataset/category IDs shown in the app, so the widget does not need the app to be publicly deployed.

The third slot is only filled when a distinct Arena-ranked model has an exact-name OpenRouter match with $0 prompt and completion prices, the required input/output modalities, and no nonzero modality-specific fee for the selected task. If the catalog cannot verify that, the widget leaves the free slot unavailable instead of substituting a paid or incompatible model. Provider limits and availability may still apply. iOS decides when widgets refresh, so refresh timing is not guaranteed.

The web app is a separate, switchable dashboard and can also be saved to the iPhone Home Screen from Safari with **Share → Add to Home Screen**. The Scriptable version is the actual Home Screen widget card.
