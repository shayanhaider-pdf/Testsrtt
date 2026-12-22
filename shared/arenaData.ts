import {
  ARENA_CATEGORIES,
  ARENA_CATEGORY_BY_ID,
  type ArenaCategoryDefinition,
  type ArenaModality,
} from "./arenaCategories";

export type CategoryKey = string;
export type ArenaCategoryConfig = ArenaCategoryDefinition;

export const CATEGORY_CONFIG: Record<string, ArenaCategoryConfig> =
  ARENA_CATEGORY_BY_ID;

export type ArenaRow = {
  model_name: string;
  organization?: string | null;
  license?: string | null;
  rating?: number | null;
  score?: number | null;
  rank: number;
  category: string;
  leaderboard_publish_date?: string | null;
};

type ProviderModel = {
  id: string;
  name: string;
  description?: string;
  pricing?: Record<string, string | number | undefined>;
  architecture?: { input_modalities?: string[]; output_modalities?: string[] };
};

type Recommendation = {
  name: string;
  rank: number;
  score: number | null;
  organization: string | null;
  license: string | null;
};

export type ArenaCategoryResponse = {
  category: CategoryKey;
  label: string;
  description: string;
  sourceLabel: string;
  leaderboardUrl: string;
  dataUrl: string;
  snapshotDate: string | null;
  checkedAt: string;
  topModels: Recommendation[];
  freePick:
    | (Recommendation & {
        providerName: string;
        providerId: string;
        providerUrl: string;
      })
    | null;
  freeStatus: "verified" | "unavailable";
  freeNote: string;
};

const DATASET = "lmarena-ai/leaderboard-dataset";
const ROWS_ENDPOINT = "https://datasets-server.huggingface.co/rows";
const OPENROUTER_ENDPOINT = "https://openrouter.ai/api/v1/models";
const PAGE_SIZE = 100;

function timeoutSignal(milliseconds = 15_000): AbortSignal {
  return AbortSignal.timeout(milliseconds);
}

async function fetchJson<T>(url: string): Promise<T> {
  const response = await fetch(url, {
    headers: { Accept: "application/json" },
    signal: timeoutSignal(),
  });
  if (!response.ok) {
    throw new Error(`Upstream returned HTTP ${response.status}`);
  }
  return response.json() as Promise<T>;
}

type RowsPage = {
  num_rows_total: number;
  rows: Array<{ row: ArenaRow }>;
};

async function fetchRowsPage(
  config: string,
  offset: number
): Promise<RowsPage> {
  const url = new URL(ROWS_ENDPOINT);
  url.search = new URLSearchParams({
    dataset: DATASET,
    config,
    split: "latest",
    offset: String(offset),
    length: String(PAGE_SIZE),
  }).toString();
  return fetchJson<RowsPage>(url.toString());
}

/**
 * Arena's public dataset groups each config's rows by category name, then rank.
 * Locate the relevant block with a page-level binary search; inspect the preceding
 * page as well because a category block can begin part-way through that page.
 */
