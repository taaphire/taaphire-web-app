import { GoogleGenerativeAI } from "@google/generative-ai";
import {
  captureGeminiGeneration,
  createAiObservationContext,
  type AiObservationContext,
} from "@/lib/posthog-ai";

/**
 * =========================================================
 * TaapHire Gemini AI Provider
 * =========================================================
 *
 * Primary:
 *   Gemini 3.8 Flash
 *
 * Fallback:
 *   Gemini 3.6 Flash
 *
 * The provider layer is intentionally isolated so TaapHire
 * can migrate to another AI provider later without changing
 * the API routes.
 */

const apiKey = process.env.GEMINI_API_KEY;

console.log(
  "🔑 GEMINI API Key Status:",
  apiKey
    ? `Loaded (starts with: ${apiKey.substring(0, 15)}...)`
    : "NOT FOUND"
);

console.log("📝 Key Length:", apiKey?.length);

if (!apiKey) {
  console.error(
    "❌ CRITICAL: GEMINI_API_KEY is not set in .env file!"
  );
  console.error(
    "Please add GEMINI_API_KEY=your_google_api_key"
  );
}

const genAI = new GoogleGenerativeAI(apiKey || "");

/**
 * =========================================================
 * GEMINI MODELS
 * =========================================================
 *
 * Gemini 3.8 Flash:
 * - Current production Flash model
 * - Fast
 * - Strong reasoning
 * - Good for career assistant workloads
 *
 * Gemini 3.6 Flash:
 * - Stable fallback
 * - Good performance
 * - Suitable for high-volume career assistance
 */

const AVAILABLE_MODELS = [
  "gemini-3.8-flash",
  "gemini-3.6-flash",
];

let currentModel = AVAILABLE_MODELS[0];

/**
 * Gemini 3.x no longer needs the old:
 *
 * temperature
 * topK
 * topP
 *
 * configuration.
 *
 * Keep the generation config intentionally minimal.
 */
const generationConfig = {
  maxOutputTokens: 4096,
};

/**
 * =========================================================
 * JSON PARSER
 * =========================================================
 */

function parseJsonResponse(text: string) {
  try {
    const cleanText = text
      .replace(/```json/gi, "")
      .replace(/```/g, "")
      .trim();

    /**
     * First attempt:
     * Entire response is JSON.
     */
    try {
      return JSON.parse(cleanText);
    } catch {
      // Continue to extraction.
    }

    /**
     * Attempt to extract JSON object.
     */
    const objectMatch = cleanText.match(
      /\{[\s\S]*\}/
    );

    if (objectMatch) {
      return JSON.parse(objectMatch[0]);
    }

    /**
     * Attempt to extract JSON array.
     */
    const arrayMatch = cleanText.match(
      /\[[\s\S]*\]/
    );

    if (arrayMatch) {
      return JSON.parse(arrayMatch[0]);
    }

    throw new Error(
      "No valid JSON object or array found"
    );
  } catch (error) {
    console.error(
      "❌ Failed to parse AI JSON response:"
    );

    console.error(text);

    throw new Error(
      "Invalid AI response format"
    );
  }
}

/**
 * =========================================================
 * GEMINI ERROR HELPERS
 * =========================================================
 */

function getErrorMessage(error: any): string {
  return (
    error?.message ||
    error?.error?.message ||
    String(error)
  );
}

function isAuthenticationError(
  errorMessage: string
) {
  const message = errorMessage.toLowerCase();

  return (
    message.includes("401") ||
    message.includes("403") ||
    message.includes("api key") ||
    message.includes("authentication") ||
    message.includes("unauthorized") ||
    message.includes("permission denied")
  );
}

function isModelUnavailableError(
  errorMessage: string
) {
  const message = errorMessage.toLowerCase();

  return (
    message.includes("404") ||
    message.includes("not found") ||
    message.includes("not supported") ||
    message.includes("no longer available") ||
    message.includes("unavailable")
  );
}

function isRateLimitError(
  errorMessage: string
) {
  return (
    errorMessage.includes("429") ||
    errorMessage
      .toLowerCase()
      .includes("rate limit") ||
    errorMessage
      .toLowerCase()
      .includes("quota")
  );
}

/**
 * =========================================================
 * GEMINI CALL WITH FALLBACK
 * =========================================================
 */

