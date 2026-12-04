import React from 'react';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function NotFoundPage({ onGoHome }) {
  const { t } = useI18n();
  return (
    <div className="mx-auto max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
      <div className="text-5xl font-bold text-[var(--text-secondary)]">404</div>
      <h1 className="mt-3 text-2xl font-bold">{t('app.notFoundTitle')}</h1>
      <p className="mt-2 text-sm text-[var(--text-secondary)]">{t('app.notFoundBody')}</p>
      <button
        type="button"
        onClick={onGoHome}
        className="mt-6 min-h-[44px] rounded-xl bg-teal-800 px-5 py-2.5 text-sm font-bold text-white dark:bg-teal-600"
      >
        {t('app.returnHome')}
      </button>
    </div>
  );
}
