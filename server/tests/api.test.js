import test from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import app from "../src/app.js";
import { chunkText } from "../src/rag/knowledge.js";
import { createHiringWorkflow } from "../src/workflows/langgraphHiringWorkflow.js";

test("health route returns structured JSON", async () => {
  const response = await request(app).get("/health");
  assert.ok([200, 503].includes(response.status));
  assert.equal(typeof response.body.success, "boolean");
});

test("protected recruiter route rejects anonymous requests", async () => {
  const response = await request(app).get("/jobs");
  assert.equal(response.status, 401);
  assert.equal(response.body.success, false);
});

test("policy text chunks within configured size", () => {
  const chunks = chunkText("abcdefghij", 4);
  assert.deepEqual(chunks, ["abcd", "efgh", "ij"]);
});

test("LangGraph hiring graph executes in workflow order", async () => {
  const executed = [];
  const graph = createHiringWorkflow(["resume_parser", "matching_agent"], async (agentName) => {
    executed.push(agentName);
    return { stateUpdate: {} };
  });
  await graph.invoke({ workflowId: "test", state: {}, executed: [] });
  assert.deepEqual(executed, ["resume_parser", "matching_agent"]);
});