async function readArenaCategory(
  config: string,
  category: string
): Promise<ArenaRow[]> {
  const firstPage = await fetchRowsPage(config, 0);
  const totalRows = firstPage.num_rows_total;
  if (!Number.isFinite(totalRows) || totalRows < 1)
    throw new Error("Arena dataset is empty");

  const pageCount = Math.ceil(totalRows / PAGE_SIZE);
  let low = 0;
  let high = pageCount - 1;

  if (firstPage.rows.some(({ row }) => row.category === category)) {
    low = 0;
    high = 0;
  } else {
    while (low < high) {
      const middle = Math.floor((low + high) / 2);
      const page = await fetchRowsPage(config, middle * PAGE_SIZE);
      const firstCategory = page.rows[0]?.row.category;
      if (!firstCategory) throw new Error("Arena dataset page was empty");
      if (firstCategory.localeCompare(category) < 0) low = middle + 1;
      else high = middle;
    }
  }

  let startOffset: number | null = null;
  if (low > 0) {
    const precedingPage = await fetchRowsPage(config, (low - 1) * PAGE_SIZE);
    const precedingIndex = precedingPage.rows.findIndex(
      ({ row }) => row.category === category
    );
    if (precedingIndex >= 0)
      startOffset = (low - 1) * PAGE_SIZE + precedingIndex;
  }
  if (startOffset === null) {
    const candidatePage = await fetchRowsPage(config, low * PAGE_SIZE);
    const candidateIndex = candidatePage.rows.findIndex(
      ({ row }) => row.category === category
    );
    if (candidateIndex >= 0) startOffset = low * PAGE_SIZE + candidateIndex;
  }
  if (startOffset === null) {
    throw new Error(
      `Arena does not currently publish the ${category} category in ${config}`
    );
  }

  const result: ArenaRow[] = [];
  for (let offset = startOffset; offset < totalRows; offset += PAGE_SIZE) {
    const page = await fetchRowsPage(config, offset);
    const matching = page.rows
      .map(({ row }) => row)
      .filter(row => row.category === category);
    if (matching.length === 0) break;
    result.push(...matching);
    const lastCategory = page.rows.at(-1)?.row.category;
    if (lastCategory !== category) break;
  }

  if (result.length === 0)
    throw new Error("Arena returned no models for this category");
  return result.sort((a, b) => a.rank - b.rank);
}

/** Normalize only display/provider wrappers, not model-size or version identifiers. */
export function normalizeModelName(value: string): string {
  return value
    .replace(/^.{1,32}:\s*/, "")
    .replace(
      /\s*\((?:max|high|medium|low|xhigh|thinking|free|instruct|it)\)\s*/gi,
      " "
    )
    .replace(/\b(?:free|instruct|it)\b/gi, " ")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "");
}

function hasExplicitZero(
  pricing: ProviderModel["pricing"],
  field: string
): boolean {
  if (!pricing || !Object.prototype.hasOwnProperty.call(pricing, field))
    return false;
  const value = Number(pricing[field]);
  return Number.isFinite(value) && value === 0;
}

function matchesFreeRoute(
  model: ProviderModel,
  category: Pick<
    ArenaCategoryDefinition,
    | "inputModalities"
    | "outputModalities"
    | "requiredZeroPriceFields"
    | "optionalZeroPriceFields"
  >
): boolean {
  if (model.id === "openrouter/free") return false;
  if (
    !hasExplicitZero(model.pricing, "prompt") ||
    !hasExplicitZero(model.pricing, "completion")
  )
    return false;

  const input = model.architecture?.input_modalities ?? [];
  const output = model.architecture?.output_modalities ?? [];
  if (!category.inputModalities.every(modality => input.includes(modality)))
    return false;
  if (!category.outputModalities.every(modality => output.includes(modality)))
    return false;
  if (
    !category.requiredZeroPriceFields.every(field =>
      hasExplicitZero(model.pricing, field)
    )
  )
    return false;

  for (const field of category.optionalZeroPriceFields) {
    if (
      model.pricing &&
      Object.prototype.hasOwnProperty.call(model.pricing, field)
    ) {
      const price = Number(model.pricing[field]);
      if (!Number.isFinite(price) || price !== 0) return false;
    }
  }
  return true;
}

export function selectPicks(
  rows: ArenaRow[],
  providerModels: ProviderModel[],
  category?: Pick<
    ArenaCategoryDefinition,
    | "inputModalities"
    | "outputModalities"
    | "requiredZeroPriceFields"
    | "optionalZeroPriceFields"
  >
) {
  const profile = category ?? {
    inputModalities: ["text"] as ArenaModality[],
    outputModalities: ["text"] as ArenaModality[],
    requiredZeroPriceFields: [],
    optionalZeroPriceFields: [],
  };
  const rankedRows = [...rows].sort((a, b) => a.rank - b.rank);
  const topModels = rankedRows.slice(0, 2).map(toRecommendation);
  const topNames = new Set(
    topModels.map(model => normalizeModelName(model.name))
  );
  const freeModels = providerModels.filter(model =>
    matchesFreeRoute(model, profile)
  );
  const priceMap = new Map(
    freeModels.map(model => [normalizeModelName(model.name), model])
  );

  let freePick: ArenaCategoryResponse["freePick"] = null;
  for (const row of rankedRows) {
    const normalizedName = normalizeModelName(row.model_name);
    if (!normalizedName || topNames.has(normalizedName)) continue;
    const providerModel = priceMap.get(normalizedName);
    if (!providerModel) continue;
    freePick = {
      ...toRecommendation(row),
      providerName: providerModel.name,
      providerId: providerModel.id,
      providerUrl: `https://openrouter.ai/${providerModel.id}`,
    };
    break;
  }

  return { topModels, freePick };
}

