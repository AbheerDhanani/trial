import fs from 'node:fs';
import path from 'node:path';

const SCHEMES_DIR = path.resolve(process.cwd(), 'data/schemes');
const REFERENCE_TODAY = process.env.AUDIT_DATE || '2026-12-04';
const MAX_AGE_DAYS = 30;

function daysBetween(dateA, dateB) {
  const a = Date.parse(dateA);
  const b = Date.parse(dateB);
  if (Number.isNaN(a) || Number.isNaN(b)) return Infinity;
  return Math.floor((b - a) / (1000 * 60 * 60 * 24));
}

const files = fs.readdirSync(SCHEMES_DIR).filter((f) => f.endsWith('.json')).sort();
let staleCount = 0;
let invalidCount = 0;
let studentCount = 0;
let farmerCount = 0;

for (const file of files) {
  const fullPath = path.join(SCHEMES_DIR, file);
  let data;
  try {
    data = JSON.parse(fs.readFileSync(fullPath, 'utf8'));
  } catch (err) {
    console.error(`[INVALID JSON] ${file}: ${err.message}`);
    invalidCount++;
    continue;
  }

  const requiredFields = [
    'id', 'name', 'level', 'state', 'category', 'ministry', 'description',
    'benefit', 'documents_required', 'how_to_apply', 'official_url',
    'application_window', 'last_verified_date', 'source_urls'
  ];
  const missing = requiredFields.filter((k) => data[k] === undefined || data[k] === null);
  if (missing.length > 0) {
    console.error(`[SCHEMA ERROR] ${file} missing: ${missing.join(', ')}`);
    invalidCount++;
  }
  if (!Array.isArray(data.source_urls) || data.source_urls.length === 0) {
    console.error(`[SOURCE ERROR] ${file} must have at least one official source_url`);
    invalidCount++;
  }
  if (!data.name?.en || !data.name?.mr || !data.name?.hi) {
    console.error(`[I18N ERROR] ${file} missing en/mr/hi name`);
    invalidCount++;
  }

  const ageDays = daysBetween(data.last_verified_date, REFERENCE_TODAY);
  if (ageDays > MAX_AGE_DAYS) {
    console.warn(`[STALE >30d] ${file} last verified ${data.last_verified_date} (${ageDays} days old)`);
    staleCount++;
  }

  if (data.category === 'student') studentCount++;
  if (data.category === 'farmer') farmerCount++;
}

console.log(`\nAudit complete for ${files.length} schemes (${studentCount} student, ${farmerCount} farmer):`);
console.log(`- Schema/Source/i18n errors: ${invalidCount}`);
console.log(`- Stale (>30 days since ${REFERENCE_TODAY}): ${staleCount}`);

if (invalidCount > 0) process.exit(1);
