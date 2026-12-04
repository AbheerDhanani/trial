import express from 'express';
import { upsertUserRecord } from '../services/store.js';
import { verifyUnsubscribeToken } from '../services/reminderJob.js';

const router = express.Router();

router.get('/reminders/unsubscribe', (req, res) => {
  const email = verifyUnsubscribeToken(String(req.query.token || ''));
  if (!email) {
    return res.status(400).send('Invalid or expired unsubscribe link.');
  }
  upsertUserRecord(email, { remindersOptIn: false });
  return res.send(
    '<html><body style="font-family:sans-serif;padding:2rem"><h2>Unsubscribed</h2><p>You will no longer receive Haq Saathi deadline alert emails.</p></body></html>'
  );
});

export default router;
