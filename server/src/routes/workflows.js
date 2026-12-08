import express from "express";
import Workflow from "../models/Workflow.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { retryWorkflow, approveWorkflow } from "../services/workflowEngine.js";

const router = express.Router();
router.use(requireAuth, requireRole("recruiter", "admin"));

router.get("/", async (req, res, next) => {
  try {
    res.json({ success: true, data: await Workflow.find().sort({ createdAt: -1 }).lean() });
  } catch (error) { next(error); }
});

router.post("/start", async (req, res, next) => {
  try {
    const workflow = await Workflow.findById(req.body.workflowId);
    if (!workflow) return res.status(404).json({ success: false, error: "Workflow not found" });
    res.status(202).json({ success: true, data: await retryWorkflow(workflow.id) });
  } catch (error) { next(error); }
});

router.post("/retry", async (req, res, next) => {
  try {
    const workflow = await retryWorkflow(req.body.workflowId);
    res.json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

router.post("/approve", async (req, res, next) => {
  try {
    const workflow = await approveWorkflow(req.body.workflowId, req.body.approved);
    res.json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const workflow = await Workflow.findById(req.params.id).lean();
    if (!workflow) return res.status(404).json({ success: false, error: "Workflow not found" });
    res.json({ success: true, data: workflow });
  } catch (error) { next(error); }
});

export default router;
