import express from "express";
import { z } from "zod";
import Job from "../models/Job.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = express.Router();
const jobSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(10),
  required_skills: z.array(z.string()).default([]),
  preferred_skills: z.array(z.string()).default([]),
  min_experience: z.number().min(0).default(0),
  workflow_spec_id: z.string().default("default-hiring-workflow"),
  hiring_spec_id: z.string().default("frontend-developer"),
  status: z.enum(["draft", "open", "closed"]).default("open")
});

router.use(requireAuth, requireRole("recruiter", "admin"));

router.post("/", async (req, res, next) => {
  try {
    const input = jobSchema.parse(req.body);
    const job = await Job.create({ ...input, createdBy: req.user.id });
    res.status(201).json({ success: true, data: job });
  } catch (error) { next(error); }
});

router.get("/", async (req, res, next) => {
  try { res.json({ success: true, data: await Job.find().sort({ createdAt: -1 }).lean() }); }
  catch (error) { next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ success: false, error: "Job not found" });
    res.json({ success: true, data: job });
  } catch (error) { next(error); }
});

router.put("/:id", async (req, res, next) => {
  try {
    const input = jobSchema.partial().parse(req.body);
    const job = await Job.findByIdAndUpdate(req.params.id, input, { new: true, runValidators: true });
    if (!job) return res.status(404).json({ success: false, error: "Job not found" });
    res.json({ success: true, data: job });
  } catch (error) { next(error); }
});

export default router;
