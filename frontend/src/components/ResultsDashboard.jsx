import React, { useMemo, useState } from 'react';
import {
  Volume2,
  VolumeX,
  Bookmark,
  BookmarkCheck,
  ExternalLink,
  Eye,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Award,
  Sparkles,
} from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { isSpeechSynthesisSupported, speakText, stopSpeaking } from '../utils/voice.js';

function formatBenefit(benefit, t) {
  if (!benefit) return t('app.checkOfficialPortal');
  const freq = benefit.frequency === 'monthly' ? '/mo' : benefit.frequency === 'annual' ? '/yr' : '';
  if (benefit.amount && benefit.min && benefit.max && benefit.min !== benefit.max) {
    return `₹${benefit.min.toLocaleString('en-IN')} – ₹${benefit.max.toLocaleString('en-IN')}${freq}`;
  }
  if (benefit.amount) {
    return `₹${benefit.amount.toLocaleString('en-IN')}${freq}`;
  }
  if (benefit.max && !benefit.min) {
    return `Up to ₹${benefit.max.toLocaleString('en-IN')}${freq}`;
  }
  if (benefit.min && benefit.max) {
    return `₹${benefit.min.toLocaleString('en-IN')} – ₹${benefit.max.toLocaleString('en-IN')}${freq}`;
  }
  return t('app.checkOfficialPortal');
}

