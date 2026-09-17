import { AfricaEligibility } from './types';

export function checkAfricaEligibility(
  jobLocation: string | undefined | null,
  jobRemoteType: string | undefined | null,
  jobDescription: string,
  candidateCountry: string | undefined | null
): AfricaEligibility {
  const location = (jobLocation || '').toLowerCase();
  const remoteType = (jobRemoteType || '').toLowerCase();
  const desc = (jobDescription || '').toLowerCase();
  const text = `${location} ${remoteType} ${desc}`;

  // Hard exclusions
  if (text.includes('us residents only') || text.includes('us work authorization') || 
      text.includes('uk residents only') || text.includes('must reside in') ||
      text.includes('canada only') || text.includes('us citizens only')) {
    return {
      eligible: false,
      confidence: 95,
      scope: 'NOT_ELIGIBLE',
      eligibleCountries: [],
      excludedCountries: ['All except specified'],
      evidence: ['Explicit geographic restriction detected'],
      reason: 'This role requires residency or work authorization in a specific non-African country.'
    };
  }

  // High confidence Africa/Worldwide
  if (text.includes('remote - africa') || text.includes('work from anywhere in africa') || 
      text.includes('africa timezone') || text.includes('worldwide') || 
      text.includes('work from anywhere') || text.includes('global contractor')) {
    return {
      eligible: true,
      confidence: 90,
      scope: text.includes('africa') ? 'AFRICA' : 'WORLDWIDE',
      eligibleCountries: [],
      excludedCountries: [],
      evidence: ['Explicitly allows worldwide or Africa remote'],
      reason: 'The listing explicitly allows worldwide remote contractors or Africa-based talent.'
    };
  }

  // Potential / Ambiguous
  if (text.includes('emea') || text.includes('europe, middle east, africa') || text.includes('global remote')) {
    return {
      eligible: true,
      confidence: 60,
      scope: 'REGION_SPECIFIC',
      eligibleCountries: [],
      excludedCountries: [],
      evidence: ['Mentions EMEA or Global Remote'],
      reason: 'EMEA or Global Remote often includes Africa, but verify specific country restrictions in the full description.'
    };
  }

  // Country specific check
  if (candidateCountry && text.includes(candidateCountry.toLowerCase())) {
    return {
      eligible: true,
      confidence: 85,
      scope: 'COUNTRY_SPECIFIC',
      eligibleCountries: [candidateCountry],
      excludedCountries: [],
      evidence: [`Mentions ${candidateCountry}`],
      reason: `This role specifically mentions ${candidateCountry} as an eligible location.`
    };
  }

  // Default fallback
  return {
    eligible: true,
    confidence: 40,
    scope: 'UNCLEAR',
    eligibleCountries: [],
    excludedCountries: [],
    evidence: ['Listed as Remote, but no specific geographic scope provided'],
    reason: 'The listing says "Remote" but does not clearly specify eligible countries. Proceed with caution.'
  };
}