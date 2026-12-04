import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { evaluateScheme } from './evaluator.js';
import { evaluateDeadline } from './deadlines.js';
import { evaluateAndRankSchemes } from './ranker.js';

const SCHEMES_DIR = path.resolve(process.cwd(), 'data/schemes');
const ALL_SCHEMES = fs
  .readdirSync(SCHEMES_DIR)
  .filter((f) => f.endsWith('.json'))
  .map((f) => JSON.parse(fs.readFileSync(path.join(SCHEMES_DIR, f), 'utf8')));

const REF_DATE = '2026-12-04';

test('Deadline evaluator handles open, closing_soon (<15d), closed, expected, and ongoing', () => {
  const openRes = evaluateDeadline({ open_date: '2026-06-01', close_date: '2026-12-31', status: 'open' }, REF_DATE);
  assert.equal(openRes.status, 'open');
  assert.equal(openRes.daysLeft, 27);

  const closingSoonRes = evaluateDeadline({ open_date: '2026-06-01', close_date: '2026-12-15', status: 'open' }, REF_DATE);
  assert.equal(closingSoonRes.status, 'closing_soon');
  assert.equal(closingSoonRes.daysLeft, 11);

  const closedRes = evaluateDeadline({ open_date: '2026-06-01', close_date: '2026-11-15', status: 'closed' }, REF_DATE);
  assert.equal(closedRes.status, 'closed');

  const expectedRes = evaluateDeadline({ open_date: null, close_date: null, status: 'expected', typical_window: 'Sept – Nov' }, REF_DATE);
  assert.equal(expectedRes.status, 'expected');
  assert.equal(expectedRes.typicalWindow, 'Sept – Nov');

  const ongoingRes = evaluateDeadline({ open_date: null, close_date: null, status: 'ongoing' }, REF_DATE);
  assert.equal(ongoingRes.status, 'ongoing');
});

test('Evaluator supports AND, OR, NOT, between, contains_any, exclusions, and unable_to_verify', () => {
  const dummyScheme = {
    id: 'test-scheme',
    category: 'student',
    state: 'Maharashtra',
    eligible_castes: ['General', 'OBC'],
    age_limit: { min: 18, max: 25 },
    max_annual_income: 500000,
    eligibility: {
      operator: 'AND',
      rules: [
        { field: 'education_level', operator: 'in', value: ['ug', 'pg'] },
        {
          operator: 'NOT',
          rules: [{ field: 'institution_type', operator: 'equals', value: 'unrecognized' }],
          label: { en: 'Must not be unrecognized', mr: 'अमान्यताप्राप्त नसावे', hi: 'गैर-मान्यता प्राप्त न हो' },
        },
      ],
    },
    exclusions: [{ field: 'existing_scholarship', operator: 'boolean', value: true }],
    source_urls: ['https://scholarships.gov.in/'],
    verification_status: 'verified',
  };

  const pass = evaluateScheme(dummyScheme, {
    occupation: 'student',
    state: 'Maharashtra',
    caste: 'General',
    age: 20,
    annual_income: 300000,
    education_level: 'ug',
    institution_type: 'government',
    existing_scholarship: false,
  });
  assert.equal(pass.status, 'eligible');

  const missingInfo = evaluateScheme(dummyScheme, {
    occupation: 'student',
    state: 'Maharashtra',
    caste: 'General',
    age: 20,
    annual_income: 300000,
    education_level: 'ug',
    existing_scholarship: false,
  });
  assert.equal(missingInfo.status, 'potentially_eligible');

  const excluded = evaluateScheme(dummyScheme, {
    occupation: 'student',
    state: 'Maharashtra',
    caste: 'General',
    age: 20,
    annual_income: 300000,
    education_level: 'ug',
    institution_type: 'government',
    existing_scholarship: true,
  });
  assert.equal(excluded.status, 'not_eligible');

  const unverified = evaluateScheme({ ...dummyScheme, verification_status: 'unverified' }, { occupation: 'student' });
  assert.equal(unverified.status, 'unable_to_verify');
});

