import type { JobPosting } from "./types";

interface AdzunaSearchParams {
  query: string;
  location?: string;
  resultsPerPage?: number;
}

interface AdzunaApiResult {
  id: string | number;
  title?: string;
  company?: { display_name?: string };
  location?: { display_name?: string };
  redirect_url: string;
  description?: string;
  salary_min?: number;
  salary_max?: number;
}

/** Searches live job postings via the Adzuna API. Requires ADZUNA_APP_ID / ADZUNA_APP_KEY. */
export async function searchAdzuna(params: AdzunaSearchParams): Promise<JobPosting[]> {
  const appId = process.env.ADZUNA_APP_ID;
  const appKey = process.env.ADZUNA_APP_KEY;
  if (!appId || !appKey) {
    throw new Error(
      "ADZUNA_APP_ID / ADZUNA_APP_KEY are not set. Add them to .env.local to search live job postings."
    );
  }

  const country = process.env.ADZUNA_COUNTRY || "us";
  const url = new URL(`https://api.adzuna.com/v1/api/jobs/${country}/search/1`);
  url.searchParams.set("app_id", appId);
  url.searchParams.set("app_key", appKey);
  url.searchParams.set("results_per_page", String(params.resultsPerPage ?? 15));
  url.searchParams.set("what", params.query);
  if (params.location) url.searchParams.set("where", params.location);
  url.searchParams.set("content-type", "application/json");

  const res = await fetch(url.toString());
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Adzuna search failed (${res.status}): ${body.slice(0, 300)}`);
  }

  const data = (await res.json()) as { results?: AdzunaApiResult[] };
  return (data.results ?? []).map((r): JobPosting => ({
    id: String(r.id),
    title: r.title?.trim() || "Untitled role",
    company: r.company?.display_name || "Unknown company",
    location: r.location?.display_name || params.location || "",
    url: r.redirect_url,
    description: r.description || "",
    salary:
      r.salary_min && r.salary_max
        ? `$${Math.round(r.salary_min).toLocaleString()} - $${Math.round(r.salary_max).toLocaleString()}`
        : undefined,
  }));
}
