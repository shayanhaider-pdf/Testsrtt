import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ARENA_CATEGORIES,
  type ArenaCategoryDefinition,
} from "../shared/arenaCategories";
import { normalizeModelName, selectPicks } from "./arenaData";

const sampleRows = [
  {
    model_name: "Alpha Pro (Max)",
    rank: 1,
    rating: 1500,
    category: "creative_writing",
  },
  {
    model_name: "Gemma 4 31B",
    rank: 2,
    rating: 1470,
    category: "creative_writing",
  },
  {
    model_name: "Beta Expert (High)",
    rank: 3,
    rating: 1460,
    category: "creative_writing",
  },
  {
    model_name: "GLM-5.3 (Max)",
    rank: 4,
    rating: 1450,
    category: "creative_writing",
  },
  {
    model_name: "Gemma 4 26B A4B",
    rank: 5,
    rating: 1440,
    category: "creative_writing",
  },
];

const providerModels = [
  {
    id: "google/gemma-4-31b-it:free",
    name: "Google: Gemma 4 31B (free)",
    pricing: { prompt: "0", completion: "0" },
    architecture: { input_modalities: ["text"], output_modalities: ["text"] },
  },
  {
    id: "z-ai/glm-5.3:free",
    name: "Z.ai: GLM 5.3 (free)",
    pricing: { prompt: "0", completion: "0" },
    architecture: { input_modalities: ["text"], output_modalities: ["text"] },
  },
  {
    id: "example/paid",
    name: "Beta Expert",
    pricing: { prompt: "0.0001", completion: "0.0002" },
    architecture: { input_modalities: ["text"], output_modalities: ["text"] },
  },
  {
    id: "example/audio",
    name: "Audio only",
    pricing: { prompt: "0", completion: "0" },
    architecture: { input_modalities: ["audio"], output_modalities: ["audio"] },
  },
];

const imageRows = [
  { model_name: "Alpha Image", rank: 1, rating: 1500, category: "overall" },
  { model_name: "Beta Image", rank: 2, rating: 1470, category: "overall" },
  { model_name: "Gamma Image", rank: 3, rating: 1460, category: "overall" },
];

const imageCategory: Pick<
  ArenaCategoryDefinition,
  | "inputModalities"
  | "outputModalities"
  | "requiredZeroPriceFields"
  | "optionalZeroPriceFields"
> = {
  inputModalities: ["text"],
  outputModalities: ["image"],
  requiredZeroPriceFields: ["image_output"],
  optionalZeroPriceFields: [],
};

const videoCategory: Pick<
  ArenaCategoryDefinition,
  | "inputModalities"
  | "outputModalities"
  | "requiredZeroPriceFields"
  | "optionalZeroPriceFields"
> = {
  inputModalities: ["text"],
  outputModalities: ["video"],
  requiredZeroPriceFields: ["video_output"],
  optionalZeroPriceFields: [],
};

describe("Arena category catalog", () => {
  it("includes the board families and a searchable-sized set of category options", () => {
    const ids = new Set(ARENA_CATEGORIES.map(category => category.id));
    const configs = new Set(
      ARENA_CATEGORIES.map(category => category.datasetConfig)
    );
    expect(ARENA_CATEGORIES).toHaveLength(83);
    for (const id of ["writing", "webdev", "code", "reasoning"])
      expect(ids.has(id)).toBe(true);
    expect([...configs]).toEqual(
      expect.arrayContaining([
        "text",
        "vision",
        "webdev",
        "search",
        "document",
        "text_to_image",
        "image_edit",
        "text_to_video",
        "image_to_video",
        "video_edit",
        "agent",
        "agent_capability",
        "agent_task_outcome",
      ])
    );
  });
});

