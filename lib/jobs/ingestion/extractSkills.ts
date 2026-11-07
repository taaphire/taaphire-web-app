import { GoogleGenerativeAI } from '@google/generative-ai';
import {
  captureGeminiGeneration,
  createAiObservationContext,
} from '@/lib/posthog-ai';

const genAI = new GoogleGenerativeAI(
  process.env.GEMINI_API_KEY || ''
);

/**
 * Extract skills using AI.
 *
 * Use selectively because this consumes Gemini tokens.
 */
export async function extractSkillsWithAI(
  description: string,
  title: string
): Promise<string[]> {
  try {
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.5-flash',
    });

    const prompt = `
Extract the key skills required for this job from the description below.

Return ONLY a JSON array of skill strings, nothing else.

Focus on:
- hard skills
- technical skills
- software/tools
- programming languages
- frameworks
- platforms

Do not include generic soft skills such as communication or teamwork.

Keep the list concise, maximum 10 skills.

Job Title: ${title}

Job Description:
${description.substring(0, 2000)}

Return format:
["skill1", "skill2", "skill3"]
`;

    const observation = createAiObservationContext({
      sessionId: null,
      spanName: 'job_skill_extraction',
    });
    const startedAt = Date.now();
    let text = '';

    try {
      const result = await model.generateContent(prompt);
      text = result.response.text();

      await captureGeminiGeneration({
        observation,
        model: 'gemini-2.5-flash',
        prompt,
        output: text,
        startedAt,
        usage: result.response.usageMetadata,
      });
    } catch (error) {
      await captureGeminiGeneration({
        observation,
        model: 'gemini-2.5-flash',
        prompt,
        startedAt,
        error,
      });
      throw error;
    }

    const jsonMatch = text.match(/\[[\s\S]*\]/);

    if (!jsonMatch) {
      return [];
    }

    const skills = JSON.parse(jsonMatch[0]);

    return Array.isArray(skills)
      ? skills
          .filter((skill): skill is string => typeof skill === 'string')
          .map((skill) => skill.toLowerCase().trim())
          .filter(Boolean)
      : [];
  } catch (error) {
    console.error(
      '❌ Failed to extract skills with AI:',
      error
    );

    return [];
  }
}

/**
 * Fast/free skill extraction.
 *
 * No Gemini usage.
 */
export function extractSkillsWithRegex(
  description: string
): string[] {
  const commonSkills = [
    // Programming
    'python',
    'javascript',
    'react',
    'node.js',
    'node',
    'aws',
    'sql',
    'typescript',
    'java',
    'go',
    'rust',
    'figma',
    'docker',
    'kubernetes',
    'machine learning',
    'ai',
    'html',
    'css',
    'vue',
    'angular',
    'php',
    'ruby',
    'c++',
    'c#',
    '.net',

    // Data / Analytics
    'excel',
    'google sheets',
    'power bi',
    'tableau',
    'data analysis',
    'data entry',

    // Business / Admin
    'quickbooks',
    'bookkeeping',
    'accounting',
    'administrative',
    'project management',
    'salesforce',
    'hubspot',
    'slack',
    'zoom',
    'microsoft office',

    // Design
    'photoshop',
    'illustrator',
    'ui design',
    'ux design',
    'graphic design',

    // Marketing
    'seo',
    'sem',
    'google ads',
    'facebook ads',
    'content marketing',
    'email marketing',
  ];

  const desc = description.toLowerCase();

  return commonSkills.filter((skill) => {
    const escapedSkill = skill.replace(
      /[.*+?^${}()|[\]\\]/g,
      '\\$&'
    );

    const regex = new RegExp(
      `(?:^|[^a-z0-9+#.])${escapedSkill}(?:$|[^a-z0-9+#.])`,
      'i'
    );

    return regex.test(desc);
  });
}

/**
 * Hybrid skill extraction.
 *
 * Default is FREE regex extraction.
 * AI is opt-in.
 */
export async function extractSkills(
  description: string,
  title: string,
  useAI: boolean = false
): Promise<string[]> {
  if (useAI) {
    const aiSkills = await extractSkillsWithAI(
      description,
      title
    );

    return aiSkills.length > 0
      ? aiSkills
      : extractSkillsWithRegex(description);
  }

  return extractSkillsWithRegex(description);
}