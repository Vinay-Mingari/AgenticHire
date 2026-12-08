import { loadSpec } from "../utils/specLoader.js";

export async function shortlistCandidate(matchResult, hiringSpecId) {
  const spec = await loadSpec("hiring", hiringSpecId);
  const score = matchResult.match_score;
  let decision = "rejected";
  if (score >= spec.minimum_score) decision = "shortlisted";
  else if (score >= spec.hold_score) decision = "hold";
  return { success: true, data: { decision, match_score: score } };
}
