import { normalizeSkill, getRelatedSkills } from './normalize';
import { MatchBreakdown } from './types';

export function calculateDeterministicScore(
  candidateSkills: string[],
  candidateExperience: string | undefined | null,
  candidateSeniority: string | undefined | null,
  jobSkills: string[],
  jobExperience: string | undefined | null,
  jobSeniority: string | undefined | null,
  eligibilityConfidence: number
): { score: number; breakdown: MatchBreakdown; matched: string[]; related: string[]; missing: string[] } {
  
  const normCandidateSkills = candidateSkills.map(normalizeSkill);
  const normJobSkills = jobSkills.map(normalizeSkill);

  const matched: string[] = [];
  const related: string[] = [];
  const missing: string[] = [];

  normJobSkills.forEach(jobSkill => {
    if (normCandidateSkills.includes(jobSkill)) {
      matched.push(jobSkill);
    } else {
      const isRelated = normCandidateSkills.some(cSkill => 
        getRelatedSkills(cSkill).includes(jobSkill) || getRelatedSkills(jobSkill).includes(cSkill)
      );
      if (isRelated) {
        related.push(jobSkill);
      } else {
        missing.push(jobSkill);
      }
    }
  });

  // 1. Skills Score (40%)
  const totalJobSkills = normJobSkills.length || 1;
  const skillMatchCount = matched.length + (related.length * 0.5);
  const skillsScore = Math.min(100, Math.round((skillMatchCount / totalJobSkills) * 100));
  const weightedSkills = skillsScore * 0.40;

  // 2. Experience Score (20%)
  let experienceScore = 50;
  if (candidateExperience && jobExperience) {
    if (candidateExperience.toLowerCase() === jobExperience.toLowerCase()) experienceScore = 100;
  }
  const weightedExperience = experienceScore * 0.20;

  // 3. Role/Title Score (10%)
  const roleScore = 70; 
  const weightedRole = roleScore * 0.10;

  // 4. Seniority Score (10%)
  let seniorityScore = 50;
  if (candidateSeniority && jobSeniority) {
    if (candidateSeniority.toLowerCase() === jobSeniority.toLowerCase()) seniorityScore = 100;
  }
  const weightedSeniority = seniorityScore * 0.10;

  // 5. Location/Remote Score (8%)
  const weightedLocation = eligibilityConfidence * 0.08;

  // 6. Preferences (5%) & Trust (2%)
  const weightedPreferences = 70 * 0.05;
  const weightedTrust = 80 * 0.02;

  const totalScore = Math.round(
    weightedSkills + weightedExperience + weightedRole + 
    weightedSeniority + weightedLocation + weightedPreferences + weightedTrust
  );

  return {
    score: Math.min(100, totalScore),
    breakdown: {
      skills: skillsScore,
      experience: experienceScore,
      role: roleScore,
      seniority: seniorityScore,
      location: eligibilityConfidence,
      preferences: 70,
      trust: 80,
    },
    matched,
    related,
    missing,
  };
}