describe("Arena free pick", () => {
  it("normalizes Arena's effort labels and OpenRouter provider labels", () => {
    expect(normalizeModelName("GLM-5.3 (Max)")).toBe("glm53");
    expect(normalizeModelName("Z.ai: GLM 5.3 (free)")).toBe("glm53");
  });

  it("uses the two leaders, then the highest-ranked distinct free model", () => {
    const result = selectPicks(sampleRows, providerModels);
    expect(result.topModels.map(model => model.name)).toEqual([
      "Alpha Pro (Max)",
      "Gemma 4 31B",
    ]);
    expect(result.freePick).toMatchObject({
      name: "GLM-5.3 (Max)",
      rank: 4,
      providerId: "z-ai/glm-5.3:free",
    });
  });

  it("leaves the free slot empty rather than substituting a paid or non-text model", () => {
    const result = selectPicks(sampleRows.slice(0, 3), providerModels.slice(2));
    expect(result.topModels).toHaveLength(2);
    expect(result.freePick).toBeNull();
  });

  it("requires image output support and an explicit zero image-generation price", () => {
    const models = [
      {
        id: "example/gamma-image",
        name: "Gamma Image",
        pricing: { prompt: "0", completion: "0", image_output: "0" },
        architecture: {
          input_modalities: ["text"],
          output_modalities: ["image"],
        },
      },
    ];
    expect(
      selectPicks(imageRows, models, imageCategory).freePick
    ).toMatchObject({
      name: "Gamma Image",
      rank: 3,
      providerId: "example/gamma-image",
    });

    const paidImages = [
      {
        ...models[0],
        pricing: { prompt: "0", completion: "0", image_output: "0.00003" },
      },
    ];
    expect(
      selectPicks(imageRows, paidImages, imageCategory).freePick
    ).toBeNull();
  });

  it("rejects a zero-priced text model that cannot perform the selected modality", () => {
    const textOnly = [
      {
        id: "example/gamma-image",
        name: "Gamma Image",
        pricing: { prompt: "0", completion: "0", image_output: "0" },
        architecture: {
          input_modalities: ["text"],
          output_modalities: ["text"],
        },
      },
    ];
    expect(selectPicks(imageRows, textOnly, imageCategory).freePick).toBeNull();
  });

  it("requires an explicit zero video-output price before labeling a video model free", () => {
    const model = {
      id: "example/gamma-video",
      name: "Gamma Image",
      pricing: { prompt: "0", completion: "0" },
      architecture: {
        input_modalities: ["text"],
        output_modalities: ["video"],
      },
    };
    expect(selectPicks(imageRows, [model], videoCategory).freePick).toBeNull();
    expect(
      selectPicks(
        imageRows,
        [
          {
            ...model,
            pricing: { ...model.pricing, video_output: "0" },
          },
        ],
        videoCategory
      ).freePick
    ).toMatchObject({ providerId: "example/gamma-video" });
  });
});

describe("static browser data path", () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it("loads leaderboard rows and provider pricing directly from public sources", async () => {
    const urls: string[] = [];
    const browserFetch = vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      urls.push(url);
      if (url.startsWith("https://datasets-server.huggingface.co/rows")) {
        return new Response(
          JSON.stringify({
            num_rows_total: sampleRows.length,
            rows: sampleRows.map(row => ({ row })),
          }),
          { status: 200, headers: { "Content-Type": "application/json" } }
        );
      }
      if (url === "https://openrouter.ai/api/v1/models") {
        return new Response(JSON.stringify({ data: providerModels }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        });
      }
      return new Response("Not found", { status: 404 });
    });
    vi.stubGlobal("fetch", browserFetch);

    const { getArenaCategoryData } = await import("../shared/arenaData");
    const result = await getArenaCategoryData("writing", true);

    expect(result.topModels.map(model => model.name)).toEqual([
      "Alpha Pro (Max)",
      "Gemma 4 31B",
    ]);
    expect(result.freePick?.providerId).toBe("z-ai/glm-5.3:free");
    expect(
      urls.some(url =>
        url.startsWith("https://datasets-server.huggingface.co/rows?")
      )
    ).toBe(true);
    expect(urls).toContain("https://openrouter.ai/api/v1/models");
    expect(urls.every(url => !url.includes("/api/arena/"))).toBe(true);
  });
});
