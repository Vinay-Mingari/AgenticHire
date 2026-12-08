import fs from "fs/promises";
import path from "path";
import pdfParse from "pdf-parse";
import { listSpecs, loadSpec } from "../utils/specLoader.js";

export async function parseResume(resumeUrl, hiringSpecId) {
  const absolutePath = path.resolve(process.cwd(), resumeUrl.replace(/^\/uploads\//, "uploads/"));
  const buffer = await fs.readFile(absolutePath);
  const parsed = await pdfParse(buffer);
  const text = parsed.text || "";

  let skillVocabulary = [];
  if (hiringSpecId) {
    const hiringSpec = await loadSpec("hiring", hiringSpecId);
    skillVocabulary = [...hiringSpec.required_skills, ...(hiringSpec.preferred_skills || [])];
  } else {
    const specNames = await listSpecs("hiring");
    for (const specName of specNames) {
      const hiringSpec = await loadSpec("hiring", specName);
      skillVocabulary.push(...hiringSpec.required_skills, ...(hiringSpec.preferred_skills || []));
    }
  }
  skillVocabulary = [...new Set(skillVocabulary)];
  const skills = skillVocabulary.filter((skill) => {
    const escaped = skill.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return new RegExp(`\\b${escaped}\\b`, "i").test(text);
  });
  const experienceMatch = text.match(/(\d+(?:\.\d+)?)\s*(?:years?|yrs?)/i);
  const emailMatch = text.match(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
  const nameMatch = text.split(/\r?\n/).map((line) => line.trim()).find((line) => line.length >= 3 && line.length <= 60);

  return {
    success: true,
    data: {
      name: nameMatch || "Unknown Candidate",
      email: emailMatch?.[0] || null,
      skills,
      experience: experienceMatch ? Number(experienceMatch[1]) : 0,
      education: text.match(/(?:B\.?Tech|M\.?Tech|Bachelors?|Masters?|Ph\.?D)/i)?.[0] || "",
      projects: [],
      text
    }
  };
}