export default function ResultsDashboard({
  results,
  bookmarks = [],
  onToggleBookmark,
  onEditProfile,
  onSelectScheme,
  isBrowseMode = false,
}) {
  const { lang, t, pickLocalized } = useI18n();
  const [activeTab, setActiveTab] = useState('eligible');
  const [activeFilter, setActiveFilter] = useState('all');
  const [speakingId, setSpeakingId] = useState(null);
  const [voiceWarning, setVoiceWarning] = useState('');
  const [aiExplanations, setAiExplanations] = useState({});
  const [explainingId, setExplainingId] = useState(null);

  const handleExplainRejection = async (item) => {
    const id = item.scheme.id;
    setExplainingId(id);
    try {
      const res = await fetch('/api/gemini/explain-rejection', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          schemeId: id,
          failedConditions: item.evaluation.failedConditions.map((f) => pickLocalized(f.label)),
          lang,
        }),
      });
      const data = await res.json();
      if (data.explanation) {
        setAiExplanations((prev) => ({ ...prev, [id]: data.explanation }));
      }
    } finally {
      setExplainingId(null);
    }
  };

  const counts = useMemo(() => {
    const c = {
      eligible: 0,
      potentially_eligible: 0,
      almost_eligible: 0,
      not_eligible: 0,
      unable_to_verify: 0,
      open: 0,
      closingSoon: 0,
      scholarships: 0,
      farmers: 0,
    };
    for (const r of results) {
      c[r.group] = (c[r.group] || 0) + 1;
      if (r.deadline.status === 'open' || r.deadline.status === 'closing_soon' || r.deadline.status === 'ongoing') {
        if (r.group === 'eligible' || r.group === 'potentially_eligible' || isBrowseMode) c.open++;
      }
      if (r.deadline.status === 'closing_soon') c.closingSoon++;
      if (r.group === 'eligible' || isBrowseMode) {
        if (r.scheme.category === 'student') c.scholarships++;
        if (r.scheme.category === 'farmer') c.farmers++;
      }
    }
    return c;
  }, [results, isBrowseMode]);

  const filtered = useMemo(() => {
    return results.filter((item) => {
      if (!isBrowseMode && item.group !== activeTab) return false;
      const s = item.scheme;
      switch (activeFilter) {
        case 'all':
          return true;
        case 'merit':
        case 'pwd':
        case 'caste':
        case 'general':
        case 'income':
          return (s.sub_categories || []).includes(activeFilter);
        case 'central':
        case 'state':
          return s.level === activeFilter;
        case 'open':
          return ['open', 'closing_soon', 'ongoing'].includes(item.deadline.status);
        case 'scholarship':
        case 'subsidy':
        case 'loan':
        case 'insurance':
        case 'pension':
          return s.benefit_type === activeFilter;
        default:
          return true;
      }
    });
  }, [results, activeTab, activeFilter, isBrowseMode]);

  const handleSpeak = (item) => {
    if (speakingId === item.scheme.id) {
      stopSpeaking();
      setSpeakingId(null);
      return;
    }
    if (!isSpeechSynthesisSupported()) {
      setVoiceWarning(t('form.voiceUnsupported'));
      return;
    }
    const text = `${pickLocalized(item.scheme.name)}. ${pickLocalized(item.scheme.benefit?.notes)}. ${pickLocalized(item.scheme.how_to_apply)}`;
    setSpeakingId(item.scheme.id);
    const ok = speakText(text, lang, () => setSpeakingId(null));
    if (!ok) {
      setSpeakingId(null);
      setVoiceWarning(t('form.voiceUnsupported'));
    }
  };

  const renderDeadlineBadge = (dl) => {
    if (dl.status === 'closing_soon') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-red-100 px-2.5 py-1 text-xs font-bold text-red-800 dark:bg-red-950/70 dark:text-red-200">
          <Clock className="h-3.5 w-3.5" />
          {t('results.deadlines.closingSoon')} ({dl.daysLeft} {t('results.deadlines.daysLeft')})
        </span>
      );
    }
    if (dl.status === 'open') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-1 text-xs font-bold text-emerald-900 dark:bg-emerald-950/70 dark:text-emerald-200">
          <Clock className="h-3.5 w-3.5" />
          {t('results.deadlines.open')} {dl.daysLeft !== null ? `(${dl.daysLeft} ${t('results.deadlines.daysLeft')})` : ''}
        </span>
      );
    }
    if (dl.status === 'closed') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-stone-200 px-2.5 py-1 text-xs font-bold text-stone-800 dark:bg-stone-800 dark:text-stone-200">
          {t('results.deadlines.closed')} {dl.typicalWindow ? `• ${dl.typicalWindow}` : ''}
        </span>
      );
    }
    if (dl.status === 'ongoing') {
      return (
        <span className="inline-flex items-center gap-1 rounded-full bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900 dark:bg-teal-950/70 dark:text-teal-200">
          {t('results.deadlines.ongoing')}
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/70 dark:text-amber-200">
        {t('results.deadlines.expected')}: {dl.typicalWindow || t('app.checkOfficialPortal')}
      </span>
    );
  };

  return (
    <div className="space-y-6 pb-16">
      {/* Header & Summary */}
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{t('results.title')}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('results.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={onEditProfile}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-4 py-2 text-sm font-semibold"
          >
            <Edit3 className="h-4 w-4" />
            <span>{t('results.editProfile')}</span>
          </button>
        </div>

        {!isBrowseMode && (
          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: t('results.summary.eligible'), val: counts.eligible, color: 'text-teal-800 dark:text-teal-300' },
              { label: t('results.summary.potentiallyEligible'), val: counts.potentially_eligible, color: 'text-amber-700 dark:text-amber-300' },
              { label: t('results.summary.almostEligible'), val: counts.almost_eligible, color: 'text-orange-700 dark:text-orange-300' },
              { label: t('results.summary.openNow'), val: counts.open, color: 'text-emerald-700 dark:text-emerald-300' },
              { label: t('results.summary.scholarships'), val: counts.scholarships, color: 'text-teal-800 dark:text-teal-300' },
              { label: t('results.summary.farmerSchemes'), val: counts.farmers, color: 'text-teal-800 dark:text-teal-300' },
            ].map((stat) => (
              <div key={stat.label} className="rounded-xl bg-[var(--bg-subtle)] p-3">
                <div className={`text-2xl font-bold ${stat.color}`}>{stat.val}</div>
                <div className="text-xs font-medium text-[var(--text-secondary)]">{stat.label}</div>
              </div>
            ))}
          </div>
        )}

        <p className="mt-4 text-xs text-[var(--text-secondary)]">{t('results.rankingNotice')}</p>
      </div>

      {voiceWarning && (
        <div role="alert" className="rounded-xl border border-amber-500/40 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-950">
          {voiceWarning}
        </div>
      )}

      {/* Classification Tabs */}
      {!isBrowseMode && (
        <div className="flex flex-wrap gap-2" role="tablist" aria-label="Eligibility classification">
          {['eligible', 'potentially_eligible', 'almost_eligible', 'not_eligible', 'unable_to_verify'].map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-bold transition ${
                activeTab === tab
                  ? 'border-teal-800 bg-teal-800 text-white dark:bg-teal-600'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
              }`}
            >
              {t(`results.tabs.${tab}`)} ({counts[tab] || 0})
            </button>
          ))}
        </div>
      )}

      {/* Attribute Filters */}
      <div className="flex flex-wrap gap-2" aria-label="Filters">
        {[
          'all',
          'open',
          'merit',
          'pwd',
          'caste',
          'general',
          'income',
          'central',
          'state',
          'scholarship',
          'subsidy',
          'loan',
          'insurance',
          'pension',
        ].map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setActiveFilter(f)}
            className={`min-h-[38px] rounded-full border px-3.5 py-1 text-xs font-semibold ${
              activeFilter === f
                ? 'border-amber-700 bg-amber-700 text-white'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
            }`}
          >
            {t(`results.filters.${f}`)}
          </button>
        ))}
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center text-sm text-[var(--text-secondary)]">
          {t('results.noMatches')}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {filtered.map((item) => {
            const { scheme, evaluation, deadline } = item;
            const isSaved = bookmarks.includes(scheme.id);
            const isSpeaking = speakingId === scheme.id;
            return (
              <article
                key={scheme.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-sm"
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="rounded-full bg-[var(--bg-subtle)] px-2.5 py-1 text-xs font-bold">
                      {scheme.level === 'central'
                        ? t('results.card.central')
                        : `${t('results.card.state')} • ${scheme.state}`}{' '}
                      • {scheme.benefit_type}
                    </span>
                    {renderDeadlineBadge(deadline)}
                  </div>

                  <h2 className="mt-3 text-lg font-bold leading-snug">{pickLocalized(scheme.name)}</h2>
                  <p className="mt-1 text-xs font-medium text-[var(--text-secondary)]">{scheme.ministry}</p>

                  {scheme.ranking_data?.uptake_tier === 'very_high' && (
                    <div className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-teal-800 dark:text-teal-300">
                      <Award className="h-3.5 w-3.5" />
                      <span>{t('results.card.beneficiaryRank')}</span>
                    </div>
                  )}

                  <div className="mt-3 rounded-xl bg-teal-50/70 px-3.5 py-2.5 dark:bg-teal-950/40">
                    <div className="text-base font-bold text-teal-900 dark:text-teal-200">
                      {formatBenefit(scheme.benefit, t)}
                    </div>
                    <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
                      {pickLocalized(scheme.benefit?.notes)}
                    </p>
                  </div>

                  {evaluation.matchedReasons.length > 0 && (
                    <div className="mt-3">
                      <div className="text-xs font-bold uppercase tracking-wide text-[var(--text-secondary)]">
                        {t('results.card.whyMatch')}
                      </div>
                      <ul className="mt-1 space-y-0.5 text-xs">
                        {evaluation.matchedReasons.slice(0, 3).map((m, idx) => (
                          <li key={idx} className="flex items-start gap-1.5 text-teal-800 dark:text-teal-300">
                            <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                            <span>{pickLocalized(m.label)}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {evaluation.missingInfo.length > 0 && (
                    <div className="mt-2.5 rounded-lg bg-amber-50/70 p-2 text-xs dark:bg-amber-950/30">
                      <span className="font-bold">{t('results.card.missingInfo')}: </span>
                      {evaluation.missingInfo.map((m) => pickLocalized(m.label)).join('; ')}
                    </div>
                  )}

                  {evaluation.failedConditions.length > 0 && (
                    <div className="mt-2.5 rounded-lg bg-amber-50/70 p-2.5 text-xs dark:bg-amber-950/30">
                      <div className="flex items-center gap-1 font-bold text-amber-900 dark:text-amber-300">
                        <AlertTriangle className="h-3.5 w-3.5" />
                        <span>
                          {evaluation.almostEligible
                            ? t('results.card.missingCondition')
                            : t('results.card.failedConditions')}
                        </span>
                      </div>
                      <ul className="mt-1 list-disc pl-4">
                        {evaluation.failedConditions.map((f, idx) => (
                          <li key={idx}>{pickLocalized(f.label)}</li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => handleExplainRejection(item)}
                        disabled={explainingId === scheme.id}
                        className="mt-2 inline-flex items-center gap-1 rounded-lg bg-amber-700 px-2.5 py-1 text-[11px] font-bold text-white"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>{explainingId === scheme.id ? '...' : t('results.card.explainWhy')}</span>
                      </button>
                      {aiExplanations[scheme.id] && (
                        <p className="mt-2 rounded-lg bg-[var(--bg-surface)] p-2 text-[11px] leading-relaxed">
                          {aiExplanations[scheme.id]}
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-3 text-xs text-[var(--text-secondary)]">
                    <span className="font-bold">{t('results.card.documents')}: </span>
                    {(scheme.documents_required || [])
                      .slice(0, 3)
                      .map((d) => pickLocalized(d))
                      .join(', ')}
                  </div>
                </div>

                <div className="mt-4 border-t border-[var(--border-subtle)] pt-3">
                  <div className="flex items-center justify-between text-[11px] text-[var(--text-secondary)]">
                    <span>
                      {t('app.lastVerified')}: {scheme.last_verified_date}
                    </span>
                    <span className="font-semibold">{t('app.confirmOfficial')}</span>
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onSelectScheme(item)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] px-3 py-1.5 text-xs font-bold"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      <span>{t('results.card.viewDetails')}</span>
                    </button>

                    <a
                      href={scheme.official_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl bg-teal-800 px-3.5 py-1.5 text-xs font-bold text-white dark:bg-teal-600"
                    >
                      <span>{t('results.card.applyOfficial')}</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>

                    <button
                      type="button"
                      onClick={() => handleSpeak(item)}
                      aria-label={isSpeaking ? t('results.card.stopReading') : t('results.card.readAloud')}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                      <span>{isSpeaking ? t('results.card.stopReading') : t('results.card.readAloud')}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onToggleBookmark(scheme.id)}
                      aria-pressed={isSaved}
                      className="inline-flex min-h-[42px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-2.5 py-1.5 text-xs font-semibold"
                    >
                      {isSaved ? <BookmarkCheck className="h-4 w-4 text-teal-700" /> : <Bookmark className="h-4 w-4" />}
                      <span>{isSaved ? t('results.card.bookmarked') : t('results.card.bookmark')}</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Next steps */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <h2 className="text-lg font-bold">{t('results.nextStepsTitle')}</h2>
        <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm text-[var(--text-secondary)]">
          {(Array.isArray(t('results.nextStepsItems')) ? t('results.nextStepsItems') : []).map((step, i) => (
            <li key={i}>{step}</li>
          ))}
        </ul>
      </section>
    </div>
  );
}
