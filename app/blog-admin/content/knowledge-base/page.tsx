'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea'; // Assuming you have this, or use standard textarea

interface Analytics {
  totalPosts: number;
  publishedPosts: number;
  draftPosts: number;
  scheduledPosts: number;
  archivedPosts: number;
  totalViews: number;
  mostViewedPosts: any[];
  recentPosts: any[];
  viewsByCategory: any[];
}

interface Post {
  id: string;
  title: string;
  slug: string;
  status: string;
  authorName: string;
  views: number;
  publishedAt: string;
  updatedAt: string;
  category?: { name: string };
}

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  _count: { posts: number };
}

export default function BlogDashboard() {
  const [activeTab, setActiveTab] = useState<'articles' | 'categories'>('articles');
  
  // Article States
  const [analytics, setAnalytics] = useState<Analytics | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  // Category States
  const [categories, setCategories] = useState<Category[]>([]);
  const [isAddingCategory, setIsAddingCategory] = useState(false);
  const [newCategory, setNewCategory] = useState({ name: '', description: '', icon: '📄', color: '#0D9488' });

  // ✅ Helper to get auth headers
    // ✅ Add the explicit return type here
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
    if (activeTab === 'articles') {
      fetchArticles();
    } else {
      fetchCategories();
    }
  }, [activeTab, filter, search]);

  const fetchArticles = async () => {
    setIsLoading(true);
    try {
      const headers = getAuthHeaders();
      const [analyticsRes, postsRes] = await Promise.all([
        fetch('/api/admin/blog/analytics', { headers }),
        fetch(`/api/admin/blog/posts?status=${filter === 'all' ? '' : filter}&search=${search}`, { headers }),
      ]);

      if (analyticsRes.status === 401 || postsRes.status === 401) {
        console.error('Session expired.');
        return; 
      }

      const analyticsData = await analyticsRes.json();
      const postsData = await postsRes.json();

      setAnalytics(analyticsData);
      setPosts(postsData.posts || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    setIsLoading(true);
    try {
      const headers = getAuthHeaders();
      const res = await fetch('/api/admin/blog/categories', { headers });
      if (res.ok) {
        const data = await res.json();
        setCategories(data);
      }
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = getAuthHeaders();
      const res = await fetch('/api/admin/blog/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...headers },
        body: JSON.stringify(newCategory),
      });

      if (res.ok) {
        setNewCategory({ name: '', description: '', icon: '📄', color: '#0D9488' });
        setIsAddingCategory(false);
        fetchCategories(); // Refresh list
      } else {
        alert('Failed to add category');
      }
    } catch (error) {
      console.error('Error adding category:', error);
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'PUBLISHED': return 'success';
      case 'DRAFT': return 'outline';
      case 'SCHEDULED': return 'warning';
      case 'ARCHIVED': return 'secondary';
      default: return 'default';
    }
  };

  if (isLoading && activeTab === 'articles' && !analytics) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0D9488]"></div>
      </div>
    );
  }

  return (
    <div className="px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header & Tabs */}
      {/* Header & Tabs */}
<div className="mb-6 sm:mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
  <div>
    <h1 className="text-2xl sm:text-3xl font-bold text-[#111827] dark:text-white">
      Welcome to TaapHire Blog CMS📚
    </h1>
    <p className="text-[#6B7280] dark:text-gray-400 mt-2">
      Manage articles, categories, and track performance
    </p>
  </div>
  
  <div className="flex items-center gap-3">
    {/* View Live Blog / Knowledge Base Button */}
    <Link href="/knowledge-base" target="_blank" rel="noopener noreferrer">
      <Button variant="outline" className="border-gray-300 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800">
        View Live Blog ↗
      </Button>
    </Link>

    {/* Tab Switcher */}
    <div className="bg-gray-100 dark:bg-gray-800 p-1 rounded-lg flex">
      <button
        onClick={() => setActiveTab('articles')}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          activeTab === 'articles' ? 'bg-white dark:bg-gray-700 text-[#111827] dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        Articles
      </button>
      <button
        onClick={() => setActiveTab('categories')}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-colors ${
          activeTab === 'categories' ? 'bg-white dark:bg-gray-700 text-[#111827] dark:text-white shadow-sm' : 'text-gray-500 hover:text-gray-700'
        }`}
      >
        Categories
      </button>
    </div>

    {/* Always visible + New Article Button */}
    <Link href="/blog-admin/content/knowledge-base/new">
      <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
        + New Article
      </Button>
    </Link>
  </div>
</div>     
{/* ================= ARTICLES TAB ================= */}
      {activeTab === 'articles' && (
        <>
          {/* Stats */}
          {analytics && (
            <div className="grid grid-cols-2 lg:grid-cols-6 gap-4 mb-8">
              <StatCard label="Total Posts" value={analytics.totalPosts} color="bg-[#0D9488]" />
              <StatCard label="Published" value={analytics.publishedPosts} color="bg-green-500" />
              <StatCard label="Drafts" value={analytics.draftPosts} color="bg-gray-500" />
              <StatCard label="Scheduled" value={analytics.scheduledPosts} color="bg-blue-500" />
              <StatCard label="Archived" value={analytics.archivedPosts} color="bg-yellow-500" />
              <StatCard label="Total Views" value={analytics.totalViews} color="bg-purple-500" />
            </div>
          )}

          {/* Filters */}
          <div className="mb-6 flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search articles..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex gap-2 flex-wrap">
              {['all', 'PUBLISHED', 'DRAFT', 'SCHEDULED', 'ARCHIVED'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    filter === status
                      ? 'bg-[#0D9488] text-white'
                      : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1).toLowerCase()}
                </button>
              ))}
            </div>
          </div>

          {/* Posts Table */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-900">
                  <tr>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Title</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Status</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] hidden md:table-cell">Author</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] hidden lg:table-cell">Category</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Views</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] hidden xl:table-cell">Published</th>
                    <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                  {posts.map((post) => (
                    <tr key={post.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                      <td className="py-3 px-4">
                        <div>
                          <div className="font-medium text-[#111827] dark:text-white">{post.title}</div>
                          <div className="text-sm text-[#6B7280]">{post.slug}</div>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant={getStatusVariant(post.status)} size="sm">
                          {post.status}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-sm text-[#374151] dark:text-gray-300 hidden md:table-cell">
                        {post.authorName}
                      </td>
                      <td className="py-3 px-4 text-sm text-[#374151] dark:text-gray-300 hidden lg:table-cell">
                        {post.category?.name || 'Uncategorized'}
                      </td>
                      <td className="py-3 px-4 text-sm text-[#374151] dark:text-gray-300">
                        {post.views}
                      </td>
                      <td className="py-3 px-4 text-sm text-[#6B7280] hidden xl:table-cell">
                        {post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : '-'}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex gap-2">
                          <Link href={`/blog-admin/content/knowledge-base/edit/${post.id}`} className="text-[#0D9488] hover:text-[#0F766E] text-sm font-medium">
                            Edit
                          </Link>
                          {post.status === 'PUBLISHED' && (
                            <Link href={`/knowledge-base/${post.slug}`} target="_blank" className="text-blue-600 hover:text-blue-700 text-sm font-medium">
                              View
                            </Link>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {posts.length === 0 && (
              <div className="text-center py-12 text-[#6B7280]">No articles found</div>
            )}
          </div>

          {/* Most Viewed */}
          {analytics && analytics.mostViewedPosts.length > 0 && (
            <div className="mt-8 bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
              <h2 className="text-lg font-bold text-[#111827] dark:text-white mb-4">Most Viewed Articles</h2>
              <div className="space-y-3">
                {analytics.mostViewedPosts.map((post, index) => (
                  <div key={post.id} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-800 last:border-0">
                    <div className="flex items-center gap-3">
                      <span className="text-2xl font-bold text-[#0D9488]">#{index + 1}</span>
                      <div>
                        <div className="font-medium text-[#111827] dark:text-white">{post.title}</div>
                        <div className="text-sm text-[#6B7280]">{post.views} views</div>
                      </div>
                    </div>
                    <Link href={`/knowledge-base/${post.slug}`} target="_blank" className="text-[#0D9488] hover:underline text-sm">
                      View →
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* ================= CATEGORIES TAB ================= */}
      {activeTab === 'categories' && (
        <div className="space-y-6">
          {/* Add Category Form */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-[#111827] dark:text-white">Add New Category</h2>
              <Button 
                variant="outline" 
                onClick={() => setIsAddingCategory(!isAddingCategory)}
                className="text-sm"
              >
                {isAddingCategory ? 'Hide Form' : '+ Add Category'}
              </Button>
            </div>

            {isAddingCategory && (
              <form onSubmit={handleAddCategory} className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Category Name *</label>
                  <Input
                    required
                    value={newCategory.name}
                    onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
                    placeholder="e.g. Remote Work"
                    className="w-full"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Icon (Emoji)</label>
                  <Input
                    value={newCategory.icon}
                    onChange={(e) => setNewCategory({ ...newCategory, icon: e.target.value })}
                    placeholder=""
                    className="w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Color (Hex)</label>
                  <div className="flex gap-2">
                    <input
                      type="color"
                      value={newCategory.color}
                      onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                      className="h-10 w-10 rounded border border-gray-300 dark:border-gray-700 bg-transparent"
                    />
                    <Input
                      value={newCategory.color}
                      onChange={(e) => setNewCategory({ ...newCategory, color: e.target.value })}
                      placeholder="#0D9488"
                      className="flex-1"
                    />
                  </div>
                </div>

                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-[#374151] dark:text-gray-300 mb-1">Description</label>
                  <Textarea
                    value={newCategory.description}
                    onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
                    placeholder="Brief description of this category..."
                    rows={2}
                    className="w-full"
                  />
                </div>

                <div className="md:col-span-2 flex justify-end">
                  <Button type="submit" className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
                    Save Category
                  </Button>
                </div>
              </form>
            )}
          </div>

          {/* Categories List */}
          <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 overflow-hidden">
            <div className="p-4 border-b border-gray-200 dark:border-gray-800">
              <h2 className="text-lg font-bold text-[#111827] dark:text-white">Existing Categories ({categories.length})</h2>
            </div>
            
            {categories.length === 0 ? (
              <div className="text-center py-12 text-[#6B7280]">No categories found. Add one above!</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 dark:bg-gray-900">
                    <tr>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Icon</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Name</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] hidden md:table-cell">Slug</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280] hidden lg:table-cell">Description</th>
                      <th className="text-left py-3 px-4 text-sm font-medium text-[#6B7280]">Posts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-800">
                    {categories.map((cat) => (
                      <tr key={cat.id} className="hover:bg-gray-50 dark:hover:bg-gray-900">
                        <td className="py-3 px-4 text-2xl">{cat.icon || ''}</td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-[#111827] dark:text-white flex items-center gap-2">
                            {cat.name}
                            {cat.color && <span className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }}></span>}
                          </div>
                        </td>
                        <td className="py-3 px-4 text-sm text-[#6B7280] hidden md:table-cell font-mono">{cat.slug}</td>
                        <td className="py-3 px-4 text-sm text-[#374151] dark:text-gray-300 hidden lg:table-cell line-clamp-1">
                          {cat.description || '-'}
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant="outline" size="sm">
                            {cat._count?.posts || 0} posts
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, color }: { label: string; value: number; color: string }) {
  return (
    <div className="bg-white dark:bg-[#111827] rounded-xl border border-gray-200 dark:border-gray-800 p-4">
      <div className={`w-10 h-10 ${color} rounded-lg flex items-center justify-center text-white mb-3`}>
        <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      </div>
      <div className="text-2xl font-bold text-[#111827] dark:text-white">{value}</div>
      <div className="text-sm text-[#6B7280] dark:text-gray-400">{label}</div>
    </div>
  );
}