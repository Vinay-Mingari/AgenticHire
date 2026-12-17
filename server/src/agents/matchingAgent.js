import { searchDocuments } from "../rag/qdrant.js";
import { loadSpec } from "../utils/specLoader.js";

export async function matchCandidate(parsedResume, hiringSpecId) {
  const hiringSpec = await loadSpec("hiring", hiringSpecId);
  const evaluation = await loadSpec("evaluation", "default");
  const context = await searchDocuments("agentichire", JSON.stringify(parsedResume), evaluation.top_k);
  const resumeText = parsedResume.text || "";
  const normalizedSkills = new Set((parsedResume.skills || []).map((skill) => skill.toLowerCase()));
  const evidenceFor = (skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = resumeText.match(new RegExp(`.{0,70}\\b${escaped}\\b.{0,70}`, "i"));
    return match?.[0]?.replace(/\s+/g, " ").trim() || null;
  };
  const assessSkills = (skills, category) => (skills || []).map((skill) => {
    const matched = normalizedSkills.has(skill.toLowerCase());
    return { criterion: skill, category, met: matched, evidence: matched ? evidenceFor(skill) : null };
  });
  const requiredAssessment = assessSkills(hiringSpec.required_skills, "required");
  const preferredAssessment = assessSkills(hiringSpec.preferred_skills, "preferred");
  const matchedRequired = requiredAssessment.filter((item) => item.met);
  const missing = requiredAssessment.filter((item) => !item.met).map((item) => item.criterion);
  const skillScore = requiredAssessment.length ? (matchedRequired.length / requiredAssessment.length) * 100 : 100;
  const preferredScore = preferredAssessment.length
    ? (preferredAssessment.filter((item) => item.met).length / preferredAssessment.length) * 100
    : 100;
  const minimumExperience = hiringSpec.min_experience || 0;
  const experienceMet = (parsedResume.experience || 0) >= minimumExperience;
  const experienceScore = experienceMet ? 100 : minimumExperience > 0
    ? Math.min(100, ((parsedResume.experience || 0) / minimumExperience) * 100)
    : 100;
  const relevantContext = context.filter((item) => item.score >= (evaluation.minimum_similarity || 0));
  const policyScore = relevantContext.reduce((sum, item) => sum + item.score, 0) / Math.max(relevantContext.length, 1) * 100;
  const weights = {
    required_skills: evaluation.required_skills_weight,
    preferred_skills: evaluation.preferred_skills_weight,
    experience: evaluation.experience_weight,
    policy: evaluation.policy_weight
  };
  const weightedCriteria = [
    { score: skillScore, weight: weights.required_skills },
    { score: preferredScore, weight: weights.preferred_skills },
    { score: experienceScore, weight: weights.experience },
    { score: relevantContext.length ? policyScore : 0, weight: relevantContext.length ? weights.policy : 0 }
  ];
  const totalWeight = weightedCriteria.reduce((sum, item) => sum + (item.weight || 0), 0);
  const matchScore = totalWeight
    ? Math.round(weightedCriteria.reduce((sum, item) => sum + item.score * (item.weight || 0), 0) / totalWeight)
    : 0;

  return {
    success: true,
    data: {
      match_score: Math.min(matchScore, 100),
      missing_skills: missing,
      recommendation: matchScore >= hiringSpec.minimum_score ? "Shortlist" : matchScore >= hiringSpec.hold_score ? "Hold" : "Reject",
      explanation: {
        criteria: [
          ...requiredAssessment,
          ...preferredAssessment,
          {
            criterion: `Minimum ${minimumExperience} years experience`,
            category: "experience",
            met: experienceMet,
            candidate_value: parsedResume.experience || 0,
            required_value: minimumExperience,
            evidence: experienceMet ? `${parsedResume.experience || 0} years reported in resume` : null
          }
        ],
        breakdown: {
          required_skills: { score: Math.round(skillScore), weight: weights.required_skills },
          preferred_skills: { score: Math.round(preferredScore), weight: weights.preferred_skills },
          experience: { score: Math.round(experienceScore), weight: weights.experience },
          policy_context: { score: relevantContext.length ? Math.round(policyScore) : null, weight: relevantContext.length ? weights.policy : 0, available: relevantContext.length > 0 }
        },
        evidence_note: "Resume text matching is a screening aid. Verify the cited resume evidence and make the final decision as a recruiter."
      },
      rag_context: relevantContext
    }
  };
}
