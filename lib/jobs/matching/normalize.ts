const SKILL_SYNONYMS: Record<string, string[]> = {
  'javascript': ['js', 'ecmascript'],
  'typescript': ['ts'],
  'python': ['python3', 'python 3'],
  'react': ['react.js', 'reactjs'],
  'next.js': ['nextjs', 'next'],
  'node.js': ['nodejs', 'node'],
  'power bi': ['powerbi', 'microsoft power bi'],
  'tableau': ['tableau software'],
  'aws': ['amazon web services', 'amazon web'],
  'machine learning': ['ml', 'machine-learning'],
  'artificial intelligence': ['ai', 'artificial-intelligence'],
  'figma': ['ui design', 'ux design', 'ui/ux'],
  'excel': ['microsoft excel', 'google sheets', 'spreadsheets'],
};

export function normalizeSkill(skill: string): string {
  const lower = skill.toLowerCase().trim();
  for (const [canonical, synonyms] of Object.entries(SKILL_SYNONYMS)) {
    if (synonyms.includes(lower) || lower === canonical) {
      return canonical;
    }
  }
  return lower;
}

export function getRelatedSkills(skill: string): string[] {
  const lower = normalizeSkill(skill);
  const relations: Record<string, string[]> = {
    'power bi': ['tableau', 'excel'],
    'tableau': ['power bi', 'excel'],
    'python': ['pandas', 'numpy', 'sql'],
    'sql': ['postgresql', 'mysql', 'snowflake'],
    'react': ['next.js', 'typescript'],
    'aws': ['azure', 'gcp', 'cloud engineering'],
  };
  return relations[lower] || [];
}