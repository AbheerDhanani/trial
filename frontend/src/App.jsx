import React, { useEffect, useMemo, useState } from 'react';
import { I18nProvider, useI18n } from './i18n/I18nContext.jsx';
import Header from './components/Header.jsx';
import LandingPage from './components/LandingPage.jsx';
import EligibilityForm from './components/EligibilityForm.jsx';
import ResultsDashboard from './components/ResultsDashboard.jsx';
import SchemeDetailModal from './components/SchemeDetailModal.jsx';
import ChatbotWidget from './components/ChatbotWidget.jsx';
import AccountModal from './components/AccountModal.jsx';
import AdminWorkspace from './components/AdminWorkspace.jsx';
import DocumentChecker from './components/DocumentChecker.jsx';
import NotFoundPage from './components/NotFoundPage.jsx';
import {
  applyVisualPreferences,
  CONTRAST_KEY,
  getInitialTheme,
  TEXT_SIZE_KEY,
  THEME_KEY,
} from './utils/theme.js';
import { decryptProfilePayload } from './utils/crypto.js';
import { evaluateAndRankSchemes } from '@engine/ranker.js';
import { evaluateDeadline } from '@engine/deadlines.js';

const BLOCKED_ADMIN_REGEX = /^\/(?:adm|admin)(?:\/|$)/i;

