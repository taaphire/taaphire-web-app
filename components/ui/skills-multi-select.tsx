'use client';

import { useState } from 'react';
import { cn } from '@/lib/utils';

interface SkillsMultiSelectProps {
  value: string[];
  onChange: (skills: string[]) => void;
  audience: 'talent' | 'hiring';
}

const skillsData = {
  'Software Engineering': [
    // Frontend
    'React', 'Next.js', 'Vue.js', 'Nuxt.js', 'Angular', 'Svelte', 'TypeScript', 'JavaScript (ES6+)',
    'HTML5', 'CSS3', 'Tailwind CSS', 'Bootstrap', 'Material-UI', 'Chakra UI', 'Shadcn/UI',
    'Redux', 'Zustand', 'MobX', 'Context API', 'Webpack', 'Vite', 'Turbopack',
    // Backend
    'Node.js', 'Python', 'Django', 'Flask', 'FastAPI', 'Laravel', 'NestJS', 'Express.js',
    'Ruby on Rails', 'Spring Boot', '.NET / C#', 'PHP', 'Go (Golang)', 'Rust', 'Java', 'Kotlin',
    'GraphQL', 'REST APIs', 'gRPC', 'Microservices', 'Serverless', 'WebSockets',
    // Mobile
    'Flutter', 'React Native', 'Swift', 'Kotlin (Android)', 'iOS Development', 'Android Development',
    'Expo', 'Ionic', 'Xamarin', 'SwiftUI', 'Jetpack Compose',
    // Full-Stack
    'MERN Stack', 'MEAN Stack', 'Jamstack', 'T3 Stack',
    // Database
    'PostgreSQL', 'MySQL', 'MongoDB', 'Redis', 'Firebase', 'Supabase', 'Prisma',
    'SQL', 'NoSQL', 'Database Design', 'Oracle', 'DynamoDB', 'Cassandra',
  ],
  'DevOps / Cloud & Platform Engineering': [
    'AWS', 'Azure', 'Google Cloud Platform (GCP)', 'Docker', 'Kubernetes', 'Terraform',
    'Ansible', 'Puppet', 'Chef', 'CI/CD', 'Jenkins', 'GitHub Actions', 'GitLab CI', 'CircleCI',
    'ArgoCD', 'Helm', 'Linux Administration', 'Infrastructure as Code (IaC)',
    'Site Reliability Engineering (SRE)', 'Nginx', 'Apache', 'Prometheus', 'Grafana',
    'Datadog', 'ELK Stack', 'Cloud Security', 'Networking', 'Bash / Shell Scripting',
    'Vagrant', 'Packer', 'Cloudflare', 'Load Balancing', 'Auto-scaling', 'Disaster Recovery',
  ],
  'AI / Machine Learning Engineering': [
    'Machine Learning', 'Deep Learning', 'Natural Language Processing (NLP)', 'Computer Vision',
    'TensorFlow', 'PyTorch', 'Data Engineering', 'MLOps', 'AI Product Development',
    'Large Language Models (LLMs)', 'GPT / LLM Integration', 'RAG (Retrieval-Augmented Generation)',
    'Vector Databases (Pinecone, Weaviate)', 'Prompt Engineering', 'Scikit-learn', 'Pandas', 'NumPy',
    'OpenCV', 'Hugging Face', 'LangChain', 'Reinforcement Learning', 'Generative AI',
    'AI Ethics', 'Model Deployment', 'Feature Engineering', 'Transfer Learning',
    'Speech Recognition', 'Recommendation Systems', 'Time Series Analysis',
  ],
  'Cybersecurity': [
    'Penetration Testing', 'Security Analysis', 'Incident Response', 'Cloud Security',
    'Network Security', 'Compliance & Governance', 'Ethical Hacking', 'SOC (Security Operations)',
    'SIEM', 'Cryptography', 'OWASP', 'Vulnerability Assessment', 'Digital Forensics',
    'Zero Trust Architecture', 'IAM (Identity & Access Management)', 'Risk Management',
    'Security Auditing', 'Malware Analysis', 'Threat Intelligence', 'Bug Bounty',
    'Application Security', 'Red Teaming', 'Cybersecurity Policy', 'ISO 27001', 'SOC 2',
  ],
  'Product Management': [
    'Product Strategy', 'Product Discovery', 'User Research', 'Roadmap Planning',
    'Agile / Scrum', 'Product Analytics', 'A/B Testing', 'User Stories', 'Product Vision',
    'Stakeholder Management', 'Market Research', 'Competitive Analysis', 'Product-Market Fit',
    'OKRs & KPIs', 'Product Lifecycle', 'Go-to-Market Strategy', 'Pricing Strategy',
    'Feature Prioritization', 'Product Ops', 'Growth Product Management', 'Technical Product Management',
    'Jira', 'Linear', 'ProductBoard', 'Amplitude', 'Mixpanel',
  ],
  'UX / UI Design': [
    'UI Design', 'UX Research', 'Figma', 'Adobe XD', 'Sketch', 'Product Design',
    'Design Systems', 'Prototyping', 'Webflow', 'Framer', 'Interaction Design', 'User Testing',
    'Wireframing', 'Information Architecture', 'Usability Testing', 'Accessibility (a11y / WCAG)',
    'Motion Design', 'Visual Design', 'Typography', 'Color Theory', 'User Flows',
    'Journey Mapping', 'Persona Development', 'Heuristic Evaluation', 'Responsive Design',
    'Mobile-First Design', 'Design Tokens', 'Storybook', 'InVision', 'Adobe Illustrator',
    'Adobe Photoshop', 'Canva', 'Principle', 'ProtoPie',
  ],
  'Data Analyst / Data Science': [
    'Data Analysis', 'Data Visualization', 'SQL', 'Python for Data', 'R Programming',
    'Tableau', 'Power BI', 'Statistical Modeling', 'Business Intelligence', 'Data Warehousing',
    'ETL / ELT', 'Matplotlib', 'Seaborn', 'Plotly', 'D3.js', 'Looker', 'Google Analytics',
    'BigQuery', 'Snowflake', 'Data Mining', 'Predictive Analytics', 'Data Storytelling',
    'Dashboard Design', 'KPI Development', 'Apache Spark', 'dbt', 'Airflow', 'Data Governance',
    'Data Quality', 'Analytics Engineering',
  ],
  'Sales & Business Development': [
    'Account Executive', 'Sales Development Representative (SDR)', 'B2B Sales', 'Enterprise Sales',
    'Sales Strategy', 'CRM Management', 'Pipeline Management', 'Negotiation', 'Lead Generation',
    'Cold Outreach', 'Sales Enablement', 'Revenue Operations', 'Quota Attainment', 'Deal Closing',
    'Relationship Management', 'Territory Planning', 'Sales Forecasting', 'Partnership Development',
    'Channel Sales', 'Inside Sales', 'Field Sales', 'Solution Selling', 'Consultative Selling',
    'Salesforce', 'HubSpot CRM', 'Pipedrive', 'Outreach', 'SalesLoft', 'Apollo.io',
  ],
  'Customer Success / Customer Support': [
    'Customer Success Management', 'Technical Support', 'Customer Onboarding', 'Account Management',
    'Client Relations', 'Help Desk', 'Customer Experience (CX)', 'Churn Reduction', 'NPS / CSAT',
    'Zendesk', 'Intercom', 'Freshdesk', 'SLA Management', 'Ticket Resolution', 'Customer Retention',
    'Upselling / Cross-selling', 'Community Management', 'Knowledge Base Creation',
    'Training & Enablement', 'Customer Advocacy', 'Voice of Customer (VoC)', 'Live Chat Support',
    'Phone Support', 'Email Support', 'Gong', 'Churn Analysis',
  ],
  'Marketing': [
    'Digital Marketing', 'Content Marketing', 'Growth Marketing', 'SEO', 'SEM',
    'Social Media Marketing', 'Email Marketing', 'Marketing Automation', 'Performance Marketing',
    'Copywriting', 'PPC', 'Google Ads', 'Facebook / Meta Ads', 'LinkedIn Ads', 'TikTok Ads',
    'Influencer Marketing', 'Affiliate Marketing', 'Marketing Analytics', 'HubSpot', 'Mailchimp',
    'Klaviyo', 'Ahrefs', 'SEMrush', 'Moz', 'Google Analytics 4', 'Conversion Optimization (CRO)',
    'Landing Pages', 'Funnel Building', 'Marketing Strategy', 'Brand Marketing', 'Event Marketing',
    'Video Marketing', 'Podcast Marketing', 'Community Marketing', 'Viral Marketing',
    'Content Strategy', 'Editorial Planning', 'Ghostwriting', 'Newsletter Writing',
  ],
  'Brand Strategist': [
    'Brand Strategy', 'Brand Identity', 'Positioning', 'Market Research', 'Competitive Analysis',
    'Brand Guidelines', 'Naming', 'Messaging Framework', 'Brand Architecture', 'Visual Identity',
    'Tone of Voice', 'Brand Storytelling', 'Rebranding', 'Brand Health Tracking',
    'Consumer Insights', 'Market Segmentation', 'Brand Audit', 'Logo Design', 'Packaging Design',
    'Brand Activation', 'Employer Branding',
  ],
  'Public Relations & Communications': [
    'Public Relations', 'Corporate Communications', 'Media Relations', 'Crisis Communications',
    'Press Release Writing', 'Internal Communications', 'Storytelling', 'Media Pitches',
    'Press Kit Development', 'Reputation Management', 'Executive Communications',
    'Thought Leadership', 'Event PR', 'Influencer Relations', 'Speech Writing',
    'Investor Relations', 'Government Relations', 'Public Affairs', 'Media Training',
    'Content Communications', 'Newsletter Strategy',
  ],
  'Bookkeeping & Accounting': [
    'Bookkeeping', 'Financial Accounting', 'Accounts Payable / Receivable', 'Payroll',
    'QuickBooks', 'Xero', 'Tax Preparation', 'Financial Reporting', 'General Ledger',
    'Bank Reconciliation', 'GAAP', 'IFRS', 'Sage', 'FreshBooks', 'Wave', 'Expense Management',
    'Audit Preparation', 'Cost Accounting', 'Management Accounting', 'Tax Compliance',
    'VAT / Sales Tax', 'Accounts Reconciliation', 'Financial Close', 'SAP FICO',
  ],
  'Financial Modeling & FP&A': [
    'Financial Modeling', 'FP&A', 'Budgeting', 'Forecasting', 'Valuation', 'Financial Analysis',
    'Investment Analysis', 'DCF (Discounted Cash Flow)', 'LBO Modeling', 'M&A Analysis',
    'Scenario Planning', 'Variance Analysis', 'KPI Dashboards', 'Excel Modeling',
    'Capital Budgeting', 'ROI Analysis', 'Unit Economics', 'SaaS Metrics (ARR, MRR, CAC, LTV)',
    'Revenue Modeling', 'Pitch Deck Financials', 'Board Reporting', 'Treasury Management',
    'Cash Flow Management', 'Financial Planning',
  ],
  'HR & People Operations': [
    'Human Resources', 'People Operations', 'Employee Relations', 'Compensation & Benefits',
    'HR Policies', 'Organizational Development', 'Performance Management', 'HRIS', 'BambooHR',
    'Workday', 'Employee Engagement', 'DEI (Diversity, Equity, Inclusion)', 'Onboarding',
    'Offboarding', 'Culture Building', 'Employee Handbooks', 'Compliance', 'Labor Law',
    'Learning & Development (L&D)', 'Talent Management', 'Succession Planning',
    'Employee Wellness', 'HR Analytics', 'Gusto', 'Rippling', 'Remote HR',
  ],
  'Recruiting / Talent Acquisition': [
    'Talent Acquisition', 'Technical Recruiting', 'Executive Search', 'Sourcing', 'Interviewing',
    'Employer Branding', 'ATS Management', 'LinkedIn Recruiter', 'Greenhouse', 'Lever',
    'Workable', 'Candidate Experience', 'Diversity Recruiting', 'Recruitment Marketing',
    'Headhunting', 'Job Descriptions', 'Salary Benchmarking', 'Offer Negotiation',
    'Campus Recruiting', 'Agency Management', 'Talent Pipeline', 'Recruiting Operations',
    'Behavioral Interviewing', 'Skills Assessment', 'Background Checks',
  ],
  'Operations & Automation': [
    'Operations Management', 'Workflow Automation', 'Process Improvement', 'RevOps',
    'Business Process Optimization', 'Zapier', 'Make (Integromat)', 'No-Code Automation',
    'Airtable', 'Notion', 'Monday.com', 'n8n', 'Business Analysis', 'Process Mapping',
    'Lean / Six Sigma', 'Vendor Management', 'SOPs (Standard Operating Procedures)',
    'KPI Tracking', 'Business Intelligence', 'Systems Integration', 'RPA (Robotic Process Automation)',
    'Power Automate', 'Business Process Management (BPM)', 'Change Management',
  ],
  'Executive Assistant / Virtual Assistant': [
    'Executive Assistance', 'Virtual Assistance', 'Calendar Management', 'Travel Coordination',
    'Administrative Support', 'Meeting Coordination', 'Research', 'Inbox Management',
    'Data Entry', 'Transcription', 'Presentation Design', 'Event Planning', 'Expense Reporting',
    'Document Management', 'Personal Assistance', 'Scheduling', 'Correspondence',
    'Minutes Taking', 'File Organization', 'CRM Administration', 'Project Coordination',
  ],
  'Project Management': [
    'Project Management', 'Program Management', 'PMO', 'Agile Project Management', 'Waterfall',
    'Jira', 'Asana', 'Monday.com', 'Risk Management', 'PMP', 'PRINCE2', 'Scrum Master',
    'Sprint Planning', 'Stakeholder Management', 'Resource Allocation', 'Gantt Charts',
    'Budget Management', 'Scope Management', 'Change Management', 'Trello', 'ClickUp',
    'Basecamp', 'Notion', 'Smartsheet', 'MS Project', 'Kanban', 'Hybrid Methodologies',
    'Portfolio Management', 'Release Management',
  ],
  'Legal & Compliance': [
    'Legal Counsel', 'Contract Management', 'Compliance', 'Regulatory Affairs',
    'Intellectual Property', 'Corporate Law', 'Data Privacy', 'GDPR', 'NDAs',
    'Terms of Service', 'Employment Law', 'Dispute Resolution', 'Due Diligence',
    'Legal Research', 'Policy Development', 'Risk & Compliance', 'Anti-Money Laundering (AML)',
    'KYC (Know Your Customer)', 'Securities Law', 'Startup Law', 'Trademark / Patent',
    'Regulatory Filings', 'Legal Tech', 'Contract Negotiation',
  ],
  'Supply Chain / Logistics': [
    'Supply Chain Management', 'Logistics', 'Procurement', 'Inventory Management',
    'Vendor Management', 'Warehouse Operations', 'Distribution', 'Freight Forwarding',
    'Last-Mile Delivery', 'Import / Export', 'Customs', 'ERP Systems', 'SAP',
    'Demand Planning', 'Transportation Management', 'Fleet Management', 'Reverse Logistics',
    'Lean Supply Chain', 'Sourcing', 'Negotiation', 'Purchase Orders', 'Stock Control',
    '3PL Management', 'Route Optimization',
  ],
  'Creative': [
    'Illustration', 'Motion Graphics', '3D / Blender', 'Video Editing', 'Photography',
    'Social Media', 'Podcast Production', 'After Effects', 'Premiere Pro', 'Final Cut Pro',
    'DaVinci Resolve', 'Cinema 4D', 'Maya', 'Unreal Engine', 'Animation', 'Storyboarding',
    'Art Direction', 'Creative Direction', 'Content Creation', 'Short-Form Video (Reels/TikTok)',
    'YouTube Production', 'Audio Editing', 'Sound Design', 'Music Production',
  ],
  'Remote Ops / General': [
    'Community', 'Remote Work', 'Digital Nomad', 'Async Communication', 'Distributed Teams',
    'Time Management', 'Productivity', 'Self-Management', 'Cross-Cultural Communication',
    'Online Collaboration', 'Slack', 'Microsoft Teams', 'Zoom', 'Google Workspace',
    'Notion', 'Obsidian', 'Linear', 'ClickUp', 'Discord', 'Telegram',
  ],
};

