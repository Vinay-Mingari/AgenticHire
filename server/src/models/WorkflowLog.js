import mongoose from "mongoose";

const workflowLogSchema = new mongoose.Schema({
  workflow_id: { type: mongoose.Schema.Types.ObjectId, ref: "Workflow", required: true },
  agent_name: { type: String, required: true },
  input: mongoose.Schema.Types.Mixed,
  output: mongoose.Schema.Types.Mixed,
  status: { type: String, enum: ["running", "success", "failed"], required: true },
  error: mongoose.Schema.Types.Mixed
}, { timestamps: true });

export default mongoose.model("WorkflowLog", workflowLogSchema);
