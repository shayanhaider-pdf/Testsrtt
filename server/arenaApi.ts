import type { Request, Response } from "express";
import { getArenaCategoryData, isCategoryKey } from "./arenaData";

export async function arenaCategoryHandler(req: Request, res: Response) {
  const category = req.params.category;
  if (!isCategoryKey(category)) {
    res.status(400).json({ error: "Unknown Arena category. Choose a category from the Arena Picks selector." });
    return;
  }

  try {
    const data = await getArenaCategoryData(category, req.query.refresh === "1");
    res.set("Cache-Control", "public, max-age=60, stale-while-revalidate=300");
    res.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "The ranking sources could not be reached.";
    console.error(`[Arena Picks] ${category}: ${message}`);
    res.status(502).json({ error: "Live rankings are temporarily unavailable. Please retry shortly.", detail: message });
  }
}
