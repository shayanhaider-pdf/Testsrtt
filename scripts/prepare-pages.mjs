import { rmSync, writeFileSync } from "node:fs";
import path from "node:path";

const output = path.resolve(import.meta.dirname, "..", "docs");

for (const relativePath of [
  ".gitkeep",
  "__manus__",
  "api",
  "manus-routes.json",
]) {
  rmSync(path.join(output, relativePath), { recursive: true, force: true });
}

writeFileSync(path.join(output, ".nojekyll"), "", "utf8");
