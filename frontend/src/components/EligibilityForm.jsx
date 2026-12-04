import React, { useState, useMemo } from 'react';
import { Mic, MicOff, ArrowLeft, ArrowRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { useI18n } from '../i18n/I18nContext.jsx';
import { INDIAN_STATES_AND_UTS, MAHARASHTRA_DISTRICTS } from '../utils/states.js';
import {
  isSpeechRecognitionSupported,
  parseSpokenProfile,
  startVoiceRecognition,
} from '../utils/voice.js';

export const DEFAULT_PROFILE = {
  full_name: '',
  age: '',
  gender: 'male',
  state: 'Maharashtra',
  district: '',
  taluka: '',
  occupation: 'student',
  annual_income: '',
  caste: 'General',
  disability_status: 'no',
  disability_type: '',
  disability_percentage: '',
  has_udid: 'unknown',
  // Student fields
  education_level: 'ug',
  study_year: '1',
  course_stream: 'general',
  last_exam_percentage: '',
  last_exam_percentile: '',
  institution_type: 'government',
  hostel_status: 'day_scholar',
  is_minority: false,
  existing_scholarship: false,
  ward_of_ex_serviceman: false,
  ward_of_registered_labourer: false,
  is_orphan_or_covid_ward: false,
  // Farmer fields
  owns_land: true,
  tenant_farmer: false,
  land_size_hectares: '',
  has_aadhaar_bank: true,
  has_land_records: true,
  has_farmer_id: false,
  crop_types: ['foodgrains'],
  irrigation_status: 'rainfed',
  farmer_needs: ['income_support'],
  consent: false,
};

export default function EligibilityForm({ initialProfile, onSubmit }) {
  const { lang, t } = useI18n();
  const [form, setForm] = useState(() => ({ ...DEFAULT_PROFILE, ...(initialProfile || {}) }));
  const [stepIndex, setStepIndex] = useState(0);
  const [errors, setErrors] = useState({});
  const [listening, setListening] = useState(false);
  const [voiceFeedback, setVoiceFeedback] = useState('');
  const [aiText, setAiText] = useState('');
  const [aiBusy, setAiBusy] = useState(false);

  const handleGeminiQuickFill = async () => {
    if (!aiText.trim() || aiBusy) return;
    setAiBusy(true);
    setVoiceFeedback('');
    try {
      const res = await fetch('/api/gemini/extract-profile', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: aiText.trim(), lang }),
      });
      const data = await res.json();
      if (res.ok && data.profilePatch) {
        setForm((prev) => ({ ...prev, ...data.profilePatch }));
        setVoiceFeedback(`${t('form.aiQuickFillSuccess')} (${data.mode})`);
      }
    } finally {
      setAiBusy(false);
    }
  };

  const steps = useMemo(() => {
    const list = ['basic', 'category'];
    if (form.occupation === 'student' || form.occupation === 'both') list.push('student');
    if (form.occupation === 'farmer' || form.occupation === 'both') list.push('farmer');
    list.push('consent');
    return list;
  }, [form.occupation]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)];

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const toggleArrayField = (field, item) => {
    setForm((prev) => {
      const cur = Array.isArray(prev[field]) ? prev[field] : [];
      return {
        ...prev,
        [field]: cur.includes(item) ? cur.filter((x) => x !== item) : [...cur, item],
      };
    });
  };

  const handleVoiceFill = () => {
    if (!isSpeechRecognitionSupported()) {
      setVoiceFeedback(t('form.voiceUnsupported'));
      return;
    }
    setListening(true);
    setVoiceFeedback(t('form.voiceListening'));
    startVoiceRecognition({
      lang,
      onResult: (transcript) => {
        const patch = parseSpokenProfile(transcript);
        setForm((prev) => ({ ...prev, ...patch }));
        setVoiceFeedback(`${t('form.voiceParsed')}: "${transcript}"`);
      },
      onError: () => {
        setVoiceFeedback(t('form.voiceUnsupported'));
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
  };

  const validateStep = () => {
    const nextErrors = {};
    if (currentStep === 'basic') {
      if (!form.age || Number(form.age) < 5 || Number(form.age) > 100) {
        nextErrors.age = t('form.errors.invalidAge');
      }
      if (!form.state) nextErrors.state = t('form.errors.requiredField');
    }
    if (currentStep === 'category') {
      if (form.annual_income === '' || Number(form.annual_income) < 0) {
        nextErrors.annual_income = t('form.errors.invalidIncome');
      }
    }
    if (currentStep === 'consent') {
      if (!form.consent) nextErrors.consent = t('form.errors.consentRequired');
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (stepIndex < steps.length - 1) {
      setStepIndex((i) => i + 1);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      onSubmit(form);
    }
  };

  const handleBack = () => {
    setStepIndex((i) => Math.max(0, i - 1));
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 pb-16">
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-6 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">{t('form.title')}</h1>
            <p className="mt-1 text-sm text-[var(--text-secondary)]">{t('form.subtitle')}</p>
          </div>
          <button
            type="button"
            onClick={handleVoiceFill}
            className={`inline-flex min-h-[44px] items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              listening
                ? 'border-amber-600 bg-amber-100 text-amber-950'
                : 'border-teal-700/40 bg-teal-50 text-teal-900 hover:bg-teal-100 dark:bg-teal-950/60 dark:text-teal-200'
            }`}
          >
            {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
            <span>{t('form.voiceFillBtn')}</span>
          </button>
        </div>

        {voiceFeedback && (
          <div role="status" className="mt-3 rounded-xl bg-[var(--bg-subtle)] px-4 py-2.5 text-xs font-medium">
            {voiceFeedback}
          </div>
        )}

        {/* Gemini Structured Output Smart Fill */}
        <div className="mt-4 rounded-2xl border border-amber-700/25 bg-amber-50/60 p-4 dark:bg-amber-950/25">
          <div className="flex items-center gap-1.5 text-xs font-bold text-amber-950 dark:text-amber-200">
            <Sparkles className="h-4 w-4" />
            <span>{t('form.aiQuickFillTitle')}</span>
          </div>
          <div className="mt-2 flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              value={aiText}
              onChange={(e) => setAiText(e.target.value)}
              placeholder={t('form.aiQuickFillPlaceholder')}
              className="min-h-[42px] flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs"
            />
            <button
              type="button"
              onClick={handleGeminiQuickFill}
              disabled={aiBusy || !aiText.trim()}
              className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-amber-700 px-4 text-xs font-bold text-white disabled:opacity-40"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>{aiBusy ? '...' : t('form.aiQuickFillBtn')}</span>
            </button>
          </div>
        </div>

        {/* Stepper */}
        <ol className="mt-6 flex flex-wrap gap-2" aria-label="Form progress">
          {steps.map((s, idx) => (
            <li
              key={s}
              className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                idx === stepIndex
                  ? 'bg-teal-800 text-white dark:bg-teal-600'
                  : idx < stepIndex
                  ? 'bg-teal-100 text-teal-900 dark:bg-teal-900/60 dark:text-teal-200'
                  : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'
              }`}
            >
              <span>{idx + 1}.</span>
              <span>{t(`form.stepLabels.${s}`)}</span>
            </li>
          ))}
        </ol>

        <div className="mt-6 space-y-5">
          {currentStep === 'basic' && (
            <>
              <div>
                <span className="block text-sm font-semibold">{t('form.occupation')}</span>
                <div className="mt-2 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {[
                    { id: 'student', label: t('form.occupationStudent') },
                    { id: 'farmer', label: t('form.occupationFarmer') },
                    { id: 'both', label: t('form.occupationBoth') },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('occupation', opt.id)}
                      className={`min-h-[48px] rounded-xl border px-4 py-2.5 text-sm font-bold transition ${
                        form.occupation === opt.id
                          ? 'border-teal-800 bg-teal-800 text-white dark:border-teal-500 dark:bg-teal-600'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="full_name" className="block text-sm font-semibold">
                    {t('form.fullName')}
                  </label>
                  <input
                    id="full_name"
                    type="text"
                    value={form.full_name}
                    onChange={(e) => updateField('full_name', e.target.value)}
                    placeholder={t('form.fullNamePlaceholder')}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="age" className="block text-sm font-semibold">
                    {t('form.age')} *
                  </label>
                  <input
                    id="age"
                    type="number"
                    min="5"
                    max="100"
                    value={form.age}
                    onChange={(e) => updateField('age', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                  {errors.age && <p className="mt-1 text-xs font-semibold text-red-600">{errors.age}</p>}
                </div>

                <div>
                  <label htmlFor="gender" className="block text-sm font-semibold">
                    {t('form.gender')}
                  </label>
                  <select
                    id="gender"
                    value={form.gender}
                    onChange={(e) => updateField('gender', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    <option value="male">{t('form.male')}</option>
                    <option value="female">{t('form.female')}</option>
                    <option value="other">{t('form.other')}</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="state" className="block text-sm font-semibold">
                    {t('form.state')} *
                  </label>
                  <select
                    id="state"
                    value={form.state}
                    onChange={(e) => updateField('state', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    <option value="">{t('form.selectState')}</option>
                    {INDIAN_STATES_AND_UTS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="district" className="block text-sm font-semibold">
                    {t('form.district')}
                  </label>
                  <input
                    id="district"
                    list="mh-districts"
                    type="text"
                    value={form.district}
                    onChange={(e) => updateField('district', e.target.value)}
                    placeholder={t('form.districtPlaceholder')}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                  {form.state === 'Maharashtra' && (
                    <datalist id="mh-districts">
                      {MAHARASHTRA_DISTRICTS.map((d) => (
                        <option key={d} value={d} />
                      ))}
                    </datalist>
                  )}
                </div>

                {(form.occupation === 'farmer' || form.occupation === 'both') && (
                  <div>
                    <label htmlFor="taluka" className="block text-sm font-semibold">
                      {t('form.taluka')}
                    </label>
                    <input
                      id="taluka"
                      type="text"
                      value={form.taluka}
                      onChange={(e) => updateField('taluka', e.target.value)}
                      placeholder={t('form.talukaPlaceholder')}
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                    />
                  </div>
                )}
              </div>
            </>
          )}

          {currentStep === 'category' && (
            <>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="annual_income" className="block text-sm font-semibold">
                    {t('form.annualIncome')} *
                  </label>
                  <input
                    id="annual_income"
                    type="number"
                    min="0"
                    step="1000"
                    value={form.annual_income}
                    onChange={(e) => updateField('annual_income', e.target.value)}
                    placeholder="180000"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('form.annualIncomeHelp')}</p>
                  {errors.annual_income && (
                    <p className="mt-1 text-xs font-semibold text-red-600">{errors.annual_income}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="caste" className="block text-sm font-semibold">
                    {t('form.caste')}
                  </label>
                  <select
                    id="caste"
                    value={form.caste}
                    onChange={(e) => updateField('caste', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    {['General', 'OBC', 'SC', 'ST', 'EWS', 'VJNT', 'SBC', 'EBC', 'DNT'].map((c) => (
                      <option key={c} value={c}>
                        {t(`form.casteOptions.${c}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-subtle)] p-4">
                <span className="block text-sm font-semibold">{t('form.disabilityStatus')}</span>
                <div className="mt-2.5 flex flex-wrap gap-2.5">
                  {[
                    { id: 'no', label: t('form.pwdNo') },
                    { id: 'yes', label: t('form.pwdYes') },
                    { id: 'prefer_not_to_say', label: t('form.pwdPreferNot') },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => updateField('disability_status', opt.id)}
                      className={`min-h-[44px] rounded-xl border px-4 py-2 text-sm font-semibold ${
                        form.disability_status === opt.id
                          ? 'border-teal-800 bg-teal-800 text-white dark:bg-teal-600'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-surface)]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>

                {form.disability_status === 'yes' && (
                  <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div>
                      <label htmlFor="disability_type" className="block text-xs font-semibold">
                        {t('form.disabilityType')}
                      </label>
                      <input
                        id="disability_type"
                        type="text"
                        value={form.disability_type}
                        onChange={(e) => updateField('disability_type', e.target.value)}
                        placeholder="Locomotor / Visual / Hearing"
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="disability_percentage" className="block text-xs font-semibold">
                        {t('form.disabilityPercentage')}
                      </label>
                      <input
                        id="disability_percentage"
                        type="number"
                        min="1"
                        max="100"
                        value={form.disability_percentage}
                        onChange={(e) => updateField('disability_percentage', e.target.value)}
                        placeholder="40"
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label htmlFor="has_udid" className="block text-xs font-semibold">
                        {t('form.hasUdid')}
                      </label>
                      <select
                        id="has_udid"
                        value={form.has_udid}
                        onChange={(e) => updateField('has_udid', e.target.value)}
                        className="mt-1 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-2 text-sm"
                      >
                        <option value="yes">{t('form.yes')}</option>
                        <option value="no">{t('form.no')}</option>
                        <option value="unknown">{t('form.unknown')}</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

          {currentStep === 'student' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">{t('form.studentSection')}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="education_level" className="block text-sm font-semibold">
                    {t('form.educationLevel')}
                  </label>
                  <select
                    id="education_level"
                    value={form.education_level}
                    onChange={(e) => updateField('education_level', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    {['class_9_10', 'class_11_12', 'iti_diploma', 'ug', 'pg', 'phd', 'professional'].map((lvl) => (
                      <option key={lvl} value={lvl}>
                        {t(`form.eduLevels.${lvl}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="course_stream" className="block text-sm font-semibold">
                    {t('form.courseStream')}
                  </label>
                  <select
                    id="course_stream"
                    value={form.course_stream}
                    onChange={(e) => updateField('course_stream', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    {['general', 'science', 'engineering', 'medical', 'agriculture', 'other'].map((st) => (
                      <option key={st} value={st}>
                        {t(`form.streams.${st}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="last_exam_percentage" className="block text-sm font-semibold">
                    {t('form.lastExamPercent')}
                  </label>
                  <input
                    id="last_exam_percentage"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.last_exam_percentage}
                    onChange={(e) => updateField('last_exam_percentage', e.target.value)}
                    placeholder="78.5"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="last_exam_percentile" className="block text-sm font-semibold">
                    {t('form.lastExamPercentile')}
                  </label>
                  <input
                    id="last_exam_percentile"
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={form.last_exam_percentile}
                    onChange={(e) => updateField('last_exam_percentile', e.target.value)}
                    placeholder="85"
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="institution_type" className="block text-sm font-semibold">
                    {t('form.institutionType')}
                  </label>
                  <select
                    id="institution_type"
                    value={form.institution_type}
                    onChange={(e) => updateField('institution_type', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    {['government', 'recognized_private', 'premier_notified', 'unrecognized'].map((it) => (
                      <option key={it} value={it}>
                        {t(`form.institutionOptions.${it}`)}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="hostel_status" className="block text-sm font-semibold">
                    {t('form.hostelStatus')}
                  </label>
                  <select
                    id="hostel_status"
                    value={form.hostel_status}
                    onChange={(e) => updateField('hostel_status', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    <option value="day_scholar">{t('form.dayScholar')}</option>
                    <option value="hosteller">{t('form.hosteller')}</option>
                  </select>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.is_minority)}
                    onChange={(e) => updateField('is_minority', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.isMinority')}</span>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.existing_scholarship)}
                    onChange={(e) => updateField('existing_scholarship', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.existingScholarship')}</span>
                </label>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(form.ward_of_ex_serviceman)}
                      onChange={(e) => updateField('ward_of_ex_serviceman', e.target.checked)}
                      className="h-4 w-4 accent-teal-800"
                    />
                    <span>{t('form.wardOfExServiceman')}</span>
                  </label>
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={Boolean(form.is_orphan_or_covid_ward)}
                      onChange={(e) => updateField('is_orphan_or_covid_ward', e.target.checked)}
                      className="h-4 w-4 accent-teal-800"
                    />
                    <span>{t('form.isOrphanOrCovidWard')}</span>
                  </label>
                </div>
              </div>
            </div>
          )}

          {currentStep === 'farmer' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold">{t('form.farmerSection')}</h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(form.owns_land)}
                    onChange={(e) => updateField('owns_land', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.ownsLand')}</span>
                </label>

                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={Boolean(form.tenant_farmer)}
                    onChange={(e) => updateField('tenant_farmer', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.tenantFarmer')}</span>
                </label>

                {form.owns_land && (
                  <div>
                    <label htmlFor="land_size_hectares" className="block text-sm font-semibold">
                      {t('form.landSizeHectares')}
                    </label>
                    <input
                      id="land_size_hectares"
                      type="number"
                      min="0"
                      step="0.05"
                      value={form.land_size_hectares}
                      onChange={(e) => updateField('land_size_hectares', e.target.value)}
                      placeholder="1.5"
                      className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                    />
                    <p className="mt-1 text-xs text-[var(--text-secondary)]">{t('form.landSizeHelp')}</p>
                  </div>
                )}

                <div>
                  <label htmlFor="irrigation_status" className="block text-sm font-semibold">
                    {t('form.irrigationStatus')}
                  </label>
                  <select
                    id="irrigation_status"
                    value={form.irrigation_status}
                    onChange={(e) => updateField('irrigation_status', e.target.value)}
                    className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2 text-sm"
                  >
                    {['rainfed', 'canal_well', 'micro'].map((ir) => (
                      <option key={ir} value={ir}>
                        {t(`form.irrigationOptions.${ir}`)}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.has_aadhaar_bank)}
                    onChange={(e) => updateField('has_aadhaar_bank', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.hasAadhaarBank')}</span>
                </label>
                <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[var(--border-subtle)] px-3.5 py-2 text-sm">
                  <input
                    type="checkbox"
                    checked={Boolean(form.has_land_records)}
                    onChange={(e) => updateField('has_land_records', e.target.checked)}
                    className="h-4 w-4 accent-teal-800"
                  />
                  <span>{t('form.hasLandRecords')}</span>
                </label>
              </div>

              <div>
                <span className="block text-sm font-semibold">{t('form.cropTypes')}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {['foodgrains', 'oilseeds', 'horticulture', 'commercial', 'dairy_livestock'].map((crop) => (
                    <button
                      key={crop}
                      type="button"
                      onClick={() => toggleArrayField('crop_types', crop)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                        form.crop_types.includes(crop)
                          ? 'border-teal-800 bg-teal-800 text-white dark:bg-teal-600'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {t(`form.crops.${crop}`)}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <span className="block text-sm font-semibold">{t('form.farmerNeeds')}</span>
                <div className="mt-2 flex flex-wrap gap-2">
                  {[
                    'income_support',
                    'crop_insurance',
                    'credit',
                    'solar_pump',
                    'irrigation',
                    'equipment',
                    'horticulture',
                    'livestock',
                    'pension',
                    'pwd_livelihood',
                  ].map((need) => (
                    <button
                      key={need}
                      type="button"
                      onClick={() => toggleArrayField('farmer_needs', need)}
                      className={`min-h-[44px] rounded-xl border px-3.5 py-2 text-xs font-semibold ${
                        form.farmer_needs.includes(need)
                          ? 'border-amber-700 bg-amber-700 text-white'
                          : 'border-[var(--border-subtle)] bg-[var(--bg-subtle)]'
                      }`}
                    >
                      {t(`form.needsOptions.${need}`)}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {currentStep === 'consent' && (
            <div className="space-y-4">
              <div className="rounded-xl bg-[var(--bg-subtle)] p-4 text-sm">
                <p className="font-semibold">{t('app.privacyNotice')}</p>
                <p className="mt-2 text-xs text-[var(--text-secondary)]">{t('app.e2eeTooltip')}</p>
              </div>
              <label className="flex min-h-[48px] cursor-pointer items-start gap-3 rounded-xl border border-teal-800/30 bg-teal-50/50 p-4 text-sm dark:bg-teal-950/30">
                <input
                  type="checkbox"
                  checked={Boolean(form.consent)}
                  onChange={(e) => updateField('consent', e.target.checked)}
                  className="mt-1 h-5 w-5 accent-teal-800"
                />
                <span>{t('form.consentLabel')}</span>
              </label>
              {errors.consent && (
                <p className="flex items-center gap-1.5 text-xs font-semibold text-red-600">
                  <AlertCircle className="h-4 w-4" />
                  {errors.consent}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Navigation buttons */}
        <div className="mt-8 flex items-center justify-between border-t border-[var(--border-subtle)] pt-5">
          <button
            type="button"
            onClick={handleBack}
            disabled={stepIndex === 0}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] px-4 py-2 text-sm font-semibold disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" />
            {t('app.back')}
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-teal-800 px-6 py-2.5 text-sm font-bold text-white hover:bg-teal-900 dark:bg-teal-600"
          >
            {stepIndex === steps.length - 1 ? (
              <>
                <CheckCircle2 className="h-4 w-4" />
                <span>{t('app.submit')}</span>
              </>
            ) : (
              <>
                <span>{t('app.next')}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
