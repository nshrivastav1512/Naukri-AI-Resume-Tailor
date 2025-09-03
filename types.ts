export enum AppPhase {
  INPUT = 'INPUT',
  ANALYSIS = 'ANALYSIS',
  REVIEW = 'REVIEW',
  TAILORING = 'TAILORING',
}

export interface ScoreBreakdown {
  keywordMatch: number;
  experienceRelevance: number;
  achievementsImpact: number;
  skillsGap: number;
}

export interface Analysis {
  totalMatchScore: number;
  scoreBreakdown: ScoreBreakdown;
  strengths: string[];
  improvements: string[];
  recommendations: string[];
}

export interface GenerationConfig {
    generateCoverLetter: boolean;
    generateEmail: boolean;
    showSuggestions: boolean;
    recipientEmail: string;
    emailDescription: string;
}

export interface TailoredContent {
  jobTitle: string;
  coverLetter?: string;
  email?: string;
  summary: string;
  experience: string;
  skills: string;
}