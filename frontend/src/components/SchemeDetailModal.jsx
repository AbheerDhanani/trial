import React from 'react';
import { X, ExternalLink, CheckCircle2, FileText, ShieldAlert } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function SchemeDetailModal({ item, onClose }) {
  const { t, pickLocalized } = useI18n();
  if (!item) return null;
  const { scheme, evaluation, deadline } = item;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scheme-detail-title"
    >
      <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-block rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-semibold">
              {scheme.level === 'central' ? t('results.card.central') : `${t('results.card.state')} (${scheme.state})`} • {scheme.ministry}
            </span>
            <h2 id="scheme-detail-title" className="mt-2 text-xl font-bold">
              {pickLocalized(scheme.name)}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('app.close')}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-[var(--border-subtle)]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {pickLocalized(scheme.description)}
        </p>

        {/* Financial benefit */}
        <div className="mt-4 rounded-xl bg-teal-50/70 p-4 dark:bg-teal-950/40">
          <div className="text-xs font-bold uppercase tracking-wide text-teal-800 dark:text-teal-300">
            {scheme.benefit_type}
          </div>
          <p className="mt-1 text-sm font-semibold">{pickLocalized(scheme.benefit?.notes)}</p>
        </div>

        {/* Why match / Failed / Missing */}
        {evaluation.matchedReasons.length > 0 && (
          <div className="mt-4">
            <h3 className="text-sm font-bold">{t('results.card.whyMatch')}</h3>
            <ul className="mt-1.5 space-y-1 text-sm">
              {evaluation.matchedReasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2 text-teal-800 dark:text-teal-300">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{pickLocalized(r.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {evaluation.failedConditions.length > 0 && (
          <div className="mt-4 rounded-xl border border-amber-500/30 bg-amber-50/60 p-3 dark:bg-amber-950/30">
            <h3 className="text-sm font-bold text-amber-900 dark:text-amber-300">
              {evaluation.almostEligible ? t('results.card.missingCondition') : t('results.card.failedConditions')}
            </h3>
            <ul className="mt-1.5 space-y-1 text-sm">
              {evaluation.failedConditions.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                  <span>{pickLocalized(r.label)}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {/* Documents required */}
        <div className="mt-4">
          <h3 className="flex items-center gap-1.5 text-sm font-bold">
            <FileText className="h-4 w-4" />
            {t('results.card.documents')}
          </h3>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-[var(--text-secondary)]">
            {(scheme.documents_required || []).map((doc, idx) => (
              <li key={idx}>{pickLocalized(doc)}</li>
            ))}
          </ul>
        </div>

        {/* How to apply */}
        <div className="mt-4">
          <h3 className="text-sm font-bold">{t('results.card.howToApply')}</h3>
          <p className="mt-1 text-sm text-[var(--text-secondary)]">{pickLocalized(scheme.how_to_apply)}</p>
        </div>

        {/* Official links & verification */}
        <div className="mt-5 border-t border-[var(--border-subtle)] pt-4 text-xs text-[var(--text-secondary)]">
          <div>
            {t('app.lastVerified')}: <strong>{scheme.last_verified_date}</strong> •{' '}
            {deadline.closeDate ? `Close date: ${deadline.closeDate}` : deadline.typicalWindow || t('app.checkOfficialPortal')}
          </div>
          <div className="mt-1 font-semibold text-amber-800 dark:text-amber-300">
            {t('app.confirmOfficial')}. {t('app.disclaimer')}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            <a
              href={scheme.official_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white dark:bg-teal-600"
            >
              <span>{t('results.card.applyOfficial')}</span>
              <ExternalLink className="h-4 w-4" />
            </a>
            {(scheme.source_urls || []).map((u) => (
              <a
                key={u}
                href={u}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-3 py-2 text-xs font-medium"
              >
                <span>{u}</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