function AppShell() {
  const { lang, t } = useI18n();
  const [schemes, setSchemes] = useState([]);
  const [loadingSchemes, setLoadingSchemes] = useState(true);
  const [view, setView] = useState('landing'); // landing | form | results | browse
  const [profile, setProfile] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [chatOpen, setChatOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  // Visual & accessibility preferences
  const [theme, setTheme] = useState(getInitialTheme);
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem(CONTRAST_KEY) === 'true');
  const [textSize, setTextSize] = useState(() => localStorage.getItem(TEXT_SIZE_KEY) || 'normal');

  // Optional logged-in session state
  const [sessionToken, setSessionToken] = useState(() => localStorage.getItem('haq_saathi_session') || '');
  const [userEmail, setUserEmail] = useState(() => localStorage.getItem('haq_saathi_email') || '');
  const [bookmarks, setBookmarks] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('haq_saathi_bookmarks') || '[]');
    } catch {
      return [];
    }
  });
  const [remindersOptIn, setRemindersOptIn] = useState(false);

  const currentPath = typeof window !== 'undefined' ? window.location.pathname : '/';
  const configuredAdminSlug = (import.meta.env.VITE_ADMIN_PATH || '').trim();
  const isBlockedAdminPath = BLOCKED_ADMIN_REGEX.test(currentPath);
  const isSecretAdminRoute =
    Boolean(configuredAdminSlug) &&
    !/^(adm|admin)$/i.test(configuredAdminSlug) &&
    currentPath === `/${configuredAdminSlug}`;

  useEffect(() => {
    applyVisualPreferences({ theme, highContrast, textSize });
    try {
      localStorage.setItem(THEME_KEY, theme);
      localStorage.setItem(CONTRAST_KEY, String(highContrast));
      localStorage.setItem(TEXT_SIZE_KEY, textSize);
    } catch {
      // ignore
    }
  }, [theme, highContrast, textSize]);

  useEffect(() => {
    fetch('/api/schemes')
      .then((r) => r.json())
      .then((data) => setSchemes(data.schemes || []))
      .catch(() => {})
      .finally(() => setLoadingSchemes(false));
  }, []);

  // Restore logged-in user encrypted profile if session exists
  useEffect(() => {
    if (!sessionToken) return;
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${sessionToken}` } })
      .then((r) => (r.ok ? r.json() : null))
      .then(async (user) => {
        if (!user) return;
        setUserEmail(user.email);
        setBookmarks(user.bookmarks || []);
        setRemindersOptIn(Boolean(user.remindersOptIn));
        if (user.encryptedProfile) {
          const decrypted = await decryptProfilePayload(user.encryptedProfile).catch(() => null);
          if (decrypted) setProfile(decrypted);
        }
      })
      .catch(() => {});
  }, [sessionToken]);

  const results = useMemo(() => {
    if (view === 'browse') {
      return schemes.map((scheme) => ({
        scheme,
        evaluation: { status: 'eligible', almostEligible: false, matchedReasons: [], failedConditions: [], missingInfo: [] },
        group: 'eligible',
        deadline: evaluateDeadline(scheme.application_window),
      }));
    }
    if (!profile) return [];
    return evaluateAndRankSchemes(schemes, profile);
  }, [schemes, profile, view]);

  const matchedSchemeIds = useMemo(
    () => results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id),
    [results]
  );

  const handleToggleBookmark = async (schemeId) => {
    const next = bookmarks.includes(schemeId)
      ? bookmarks.filter((id) => id !== schemeId)
      : [...bookmarks, schemeId];
    setBookmarks(next);
    try {
      localStorage.setItem('haq_saathi_bookmarks', JSON.stringify(next));
    } catch {
      // ignore
    }
    if (sessionToken) {
      fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify({ bookmarks: next, matchedSchemeIds, lang }),
      }).catch(() => {});
    }
  };

  const handleToggleReminders = async (enabled) => {
    setRemindersOptIn(enabled);
    if (sessionToken) {
      await fetch('/api/auth/me', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}` },
        body: JSON.stringify({ remindersOptIn: enabled, bookmarks, matchedSchemeIds, lang }),
      }).catch(() => {});
    }
  };

  const handleLoginSuccess = async (token, user) => {
    setSessionToken(token);
    setUserEmail(user.email);
    setBookmarks(user.bookmarks || []);
    setRemindersOptIn(Boolean(user.remindersOptIn));
    localStorage.setItem('haq_saathi_session', token);
    localStorage.setItem('haq_saathi_email', user.email);
    if (user.encryptedProfile && !profile) {
      const dec = await decryptProfilePayload(user.encryptedProfile).catch(() => null);
      if (dec) setProfile(dec);
    }
  };

  const handleLogout = () => {
    setSessionToken('');
    setUserEmail('');
    localStorage.removeItem('haq_saathi_session');
    localStorage.removeItem('haq_saathi_email');
  };

  const handleDeleteAllData = () => {
    handleLogout();
    setBookmarks([]);
    setRemindersOptIn(false);
    setProfile(null);
    localStorage.removeItem('haq_saathi_bookmarks');
    localStorage.removeItem('haq_saathi_device_secret_v1');
  };

  const cycleTextSize = () => {
    setTextSize((cur) => (cur === 'normal' ? 'large' : cur === 'large' ? 'xl' : 'normal'));
  };

  return (
    <div className="min-h-screen flex flex-col">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
        highContrast={highContrast}
        onToggleContrast={() => setHighContrast((prev) => !prev)}
        textSize={textSize}
        onCycleTextSize={cycleTextSize}
        currentView={view}
        onNavigate={(nextView) => {
          if (isBlockedAdminPath || isSecretAdminRoute) {
            window.history.pushState({}, '', '/');
          }
          setView(nextView);
        }}
        userEmail={userEmail}
        onOpenAccount={() => setAccountOpen(true)}
        onOpenChat={() => setChatOpen(true)}
      />

      <main id="main-content" className="mx-auto w-full max-w-6xl flex-1 px-4 pt-6">
        {isBlockedAdminPath ? (
          <NotFoundPage onGoHome={() => (window.location.href = '/')} />
        ) : isSecretAdminRoute ? (
          <AdminWorkspace slug={configuredAdminSlug} />
        ) : loadingSchemes ? (
          <div className="py-16 text-center text-sm font-medium">{t('app.loading')}</div>
        ) : view === 'landing' ? (
          <LandingPage
            schemeCount={schemes.length}
            onStartCheck={() => setView('form')}
            onOpenPaperCheck={() => setView('paperCheck')}
            onBrowseAll={() => setView('browse')}
          />
        ) : view === 'paperCheck' ? (
          <DocumentChecker defaultApplicantName={profile?.full_name || ''} />
        ) : view === 'form' ? (
          <EligibilityForm
            initialProfile={profile}
            onSubmit={(submittedProfile) => {
              setProfile(submittedProfile);
              setView('results');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        ) : (
          <ResultsDashboard
            results={results}
            bookmarks={bookmarks}
            onToggleBookmark={handleToggleBookmark}
            onEditProfile={() => setView('form')}
            onSelectScheme={(item) => setSelectedItem(item)}
            isBrowseMode={view === 'browse'}
          />
        )}
      </main>

      <footer className="border-t border-[var(--border-subtle)] bg-[var(--bg-surface)] py-5 text-center text-xs text-[var(--text-secondary)]">
        <div className="mx-auto max-w-6xl space-y-1 px-4">
          <p className="font-semibold">{t('app.disclaimer')}</p>
          <p>{t('app.privacyNotice')}</p>
        </div>
      </footer>

      <SchemeDetailModal item={selectedItem} onClose={() => setSelectedItem(null)} />

      <AccountModal
        isOpen={accountOpen}
        onClose={() => setAccountOpen(false)}
        userEmail={userEmail}
        sessionToken={sessionToken}
        profile={profile}
        bookmarks={bookmarks}
        matchedSchemeIds={matchedSchemeIds}
        remindersOptIn={remindersOptIn}
        onLoginSuccess={handleLoginSuccess}
        onToggleReminders={handleToggleReminders}
        onLogout={handleLogout}
        onDeleteAllData={handleDeleteAllData}
      />

      {!isBlockedAdminPath && (
        <ChatbotWidget
          isOpen={chatOpen}
          onToggle={() => setChatOpen((prev) => !prev)}
          results={results}
          userProfile={profile}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <AppShell />
    </I18nProvider>
  );
}
