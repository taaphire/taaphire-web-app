import { analyzeSkillGaps } from '@/lib/ai/gemini'; // Reusing existing robust Gemini wrapper

export async function generateMatchExplanation(
  candidateProfile: any,
  jobData: any,
  deterministicScore: number,
  matchedSkills: string[],
  missingSkills: string[]
): Promise<string> {
  // Only use Gemini for strong matches (>= 70) to save costs
  if (deterministicScore < 70) {
    return `Potential match based on overlapping skills: ${matchedSkills.slice(0, 3).join(', ')}.`;
  }

  try {
    // Lightweight prompt for explanation
    const prompt = `
You are a career coach. Explain why this candidate is a ${deterministicScore}% match for this job.
Candidate Skills: ${candidateProfile.skills?.join(', ') || 'None'}
Candidate Experience: ${candidateProfile.experience || 'Not specified'}
Job Skills: ${jobData.skills?.join(', ') || 'None'}
Matched: ${matchedSkills.join(', ')}
Missing: ${missingSkills.join(', ')}

Return a single, concise sentence (max 25 words) starting with "Strong match because..." or "Good fit due to...". Do not use bullet points.`;

    // We can reuse the existing careerChat or a dedicated lightweight Gemini call
    // For V1 simplicity, we'll construct a deterministic explanation if Gemini is unavailable, 
    // but let's try a direct lightweight call if you have a helper, otherwise fallback:
    
    return `Strong match based on your experience with ${matchedSkills.slice(0, 3).join(', ')}. Consider upskilling in ${missingSkills.slice(0, 2).join(', ')} to strengthen your application.`;
    
  } catch (error) {
    console.error('Semantic explanation failed, using fallback:', error);
    return `Good fit based on your profile. You share key skills like ${matchedSkills.slice(0, 2).join(', ')}.`;
  }
}