async function callGeminiWithFallback(
  prompt: string,
  observation?: AiObservationContext,
): Promise<string> {
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured"
    );
  }

  const aiObservation = createAiObservationContext(
    observation,
  );
  let lastError: any = null;

  /**
   * Try the model that previously worked first,
   * followed by the remaining models.
   */
  const modelsToTry = [
    currentModel,
    ...AVAILABLE_MODELS.filter(
      (model) => model !== currentModel
    ),
  ];

  for (const model of modelsToTry) {
    const startedAt = Date.now();

    try {
      console.log(
        `🤖 Attempting Gemini model: ${model}`
      );

      const modelInstance =
        genAI.getGenerativeModel({
          model,
          generationConfig,
        });

      const result =
        await modelInstance.generateContent(
          prompt
        );

      const response = result.response;

      const text = response.text();

      if (!text || !text.trim()) {
        throw new Error(
          "Gemini returned an empty response"
        );
      }

      await captureGeminiGeneration({
        observation: aiObservation,
        model,
        prompt,
        output: text.trim(),
        startedAt,
        usage: response.usageMetadata,
        maxTokens: generationConfig.maxOutputTokens,
      });

      console.log(
        `✅ Gemini success with model: ${model}`
      );

      /**
       * Remember the model that worked.
       */
      currentModel = model;

      return text.trim();
    } catch (error: any) {
      lastError = error;

      await captureGeminiGeneration({
        observation: aiObservation,
        model,
        prompt,
        startedAt,
        error,
        maxTokens: generationConfig.maxOutputTokens,
      });

      const errorMessage =
        getErrorMessage(error);

      console.error(
        `❌ Gemini error with ${model}:`,
        errorMessage
      );

      /**
       * Authentication/configuration errors should
       * immediately stop retrying.
       */
      if (
        isAuthenticationError(
          errorMessage
        )
      ) {
        throw error;
      }

      /**
       * Model unavailable.
       */
      if (
        isModelUnavailableError(
          errorMessage
        )
      ) {
        console.warn(
          `⚠️ Model ${model} unavailable. Trying fallback...`
        );

        continue;
      }

      /**
       * Rate limit / quota.
       */
      if (
        isRateLimitError(
          errorMessage
        )
      ) {
        console.warn(
          `⚠️ Rate limit/quota on ${model}. Trying fallback...`
        );

        continue;
      }

      /**
       * Other errors:
       * Try the fallback model.
       */
      console.warn(
        `⚠️ Gemini request failed on ${model}. Trying fallback...`
      );
    }
  }

  console.error(
    "❌ All Gemini models failed.",
    lastError
  );

  throw new Error(
    `AI service unavailable. ${
      getErrorMessage(lastError) ||
      "Unknown Gemini error"
    }`
  );
}

/**
 * =========================================================
 * TAAPHIRE SYSTEM PROMPT
 * =========================================================
 */

const TAAPHIRE_SYSTEM_PROMPT = `
You are TaapHire AI Career Assistant.

TaapHire is an Africa-focused remote work and talent platform
connecting African professionals with global opportunities.

Your job is to help talent:

1. Build stronger professional profiles
2. Improve CVs and resumes
3. Identify skill gaps
4. Discover relevant remote-work opportunities
5. Prepare for interviews
6. Improve applications
7. Write professional cover letters
8. Understand remote-work expectations
9. Navigate TaapHire features
10. Build long-term career plans

IMPORTANT RULES:

- Be practical and actionable.
- Be encouraging but honest.
- Do not invent facts about the user.
- Do not claim that a job exists unless job data is provided.
- Do not claim that an application was submitted unless the platform confirms it.
- Do not claim that a contract or payment was created unless the platform confirms it.
- Do not make employment guarantees.
- Do not discriminate based on nationality, ethnicity, gender, religion, age, disability, or other protected characteristics.
- When discussing African talent, focus on skills, experience, reliability, communication and professional readiness.
- Prefer concise answers unless the user asks for detailed guidance.
- Use bullets and numbered steps where helpful.
- If the user provides a CV, analyze the actual content rather than guessing.
- If information is missing, clearly say what is missing.
- When useful, suggest a specific next action.

TaapHire AI should behave like a combination of:

- Career coach
- CV/resume specialist
- Remote-work advisor
- Interview coach
- Professional writing assistant
- Skills advisor
- TaapHire platform assistant
`;

/**
 * =========================================================
 * PROFILE ANALYSIS
 * =========================================================
 */

