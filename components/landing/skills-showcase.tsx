'use client';

const categories = [
  { name: 'Engineering', skills: ['Frontend', 'Backend', 'Full-stack', 'Mobile', 'DevOps', 'QA'] },
  { name: 'Product & Design', skills: ['Product design', 'UI/UX', 'Research', 'Design systems', 'Brand design'] },
  { name: 'Data & Growth', skills: ['Data analysis', 'RevOps', 'Growth marketing', 'SEO', 'CRM operations'] },
  { name: 'Business Operations', skills: ['Customer support', 'Virtual assistance', 'Project management', 'Finance ops'] },
];

export function SkillsShowcase() {
  return (
    <section id="skills" className="bg-surface py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-6">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-brand">Talent coverage</p>
            <h2 className="mt-4 text-3xl font-display font-bold tracking-tight text-ink sm:text-4xl">Specialists across the roles modern teams need.</h2>
            <p className="mt-4 text-lg leading-8 text-ink-muted">
              From product and engineering to operations and growth, TaapHire helps you find capable professionals ready for international work.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:col-span-6">
            {[
              { value: 'International', label: 'Talent network' },
              { value: 'Remote-ready', label: 'Work model' },
              { value: 'Vetted', label: 'Profile quality' },
              { value: 'Fast', label: 'Hiring process' },
            ].map((stat) => (
              <div key={stat.label} className="min-w-0 rounded-2xl border border-line bg-page p-4">
                <p className="text-base font-semibold leading-snug text-ink sm:text-lg">{stat.value}</p>
                <p className="mt-1 text-sm leading-snug text-ink-muted">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {categories.map((category) => (
            <div key={category.name} className="rounded-2xl border border-line bg-page p-6">
              <h3 className="text-base font-semibold text-ink">{category.name}</h3>
              <div className="mt-4 flex flex-wrap gap-2">
                {category.skills.map((skill) => (
                  <span key={skill} className="inline-flex rounded-full border border-line bg-surface px-3 py-1.5 text-sm text-ink-muted">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
