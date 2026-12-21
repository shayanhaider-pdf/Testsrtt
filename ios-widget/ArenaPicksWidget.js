// Arena Picks — Scriptable Home Screen widget
// Category parameter: writing | webdev | code | reasoning
// Data: Arena's official Hugging Face leaderboard dataset + OpenRouter's public model catalog.

const CATEGORIES = {
  writing: {
    label: "Writing",
    dataConfig: "text",
    arenaCategory: "creative_writing",
    arenaUrl: "https://arena.ai/leaderboard/chat/text/creative-writing",
  },
  webdev: {
    label: "Web dev",
    dataConfig: "webdev",
    arenaCategory: "overall",
    arenaUrl: "https://arena.ai/leaderboard/code/webdev",
  },
  code: {
    label: "Code",
    dataConfig: "text",
    arenaCategory: "coding",
    arenaUrl: "https://arena.ai/leaderboard/chat/text/coding",
  },
  reasoning: {
    label: "Reasoning",
    dataConfig: "text",
    arenaCategory: "math",
    arenaUrl: "https://arena.ai/leaderboard/chat/text/math",
  },
};

const DATASET = "lmarena-ai/leaderboard-dataset";
const DATASET_ROWS = "https://datasets-server.huggingface.co/rows";
const OPENROUTER_MODELS = "https://openrouter.ai/api/v1/models";
const PAGE_SIZE = 100;
const palette = {
  background: new Color("#f4f3ec"),
  ink: new Color("#1e2635"),
  muted: new Color("#8a9087"),
  citrus: new Color("#c9ed69"),
  green: new Color("#657b37"),
  greenWash: new Color("#e9efd5"),
  white: new Color("#fffefa"),
  line: new Color("#e7e7dd"),
};

