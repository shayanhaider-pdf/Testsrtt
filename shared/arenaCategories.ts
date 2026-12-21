export type ArenaModality = "text" | "image" | "video" | "file";

export type ArenaCategoryDefinition = {
  id: string;
  widgetParameter: string;
  label: string;
  section: string;
  description: string;
  sourceLabel: string;
  datasetConfig: string;
  arenaCategory: string;
  leaderboardUrl: string;
  inputModalities: ArenaModality[];
  outputModalities: ArenaModality[];
  requiredZeroPriceFields: string[];
  optionalZeroPriceFields: string[];
};

type BoardDefinition = {
  datasetConfig: string;
  section: string;
  baseUrl: string;
  categories: string[];
  inputModalities?: ArenaModality[];
  outputModalities?: ArenaModality[];
  requiredZeroPriceFields?: string[];
  optionalZeroPriceFields?: string[];
  categoryPaths?: Record<string, string>;
  useCategoryPath?: boolean;
};

// These board and category identifiers are the current public categories exposed
// by Arena's leaderboard pages and the lmarena-ai/leaderboard-dataset snapshots.
// The extra subset suffixes used for alternate style-control/factuality analyses
// are intentionally not duplicated as separate user-facing boards.
const BOARDS: BoardDefinition[] = [
  {
    datasetConfig: "text",
    section: "Text Arena",
    baseUrl: "https://arena.ai/leaderboard/chat/text",
    categories: [
      "overall", "expert", "math", "instruction_following", "multi_turn", "creative_writing", "coding",
      "hard_prompts", "hard_prompts_english", "longer_query", "non_english", "chinese", "english",
      "french", "german", "japanese", "korean", "polish", "russian", "spanish", "exclude_ties",
      "industry_business_and_management_and_financial_operations",
      "industry_entertainment_and_sports_and_media",
      "industry_legal_and_government",
      "industry_life_and_physical_and_social_science",
      "industry_mathematical",
      "industry_medicine_and_healthcare",
      "industry_software_and_it_services",
      "industry_writing_and_literature_and_language",
    ],
    inputModalities: ["text"],
    outputModalities: ["text"],
    useCategoryPath: true,
  },
  {
    datasetConfig: "vision",
    section: "Vision Arena",
    baseUrl: "https://arena.ai/leaderboard/chat/vision",
    categories: [
      "overall", "english", "chinese", "captioning", "creative_writing", "creative_writing_vision",
      "diagram", "entity_recognition", "homework", "humor", "ocr",
    ],
    inputModalities: ["text", "image"],
    outputModalities: ["text"],
    optionalZeroPriceFields: ["image"],
    useCategoryPath: true,
  },
  {
    datasetConfig: "webdev",
    section: "Code & Web Development",
    baseUrl: "https://arena.ai/leaderboard/code/webdev",
    categories: ["overall", "webdev", "image_to_webdev", "webdev-html", "webdev-react"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    categoryPaths: { image_to_webdev: "https://arena.ai/leaderboard/code/image-to-webdev" },
  },
  {
    datasetConfig: "search",
    section: "Search Arena",
    baseUrl: "https://arena.ai/leaderboard/chat/search",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    requiredZeroPriceFields: ["web_search"],
  },
  {
    datasetConfig: "document",
    section: "Document Arena",
    baseUrl: "https://arena.ai/leaderboard/chat/document",
    categories: ["overall"],
    inputModalities: ["text", "file"],
    outputModalities: ["text"],
    optionalZeroPriceFields: ["image"],
  },
  {
    datasetConfig: "text_to_image",
    section: "Text-to-Image Arena",
    baseUrl: "https://arena.ai/leaderboard/image/text-to-image",
    categories: [
      "overall", "3d_modeling", "agentic", "art", "cartoon", "chinese", "commercial_design", "english",
      "photorealistic", "portraits", "russian", "text_rendering",
    ],
    inputModalities: ["text"],
    outputModalities: ["image"],
    requiredZeroPriceFields: ["image_output"],
    optionalZeroPriceFields: ["image"],
    useCategoryPath: true,
  },
  {
    datasetConfig: "image_edit",
    section: "Image Edit Arena",
    baseUrl: "https://arena.ai/leaderboard/image/image-edit/single-image",
    categories: ["overall", "agentic", "multi_image_edit", "multi_image_edit_agentic"],
    inputModalities: ["text", "image"],
    outputModalities: ["image"],
    requiredZeroPriceFields: ["image_output"],
    optionalZeroPriceFields: ["image"],
    categoryPaths: {
      multi_image_edit: "https://arena.ai/leaderboard/image/image-edit/multi-image",
      multi_image_edit_agentic: "https://arena.ai/leaderboard/image/image-edit/multi-image",
    },
  },
  {
    datasetConfig: "text_to_video",
    section: "Text-to-Video Arena",
    baseUrl: "https://arena.ai/leaderboard/video/text-to-video",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["video"],
    requiredZeroPriceFields: ["video_output"],
    optionalZeroPriceFields: ["video", "video_output"],
  },
  {
    datasetConfig: "image_to_video",
    section: "Image-to-Video Arena",
    baseUrl: "https://arena.ai/leaderboard/video/image-to-video",
    categories: ["overall"],
    inputModalities: ["text", "image"],
    outputModalities: ["video"],
    requiredZeroPriceFields: ["video_output"],
    optionalZeroPriceFields: ["image", "video", "video_output"],
  },
  {
    datasetConfig: "video_edit",
    section: "Video Edit Arena",
    baseUrl: "https://arena.ai/leaderboard/video/video-edit",
    categories: ["overall"],
    inputModalities: ["text", "video"],
    outputModalities: ["video"],
    requiredZeroPriceFields: ["video_output"],
    optionalZeroPriceFields: ["video", "video_output"],
  },
  {
    datasetConfig: "agent",
    section: "Agent Arena · Aggregate",
    baseUrl: "https://arena.ai/leaderboard/agent",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
  },
  {
    datasetConfig: "agent_capability",
    section: "Agent Arena · Capability",
    baseUrl: "https://arena.ai/leaderboard/agent",
    categories: ["overall", "chat", "code", "work"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    categoryPaths: {
      chat: "https://arena.ai/leaderboard/agent/chat",
      code: "https://arena.ai/leaderboard/agent/code",
      work: "https://arena.ai/leaderboard/agent/work",
    },
  },
  {
    datasetConfig: "agent_task_outcome",
    section: "Agent Arena · Task Outcome",
    baseUrl: "https://arena.ai/leaderboard/agent/task-feedback",
    categories: ["overall", "chat", "code", "work"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    categoryPaths: {
      chat: "https://arena.ai/leaderboard/agent/task-feedback?category=chat",
      code: "https://arena.ai/leaderboard/agent/task-feedback?category=code",
      work: "https://arena.ai/leaderboard/agent/task-feedback?category=work",
    },
  },
  {
    datasetConfig: "agent_steerability",
    section: "Agent Arena · Steering",
    baseUrl: "https://arena.ai/leaderboard/agent/steerability",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
  },
  {
    datasetConfig: "agent_tool_efficiency",
    section: "Agent Arena · Tool Use",
    baseUrl: "https://arena.ai/leaderboard/agent/tool-efficiency",
    categories: ["overall", "chat", "code", "work"],
    inputModalities: ["text"],
    outputModalities: ["text"],
    categoryPaths: {
      chat: "https://arena.ai/leaderboard/agent/tool-efficiency?category=chat",
      code: "https://arena.ai/leaderboard/agent/tool-efficiency?category=code",
      work: "https://arena.ai/leaderboard/agent/tool-efficiency?category=work",
    },
  },
  {
    datasetConfig: "agent_bash_reliability",
    section: "Agent Arena · Safety & Reliability",
    baseUrl: "https://arena.ai/leaderboard/agent/safety",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
  },
  {
    datasetConfig: "agent_praise_complaint",
    section: "Agent Arena · Alignment",
    baseUrl: "https://arena.ai/leaderboard/agent/alignment",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
  },
  {
    datasetConfig: "agent_tool_hallucination",
    section: "Agent Arena · Tool Hallucination",
    baseUrl: "https://arena.ai/leaderboard/agent",
    categories: ["overall"],
    inputModalities: ["text"],
    outputModalities: ["text"],
  },
];

const LABEL_OVERRIDES: Record<string, string> = {
  "text:creative_writing": "Writing",
  "text:coding": "Code",
  "text:math": "Reasoning",
  "text:hard_prompts": "Hard prompts",
  "text:hard_prompts_english": "Hard prompts (English)",
  "text:longer_query": "Longer query",
  "text:non_english": "Non-English",
  "text:instruction_following": "Instruction following",
  "text:multi_turn": "Multi-turn",
  "text:exclude_ties": "Ties excluded",
  "text:industry_business_and_management_and_financial_operations": "Industry · Business & management",
  "text:industry_entertainment_and_sports_and_media": "Industry · Entertainment & sports",
  "text:industry_legal_and_government": "Industry · Legal & government",
  "text:industry_life_and_physical_and_social_science": "Industry · Life & physical sciences",
  "text:industry_mathematical": "Industry · Mathematics",
  "text:industry_medicine_and_healthcare": "Industry · Medicine & healthcare",
  "text:industry_software_and_it_services": "Industry · Software & IT",
  "text:industry_writing_and_literature_and_language": "Industry · Writing & literature",
  "vision:creative_writing_vision": "Creative writing (vision)",
  "webdev:overall": "Web development",
  "webdev:webdev": "Web development tasks",
  "webdev:image_to_webdev": "Image-to-WebDev",
  "webdev:webdev-html": "WebDev · HTML",
  "webdev:webdev-react": "WebDev · React",
  "text_to_image:overall": "Text-to-Image",
  "text_to_image:3d_modeling": "3D modeling",
  "text_to_image:commercial_design": "Commercial design",
  "text_to_image:photorealistic": "Photorealistic",
  "text_to_image:text_rendering": "Text rendering",
  "image_edit:overall": "Single image edit",
  "image_edit:multi_image_edit": "Multi-image edit",
  "image_edit:multi_image_edit_agentic": "Multi-image edit · Agentic",
  "agent_capability:overall": "Capability Index",
  "agent_capability:chat": "Chat Index",
  "agent_capability:code": "Coding Index",
  "agent_capability:work": "Work Index",
  "agent_task_outcome:overall": "Task Outcome",
  "agent_task_outcome:chat": "Task Outcome · Chat",
  "agent_task_outcome:code": "Task Outcome · Code",
  "agent_task_outcome:work": "Task Outcome · Work",
  "agent_tool_efficiency:overall": "Tool Use",
  "agent_tool_efficiency:chat": "Tool Use · Chat",
  "agent_tool_efficiency:code": "Tool Use · Code",
  "agent_tool_efficiency:work": "Tool Use · Work",
  "agent_steerability:overall": "Steering",
  "agent_bash_reliability:overall": "Safety & reliability",
  "agent_praise_complaint:overall": "Alignment",
  "agent_tool_hallucination:overall": "Tool hallucination",
};

const LEGACY_IDS: Record<string, string> = {
  "text:creative_writing": "writing",
  "webdev:overall": "webdev",
  "text:coding": "code",
  "text:math": "reasoning",
};

function titleCaseCategory(value: string): string {
  return value
    .split(/[_-]+/)
    .filter(Boolean)
    .map((word) => word.length <= 3 ? word.toUpperCase() : word[0].toUpperCase() + word.slice(1))
    .join(" ");
}

function getCategoryLabel(config: string, category: string): string {
  if (LABEL_OVERRIDES[`${config}:${category}`]) return LABEL_OVERRIDES[`${config}:${category}`];
  if (category === "overall") return "Overall";
  return titleCaseCategory(category);
}

function getLeaderboardUrl(board: BoardDefinition, category: string): string {
  const custom = board.categoryPaths?.[category];
  if (custom) return custom;
  if (board.useCategoryPath && category !== "overall" && category !== "exclude_ties") {
    return `${board.baseUrl}/${category.replaceAll("_", "-")}`;
  }
  return board.baseUrl;
}

export const ARENA_CATEGORIES: ArenaCategoryDefinition[] = BOARDS.flatMap((board) =>
  board.categories.map((arenaCategory) => {
    const id = LEGACY_IDS[`${board.datasetConfig}:${arenaCategory}`] ?? `${board.datasetConfig}__${arenaCategory}`;
    const label = getCategoryLabel(board.datasetConfig, arenaCategory);
    return {
      id,
      widgetParameter: `${board.datasetConfig}__${arenaCategory}`,
      label,
      section: board.section,
      description: `${board.section} rankings for ${label.toLowerCase()}.`,
      sourceLabel: `${board.section} · ${label}`,
      datasetConfig: board.datasetConfig,
      arenaCategory,
      leaderboardUrl: getLeaderboardUrl(board, arenaCategory),
      inputModalities: board.inputModalities ?? ["text"],
      outputModalities: board.outputModalities ?? ["text"],
      requiredZeroPriceFields: board.requiredZeroPriceFields ?? [],
      optionalZeroPriceFields: board.optionalZeroPriceFields ?? [],
    } satisfies ArenaCategoryDefinition;
  }),
);

export const ARENA_CATEGORY_BY_ID: Record<string, ArenaCategoryDefinition> = Object.fromEntries(
  ARENA_CATEGORIES.map((category) => [category.id, category]),
);
