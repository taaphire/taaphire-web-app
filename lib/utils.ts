import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
export function slugify(text: string): string {
  return text
    .toString()
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]+/g, '')
    .replace(/--+/g, '-');
}

export function calculateSEOScore(post: {
  seoTitle?: string | null;
  seoDescription?: string | null;
  primaryKeyword?: string | null;
  content?: string;
  featuredImage?: string | null;
  keywords?: string[];
}): { score: number; recommendations: string[] } {
  const recommendations: string[] = [];
  let score = 0;

  // SEO Title (20 points)
  if (post.seoTitle) {
    score += 20;
    if (post.seoTitle.length < 30 || post.seoTitle.length > 60) {
      recommendations.push('SEO title should be between 30-60 characters');
    }
  } else {
    recommendations.push('Add an SEO title');
  }

  // Meta Description (20 points)
  if (post.seoDescription) {
    score += 20;
    if (post.seoDescription.length < 50 || post.seoDescription.length > 160) {
      recommendations.push('Meta description should be between 50-160 characters');
    }
  } else {
    recommendations.push('Add a meta description');
  }

  // Primary Keyword (15 points)
  if (post.primaryKeyword) {
    score += 15;
    if (post.content && post.content.toLowerCase().includes(post.primaryKeyword.toLowerCase())) {
      score += 5; // Bonus for keyword in content
    } else {
      recommendations.push('Add your primary keyword to the content');
    }
  } else {
    recommendations.push('Set a primary keyword');
  }

  // Content Length (15 points)
  if (post.content) {
    const wordCount = post.content.split(/\s+/).length;
    if (wordCount >= 300) {
      score += 15;
    } else if (wordCount >= 150) {
      score += 10;
      recommendations.push('Add more content (aim for 300+ words)');
    } else {
      recommendations.push('Content is too short (aim for 300+ words)');
    }
  }

  // Featured Image (10 points)
  if (post.featuredImage) {
    score += 10;
  } else {
    recommendations.push('Add a featured image');
  }

  // Keywords (10 points)
  if (post.keywords && post.keywords.length > 0) {
    score += 10;
  } else {
    recommendations.push('Add keywords/tags');
  }

  return { score, recommendations };
}

export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}
// Add this to the bottom of lib/auth.ts
