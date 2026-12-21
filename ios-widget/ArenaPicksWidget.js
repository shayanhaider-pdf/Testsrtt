// Arena Picks — Scriptable Home Screen widget
// Parameter: <dataset-config>__<category-slug>; the app shows the exact parameter for each selection.
// Data: Arena's official Hugging Face leaderboard dataset + OpenRouter's public model catalog.

const BOARDS = {
  text: { label: "Text Arena", baseUrl: "https://arena.ai/leaderboard/chat/text", input: ["text"], output: ["text"], categoryPaths: true },
  vision: { label: "Vision Arena", baseUrl: "https://arena.ai/leaderboard/chat/vision", input: ["text", "image"], output: ["text"], optionalZeroPrice: ["image"], categoryPaths: true },
  webdev: { label: "WebDev Arena", baseUrl: "https://arena.ai/leaderboard/code/webdev", input: ["text"], output: ["text"] },
  search: { label: "Search Arena", baseUrl: "https://arena.ai/leaderboard/chat/search", input: ["text"], output: ["text"], requiredZeroPrice: ["web_search"] },
  document: { label: "Document Arena", baseUrl: "https://arena.ai/leaderboard/chat/document", input: ["text", "file"], output: ["text"], optionalZeroPrice: ["image"] },
  text_to_image: { label: "Text-to-Image Arena", baseUrl: "https://arena.ai/leaderboard/image/text-to-image", input: ["text"], output: ["image"], requiredZeroPrice: ["image_output"], optionalZeroPrice: ["image"], categoryPaths: true },
  image_edit: { label: "Image Edit Arena", baseUrl: "https://arena.ai/leaderboard/image/image-edit/single-image", input: ["text", "image"], output: ["image"], requiredZeroPrice: ["image_output"], optionalZeroPrice: ["image"] },
  text_to_video: { label: "Text-to-Video Arena", baseUrl: "https://arena.ai/leaderboard/video/text-to-video", input: ["text"], output: ["video"], requiredZeroPrice: ["video_output"], optionalZeroPrice: ["video", "video_output"] },
  image_to_video: { label: "Image-to-Video Arena", baseUrl: "https://arena.ai/leaderboard/video/image-to-video", input: ["text", "image"], output: ["video"], requiredZeroPrice: ["video_output"], optionalZeroPrice: ["image", "video", "video_output"] },
  video_edit: { label: "Video Edit Arena", baseUrl: "https://arena.ai/leaderboard/video/video-edit", input: ["text", "video"], output: ["video"], requiredZeroPrice: ["video_output"], optionalZeroPrice: ["video", "video_output"] },
  agent: { label: "Agent Arena · Aggregate", baseUrl: "https://arena.ai/leaderboard/agent", input: ["text"], output: ["text"] },
  agent_capability: { label: "Agent Arena · Capability", baseUrl: "https://arena.ai/leaderboard/agent", input: ["text"], output: ["text"] },
  agent_task_outcome: { label: "Agent Arena · Task Outcome", baseUrl: "https://arena.ai/leaderboard/agent/task-feedback", input: ["text"], output: ["text"] },
  agent_steerability: { label: "Agent Arena · Steering", baseUrl: "https://arena.ai/leaderboard/agent/steerability", input: ["text"], output: ["text"] },
  agent_tool_efficiency: { label: "Agent Arena · Tool Use", baseUrl: "https://arena.ai/leaderboard/agent/tool-efficiency", input: ["text"], output: ["text"] },
  agent_bash_reliability: { label: "Agent Arena · Safety & Reliability", baseUrl: "https://arena.ai/leaderboard/agent/safety", input: ["text"], output: ["text"] },
  agent_praise_complaint: { label: "Agent Arena · Alignment", baseUrl: "https://arena.ai/leaderboard/agent/alignment", input: ["text"], output: ["text"] },
  agent_tool_hallucination: { label: "Agent Arena · Tool Hallucination", baseUrl: "https://arena.ai/leaderboard/agent/tool-efficiency", input: ["text"], output: ["text"] },
};

const LEGACY_PARAMETERS = {
  writing: "text__creative_writing",
  webdev: "webdev__overall",
  code: "text__coding",
  reasoning: "text__math",
};

const LABELS = {
  "text:creative_writing": "Writing",
  "text:coding": "Code",
  "text:math": "Reasoning",
  "text:instruction_following": "Instruction following",
  "text:multi_turn": "Multi-turn",
  "text:hard_prompts": "Hard prompts",
  "text:hard_prompts_english": "Hard prompts (English)",
  "text:longer_query": "Longer query",
  "text:non_english": "Non-English",
  "text:exclude_ties": "Ties excluded",
  "vision:creative_writing_vision": "Creative writing (vision)",
  "webdev:overall": "Web development",
  "webdev:webdev": "Web development tasks",
  "webdev:image_to_webdev": "Image-to-WebDev",
  "webdev:webdev-html": "WebDev · HTML",
  "webdev:webdev-react": "WebDev · React",
  "text_to_image:overall": "Text-to-Image",
  "image_edit:overall": "Single image edit",
  "image_edit:multi_image_edit": "Multi-image edit",
  "image_edit:multi_image_edit_agentic": "Multi-image edit · Agentic",
  "agent_capability:overall": "Capability Index",
  "agent_capability:chat": "Chat Index",
  "agent_capability:code": "Coding Index",
  "agent_capability:work": "Work Index",
  "agent_task_outcome:overall": "Task Outcome",
  "agent_tool_efficiency:overall": "Tool Use",
  "agent_steerability:overall": "Steering",
  "agent_bash_reliability:overall": "Safety & reliability",
  "agent_praise_complaint:overall": "Alignment",
  "agent_tool_hallucination:overall": "Tool hallucination",
};

