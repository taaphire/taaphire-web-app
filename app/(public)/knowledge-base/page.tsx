import { Navbar } from '@/components/shared/navbar';
import { Footer } from '@/components/shared/footer';
import { Button } from '@/components/ui/button';
import Link from 'next/link';

const categories = [
  {
    title: 'Remote Work Insights',
    slug: 'remote-work',
    description: 'Best practices, trends, and tips for remote work success',
    icon: '🌐',
    articles: [
      {
        title: 'How to Work Remotely Effectively',
        slug: 'effective-remote-work',
        excerpt: 'Master the art of remote productivity',
        readTime: '5 min',
      },
      {
        title: 'Time Management for Remote Workers',
        slug: 'time-management',
        excerpt: 'Stay productive across time zones',
        readTime: '7 min',
      },
      {
        title: 'Building a Home Office Setup',
        slug: 'home-office',
        excerpt: 'Create your perfect workspace',
        readTime: '6 min',
      },
    ],
  },
  {
    title: 'Templates',
    slug: 'templates',
    description: 'Ready-to-use templates for contracts, proposals, and more',
    icon: '📄',
    articles: [
      {
        title: 'Freelance Contract Template',
        slug: 'contract-template',
        excerpt: 'Protect yourself with a solid contract',
        readTime: '3 min',
      },
      {
        title: 'Invoice Template',
        slug: 'invoice-template',
        excerpt: 'Get paid faster with professional invoices',
        readTime: '2 min',
      },
      {
        title: 'Proposal Template',
        slug: 'proposal-template',
        excerpt: 'Win more clients with better proposals',
        readTime: '4 min',
      },
    ],
  },
  {
    title: 'HR & Compliance',
    slug: 'hr-compliance',
    description: 'Navigate employment law, contracts, and compliance',
    icon: '⚖️',
    articles: [
      {
        title: 'Understanding Employment Contracts',
        slug: 'employment-contracts',
        excerpt: 'Know your rights and obligations',
        readTime: '8 min',
      },
      {
        title: 'Tax Obligations for Remote Workers',
        slug: 'tax-obligations',
        excerpt: 'Stay compliant with tax requirements',
        readTime: '10 min',
      },
      {
        title: 'Data Protection & Privacy',
        slug: 'data-protection',
        excerpt: 'GDPR and data security basics',
        readTime: '7 min',
      },
    ],
  },
  {
    title: 'Payroll & Payments',
    slug: 'payroll',
    description: 'Getting paid internationally, currencies, and payment methods',
    icon: '💳',
    articles: [
      {
        title: 'Receiving International Payments',
        slug: 'international-payments',
        excerpt: 'Best methods for cross-border payments',
        readTime: '6 min',
      },
      {
        title: 'Currency Exchange Guide',
        slug: 'currency-exchange',
        excerpt: 'Minimize fees on currency conversion',
        readTime: '5 min',
      },
      {
        title: 'Payment Platforms Compared',
        slug: 'payment-platforms',
        excerpt: 'Payoneer, Wise, Grey, and more',
        readTime: '8 min',
      },
    ],
  },
  {
    title: 'Insurance & Benefits',
    slug: 'insurance',
    description: 'Health insurance, retirement, and benefits for remote workers',
    icon: '🏥',
    articles: [
      {
        title: 'Health Insurance for Freelancers',
        slug: 'health-insurance',
        excerpt: 'Protect your health and income',
        readTime: '7 min',
      },
      {
        title: 'Retirement Planning',
        slug: 'retirement',
        excerpt: 'Save for the future as a freelancer',
        readTime: '6 min',
      },
      {
        title: 'Workers Compensation',
        slug: 'workers-comp',
        excerpt: 'Understanding your coverage',
        readTime: '5 min',
      },
    ],
  },
  {
    title: 'Career Development',
    slug: 'career',
    description:
      'Grow your skills, build your portfolio, advance your career',
    icon: '📈',
    articles: [
      {
        title: 'Building a Strong Portfolio',
        slug: 'portfolio-building',
        excerpt: 'Showcase your best work',
        readTime: '8 min',
      },
      {
        title: 'Negotiating Your Rate',
        slug: 'rate-negotiation',
        excerpt: "Get paid what you're worth",
        readTime: '6 min',
      },
      {
        title: 'Continuous Learning Resources',
        slug: 'learning-resources',
        excerpt: 'Stay ahead in your field',
        readTime: '5 min',
      },
    ],
  },
];

export default function KnowledgeBasePage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar audience="talent" />

      <section className="pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h1 className="text-5xl font-display font-bold text-[#111827] mb-6">
              Knowledge Base
            </h1>

            <p className="text-xl text-[#374151] max-w-3xl mx-auto">
              Resources, guides, and templates to help you succeed in remote
              work — whether you're talent or hiring.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {categories.map((category) => (
              <Link
                key={category.slug}
                href={`/knowledge-base/${category.slug}`}
                className="group block"
              >
                <div className="bg-[#F3F4F6] border border-gray-200 rounded-xl p-6 hover:border-[#0D9488]/50 transition-all hover:-translate-y-1 h-full">
                  <div className="text-4xl mb-4">{category.icon}</div>

                  <h3 className="text-xl font-display font-bold text-[#111827] mb-2 group-hover:text-[#0D9488] transition-colors">
                    {category.title}
                  </h3>

                  <p className="text-[#6B7280] text-sm mb-6">
                    {category.description}
                  </p>

                  <div className="space-y-3">
                    {category.articles.map((article) => (
                      <div
                        key={article.slug}
                        className="flex items-center justify-between text-sm"
                      >
                        <span className="text-[#374151]">
                          {article.title}
                        </span>

                        <span className="text-[#6B7280]">
                          {article.readTime}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>

          <div className="mt-16 text-center bg-[#F3F4F6] rounded-xl p-12 border border-gray-200">
            <h2 className="text-2xl font-display font-bold text-[#111827] mb-4">
              Can&apos;t find what you&apos;re looking for?
            </h2>

            <p className="text-[#374151] mb-6">
              Suggest a topic or request a custom guide for your specific needs.
            </p>

            <Button className="bg-[#0D9488] hover:bg-[#0F766E] text-white">
              Suggest an Article
            </Button>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}