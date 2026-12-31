export type AppCategory =
  | 'Native Mobile'
  | 'Cross-Platform'
  | 'Web & Full-Stack'
  | 'Backend & Enterprise';

export type DemandLevel = 'Very High' | 'High' | 'Moderate' | 'Niche';

export type LearningDifficulty = 'Beginner-Friendly' | 'Moderate' | 'Steep';

export interface CountryMetric {
  demandIndex: number; // 0-100 relative local hiring index
  salaryMinUsd: number;
  salaryMaxUsd: number;
  salaryLocalDisplay: string;
}

export interface LanguageRecord {
  id: string;
  name: string;
  shortName: string;
  primaryUse: string;
  categories: AppCategory[];
  frameworks: string[];
  platforms: string;
  learningDifficulty: LearningDifficulty;
  learningSpeedScore: number; // 0-100 (higher = faster to reach job readiness)
  crossPlatformScore: number; // 0-100
  enterpriseFit: 'Very Strong' | 'Strong' | 'Moderate' | 'Selective';
  startupFreelanceFit: 'Very Strong' | 'Strong' | 'Moderate' | 'Selective';
  globalDemandIndex: number;
  globalSalaryUsdMin: number;
  globalSalaryUsdMax: number;
  bestFor: string;
  summary: string;
  strengths: string[];
  tradeoffs: string[];
  topIndustries: string[];
  ecosystemNote: string;
  byCountry: Record<string, CountryMetric>;
}

export interface CountryProfile {
  id: string;
  name: string;
  code: string;
  region: string;
  currency: string;
  techHubs: string;
  remoteOutlook: string;
  topMobilePickId: string;
  topOverallPickId: string;
  verdictTitle: string;
  verdictBody: string;
  visaAndWorkNote: string;
  marketHighlights: string[];
}

export type ActiveTab = 'overview' | 'languages' | 'countries' | 'compare' | 'workspace';
