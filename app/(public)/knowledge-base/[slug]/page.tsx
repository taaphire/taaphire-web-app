import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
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
    const res = await fetch(
      `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blog/posts/${slug}`,
      { cache: 'no-store' }
    );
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

export default async function ArticlePage({ params }: Props) {
  const { slug } = await params;

  const res = await fetch(
    `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/blog/posts/${slug}`,
    { cache: 'no-store' }
  );

  if (!res.ok) {
    notFound();
  }

  const data = await res.json();
  const { post, relatedPosts } = data;

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-gray-50 dark:from-[#111827] dark:to-[#0B1121]">
      <Navbar audience="talent" />

      <article className="pt-32 pb-20">
        {/* Hero Section */}
        <div className="px-6 mb-12">
          <div className="max-w-5xl mx-auto">
            <Link
              href="/knowledge-base"
              className="inline-flex items-center gap-2 text-[#0D9488] hover:text-[#0F766E] font-medium mb-6 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              Back to Knowledge Base
            </Link>

            {post.category && (
              <span className="inline-block px-4 py-1.5 bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] rounded-full text-sm font-semibold mb-6">
                {post.category.name}
              </span>
            )}

            <h1 className="text-4xl md:text-6xl font-display font-bold text-[#111827] dark:text-white mb-8 leading-tight">
              {post.title}
            </h1>

            <div className="flex flex-wrap items-center gap-6 text-[#6B7280] dark:text-gray-400 mb-10 pb-10 border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-[#0D9488] to-[#0F766E] rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {post.authorName.charAt(0)}
                </div>
                <div>
                  <div className="font-semibold text-[#111827] dark:text-white">{post.authorName}</div>
                  <div className="text-sm">Author</div>
                </div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-gray-300 dark:bg-gray-700"></div>
              <div>
                <div className="font-semibold text-[#111827] dark:text-white">
                  {new Date(post.publishedAt).toLocaleDateString('en-US', {
                    month: 'long',
                    day: 'numeric',
                    year: 'numeric',
                  })}
                </div>
                <div className="text-sm">Published</div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-gray-300 dark:bg-gray-700"></div>
              <div>
                <div className="font-semibold text-[#111827] dark:text-white">{post.readTime} min read</div>
                <div className="text-sm">Reading time</div>
              </div>
              <div className="hidden sm:block w-px h-12 bg-gray-300 dark:bg-gray-700"></div>
              <div>
                <div className="font-semibold text-[#111827] dark:text-white">{post.views.toLocaleString()}</div>
                <div className="text-sm">Views</div>
              </div>
            </div>

            {post.featuredImage && (
              <div className="relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl mb-12">
                <img
                  src={post.featuredImage}
                  alt={post.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="px-6">
          <div className="max-w-4xl mx-auto">
            <div className="prose prose-lg dark:prose-invert prose-headings:font-display prose-headings:font-bold prose-headings:text-[#111827] dark:prose-headings:text-white prose-p:text-[#374151] dark:prose-p:text-gray-300 prose-a:text-[#0D9488] hover:prose-a:text-[#0F766E] prose-img:rounded-xl prose-img:shadow-lg">
              <ReactMarkdown remarkPlugins={[remarkGfm]} components={{
                h1: ({node, ...props}) => <h1 className="text-4xl font-bold mt-12 mb-6 text-[#111827] dark:text-white" {...props} />,
                h2: ({node, ...props}) => <h2 className="text-3xl font-bold mt-10 mb-5 text-[#111827] dark:text-white" {...props} />,
                h3: ({node, ...props}) => <h3 className="text-2xl font-bold mt-8 mb-4 text-[#111827] dark:text-white" {...props} />,
                p: ({node, ...props}) => <p className="text-lg leading-relaxed mb-6 text-[#374151] dark:text-gray-300" {...props} />,
                ul: ({node, ...props}) => <ul className="list-disc list-inside mb-6 space-y-2 text-[#374151] dark:text-gray-300" {...props} />,
                ol: ({node, ...props}) => <ol className="list-decimal list-inside mb-6 space-y-2 text-[#374151] dark:text-gray-300" {...props} />,
                li: ({node, ...props}) => <li className="pl-2" {...props} />,
                blockquote: ({node, ...props}) => <blockquote className="border-l-4 border-[#0D9488] pl-6 italic my-8 text-xl text-[#6B7280] dark:text-gray-400" {...props} />,
                code: ({node, inline, ...props}: any) => 
                  inline ? (
                    <code className="bg-gray-100 dark:bg-gray-800 px-2 py-1 rounded text-sm font-mono text-[#111827] dark:text-white" {...props} />
                  ) : (
                    <code className="block bg-gray-900 text-gray-100 p-6 rounded-xl my-6 overflow-x-auto font-mono text-sm" {...props} />
                  ),
                img: ({node, ...props}) => (
                  <img className="w-full h-auto rounded-xl shadow-lg my-8" {...props} />
                ),
                a: ({node, ...props}) => (
                  <a className="text-[#0D9488] hover:text-[#0F766E] underline font-medium" {...props} />
                ),
              }}>
                {post.content}
              </ReactMarkdown>
            </div>

            {/* Tags */}
            {post.tags && post.tags.length > 0 && (
              <div className="mt-16 pt-8 border-t border-gray-200 dark:border-gray-800">
                <div className="flex flex-wrap gap-3">
                  {post.tags.map((tag: any) => (
                    <span
                      key={tag.id}
                      className="px-4 py-2 bg-[#F3F4F6] dark:bg-gray-800 text-[#374151] dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-[#CCFBF1] dark:hover:bg-[#0D9488]/20 transition-colors cursor-pointer"
                    >
                      #{tag.name}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* CTA */}
            <div className="mt-16 bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 rounded-2xl p-10 text-center border border-[#0D9488]/20">
              <h3 className="text-3xl font-display font-bold text-[#111827] dark:text-white mb-4">
                Looking to hire African talent?
              </h3>
              <p className="text-[#374151] dark:text-gray-400 mb-8 text-lg max-w-2xl mx-auto">
                Connect with verified professionals ready to help your business grow.
              </p>
              <Link href="/signup">
                <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white px-8 py-6 text-lg font-semibold">
                  Get Started →
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Related Articles */}
        {relatedPosts && relatedPosts.length > 0 && (
          <div className="px-6 mt-24">
            <div className="max-w-6xl mx-auto">
              <h2 className="text-4xl font-display font-bold text-[#111827] dark:text-white mb-12 text-center">
                Related Articles
              </h2>
              <div className="grid md:grid-cols-3 gap-8">
                {relatedPosts.map((relatedPost: any) => (
                  <Link
                    key={relatedPost.id}
                    href={`/knowledge-base/${relatedPost.slug}`}
                    className="group bg-white dark:bg-[#111827] border border-gray-200 dark:border-gray-800 rounded-2xl overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-2"
                  >
                    {relatedPost.featuredImage ? (
                      <div className="h-56 overflow-hidden">
                        <img
                          src={relatedPost.featuredImage}
                          alt={relatedPost.title}
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                        />
                      </div>
                    ) : (
                      <div className="h-56 bg-gradient-to-br from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827]/50 flex items-center justify-center">
                        <svg className="w-16 h-16 text-[#0D9488]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                      </div>
                    )}
                    <div className="p-6">
                      {relatedPost.category && (
                        <span className="text-xs font-semibold text-[#0D9488] uppercase tracking-wider">
                          {relatedPost.category.name}
                        </span>
                      )}
                      <h3 className="text-xl font-display font-bold text-[#111827] dark:text-white mt-2 mb-3 group-hover:text-[#0D9488] transition-colors line-clamp-2">
                        {relatedPost.title}
                      </h3>
                      <p className="text-[#6B7280] dark:text-gray-400 text-sm line-clamp-3 mb-4">
                        {relatedPost.excerpt}
                      </p>
                      <div className="flex items-center justify-between text-sm text-[#6B7280] dark:text-gray-400">
                        <span>{relatedPost.readTime} min read</span>
                        <span>{new Date(relatedPost.publishedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        )}
      </article>

      <Footer />
    </main>
  );
}