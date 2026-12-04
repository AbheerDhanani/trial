import React, { useState, useRef, useEffect } from 'react';
import { MessageSquare, Send, X, Mic, MicOff, ThumbsUp, ThumbsDown, ExternalLink, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { isSpeechRecognitionSupported, startVoiceRecognition } from '../utils/voice.js';

export default function ChatbotWidget({ isOpen, onToggle, results = [], userProfile = null }) {
  const { lang, t, pickLocalized } = useI18n();
  const [messages, setMessages] = useState([
    { id: 'welcome', role: 'assistant', text: null, sources: [], feedback: null },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [micNote, setMicNote] = useState('');
  const [geminiMode, setGeminiMode] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async (textToSend) => {
    const clean = (textToSend ?? input).trim();
    if (!clean || loading) return;
    if (clean.length > 600) return;

    const userMsg = { id: Date.now() + '-u', role: 'user', text: clean };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setMicNote('');
    setLoading(true);

    const resultsSummary = results.slice(0, 14).map((r) => ({
      id: r.scheme.id,
      name: pickLocalized(r.scheme.name),
      group: r.group,
      status: r.evaluation.status,
      deadline: r.deadline.status,
      failedConditions: (r.evaluation.failedConditions || []).map((f) => pickLocalized(f.label)),
      matchedReasons: (r.evaluation.matchedReasons || []).map((m) => pickLocalized(m.label)),
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          lang,
          resultsSummary,
          userProfile,
          history: nextHistory.slice(-8).map((m) => ({
            id: m.id,
            role: m.role,
            text: m.id === 'welcome' ? t('chat.welcome') : m.text,
          })),
        }),
      });

      if (res.status === 429) {
        setMessages((prev) => [
          ...prev,
          { id: Date.now() + '-r', role: 'assistant', text: t('chat.rateLimited'), sources: [] },
        ]);
        return;
      }

      if (!res.ok) throw new Error('Chat request failed');
      const data = await res.json();
      if (data.mode) setGeminiMode(data.mode);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + '-a',
          role: 'assistant',
          text: data.reply || t('chat.errorFriendly'),
          sources: data.sources || [],
          feedback: null,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { id: Date.now() + '-e', role: 'assistant', text: t('chat.errorFriendly'), sources: [] },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleVoiceQuestion = () => {
    if (listening) return;
    if (!isSpeechRecognitionSupported()) {
      setMicNote(t('form.voiceUnsupported'));
      return;
    }
    setListening(true);
    setMicNote(t('chat.listening'));
    startVoiceRecognition({
      lang,
      onResult: (transcript) => {
        setListening(false);
        setMicNote('');
        if (transcript && transcript.trim()) {
          // Immediately send the spoken question so the chatbot listens and replies directly!
          sendMessage(transcript.trim());
        }
      },
      onError: () => {
        setListening(false);
        setMicNote(t('form.voiceUnsupported'));
      },
      onEnd: () => {
        setListening(false);
      },
    });
  };

  const setFeedback = (id, val) => {
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, feedback: val } : m)));
    fetch('/api/chat/feedback', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rating: val, lang }),
    }).catch(() => {});
  };

  return (
    <div className="fixed bottom-4 right-4 z-40">
      {!isOpen ? (
        <button
          type="button"
          onClick={onToggle}
          className="inline-flex min-h-[52px] items-center gap-2 rounded-full bg-teal-800 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-teal-900 dark:bg-teal-600"
        >
          <MessageSquare className="h-5 w-5" />
          <span>{t('chat.buttonLabel')}</span>
        </button>
      ) : (
        <div
          role="dialog"
          aria-label={t('chat.title')}
          className="flex h-[520px] w-[min(94vw,410px)] flex-col overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] bg-teal-800 px-4 py-3 text-white dark:bg-teal-700">
            <div>
              <div className="flex items-center gap-1.5 text-sm font-bold">
                <Sparkles className="h-4 w-4" />
                <span>{t('chat.title')}</span>
                {geminiMode && (
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold">
                    {geminiMode === 'gemini_live' ? 'Gemini Live' : 'Local RAG'}
                  </span>
                )}
              </div>
              <div className="text-[11px] opacity-90">{t('chat.subtitle')}</div>
            </div>
            <button
              type="button"
              onClick={onToggle}
              aria-label={t('app.close')}
              className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg hover:bg-white/15"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto p-4 text-sm">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-xl p-3 ${
                  m.role === 'user'
                    ? 'ml-8 bg-teal-800 text-white dark:bg-teal-600'
                    : 'mr-4 bg-[var(--bg-subtle)] text-[var(--text-primary)]'
                }`}
              >
                <div className="whitespace-pre-wrap text-xs leading-relaxed">
                  {m.id === 'welcome' ? t('chat.welcome') : m.text}
                </div>

                {m.sources?.length > 0 && (
                  <div className="mt-2 border-t border-[var(--border-subtle)] pt-1.5 text-[11px]">
                    <div className="font-bold">{t('chat.sourcesLabel')}:</div>
                    <ul className="mt-0.5 space-y-0.5">
                      {m.sources.map((src, i) => (
                        <li key={i}>
                          <a
                            href={src.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-teal-800 underline dark:text-teal-300"
                          >
                            <span className="max-w-[240px] truncate">{src.title}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {m.role === 'assistant' && m.id !== 'welcome' && (
                  <div className="mt-2 flex items-center gap-2 text-[11px] text-[var(--text-secondary)]">
                    {m.feedback ? (
                      <span>{t('chat.helpfulThanks')}</span>
                    ) : (
                      <>
                        <span>{t('chat.helpfulPrompt')}</span>
                        <button
                          type="button"
                          onClick={() => setFeedback(m.id, 'yes')}
                          aria-label={t('chat.helpfulYes')}
                          className="rounded p-1 hover:bg-black/10"
                        >
                          <ThumbsUp className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setFeedback(m.id, 'no')}
                          aria-label={t('chat.helpfulNo')}
                          className="rounded p-1 hover:bg-black/10"
                        >
                          <ThumbsDown className="h-3.5 w-3.5" />
                        </button>
                      </>
                    )}
                  </div>
                )}
              </div>
            ))}
            {loading && <div className="text-xs text-[var(--text-secondary)]">Thinking...</div>}
            <div ref={endRef} />
          </div>

          {micNote && (
            <div className="border-t border-[var(--border-subtle)] bg-amber-50 px-3 py-1.5 text-[11px] font-semibold text-amber-950">
              {micNote}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage();
            }}
            className="flex items-center gap-1.5 border-t border-[var(--border-subtle)] p-2.5"
          >
            <button
              type="button"
              onClick={handleVoiceQuestion}
              aria-label={t('chat.mic')}
              title={t('chat.mic')}
              className={`flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl border border-[var(--border-subtle)] ${
                listening ? 'animate-pulse bg-amber-300 text-black' : ''
              }`}
            >
              {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            </button>
            <input
              type="text"
              maxLength={600}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={t('chat.placeholder')}
              className="min-h-[42px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-xs"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label={t('chat.send')}
              className="flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl bg-teal-800 text-white disabled:opacity-40 dark:bg-teal-600"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
