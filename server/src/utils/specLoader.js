import fs from "fs/promises";
import path from "path";

const root = path.resolve(process.cwd(), "..", "specs");

export async function loadSpec(category, name) {
  const filePath = path.join(root, category, `${name}.json`);
  return JSON.parse(await fs.readFile(filePath, "utf8"));
}

export async function listSpecs(category) {
  const directory = path.join(root, category);
  const entries = await fs.readdir(directory, { withFileTypes: true });
  return entries
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => entry.name.replace(/\.json$/, ""));
}
