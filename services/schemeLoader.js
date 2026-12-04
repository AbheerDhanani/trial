import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const SCHEMES_DIR = path.resolve(__dirname, '../../data/schemes');
export const STATS_PATH = path.resolve(__dirname, '../../data/beneficiary-stats.json');

export function loadAllSchemes({ includeInactive = false } = {}) {
  if (!fs.existsSync(SCHEMES_DIR)) return [];
  const files = fs.readdirSync(SCHEMES_DIR).filter((f) => f.endsWith('.json')).sort();
  const schemes = [];
  for (const file of files) {
    try {
      const parsed = JSON.parse(fs.readFileSync(path.join(SCHEMES_DIR, file), 'utf8'));
      if (includeInactive || parsed.is_active !== false) {
        schemes.push(parsed);
      }
    } catch {
      // skip malformed file
    }
  }
  return schemes;
}

export function loadSchemeById(id) {
  if (!id || !/^[a-z0-9-]+$/i.test(id)) return null;
  const fullPath = path.join(SCHEMES_DIR, `${id}.json`);
  if (!fs.existsSync(fullPath)) return null;
  return JSON.parse(fs.readFileSync(fullPath, 'utf8'));
}

export function saveScheme(scheme) {
  if (!scheme?.id || !/^[a-z0-9-]+$/i.test(scheme.id)) {
    throw new Error('Invalid scheme id (lowercase alphanumeric and hyphens only)');
  }
  const fullPath = path.join(SCHEMES_DIR, `${scheme.id}.json`);
  fs.writeFileSync(fullPath, JSON.stringify(scheme, null, 2) + '\n', 'utf8');
  return scheme;
}

export function loadBeneficiaryStats() {
  if (!fs.existsSync(STATS_PATH)) return null;
  return JSON.parse(fs.readFileSync(STATS_PATH, 'utf8'));
}
