import express from "express";
import { z } from "zod";
import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import Workflow from "../models/Workflow.js";
import { upload } from "../middleware/upload.js";
import { requireAuth, requireRole } from "../middleware/auth.js";
import { startWorkflow } from "../services/workflowEngine.js";

const router = express.Router();

router.post("/upload", upload.single("resume"), async (req, res, next) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, error: "Resume PDF is required" });
    const input = z.object({
      name: z.string().min(2),
      email: z.string().email(),
      phone: z.string().optional().default(""),
      jobId: z.string().min(1)
    }).parse(req.body);
    const job = await Job.findById(input.jobId);
    if (!job) return res.status(404).json({ success: false, error: "Job not found" });
    if (job.status !== "open") return res.status(400).json({ success: false, error: "This job is not open for applications" });

    const candidate = await Candidate.create({
      name: input.name,
      email: input.email,
      phone: input.phone,
      job: input.jobId,
      resume_url: `/uploads/${req.file.filename}`,
      status: "processing"
    });
    const workflow = await Workflow.create({
      candidate_id: candidate.id,
      job_id: input.jobId,
      current_state: "resume_parser",
      status: "running"
    });
    await candidate.save();

    res.status(202).json({ success: true, data: { candidateId: candidate.id, workflowId: workflow.id } });
    startWorkflow(workflow.id).catch((error) => console.error("Workflow execution failed", error));
  } catch (error) { next(error); }
});

router.get("/", requireAuth, requireRole("recruiter", "admin"), async (req, res, next) => {
  try {
    const candidates = await Candidate.find(req.query.jobId ? { job: req.query.jobId } : {}).sort({ createdAt: -1 }).lean();
    res.json({ success: true, data: candidates });
  } catch (error) { next(error); }
});

router.get("/:id", requireAuth, requireRole("recruiter", "admin"), async (req, res, next) => {
  try {
    const candidate = await Candidate.findById(req.params.id).lean();
    if (!candidate) return res.status(404).json({ success: false, error: "Candidate not found" });
    res.json({ success: true, data: candidate });
  } catch (error) { next(error); }
});

export default router;
