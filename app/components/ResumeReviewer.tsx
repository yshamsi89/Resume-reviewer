"use client";

import { useRef, useState } from "react";
import type { JobMatch, ResumeCritique } from "@/lib/types";
import CritiqueResults from "./CritiqueResults";
import JobMatchCard from "./JobMatchCard";

export default function ResumeReviewer() {
  const [resumeText, setResumeText] = useState("");
  const [fileError, setFileError] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [critique, setCritique] = useState<ResumeCritique | null>(null);
  const [critiqueLoading, setCritiqueLoading] = useState(false);
  const [critiqueError, setCritiqueError] = useState<string | null>(null);

  const [location, setLocation] = useState("");
  const [keywords, setKeywords] = useState("");
  const [matches, setMatches] = useState<JobMatch[] | null>(null);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [matchesError, setMatchesError] = useState<string | null>(null);
  const [matchesMeta, setMatchesMeta] = useState<{ searchQueries: string[]; candidateCount: number } | null>(
    null
  );

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileError(null);
    setExtracting(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/extract-text", { method: "POST", body: formData });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to extract text from file.");
      setResumeText(data.text);
    } catch (err) {
      setFileError(err instanceof Error ? err.message : "Failed to extract text from file.");
    } finally {
      setExtracting(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleCritique = async () => {
    setCritiqueLoading(true);
    setCritiqueError(null);
    setCritique(null);
    try {
      const res = await fetch("/api/review", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to generate critique.");
      setCritique(data.critique);
    } catch (err) {
      setCritiqueError(err instanceof Error ? err.message : "Failed to generate critique.");
    } finally {
      setCritiqueLoading(false);
    }
  };

  const handleMatchJobs = async () => {
    setMatchesLoading(true);
    setMatchesError(null);
    setMatches(null);
    setMatchesMeta(null);
    try {
      const res = await fetch("/api/match-jobs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ resumeText, location, keywords }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Failed to find matching jobs.");
      setMatches(data.matches);
      setMatchesMeta({ searchQueries: data.searchQueries, candidateCount: data.candidateCount });
    } catch (err) {
      setMatchesError(err instanceof Error ? err.message : "Failed to find matching jobs.");
    } finally {
      setMatchesLoading(false);
    }
  };

  const resumeReady = resumeText.trim().length > 0;

  return (
    <div className="flex w-full max-w-3xl flex-col gap-8 px-6 py-12">
      <header>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Resume Reviewer</h1>
        <p className="mt-2 text-zinc-600 dark:text-zinc-400">
          Get an expert critique of your resume, then find live job openings that fit your
          skillset — each with its own tailored resume version.
        </p>
      </header>

      <section className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <label htmlFor="resume" className="font-semibold text-zinc-900 dark:text-zinc-50">
          Your resume
        </label>
        <textarea
          id="resume"
          value={resumeText}
          onChange={(e) => setResumeText(e.target.value)}
          placeholder="Paste your resume text here..."
          rows={14}
          className="w-full rounded-md border border-zinc-300 bg-white p-3 font-mono text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
        />
        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept=".txt,.pdf,text/plain,application/pdf"
            onChange={handleFileChange}
            className="text-sm text-zinc-600 dark:text-zinc-400"
          />
          {extracting && <span className="text-sm text-zinc-500">Extracting text…</span>}
        </div>
        {fileError && <p className="text-sm text-red-600 dark:text-red-400">{fileError}</p>}

        <button
          onClick={handleCritique}
          disabled={!resumeReady || critiqueLoading}
          className="mt-2 w-fit rounded-md bg-zinc-900 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {critiqueLoading ? "Reviewing…" : "Get resume critique"}
        </button>
        {critiqueError && <p className="text-sm text-red-600 dark:text-red-400">{critiqueError}</p>}
      </section>

      {critique && <CritiqueResults critique={critique} />}

      <section className="flex flex-col gap-3 rounded-lg border border-zinc-200 bg-white p-6 dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">Find matching jobs</h2>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          Searches live job postings, scores them against your resume, and generates a tailored
          resume for each good fit.
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location (city, state, or 'remote')"
            className="flex-1 rounded-md border border-zinc-300 bg-white p-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
          <input
            type="text"
            value={keywords}
            onChange={(e) => setKeywords(e.target.value)}
            placeholder="Keywords (optional, e.g. 'AI product manager')"
            className="flex-1 rounded-md border border-zinc-300 bg-white p-2 text-sm text-zinc-900 focus:border-zinc-500 focus:outline-none dark:border-zinc-700 dark:bg-zinc-950 dark:text-zinc-100"
          />
        </div>
        <button
          onClick={handleMatchJobs}
          disabled={!resumeReady || !location.trim() || matchesLoading}
          className="w-fit rounded-md bg-zinc-900 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900"
        >
          {matchesLoading ? "Searching…" : "Find matching jobs"}
        </button>
        {matchesLoading && (
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            This can take up to a minute — searching listings, scoring fit, and tailoring resumes.
          </p>
        )}
        {matchesError && <p className="text-sm text-red-600 dark:text-red-400">{matchesError}</p>}
      </section>

      {matches && (
        <section className="flex flex-col gap-4">
          <h2 className="font-semibold text-zinc-900 dark:text-zinc-50">
            {matches.length > 0
              ? `${matches.length} good-fit match${matches.length === 1 ? "" : "es"} found`
              : "No strong matches found"}
          </h2>
          {matches.length === 0 && matchesMeta && (
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              Searched {matchesMeta.candidateCount} postings across queries:{" "}
              {matchesMeta.searchQueries.join(", ")}. Try a different location or keywords.
            </p>
          )}
          {matches.map((match) => (
            <JobMatchCard key={match.job.id} match={match} />
          ))}
        </section>
      )}
    </div>
  );
}