function toRecommendation(row: ArenaRow): Recommendation {
  const score =
    typeof row.rating === "number"
      ? row.rating
      : typeof row.score === "number"
        ? row.score
        : null;
  return {
    name: row.model_name,
    rank: row.rank,
    score,
    organization: row.organization ?? null,
    license: row.license ?? null,
  };
}

let providerCache: {
  models: ProviderModel[];
  checkedAt: string;
  expiresAt: number;
} | null = null;
let providerRequest: Promise<{
  models: ProviderModel[];
  checkedAt: string;
  expiresAt: number;
}> | null = null;

async function readProviderModels(forceRefresh: boolean) {
  if (!forceRefresh && providerCache && Date.now() < providerCache.expiresAt)
    return providerCache;
  if (providerRequest) return providerRequest;
  providerRequest = (async () => {
    const result = await fetchJson<{ data: ProviderModel[] }>(
      OPENROUTER_ENDPOINT
    );
    if (!Array.isArray(result.data))
      throw new Error("OpenRouter did not return a model catalog");
    const checkedAt = new Date().toISOString();
    const value = {
      models: result.data,
      checkedAt,
      expiresAt: Date.now() + 10 * 60 * 1000,
    };
    providerCache = value;
    return value;
  })();
  try {
    return await providerRequest;
  } finally {
    providerRequest = null;
  }
}

const resultCache = new Map<
  CategoryKey,
  { expiresAt: number; value: ArenaCategoryResponse }
>();
const resultRequests = new Map<CategoryKey, Promise<ArenaCategoryResponse>>();

export async function getArenaCategoryData(
  category: CategoryKey,
  forceRefresh = false
): Promise<ArenaCategoryResponse> {
  const config = CATEGORY_CONFIG[category];
  if (!config) throw new Error("Unknown Arena category");

  const cached = resultCache.get(category);
  if (!forceRefresh && cached && Date.now() < cached.expiresAt)
    return cached.value;
  const existing = resultRequests.get(category);
  if (existing) return existing;

  const request = (async () => {
    const [rows, provider] = await Promise.all([
      readArenaCategory(config.datasetConfig, config.arenaCategory),
      readProviderModels(forceRefresh),
    ]);
    const { topModels, freePick } = selectPicks(rows, provider.models, config);
    const checkedAt = new Date().toISOString();
    const value: ArenaCategoryResponse = {
      category,
      label: config.label,
      description: config.description,
      sourceLabel: config.sourceLabel,
      leaderboardUrl: config.leaderboardUrl,
      dataUrl: "https://huggingface.co/datasets/lmarena-ai/leaderboard-dataset",
      snapshotDate:
        rows.find(row => row.leaderboard_publish_date)
          ?.leaderboard_publish_date ?? null,
      checkedAt,
      topModels,
      freePick,
      freeStatus: freePick ? "verified" : "unavailable",
      freeNote:
        "Free means the model route has exactly $0 prompt and completion pricing on OpenRouter, supports this Arena category's input/output modalities, and has no charged modality-specific prices required for that route. Provider limits and availability rules may still apply.",
    };
    resultCache.set(category, { value, expiresAt: Date.now() + 5 * 60 * 1000 });
    return value;
  })();
  resultRequests.set(category, request);
  try {
    return await request;
  } finally {
    resultRequests.delete(category);
  }
}

export function isCategoryKey(value: string): value is CategoryKey {
  return Object.prototype.hasOwnProperty.call(ARENA_CATEGORY_BY_ID, value);
}
