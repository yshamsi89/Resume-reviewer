import { NextRequest, NextResponse } from "next/server";
import { askClaudeJSON } from "@/lib/anthropic";
import { buildCritiquePrompt } from "@/lib/prompt";
import type { ResumeCritique } from "@/lib/types";

const MAX_RESUME_CHARS = 15000;

export async function POST(request: NextRequest) {
  let body: { resumeText?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const resumeText = body.resumeText?.trim();
  if (!resumeText) {
    return NextResponse.json({ error: "Resume text is required." }, { status: 400 });
  }
  if (resumeText.length > MAX_RESUME_CHARS) {
    return NextResponse.json(
      { error: `Resume text is too long (max ${MAX_RESUME_CHARS} characters).` },
      { status: 400 }
    );
  }

  try {
    const { system, user } = buildCritiquePrompt(resumeText);
    const critique = await askClaudeJSON<ResumeCritique>({ system, user });
    return NextResponse.json({ critique });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Failed to generate critique." },
      { status: 500 }
    );
  }
}
