export type AudienceType = 'talent' | 'hiring';

export interface WaitlistEntry {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  countryCode: string;
  audience: 'TALENT' | 'HIRING';
  skills: string[];
  company?: string;
  role?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SkillCategory {
  name: string;
  skills: string[];
}

export interface Feature {
  icon: string;
  title: string;
  description: string;
  forAudience?: AudienceType;
}

export interface KnowledgeBaseCategory {
  title: string;
  slug: string;
  description: string;
  icon: string;
  articles: Article[];
}

export interface Article {
  title: string;
  slug: string;
  excerpt: string;
  readTime: string;
}