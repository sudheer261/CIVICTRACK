import React from 'react';
import { useCivic } from '../../context/CivicContext';
import { CATEGORIES, IMAGES } from '../../data/seedData';
import { SafeImage } from '../common/SafeImage';
import { StatusBadge } from '../common/StatusBadge';

export const LandingView: React.FC = () => {
  const { complaints, navigate, signInAsRole } = useCivic();

  const recentCards = [
    complaints.find((c) => c.id === 'CT-2026-0419'),
    complaints.find((c) => c.id === 'CT-2026-0415'),
    complaints.find((c) => c.id === 'CT-2026-0398'),
  ].filter((c): c is NonNullable<typeof c> => Boolean(c));

  const extraSubmitted = complaints.length - 9;
  const totalDisplayed = 14820 + Math.max(0, extraSubmitted);
  const resolvedCount =
    13194 + complaints.filter((c) => c.status === 'Resolved' || c.status === 'Closed').length - 3;
  const activeCount = Math.max(0, totalDisplayed - resolvedCount);

  return (
    <div className="bg-surface text-on-surface font-body antialiased min-h-screen flex flex-col">
      {/* Top Navigation */}
      <header className="sticky top-0 z-40 bg-surface-container-lowest border-b border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a
            href="#top"
            className="flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary rounded shrink-0"
          >
            <div className="w-9 h-9 rounded bg-primary text-on-primary flex items-center justify-center shrink-0">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                location_city
              </span>
            </div>
            <div className="flex flex-col">
              <span className="font-headline text-base font-semibold text-primary leading-none whitespace-nowrap">
                CivicTrack
              </span>
              <span className="font-label text-[11px] font-semibold text-on-surface-variant whitespace-nowrap">
                Smart City Portal
              </span>
            </div>
          </a>

          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-6">
            <a href="#top" className="font-label text-sm font-semibold text-secondary whitespace-nowrap">
              Home
            </a>
            <a
              href="#about"
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              About
            </a>
            <a
              href="#how-it-works"
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              How It Works
            </a>
            <a
              href="#recent-complaints"
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              Explore Complaints
            </a>
            <a
              href="#contact"
              className="font-label text-sm font-semibold text-on-surface-variant hover:text-primary transition-colors whitespace-nowrap"
            >
              Contact
            </a>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 rounded-lg bg-surface-container-lowest text-primary border border-outline hover:bg-surface-container transition-colors font-label text-sm font-semibold whitespace-nowrap"
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => navigate('auth')}
              className="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors font-label text-sm font-semibold whitespace-nowrap"
            >
              Get Started
            </button>
          </div>
        </div>
      </header>

      <main id="top" className="flex-1">
        {/* Hero Section */}
        <section className="bg-surface-container-lowest border-b border-outline-variant">
          <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 flex flex-col gap-6">
              <div className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full bg-secondary-container text-on-secondary-container">
                <span className="material-symbols-outlined text-sm" aria-hidden="true">
                  verified_user
                </span>
                <span className="font-label text-xs font-semibold">
                  Report. Track. Resolve. Build Better Communities.
                </span>
              </div>

              <h1 className="font-headline text-[32px] leading-[40px] md:text-[44px] md:leading-[52px] font-bold tracking-tight text-primary text-balance">
                Together, Let&apos;s Build Better Communities.
              </h1>

              <p className="text-base text-on-surface-variant max-w-prose leading-relaxed">
                CivicTrack connects residents directly with municipal departments to report potholes,
                streetlights, water leaks, and sanitation issues—with real-time verification, crew
                dispatch, and transparent resolution tracking.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-1">
                <button
                  type="button"
                  onClick={() => navigate('report-issue')}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-secondary text-on-secondary hover:bg-primary transition-colors shadow-sm font-label text-sm font-semibold whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    add_location_alt
                  </span>
                  <span>Report an Issue</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('recent-complaints');
                    if (el) el.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-surface-container-lowest text-primary border border-outline hover:bg-surface-container transition-colors font-label text-sm font-semibold whitespace-nowrap"
                >
                  <span className="material-symbols-outlined text-base" aria-hidden="true">
                    explore
                  </span>
                  <span>Explore Complaints</span>
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="rounded-2xl overflow-hidden border border-outline-variant bg-surface-container-low shadow-sm">
                <SafeImage
                  src={IMAGES.heroSmartCity}
                  alt="Smart city neighborhood infrastructure showing smooth roads, streetlights, and civic buildings"
                  className="w-full h-auto aspect-[16/10] object-cover"
                  fallbackIcon="location_city"
                  fallbackLabel="CivicTrack Smart City Infrastructure"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Live Platform Statistics */}
        <section id="about" className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-primary-container text-on-primary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  assignment
                </span>
              </div>
              <div>
                <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums">
                  {totalDisplayed.toLocaleString()}
                </p>
                <p className="text-sm text-on-surface-variant">Total Complaints</p>
              </div>
            </article>

            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-accent-container text-on-accent-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  task_alt
                </span>
              </div>
              <div>
                <p className="font-headline text-[28px] leading-9 font-semibold text-on-accent-container tabular-nums">
                  {resolvedCount.toLocaleString()}
                </p>
                <p className="text-sm text-on-surface-variant">Resolved Issues</p>
              </div>
            </article>

            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-warning-container text-on-warning-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  pending_actions
                </span>
              </div>
              <div>
                <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums">
                  {activeCount.toLocaleString()}
                </p>
                <p className="text-sm text-on-surface-variant">Active Reports</p>
              </div>
            </article>

            <article className="bg-surface-container-lowest rounded-xl border border-outline-variant shadow-sm p-6 flex items-center gap-4">
              <div className="w-12 h-12 rounded-xl bg-secondary-container text-on-secondary-container flex items-center justify-center shrink-0">
                <span className="material-symbols-outlined text-2xl" aria-hidden="true">
                  groups
                </span>
              </div>
              <div>
                <p className="font-headline text-[28px] leading-9 font-semibold text-primary tabular-nums">
                  42
                </p>
                <p className="text-sm text-on-surface-variant">Communities Served</p>
              </div>
            </article>
          </div>
        </section>

        {/* How It Works */}
        <section id="how-it-works" className="bg-surface-container-lowest border-y border-outline-variant py-12">
          <div className="max-w-7xl mx-auto px-4 lg:px-8">
            <div className="max-w-2xl mb-8">
              <h2 className="font-headline text-[28px] leading-9 font-semibold text-primary mb-2">
                How CivicTrack Works
              </h2>
              <p className="text-base text-on-surface-variant">
                A transparent four-step workflow from citizen submission to verified resolution.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                {
                  icon: 'photo_camera',
                  bg: 'bg-secondary text-on-secondary',
                  title: 'Report an Issue',
                  desc: 'Snap a photo, pin the exact street location on the map, and submit your report in under 60 seconds.',
                  onClick: () => navigate('report-issue'),
                },
                {
                  icon: 'fact_check',
                  bg: 'bg-primary text-on-primary',
                  title: 'Authorities Verify',
                  desc: 'Municipal coordinators validate the report, set priority, and route it to the right department.',
                  onClick: () => signInAsRole('admin'),
                },
                {
                  icon: 'engineering',
                  bg: 'bg-warning text-on-warning',
                  title: 'Team Takes Action',
                  desc: 'Assigned field workers receive the task on mobile, travel on-site, and post live progress updates.',
                  onClick: () => signInAsRole('field_worker'),
                },
                {
                  icon: 'verified',
                  bg: 'bg-accent-container text-on-accent-container',
                  title: 'Problem Gets Resolved',
                  desc: 'Crews upload after-repair photos, notify affected citizens, and invite community rating feedback.',
                  onClick: () => navigate('complaint-details', { complaintId: 'CT-2026-0419' }),
                },
              ].map((step) => (
                <button
                  key={step.title}
                  type="button"
                  onClick={step.onClick}
                  className="text-left bg-surface rounded-xl border border-outline-variant p-6 flex flex-col gap-4 hover:border-secondary transition-colors"
                >
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${step.bg}`}>
                    <span className="material-symbols-outlined text-base" aria-hidden="true">
                      {step.icon}
                    </span>
                  </div>
                  <h3 className="font-headline text-lg font-semibold text-primary">{step.title}</h3>
                  <p className="text-sm text-on-surface-variant leading-relaxed">{step.desc}</p>
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Categories Section */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <h2 className="font-headline text-[28px] leading-9 font-semibold text-primary mb-1">
                Supported Issue Categories
              </h2>
              <p className="text-sm text-on-surface-variant">
                Select from seven core municipal infrastructure and environmental categories.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('report-issue')}
              className="font-label text-sm font-semibold text-secondary hover:text-primary inline-flex items-center gap-1 self-start md:self-auto"
            >
              <span>Start a report</span>
              <span className="material-symbols-outlined text-base" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => navigate('report-issue', { category: cat.id })}
                className={`text-left bg-surface-container-lowest rounded-xl border border-outline-variant p-6 flex items-start gap-4 hover:border-secondary transition-colors ${
                  cat.spanTwo ? 'sm:col-span-2' : ''
                }`}
              >
                <div
                  className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${cat.containerClass}`}
                >
                  <span className="material-symbols-outlined" aria-hidden="true">
                    {cat.icon}
                  </span>
                </div>
                <div>
                  <h3 className="font-title text-base font-semibold text-primary">{cat.id}</h3>
                  <p className="text-xs text-on-surface-variant mt-1 leading-relaxed">
                    {cat.description}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* Recently Reported Complaints */}
        <section
          id="recent-complaints"
          className="bg-surface-container-lowest border-y border-outline-variant py-12"
        >
          <div className="max-w-7xl mx-auto px-4 lg:px-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
              <div>
                <h2 className="font-headline text-[28px] leading-9 font-semibold text-primary mb-1">
                  Recently Reported Complaints
                </h2>
                <p className="text-sm text-on-surface-variant">
                  Live public feed of verified neighborhood reports and resolution progress.
                </p>
              </div>
              <button
                type="button"
                onClick={() => navigate('community-map')}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-surface-container-lowest text-primary border border-outline hover:bg-surface-container transition-colors self-start font-label text-xs font-semibold"
              >
                <span className="material-symbols-outlined text-base" aria-hidden="true">
                  map
                </span>
                <span>View Live City Map</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
              {recentCards.map((item) => {
                const displayPhoto =
                  item.id === 'CT-2026-0398' ? item.afterPhoto || item.beforePhoto : item.beforePhoto;
                const displayStatus = item.id === 'CT-2026-0419' && item.status === 'Resolved'
                  ? 'In Progress'
                  : item.status;

                return (
                  <article
                    key={item.id}
                    onClick={() => navigate('complaint-details', { complaintId: item.id })}
                    className="bg-surface rounded-xl border border-outline-variant overflow-hidden flex flex-col h-full cursor-pointer hover:border-secondary transition-colors group"
                  >
                    <SafeImage
                      src={displayPhoto}
                      alt={item.title}
                      className="w-full h-44 object-cover group-hover:scale-[1.02] transition-transform duration-200"
                      fallbackIcon="report_problem"
                      fallbackLabel={item.category}
                    />
                    <div className="p-6 flex-1 flex flex-col justify-between gap-4">
                      <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                          <span className="font-mono text-[13px] font-medium text-secondary">
                            {item.id}
                          </span>
                          <StatusBadge status={displayStatus} />
                        </div>
                        <h3 className="font-title text-base font-semibold text-primary mb-1">
                          {item.shortTitle || item.title}
                        </h3>
                        <p className="text-xs text-on-surface-variant">
                          {item.location.replace(', Ward 4', '')} · {item.category}
                        </p>
                      </div>
                      <div className="pt-2 border-t border-outline-variant flex items-center justify-between text-on-surface-variant text-xs">
                        <span>
                          {item.id === 'CT-2026-0398'
                            ? `${item.rating ?? 4.9} ★ Citizen Rating`
                            : `${item.affectedCount} citizens affected`}
                        </span>
                        <span>{item.reportedAgo}</span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* Community Impact Section */}
        <section className="max-w-7xl mx-auto px-4 lg:px-8 py-12">
          <div className="bg-primary text-on-primary rounded-2xl p-8 lg:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 flex flex-col gap-4">
              <h2 className="font-headline text-[28px] leading-9 font-semibold text-on-primary">
                Measurable Civic Impact Across Every Ward
              </h2>
              <p className="text-base text-primary-container max-w-prose">
                Cities using CivicTrack cut average infrastructure resolution time by 42% and give
                residents full visibility into municipal SLA performance.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => signInAsRole('citizen')}
                  className="px-4 py-2 rounded-lg bg-secondary text-on-secondary hover:bg-surface-container-lowest hover:text-primary transition-colors text-xs font-semibold"
                >
                  Open Citizen Portal
                </button>
                <button
                  type="button"
                  onClick={() => signInAsRole('admin')}
                  className="px-4 py-2 rounded-lg border border-outline/30 text-on-primary hover:bg-surface-container-lowest/10 transition-colors text-xs font-semibold"
                >
                  Admin Console
                </button>
                <button
                  type="button"
                  onClick={() => signInAsRole('officer')}
                  className="px-4 py-2 rounded-lg border border-outline/30 text-on-primary hover:bg-surface-container-lowest/10 transition-colors text-xs font-semibold"
                >
                  Officer Portal
                </button>
                <button
                  type="button"
                  onClick={() => signInAsRole('field_worker')}
                  className="px-4 py-2 rounded-lg border border-outline/30 text-on-primary hover:bg-surface-container-lowest/10 transition-colors text-xs font-semibold"
                >
                  Field Crew App
                </button>
              </div>
            </div>
            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="bg-surface-container-lowest/10 rounded-xl p-6 border border-outline/20">
                <p className="font-headline text-[28px] leading-9 font-semibold text-on-primary tabular-nums">
                  36 hrs
                </p>
                <p className="text-xs text-primary-container mt-1">Median Resolution Time</p>
              </div>
              <div className="bg-surface-container-lowest/10 rounded-xl p-6 border border-outline/20">
                <p className="font-headline text-[28px] leading-9 font-semibold text-on-primary tabular-nums">
                  94.2%
                </p>
                <p className="text-xs text-primary-container mt-1">SLA Compliance Rate</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="contact" className="bg-primary text-on-primary border-t border-outline-variant">
        <div className="max-w-7xl mx-auto px-4 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2 flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-lg" aria-hidden="true">
                location_city
              </span>
              <span className="font-headline text-lg font-semibold">CivicTrack</span>
            </div>
            <p className="text-sm text-primary-container max-w-md leading-relaxed">
              Report. Track. Resolve. Build Better Communities. Smart local problem reporting and
              municipal operations platform.
            </p>
          </div>
          <div>
            <h3 className="font-label text-sm font-semibold mb-4">Platform</h3>
            <ul className="flex flex-col gap-2 text-primary-container text-sm">
              <li>
                <a href="#how-it-works" className="hover:text-on-primary">
                  How It Works
                </a>
              </li>
              <li>
                <a href="#recent-complaints" className="hover:text-on-primary">
                  Explore Complaints
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => navigate('report-issue')}
                  className="hover:text-on-primary"
                >
                  Report an Issue
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h3 className="font-label text-sm font-semibold mb-4">Municipal Support</h3>
            <ul className="flex flex-col gap-2 text-primary-container text-sm">
              <li>support@civictrack.gov</li>
              <li>311 Civic Helpline (24/7)</li>
              <li>City Hall Annex, Suite 400</li>
            </ul>
          </div>
        </div>
        <div className="border-t border-outline/20 py-4 px-4 lg:px-8 max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2 text-primary-container text-xs">
          <p>© 2026 CivicTrack Municipal Systems. All rights reserved.</p>
          <p>Privacy Policy · Accessibility Statement</p>
        </div>
      </footer>
    </div>
  );
};
