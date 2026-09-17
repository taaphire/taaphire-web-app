export interface MatchBreakdown {
  skills: number;
  experience: number;
  role: number;
  seniority: number;
  location: number;
  preferences: number;
  trust: number;
}

export interface AfricaEligibility {
  eligible: boolean;
  confidence: number;
  scope: 'AFRICA' | 'WORLDWIDE' | 'COUNTRY_SPECIFIC' | 'REGION_SPECIFIC' | 'CONTRACTOR_GLOBAL' | 'UNCLEAR' | 'NOT_ELIGIBLE';
  eligibleCountries: string[];
  excludedCountries: string[];
  evidence: string[];
  reason: string;
}

export interface DiscoverJob {
  id: string;
  sourceType: 'TAAPHIRE' | 'AI_SOURCED';
  title: string;
  companyName: string;
  description: string;
  companyLogo?: string;
  companyWebsite?: string;
  country?: string;
  location?: string;
  remoteType?: string;
  employmentType?: string;
  salaryMin?: number;
  salaryMax?: number;
  currency?: string;
  skills: string[];
  experienceLevel?: string;
  seniorityLevel?: string;
  postedAt?: string;
  expiresAt?: string;
  applicationUrl?: string;
  sourceUrl?: string;
  isVerified?: boolean;
  verificationStatus?: string;
  verificationScore?: number;
  
  // Matching Data
  matchScore: number;
  matchedSkills: string[];
  relatedSkills: string[];
  missingSkills: string[];
  matchExplanation?: string;
  matchBreakdown?: MatchBreakdown;
  africaEligibility?: AfricaEligibility;
  
  // Internal routing IDs
  roleBriefId?: string;
  externalJobId?: string;
}