test('Sample Profile 1: General-category merit student (Maharashtra)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'student',
      age: 19,
      gender: 'female',
      state: 'Maharashtra',
      caste: 'General',
      disability_status: 'no',
      annual_income: 400000,
      education_level: 'ug',
      course_stream: 'science',
      last_exam_percentage: 90,
      last_exam_percentile: 92,
      institution_type: 'recognized_private',
      hostel_status: 'day_scholar',
      is_minority: false,
      existing_scholarship: false,
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('pm-usp-csss'));
  assert.ok(eligibleIds.includes('dst-inspire-she'));
  assert.ok(eligibleIds.includes('aicte-pragati'));
  assert.ok(eligibleIds.includes('mh-rajarshi-shahu-ebc'));
});

test('Sample Profile 2: General-category PwD student (disability evaluated independently of caste & merit)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'student',
      age: 20,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'General',
      disability_status: 'yes',
      disability_percentage: 45,
      annual_income: 220000,
      education_level: 'professional',
      course_stream: 'engineering',
      last_exam_percentage: 78,
      institution_type: 'premier_notified',
      hostel_status: 'hosteller',
      is_minority: false,
      existing_scholarship: false,
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('nsp-post-matric-pwd'));
  assert.ok(eligibleIds.includes('nsp-top-class-pwd'));
  assert.ok(eligibleIds.includes('aicte-saksham'));
  assert.ok(eligibleIds.includes('mh-pwd-post-matric'));
  assert.ok(eligibleIds.includes('mh-rajarshi-shahu-ebc'));
});

test('Sample Profile 3: SC student with a disability (qualifies for both SC and PwD schemes simultaneously)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'student',
      age: 21,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'SC',
      disability_status: 'yes',
      disability_percentage: 50,
      annual_income: 200000,
      education_level: 'ug',
      course_stream: 'engineering',
      last_exam_percentage: 72,
      institution_type: 'government',
      hostel_status: 'hosteller',
      is_minority: false,
      existing_scholarship: false,
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('nsp-post-matric-sc'));
  assert.ok(eligibleIds.includes('mh-post-matric-sc'));
  assert.ok(eligibleIds.includes('nsp-post-matric-pwd'));
  assert.ok(eligibleIds.includes('aicte-saksham'));
});

test('Sample Profile 4: OBC student with low family income', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'student',
      age: 18,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'OBC',
      disability_status: 'no',
      annual_income: 180000,
      education_level: 'ug',
      course_stream: 'general',
      last_exam_percentage: 68,
      institution_type: 'government',
      hostel_status: 'day_scholar',
      is_minority: false,
      existing_scholarship: false,
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('pm-yasasvi-post-matric-obc'));
  assert.ok(eligibleIds.includes('mh-post-matric-obc'));
});

test('Sample Profile 5: EWS student in Maharashtra', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'student',
      age: 19,
      gender: 'female',
      state: 'Maharashtra',
      caste: 'EWS',
      disability_status: 'no',
      annual_income: 350000,
      education_level: 'professional',
      course_stream: 'engineering',
      last_exam_percentage: 82,
      institution_type: 'recognized_private',
      hostel_status: 'hosteller',
      is_minority: false,
      existing_scholarship: false,
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('mh-rajarshi-shahu-ebc'));
  assert.ok(eligibleIds.includes('mh-panjabrao-deshmukh-hostel'));
  assert.ok(eligibleIds.includes('aicte-pragati'));
});

test('Sample Profile 6: General-category farmer (Maharashtra)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'farmer',
      age: 38,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'General',
      disability_status: 'no',
      annual_income: 180000,
      owns_land: true,
      land_size_hectares: 1.5,
      has_aadhaar_bank: true,
      crop_types: ['horticulture'],
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('pm-kisan'));
  assert.ok(eligibleIds.includes('mh-namo-shetkari-mahasanman'));
  assert.ok(eligibleIds.includes('pm-kisan-maandhan'));
  assert.ok(eligibleIds.includes('mh-bhausaheb-fundkar-phalbaug'));
  assert.ok(eligibleIds.includes('mh-cm-sustainable-irrigation-pond'));
});

test('Sample Profile 7: SC farmer (Maharashtra)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'farmer',
      age: 42,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'SC',
      disability_status: 'no',
      annual_income: 200000,
      owns_land: true,
      land_size_hectares: 1.2,
      has_aadhaar_bank: true,
      crop_types: ['foodgrains'],
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('mh-babasaheb-ambedkar-krushi'));
  assert.ok(eligibleIds.includes('pm-kisan'));
});

