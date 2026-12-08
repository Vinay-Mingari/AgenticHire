import { QdrantClient } from "@qdrant/js-client-rest";
import { deterministicEmbedding } from "../agents/embeddingAgent.js";
import { providerEmbedding } from "../agents/embeddingAgent.js";

const client = new QdrantClient({ url: process.env.QDRANT_URL || "http://127.0.0.1:6333" });

export async function ensureCollection(name = "agentichire") {
  try {
    await client.getCollection(name);
  } catch {
    await client.createCollection(name, { vectors: { size: 384, distance: "Cosine" } });
  }
}

export async function storeDocument(collection, id, text, payload = {}) {
  await ensureCollection(collection);
  const vector = await providerEmbedding(text);
  if (vector.length !== 384) throw new Error("Embedding dimension must be 384");
  await client.upsert(collection, {
    points: [{ id: String(id), vector, payload: { text, ...payload } }]
  });
}

export async function searchDocuments(collection, text, limit = 5) {
  await ensureCollection(collection);
  try {
    const vector = await providerEmbedding(text);
    const result = await client.search(collection, { vector, limit });
    return result.map((item) => ({ score: item.score, text: item.payload?.text, payload: item.payload }));
  } catch {
    return [];
  }
}
