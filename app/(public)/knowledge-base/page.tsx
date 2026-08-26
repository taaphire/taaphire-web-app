'use client';

import { useState, useEffect } from 'react';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
  icon?: string;
  color?: string;
  _count: { posts: number };
}

interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  featuredImage?: string;
  readTime: number;
  publishedAt: string;
  views: number;
  category?: { name: string; slug: string };
  tags?: any[];
}

export default function KnowledgeBasePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'oldest'>('newest');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [selectedCategory, sortBy]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [categoriesRes, postsRes] = await Promise.all([
        fetch('/api/admin/blog/categories'),
        fetch(`/api/blog/posts?limit=100${selectedCategory ? `&category=${selectedCategory}` : ''}`),
      ]);

      const categoriesData = await categoriesRes.json();
      const postsData = await postsRes.json();

      setCategories(Array.isArray(categoriesData) ? categoriesData : []);
      
      let filteredPosts = Array.isArray(postsData.posts) ? postsData.posts : [];
      
      if (searchQuery) {
        filteredPosts = filteredPosts.filter((post: Post) =>
          post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
          post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      // Sort posts
      filteredPosts.sort((a: Post, b: Post) => {
        if (sortBy === 'newest') return new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
        if (sortBy === 'oldest') return new Date(a.publishedAt).getTime() - new Date(b.publishedAt).getTime();
        if (sortBy === 'popular') return b.views - a.views;
        return 0;
      });

      setPosts(filteredPosts);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const featuredPosts = posts.slice(0, 3);
  const latestPosts = posts.slice(0, 6);

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-[#111827] dark:to-[#0B1121]">
      <Navbar audience="talent" />

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-[#CCFBF1] dark:bg-[#0D9488]/10 border border-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] text-sm font-medium mb-6">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9 4.804A7.968 7.968 0 005.5 4c-1.255 0-2.443.29-3.5.804v10A7.969 7.969 0 015.5 14c1.669 0 3.218.51 4.5 1.385A7.962 7.962 0 0114.5 14c1.255 0 2.443.29 3.5.804v-10A7.968 7.968 0 0014.5 4c-1.255 0-2.443.29-3.5.804V12l-2.5-2.5-2.5 2.5V4.804z" />
              </svg>
              Knowledge Base
            </div>
            <h1 className="text-5xl md:text-6xl font-display font-bold text-[#111827] dark:text-white mb-6">
              Resources & Guides
            </h1>
            <p className="text-xl text-[#374151] dark:text-gray-400 max-w-3xl mx-auto">
              Resources, guides, and templates to help you succeed in remote work — whether you're talent or hiring.
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-12 space-y-6">
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <Input
                  placeholder="Search articles..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-12 pr-4 py-4 text-lg bg-white dark:bg-[#111827] border-gray-300 dark:border-gray-700 rounded-2xl shadow-lg focus:ring-2 focus:ring-[#0D9488]/20"
                />
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
            </div>

            {/* Category Filters */}
            <div className="flex flex-wrap justify-center gap-3">
              <button
                onClick={() => setSelectedCategory(null)}
                className={`px-6 py-3 rounded-full font-medium transition-all ${
                  selectedCategory === null
                    ? 'bg-[#0D9488] text-white shadow-lg'
                    : 'bg-white dark:bg-[#111827] text-[#374151] dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:border-[#0D9488] dark:hover:border-[#0D9488]'
                }`}
              >
                All Articles
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setSelectedCategory(cat.slug)}
                  className={`px-6 py-3 rounded-full font-medium transition-all flex items-center gap-2 ${
                    selectedCategory === cat.slug
                      ? 'bg-[#0D9488] text-white shadow-lg'
                      : 'bg-white dark:bg-[#111827] text-[#374151] dark:text-gray-300 border border-gray-300 dark:border-gray-700 hover:border-[#0D9488] dark:hover:border-[#0D9488]'
                  }`}
                >
                  {cat.icon && <span>{cat.icon}</span>}
                  {cat.name}
                  <span className="text-xs opacity-75">({cat._count.posts})</span>
                </button>
              ))}
            </div>

            {/* Sort Options */}
            <div className="flex justify-center gap-2">
              <button
                onClick={() => setSortBy('newest')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'newest'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488]'
                }`}
              >
                Newest First
              </button>
              <button
                onClick={() => setSortBy('popular')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'popular'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488]'
                }`}
              >
                Most Popular
              </button>
              <button
                onClick={() => setSortBy('oldest')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  sortBy === 'oldest'
                    ? 'bg-[#0D9488] text-white'
                    : 'text-[#6B7280] dark:text-gray-400 hover:text-[#0D9488]'
                }`}
              >
                Oldest First
              </button>
            </div>
          </div>

          {/* Categories Grid */}
          {!selectedCategory && !searchQuery && (
            <div className="mb-20">
              {/* <h2 className="text-3xl font-display font-bold text-[#111827] dark:text-white mb-8 text-center">
                Browse by Category
              </h2> */}
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {categories.map((category) => (
                  <Link
                    key={category.id}
                    href={`/knowledge-base?category=${category.slug}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setSelectedCategory(category.slug);
                    }}
                    className="group block"
                  >
                    <div 
                      className="bg-white dark:bg-[#111827] border-2 border-gray-200 dark:border-gray-800 rounded-2xl p-6 hover:border-[#0D9488] dark:hover:border-[#0D9488] transition-all hover:shadow-xl hover:-translate-y-1 h-full"
                      style={{ borderColor: category.color ? `${category.color}30` : undefined }}
                    >
                      <div className="text-5xl mb-4">{category.icon || '📄'}</div>
                      <h3 className="text-2xl font-display font-bold text-[#111827] dark:text-white mb-2 group-hover:text-[#0D9488] transition-colors">
                        {category.name}
                      </h3>
                      <p className="text-[#6B7280] dark:text-gray-400 mb-4">
                        {category.description || `${category._count.posts} articles`}
                      </p>
                      <div className="flex items-center text-[#0D9488] font-medium">
                        View articles
                        <svg className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 8l4 4m0 0l-4 4m4-4H3" />
                        </svg>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Featured Posts */}
          {featuredPosts.length > 0 && !selectedCategory && (
            <div className="mb-20">
              <h2 className="text-3xl font-display font-bold text-[#111827] dark:text-white mb-8 text-center">
                Featured Articles
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                {featuredPosts.map((post, index) => (
                  <Link
                    key={post.id}
                    href={`/knowledge-base/${post.slug}`}
                    className={`group block ${index === 0 ? 'md:col-span-3' : ''}`}
                  >
                    <div className={`bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2 ${index === 0 ? 'flex flex-col md:flex-row' : ''}`}>
                      {post.featuredImage ? (
                        <div className={`${index === 0 ? 'md:w-1/2 h-64 md:h-96' : 'h-56'} overflow-hidden`}>
                          <img
                            src={post.featuredImage}
                            alt={post.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                        </div>
                      ) : (
                        <div className={`${index === 0 ? 'md:w-1/2 h-64 md:h-96' : 'h-56'} bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 flex items-center justify-center`}>
                          <svg className="w-16 h-16 text-[#0D9488]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                        </div>
                      )}
                      <div className={`${index === 0 ? 'md:w-1/2' : ''} p-6`}>
                        {post.category && (
                          <span className="inline-block px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] rounded-full text-xs font-semibold mb-3">
                            {post.category.name}
                          </span>
                        )}
                        <h3 className={`font-display font-bold text-[#111827] dark:text-white mb-3 group-hover:text-[#0D9488] transition-colors ${index === 0 ? 'text-3xl' : 'text-xl'}`}>
                          {post.title}
                        </h3>
                        <p className="text-[#6B7280] dark:text-gray-400 mb-4 line-clamp-3">
                          {post.excerpt}
                        </p>
                        <div className="flex items-center gap-4 text-sm text-[#6B7280] dark:text-gray-400">
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                            </svg>
                            {post.readTime} min read
                          </span>
                          <span className="flex items-center gap-1">
                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                            </svg>
                            {post.views.toLocaleString()} views
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* All Posts Grid */}
          <div>
            <h2 className="text-3xl font-display font-bold text-[#111827] dark:text-white mb-8 text-center">
              {selectedCategory ? 'Articles' : 'Latest Articles'}
            </h2>
            {isLoading ? (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[1, 2, 3].map((i) => (
                  <div key={i} className="bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl p-6 animate-pulse">
                    <div className="h-48 bg-gray-200 dark:bg-gray-800 rounded-xl mb-4"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded mb-2"></div>
                    <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded w-2/3"></div>
                  </div>
                ))}
              </div>
            ) : posts.length === 0 ? (
              <div className="text-center py-20">
                <svg className="w-16 h-16 text-gray-400 mx-auto mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p className="text-xl text-[#6B7280] dark:text-gray-400">No articles found</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {latestPosts.map((post) => (
                  <Link
                    key={post.id}
                    href={`/knowledge-base/${post.slug}`}
                    className="group block bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                  >
                    {post.featuredImage ? (
                      <div className="h-48 overflow-hidden">
                        <img
                          src={post.featuredImage}
                          alt={post.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-48 bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 flex items-center justify-center">
                        <svg className="w-16 h-16 text-[#0D9488]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="p-6">
                      {post.category && (
                        <span className="inline-block px-3 py-1 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] rounded-full text-xs font-semibold mb-3">
                          {post.category.name}
                        </span>
                      )}
                      <h3 className="text-xl font-display font-bold text-[#111827] dark:text-white mb-3 group-hover:text-[#0D9488] transition-colors line-clamp-2">
                        {post.title}
                      </h3>
                      <p className="text-[#6B7280] dark:text-gray-400 text-sm line-clamp-3 mb-4">
                        {post.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-sm text-[#6B7280] dark:text-gray-400">
                        <span>{post.readTime} min read</span>
                        <span>{new Date(post.publishedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* CTA Section */}
          <div className="mt-20 text-center bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 rounded-3xl p-16 border border-[#0D9488]/20">
            <h2 className="text-3xl md:text-4xl font-display font-bold text-[#111827] dark:text-white mb-6">
              Can't find what you're looking for?
            </h2>
            <p className="text-xl text-[#374151] dark:text-gray-400 mb-8 max-w-2xl mx-auto">
              Suggest a topic or request a custom guide for your specific needs.
            </p>
            <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-lg font-semibold">
              Suggest an Article
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}