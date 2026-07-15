"use client";

import { useState } from "react";
import type { JobMatch } from "@/lib/types";

export default function JobMatchCard({ match }: { match: JobMatch }) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const tailoredText = [
    match.tailoredResume.tailoredSummary,
    "",
    ...match.tailoredResume.tailoredSections.flatMap((section) => [
      `${section.heading}`,
      ...section.bullets.map((b) => `- ${b}`),
      "",
    ]),
  ].join("\n");

  const handleCopy = async () => {
    await navigator.clipboard.writeText(tailoredText);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="rounded-lg border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">
            {match.job.title} · {match.job.company}
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            {match.job.location}
            {match.job.salary ? ` · ${match.job.salary}` : ""}
          </p>
        </div>
        <span className="shrink-0 rounded-full bg-emerald-100 px-3 py-1 text-sm font-medium text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300">
          {match.fitScore}% fit
        </span>
      </div>

      <p className="mt-3 text-zinc-700 dark:text-zinc-300">{match.rationale}</p>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
        <a
          href={match.job.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-blue-600 hover:underline dark:text-blue-400"
        >
          View posting ↗
        </a>
        <button
          onClick={() => setExpanded((v) => !v)}
          className="font-medium text-zinc-700 hover:underline dark:text-zinc-300"
        >
          {expanded ? "Hide tailored resume" : "Show tailored resume"}
        </button>
      </div>

      {expanded && (
        <div className="mt-4 rounded-md bg-zinc-50 p-4 dark:bg-zinc-800/60">
          <div className="mb-2 flex justify-end">
            <button
              onClick={handleCopy}
              className="rounded-md border border-zinc-300 px-2 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100 dark:border-zinc-600 dark:text-zinc-300 dark:hover:bg-zinc-700"
            >
              {copied ? "Copied!" : "Copy"}
            </button>
          </div>
          <p className="italic text-zinc-800 dark:text-zinc-200">
            {match.tailoredResume.tailoredSummary}
          </p>
          <div className="mt-3 flex flex-col gap-3">
            {match.tailoredResume.tailoredSections.map((section, i) => (
              <div key={i}>
                <p className="font-medium text-zinc-900 dark:text-zinc-100">{section.heading}</p>
                <ul className="list-inside list-disc space-y-1 text-zinc-700 dark:text-zinc-300">
                  {section.bullets.map((b, j) => (
                    <li key={j}>{b}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
