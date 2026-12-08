import mongoose from "mongoose";

const nodeSchema = new mongoose.Schema({
  name: String,
  state: { type: String, enum: ["pending", "running", "success", "failed", "waiting_approval"], default: "pending" },
  input: mongoose.Schema.Types.Mixed,
  output: mongoose.Schema.Types.Mixed,
  error: mongoose.Schema.Types.Mixed,
  retries: { type: Number, default: 0 }
}, { _id: false });

const workflowSchema = new mongoose.Schema({
  candidate_id: { type: mongoose.Schema.Types.ObjectId, ref: "Candidate", required: true },
  job_id: { type: mongoose.Schema.Types.ObjectId, ref: "Job", required: true },
  current_state: { type: String, default: "resume_parser" },
  status: { type: String, enum: ["running", "waiting_approval", "completed", "failed"], default: "running" },
  nodes: [nodeSchema],
  state: { type: mongoose.Schema.Types.Mixed, default: {} },
  checkpoints: [{
    agent_name: String,
    state: mongoose.Schema.Types.Mixed,
    status: { type: String, enum: ["pending", "success", "failed", "waiting_approval"] },
    created_at: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

export default mongoose.model("Workflow", workflowSchema);
