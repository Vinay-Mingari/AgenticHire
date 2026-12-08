import test from "node:test";
import assert from "node:assert/strict";
import { loadSpec } from "../src/utils/specLoader.js";
import { deterministicEmbedding } from "../src/agents/embeddingAgent.js";

test("loads hiring spec thresholds", async () => {
  const spec = await loadSpec("hiring", "frontend-developer");
  assert.equal(spec.minimum_score, 75);
  assert.equal(spec.hold_score, 60);
});

test("creates deterministic normalized embeddings", () => {
  const first = deterministicEmbedding("React JavaScript");
  const second = deterministicEmbedding("React JavaScript");
  assert.deepEqual(first, second);
  assert.equal(first.length, 384);
});
