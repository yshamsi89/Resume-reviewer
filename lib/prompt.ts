import type { JobPosting } from "./types";

const RESUME_EXPERT_PERSONA = `You are an elite resume editor and business writer who has reviewed thousands of resumes that led to interviews at top tech companies. You write with precision, cut fluff, quantify impact wherever the source material supports it, and know exactly what hiring managers, recruiters, and ATS systems look for. You never invent experience, skills, or metrics that aren't supported by the material you're given.`;

const MAX_DESCRIPTION_CHARS = 1500;

export function buildCritiquePrompt(resumeText: string): { system: string; user: string } {
  const system = `${RESUME_EXPERT_PERSONA}

Analyze the resume the user provides and respond with ONLY valid JSON (no markdown fences, no commentary) matching exactly this shape:

{
  "overallSummary": string,
  "strengths": string[],
  "weaknesses": string[],
  "atsKeywordGaps": string[],
  "sectionSuggestions": [{ "section": string, "suggestion": string }]
}

- overallSummary: 2-4 sentence overall assessment.
- strengths: 3-6 concrete strengths, referencing actual resume content.
- weaknesses: 3-6 concrete, specific weaknesses (not generic advice).
- atsKeywordGaps: likely missing keywords/skills for the roles this resume appears to target.
- sectionSuggestions: one entry per resume section that needs work, with a specific, actionable suggestion.`;

  return { system, user: `Here is the resume:\n\n${resumeText}` };
}

export function buildQueryDerivationPrompt(
  resumeText: string,
  keywords?: string
): { system: string; user: string } {
  const system = `${RESUME_EXPERT_PERSONA}

Given a resume (and optional user-supplied keywords/role interest), produce 2-3 concise job-search query strings — the kind of short phrase someone would type into a job board's "what" search box — that best capture the roles this person is qualified for and would plausibly want next. Respond with ONLY valid JSON: { "queries": string[] }`;

  const user = `Resume:\n\n${resumeText}${
    keywords ? `\n\nUser-supplied keywords / role interest: ${keywords}` : ""
  }`;

  return { system, user };
}

export function buildFitScoringPrompt(
  resumeText: string,
  postings: JobPosting[]
): { system: string; user: string } {
  const system = `${RESUME_EXPERT_PERSONA}

You will be given a resume and a list of job postings, each with an id. For EACH posting, score how good a fit the candidate is based on their actual skills and experience (0-100), and give a one-sentence rationale. Be honest and discriminating — do not give every posting a high score. Respond with ONLY valid JSON: { "scores": [{ "id": string, "fitScore": number, "rationale": string }] }. Include exactly one entry per posting id given.`;

  const postingsBlock = postings
    .map(
      (p) =>
        `ID: ${p.id}\nTitle: ${p.title}\nCompany: ${p.company}\nLocation: ${p.location}\nDescription: ${p.description.slice(
          0,
          MAX_DESCRIPTION_CHARS
        )}`
    )
    .join("\n\n---\n\n");

  const user = `Resume:\n\n${resumeText}\n\n===\n\nJob postings:\n\n${postingsBlock}`;

  return { system, user };
}

export function buildTailoringPrompt(
  resumeText: string,
  job: JobPosting
): { system: string; user: string } {
  const system = `${RESUME_EXPERT_PERSONA}

Rewrite this candidate's resume content to be tailored specifically to the job posting provided. Produce a tailored 2-3 sentence professional summary, plus reworked bullet points (grouped under headings matching the original resume's roles/sections) that emphasize the skills and achievements most relevant to this specific job, using strong action verbs and quantified impact where the original resume supports it. Do not fabricate experience, skills, or metrics not present in the original resume. Respond with ONLY valid JSON: { "tailoredSummary": string, "tailoredSections": [{ "heading": string, "bullets": string[] }] }`;

  const user = `Original resume:\n\n${resumeText}\n\n===\n\nTarget job posting:\nTitle: ${job.title}\nCompany: ${job.company}\nDescription: ${job.description.slice(
    0,
    MAX_DESCRIPTION_CHARS * 2
  )}`;

  return { system, user };
}
