import React, { useState } from 'react';
import { X, Lock, Trash2, LogOut, Bell, Mail } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { encryptProfilePayload } from '../utils/crypto.js';

export default function AccountModal({
  isOpen,
  onClose,
  userEmail,
  sessionToken,
  profile,
  bookmarks = [],
  matchedSchemeIds = [],
  remindersOptIn,
  onLoginSuccess,
  onToggleReminders,
  onLogout,
  onDeleteAllData,
}) {
  const { lang, t } = useI18n();
  const [emailInput, setEmailInput] = useState('');
  const [devToken, setDevToken] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  if (!isOpen) return null;

  const handleRequestLink = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setBusy(true);
    try {
      const res = await fetch('/api/auth/request-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput, lang }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Request failed');
      if (data.devVerifyToken) setDevToken(data.devVerifyToken);
      setStatusMsg(t('account.linkSent'));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleCompleteVerify = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/auth/verify-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token: devToken }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Verification failed');
      setDevToken('');
      onLoginSuccess(data.sessionToken, data.user);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEncryptedProfile = async () => {
    if (!profile || !sessionToken) return;
    setBusy(true);
    setStatusMsg('');
    setErrorMsg('');
    try {
      const envelope = await encryptProfilePayload(profile);
      const res = await fetch('/api/auth/me', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${sessionToken}`,
        },
        body: JSON.stringify({
          encryptedProfile: envelope,
          bookmarks,
          matchedSchemeIds,
          remindersOptIn,
          lang,
        }),
      });
      if (!res.ok) throw new Error('Save failed');
      setStatusMsg(t('account.profileSaved'));
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteData = async () => {
    setBusy(true);
    setStatusMsg('');
    try {
      if (sessionToken) {
        await fetch('/api/auth/me', {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${sessionToken}` },
        });
      }
      onDeleteAllData();
      setStatusMsg(t('account.deleteConfirm'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="account-modal-title"
    >
      <div className="w-full max-w-lg rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id="account-modal-title" className="text-xl font-bold">
              {t('account.title')}
            </h2>
            <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('account.subtitle')}</p>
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

        {!userEmail ? (
          <div className="mt-5 space-y-4">
            <form onSubmit={handleRequestLink} className="space-y-3">
              <label htmlFor="login-email" className="block text-sm font-semibold">
                {t('account.emailLabel')}
              </label>
              <input
                id="login-email"
                type="email"
                required
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="citizen@example.com"
                className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 text-sm"
              />
              <button
                type="submit"
                disabled={busy}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-bold text-white dark:bg-teal-600"
              >
                <Mail className="h-4 w-4" />
                <span>{t('account.sendLink')}</span>
              </button>
            </form>

            {devToken && (
              <button
                type="button"
                onClick={handleCompleteVerify}
                disabled={busy}
                className="min-h-[44px] w-full rounded-xl border border-teal-700 bg-teal-50 px-4 text-sm font-bold text-teal-900 dark:bg-teal-950/60 dark:text-teal-200"
              >
                {t('account.verifyNow')}
              </button>
            )}
          </div>
        ) : (
          <div className="mt-5 space-y-4">
            <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 text-sm">
              {t('account.signedInAs')}: <strong>{userEmail}</strong>
            </div>

            {profile && (
              <button
                type="button"
                onClick={handleSaveEncryptedProfile}
                disabled={busy}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-teal-800 px-4 text-sm font-bold text-white dark:bg-teal-600"
              >
                <Lock className="h-4 w-4" />
                <span>{t('account.saveEncryptedProfile')}</span>
              </button>
            )}

            <div className="rounded-xl border border-[var(--border-subtle)] p-4">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Bell className="h-4 w-4 text-amber-700" />
                <span>{t('account.remindersTitle')}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('account.remindersDesc')}</p>
              <label className="mt-3 flex min-h-[44px] cursor-pointer items-center gap-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={Boolean(remindersOptIn)}
                  onChange={(e) => onToggleReminders(e.target.checked)}
                  className="h-4 w-4 accent-teal-800"
                />
                <span>{t('account.optInToggle')}</span>
              </label>
            </div>

            <div className="text-xs text-[var(--text-secondary)]">
              {t('account.savedSchemesTitle')}: <strong>{bookmarks.length}</strong>
            </div>

            <div className="flex flex-wrap gap-2 border-t border-[var(--border-subtle)] pt-4">
              <button
                type="button"
                onClick={handleDeleteData}
                disabled={busy}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-red-600/40 px-4 text-xs font-bold text-red-700 dark:text-red-400"
              >
                <Trash2 className="h-4 w-4" />
                <span>{t('account.deleteData')}</span>
              </button>

              <button
                type="button"
                onClick={onLogout}
                className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 text-xs font-semibold"
              >
                <LogOut className="h-4 w-4" />
                <span>{t('account.logout')}</span>
              </button>
            </div>
          </div>
        )}

        {statusMsg && (
          <p role="status" className="mt-3 rounded-lg bg-emerald-50 p-2.5 text-xs font-semibold text-emerald-900">
            {statusMsg}
          </p>
        )}
        {errorMsg && (
          <p role="alert" className="mt-3 rounded-lg bg-red-50 p-2.5 text-xs font-semibold text-red-800">
            {errorMsg}
          </p>
        )}
      </div>
    </div>
  );
}
