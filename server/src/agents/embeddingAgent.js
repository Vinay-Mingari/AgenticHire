import crypto from "crypto";

export async function providerEmbedding(text) {
  if (!process.env.HUGGINGFACE_API_KEY) return deterministicEmbedding(text);
  const response = await fetch(
    "https://router.huggingface.co/hf-inference/models/BAAI/bge-small-en-v1.5/pipeline/feature-extraction",
    {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.HUGGINGFACE_API_KEY}`, "Content-Type": "application/json" },
      body: JSON.stringify({ inputs: String(text), options: { wait_for_model: true } })
    }
  );
  if (!response.ok) throw new Error(`Embedding provider returned ${response.status}`);
  const payload = await response.json();
  const vector = Array.isArray(payload[0]) ? payload[0] : payload;
  return normalizeEmbedding(vector.map(Number));
}

function normalizeEmbedding(vector) {
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}

export function deterministicEmbedding(text, dimensions = 384) {
  const vector = new Array(dimensions).fill(0);
  const words = String(text).toLowerCase().match(/[a-z0-9+#.]+/g) || [];
  for (const word of words) {
    const hash = crypto.createHash("sha256").update(word).digest();
    const index = hash.readUInt16LE(0) % dimensions;
    const sign = hash[2] % 2 === 0 ? 1 : -1;
    vector[index] += sign;
  }
  const norm = Math.sqrt(vector.reduce((sum, value) => sum + value * value, 0)) || 1;
  return vector.map((value) => value / norm);
}
