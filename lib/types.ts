export interface ResumeCritique {
  overallSummary: string;
  strengths: string[];
  weaknesses: string[];
  atsKeywordGaps: string[];
  sectionSuggestions: { section: string; suggestion: string }[];
}

export interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  url: string;
  description: string;
  salary?: string;
}

export interface TailoredResume {
  tailoredSummary: string;
  tailoredSections: { heading: string; bullets: string[] }[];
}

export interface JobMatch {
  job: JobPosting;
  fitScore: number;
  rationale: string;
  tailoredResume: TailoredResume;
}
