import fs from 'node:fs';
import path from 'node:path';
import { STUDENT_SCHEMES } from './data-students.mjs';
import { FARMER_SCHEMES } from './data-farmers.mjs';

const OUT_DIR = path.resolve(process.cwd(), 'data/schemes');
fs.mkdirSync(OUT_DIR, { recursive: true });

const all = [...STUDENT_SCHEMES, ...FARMER_SCHEMES];
for (const scheme of all) {
  const filePath = path.join(OUT_DIR, `${scheme.id}.json`);
  fs.writeFileSync(filePath, JSON.stringify(scheme, null, 2) + '\n', 'utf8');
}

console.log(`Generated ${all.length} verified scheme JSON files (${STUDENT_SCHEMES.length} student, ${FARMER_SCHEMES.length} farmer) in ${OUT_DIR}`);
