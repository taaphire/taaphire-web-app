import { GoogleGenerativeAI } from "@google/generative-ai";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export async function generateMatchScore(talentProfile: any, roleBrief: any): Promise<number> {
  if (!process.env.GEMINI_API_KEY) return Math.random() * 100; // Fallback

  const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

  const prompt = `
    You are an AI recruiter. Score the match between a Talent and a Job from 0 to 100.
    
    Talent Skills: ${talentProfile.skills.join(', ')}
    Talent Experience: ${talentProfile.experience}
    
    Job Title: ${roleBrief.title}
    Job Skills Required: ${roleBrief.skills.join(', ')}
    Job Experience Required: ${roleBrief.experienceLevel}
    
    Return ONLY a single number between 0 and 100.
  `;

  try {
    const result = await model.generateContent(prompt);
    const response = result.response;
    const text = response.text().trim();
    const score = parseInt(text, 10);
    return isNaN(score) ? 50 : score;
  } catch (error) {
    console.error("Gemini API Error:", error);
    return 50;
  }
}