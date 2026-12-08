import { searchDocuments } from "../rag/qdrant.js";
import { loadSpec } from "../utils/specLoader.js";

export async function matchCandidate(parsedResume, hiringSpecId) {
  const hiringSpec = await loadSpec("hiring", hiringSpecId);
  const evaluation = await loadSpec("evaluation", "default");
  const context = await searchDocuments("agentichire", JSON.stringify(parsedResume), evaluation.top_k);

  const required = hiringSpec.required_skills.map((skill) => skill.toLowerCase());
  const candidateSkills = parsedResume.skills.map((skill) => skill.toLowerCase());
  const matchedRequired = required.filter((skill) => candidateSkills.includes(skill));
  const missing = required.filter((skill) => !candidateSkills.includes(skill));
  const skillScore = required.length ? (matchedRequired.length / required.length) * 100 : 100;
  const experienceScore = parsedResume.experience >= (hiringSpec.min_experience || 0) ? 100 : 50;
  const relevantContext = context.filter((item) => item.score >= (evaluation.minimum_similarity || 0));
  const policyScore = relevantContext.reduce((sum, item) => sum + item.score, 0) / Math.max(relevantContext.length, 1) * 100;
  const matchScore = Math.round(
    skillScore * evaluation.resume_weight +
    experienceScore * evaluation.resume_weight * 0.25 +
    policyScore * evaluation.policy_weight
  );

  return {
    success: true,
    data: {
      match_score: Math.min(matchScore, 100),
      missing_skills: missing,
      recommendation: matchScore >= hiringSpec.minimum_score ? "Shortlist" : matchScore >= hiringSpec.hold_score ? "Hold" : "Reject",
      rag_context: context
    }
  };
}