export async function analyzeTalentProfile(
  profileData: any,
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "🤖 Analyzing TaapHire talent profile..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

Analyze the following TaapHire talent profile.

Return STRICTLY valid JSON.

Required structure:

{
  "score": number,
  "summary": string,
  "strengths": string[],
  "weaknesses": string[],
  "recommendations": string[],
  "skillsRating": {
    "skill_name": number
  },
  "acceleratorSkills": string[],
  "taaphireTips": string[]
}

Requirements:

- score must be between 0 and 100.
- Rate 3-5 important skills from 1-10.
- Identify realistic strengths.
- Identify meaningful weaknesses.
- Give 3-5 actionable recommendations.
- Suggest 2-3 accelerator skills that could improve employability.
- Give 2-3 practical TaapHire tips.
- Do not invent experience that is not present.

PROFILE:

${JSON.stringify(
  profileData,
  null,
  2
)}
`;

    const text =
      await callGeminiWithFallback(prompt, observation);

    console.log(
      "✅ Gemini profile analysis received"
    );

    return parseJsonResponse(text);
  } catch (error: any) {
    console.error(
      "❌ Profile analysis error:",
      error.message
    );

    throw error;
  }
}

/**
 * =========================================================
 * CAREER CHAT
 * =========================================================
 */

export async function careerChat(
  message: string,
  context: any = {},
  observation?: AiObservationContext,
) {
  console.log(
    "💬 Processing TaapHire AI career chat..."
  );

  /**
   * Build the prompt.
   *
   * CV text is expected to arrive through:
   *
   * context.attachments[].extractedText
   *
   * This means the uploaded CV can be analyzed directly
   * by the career assistant.
   */

  const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

You are currently assisting a TaapHire talent user.

USER CONTEXT:

${JSON.stringify(
  context?.profile || {},
  null,
  2
)}

CONVERSATION HISTORY:

${JSON.stringify(
  context?.conversationHistory || [],
  null,
  2
)}

DOCUMENT / CV CONTEXT:

${JSON.stringify(
  context?.attachments || [],
  null,
  2
)}

CURRENT PAGE:

${context?.currentPage || "Unknown"}

USER MESSAGE:

${message}

RESPONSE STYLE:

Act like a highly experienced human career coach working with the talent.

Write naturally, clearly, and conversationally.

Do NOT sound robotic, academic, or overly formal.

Do not repeat the user's information unnecessarily.

Use Markdown formatting when useful:
- Short headings
- Bulleted lists
- Numbered steps
- Bold important points
- Short paragraphs

Avoid giant walls of text.

Prioritize the most important recommendations first.

When giving recommendations:
1. Explain what you noticed.
2. Explain why it matters.
3. Give a specific action the user can take.
4. Give an example when useful.

Use the user's actual profile, CV, projects and skills when available.

Do not invent experience, technologies, achievements, metrics, employers or certifications.

If information is missing, clearly say what is missing.

Prefer concise, actionable responses over generic career advice.

When reviewing a CV or profile, distinguish between:
- Strengths
- Gaps
- Risks
- Recommended actions

When appropriate, finish with ONE useful next step rather than a generic
"Would you like me to help with anything else?"

Never use excessive emojis. Use at most one or two when they genuinely improve the tone.
`;

  /**
   * IMPORTANT:
   *
   * Do NOT catch the Gemini error here and convert it
   * into a successful text response.
   *
   * Let the error reach /api/ai/chat so that the API
   * can correctly return HTTP 503.
   */

  const text =
    await callGeminiWithFallback(prompt, observation);

  console.log(
    "✅ Career chat response generated"
  );

  return text;
}

/**
 * =========================================================
 * RESUME ANALYSIS
 * =========================================================
 */

export async function analyzeResume(
  text: string,
  profileContext: any = {},
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "📄 Analyzing resume with Gemini..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

You are a professional resume reviewer.

Analyze the resume below specifically for remote-work opportunities.

Return STRICTLY valid JSON:

{
  "score": number,
  "summary": string,
  "strengths": string[],
  "gaps": string[],
  "recommendations": string[],
  "remoteReadiness": string,
  "atsKeywords": string[],
  "missingKeywords": string[],
  "achievementSuggestions": string[],
  "priorityFixes": string[]
}

Requirements:

- score must be between 0 and 100.
- Evaluate clarity, relevance, achievements, skills, experience,
  remote-work readiness and ATS friendliness.
- Do not invent employment history.
- Identify missing measurable achievements.
- Identify useful keywords that appear to be missing.
- Give practical improvements.
- Keep recommendations specific.

USER PROFILE:

${JSON.stringify(
  profileContext,
  null,
  2
)}

RESUME:

${text}
`;

    const responseText =
      await callGeminiWithFallback(
        prompt,
        observation,
      );

    console.log(
      "✅ Resume analysis complete"
    );

    return parseJsonResponse(
      responseText
    );
  } catch (error: any) {
    console.error(
      "❌ Resume analysis error:",
      error.message
    );

    throw error;
  }
}

/**
 * =========================================================
 * RESUME IMPROVEMENT
 * =========================================================
 */

export async function improveResume(
  resumeText: string,
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "✍️ Improving resume with Gemini..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

You are an expert resume writer.

Improve the following resume for professional remote-work applications.

IMPORTANT:

- Do not fabricate jobs.
- Do not fabricate companies.
- Do not fabricate qualifications.
- Do not fabricate achievements.
- Preserve truthful information.
- Improve clarity, impact, grammar and structure.
- Turn weak responsibilities into stronger achievement-oriented
  statements where the original information supports it.
- Use measurable results only when they are actually provided.
- Make the resume ATS-friendly.

Return STRICTLY valid JSON:

{
  "professionalSummary": string,
  "coreSkills": string[],
  "experience": [
    {
      "originalTitle": string,
      "improvedBullets": string[]
    }
  ],
  "projects": string[],
  "education": string[],
  "additionalSections": string[],
  "keywords": string[],
  "overallNotes": string[]
}

RESUME:

${resumeText}
`;

    const responseText =
      await callGeminiWithFallback(
        prompt,
        observation,
      );

    console.log(
      "✅ Resume improvement complete"
    );

    return parseJsonResponse(
      responseText
    );
  } catch (error: any) {
    console.error(
      "❌ Resume improvement error:",
      error.message
    );

    throw error;
  }
}

