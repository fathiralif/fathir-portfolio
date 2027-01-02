import { useEffect, useState } from 'react';
import { PROFILE, type Locale, type ProjectEntry } from '../data/profile';

function ProjectPlate({
  project,
  locale,
  featured = false,
}: {
  project: ProjectEntry;
  locale: Locale;
  featured?: boolean;
}) {
  const { labels } = PROFILE.ui;

  return (
    <article
      className={[
        'border border-rule bg-highlight p-6 sm:p-8',
        featured ? 'lg:col-span-2 lg:p-10' : 'flex h-full flex-col',
      ].join(' ')}
    >
      <header className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b border-rule pb-5">
        <div className="flex items-baseline gap-3">
          <span className="metric-value text-xs font-medium text-ochre-ink">
            {project.catalogNo}
          </span>
          <span className="metric-value text-xs text-ink-muted">
            {project.period}
          </span>
        </div>
        <span className="text-xs text-ink-muted">
          {project.status[locale]}
        </span>
      </header>

      <div className={featured ? 'mt-7 grid gap-8 lg:grid-cols-12' : 'mt-6 flex flex-1 flex-col'}>
        <div className={featured ? 'lg:col-span-7' : ''}>
          <h3
            className={[
              'font-display font-normal leading-[1.08] text-ink',
              featured
                ? 'text-4xl tracking-[-0.015em] sm:text-5xl'
                : 'text-3xl tracking-[-0.01em] sm:text-[2.15rem]',
            ].join(' ')}
          >
            {project.id === 'pln-ocr' ? (
              <span className="break-words">{project.title[locale]}</span>
            ) : (
              project.title[locale]
            )}
          </h3>
          <p className="mt-3 text-base font-medium leading-snug text-ink-secondary">
            {project.subtitle[locale]}
          </p>
          <p className="mt-4 max-w-[64ch] text-[15px] leading-[1.7] text-ink-secondary">
            {project.summary[locale]}
          </p>

          {project.venue && (
            <div className="mt-6 border-l-2 border-ochre pl-4">
              <p className="metric-value text-xs text-ink-muted">
                {labels.venue[locale]}
              </p>
              <p className="mt-1 text-sm leading-relaxed text-ink">
                {project.venue[locale]}
              </p>
            </div>
          )}

          {project.repository && (
            <p className="mt-6 text-sm">
              <span className="mr-2 text-ink-muted">
                {labels.repository[locale]}:
              </span>
              <a
                href={project.repository.href}
                target="_blank"
                rel="noopener noreferrer"
                className="metric-value break-all text-[13px] text-ochre-ink underline decoration-ochre/60 hover:text-ink hover:decoration-ink"
              >
                {project.repository.label}
              </a>
            </p>
          )}
        </div>

        <div className={featured ? 'lg:col-span-5 lg:border-l lg:border-rule lg:pl-8' : 'mt-6'}>
          <dl className="grid grid-cols-2 gap-x-6 gap-y-4 border-t border-rule pt-5 lg:border-t-0 lg:pt-0">
            {project.metrics.map((metric) => (
              <div key={metric.label.en}>
                <dt className="text-xs text-ink-muted">
                  {metric.label[locale]}
                </dt>
                <dd className="metric-value mt-1 text-sm font-medium text-ink">
                  {metric.value}
                </dd>
              </div>
            ))}
          </dl>

          {project.evaluatedModels && (
            <div className="mt-6 border-t border-rule pt-5">
              <p className="text-xs text-ink-muted">
                {labels.evaluatedModels[locale]}
              </p>
              <ol className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2">
                {project.evaluatedModels.map((model, index) => (
                  <li
                    key={model}
                    className="flex items-baseline gap-2 border-b border-rule pb-2 text-sm text-ink"
                  >
                    <span className="metric-value text-[11px] text-ink-muted">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <span className="metric-value">{model}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          {project.dashboardTabs && (
            <div className="mt-6 border-t border-rule pt-5">
              <p className="text-xs text-ink-muted">
                {labels.dashboardModules[locale]}
              </p>
              <ol className="mt-3 divide-y divide-rule">
                {project.dashboardTabs.map((tab) => (
                  <li key={tab.code} className="grid grid-cols-[28px_1fr] gap-2 py-2.5">
                    <span className="metric-value text-xs text-ochre-ink">
                      {tab.code}
                    </span>
                    <div>
                      <p className="text-sm font-medium leading-snug text-ink">
                        {tab.label}
                      </p>
                      <p className="mt-0.5 text-xs leading-relaxed text-ink-muted">
                        {tab.description[locale]}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          )}
        </div>
      </div>

      {project.stages && (
        <div className="mt-9 border-t border-rule pt-7">
          <p className="text-xs text-ink-muted">
            {labels.pipelineEvolution[locale]}
          </p>
          <ol className="mt-4 grid gap-6 md:grid-cols-2">
            {project.stages.map((stage) => (
              <li
                key={stage.code}
                className="border-l-2 border-rule-strong pl-5"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <p className="text-sm font-semibold text-ink">
                    <span className="metric-value mr-2 font-medium text-ochre-ink">
                      {stage.code}.
                    </span>
                    {stage.title[locale]}
                  </p>
                </div>
                <p className="metric-value mt-1 text-xs text-ink-muted">
                  {stage.environment}
                </p>
                <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
                  {stage.summary[locale]}
                </p>
                <p className="metric-value mt-3 text-xs text-ink-muted">
                  {stage.stack.join(' · ')}
                </p>
              </li>
            ))}
          </ol>
        </div>
      )}

      <footer
        className={[
          'border-t border-rule pt-4',
          featured ? 'mt-8' : 'mt-auto pt-5',
        ].join(' ')}
      >
        <p className="flex flex-wrap items-baseline gap-x-2 gap-y-1 text-xs text-ink-muted">
          <span className="mr-1 text-ink-secondary">{labels.stack[locale]}:</span>
          <span className="metric-value">{project.stack.join(' / ')}</span>
        </p>
      </footer>
    </article>
  );
}

export function PlainTextFallback() {
  const [locale, setLocale] = useState<Locale>('en');

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const { identity, ui, archiveStats, projects, credentials, toolGroups, colophon } = PROFILE;
  const featuredProject = projects[0];
  const secondaryProjects = projects.slice(1);

  return (
    <div id="top" className="min-h-screen bg-paper text-ink">
      <a href="#main-content" className="skip-link">
        {ui.skipToContent[locale]}
      </a>

      <header className="border-b border-rule bg-paper/95">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-6 py-4 sm:px-10">
          <a
            href="#top"
            className="flex items-baseline gap-3 text-ink no-underline"
          >
            <span className="font-display text-2xl leading-none tracking-[-0.01em]">
              {identity.fullName}
            </span>
            <span className="metric-value hidden text-xs text-ink-muted sm:inline">
              {identity.shortUniversity}
            </span>
          </a>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2">
            <nav
              aria-label={ui.labels.primaryNavigation[locale]}
              className="no-print flex items-center gap-5 text-sm text-ink-secondary"
            >
              <a href="#projects" className="no-underline transition-colors hover:text-ink">
                {ui.nav.projects[locale]}
              </a>
              <a href="#credentials" className="no-underline transition-colors hover:text-ink">
                {ui.nav.credentials[locale]}
              </a>
              <a href="#tools" className="no-underline transition-colors hover:text-ink">
                {ui.nav.tools[locale]}
              </a>
              <a href="#contact" className="no-underline transition-colors hover:text-ink">
                {ui.nav.contact[locale]}
              </a>
            </nav>

            <div
              role="group"
              aria-label={ui.languageLabel[locale]}
              className="no-print inline-flex items-center border border-rule bg-highlight p-0.5"
            >
              {(['en', 'id'] as const).map((code) => {
                const isActive = locale === code;
                return (
                  <button
                    key={code}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setLocale(code)}
                    className={[
                      'metric-value cursor-pointer px-2.5 py-1 text-xs font-medium uppercase transition-colors',
                      isActive
                        ? 'bg-teal text-highlight'
                        : 'bg-transparent text-ink-muted hover:text-ink',
                    ].join(' ')}
                  >
                    {code}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      <main id="main-content">
        {/* Monograph Opening Spread */}
        <section
          aria-labelledby="hero-heading"
          className="border-b border-rule"
        >
          <div className="mx-auto grid max-w-6xl gap-12 px-6 py-16 sm:px-10 sm:py-24 lg:grid-cols-12 lg:items-end lg:gap-10">
            <div className="lg:col-span-8">
              <p className="metric-value text-xs text-ochre-ink">
                {ui.sections.overviewLabel[locale]}
              </p>

              <h1
                id="hero-heading"
                className="mt-5 font-display text-[clamp(3.25rem,8vw,6rem)] font-normal leading-[0.98] tracking-[-0.025em] text-ink"
              >
                {identity.fullName}
              </h1>

              <p className="mt-5 max-w-[28ch] font-display text-[clamp(1.6rem,3vw,2.35rem)] leading-[1.18] text-ink-secondary">
                {identity.headline[locale]}
              </p>

              <p className="mt-6 max-w-[62ch] text-base leading-[1.72] text-ink-secondary">
                {identity.bio[locale]}
              </p>

              <dl className="mt-8 grid gap-4 border-t border-rule pt-6 sm:grid-cols-3">
                <div>
                  <dt className="text-xs text-ink-muted">
                    {ui.labels.academicHome[locale]}
                  </dt>
                  <dd className="mt-1 text-sm font-medium text-ink">
                    {identity.department[locale]}
                  </dd>
                  <dd className="text-xs text-ink-muted">
                    {identity.faculty[locale]}, {identity.university}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-ink-muted">
                    {ui.labels.repository[locale]}
                  </dt>
                  <dd className="mt-1">
                    <a
                      href={`https://${identity.handle}/${identity.repoName}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="metric-value text-xs font-medium text-ochre-ink underline decoration-ochre/60 hover:text-ink"
                    >
                      {identity.handle}
                    </a>
                  </dd>
                  <dd className="metric-value text-xs text-ink-muted">
                    {identity.repoName}
                  </dd>
                </div>

                <div>
                  <dt className="text-xs text-ink-muted">
                    {ui.labels.focusAreas[locale]}
                  </dt>
                  <dd className="mt-1 space-y-0.5 text-xs text-ink">
                    {identity.focusAreas.map((area) => (
                      <div key={area.en}>{area[locale]}</div>
                    ))}
                  </dd>
                </div>
              </dl>
            </div>

            <aside
              aria-label={ui.sections.ledgerLabel[locale]}
              className="border-t border-rule pt-6 lg:col-span-4 lg:border-l lg:border-t-0 lg:pl-8 lg:pt-0"
            >
              <p className="metric-value text-xs text-ink-muted">
                {ui.sections.ledgerLabel[locale]}
              </p>
              <dl className="mt-4 divide-y divide-rule">
                {archiveStats.map((stat) => (
                  <div key={stat.label.en} className="py-4 first:pt-2 last:pb-0">
                    <dd className="metric-value text-3xl font-medium tracking-[-0.02em] text-ink">
                      {stat.value}
                    </dd>
                    <dt className="mt-1 text-sm font-medium text-ink-secondary">
                      {stat.label[locale]}
                    </dt>
                    <p className="metric-value mt-0.5 text-xs text-ink-muted">
                      {stat.note[locale]}
                    </p>
                  </div>
                ))}
              </dl>
            </aside>
          </div>
        </section>

        {/* Section 01 — Projects & Research */}
        <section
          id="projects"
          aria-labelledby="projects-heading"
          className="border-b border-rule"
        >
          <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
            <div className="flex flex-col justify-between gap-4 border-b border-rule pb-8 md:flex-row md:items-end">
              <div>
                <p className="metric-value text-xs text-ochre-ink">
                  {ui.sections.projectsNumber}
                </p>
                <h2
                  id="projects-heading"
                  className="mt-2 font-display text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-ink sm:text-5xl"
                >
                  {ui.sections.projectsTitle[locale]}
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
                {ui.sections.projectsLead[locale]}
              </p>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {featuredProject && (
                <ProjectPlate project={featuredProject} locale={locale} featured />
              )}
              {secondaryProjects.map((project) => (
                <ProjectPlate key={project.id} project={project} locale={locale} />
              ))}
            </div>
          </div>
        </section>

        {/* Section 02 — Credentials & Programs */}
        <section
          id="credentials"
          aria-labelledby="credentials-heading"
          className="border-b border-rule"
        >
          <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
            <div className="flex flex-col justify-between gap-4 border-b border-rule pb-8 md:flex-row md:items-end">
              <div>
                <p className="metric-value text-xs text-ochre-ink">
                  {ui.sections.credentialsNumber}
                </p>
                <h2
                  id="credentials-heading"
                  className="mt-2 font-display text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-ink sm:text-5xl"
                >
                  {ui.sections.credentialsTitle[locale]}
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
                {ui.sections.credentialsLead[locale]}
              </p>
            </div>

            <ol className="divide-y divide-rule">
              {credentials.map((item) => (
                <li
                  key={item.id}
                  className="grid gap-2 py-6 md:grid-cols-12 md:items-baseline md:gap-6"
                >
                  <span className="metric-value text-xs font-medium text-ochre-ink md:col-span-2">
                    {item.dateLabel[locale]}
                  </span>
                  <div className="md:col-span-5">
                    <h3 className="text-base font-semibold leading-snug text-ink">
                      {item.title[locale]}
                    </h3>
                    <p className="mt-0.5 text-sm text-ink-muted">
                      {item.organization}
                    </p>
                  </div>
                  <p className="text-sm leading-relaxed text-ink-secondary md:col-span-5">
                    {item.outcome[locale]}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Section 03 — Core Tools */}
        <section
          id="tools"
          aria-labelledby="tools-heading"
        >
          <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
            <div className="flex flex-col justify-between gap-4 border-b border-rule pb-8 md:flex-row md:items-end">
              <div>
                <p className="metric-value text-xs text-ochre-ink">
                  {ui.sections.toolsNumber}
                </p>
                <h2
                  id="tools-heading"
                  className="mt-2 font-display text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-ink sm:text-5xl"
                >
                  {ui.sections.toolsTitle[locale]}
                </h2>
              </div>
              <p className="max-w-[44ch] text-sm leading-relaxed text-ink-secondary">
                {ui.sections.toolsLead[locale]}
              </p>
            </div>

            <div className="mt-10 grid gap-10 md:grid-cols-3">
              {toolGroups.map((group) => (
                <div key={group.id}>
                  <h3 className="border-b border-rule-strong pb-3 text-sm font-semibold text-ink">
                    {group.heading[locale]}
                  </h3>
                  <dl className="divide-y divide-rule">
                    {group.items.map((tool) => (
                      <div key={tool.name} className="py-4">
                        <dt className="metric-value text-sm font-medium text-ink">
                          {tool.name}
                        </dt>
                        <dd className="mt-1 text-sm leading-relaxed text-ink-secondary">
                          {tool.role[locale]}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Section 04 — Correspondence & Colophon (Slate Pond Teal band) */}
      <footer id="contact" className="bg-teal text-highlight">
        <div className="mx-auto max-w-6xl px-6 py-16 sm:px-10 sm:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
            <div className="lg:col-span-7">
              <p
                className="metric-value text-xs"
                style={{ color: 'var(--color-on-teal-muted)' }}
              >
                {ui.sections.contactNumber}
              </p>
              <h2 className="mt-2 font-display text-4xl font-normal leading-[1.06] tracking-[-0.015em] text-highlight sm:text-5xl">
                {ui.sections.contactTitle[locale]}
              </h2>
              <p
                className="mt-4 max-w-[52ch] text-[15px] leading-relaxed"
                style={{ color: 'var(--color-on-teal-muted)' }}
              >
                {ui.sections.contactLead[locale]}
              </p>
            </div>

            <div className="lg:col-span-5">
              <dl className="divide-y divide-[rgba(250,247,240,0.18)] border-t border-[rgba(250,247,240,0.18)]">
                {identity.links.map((link) => (
                  <div
                    key={link.id}
                    className="flex flex-wrap items-baseline justify-between gap-2 py-4"
                  >
                    <dt
                      className="text-xs"
                      style={{ color: 'var(--color-on-teal-muted)' }}
                    >
                      {link.label[locale]}
                    </dt>
                    <dd>
                      <a
                        href={link.href}
                        target={link.href.startsWith('http') ? '_blank' : undefined}
                        rel={link.href.startsWith('http') ? 'noopener noreferrer' : undefined}
                        className="metric-value text-sm text-highlight underline decoration-ochre underline-offset-4 transition-colors hover:decoration-highlight"
                      >
                        {link.value}
                      </a>
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          <div
            className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
            style={{
              borderColor: 'var(--color-on-teal-rule)',
              color: 'var(--color-on-teal-muted)',
            }}
          >
            <p>{colophon[locale]}</p>
            <a
              href="#top"
              className="no-print metric-value text-highlight no-underline hover:underline"
            >
              {ui.labels.backToTop[locale]}
            </a>
          </div>
        </div>

        <div className="bg-desk px-6 py-3 sm:px-10">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2">
            <span
              className="metric-value text-[11px]"
              style={{ color: 'var(--color-on-teal-muted)' }}
            >
              {identity.fullName} · {identity.location[locale]}
            </span>
            <span
              className="metric-value text-[11px]"
              style={{ color: 'var(--color-on-teal-muted)' }}
            >
              {ui.labels.editionNote[locale]}
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
