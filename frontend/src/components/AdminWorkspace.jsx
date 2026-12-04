import React, { useState } from 'react';
import { Shield, CheckCircle, AlertTriangle } from 'lucide-react';

export default function AdminWorkspace({ slug }) {
  const [accessKey, setAccessKey] = useState('');
  const [token, setToken] = useState('');
  const [schemes, setSchemes] = useState([]);
  const [error, setError] = useState('');

  const handleAuthenticate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const res = await fetch(`/api/governance/${encodeURIComponent(slug)}/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ accessKey }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Unauthorized');
      setToken(data.token);
      setAccessKey('');

      const listRes = await fetch(`/api/governance/${encodeURIComponent(slug)}/schemes`, {
        headers: { Authorization: `Bearer ${data.token}` },
      });
      const listData = await listRes.json();
      setSchemes(listData.schemes || []);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleMarkVerifiedToday = async (scheme) => {
    const today = new Date().toISOString().slice(0, 10);
    const res = await fetch(`/api/governance/${encodeURIComponent(slug)}/schemes/${scheme.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ last_verified_date: today, verification_status: 'verified' }),
    });
    if (res.ok) {
      const { scheme: updated } = await res.json();
      setSchemes((prev) =>
        prev.map((s) => (s.id === updated.id ? { ...updated, staleOver30Days: false, ageDays: 0 } : s))
      );
    }
  };

  const handleToggleActive = async (scheme) => {
    const res = await fetch(`/api/governance/${encodeURIComponent(slug)}/schemes/${scheme.id}`, {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ is_active: scheme.is_active === false }),
    });
    if (res.ok) {
      const { scheme: updated } = await res.json();
      setSchemes((prev) => prev.map((s) => (s.id === updated.id ? { ...s, ...updated } : s)));
    }
  };

  if (!token) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6">
        <div className="flex items-center gap-2 text-lg font-bold">
          <Shield className="h-5 w-5 text-teal-800" />
          <span>Authorized Scheme Governance</span>
        </div>
        <form onSubmit={handleAuthenticate} className="mt-4 space-y-3">
          <label htmlFor="gov-key" className="block text-sm font-semibold">
            Access Key
          </label>
          <input
            id="gov-key"
            type="password"
            required
            value={accessKey}
            onChange={(e) => setAccessKey(e.target.value)}
            className="min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm"
          />
          {error && <p className="text-xs font-semibold text-red-600">{error}</p>}
          <button
            type="submit"
            className="min-h-[44px] w-full rounded-xl bg-teal-800 text-sm font-bold text-white"
          >
            Authenticate
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Scheme Governance ({schemes.length} schemes)</h1>
      <div className="space-y-2">
        {schemes.map((s) => (
          <div
            key={s.id}
            className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 text-sm"
          >
            <div>
              <div className="font-bold">{s.name?.en || s.id}</div>
              <div className="text-xs text-[var(--text-secondary)]">
                Verified: {s.last_verified_date} • Status: {s.is_active === false ? 'Inactive' : 'Active'}
                {s.staleOver30Days && (
                  <span className="ml-2 inline-flex items-center gap-1 font-bold text-amber-700">
                    <AlertTriangle className="h-3 w-3" /> Stale ({s.ageDays}d)
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => handleMarkVerifiedToday(s)}
                className="inline-flex min-h-[38px] items-center gap-1 rounded-lg bg-teal-800 px-3 text-xs font-bold text-white"
              >
                <CheckCircle className="h-3.5 w-3.5" /> Verify Today
              </button>
              <button
                type="button"
                onClick={() => handleToggleActive(s)}
                className="min-h-[38px] rounded-lg border border-[var(--border-subtle)] px-3 text-xs font-semibold"
              >
                {s.is_active === false ? 'Activate' : 'Deactivate'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