function normalizedName(value) {
  return value
    .replace(/^.{1,32}:\s*/, "")
    .replace(/\s*\((?:max|high|medium|low|xhigh|thinking|free|instruct|it)\)\s*/gi, " ")
    .replace(/\b(?:free|instruct|it)\b/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function makeRequest(url) {
  const request = new Request(url);
  request.timeoutInterval = 18;
  request.headers = { Accept: "application/json" };
  return request;
}

async function getPage(configName, offset) {
  const query = [
    ["dataset", DATASET],
    ["config", configName],
    ["split", "latest"],
    ["offset", String(offset)],
    ["length", String(PAGE_SIZE)],
  ].map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`).join("&");
  const request = makeRequest(`${DATASET_ROWS}?${query}`);
  const data = await request.loadJSON();
  if (!data || !Array.isArray(data.rows) || typeof data.num_rows_total !== "number") {
    throw new Error("Arena dataset returned an unexpected response.");
  }
  return data;
}

// Rows in each Arena dataset config are grouped alphabetically by category and then by rank.
async function findCategoryRows(configName, categoryName) {
  const first = await getPage(configName, 0);
  const total = first.num_rows_total;
  const pageCount = Math.ceil(total / PAGE_SIZE);
  let low = 0;
  let high = pageCount - 1;
  if (first.rows.some(item => item.row.category === categoryName)) {
    high = 0;
  } else {
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const page = await getPage(configName, middle * PAGE_SIZE);
      const firstCategory = page.rows[0]?.row?.category;
      if (!firstCategory) throw new Error("Arena dataset page was empty.");
      if (firstCategory < categoryName) low = middle + 1;
      else high = middle;
    }
  }

  let start = null;
  if (low > 0) {
    const previousOffset = (low - 1) * PAGE_SIZE;
    const previous = await getPage(configName, previousOffset);
    const found = previous.rows.findIndex(item => item.row.category === categoryName);
    if (found >= 0) start = previousOffset + found;
  }
  if (start === null) {
    const candidateOffset = low * PAGE_SIZE;
    const candidate = await getPage(configName, candidateOffset);
    const found = candidate.rows.findIndex(item => item.row.category === categoryName);
    if (found >= 0) start = candidateOffset + found;
  }
  if (start === null) throw new Error(`Arena category not found: ${categoryName}`);

  const rows = [];
  for (let offset = start; offset < total; offset += PAGE_SIZE) {
    const page = await getPage(configName, offset);
    const matching = page.rows.map(item => item.row).filter(row => row.category === categoryName);
    rows.push(...matching);
    if (!matching.length || page.rows.at(-1)?.row?.category !== categoryName) break;
  }
  return rows.sort((a, b) => Number(a.rank) - Number(b.rank));
}

async function getFreeTextModels() {
  const request = makeRequest(OPENROUTER_MODELS);
  const response = await request.loadJSON();
  if (!response || !Array.isArray(response.data)) throw new Error("OpenRouter catalog unavailable.");
  return response.data.filter(model => {
    const prompt = Number(model.pricing?.prompt);
    const completion = Number(model.pricing?.completion);
    const textIn = model.architecture?.input_modalities?.includes("text");
    const textOut = model.architecture?.output_modalities?.includes("text");
    return prompt === 0 && completion === 0 && textIn && textOut && model.id !== "openrouter/free";
  });
}

async function loadPicks(category) {
  const [rows, freeModels] = await Promise.all([
    findCategoryRows(category.dataConfig, category.arenaCategory),
    getFreeTextModels(),
  ]);
  const ranked = rows.sort((a, b) => Number(a.rank) - Number(b.rank));
  const leaders = ranked.slice(0, 2);
  const leaderNames = new Set(leaders.map(row => normalizedName(row.model_name)));
  const freeByName = new Map(freeModels.map(model => [normalizedName(model.name), model]));
  let freePick = null;
  for (const row of ranked) {
    const modelName = normalizedName(row.model_name);
    if (!modelName || leaderNames.has(modelName)) continue;
    const provider = freeByName.get(modelName);
    if (provider) {
      freePick = { row, provider };
      break;
    }
  }
  return {
    leaders,
    freePick,
    snapshotDate: ranked.find(row => row.leaderboard_publish_date)?.leaderboard_publish_date || null,
    checkedAt: new Date(),
  };
}

function addText(stack, value, font, color, maxLines = 1) {
  const text = stack.addText(value);
  text.font = font;
  text.textColor = color;
  text.lineLimit = maxLines;
  text.minimumScaleFactor = 0.72;
  return text;
}

function buildWidget(category, picks, errorMessage) {
  const widget = new ListWidget();
  widget.backgroundColor = palette.background;
  widget.setPadding(11, 13, 10, 13);
  widget.url = category.arenaUrl;

  const heading = widget.addStack();
  heading.layoutHorizontally();
  heading.centerAlignContent();
  const mark = heading.addText("◉");
  mark.font = Font.boldSystemFont(10);
  mark.textColor = palette.green;
  heading.addSpacer(5);
  addText(heading, "ARENA PICKS", Font.boldSystemFont(8), palette.muted);
  heading.addSpacer();
  addText(heading, category.label.toUpperCase(), Font.boldSystemFont(8), palette.green);

  widget.addSpacer(4);
  addText(widget, "Best models. One free.", Font.boldSystemFont(14), palette.ink);
  widget.addSpacer(7);

  if (errorMessage) {
    addText(widget, "Live ranking check unavailable.", Font.mediumSystemFont(11), palette.ink);
    widget.addSpacer(3);
    addText(widget, "Open Arena to try again.", Font.regularSystemFont(9), palette.muted);
    widget.addSpacer();
    addText(widget, "Tap to open the official leaderboard", Font.regularSystemFont(8), palette.muted);
    widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);
    return widget;
  }

  const lines = [
    ...picks.leaders.map((row, index) => ({
      slot: `0${index + 1}`,
      name: row.model_name,
      rank: Number(row.rank),
      score: row.rating ?? row.score,
      free: false,
    })),
  ];
  if (picks.freePick) {
    lines.push({
      slot: "03",
      name: picks.freePick.row.model_name,
      rank: Number(picks.freePick.row.rank),
      score: picks.freePick.row.rating ?? picks.freePick.row.score,
      free: true,
    });
  } else {
    lines.push({ slot: "03", name: "No verified free match", rank: null, score: null, free: true });
  }

  for (const line of lines) {
    const row = widget.addStack();
    row.layoutHorizontally();
    row.centerAlignContent();
    row.setPadding(4, 6, 4, 6);
    row.backgroundColor = line.free ? palette.greenWash : palette.white;
    row.cornerRadius = 8;
    const slot = row.addText(line.free ? "03 FREE" : line.slot);
    slot.font = Font.boldSystemFont(8);
    slot.textColor = line.free ? palette.green : palette.muted;
    slot.lineLimit = 1;
    row.addSpacer(6);
    const name = row.addText(line.name);
    name.font = Font.semiboldSystemFont(10);
    name.textColor = palette.ink;
    name.lineLimit = 1;
    name.minimumScaleFactor = 0.68;
    row.addSpacer(4);
    const scoreText = line.rank === null ? "—" : line.free ? `#${line.rank}` : `#${line.rank}`;
    const score = row.addText(scoreText);
    score.font = Font.mediumSystemFont(8);
    score.textColor = line.free ? palette.green : palette.muted;
    score.lineLimit = 1;
    widget.addSpacer(3);
  }

  widget.addSpacer();
  const footer = widget.addStack();
  footer.layoutHorizontally();
  addText(footer, `Arena ${picks.snapshotDate || "latest"}`, Font.regularSystemFont(7), palette.muted);
  footer.addSpacer();
  addText(footer, "FREE · OpenRouter $0", Font.boldSystemFont(7), palette.green);
  widget.refreshAfterDate = new Date(Date.now() + 60 * 60 * 1000);
  return widget;
}

const parameter = (args.widgetParameter || "writing").trim().toLowerCase();
const category = CATEGORIES[parameter] || CATEGORIES.writing;
let widget;
try {
  const picks = await loadPicks(category);
  widget = buildWidget(category, picks, null);
} catch (error) {
  console.error(error);
  widget = buildWidget(category, null, String(error));
}

if (config.runsInWidget) {
  Script.setWidget(widget);
} else {
  await widget.presentMedium();
}
Script.complete();
