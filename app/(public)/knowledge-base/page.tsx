'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ds';
import { Search } from 'lucide-react';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string;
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
}

export default function KnowledgeBasePage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'popular' | 'oldest'>('newest');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const fetchData = async () => {
      setIsLoading(true);
      try {
        const params = new URLSearchParams();
        if (selectedCategory) params.append('category', selectedCategory);
        params.append('sortBy', sortBy);
        params.append('limit', '50');
        const res = await fetch(`/api/blog/posts?${params}`);
        const data = await res.json();
        if (cancelled) return;
        setPosts(data.posts || []);
        if (data.categories) setCategories(data.categories);
      } catch (error) {
        console.error('Error fetching posts:', error);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };
    void fetchData();
    return () => { cancelled = true; };
  }, [selectedCategory, sortBy]);

  const filteredPosts = posts.filter((post) =>
    post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    post.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <main className="min-h-screen bg-surface">
      <Navbar />

      <section className="px-6 pb-10 pt-28 sm:pt-32">
        <div className="mx-auto max-w-6xl">
          <div className="max-w-3xl">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Knowledge base</p>
            <h1 className="mt-4 text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl">Guides for hiring and working across borders.</h1>
            <p className="mt-5 text-lg leading-8 text-ink-muted">Practical resources on hiring, compliance, payroll, and building distributed teams with TaapHire.</p>
          </div>

          <div className="mt-8 grid gap-4 rounded-2xl border border-line bg-page p-4 shadow-sm md:grid-cols-[1fr_auto] md:items-end">
            <div className="relative">
              <label htmlFor="kb-search" className="mb-1.5 block text-sm font-medium text-ink">Search articles</label>
              <Search className="pointer-events-none absolute left-3 top-[42px] h-4 w-4 text-ink-subtle" aria-hidden="true" />
              <input
                id="kb-search"
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by topic or keyword"
                className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface py-2.5 pl-10 pr-3.5 text-sm text-ink placeholder:text-ink-subtle hover:border-ink-subtle"
              />
            </div>
            <div>
              <label htmlFor="kb-sort" className="mb-1.5 block text-sm font-medium text-ink">Sort by</label>
              <select id="kb-sort" value={sortBy} onChange={(e) => setSortBy(e.target.value as 'newest' | 'popular' | 'oldest')} className="min-h-[44px] w-full rounded-control border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink hover:border-ink-subtle md:w-48">
                <option value="newest">Newest</option>
                <option value="popular">Most popular</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>
        </div>
      </section>

      <section className="px-6 pb-16">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="h-fit rounded-2xl border border-line bg-page p-5 shadow-sm">
            <h2 className="text-sm font-semibold text-ink">Categories</h2>
            <div className="mt-4 space-y-2">
              <button type="button" onClick={() => setSelectedCategory(null)} className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${selectedCategory === null ? 'bg-brand-soft/50 text-brand font-medium' : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'}`}>
                All articles <span className="text-ink-subtle">({posts.length})</span>
              </button>
              {categories.map((cat) => (
                <button key={cat.id} type="button" onClick={() => setSelectedCategory(cat.slug)} className={`w-full rounded-xl px-3 py-2 text-left text-sm transition-colors ${selectedCategory === cat.slug ? 'bg-brand-soft/50 text-brand font-medium' : 'text-ink-muted hover:bg-surface-subtle hover:text-ink'}`}>
                  {cat.name} <span className="text-ink-subtle">({cat._count.posts})</span>
                </button>
              ))}
            </div>
          </aside>

          <div>
            {isLoading ? (
              <div className="grid gap-6 sm:grid-cols-2">
                {[...Array(4)].map((_, i) => <div key={i} className="h-64 animate-pulse rounded-2xl border border-line bg-page" />)}
              </div>
            ) : filteredPosts.length === 0 ? (
              <div className="rounded-2xl border border-line bg-page p-10 text-center shadow-sm">
                <h3 className="text-lg font-semibold text-ink">No articles found</h3>
                <p className="mt-2 text-sm leading-7 text-ink-muted">Try a different search or category.</p>
                <div className="mt-5"><Button variant="secondary" onClick={() => { setSearchQuery(''); setSelectedCategory(null); }}>Clear filters</Button></div>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2">
                {filteredPosts.map((post) => (
                  <Link key={post.id} href={`/knowledge-base/${post.slug}`} className="group rounded-2xl border border-line bg-page p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/30">
                    {post.featuredImage ? (
                      <img src={post.featuredImage} alt={post.title} className="h-44 w-full rounded-xl border border-line object-cover" />
                    ) : (
                      <div className="flex h-44 w-full items-center justify-center rounded-xl border border-line bg-surface-subtle text-sm text-ink-subtle">TaapHire guide</div>
                    )}
                    <div className="mt-4 flex items-center gap-3 text-xs text-ink-subtle">
                      {post.category ? <span className="font-medium text-brand">{post.category.name}</span> : <span>Guide</span>}
                      <span>•</span>
                      <span>{post.readTime} min read</span>
                    </div>
                    <h3 className="mt-3 text-lg font-semibold tracking-tight text-ink group-hover:text-brand">{post.title}</h3>
                    {post.excerpt ? <p className="mt-2 line-clamp-3 text-sm leading-7 text-ink-muted">{post.excerpt}</p> : null}
                    <p className="mt-4 text-xs text-ink-subtle">{new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</p>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
