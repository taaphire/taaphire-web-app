// lib/ai/askJob.ts

import { GoogleGenerativeAI } from "@google/generative-ai";
import { PrismaClient } from "@prisma/client";
import {
  captureGeminiGeneration,
  createAiObservationContext,
} from "@/lib/posthog-ai";

const prisma = new PrismaClient();

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY!
);

const MODEL = "gemini-2.5-flash";

interface AskJobParams {
  jobId: string;
  talentId: string;
  jobTitle: string;
  companyName: string | null;
  jobSkills: string[];
  talentSkills: string[];
  talentCountry: string;
  question: string;
}

export async function askAboutJob(
  jobId: string,
  talentId: string,
  jobTitle: string,
  companyName: string | null,
  jobSkills: string[],
  talentSkills: string[],
  talentCountry: string,
  question: string
): Promise<string> {
  try {
    // =====================================================
    // 1. CHECK CACHE
    // =====================================================

    const existing = await prisma.jobAskCache.findFirst({
      where: {
        jobId,
        talentId,
        question: question.trim(),
      },
      orderBy: {
        createdAt: "desc",
      },
    }).catch(() => null);

    if (existing) {
      return existing.answer;
    }

    // =====================================================
    // 2. NORMALIZE DATA
    // =====================================================

    const normalizedJobSkills = Array.isArray(jobSkills)
      ? jobSkills
      : [];

    const normalizedTalentSkills = Array.isArray(talentSkills)
      ? talentSkills
      : [];

    // =====================================================
    // 3. FIND SKILL OVERLAP
    // =====================================================

    const talentSkillSet = new Set(
      normalizedTalentSkills.map((skill) =>
        skill.toLowerCase().trim()
      )
    );

    const matchedSkills = normalizedJobSkills.filter((skill) =>
      talentSkillSet.has(skill.toLowerCase().trim())
    );

    const missingSkills = normalizedJobSkills.filter(
      (skill) =>
        !talentSkillSet.has(skill.toLowerCase().trim())
    );

    // =====================================================
    // 4. BUILD CONTROLLED PROMPT
    // =====================================================

    const condensedPrompt = `
You are TaapHire Career Assistant.

Your job is to help an African professional understand whether
a job opportunity is relevant to them.

JOB
Title: ${jobTitle}
Company: ${companyName || "Not specified"}
Required skills:
${normalizedJobSkills.join(", ") || "Not specified"}

TALENT
Country: ${talentCountry || "Not specified"}
Skills:
${normalizedTalentSkills.join(", ") || "Not specified"}

SKILL OVERLAP
Matched:
${matchedSkills.join(", ") || "None identified"}

Potential gaps:
${missingSkills.join(", ") || "None identified"}

USER QUESTION
${question}

INSTRUCTIONS

1. Answer the user's exact question first.
2. Use only the information supplied above.
3. Do not invent salary, company policies, requirements,
   application deadlines, visa rules, or job responsibilities.
4. Clearly distinguish between:
   - what the job states
   - what can reasonably be inferred
   - what is unknown
5. If the user asks whether they are a good fit, explain:
   - matching skills
   - potential gaps
   - what they should verify
6. If the job is external, remind the user that the original
   employer/source has the final say.
7. Keep the answer concise and practical.
8. Do not make hiring guarantees.

Maximum response length: 250 words.
`;

    // =====================================================
    // 5. CALL GEMINI
    // =====================================================

    const model = genAI.getGenerativeModel({
      model: MODEL,
    });

    const observation = createAiObservationContext({
      distinctId: talentId,
      sessionId: `job-ask-${jobId}-${talentId}`,
      spanName: "job_question",
    });
    const startedAt = Date.now();
    let answer: string | undefined;

    try {
      const result = await model.generateContent(
        condensedPrompt
      );

      answer = result.response.text()?.trim();

      await captureGeminiGeneration({
        observation,
        model: MODEL,
        prompt: condensedPrompt,
        output: answer,
        startedAt,
        usage: result.response.usageMetadata,
      });
    } catch (error) {
      await captureGeminiGeneration({
        observation,
        model: MODEL,
        prompt: condensedPrompt,
        startedAt,
        error,
      });
      throw error;
    }

    if (!answer) {
      return fallbackAnswer(
        matchedSkills,
        missingSkills
      );
    }

    // =====================================================
    // 6. CACHE RESULT
    // =====================================================

    await prisma.jobAskCache
      .create({
        data: {
          jobId,
          talentId,
          question: question.trim(),
          answer,
        },
      })
      .catch((error) => {
        // Caching should never break the user experience
        console.warn(
          "⚠️ Could not save job AI cache:",
          error
        );
      });

    return answer;

  } catch (error) {
    console.error(
      "❌ Gemini Ask Error:",
      error
    );

    return fallbackAnswer(
      jobSkills || [],
      []
    );
  }
}

// =========================================================
// FALLBACK
// =========================================================

function fallbackAnswer(
  matchedSkills: string[],
  missingSkills: string[]
): string {
  if (matchedSkills.length > 0) {
    return `Based on the available information, your profile has some relevant skills for this role.

Matching skills:
${matchedSkills.slice(0, 8).join(", ")}

Potential gaps:
${
  missingSkills.length
    ? missingSkills.slice(0, 8).join(", ")
    : "No obvious skill gaps identified."
}

Review the original job posting for the complete requirements before applying.`;
  }

  return `I couldn't generate the AI analysis right now.

Please review the original job posting carefully, especially the required skills, experience level, location requirements, and application instructions.`;
}