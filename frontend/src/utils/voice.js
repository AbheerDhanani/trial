import { INDIAN_STATES_AND_UTS } from './states.js';

const LANG_MAP = {
  en: 'en-IN',
  hi: 'hi-IN',
  mr: 'mr-IN',
};

export function isSpeechRecognitionSupported() {
  return typeof window !== 'undefined' && Boolean(window.SpeechRecognition || window.webkitSpeechRecognition);
}

export function isSpeechSynthesisSupported() {
  return typeof window !== 'undefined' && 'speechSynthesis' in window && typeof SpeechSynthesisUtterance !== 'undefined';
}

export function startVoiceRecognition({ lang = 'en', onResult, onError, onEnd }) {
  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    onError?.('unsupported');
    return null;
  }
  const recognition = new SpeechRecognition();
  recognition.lang = LANG_MAP[lang] || 'en-IN';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;

  recognition.onresult = (event) => {
    const transcript = event.results?.[0]?.[0]?.transcript || '';
    onResult?.(transcript);
  };
  recognition.onerror = (event) => {
    onError?.(event.error || 'recognition_error');
  };
  recognition.onend = () => {
    onEnd?.();
  };

  try {
    recognition.start();
    return recognition;
  } catch (err) {
    onError?.(err?.message || 'start_failed');
    return null;
  }
}

export function speakText(text, lang = 'en', onEnd) {
  if (!isSpeechSynthesisSupported()) return false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const targetLang = LANG_MAP[lang] || 'en-IN';
    utterance.lang = targetLang;
    const voices = window.speechSynthesis.getVoices() || [];
    const match =
      voices.find((v) => v.lang.toLowerCase() === targetLang.toLowerCase()) ||
      voices.find((v) => v.lang.toLowerCase().startsWith(lang.toLowerCase()));
    if (match) utterance.voice = match;
    utterance.rate = 0.96;
    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function stopSpeaking() {
  if (isSpeechSynthesisSupported()) {
    window.speechSynthesis.cancel();
  }
}

/**
 * Parses spoken answers like "Age 20 Maharashtra OBC income 150000" or Hindi/Marathi equivalents.
 */
export function parseSpokenProfile(transcript) {
  const text = (transcript || '').toLowerCase();
  const patch = {};

  const ageMatch = text.match(/(?:age|vay|वय|umra|उम्र)\s*(?:is|hai|आहे)?\s*(\d{1,2})/i);
  if (ageMatch) patch.age = Number(ageMatch[1]);

  const incomeLakh = text.match(/(?:income|utpanna|उत्पन्न|aay|आय)\s*(?:is|hai|आहे)?\s*(\d+(?:\.\d+)?)\s*(?:lakh|lakhs|लाख)/i);
  const incomeNum = text.match(/(?:income|utpanna|उत्पन्न|aay|आय)\s*(?:is|hai|आहे)?\s*(\d{4,8})/i);
  if (incomeLakh) patch.annual_income = Math.round(Number(incomeLakh[1]) * 100000);
  else if (incomeNum) patch.annual_income = Number(incomeNum[1]);

  const pctMatch = text.match(/(\d{2}(?:\.\d+)?)\s*(?:%|percent|टक्के|प्रतिशत)/i);
  if (pctMatch) patch.last_exam_percentage = Number(pctMatch[1]);

  if (/\b(female|woman|girl|mahila|महिला|मुलगी)\b/i.test(text)) patch.gender = 'female';
  else if (/\b(male|man|boy|purush|पुरुष)\b/i.test(text)) patch.gender = 'male';

  if (/\b(sc|scheduled caste|अनुसूचित जाती|अनुसूचित जाति)\b/i.test(text)) patch.caste = 'SC';
  else if (/\b(st|scheduled tribe|अनुसूचित जमाती|अनुसूचित जनजाति)\b/i.test(text)) patch.caste = 'ST';
  else if (/\b(obc|ओबीसी)\b/i.test(text)) patch.caste = 'OBC';
  else if (/\b(ews|ईडब्ल्यूएस)\b/i.test(text)) patch.caste = 'EWS';
  else if (/\b(vjnt|nt)\b/i.test(text)) patch.caste = 'VJNT';
  else if (/\b(sbc)\b/i.test(text)) patch.caste = 'SBC';
  else if (/\b(ebc)\b/i.test(text)) patch.caste = 'EBC';
  else if (/\b(general|open|खुला|सामान्य)\b/i.test(text)) patch.caste = 'General';

  if (/\b(student|vidyarthi|विद्यार्थी|छात्र)\b/i.test(text) && /\b(farmer|shetkari|शेतकरी|किसान)\b/i.test(text)) {
    patch.occupation = 'both';
  } else if (/\b(farmer|shetkari|शेतकरी|किसान)\b/i.test(text)) {
    patch.occupation = 'farmer';
  } else if (/\b(student|vidyarthi|विद्यार्थी|छात्र)\b/i.test(text)) {
    patch.occupation = 'student';
  }

  for (const state of INDIAN_STATES_AND_UTS) {
    if (text.includes(state.toLowerCase())) {
      patch.state = state;
      break;
    }
  }
  if (!patch.state && (text.includes('महाराष्ट्र') || text.includes('maharashtra'))) {
    patch.state = 'Maharashtra';
  }

  return patch;
}
