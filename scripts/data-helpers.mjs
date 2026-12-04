export const DOCS = {
  aadhaar: {
    en: 'Aadhaar Card (for OTR / e-KYC)',
    mr: 'आधार कार्ड (OTR / ई-केवायसी साठी)',
    hi: 'आधार कार्ड (OTR / ई-केवाईसी के लिए)',
  },
  bank: {
    en: 'Aadhaar-seeded Bank Account Passbook (NPCI DBT active)',
    mr: 'आधारशी जोडलेले बँक खाते पासबुक (NPCI DBT सक्रिय)',
    hi: 'आधार से जुड़ा बैंक खाता पासबुक (NPCI DBT सक्रिय)',
  },
  income: {
    en: 'Valid Family Income Certificate issued by Competent Authority',
    mr: 'सक्षम अधिकाऱ्याने दिलेला वैध उत्पन्न दाखला',
    hi: 'सक्षम प्राधिकारी द्वारा जारी वैध आय प्रमाण पत्र',
  },
  caste: {
    en: 'Valid Caste / Category Certificate (and Caste Validity if required)',
    mr: 'वैध जात प्रमाणपत्र (आणि आवश्यक असल्यास जात वैधता)',
    hi: 'वैध जाति प्रमाण पत्र',
  },
  domicile: {
    en: 'State Domicile Certificate',
    mr: 'रहिवासी दाखला (Domicile)',
    hi: 'निवास प्रमाण पत्र (Domicile)',
  },
  marksheet: {
    en: 'Previous Qualifying Examination Marksheet',
    mr: 'मागील पात्रता परीक्षेची गुणपत्रिका',
    hi: 'पिछली योग्यता परीक्षा की अंकसूची',
  },
  bonafide: {
    en: 'Current Institution Bonafide / Admission Proof & Fee Receipt',
    mr: 'सध्याच्या संस्थेचे बोनाफाईड / प्रवेश पत्र आणि शुल्क पावती',
    hi: 'वर्तमान संस्थान का बोनाफाइड / प्रवेश प्रमाण और शुल्क रसीद',
  },
  udid: {
    en: 'UDID Card / Disability Certificate (≥ 40% benchmark disability)',
    mr: 'UDID कार्ड / दिव्यांग प्रमाणपत्र (किमान ४०%)',
    hi: 'UDID कार्ड / दिव्यांग प्रमाण पत्र (न्यूनतम 40%)',
  },
  land712: {
    en: 'Land Records (7/12, 8-A Extract / Khatauni / RoR)',
    mr: 'जमिनीचा उतारा (७/१२ आणि ८-अ उतारा)',
    hi: 'भूमि अभिलेख (खतौनी / 7/12 / RoR)',
  },
  minorityDecl: {
    en: 'Minority Community Self-Declaration / Certificate',
    mr: 'अल्पसंख्याक समुदाय स्व-घोषणापत्र / प्रमाणपत्र',
    hi: 'अल्पसंख्यक समुदाय स्व-घोषणा / प्रमाण पत्र',
  },
};

export function makeStudentScheme(cfg) {
  return {
    id: cfg.id,
    name: cfg.name,
    level: cfg.level || 'central',
    state: cfg.state || 'all',
    applicable_districts: 'all',
    category: 'student',
    sub_categories: cfg.sub_categories || ['general'],
    benefit_type: cfg.benefit_type || 'scholarship',
    ministry: cfg.ministry,
    description: cfg.description,
    eligible_castes: cfg.eligible_castes || ['all'],
    disability_requirement: cfg.disability_requirement || {
      required: false,
      min_percentage: null,
      independent_of_caste: true,
    },
    age_limit: cfg.age_limit || { min: null, max: null },
    max_annual_income: cfg.max_annual_income ?? null,
    eligibility: cfg.eligibility || null,
    exclusions: cfg.exclusions || [
      {
        field: 'existing_scholarship',
        operator: 'boolean',
        value: true,
        label: {
          en: 'Already receiving another government scholarship for the same course',
          mr: 'याच अभ्यासक्रमासाठी आधीच दुसरी सरकारी शिष्यवृत्ती घेत आहे',
          hi: 'इसी पाठ्यक्रम के लिए पहले से दूसरी सरकारी छात्रवृत्ति ले रहे हैं',
        },
      },
    ],
    benefit: cfg.benefit,
    ranking_data: cfg.ranking_data || {
      annual_beneficiaries_approx: null,
      uptake_tier: 'medium',
      dataset_source: 'https://scholarships.gov.in/',
    },
    documents_required: cfg.documents_required,
    how_to_apply: cfg.how_to_apply,
    official_url: cfg.official_url,
    guidelines_url: cfg.guidelines_url || cfg.official_url,
    application_window: cfg.application_window,
    is_active: true,
    verification_status: cfg.verification_status || 'verified',
    last_verified_date: '2026-12-04',
    source_urls: cfg.source_urls,
  };
}

export function makeFarmerScheme(cfg) {
  return {
    id: cfg.id,
    name: cfg.name,
    level: cfg.level || 'central',
    state: cfg.state || 'all',
    applicable_districts: cfg.applicable_districts || 'all',
    category: 'farmer',
    sub_categories: cfg.sub_categories || ['general'],
    benefit_type: cfg.benefit_type || 'subsidy',
    ministry: cfg.ministry,
    description: cfg.description,
    eligible_castes: cfg.eligible_castes || ['all'],
    disability_requirement: cfg.disability_requirement || {
      required: false,
      min_percentage: null,
      independent_of_caste: true,
    },
    age_limit: cfg.age_limit || { min: 18, max: null },
    max_annual_income: cfg.max_annual_income ?? null,
    eligibility: cfg.eligibility || null,
    exclusions: cfg.exclusions || [],
    benefit: cfg.benefit,
    ranking_data: cfg.ranking_data || {
      annual_beneficiaries_approx: null,
      uptake_tier: 'medium',
      dataset_source: 'https://www.myscheme.gov.in/',
    },
    documents_required: cfg.documents_required,
    how_to_apply: cfg.how_to_apply,
    official_url: cfg.official_url,
    guidelines_url: cfg.guidelines_url || cfg.official_url,
    application_window: cfg.application_window,
    is_active: true,
    verification_status: cfg.verification_status || 'verified',
    last_verified_date: '2026-12-04',
    source_urls: cfg.source_urls,
  };
}
