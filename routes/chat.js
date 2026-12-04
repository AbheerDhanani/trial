import express from 'express';
import { loadAllSchemes } from '../services/schemeLoader.js';
import { createRateLimiter } from '../middleware/rateLimiter.js';

const router = express.Router();
const chatRateLimit = createRateLimiter({
  windowMs: 60_000,
  max: 15,
  message: 'Too many chat messages. Please wait a minute and try again.',
});

const MAX_QUESTION_LENGTH = 600;

const LANG_NAMES = {
  en: 'English',
  mr: 'Marathi (मराठी)',
  hi: 'Hindi (हिन्दी)',
};

function containsSensitiveDigits(text) {
  // Block 12-digit Aadhaar-like numbers or 6-digit OTP mentions with digits
  if (/\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b/.test(text)) return true;
  if (/\b(otp|pin|cvv|account number)\b.*\b\d{4,16}\b/i.test(text)) return true;
  return false;
}

function selectRelevantSchemes(schemes, query, userResults = []) {
  const q = query.toLowerCase();
  const matchedIds = new Set(
    (Array.isArray(userResults) ? userResults : []).slice(0, 12).map((r) => r.id || r.schemeId)
  );

  const scored = schemes.map((s) => {
    let score = matchedIds.has(s.id) ? 5 : 0;
    const text = `${s.id} ${s.name?.en || ''} ${s.description?.en || ''} ${s.category} ${(s.sub_categories || []).join(' ')} ${s.state}`.toLowerCase();
    for (const token of q.split(/\s+/).filter((t) => t.length > 2)) {
      if (text.includes(token)) score += 2;
    }
    return { scheme: s, score };
  });

  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, 6)
    .map((x) => x.scheme);
}

function buildDeterministicRagReply(question, lang, relevantSchemes, userResults) {
  const header =
    lang === 'mr'
      ? 'तुमच्या पात्रता निकालांवर आणि अधिकृत योजना माहितीनुसार:'
      : lang === 'hi'
      ? 'आपके पात्रता परिणामों और आधिकारिक योजना जानकारी के अनुसार:'
      : 'Based on your deterministic eligibility results and verified scheme guidelines:';

  const lines = relevantSchemes.slice(0, 3).map((s) => {
    const name = s.name?.[lang] || s.name?.en;
    const matchInfo = (userResults || []).find((r) => (r.id || r.schemeId) === s.id);
    const statusText = matchInfo ? ` [${matchInfo.group || matchInfo.status}]` : '';
    const docs = (s.documents_required || [])
      .slice(0, 3)
      .map((d) => d[lang] || d.en)
      .join(', ');
    return `• ${name}${statusText}\n  ${s.how_to_apply?.[lang] || s.how_to_apply?.en}\n  Papers: ${docs}\n  Official portal: ${s.official_url}`;
  });

  const footer =
    lang === 'mr'
      ? 'टीप: अंतिम पात्रता व रकमेची खात्री नेहमी अधिकृत सरकारी पोर्टलवरच करा. कृपया आधार क्रमांक, बँक तपशील किंवा OTP कधीही शेअर करू नका.'
      : lang === 'hi'
      ? 'नोट: अंतिम पात्रता और राशि की पुष्टि हमेशा आधिकारिक सरकारी पोर्टल पर करें। कभी भी आधार नंबर, बैंक विवरण या OTP साझा न करें।'
      : 'Note: Haq Saathi Helper does not override deterministic eligibility rules. Always confirm final eligibility, benefit amounts, and deadlines on the official portal. Never share Aadhaar numbers, bank details, or OTPs.';

  return {
    reply: [header, ...lines, footer].join('\n\n'),
    sources: relevantSchemes.slice(0, 3).map((s) => ({
      title: s.name?.[lang] || s.name?.en,
      url: s.official_url,
    })),
    grounded: false,
  };
}

