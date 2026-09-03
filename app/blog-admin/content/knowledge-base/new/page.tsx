'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { calculateSEOScore, slugify } from '@/lib/utils';
import dynamic from "next/dynamic";
const MDEditor = dynamic(
  () => import("@uiw/react-md-editor"),
  { ssr: false }
);

if (typeof window !== 'undefined') {
  console.log('Current pathname:', window.location.pathname);
}

export default function NewArticlePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [seoScore, setSeoScore] = useState(0);
  const [seoRecommendations, setSeoRecommendations] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
  const [successData, setSuccessData] = useState<{
    title: string;
    slug: string;
    status: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    featuredImage: '',
    categoryId: '',
    status: 'DRAFT',
    seoTitle: '',
    seoDescription: '',
    primaryKeyword: '',
    keywords: [] as string[],
  });

  const getAuthHeaders = (): Record<string, string> => {
    if (typeof window !== 'undefined') {
      const session = localStorage.getItem('taaphire_session');
      if (session) {
        return { 'Authorization': `Bearer ${session}` };
      }
    }
    return {};
  };

  useEffect(() => {
    fetchCategories();
    fetchTags();
  }, []);

  useEffect(() => {
    const score = calculateSEOScore({
      seoTitle: formData.seoTitle,
      seoDescription: formData.seoDescription,
      primaryKeyword: formData.primaryKeyword,
      content: formData.content,
      featuredImage: formData.featuredImage,
      keywords: formData.keywords,
    });
    setSeoScore(score.score);
    setSeoRecommendations(score.recommendations);
  }, [formData]);

  const fetchCategories = async () => {
    try {
      const res = await fetch('/api/admin/blog/categories', { headers: getAuthHeaders() });
      if (res.status === 401) { setCategories([]); return; }
      const data = await res.json();
      if (Array.isArray(data)) setCategories(data);
      else setCategories([]);
    } catch (error) {
      setCategories([]);
    }
  };

  const fetchTags = async () => {
    try {
      const res = await fetch('/api/admin/blog/tags', { headers: getAuthHeaders() });
      if (res.status === 401) { setTags([]); return; }
      const data = await res.json();
      if (Array.isArray(data)) setTags(data);
      else setTags([]);
    } catch (error) {
      setTags([]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setErrorMessage(null);

    try {
      console.log("Submitting article...");
      const response = await fetch('/api/admin/blog/posts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          ...formData,
          tagIds: selectedTags,
          keywords: formData.keywords,
        }),
      });

      const data = await response.json();
      console.log("API Response:", response.status, data);

      if (!response.ok) {
        throw new Error(data.error || `Failed to create post (${response.status})`);
      }

      console.log("Success! Showing modal...");
      setSuccessData({
        title: data.title,
        slug: data.slug,
        status: data.status,
      });
    } catch (error: any) {
      console.error('Error creating post:', error);
      setErrorMessage(error.message);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const title = e.target.value;
    setFormData({
      ...formData,
      title,
      slug: formData.slug || slugify(title),
    });
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  // ✅ 1. Loading State with Fading Progress Bar
  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="w-72 bg-gray-700/50 rounded-full h-2 mb-4 overflow-hidden">
          <div className="h-full bg-[#0D9488] rounded-full animate-[shimmer_1.5s_infinite] w-2/3"></div>
        </div>
        <p className="text-white font-medium animate-pulse">Saving your article...</p>
      </div>
    );
  }

  // ✅ 2. Success Modal
  if (successData) {
    const articleUrl = `${typeof window !== 'undefined' ? window.location.origin : ''}/knowledge-base/${successData.slug}`;
    const isPublished = successData.status === 'PUBLISHED';

    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-[#111827] rounded-2xl shadow-2xl max-w-md w-full border border-gray-200 dark:border-gray-800 p-8 text-center animate-in fade-in zoom-in duration-300">
          <div className={`w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 ${isPublished ? 'bg-green-100 dark:bg-green-900/30' : 'bg-blue-100 dark:bg-blue-900/30'}`}>
            <svg className={`w-8 h-8 ${isPublished ? 'text-green-600 dark:text-green-400' : 'text-blue-600 dark:text-blue-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          
          <h2 className="text-2xl font-bold text-[#111827] dark:text-white mb-2">
            {isPublished ? 'Article Published!' : 'Draft Saved!'}
          </h2>
          <p className="text-[#6B7280] dark:text-gray-400 mb-6">
            "{successData.title}" has been successfully {isPublished ? 'published' : 'saved as a draft'}.
          </p>

          {isPublished && (
            <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-4 mb-6 text-left border border-gray-200 dark:border-gray-800">
              <label className="block text-xs font-medium text-[#6B7280] dark:text-gray-400 mb-2">Live Article Link</label>
              <div className="flex items-center gap-2">
                <input 
                  readOnly 
                  value={articleUrl} 
                  className="flex-1 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-[#111827] dark:text-white truncate"
                />
                <button
                  onClick={() => copyToClipboard(articleUrl)}
                  className="p-2.5 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg transition-colors"
                  title="Copy Link"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
                <button
                  onClick={() => window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(successData.title)}&url=${encodeURIComponent(articleUrl)}`, '_blank')}
                  className="p-2.5 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                  title="Share on X (Twitter)"
                >
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                  </svg>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-col gap-3">
            {isPublished && (
              <a 
                href={`/knowledge-base/${successData.slug}`} 
                target="_blank"
                rel="noopener noreferrer"
                className="w-full py-3 px-4 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 text-[#111827] dark:text-white rounded-lg font-medium hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                </svg>
                View Live Article
              </a>
            )}
            
            {/* Redirects directly to the new dashboard route */}
            <button
              onClick={() => {
                console.log("Redirecting to dashboard...");
                window.location.replace('/blog-admin/content/knowledge-base');
              }}
              className="w-full py-3 px-4 bg-[#0D9488] hover:bg-[#0F766E] text-white rounded-lg font-semibold transition-colors flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h7" />
              </svg>
              Go to Dashboard
            </button>
                        
            <button
              onClick={() => setSuccessData(null)}
              className="text-sm text-[#6B7280] hover:text-[#0D9488] transition-colors mt-2"
            >
              Stay on this page to continue editing
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ✅ 4. Normal Form Render
  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          {/* Added back button inline link */}
          <Link 
            href="/blog-admin/content/knowledge-base" 
            className="group inline-flex items-center gap-1.5 text-lg font-bold text-[#0D9488] dark:text-[#0D9488] hover:text-[#0F766E] dark:hover:text-[#14B8A6] transition-all duration-300 ease-in-out hover:-translate-x-1.5 mb-2"
          >
            <svg 
              className="w-4 h-4 transition-transform duration-300 group-hover:-translate-x-1" 
              fill="none" 
              stroke="currentColor" 
              viewBox="0 0 24 24"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
            <span>Back to Dashboard</span>
          </Link>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">New Article</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-1">Create a new knowledge base article</p>
        </div>
        <button
          onClick={() => {
            console.log("Cancel clicked, redirecting...");
            window.location.href = '/blog-admin/content/knowledge-base';
          }}
          className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-[#111827] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        >
          Cancel
        </button>
      </div>

      {/* Inline Error Message */}
      {errorMessage && (
        <div className="mb-6 p-4 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-900/50 rounded-lg">
          <p className="text-sm text-red-600 dark:text-red-400 font-medium">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Title *
                </label>
                <Input 
                  value={formData.title} 
                  onChange={handleTitleChange} 
                  required 
                  placeholder="Article title" 
                  className="w-full" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Slug
                </label>
                <Input 
                  value={formData.slug} 
                  onChange={(e) => setFormData({ ...formData, slug: e.target.value })} 
                  placeholder="article-slug" 
                  className="w-full" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Excerpt
                </label>
                <Textarea 
                  value={formData.excerpt} 
                  onChange={(e) => setFormData({ ...formData, excerpt: e.target.value })} 
                  placeholder="Brief description of the article (used for SEO and previews)" 
                  rows={3} 
                  className="w-full" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Content *
                </label>
                
                {/* Rich Text Editor Wrapper */}
                <div className="rounded-lg overflow-hidden border border-gray-300 dark:border-gray-700">
                  <MDEditor
                    value={formData.content}
                    onChange={(val) => setFormData({ ...formData, content: val || '' })}
                    preview="live"
                    height={450}
                    className="custom-md-editor"
                  />
                </div>
                
                <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-2 flex items-center gap-1">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Tip: Use the toolbar to add headings, bold text, lists, links, and images. 
                </p>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* Publish Settings */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">Publish Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Status</label>
                <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white">
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="PUBLISHED">Published</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button type="submit" disabled={isLoading} className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white">
                  {isLoading ? 'Saving...' : 'Save'}
                </Button>
                <Button type="button" variant="outline" onClick={() => setFormData({ ...formData, status: 'PUBLISHED' })} disabled={isLoading}>
                  Publish
                </Button>
              </div>
            </div>
          </div>

          {/* SEO Score */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">SEO Score: {seoScore}/100</h3>
            <div className="mb-4">
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div className={`h-full transition-all ${seoScore >= 80 ? 'bg-green-500' : seoScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} style={{ width: `${seoScore}%` }} />
              </div>
            </div>
            {seoRecommendations.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#374151] dark:text-gray-300">Recommendations:</p>
                <ul className="text-sm text-[#6B7280] space-y-1">
                  {seoRecommendations.map((rec, index) => <li key={index}>• {rec}</li>)}
                </ul>
              </div>
            )}
          </div>

          {/* Category & Tags */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">Category & Tags</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Category</label>
                <select value={formData.categoryId} onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white">
                  <option value="">Select category</option>
                  {Array.isArray(categories) && categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Tags</label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {Array.isArray(tags) && tags.map((tag) => (
                    <label key={tag.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag.id)}
                        onChange={(e) => {
                          if (e.target.checked) setSelectedTags([...selectedTags, tag.id]);
                          else setSelectedTags(selectedTags.filter((id) => id !== tag.id));
                        }}
                        className="rounded border-gray-300 text-[#0D9488] focus:ring-[#0D9488]"
                      />
                      <span className="text-sm text-[#374151] dark:text-gray-300">{tag.name}</span>
                    </label>
                  ))}
                  {(!Array.isArray(tags) || tags.length === 0) && (
                    <p className="text-sm text-[#6B7280]">No tags available.</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* SEO Settings */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">SEO Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Primary Keyword</label>
                <Input value={formData.primaryKeyword} onChange={(e) => setFormData({ ...formData, primaryKeyword: e.target.value })} placeholder="Main keyword" className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">SEO Title</label>
                <Input value={formData.seoTitle} onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })} placeholder="SEO title (50-60 chars)" className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Meta Description</label>
                <Textarea value={formData.seoDescription} onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })} placeholder="Meta description (150-160 chars)" rows={3} className="w-full" />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">Keywords (comma-separated)</label>
                <Input onChange={(e) => setFormData({ ...formData, keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean) })} placeholder="keyword1, keyword2" className="w-full" />
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">Featured Image</h3>
            <Input value={formData.featuredImage} onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })} placeholder="Image URL" className="w-full" />
            {formData.featuredImage && (
              <div className="mt-4">
                <img src={formData.featuredImage} alt="Preview" className="w-full h-48 object-cover rounded-lg" />
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}