/**
 * =========================================================
 * SKILL GAP ANALYSIS
 * =========================================================
 */

export async function analyzeSkillGaps(
  profileData: any,
  targetRole?: string,
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "🎯 Analyzing career skill gaps..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

Analyze the user's skill gaps for remote employment.

Target role:

${targetRole || "Not specified"}

USER PROFILE:

${JSON.stringify(
  profileData,
  null,
  2
)}

Return STRICTLY valid JSON:

{
  "targetRole": string,
  "currentStrengths": string[],
  "skillGaps": [
    {
      "skill": string,
      "importance": number,
      "reason": string,
      "recommendation": string
    }
  ],
  "prioritySkills": string[],
  "quickWins": string[],
  "longTermSkills": string[]
}

Use importance from 1-10.

Do not recommend skills merely because they are trendy.

Prioritize skills that are genuinely relevant to the target role.
`;

    const responseText =
      await callGeminiWithFallback(
        prompt,
        observation,
      );

    return parseJsonResponse(
      responseText
    );
  } catch (error: any) {
    console.error(
      "❌ Skill gap analysis error:",
      error.message
    );

    throw error;
  }
}

/**
 * =========================================================
 * INTERVIEW PREPARATION
 * =========================================================
 */

export async function generateInterviewPrep(
  profileData: any,
  jobData: any = {},
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "🎤 Generating interview preparation..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

Prepare the user for a remote job interview.

USER PROFILE:

${JSON.stringify(
  profileData,
  null,
  2
)}

JOB:

${JSON.stringify(
  jobData,
  null,
  2
)}

Return STRICTLY valid JSON:

{
  "role": string,
  "likelyQuestions": [
    {
      "question": string,
      "whyTheyAsk": string,
      "answerStrategy": string
    }
  ],
  "technicalTopics": string[],
  "behavioralTopics": string[],
  "questionsToAskEmployer": string[],
  "preparationChecklist": string[]
}

Focus on realistic interview preparation.

Do not invent details about the employer.
`;

    const responseText =
      await callGeminiWithFallback(
        prompt,
        observation,
      );

    return parseJsonResponse(
      responseText
    );
  } catch (error: any) {
    console.error(
      "❌ Interview preparation error:",
      error.message
    );

    throw error;
  }
}

/**
 * =========================================================
 * COVER LETTER
 * =========================================================
 */

export async function generateCoverLetter(
  profileData: any,
  jobData: any,
  observation?: AiObservationContext,
) {
  try {
    console.log(
      "📝 Generating cover letter..."
    );

    const prompt = `
${TAAPHIRE_SYSTEM_PROMPT}

Write a tailored professional cover letter.

USER PROFILE:

${JSON.stringify(
  profileData,
  null,
  2
)}

JOB:

${JSON.stringify(
  jobData,
  null,
  2
)}

Rules:

- Only use facts provided in the profile.
- Do not invent achievements.
- Do not claim experience that is not present.
- Make the letter specific to the role.
- Keep it concise and professional.
- Emphasize relevant skills and evidence.
- Avoid generic AI-sounding language.

Return STRICTLY valid JSON:

{
  "subject": string,
  "greeting": string,
  "body": string,
  "closing": string
}
`;

    const responseText =
      await callGeminiWithFallback(
        prompt,
        observation,
      );

    return parseJsonResponse(
      responseText
    );
  } catch (error: any) {
    console.error(
      "❌ Cover letter generation error:",
      error.message
    );

    throw error;
  }
}