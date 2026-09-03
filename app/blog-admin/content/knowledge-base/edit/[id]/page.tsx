'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import dynamic from "next/dynamic";
import { calculateSEOScore, slugify } from '@/lib/utils';

// Dynamic import for markdown editor
const MDEditor = dynamic(
  () => import("@uiw/react-md-editor"),
  { ssr: false }
);

export default function EditArticlePage() {
  const router = useRouter();
  const params = useParams();
  const postId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [tags, setTags] = useState<any[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [seoScore, setSeoScore] = useState(0);
  const [seoRecommendations, setSeoRecommendations] = useState<string[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  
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

  useEffect(() => {-
    fetchArticle();
    fetchCategories();
    fetchTags();
  }, [postId]);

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

  const fetchArticle = async () => {
    try {
      const res = await fetch(`/api/admin/blog/posts/${postId}`, { 
        headers: getAuthHeaders() 
      });
      
      if (res.status === 404) {
        setErrorMessage('Article not found');
        setIsLoading(false);
        return;
      }

      if (!res.ok) {
        throw new Error('Failed to fetch article');
      }

      const data = await res.json();
      
      setFormData({
        title: data.title || '',
        slug: data.slug || '',
        excerpt: data.excerpt || '',
        content: data.content || '',
        featuredImage: data.featuredImage || '',
        categoryId: data.categoryId || '',
        status: data.status || 'DRAFT',
        seoTitle: data.seoTitle || '',
        seoDescription: data.seoDescription || '',
        primaryKeyword: data.primaryKeyword || '',
        keywords: data.keywords || [],
      });

      // Set selected tags
      if (data.tags && Array.isArray(data.tags)) {
        setSelectedTags(data.tags.map((tag: any) => tag.id));
      }

      setIsLoading(false);
    } catch (error) {
      console.error('Error fetching article:', error);
      setErrorMessage('Failed to load article');
      setIsLoading(false);
    }
  };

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
    setIsSaving(true);
    setErrorMessage(null);

    try {
      const response = await fetch(`/api/admin/blog/posts/${postId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', ...getAuthHeaders() },
        body: JSON.stringify({
          ...formData,
          tagIds: selectedTags,
          keywords: formData.keywords,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update post');
      }

      // Show success and redirect
      alert('Article updated successfully!');
      window.location.href = '/blog-admin/content/knowledge-base';
    } catch (error: any) {
      console.error('Error updating post:', error);
      setErrorMessage(error.message);
    } finally {
      setIsSaving(false);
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

  if (isLoading) {
    return (
      <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
        <div className="w-72 bg-gray-700/50 rounded-full h-2 mb-4 overflow-hidden">
          <div className="h-full bg-[#0D9488] rounded-full animate-[shimmer_1.5s_infinite] w-2/3"></div>
        </div>
        <p className="text-white font-medium animate-pulse">Loading article...</p>
      </div>
    );
  }

  if (errorMessage && !formData.title) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#111827]">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-red-600 mb-4">Error</h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">{errorMessage}</p>
          <Link href="/blog-admin/content/knowledge-base">
            <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
              Back to Dashboard
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">Edit Article</h1>
          <p className="text-[#6B7280] dark:text-gray-400 mt-2">Update your knowledge base article</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={() => window.location.href = '/blog-admin/content/knowledge-base'}
            className="px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-lg text-sm font-medium text-[#111827] dark:text-white hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
          >
            Cancel
          </button>
          <Link href={`/knowledge-base/${formData.slug}`} target="_blank">
            <Button variant="outline" className="hidden sm:inline-flex">
              View Live
            </Button>
          </Link>
        </div>
      </div>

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
                  placeholder="Brief description of the article" 
                  rows={3} 
                  className="w-full" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Content *
                </label>
                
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
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Status
                </label>
                <select 
                  value={formData.status} 
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })} 
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white"
                >
                  <option value="DRAFT">Draft</option>
                  <option value="SCHEDULED">Scheduled</option>
                  <option value="PUBLISHED">Published</option>
                  <option value="ARCHIVED">Archived</option>
                </select>
              </div>
              <div className="flex gap-2">
                <Button 
                  type="submit" 
                  disabled={isSaving} 
                  className="flex-1 bg-[#0D9488] hover:bg-[#0F766E] text-white"
                >
                  {isSaving ? 'Saving...' : 'Update Article'}
                </Button>
              </div>
            </div>
          </div>

          {/* SEO Score */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">
              SEO Score: {seoScore}/100
            </h3>
            <div className="mb-4">
              <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all ${
                    seoScore >= 80 ? 'bg-green-500' : seoScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'
                  }`} 
                  style={{ width: `${seoScore}%` }} 
                />
              </div>
            </div>
            {seoRecommendations.length > 0 && (
              <div className="space-y-2">
                <p className="text-sm font-medium text-[#374151] dark:text-gray-300">Recommendations:</p>
                <ul className="text-sm text-[#6B7280] space-y-1">
                  {seoRecommendations.map((rec, index) => (
                    <li key={index}>• {rec}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Category & Tags */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">Category & Tags</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Category
                </label>
                <select 
                  value={formData.categoryId} 
                  onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })} 
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-700 rounded-lg bg-white dark:bg-[#0B1121] text-[#111827] dark:text-white"
                >
                  <option value="">Select category</option>
                  {Array.isArray(categories) && categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Tags
                </label>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {Array.isArray(tags) && tags.map((tag) => (
                    <label key={tag.id} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedTags([...selectedTags, tag.id]);
                          } else {
                            setSelectedTags(selectedTags.filter((id) => id !== tag.id));
                          }
                        }}
                        className="rounded border-gray-300 text-[#0D9488] focus:ring-[#0D9488]"
                      />
                      <span className="text-sm text-[#374151] dark:text-gray-300">{tag.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* SEO Settings */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">SEO Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Primary Keyword
                </label>
                <Input 
                  value={formData.primaryKeyword} 
                  onChange={(e) => setFormData({ ...formData, primaryKeyword: e.target.value })} 
                  placeholder="Main keyword" 
                  className="w-full" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  SEO Title
                </label>
                <Input 
                  value={formData.seoTitle} 
                  onChange={(e) => setFormData({ ...formData, seoTitle: e.target.value })} 
                  placeholder="SEO title (50-60 chars)" 
                  className="w-full" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Meta Description
                </label>
                <Textarea 
                  value={formData.seoDescription} 
                  onChange={(e) => setFormData({ ...formData, seoDescription: e.target.value })} 
                  placeholder="Meta description (150-160 chars)" 
                  rows={3} 
                  className="w-full" 
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-2">
                  Keywords (comma-separated)
                </label>
                <Input 
                  onChange={(e) => 
                    setFormData({
                      ...formData,
                      keywords: e.target.value.split(',').map((k) => k.trim()).filter(Boolean),
                    })
                  } 
                  placeholder="keyword1, keyword2, keyword3" 
                  className="w-full" 
                />
              </div>
            </div>
          </div>

          {/* Featured Image */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <h3 className="font-bold text-[#111827] dark:text-white mb-4">Featured Image</h3>
            <Input 
              value={formData.featuredImage} 
              onChange={(e) => setFormData({ ...formData, featuredImage: e.target.value })} 
              placeholder="Image URL" 
              className="w-full" 
            />
            {formData.featuredImage && (
              <div className="mt-4">
                <img 
                  src={formData.featuredImage} 
                  alt="Preview" 
                  className="w-full h-48 object-cover rounded-lg" 
                />
              </div>
            )}
          </div>
        </div>
      </form>
    </div>
  );
}