router.post('/chat', chatRateLimit, async (req, res) => {
  const { message, lang = 'en', resultsSummary = [] } = req.body || {};
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({ error: 'Message is required.' });
  }
  const cleanMsg = message.trim();
  if (cleanMsg.length > MAX_QUESTION_LENGTH) {
    return res.status(400).json({
      error: `Message must be ${MAX_QUESTION_LENGTH} characters or fewer.`,
    });
  }

  if (containsSensitiveDigits(cleanMsg)) {
    const warn =
      lang === 'mr'
        ? 'सुरक्षेसाठी कृपया आधार क्रमांक, बँक खाते क्रमांक किंवा OTP येथे टाकू नका.'
        : lang === 'hi'
        ? 'सुरक्षा के लिए कृपया आधार नंबर, बैंक खाता नंबर या OTP यहाँ न लिखें।'
        : 'For your safety, never enter your Aadhaar number, bank account details, or OTP here.';
    return res.json({ reply: warn, sources: [], grounded: false });
  }

  const schemes = loadAllSchemes();
  const relevantSchemes = selectRelevantSchemes(schemes, cleanMsg, resultsSummary);
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();

  if (!apiKey) {
    const fallback = buildDeterministicRagReply(cleanMsg, lang, relevantSchemes, resultsSummary);
    return res.json(fallback);
  }

  const model = process.env.GEMINI_MODEL || 'gemini-2.5-flash';
  const systemPrompt = [
    'You are the Haq Saathi Helper, an Indian civic welfare assistant.',
    `Always reply in ${LANG_NAMES[lang] || 'English'}.`,
    'Explain schemes, required documents, and official application steps in simple, clear words.',
    'Answer ONLY about Indian government scholarships, farmer/rural welfare schemes, and using Haq Saathi.',
    'NEVER give a final eligibility decision or guarantee a scholarship/benefit amount yourself — always point the user to their deterministic eligibility results on Haq Saathi.',
    'NEVER ask for Aadhaar number, bank account details, or OTP.',
    'Always advise confirming final details on the official government portal.',
    'Cite official sources from the provided scheme context or Google Search grounding when discussing recent deadline updates.',
  ].join(' ');

  const contextPayload = {
    userDeterministicResults: (Array.isArray(resultsSummary) ? resultsSummary : []).slice(0, 10),
    relevantSchemes: relevantSchemes.map((s) => ({
      id: s.id,
      name: s.name?.[lang] || s.name?.en,
      ministry: s.ministry,
      benefit: s.benefit,
      application_window: s.application_window,
      documents_required: (s.documents_required || []).map((d) => d[lang] || d.en),
      how_to_apply: s.how_to_apply?.[lang] || s.how_to_apply?.en,
      official_url: s.official_url,
      last_verified_date: s.last_verified_date,
    })),
  };

  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: systemPrompt }] },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Verified Scheme & Eligibility Context (JSON):\n${JSON.stringify(
                  contextPayload
                )}\n\nUser Question: ${cleanMsg}`,
              },
            ],
          },
        ],
        tools: [{ googleSearch: {} }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`Gemini API HTTP ${response.status}`);
    }

    const data = await response.json();
    const candidate = data?.candidates?.[0];
    const replyText =
      candidate?.content?.parts?.map((p) => p.text).filter(Boolean).join('\n') || '';
    const groundingChunks = candidate?.groundingMetadata?.groundingChunks || [];
    const groundedSources = groundingChunks
      .filter((c) => c.web?.uri)
      .map((c) => ({ title: c.web.title || c.web.uri, url: c.web.uri }));

    const schemeSources = relevantSchemes.slice(0, 3).map((s) => ({
      title: s.name?.[lang] || s.name?.en,
      url: s.official_url,
    }));

    if (!replyText) {
      return res.json(buildDeterministicRagReply(cleanMsg, lang, relevantSchemes, resultsSummary));
    }

    return res.json({
      reply: replyText,
      sources: groundedSources.length > 0 ? groundedSources : schemeSources,
      grounded: groundedSources.length > 0,
    });
  } catch (err) {
    const fallback = buildDeterministicRagReply(cleanMsg, lang, relevantSchemes, resultsSummary);
    return res.json({
      ...fallback,
      fallbackNotice: 'Used verified local scheme context.',
    });
  }
});

export default router;
