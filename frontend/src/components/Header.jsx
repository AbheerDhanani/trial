import React from 'react';
import { ShieldCheck, Sun, Moon, Contrast, Type, UserCheck, MessageSquare, FileSearch } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';

export default function Header({
  theme,
  onToggleTheme,
  highContrast,
  onToggleContrast,
  textSize,
  onCycleTextSize,
  onNavigate,
  currentView,
  userEmail,
  onOpenAccount,
  onOpenChat,
}) {
  const { lang, setLang, t } = useI18n();

  return (
    <header className="sticky top-0 z-30 border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95 backdrop-blur">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-amber-500 focus:px-4 focus:py-2 focus:font-semibold focus:text-black"
      >
        Skip to main content
      </a>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2.5">
        <button
          type="button"
          onClick={() => onNavigate('landing')}
          className="flex min-h-[44px] items-center gap-2.5 rounded-xl text-left"
        >
          <img
            src="/haq-saathi-logo.jpg"
            alt="Haq Saathi Logo"
            className="h-11 w-11 rounded-xl border border-[var(--border-subtle)] bg-white object-contain p-0.5 shadow-xs"
          />
          <span>
            <span className="block text-base font-bold tracking-tight sm:text-lg">
              {t('app.name')}
            </span>
            <span
              className="hidden items-center gap-1 text-[11px] font-semibold text-teal-800 dark:text-teal-300 sm:inline-flex"
              title={t('app.e2eeTooltip')}
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {t('app.e2eeBadge')}
            </span>
          </span>
        </button>

        <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('form')}
            className={`min-h-[42px] rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              currentView === 'form' || currentView === 'results'
                ? 'bg-teal-800 text-white dark:bg-teal-600'
                : 'hover:bg-[var(--bg-subtle)]'
            }`}
          >
            {t('nav.checkEligibility')}
          </button>

          <button
            type="button"
            onClick={() => onNavigate('paperCheck')}
            className={`inline-flex min-h-[42px] items-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-semibold transition ${
              currentView === 'paperCheck'
                ? 'bg-amber-700 text-white'
                : 'hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <FileSearch className="h-4 w-4" aria-hidden="true" />
            <span>{t('nav.paperCheck')}</span>
          </button>

          <label className="sr-only" htmlFor="lang-switcher">
            {t('nav.language')}
          </label>
          <select
            id="lang-switcher"
            value={lang}
            onChange={(e) => setLang(e.target.value)}
            aria-label={t('nav.language')}
            className="min-h-[42px] rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1.5 text-sm font-medium"
          >
            <option value="en">English</option>
            <option value="mr">मराठी</option>
            <option value="hi">हिन्दी</option>
          </select>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
            title={theme === 'dark' ? t('nav.themeLight') : t('nav.themeDark')}
            className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle)]"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>

          <button
            type="button"
            onClick={onToggleContrast}
            aria-pressed={highContrast}
            aria-label={t('nav.highContrast')}
            title={t('nav.highContrast')}
            className={`flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[var(--border-subtle)] ${
              highContrast ? 'bg-amber-400 text-black' : 'hover:bg-[var(--bg-subtle)]'
            }`}
          >
            <Contrast className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onCycleTextSize}
            aria-label={`${t('nav.textSize')}: ${textSize}`}
            title={`${t('nav.textSize')}: ${textSize}`}
            className="flex min-h-[42px] items-center gap-1 rounded-xl border border-[var(--border-subtle)] px-2.5 text-xs font-bold hover:bg-[var(--bg-subtle)]"
          >
            <Type className="h-4 w-4" />
            <span className="uppercase">{textSize === 'normal' ? 'A' : textSize === 'large' ? 'A+' : 'A++'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenChat}
            className="hidden min-h-[42px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-3 text-sm font-medium hover:bg-[var(--bg-subtle)] lg:inline-flex"
          >
            <MessageSquare className="h-4 w-4 text-teal-700 dark:text-teal-300" />
            <span>{t('chat.buttonLabel')}</span>
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            className="flex min-h-[42px] items-center gap-1.5 rounded-xl border border-teal-800/30 bg-teal-50 px-3 text-sm font-semibold text-teal-900 hover:bg-teal-100 dark:border-teal-500/40 dark:bg-teal-950/50 dark:text-teal-200"
          >
            <UserCheck className="h-4 w-4" />
            <span>{userEmail ? t('nav.account') : t('nav.login')}</span>
          </button>
        </nav>
      </div>
    </header>
  );
}
