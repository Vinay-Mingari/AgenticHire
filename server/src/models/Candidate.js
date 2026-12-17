import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, lowercase: true, trim: true },
  phone: { type: String, default: "" },
  resume_url: { type: String, required: true },
  parsed_resume_json: { type: mongoose.Schema.Types.Mixed, default: {} },
  match_score: { type: Number, default: null },
  missing_skills: [{ type: String }],
  screening_explanation: { type: mongoose.Schema.Types.Mixed, default: null },
  status: { type: String, enum: ["submitted", "processing", "shortlisted", "hold", "rejected", "interviewed"], default: "submitted" },
  job: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true }
}, { timestamps: true });

export default mongoose.model("Candidate", candidateSchema);