const SPECIAL_URLS = {
  "webdev:image_to_webdev": "https://arena.ai/leaderboard/code/image-to-webdev",
  "image_edit:overall": "https://arena.ai/leaderboard/image/image-edit/single-image",
  "image_edit:multi_image_edit": "https://arena.ai/leaderboard/image/image-edit/multi-image",
  "image_edit:multi_image_edit_agentic": "https://arena.ai/leaderboard/image/image-edit/multi-image",
  "agent_capability:chat": "https://arena.ai/leaderboard/agent/chat",
  "agent_capability:code": "https://arena.ai/leaderboard/agent/code",
  "agent_capability:work": "https://arena.ai/leaderboard/agent/work",
  "agent_task_outcome:chat": "https://arena.ai/leaderboard/agent/task-feedback?category=chat",
  "agent_task_outcome:code": "https://arena.ai/leaderboard/agent/task-feedback?category=code",
  "agent_task_outcome:work": "https://arena.ai/leaderboard/agent/task-feedback?category=work",
  "agent_tool_efficiency:chat": "https://arena.ai/leaderboard/agent/tool-efficiency?category=chat",
  "agent_tool_efficiency:code": "https://arena.ai/leaderboard/agent/tool-efficiency?category=code",
  "agent_tool_efficiency:work": "https://arena.ai/leaderboard/agent/tool-efficiency?category=work",
  "agent_tool_hallucination:overall": "https://arena.ai/leaderboard/agent",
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

function titleCase(value) {
  return value.split(/[_-]+/).filter(Boolean).map(word => word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1)).join(" ");
}

function makeCategoryUrl(config, slug, board) {
  const special = SPECIAL_URLS[`${config}:${slug}`];
  if (special) return special;
  if (board.categoryPaths && slug !== "overall" && slug !== "exclude_ties") return `${board.baseUrl}/${slug.replace(/_/g, "-")}`;
  return board.baseUrl;
}

function resolveCategory(rawParameter) {
  let parameter = String(rawParameter || "writing").trim().toLowerCase();
  parameter = LEGACY_PARAMETERS[parameter] || parameter;
  const delimiter = parameter.indexOf("__");
  if (delimiter < 1) parameter = "text__creative_writing";
  const configName = parameter.slice(0, parameter.indexOf("__"));
  const categoryName = parameter.slice(parameter.indexOf("__") + 2);
  const board = BOARDS[configName];
  if (!board || !categoryName) return resolveCategory("writing");
  const label = LABELS[`${configName}:${categoryName}`] || (categoryName === "overall" ? board.label : titleCase(categoryName));
  return {
    label,
    boardLabel: board.label,
    dataConfig: configName,
    arenaCategory: categoryName,
    arenaUrl: makeCategoryUrl(configName, categoryName, board),
    inputModalities: board.input,
    outputModalities: board.output,
    requiredZeroPriceFields: board.requiredZeroPrice || [],
    optionalZeroPriceFields: board.optionalZeroPrice || [],
  };
}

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

function isZeroPriceForCategory(model, category) {
  const prompt = Number(model.pricing?.prompt);
  const completion = Number(model.pricing?.completion);
  if (model.id === "openrouter/free" || prompt !== 0 || completion !== 0) return false;
  const inputs = model.architecture?.input_modalities || [];
  const outputs = model.architecture?.output_modalities || [];
  if (!category.inputModalities.every(modality => inputs.includes(modality))) return false;
  if (!category.outputModalities.every(modality => outputs.includes(modality))) return false;
  for (const field of category.requiredZeroPriceFields) {
    if (!Object.prototype.hasOwnProperty.call(model.pricing || {}, field) || Number(model.pricing[field]) !== 0) return false;
  }
  for (const field of category.optionalZeroPriceFields) {
    if (Object.prototype.hasOwnProperty.call(model.pricing || {}, field) && Number(model.pricing[field]) !== 0) return false;
  }
  return true;
}

async function getProviderModels() {
  const request = makeRequest(OPENROUTER_MODELS);
  const response = await request.loadJSON();
  if (!response || !Array.isArray(response.data)) throw new Error("OpenRouter catalog unavailable.");
  return response.data;
}

async function loadPicks(category) {
  const [rows, allProviderModels] = await Promise.all([
    findCategoryRows(category.dataConfig, category.arenaCategory),
    getProviderModels(),
  ]);
  const ranked = rows.sort((a, b) => Number(a.rank) - Number(b.rank));
  const leaders = ranked.slice(0, 2);
  const leaderNames = new Set(leaders.map(row => normalizedName(row.model_name)));
  const freeModels = allProviderModels.filter(model => isZeroPriceForCategory(model, category));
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
      free: false,
    })),
  ];
  if (picks.freePick) {
    lines.push({
      slot: "03",
      name: picks.freePick.row.model_name,
      rank: Number(picks.freePick.row.rank),
      free: true,
    });
  } else {
    lines.push({ slot: "03", name: "No verified free match", rank: null, free: true });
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
    const score = row.addText(line.rank === null ? "—" : `#${line.rank}`);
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
const category = resolveCategory(parameter);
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
