import React from 'react';
import {
  ShieldCheck,
  Lock,
  Sparkles,
  ArrowRight,
  FileSearch,
  Scale,
  ExternalLink,
  Languages,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';

const OFFICIAL_PORTALS = [
  { name: 'National Scholarship Portal (NSP)', url: 'https://scholarships.gov.in/' },
  { name: 'myScheme Portal', url: 'https://www.myscheme.gov.in/' },
  { name: 'MahaDBT 2.0 (Students)', url: 'https://mahadbt2.maharashtra.gov.in/' },
  { name: 'MahaDBT Farmer Portal', url: 'https://mahadbt.maharashtra.gov.in/Farmer/' },
  { name: 'PM-KISAN Portal', url: 'https://pmkisan.gov.in/' },
  { name: 'DEPwD (Disability Affairs)', url: 'https://disabilityaffairs.gov.in/' },
  { name: 'PMFBY Crop Insurance', url: 'https://pmfby.gov.in/' },
  { name: 'PM-KUSUM (MNRE)', url: 'https://pmkusum.mnre.gov.in/' },
];

export default function LandingPage({ schemeCount, onStartCheck, onOpenPaperCheck, onBrowseAll }) {
  const { t } = useI18n();

  return (
    <div className="space-y-10 pb-16">
      {/* Hero */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm sm:p-10">
        <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-[1fr_240px]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-teal-800/20 bg-teal-50 px-3.5 py-1.5 text-xs font-semibold text-teal-900 dark:border-teal-500/30 dark:bg-teal-950/60 dark:text-teal-200">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{t('landing.heroBadge')}</span>
            </div>

            <h1 className="mt-4 text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
              {t('landing.heroTitle')}
            </h1>

            <p className="mt-4 max-w-2xl text-base leading-relaxed text-[var(--text-secondary)] sm:text-lg">
              {t('landing.heroSubtitle')}
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onStartCheck}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl bg-teal-800 px-6 py-3 text-base font-bold text-white shadow-sm transition hover:bg-teal-900 dark:bg-teal-600 dark:hover:bg-teal-500"
              >
                <span>{t('landing.ctaPrimary')}</span>
                <ArrowRight className="h-5 w-5" />
              </button>

              <button
                type="button"
                onClick={onOpenPaperCheck}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl border border-amber-700/40 bg-amber-50 px-5 py-3 text-base font-bold text-amber-950 transition hover:bg-amber-100 dark:bg-amber-950/40 dark:text-amber-200"
              >
                <FileSearch className="h-5 w-5" />
                <span>{t('landing.ctaPaperCheck')}</span>
              </button>

              <button
                type="button"
                onClick={onBrowseAll}
                className="inline-flex min-h-[50px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-5 py-3 text-sm font-semibold transition hover:opacity-90"
              >
                <span>{t('landing.ctaSecondary')}</span>
              </button>
            </div>
          </div>

          <div className="mx-auto flex flex-col items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-white p-4 shadow-xs">
            <img
              src="/haq-saathi-logo.jpg"
              alt="Haq Saathi Official Logo"
              className="h-44 w-44 object-contain"
            />
          </div>
        </div>

        {/* Stats */}
        <div className="mt-8 grid grid-cols-1 gap-4 border-t border-[var(--border-subtle)] pt-6 sm:grid-cols-3">
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
            <div className="text-2xl font-bold text-teal-800 dark:text-teal-300">{schemeCount || 72}</div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">{t('landing.statSchemes')}</div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
            <div className="text-2xl font-bold text-teal-800 dark:text-teal-300">28 States + 8 UTs</div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">{t('landing.statStates')}</div>
          </div>
          <div className="rounded-2xl bg-[var(--bg-subtle)] p-4">
            <div className="flex items-center gap-2 text-2xl font-bold text-amber-700 dark:text-amber-400">
              <Languages className="h-6 w-6" aria-hidden="true" />
              <span>EN • मराठी • हिन्दी</span>
            </div>
            <div className="text-sm font-medium text-[var(--text-secondary)]">{t('landing.statLanguages')}</div>
          </div>
        </div>
      </section>

      {/* How Gemini + Deterministic Engine Work Together */}
      <section>
        <h2 className="text-2xl font-bold tracking-tight">{t('landing.howItWorksTitle')}</h2>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
          <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <Sparkles className="h-7 w-7 text-amber-700 dark:text-amber-400" />
            <h3 className="mt-3 text-lg font-bold">{t('landing.step1Title')}</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{t('landing.step1Desc')}</p>
          </article>
          <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <Scale className="h-7 w-7 text-teal-700 dark:text-teal-400" />
            <h3 className="mt-3 text-lg font-bold">{t('landing.step2Title')}</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{t('landing.step2Desc')}</p>
          </article>
          <article className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
            <FileSearch className="h-7 w-7 text-teal-700 dark:text-teal-400" />
            <h3 className="mt-3 text-lg font-bold">{t('landing.step3Title')}</h3>
            <p className="mt-2 text-sm text-[var(--text-secondary)]">{t('landing.step3Desc')}</p>
          </article>
        </div>
      </section>

      {/* End-to-End Encryption & Privacy Assurance */}
      <section className="rounded-2xl border border-teal-800/25 bg-teal-50/70 p-6 dark:border-teal-500/30 dark:bg-teal-950/30">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal-800 text-white dark:bg-teal-600">
            <Lock className="h-6 w-6" />
          </div>
          <div>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <ShieldCheck className="h-5 w-5 text-teal-700 dark:text-teal-300" />
              {t('landing.securityTitle')}
            </h2>
            <p className="mt-1.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {t('landing.securityDesc')}
            </p>
            <p className="mt-2 text-xs font-semibold text-teal-900 dark:text-teal-200">
              {t('app.privacyNotice')}
            </p>
          </div>
        </div>
      </section>

      {/* Official Sources */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">{t('landing.officialSourcesTitle')}</h2>
        <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {OFFICIAL_PORTALS.map((portal) => (
            <a
              key={portal.url}
              href={portal.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3.5 py-2 text-xs font-semibold hover:border-teal-700"
            >
              <span>{portal.name}</span>
              <ExternalLink className="h-3.5 w-3.5 shrink-0 opacity-70" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
