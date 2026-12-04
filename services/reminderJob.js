import crypto from 'node:crypto';
import { loadAllSchemes } from './schemeLoader.js';
import { hasReminderBeenSent, listOptedInUsers, markReminderSent } from './store.js';
import { evaluateDeadline } from '../../engine/deadlines.js';

const REMINDER_DAYS = [30, 15, 7, 1];

export function generateUnsubscribeToken(email) {
  const secret = process.env.SESSION_SECRET || 'haq-saathi-dev-session-secret';
  const sig = crypto.createHmac('sha256', secret).update(email.toLowerCase()).digest('base64url');
  return `${Buffer.from(email.toLowerCase()).toString('base64url')}.${sig}`;
}

export function verifyUnsubscribeToken(token) {
  if (!token || !token.includes('.')) return null;
  const [b64, sig] = token.split('.');
  try {
    const email = Buffer.from(b64, 'base64url').toString('utf8');
    const expected = generateUnsubscribeToken(email).split('.')[1];
    if (sig !== expected) return null;
    return email;
  } catch {
    return null;
  }
}

function buildLocalizedEmail({ scheme, daysLeft, lang, unsubscribeUrl }) {
  const name = scheme.name?.[lang] || scheme.name?.en;
  const closeDate = scheme.application_window?.close_date;

  if (lang === 'mr') {
    return {
      subject: `हक्क साथी स्मरणपत्र: ${name} (${daysLeft} दिवस शिल्लक)`,
      text: `नमस्कार,\n\nतुमच्या जतन केलेल्या/पात्र योजनेची अंतिम तारीख जवळ येत आहे:\nयोजना: ${name}\nअंतिम तारीख: ${closeDate} (${daysLeft} दिवस शिल्लक)\nअधिकृत पोर्टल: ${scheme.official_url}\n\nनेहमी अधिकृत पोर्टलवर खात्री करा.\nईमेल बंद करण्यासाठी (Unsubscribe): ${unsubscribeUrl}`,
    };
  }
  if (lang === 'hi') {
    return {
      subject: `हक साथी रिमाइंडर: ${name} (${daysLeft} दिन शेष)`,
      text: `नमस्ते,\n\nआपकी सहेजी गई/पात्र योजना की अंतिम तिथि निकट आ रही है:\nयोजना: ${name}\nअंतिम तिथि: ${closeDate} (${daysLeft} दिन शेष)\nआधिकारिक पोर्टल: ${scheme.official_url}\n\nहमेशा आधिकारिक पोर्टल पर पुष्टि करें।\nईमेल बंद करने के लिए (Unsubscribe): ${unsubscribeUrl}`,
    };
  }
  return {
    subject: `Haq Saathi Deadline Alert: ${name} (${daysLeft} day${daysLeft === 1 ? '' : 's'} left)`,
    text: `Hello,\n\nA scheme you matched or bookmarked has an upcoming deadline:\nScheme: ${name}\nClosing Date: ${closeDate} (${daysLeft} day(s) left)\nOfficial Portal: ${scheme.official_url}\n\nAlways confirm final details on the official portal.\nUnsubscribe: ${unsubscribeUrl}`,
  };
}

async function sendEmail({ to, subject, text }) {
  const provider = process.env.EMAIL_PROVIDER || 'console';
  const from = process.env.EMAIL_FROM || 'alerts@haqsaathi.example.org';

  if (provider === 'resend' && process.env.RESEND_API_KEY) {
    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ from, to, subject, text }),
    });
    return true;
  }

  if (provider === 'sendgrid' && process.env.SENDGRID_API_KEY) {
    await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        personalizations: [{ to: [{ email: to }] }],
        from: { email: from },
        subject,
        content: [{ type: 'text/plain', value: text }],
      }),
    });
    return true;
  }

  // Safe local console fallback (never logs sensitive profile fields)
  console.log(`[ReminderJob] Prepared email (${subject}) -> ${to}`);
  return true;
}

export async function runDeadlineReminderJob(referenceDate = new Date()) {
  const users = listOptedInUsers();
  const schemes = loadAllSchemes();
  const schemeMap = new Map(schemes.map((s) => [s.id, s]));
  const baseUrl = process.env.APP_BASE_URL || 'http://localhost:5173';
  let sentCount = 0;

  for (const user of users) {
    if (!user.remindersOptIn) continue;
    const targetIds = new Set([...(user.bookmarks || []), ...(user.matchedSchemeIds || [])]);
    for (const id of targetIds) {
      const scheme = schemeMap.get(id);
      if (!scheme) continue;
      const dl = evaluateDeadline(scheme.application_window, referenceDate);
      if (dl.daysLeft === null || !REMINDER_DAYS.includes(dl.daysLeft)) continue;

      const dedupeKey = `${user.email}:${scheme.id}:${dl.closeDate}:${dl.daysLeft}`;
      if (hasReminderBeenSent(dedupeKey)) continue;

      const unsubToken = generateUnsubscribeToken(user.email);
      const unsubscribeUrl = `${baseUrl}/api/reminders/unsubscribe?token=${encodeURIComponent(unsubToken)}`;
      const msg = buildLocalizedEmail({
        scheme,
        daysLeft: dl.daysLeft,
        lang: user.lang || 'en',
        unsubscribeUrl,
      });
      await sendEmail({ to: user.email, ...msg });
      markReminderSent(dedupeKey);
      sentCount += 1;
    }
  }
  return { sentCount };
}
