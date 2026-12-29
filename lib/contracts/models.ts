/**
 * Canonical frontend contracts mirroring the Go backend model (snake_case in Go, camelCase here).
 * These are DTO/domain shapes for the raw JSON API boundary.
 * Runtime validation should use the schemas/guards in ./validation.ts.
 */

export type UUID = string;
export type ISODateTime = string;

export type AccountType = 'candidate' | 'employer' | 'admin' | 'company';
export type Status = 'active' | 'inactive';
export type VerificationStatus = 'pending' | 'verified' | 'rejected' | 'suspended' | 'under_review';
export type EmployerStatus = 'active' | 'inactive';
export type Role = 'admin' | 'interviewer' | 'recruiter';

export interface Account {
  id: UUID;
  email: string;
  number: string;
  username: string;
  status: Status;
  createdAt: ISODateTime;
  lastLoginAt?: ISODateTime | null;
  updatedAt: ISODateTime;
  accountType: AccountType;
  referral?: UUID | null;
  profilePhotoURL?: string;
  mfaEnabled: boolean;
}

export interface Candidate {
  id: UUID;
  accountId: UUID;
  lastName: string;
  firstName: string;
  middleName?: string;
  country: string;
  countryCode?: string;
  phone?: string;
  bio?: string;
  linkedinURL?: string;
  portfolioURL?: string;
  headline?: string;
  hourlyRate?: number;
  availability?: string;
  experience?: string;
  seniorityLevel?: string;
  skills: string[];
  preferredRoles: string[];
  preferredLocations: string[];
  preferredWorkType?: string;
  minSalaryUSD?: number;
  remoteOnly: boolean;
  jobNotifyEnabled: boolean;
  profileLevel: 'registered' | 'profile_basic' | 'profile_complete' | 'verified' | 'trusted';
  completionStep: number;
  completionPercentage: number;
  verificationStatus: VerificationStatus;
  trustScore: number;
  isAvailable: boolean;
  updatedAt: ISODateTime;
}

export interface CompanyAccount {
  id: UUID;
  accountId: UUID;
  logoURL?: string;
  name: string;
  legalName?: string;
  domain?: string;
  industry?: string;
  companySize?: number;
  locations: string[];
  description?: string;
  verificationStatus: VerificationStatus;
  website?: string;
  country: string;
  taxID?: string;
  billingEmail?: string;
  billingAddress?: string;
  createdAt: ISODateTime;
  updatedAt: ISODateTime;
}

export interface Employer {
  id: UUID;
  accountId: UUID;
  companyId: UUID;
  role: Role;
  employerStatus: EmployerStatus;
  invitedBy?: UUID | null;
}

// ---- Request DTOs (raw JSON sent to Go backend / boundary) ----

export interface AuthLoginRequest {
  identifier: string; // email or username
  password: string;
}

export interface AuthMfaVerifyRequest {
  email: string;
  mfaCode: string;
}

export interface CandidateSignupRequest {
  email: string;
  username: string;
  password: string;
  firstName: string;
  lastName: string;
  middleName?: string;
  phone: string;
  countryCode: string;
  country?: string;
  portfolioURL?: string;
  linkedinURL?: string;
  referral?: UUID | null;
}

export interface EmployerSignupRequest {
  email: string;
  username: string;
  password: string;
  companyName: string;
  country: string;
  companySize?: number;
  industry?: string;
  website?: string;
  taxID?: string;
  billingEmail?: string;
  firstName?: string;
  lastName?: string;
}

export interface AuthSession {
  token: string;
  tokenType: 'Bearer';
  expiresAt: ISODateTime;
  account: Pick<Account, 'id' | 'email' | 'username' | 'accountType' | 'status' | 'mfaEnabled'>;
}

export interface ApiError {
  error: string;
  code?: string;
  details?: Record<string, string>;
}
