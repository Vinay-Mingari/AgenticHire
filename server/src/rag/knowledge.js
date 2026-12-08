import fs from "fs/promises";
import path from "path";
import { storeDocument } from "./qdrant.js";
import { loadSpec } from "../utils/specLoader.js";

export function chunkText(text, size) {
  const chunks = [];
  for (let index = 0; index < text.length; index += size) {
    chunks.push(text.slice(index, index + size));
  }
  return chunks;
}

export async function ingestSpecKnowledge(collection = "agentichire") {
  const root = path.resolve(process.cwd(), "..", "specs");
  const categories = ["hiring", "workflow", "evaluation", "prompts", "email", "system"];
  let ingested = 0;
  for (const category of categories) {
    const directory = path.join(root, category);
    const entries = await fs.readdir(directory, { withFileTypes: true });
    for (const entry of entries) {
      if (!entry.isFile() || !entry.name.endsWith(".json")) continue;
      const spec = await loadSpec(category, entry.name.replace(/\.json$/, ""));
      const text = JSON.stringify(spec);
      const chunkSize = category === "hiring" || category === "evaluation" || category === "system" ? 1000 : 500;
      for (let index = 0; index < chunkText(text, chunkSize).length; index += 1) {
        const chunk = chunkText(text, chunkSize)[index];
        await storeDocument(collection, `spec-${category}-${entry.name}-${index}`, chunk, { type: "policy", category, source: entry.name });
        ingested += 1;
      }
    }
  }
  return ingested;
}