export function SkillsMultiSelect({ value, onChange, audience }: SkillsMultiSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [customSkill, setCustomSkill] = useState('');

  const toggleSkill = (skill: string) => {
    if (value.includes(skill)) {
      onChange(value.filter(s => s !== skill));
    } else {
      onChange([...value, skill]);
    }
  };

  const addCustomSkill = () => {
    const trimmed = customSkill.trim();
    if (trimmed && !value.includes(trimmed)) {
      onChange([...value, trimmed]);
      setCustomSkill('');
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addCustomSkill();
    }
  };

  // Filter skills based on search
  const filteredSkills = searchQuery.trim()
    ? Object.entries(skillsData).reduce((acc, [category, skills]) => {
        const filtered = skills.filter(skill =>
          skill.toLowerCase().includes(searchQuery.toLowerCase())
        );
        if (filtered.length > 0) {
          acc[category] = filtered;
        }
        return acc;
      }, {} as Record<string, string[]>)
    : skillsData;

  const totalSkills = Object.values(skillsData).reduce((sum, skills) => sum + skills.length, 0);

  return (
    <div className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-lg px-4 py-3 text-[#111827] dark:text-white cursor-pointer min-h-[48px]',
          'focus:border-teal-500 focus:ring-2 focus:ring-teal-500/20 transition-all',
          isOpen && 'border-teal-500'
        )}
      >
        {value.length === 0 ? (
          <span className="text-gray-400 dark:text-gray-500">
            Search from {totalSkills}+ skills across 23 categories...
          </span>
        ) : (
          <div className="flex flex-wrap gap-2">
            {value.map(skill => (
              <span
                key={skill}
                className="bg-[#CCFBF1] dark:bg-[#0D9488]/20 text-[#0F766E] dark:text-[#2DD4BF] border border-[#0D9488]/20 dark:border-[#0D9488]/30 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            ))}
          </div>
        )}
        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
          <svg
            className={cn(
              'w-5 h-5 text-gray-400 dark:text-gray-500 transition-transform',
              isOpen && 'rotate-180'
            )}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </div>

      {isOpen && (
        <>
          <div
            className="fixed inset-0 z-[60]"
            onClick={() => setIsOpen(false)}
          />
          <div className="absolute z-[70] w-full mt-2 bg-white dark:bg-[#111827] border border-gray-300 dark:border-gray-700 rounded-lg shadow-xl max-h-[500px] overflow-hidden flex flex-col">
            {/* Search & Add Custom Skill - FIXED AT TOP */}
            <div className="flex-shrink-0 p-4 bg-gradient-to-r from-[#CCFBF1] to-[#F3F4F6] dark:from-[#0D9488]/20 dark:to-[#111827] border-b border-gray-200 dark:border-gray-800">
              <div className="flex items-center gap-2 mb-3">
                <svg className="w-5 h-5 text-[#0D9488]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  Search Skills
                </div>
                <div className="ml-auto text-xs text-[#6B7280] dark:text-gray-400">
                  {totalSkills}+ skills · 23 categories
                </div>
              </div>
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Type to search (e.g., React, Data Analysis, Product...)"
                className="w-full px-3 py-2 mb-3 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-md text-sm text-[#111827] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                autoFocus
              />
              
              <div className="flex items-center gap-2 mb-2">
                <svg className="w-5 h-5 text-[#F97316]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
                </svg>
                <div className="text-sm font-semibold text-[#111827] dark:text-white">
                  Don't see your skill? Add it here
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customSkill}
                  onChange={(e) => setCustomSkill(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="e.g., Blockchain Development, Data Engineering..."
                  className="flex-1 px-3 py-2 bg-white dark:bg-[#0B1121] border border-gray-300 dark:border-gray-700 rounded-md text-sm text-[#111827] dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                />
                <button
                  type="button"
                  onClick={addCustomSkill}
                  disabled={!customSkill.trim()}
                  className="px-4 py-2 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-medium rounded-md transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  Add Skill
                </button>
              </div>
              <p className="text-xs text-[#6B7280] dark:text-gray-400 mt-2">
                Press Enter or click "Add Skill" to include your custom skill
              </p>
            </div>

            {/* Scrollable Skills List */}
            <div className="flex-1 overflow-y-auto">
              {Object.keys(filteredSkills).length === 0 ? (
                <div className="p-8 text-center">
                  <p className="text-sm text-[#6B7280] dark:text-gray-400 mb-2">
                    No skills found matching "{searchQuery}"
                  </p>
                  <p className="text-xs text-[#6B7280] dark:text-gray-500">
                    Use the "Add Custom Skill" option above to add it
                  </p>
                </div>
              ) : (
                Object.entries(filteredSkills).map(([category, skills]) => (
                  <div key={category} className="p-3 border-b border-gray-200 dark:border-gray-800 last:border-0">
                    <div className="flex items-center justify-between mb-2">
                      <div className="text-xs text-[#0D9488] dark:text-[#2DD4BF] font-semibold uppercase tracking-wider">
                        {category}
                      </div>
                      <div className="text-xs text-[#6B7280] dark:text-gray-500">
                        {skills.length} {skills.length === 1 ? 'skill' : 'skills'}
                      </div>
                    </div>
                    {skills.map(skill => (
                      <label
                        key={skill}
                        className="flex items-center gap-3 py-2 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 px-2 rounded transition-colors"
                      >
                        <input
                          type="checkbox"
                          checked={value.includes(skill)}
                          onChange={() => toggleSkill(skill)}
                          className="w-4 h-4 accent-[#0D9488] rounded cursor-pointer"
                        />
                        <span className="text-[#111827] dark:text-white text-sm flex-1">{skill}</span>
                        {value.includes(skill) && (
                          <svg
                            className="w-5 h-5 text-[#0D9488]"
                            fill="currentColor"
                            viewBox="0 0 20 20"
                          >
                            <path
                              fillRule="evenodd"
                              d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        )}
                      </label>
                    ))}
                  </div>
                ))
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}