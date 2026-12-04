import React, { useState } from 'react';
import { Upload, ShieldCheck, AlertTriangle, CheckCircle2, FileSearch, Lock } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function DocumentChecker({ defaultApplicantName = '' }) {
  const { lang, t } = useI18n();
  const [applicantName, setApplicantName] = useState(defaultApplicantName);
  const [previewUrl, setPreviewUrl] = useState('');
  const [imageBase64, setImageBase64] = useState('');
  const [mimeType, setMimeType] = useState('image/jpeg');
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState('');

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAnalysis(null);
    setError('');
    setMimeType(file.type || 'image/jpeg');

    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || '');
      setPreviewUrl(result);
      setImageBase64(result);
    };
    reader.readAsDataURL(file);
  };

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!imageBase64 || loading) return;
    setLoading(true);
    setError('');
    setAnalysis(null);

    try {
      const res = await fetch('/api/gemini/analyze-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          applicantName,
          lang,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Analysis failed');
      setAnalysis(data.analysis);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-16">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-700 text-white">
            <FileSearch className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold">{t('paperCheck.title')}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('paperCheck.subtitle')}</p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-xl border border-teal-800/25 bg-teal-50/70 p-3.5 text-xs font-medium text-teal-950 dark:border-teal-500/30 dark:bg-teal-950/30 dark:text-teal-200">
          <Lock className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{t('paperCheck.privacyBanner')}</span>
        </div>

        <form onSubmit={handleAnalyze} className="mt-5 space-y-4">
          <div>
            <label htmlFor="doc-applicant-name" className="block text-sm font-semibold">
              {t('paperCheck.applicantNameLabel')}
            </label>
            <input
              id="doc-applicant-name"
              type="text"
              value={applicantName}
              onChange={(e) => setApplicantName(e.target.value)}
              placeholder={t('paperCheck.applicantNamePlaceholder')}
              className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 text-sm"
            />
          </div>

          <div>
            <label htmlFor="doc-file-input" className="block text-sm font-semibold">
              {t('paperCheck.uploadLabel')}
            </label>
            <label
              htmlFor="doc-file-input"
              className="mt-1.5 flex min-h-[110px] cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4 text-center hover:border-teal-700"
            >
              <Upload className="h-6 w-6 text-teal-800 dark:text-teal-300" />
              <span className="mt-2 text-xs font-semibold">{t('paperCheck.uploadLabel')}</span>
              <input
                id="doc-file-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>

          {previewUrl && (
            <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3">
              <img
                src={previewUrl}
                alt="Selected document preview"
                className="mx-auto max-h-56 rounded-lg object-contain"
              />
            </div>
          )}

          <button
            type="submit"
            disabled={!imageBase64 || loading}
            className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-5 text-sm font-bold text-white disabled:opacity-40 dark:bg-teal-600"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>{loading ? t('paperCheck.analyzing') : t('paperCheck.analyzeBtn')}</span>
          </button>
        </form>

        {error && (
          <div role="alert" className="mt-4 rounded-xl border border-red-500/40 bg-red-50 p-3.5 text-xs font-semibold text-red-900">
            {error}
          </div>
        )}

        {analysis && (
          <div className="mt-6 space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-bold">
                {t('paperCheck.docType')}:{' '}
                <span className="rounded-full bg-[var(--bg-surface)] px-2.5 py-0.5 text-xs uppercase">
                  {String(analysis.document_type || 'other').replace(/_/g, ' ')}
                </span>
              </div>

              <span
                className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                  analysis.is_readable
                    ? 'bg-emerald-100 text-emerald-900'
                    : 'bg-red-100 text-red-900'
                }`}
              >
                {analysis.is_readable ? (
                  <>
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    {t('paperCheck.readableYes')}
                  </>
                ) : (
                  <>
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {t('paperCheck.readableNo')}
                  </>
                )}
              </span>
            </div>

            {analysis.extracted_name && (
              <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-xs">
                <div>
                  <strong>{t('paperCheck.holderName')}:</strong> {analysis.extracted_name}
                </div>
                {applicantName && (
                  <div
                    className={`mt-1 font-bold ${
                      analysis.name_mismatch ? 'text-red-700' : 'text-emerald-700'
                    }`}
                  >
                    {analysis.name_mismatch
                      ? `${t('paperCheck.nameMismatchWarn')} (score: ${analysis.name_similarity})`
                      : t('paperCheck.nameMatchOk')}
                  </div>
                )}
              </div>
            )}

            {(analysis.issue_date || analysis.expiry_date) && (
              <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-xs">
                <div>
                  {analysis.issue_date && <span>Issue Date: {analysis.issue_date} • </span>}
                  {analysis.expiry_date && <span>Expiry Date: {analysis.expiry_date}</span>}
                </div>
                <div className={`mt-1 font-bold ${analysis.is_expired ? 'text-red-700' : 'text-emerald-700'}`}>
                  {analysis.is_expired ? t('paperCheck.expiryWarn') : t('paperCheck.expiryOk')}
                </div>
              </div>
            )}

            {analysis.missing_fields?.length > 0 && (
              <div className="rounded-xl bg-amber-50 p-3 text-xs text-amber-950">
                <div className="font-bold">{t('paperCheck.missingFields')}:</div>
                <ul className="mt-1 list-disc pl-4">
                  {analysis.missing_fields.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="rounded-xl bg-[var(--bg-surface)] p-3 text-xs">
              <div className="font-bold">{t('paperCheck.advice')}:</div>
              <p className="mt-1 leading-relaxed text-[var(--text-secondary)]">{analysis.summary_advice}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
