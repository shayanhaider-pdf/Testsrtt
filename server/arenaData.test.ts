import { describe, expect, it } from "vitest";
import { normalizeModelName, selectPicks } from "./arenaData";

const sampleRows = [
  { model_name: "Alpha Pro (Max)", rank: 1, rating: 1500, category: "creative_writing" },
  { model_name: "Gemma 4 31B", rank: 2, rating: 1470, category: "creative_writing" },
  { model_name: "Beta Expert (High)", rank: 3, rating: 1460, category: "creative_writing" },
  { model_name: "GLM-5.3 (Max)", rank: 4, rating: 1450, category: "creative_writing" },
  { model_name: "Gemma 4 26B A4B", rank: 5, rating: 1440, category: "creative_writing" },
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

describe("Arena free pick", () => {
  it("normalizes Arena's effort labels and OpenRouter provider labels", () => {
    expect(normalizeModelName("GLM-5.3 (Max)")).toBe("glm53");
    expect(normalizeModelName("Z.ai: GLM 5.3 (free)")).toBe("glm53");
  });

  it("uses the two leaders, then the highest-ranked distinct free model", () => {
    const result = selectPicks(sampleRows, providerModels);
    expect(result.topModels.map((model) => model.name)).toEqual([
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
});
