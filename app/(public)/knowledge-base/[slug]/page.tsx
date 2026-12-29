import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ds';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Metadata } from 'next';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  try {
    const { slug } = await params;
    const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blog/posts/${slug}`, { cache: 'no-store' });
    if (!res.ok) return {};
    const data = await res.json();
    const post = data.post;
    return {
      title: post.seoTitle || `${post.title} | TaapHire`,
      description: post.seoDescription || post.excerpt,
      keywords: post.keywords,
      openGraph: {
        title: post.seoTitle || post.title,
        description: post.seoDescription || post.excerpt,
        images: post.featuredImage ? [post.featuredImage] : [],
        type: 'article',
        publishedTime: post.publishedAt,
        authors: [post.authorName],
      },
    };
  } catch {
    return {};
  }
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const res = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blog/posts/${slug}`, { cache: 'no-store' });
  if (!res.ok) notFound();
  const data = await res.json();
  const post = data.post;
  const relatedPosts = data.relatedPosts || [];

  return (
    <main className="min-h-screen bg-surface">
      <Navbar />

      <article className="px-6 pb-16 pt-28 sm:pt-32">
        <div className="mx-auto max-w-3xl">
          <nav className="mb-8 flex flex-wrap items-center gap-2 text-sm text-ink-muted" aria-label="Breadcrumb">
            <Link href="/" className="hover:text-brand">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/knowledge-base" className="hover:text-brand">Knowledge base</Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{post.title}</span>
          </nav>

          {post.category ? <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">{post.category.name}</p> : null}
          <h1 className="mt-3 text-4xl font-display font-bold tracking-tight text-ink sm:text-5xl">{post.title}</h1>
          <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-ink-muted">
            {post.authorName ? <span>By {post.authorName}</span> : null}
            <span>{new Date(post.publishedAt).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
            <span>{post.readTime} min read</span>
            <span>{post.views} views</span>
          </div>

          {post.featuredImage ? (
            <img src={post.featuredImage} alt={post.title} className="mt-8 w-full rounded-3xl border border-line object-cover" />
          ) : null}

          <div className="prose prose-slate dark:prose-invert mt-10 max-w-none prose-headings:font-display prose-a:text-brand">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{post.content}</ReactMarkdown>
          </div>

          {post.tags?.length ? (
            <div className="mt-10 flex flex-wrap gap-2 border-t border-line pt-6">
              {post.tags.map((t: { tag: { id: string; name: string } }) => (
                <span key={t.tag.id} className="rounded-full border border-line bg-page px-3 py-1 text-xs font-medium text-ink-muted">#{t.tag.name}</span>
              ))}
            </div>
          ) : null}

          <div className="mt-12 rounded-3xl border border-line bg-page p-8 text-center shadow-sm">
            <h2 className="text-2xl font-display font-bold tracking-tight text-ink">Ready to hire across borders?</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-ink-muted">TaapHire helps you hire, onboard, and pay talent compliantly in one workflow.</p>
            <div className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href="/employer/signup"><Button>Create employer account</Button></Link>
              <Link href="/contact"><Button variant="secondary">Talk to our team</Button></Link>
            </div>
          </div>
        </div>
      </article>

      {relatedPosts.length > 0 ? (
        <section className="border-t border-line bg-page px-6 py-16">
          <div className="mx-auto max-w-6xl">
            <h2 className="text-2xl font-display font-bold tracking-tight text-ink">Related articles</h2>
            <div className="mt-8 grid gap-6 md:grid-cols-3">
              {relatedPosts.map((p: { id: string; slug: string; title: string; excerpt?: string; featuredImage?: string; category?: { name: string } }) => (
                <Link key={p.id} href={`/knowledge-base/${p.slug}`} className="rounded-2xl border border-line bg-surface p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-brand/30">
                  {p.featuredImage ? <img src={p.featuredImage} alt={p.title} className="h-40 w-full rounded-xl border border-line object-cover" /> : <div className="h-40 w-full rounded-xl border border-line bg-surface-subtle" />}
                  <p className="mt-4 text-xs font-medium text-brand">{p.category?.name || 'Guide'}</p>
                  <h3 className="mt-2 text-base font-semibold text-ink">{p.title}</h3>
                  {p.excerpt ? <p className="mt-2 line-clamp-2 text-sm leading-7 text-ink-muted">{p.excerpt}</p> : null}
                </Link>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}
