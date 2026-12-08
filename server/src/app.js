import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import path from "path";
import authRoutes from "./routes/auth.js";
import jobRoutes from "./routes/jobs.js";
import candidateRoutes from "./routes/candidates.js";
import workflowRoutes from "./routes/workflows.js";
import Job from "./models/Job.js";
import healthRoutes from "./routes/health.js";
import ragRoutes from "./routes/rag.js";

const app = express();
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || "http://localhost:3000" }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 300 }));
app.use(express.json({ limit: "1mb" }));
app.use((req, res, next) => {
  function sanitize(value) {
    if (!value || typeof value !== "object") return value;
    if (Array.isArray(value)) return value.map(sanitize);
    for (const key of Object.keys(value)) {
      if (key.startsWith("$") || key.includes(".")) delete value[key];
      else value[key] = sanitize(value[key]);
    }
    return value;
  }
  if (req.body) req.body = sanitize(req.body);
  next();
});
app.use("/uploads", express.static(path.resolve(process.cwd(), "uploads")));

app.use("/health", healthRoutes);
app.use("/auth", authRoutes);
app.use("/jobs", jobRoutes);
app.use("/candidates", candidateRoutes);
app.use("/workflow", workflowRoutes);
app.use("/rag", ragRoutes);

app.get("/public/jobs/:id", async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).lean();
    if (!job) return res.status(404).json({ success: false, error: "Job not found" });
    res.json({ success: true, data: job });
  } catch (error) { next(error); }
});

app.use((err, req, res, next) => {
  const status = err.name === "ZodError" ? 400 : err.name === "ValidationError" ? 400 : 500;
  res.status(status).json({
    success: false,
    error: err.name === "ZodError" ? err.errors : err.message || "Internal server error"
  });
});

export default app;
