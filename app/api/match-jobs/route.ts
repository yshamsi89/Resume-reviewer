import { NextRequest, NextResponse } from "next/server";
import { askClaudeJSON } from "@/lib/anthropic";
import { searchAdzuna } from "@/lib/adzuna";
import {
  buildFitScoringPrompt,
  buildQueryDerivationPrompt,
  buildTailoringPrompt,
} from "@/lib/prompt";
import type { JobMatch, JobPosting, TailoredResume } from "@/lib/types";

const MAX_RESUME_CHARS = 15000;
const MAX_CANDIDATE_POOL = 25;
const RESULTS_PER_QUERY = 15;
const MAX_MATCHES = 5;
const FIT_SCORE_THRESHOLD = 50;

export async function POST(request: NextRequest) {
  let body: { resumeText?: string; location?: string; keywords?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const resumeText = body.resumeText?.trim();
  const location = body.location?.trim();
  const keywords = body.keywords?.trim();

  if (!resumeText) {
    return NextResponse.json({ error: "Resume text is required." }, { status: 400 });
  }
  if (resumeText.length > MAX_RESUME_CHARS) {
    return NextResponse.json(
      { error: `Resume text is too long (max ${MAX_RESUME_CHARS} characters).` },
      { status: 400 }
    );
  }
  if (!location) {
    return NextResponse.json({ error: "Location is required for job search." }, { status: 400 });
  }

  try {
    // 1. Derive search queries from the resume (+ optional keywords).
    const queryPrompt = buildQueryDerivationPrompt(resumeText, keywords);
    const { queries } = await askClaudeJSON<{ queries: string[] }>(queryPrompt);
    const searchQueries = queries.slice(0, 3);

    // 2. Search Adzuna for each query and collect a deduped candidate pool.
    const resultsByQuery = await Promise.all(
      searchQueries.map((query) =>
        searchAdzuna({ query, location, resultsPerPage: RESULTS_PER_QUERY }).catch(() => [] as JobPosting[])
      )
    );

    const candidatesById = new Map<string, JobPosting>();
    for (const results of resultsByQuery) {
      for (const posting of results) {
        if (!candidatesById.has(posting.id)) {
          candidatesById.set(posting.id, posting);
        }
      }
    }
    const candidates = Array.from(candidatesById.values()).slice(0, MAX_CANDIDATE_POOL);

    if (candidates.length === 0) {
      return NextResponse.json({ matches: [], searchQueries, candidateCount: 0 });
    }

    // 3. Score fit for every candidate in one batched call.
    const scoringPrompt = buildFitScoringPrompt(resumeText, candidates);
    const { scores } = await askClaudeJSON<{
      scores: { id: string; fitScore: number; rationale: string }[];
    }>(scoringPrompt);

    const scoreById = new Map(scores.map((s) => [s.id, s]));

    const ranked = candidates
      .map((job) => {
        const score = scoreById.get(job.id);
        return score ? { job, fitScore: score.fitScore, rationale: score.rationale } : null;
      })
      .filter((entry): entry is { job: JobPosting; fitScore: number; rationale: string } => entry !== null)
      .filter((entry) => entry.fitScore >= FIT_SCORE_THRESHOLD)
      .sort((a, b) => b.fitScore - a.fitScore)
      .slice(0, MAX_MATCHES);

    // 4. Generate a tailored resume for each top match, in parallel.
    const matches: JobMatch[] = await Promise.all(
      ranked.map(async ({ job, fitScore, rationale }) => {
        const tailoringPrompt = buildTailoringPrompt(resumeText, job);
        const tailoredResume = await askClaudeJSON<TailoredResume>(tailoringPrompt);
        return { job, fitScore, rationale, tailoredResume };
      })
    );

    return NextResponse.json({ matches, searchQueries, candidateCount: candidates.length });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to find matching jobs." },
      { status: 500 }
    );
  }
}
