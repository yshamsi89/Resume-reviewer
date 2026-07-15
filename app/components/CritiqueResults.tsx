import type { ResumeCritique } from "@/lib/types";

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-zinc-500 dark:text-zinc-400">
        {title}
      </h3>
      <div className="mt-2">{children}</div>
    </div>
  );
}

export default function CritiqueResults({ critique }: { critique: ResumeCritique }) {
  return (
    <div className="flex flex-col gap-4 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">Resume Critique</h2>
      <p className="text-zinc-700 dark:text-zinc-300">{critique.overallSummary}</p>

      <Section title="Strengths">
        <ul className="list-inside list-disc space-y-1 text-zinc-700 dark:text-zinc-300">
          {critique.strengths.map((s, i) => (
            <li key={i}>{s}</li>
          ))}
        </ul>
      </Section>

      <Section title="Weaknesses">
        <ul className="list-inside list-disc space-y-1 text-zinc-700 dark:text-zinc-300">
          {critique.weaknesses.map((w, i) => (
            <li key={i}>{w}</li>
          ))}
        </ul>
      </Section>

      <Section title="ATS / Keyword Gaps">
        <div className="flex flex-wrap gap-2">
          {critique.atsKeywordGaps.map((k, i) => (
            <span
              key={i}
              className="rounded-full bg-zinc-100 px-3 py-1 text-sm text-zinc-700 dark:bg-zinc-800 dark:text-zinc-300"
            >
              {k}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Section-by-Section Suggestions">
        <div className="flex flex-col gap-3">
          {critique.sectionSuggestions.map((s, i) => (
            <div key={i}>
              <p className="font-medium text-zinc-900 dark:text-zinc-100">{s.section}</p>
              <p className="text-zinc-700 dark:text-zinc-300">{s.suggestion}</p>
            </div>
          ))}
        </div>
      </Section>
    </div>
  );
}
