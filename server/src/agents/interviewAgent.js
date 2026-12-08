import { loadSpec } from "../utils/specLoader.js";

export async function generateInterview(candidate, hiringSpecId) {
  const spec = await loadSpec("hiring", hiringSpecId);
  const prompts = await loadSpec("prompts", "deterministic");
  return {
    success: true,
    data: {
      rounds: spec.interview_rounds,
      questions: spec.required_skills.map((skill) => prompts.interview_question_template.replace("{skill}", skill)),
      coding_tasks: prompts.coding_tasks,
      rubrics: prompts.rubrics
    }
  };
}
