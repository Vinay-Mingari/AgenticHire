import Workflow from "../models/Workflow.js";
import WorkflowLog from "../models/WorkflowLog.js";
import Candidate from "../models/Candidate.js";
import Job from "../models/Job.js";
import { parseResume } from "../agents/resumeParser.js";
import { storeDocument } from "../rag/qdrant.js";
import { matchCandidate } from "../agents/matchingAgent.js";
import { shortlistCandidate } from "../agents/shortlistingAgent.js";
import { generateInterview } from "../agents/interviewAgent.js";
import { sendDecisionEmail } from "../agents/emailAgent.js";
import { loadSpec } from "../utils/specLoader.js";
import { logFailure } from "../utils/logger.js";
import { createHiringWorkflow } from "../workflows/langgraphHiringWorkflow.js";

function setNode(workflow, name, update) {
  const existing = workflow.nodes.find((node) => node.name === name);
  if (existing) Object.assign(existing, update);
  else workflow.nodes.push({ name, ...update });
  workflow.current_state = name;
  workflow.markModified("nodes");
  workflow.markModified("state");
}

async function logStep(workflow, agentName, status, input, output, error) {
  await WorkflowLog.create({ workflow_id: workflow.id, agent_name: agentName, input, output, status, error });
}

export async function startWorkflow(workflowId, afterApproval = false) {
  const workflow = await Workflow.findById(workflowId);
  if (!workflow) throw new Error("Workflow not found");
  const job = await Job.findById(workflow.job_id);
  const candidate = await Candidate.findById(workflow.candidate_id);
  if (!job || !candidate) throw new Error("Workflow dependencies not found");

  const workflowSpec = await loadSpec("workflow", "default-hiring-workflow");
  const retryPolicy = await loadSpec("system", "retry-policy");
  const sequence = workflowSpec.workflow;

  workflow.status = "running";
  for (const agentName of sequence) {
    if (!workflow.nodes.some((node) => node.name === agentName)) {
      workflow.nodes.push({ name: agentName, state: "pending", retries: 0 });
    }
  }
  workflow.markModified("nodes");
  await workflow.save();

  const humanIndex = sequence.indexOf("human_approval");
  let runnableSequence = afterApproval
    ? sequence.slice(humanIndex + 1)
    : sequence.slice(0, humanIndex < 0 ? sequence.length : humanIndex);
  if (!afterApproval) {
    runnableSequence = runnableSequence.filter((agentName) => {
      const node = workflow.nodes.find((item) => item.name === agentName);
      return node?.state !== "success";
    });
  }

  if (runnableSequence.length > 0) {
    const graph = createHiringWorkflow(runnableSequence, async (agentName) => {
      setNode(workflow, agentName, { state: "running", retries: 0 });
      await workflow.save();
      let attempt = 0;
      while (attempt <= retryPolicy.max_retries) {
        try {
        let result;
        if (agentName === "resume_parser") {
          result = await parseResume(candidate.resume_url, job.hiring_spec_id);
          candidate.parsed_resume_json = result.data;
          await candidate.save();
          await storeDocument("agentichire", candidate.id, JSON.stringify(result.data), { type: "resume", candidateId: candidate.id });
          workflow.state.parsedResume = result.data;
        } else if (agentName === "embedding_agent") {
          result = { success: true, data: { embedded: true, collection: "agentichire" } };
        } else if (agentName === "matching_agent") {
          result = await matchCandidate(workflow.state.parsedResume || candidate.parsed_resume_json, job.hiring_spec_id);
          candidate.match_score = result.data.match_score;
          candidate.missing_skills = result.data.missing_skills;
          candidate.screening_explanation = result.data.explanation;
          await candidate.save();
          workflow.state.match = result.data;
        } else if (agentName === "shortlisting_agent") {
          result = await shortlistCandidate(workflow.state.match, job.hiring_spec_id);
          candidate.status = result.data.decision;
          await candidate.save();
          workflow.state.shortlisting = result.data;
        } else if (agentName === "interview_agent") {
          result = await generateInterview(candidate, job.hiring_spec_id);
          workflow.state.interview = result.data;
        } else if (agentName === "email_agent") {
          const emailSpec = await loadSpec("email", "default");
          const decision = workflow.state.shortlisting?.decision;
          const subject = decision === "shortlisted" ? emailSpec.interview_subject : emailSpec.rejection_subject;
          const message = decision === "shortlisted"
            ? emailSpec.interview_message
            : decision === "hold" ? emailSpec.hold_message : emailSpec.rejection_message;
          result = await sendDecisionEmail(candidate, subject, message);
          workflow.state.email = result.data;
        }

        setNode(workflow, agentName, { state: "success", output: result });
        await logStep(workflow, agentName, "success", candidate.id, result);
        workflow.checkpoints.push({ agent_name: agentName, state: workflow.state, status: "success" });
        workflow.markModified("checkpoints");
        await workflow.save();
        return { stateUpdate: { [agentName]: result.data } };
        } catch (error) {
          attempt += 1;
          setNode(workflow, agentName, { state: attempt > retryPolicy.max_retries ? "failed" : "running", retries: attempt, error: { message: error.message } });
          await logStep(workflow, agentName, "failed", candidate.id, null, { message: error.message });
          workflow.checkpoints.push({ agent_name: agentName, state: workflow.state, status: "failed" });
          workflow.markModified("checkpoints");
          logFailure({ agentName, workflowState: workflow.current_state, error });
          await workflow.save();
          if (attempt <= retryPolicy.max_retries) {
            await new Promise((resolve) => setTimeout(resolve, retryPolicy.retry_delay_ms));
          } else {
            workflow.status = "failed";
            await workflow.save();
            throw error;
          }
        }
      }
    });
    await graph.invoke({ workflowId, agentName: "", state: workflow.state || {}, executed: [] });
  }

  if (!afterApproval && humanIndex >= 0) {
    setNode(workflow, "human_approval", { state: "waiting_approval" });
    workflow.status = "waiting_approval";
    workflow.checkpoints.push({ agent_name: "human_approval", state: workflow.state, status: "waiting_approval" });
    workflow.markModified("checkpoints");
    await workflow.save();
  }

  if (workflow.status === "running") {
    workflow.status = "completed";
    await workflow.save();
  }
  return workflow;
}

export async function retryWorkflow(workflowId) {
  const workflow = await Workflow.findById(workflowId);
  if (!workflow) throw new Error("Workflow not found");
  workflow.status = "running";
  await workflow.save();
  return startWorkflow(workflowId, false);
}

export async function approveWorkflow(workflowId, approved) {
  const workflow = await Workflow.findById(workflowId);
  if (!workflow) throw new Error("Workflow not found");
  if (workflow.status !== "waiting_approval") throw new Error("Workflow is not awaiting approval");

  const candidate = await Candidate.findById(workflow.candidate_id);
  setNode(workflow, "human_approval", { state: "success", output: { approved } });
  await workflow.save();

  if (!approved) {
    candidate.status = "rejected";
    await candidate.save();
    workflow.status = "completed";
    await workflow.save();
    return workflow;
  }

  candidate.status = "shortlisted";
  await candidate.save();
  workflow.status = "running";
  await workflow.save();
  return startWorkflow(workflowId, true);
}
