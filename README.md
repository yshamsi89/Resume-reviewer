# Resume Reviewer

An AI-powered resume review tool. Paste (or upload) your resume to get an expert critique, then
search live job openings — the app scores which ones are a good fit for your skillset and
generates a uniquely tailored resume version for each good match.

## Features

- **Resume critique** — overall assessment, strengths, weaknesses, ATS/keyword gaps, and
  section-by-section suggestions.
- **Live job matching** — searches real job postings (via [Adzuna](https://developer.adzuna.com/))
  by location and optional keywords, scores each posting against your resume, and returns the
  top 5 good fits.
- **Tailored resumes** — for each good-fit match, generates a tailored professional summary and
  reworked bullet points emphasizing the skills most relevant to that specific job.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` and fill in your API keys:

   ```bash
   cp .env.example .env.local
   ```

   - `ANTHROPIC_API_KEY` — from [console.anthropic.com](https://console.anthropic.com/). Powers
     the resume critique, fit scoring, and tailored rewrites.
   - `ADZUNA_APP_ID` / `ADZUNA_APP_KEY` — free credentials from
     [developer.adzuna.com](https://developer.adzuna.com/). Powers live job search.

   Both are required for the app to be fully functional; the resume critique feature only needs
   the Anthropic key.

3. Run the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## How it works

1. Paste your resume text, or upload a `.txt`/`.pdf` file (text is extracted server-side and
   loaded into the textarea for you to review/edit before submitting).
2. Click **Get resume critique** for general feedback.
3. Enter a location (and optional keywords) and click **Find matching jobs**. Under the hood:
   - Claude derives 2–3 search queries from your resume's skills/experience.
   - The app searches Adzuna for those queries in your location and collects a deduped candidate
     pool.
   - Claude scores every candidate posting's fit against your resume (0–100).
   - The top 5 postings scoring above the fit threshold each get a tailored resume rewrite.

This can take up to a minute per search since it involves several sequential/parallel AI calls.

## Notes

- No accounts, database, or persistence — this is a stateless tool. Nothing you submit is stored
  server-side beyond the lifetime of a single request.
- Job search defaults to the US (`ADZUNA_COUNTRY=us`); change it in `.env.local` for other
  countries supported by Adzuna.

## Learn More

Built with [Next.js](https://nextjs.org) (App Router), Tailwind CSS, and the
[Anthropic SDK](https://github.com/anthropics/anthropic-sdk-typescript).