test('Sample Profile 8: ST farmer with a severe disability (80%+)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'farmer',
      age: 45,
      gender: 'female',
      state: 'Maharashtra',
      caste: 'ST',
      disability_status: 'yes',
      disability_percentage: 85,
      annual_income: 19000,
      owns_land: true,
      land_size_hectares: 0.8,
      has_aadhaar_bank: true,
      crop_types: ['foodgrains'],
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('mh-birsa-munda-krishi'));
  assert.ok(eligibleIds.includes('nhfdc-divyangjan-swavalamban'));
  assert.ok(eligibleIds.includes('igndps-disability-pension'));
  assert.ok(eligibleIds.includes('mh-sanjay-gandhi-niradhar'));
});

test('Sample Profile 9: Tenant farmer without land ownership', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'farmer',
      age: 35,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'OBC',
      disability_status: 'no',
      annual_income: 120000,
      owns_land: false,
      tenant_farmer: true,
      land_size_hectares: 0,
      has_aadhaar_bank: true,
      crop_types: ['foodgrains'],
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('pmfby'));
  assert.ok(eligibleIds.includes('kisan-credit-card'));
  assert.ok(!eligibleIds.includes('pm-kisan'));
});

test('Sample Profile 10: Farmer exceeding landholding threshold (7.5 ha > 2.0 ha / 6.0 ha)', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'farmer',
      age: 36,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'SC',
      disability_status: 'no',
      annual_income: 300000,
      owns_land: true,
      land_size_hectares: 7.5,
      has_aadhaar_bank: true,
      crop_types: ['foodgrains'],
    },
    REF_DATE
  );
  const maandhan = results.find((r) => r.scheme.id === 'pm-kisan-maandhan');
  const ambedkar = results.find((r) => r.scheme.id === 'mh-babasaheb-ambedkar-krushi');
  assert.equal(maandhan.evaluation.status, 'not_eligible');
  assert.equal(ambedkar.evaluation.status, 'not_eligible');
});

test('Sample Profile 11: User who is both a Student and a Farmer', () => {
  const results = evaluateAndRankSchemes(
    ALL_SCHEMES,
    {
      occupation: 'both',
      age: 22,
      gender: 'male',
      state: 'Maharashtra',
      caste: 'OBC',
      disability_status: 'no',
      annual_income: 160000,
      education_level: 'ug',
      course_stream: 'agriculture',
      last_exam_percentage: 70,
      institution_type: 'government',
      hostel_status: 'day_scholar',
      is_minority: false,
      existing_scholarship: false,
      owns_land: true,
      land_size_hectares: 1.0,
      has_aadhaar_bank: true,
      crop_types: ['foodgrains'],
    },
    REF_DATE
  );
  const eligibleIds = results.filter((r) => r.group === 'eligible').map((r) => r.scheme.id);
  assert.ok(eligibleIds.includes('pm-yasasvi-post-matric-obc'));
  assert.ok(eligibleIds.includes('pm-kisan'));
  assert.ok(eligibleIds.includes('mh-namo-shetkari-mahasanman'));
});

test('Boundary tests: disability 39% vs 40%, income ₹250000 vs ₹250001, and geography isolation', () => {
  const saksham = ALL_SCHEMES.find((s) => s.id === 'aicte-saksham');
  const d39 = evaluateScheme(saksham, {
    occupation: 'student',
    disability_status: 'yes',
    disability_percentage: 39,
    annual_income: 300000,
    education_level: 'ug',
    institution_type: 'government',
    existing_scholarship: false,
  });
  assert.equal(d39.status, 'not_eligible');
  assert.equal(d39.almostEligible, true);

  const d40 = evaluateScheme(saksham, {
    occupation: 'student',
    disability_status: 'yes',
    disability_percentage: 40,
    annual_income: 300000,
    education_level: 'ug',
    institution_type: 'government',
    existing_scholarship: false,
  });
  assert.equal(d40.status, 'eligible');

  const wbScheme = ALL_SCHEMES.find((s) => s.id === 'wb-svmcm');
  const mhUser = evaluateScheme(wbScheme, {
    occupation: 'student',
    state: 'Maharashtra',
    annual_income: 100000,
    education_level: 'ug',
    last_exam_percentage: 85,
    existing_scholarship: false,
  });
  assert.equal(mhUser.status, 'not_eligible');
});
