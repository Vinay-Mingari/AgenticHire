import express from "express";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { ingestSpecKnowledge } from "../rag/knowledge.js";
import { searchDocuments } from "../rag/qdrant.js";
import { z } from "zod";

const router = express.Router();
router.use(requireAuth, requireRole("recruiter", "admin"));

router.post("/ingest", async (req, res, next) => {
  try {
    res.json({ success: true, data: { ingested: await ingestSpecKnowledge() } });
  } catch (error) { next(error); }
});

router.post("/search", async (req, res, next) => {
  try {
    const input = z.object({ query: z.string().min(1), limit: z.number().int().min(1).max(20).default(5) }).parse(req.body);
    res.json({ success: true, data: await searchDocuments("agentichire", input.query, input.limit) });
  } catch (error) { next(error); }
});

export default router;
