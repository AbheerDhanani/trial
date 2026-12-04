import { DOCS, makeFarmerScheme } from './data-helpers.mjs';

const RULE_OWNS_LAND = {
  field: 'owns_land',
  operator: 'boolean',
  value: true,
  label: {
    en: 'Owns cultivable agricultural land',
    mr: 'स्वतःची लागवडीयोग्य शेतजमीन आहे',
    hi: 'स्वयं की कृषि योग्य भूमि है',
  },
};

const RULE_SMALL_MARGINAL = {
  field: 'land_size_hectares',
  operator: 'less_than_or_equal',
  value: 2.0,
  label: {
    en: 'Small / Marginal farmer (landholding ≤ 2.0 hectares)',
    mr: 'अल्प व अत्यल्प भूधारक शेतकरी (जमीन ≤ २.० हेक्टर)',
    hi: 'लघु एवं सीमांत किसान (भूमि ≤ 2.0 हेक्टेयर)',
  },
};

const RULE_AADHAAR_BANK = {
  field: 'has_aadhaar_bank',
  operator: 'boolean',
  value: true,
  label: {
    en: 'Aadhaar-seeded bank account (DBT ready)',
    mr: 'आधारशी जोडलेले बँक खाते आहे',
    hi: 'आधार से जुड़ा बैंक खाता है',
  },
};

const MAHA_FARMER_HOW = {
  en: 'Register with AgriStack Farmer ID / Aadhaar on mahadbt.maharashtra.gov.in (Farmer section), select the component, and upload 7/12 & 8-A.',
  mr: 'mahadbt.maharashtra.gov.in (शेतकरी विभाग) येथे आधार/Farmer ID द्वारे लॉगिन करून अर्ज भरा आणि ७/१२ व ८-अ जोडा.',
  hi: 'mahadbt.maharashtra.gov.in (किसान पोर्टल) पर आधार/Farmer ID से लॉगिन कर योजना चुनें और 7/12 व 8-A अपलोड करें।',
};

export const FARMER_SCHEMES = [
  // 1. PM-KISAN
  makeFarmerScheme({
    id: 'pm-kisan',
    name: {
      en: 'Pradhan Mantri Kisan Samman Nidhi (PM-KISAN)',
      mr: 'प्रधानमंत्री किसान सन्मान निधी (PM-KISAN)',
      hi: 'प्रधानमंत्री किसान सम्मान निधि (PM-KISAN)',
    },
    sub_categories: ['general', 'income'],
    benefit_type: 'grant',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Provides ₹6,000/year in three ₹2,000 installments directly to landholding farmer families across India.',
      mr: 'देशातील जमीनधारक शेतकरी कुटुंबांना दरवर्षी तीन हप्त्यांत ₹६,००० थेट बँक खात्यात दिले जातात.',
      hi: 'देश के भूमिधारक किसान परिवारों को तीन किस्तों में प्रति वर्ष ₹6,000 की सीधी आय सहायता।',
    },
    eligibility: { operator: 'AND', rules: [RULE_OWNS_LAND, RULE_AADHAAR_BANK] },
    benefit: {
      amount: 6000,
      min: 6000,
      max: 6000,
      frequency: 'annual',
      calculation_method: '₹2,000 every 4 months (₹6,000/year) via Aadhaar DBT',
      notes: { en: '₹6,000 per year in 3 equal installments of ₹2,000 (excluding institutional landholders & income-tax payers).', mr: 'दरवर्षी ₹२,००० चे ३ समान हप्ते (एकूण ₹६,०००).', hi: '₹2,000 की 3 बराबर किस्तों में ₹6,000 प्रति वर्ष।' },
    },
    ranking_data: { annual_beneficiaries_approx: 95000000, uptake_tier: 'very_high', dataset_source: 'https://pmkisan.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: {
      en: 'Apply online via pmkisan.gov.in (New Farmer Registration) or nearest CSC with e-KYC and land records.',
      mr: 'pmkisan.gov.in वर किंवा जवळच्या CSC केंद्रात e-KYC व ७/१२ सह नोंदणी करा.',
      hi: 'pmkisan.gov.in पर या नजदीकी CSC केंद्र से e-KYC व भूमि अभिलेख के साथ पंजीकरण करें।',
    },
    official_url: 'https://pmkisan.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round registration' },
    source_urls: ['https://pmkisan.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 2. PMFBY
  makeFarmerScheme({
    id: 'pmfby',
    name: {
      en: 'Pradhan Mantri Fasal Bima Yojana (PMFBY)',
      mr: 'प्रधानमंत्री पीक विमा योजना (PMFBY)',
      hi: 'प्रधानमंत्री फसल बीमा योजना (PMFBY)',
    },
    sub_categories: ['insurance', 'general'],
    benefit_type: 'insurance',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Affordable crop insurance protecting landowners and tenant/sharecropper farmers against natural calamities, pests, and crop loss.',
      mr: 'नैसर्गिक आपत्ती व कीड रोगांपासून पिकांच्या नुकसानीस संरक्षण देणारी स्वस्त पीक विमा योजना.',
      hi: 'प्राकृतिक आपदाओं, कीटों और रोगों से फसल नुकसान के विरुद्ध किफायती फसल बीमा योजना।',
    },
    eligibility: {
      operator: 'OR',
      rules: [
        RULE_OWNS_LAND,
        { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Tenant / sharecropper cultivating notified crops', mr: 'भाडेपट्टी / बटईदार शेतकरी', hi: 'बटाईदार / किरायेदार किसान' } },
      ],
      label: { en: 'Landowner or tenant/sharecropper farmer growing notified crops', mr: 'जमीनधारक किंवा बटईदार शेतकरी', hi: 'भूमिधारक या बटाईदार किसान' },
    },
    benefit: {
      amount: null,
      min: null,
      max: null,
      frequency: 'seasonal',
      calculation_method: 'Farmer premium capped at 2% (Kharif), 1.5% (Rabi), 5% (Commercial/Horticulture); rest subsidized by Govt',
      notes: { en: 'Crop insurance cover (sum insured depends on crop & district scale of finance; not a cash grant).', mr: 'पीक विमा संरक्षण (पीक व जिल्ह्यानुसार विमा संरक्षित रक्कम ठरते).', hi: 'फसल बीमा सुरक्षा (फसल और जिले के अनुसार बीमित राशि)।' },
    },
    ranking_data: { annual_beneficiaries_approx: 40000000, uptake_tier: 'very_high', dataset_source: 'https://pmfby.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: {
      en: 'Enroll for Kharif/Rabi seasons via pmfby.gov.in, bank branch, or CSC before the state cutoff date.',
      mr: 'खरीप/रब्बी हंगामासाठी pmfby.gov.in, बँक किंवा CSC केंद्रावर अंतिम तारखेपूर्वी विमा काढा.',
      hi: 'खरीफ/रबी के लिए pmfby.gov.in, बैंक या CSC से अंतिम तिथि से पहले नामांकन करें।',
    },
    official_url: 'https://pmfby.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Kharif: June–July; Rabi: Nov–Dec (confirm state cutoff on pmfby.gov.in)' },
    source_urls: ['https://pmfby.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 3. KCC
  makeFarmerScheme({
    id: 'kisan-credit-card',
    name: {
      en: 'Kisan Credit Card (KCC)',
      mr: 'किसान क्रेडिट कार्ड योजना (KCC)',
      hi: 'किसान क्रेडिट कार्ड (KCC)',
    },
    sub_categories: ['loan', 'general'],
    benefit_type: 'loan',
    ministry: 'Ministry of Agriculture & Farmers Welfare / RBI / NABARD',
    description: {
      en: 'Short-term formal agricultural credit for crops, animal husbandry, and fisheries at effectively ~4% interest on prompt repayment.',
      mr: 'पीक उत्पादन, पशुपालन व मत्स्यपालनासाठी वेळेवर परतफेडीवर ४% प्रभावी व्याजदरात सुलभ कृषी कर्ज.',
      hi: 'फसल, पशुपालन और मत्स्य पालन के लिए समय पर पुनर्भुगतान पर ~4% प्रभावी ब्याज पर कृषि ऋण।',
    },
    eligibility: {
      operator: 'OR',
      rules: [
        RULE_OWNS_LAND,
        { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Tenant farmer / oral lessee / SHG / JLG', mr: 'बटईदार शेतकरी / बचत गट', hi: 'बटाईदार किसान / स्वयं सहायता समूह' } },
      ],
      label: { en: 'Cultivator, tenant farmer, or allied livestock/fisheries farmer', mr: 'शेतकरी, बटईदार किंवा पशुपालक', hi: 'कृषक, बटाईदार या पशुपालक' },
    },
    benefit: {
      amount: 300000,
      min: null,
      max: 300000,
      frequency: 'annual',
      calculation_method: 'Revolving credit limit up to ₹3 lakh at 7% interest with 3% Prompt Repayment Incentive (effective 4%)',
      notes: { en: 'Revolving crop loan facility (repayable credit, not a cash grant); collateral-free limit up to ₹1.6–₹2 lakh as per RBI norms.', mr: 'स्वस्त व्याजदराची पीक कर्ज मर्यादा (परतफेड करण्यायोग्य कर्ज).', hi: 'रियायती ब्याज दर वाली फसल ऋण सीमा (वापसी योग्य ऋण)।' },
    },
    ranking_data: { annual_beneficiaries_approx: 75000000, uptake_tier: 'very_high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply at your nearest commercial/cooperative bank, RRB, or through PM-KISAN/CSC KCC portal.', mr: 'जवळच्या बँक शाखेत किंवा CSC केंद्रावर KCC अर्ज सादर करा.', hi: 'नजदीकी बैंक शाखा या CSC केंद्र के माध्यम से KCC आवेदन करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round via banks' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 4. PM Kisan Maandhan
  makeFarmerScheme({
    id: 'pm-kisan-maandhan',
    name: {
      en: 'Pradhan Mantri Kisan Maan-Dhan Yojana (PM-KMY)',
      mr: 'प्रधानमंत्री किसान मानधन पेन्शन योजना (PM-KMY)',
      hi: 'प्रधानमंत्री किसान मानधन पेंशन योजना (PM-KMY)',
    },
    sub_categories: ['pension', 'income'],
    benefit_type: 'pension',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    age_limit: { min: 18, max: 40 },
    description: {
      en: 'Voluntary contributory pension providing assured ₹3,000/month after age 60 to small and marginal farmers aged 18–40.',
      mr: '१८ ते ४० वयोगटातील अल्प व अत्यल्प भूधारक शेतकऱ्यांना वयाच्या ६० वर्षांनंतर दरमहा ₹३,००० पेन्शन.',
      hi: '18–40 वर्ष के लघु/सीमांत किसानों को 60 वर्ष की आयु के बाद ₹3,000/माह सुनिश्चित पेंशन।',
    },
    eligibility: { operator: 'AND', rules: [RULE_OWNS_LAND, RULE_SMALL_MARGINAL, RULE_AADHAAR_BANK] },
    benefit: {
      amount: 3000,
      min: 3000,
      max: 3000,
      frequency: 'monthly',
      calculation_method: '₹3,000/month pension from age 60 (matching Govt contribution to monthly ₹55–₹200 deposit)',
      notes: { en: '₹3,000/month assured pension after turning 60 (requires monthly contribution matched equally by Government).', mr: 'वयाच्या ६० नंतर दरमहा ₹३,००० पेन्शन; सरकारचे सममूल्य योगदान.', hi: '60 वर्ष की आयु के बाद ₹3,000/माह पेंशन; सरकार का बराबर योगदान।' },
    },
    ranking_data: { annual_beneficiaries_approx: 2300000, uptake_tier: 'high', dataset_source: 'https://maandhan.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Enroll at nearest Common Service Centre (CSC) or maandhan.in.', mr: 'जवळच्या CSC केंद्रावर किंवा maandhan.in वर नोंदणी करा.', hi: 'नजदीकी CSC केंद्र या maandhan.in पर नामांकन करें।' },
    official_url: 'https://maandhan.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round enrollment' },
    source_urls: ['https://maandhan.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 5. PM-KUSUM
  makeFarmerScheme({
    id: 'pm-kusum',
    name: {
      en: 'PM-KUSUM (Standalone Solar Pumps & Grid Pump Solarization)',
      mr: 'PM-KUSUM (सोलर कृषी पंप व पंप सौरऊर्जीकरण)',
      hi: 'PM-KUSUM (सोलर कृषि पंप एवं पंप सौरीकरण)',
    },
    sub_categories: ['solar', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of New and Renewable Energy (MNRE)',
    description: {
      en: 'Subsidizes standalone off-grid solar agriculture water pumps and solarization of existing grid-connected pumps.',
      mr: 'शेतकऱ्यांना सौर कृषी पंप बसवण्यासाठी केंद्र व राज्य सरकारकडून अनुदान.',
      hi: 'किसानों को सोलर कृषि पंप लगाने और मौजूदा पंपों के सौरीकरण पर सब्सिडी।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: {
      amount: null,
      min: null,
      max: null,
      frequency: 'subsidy_percent',
      calculation_method: '30% Central + ≥30% State subsidy (60%+ total subsidy; up to 90%+ in certain states/categories)',
      notes: { en: '60% combined Central+State subsidy (30% CFA + 30% State); remaining covered via bank loan/farmer share.', mr: 'एकूण ६०% पर्यंत केंद्र व राज्य अनुदान (राज्यानुसार अधिक सवलत).', hi: 'कुल 60% तक केंद्र व राज्य सब्सिडी (राज्यानुसार अतिरिक्त छूट)।' },
    },
    ranking_data: { annual_beneficiaries_approx: 500000, uptake_tier: 'high', dataset_source: 'https://pmkusum.mnre.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply only through your official state implementing portal listed on pmkusum.mnre.gov.in (beware of fake sites).', mr: 'pmkusum.mnre.gov.in वर दिलेल्या अधिकृत राज्य पोर्टलवरूनच अर्ज करा.', hi: 'pmkusum.mnre.gov.in पर सूचीबद्ध आधिकारिक राज्य पोर्टल से ही आवेदन करें।' },
    official_url: 'https://pmkusum.mnre.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'State-wise quota windows on state energy/MSEDCL portals' },
    source_urls: ['https://pmkusum.mnre.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 6. Soil Health Card
  makeFarmerScheme({
    id: 'soil-health-card',
    name: {
      en: 'Soil Health Card Scheme',
      mr: 'मृदा आरोग्य पत्रिका योजना (Soil Health Card)',
      hi: 'मृदा स्वास्थ्य कार्ड योजना (Soil Health Card)',
    },
    sub_categories: ['general'],
    benefit_type: 'advisory',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Provides free soil nutrient testing and crop-wise fertilizer dosage recommendations to improve yield and reduce input cost.',
      mr: 'मातीतील अन्नद्रव्यांची तपासणी व पिकानुसार खतांच्या योग्य मात्रेची मोफत शिफारस.',
      hi: 'मिट्टी के पोषक तत्वों की जांच और फसल-वार उर्वरक सिफारिश प्रदान करती है।',
    },
    eligibility: {
      operator: 'OR',
      rules: [RULE_OWNS_LAND, { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Cultivator / tenant farmer', mr: 'शेतकरी / बटईदार', hi: 'कृषक / बटाईदार' } }],
    },
    benefit: { amount: 0, min: 0, max: 0, frequency: 'one-time', calculation_method: 'Free soil sampling, lab analysis & nutrient card', notes: { en: 'Free soil testing & nutrient advisory report (non-cash service).', mr: 'मोफत माती परीक्षण व खत व्यवस्थापन सल्ला.', hi: 'मुफ्त मिट्टी परीक्षण और पोषक तत्व सलाह।' } },
    ranking_data: { annual_beneficiaries_approx: 22000000, uptake_tier: 'very_high', dataset_source: 'https://soilhealth.dac.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712],
    how_to_apply: { en: 'Contact your Gram Panchayat / Krishi Vigyan Kendra / State Agriculture Department or soilhealth.dac.gov.in.', mr: 'ग्रामपंचायत, कृषी विज्ञान केंद्र किंवा soilhealth.dac.gov.in वर संपर्क साधा.', hi: 'ग्राम पंचायत, कृषि विज्ञान केंद्र या soilhealth.dac.gov.in से संपर्क करें।' },
    official_url: 'https://soilhealth.dac.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round via soil testing labs' },
    source_urls: ['https://soilhealth.dac.gov.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 7. Agriculture Infrastructure Fund
  makeFarmerScheme({
    id: 'agri-infra-fund',
    name: {
      en: 'Agriculture Infrastructure Fund (AIF)',
      mr: 'कृषी पायाभूत सुविधा निधी (AIF)',
      hi: 'कृषि अवसंरचना कोष (AIF)',
    },
    sub_categories: ['loan', 'general'],
    benefit_type: 'loan',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Medium/long-term debt financing for post-harvest infrastructure (warehouses, cold storage, sorting, primary processing) with 3% interest subvention.',
      mr: 'गोदाम, शीतगृह व प्रक्रिया केंद्र उभारण्यासाठी ३% व्याज सवलतीसह कर्ज योजना.',
      hi: 'गोदाम, कोल्ड स्टोरेज व प्राथमिक प्रसंस्करण हेतु 3% ब्याज अनुदान के साथ ऋण सुविधा।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: {
      amount: null,
      min: null,
      max: 20000000,
      frequency: 'one-time',
      calculation_method: '3% per annum interest subvention on loans up to ₹2 crore for up to 7 years + CGTMSE guarantee',
      notes: { en: 'Debt financing facility (not a grant): 3% interest subvention on loans up to ₹2 Cr.', mr: '₹२ कोटींपर्यंतच्या प्रकल्प कर्जावर ३% व्याज सवलत (कर्ज सुविधा).', hi: '₹2 करोड़ तक के ऋण पर 3% ब्याज अनुदान (ऋण सुविधा)।' },
    },
    ranking_data: { annual_beneficiaries_approx: 80000, uptake_tier: 'medium', dataset_source: 'https://agriinfra.dac.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Submit project DPR online at agriinfra.dac.gov.in.', mr: 'agriinfra.dac.gov.in वर प्रकल्प अहवालासह ऑनलाइन अर्ज करा.', hi: 'agriinfra.dac.gov.in पर प्रोजेक्ट रिपोर्ट के साथ ऑनलाइन आवेदन करें।' },
    official_url: 'https://agriinfra.dac.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Active through FY 2025–26 / 2032–33 scheme tenure' },
    source_urls: ['https://agriinfra.dac.gov.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 8. Per Drop More Crop (PDMC)
  makeFarmerScheme({
    id: 'pdmc-micro-irrigation',
    name: {
      en: 'Per Drop More Crop (Micro-Irrigation: Drip & Sprinkler Subsidy)',
      mr: 'प्रति थेंब अधिक पीक (ठिबक व तुषार सिंचन अनुदान)',
      hi: 'पर ड्रॉप मोर क्रॉप (ड्रिप एवं स्प्रिंकलर सिंचाई सब्सिडी)',
    },
    sub_categories: ['irrigation', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Financial assistance for installing drip and sprinkler micro-irrigation systems on agricultural land up to 5 hectares.',
      mr: '५ हेक्टरपर्यंतच्या शेतजमिनीवर ठिबक व तुषार सिंचन संच बसवण्यासाठी अनुदान.',
      hi: '5 हेक्टेयर तक की कृषि भूमि पर ड्रिप और स्प्रिंकलर सिंचाई प्रणाली लगाने हेतु सब्सिडी।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'land_size_hectares', operator: 'less_than_or_equal', value: 5.0, label: { en: 'Eligible area up to 5 hectares', mr: 'लाभ मर्यादा ५ हेक्टरपर्यंत', hi: 'पात्र भूमि 5 हेक्टेयर तक' } },
      ],
    },
    benefit: {
      amount: null,
      min: null,
      max: null,
      frequency: 'subsidy_percent',
      calculation_method: '55% subsidy for small/marginal farmers; 45% for other farmers (higher in some states like Maharashtra up to 80%)',
      notes: { en: '55% subsidy for small/marginal farmers and 45% for others (plus state top-ups where applicable).', mr: 'अल्पभूधारकांना ५५% आणि इतरांना ४५% अनुदान (राज्यानुसार अतिरिक्त टॉप-अप).', hi: 'लघु/सीमांत किसानों को 55% एवं अन्य को 45% सब्सिडी।' },
    },
    ranking_data: { annual_beneficiaries_approx: 900000, uptake_tier: 'high', dataset_source: 'https://pmksy.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply via your state DBT/horticulture portal (e.g., mahadbt.maharashtra.gov.in in Maharashtra).', mr: 'राज्य DBT पोर्टलद्वारे (उदा. महाराष्ट्रात महाडीबीटी) अर्ज करा.', hi: 'अपने राज्य के कृषि/DBT पोर्टल से आवेदन करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round state portal applications' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 9. SMAM Mechanization
  makeFarmerScheme({
    id: 'smam-mechanization',
    name: {
      en: 'Sub-Mission on Agricultural Mechanization (SMAM)',
      mr: 'कृषी यांत्रिकीकरण उपअभियान (SMAM - अवजारे अनुदान)',
      hi: 'कृषि यंत्रीकरण उप-मिशन (SMAM - मशीनरी सब्सिडी)',
    },
    sub_categories: ['mechanization', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Provides 40% to 50% (and up to 80% for CHCs/FPOs/drones) subsidy for purchasing tractors, power tillers, and agricultural implements.',
      mr: 'ट्रॅक्टर, पॉवर टिलर, रोटाव्हेटर व कृषी अवजारे खरेदीसाठी ४०% ते ५०% अनुदान.',
      hi: 'ट्रैक्टर, पावर टिलर एवं कृषि यंत्रों की खरीद पर 40% से 50% सब्सिडी।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: {
      amount: null,
      min: null,
      max: null,
      frequency: 'subsidy_percent',
      calculation_method: '50% subsidy for SC/ST/Small & Marginal/Women farmers; 40% for others (subject to component ceiling)',
      notes: { en: '40%–50% individual machinery subsidy (confirm component-wise INR ceiling on agrimachinery.nic.in / state portal).', mr: 'प्रवर्गानुसार ४०%–५०% अनुदान (उपकरणनिहाय मर्यादेनुसार).', hi: 'श्रेणी के अनुसार 40%–50% सब्सिडी (उपकरण-वार सीमा के अधीन)।' },
    },
    ranking_data: { annual_beneficiaries_approx: 300000, uptake_tier: 'high', dataset_source: 'https://agrimachinery.nic.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply through agrimachinery.nic.in or your state MahaDBT / state agriculture portal.', mr: 'agrimachinery.nic.in किंवा महाडीबीटी पोर्टलवर अर्ज करा.', hi: 'agrimachinery.nic.in या राज्य कृषि पोर्टल पर आवेदन करें।' },
    official_url: 'https://agrimachinery.nic.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'State lottery / FCFS cycles' },
    source_urls: ['https://agrimachinery.nic.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 10. NMEO
  makeFarmerScheme({
    id: 'nmeo-edible-oils',
    name: {
      en: 'National Mission on Edible Oils (NMEO - Oilseeds & Oil Palm)',
      mr: 'राष्ट्रीय खाद्यतेल अभियान (NMEO - तेलबिया व ऑइल पाम)',
      hi: 'राष्ट्रीय खाद्य तेल मिशन (NMEO - तिलहन एवं ऑयल पाम)',
    },
    sub_categories: ['subsidy', 'general'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Supports farmers cultivating oilseeds and oil palm with planting material, input assistance, intercropping support, and price assurance.',
      mr: 'तेलबिया व ऑइल पाम लागवड करणाऱ्या शेतकऱ्यांसाठी रोपे, निविष्ठा आणि आंतरपीक अनुदान.',
      hi: 'तिलहन और ऑयल पाम की खेती करने वाले किसानों को रोपण सामग्री एवं अंतर-फसल सहायता।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'crop_types', operator: 'contains_any', value: ['oilseeds'], label: { en: 'Cultivating oilseeds / oil palm', mr: 'तेलबिया / ऑइल पाम पीक', hi: 'तिलहन / ऑयल पाम की खेती' } },
      ],
    },
    benefit: { amount: null, min: null, max: null, frequency: 'annual', calculation_method: 'Per-hectare planting material + maintenance + intercropping assistance', notes: { en: 'Check state agriculture/horticulture portal for notified district eligibility & per-hectare norms.', mr: 'अधिसूचित जिल्ह्यांसाठी राज्य कृषी विभागाकडे तपासा.', hi: 'अधिसूचित जिलों के लिए राज्य कृषि पोर्टल देखें।' } },
    ranking_data: { annual_beneficiaries_approx: 150000, uptake_tier: 'medium', dataset_source: 'https://agriwelfare.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply via State Agriculture / Horticulture Department or NMEO-OP portal.', mr: 'राज्य कृषी / फलोत्पादन विभागामार्फत अर्ज करा.', hi: 'राज्य कृषि / बागवानी विभाग के माध्यम से आवेदन करें।' },
    official_url: 'https://agriwelfare.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Check state agriculture notifications' },
    source_urls: ['https://agriwelfare.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 11. MIDH Horticulture
  makeFarmerScheme({
    id: 'midh-horticulture',
    name: {
      en: 'Mission for Integrated Development of Horticulture (MIDH)',
      mr: 'एकात्मिक फलोत्पादन विकास अभियान (MIDH)',
      hi: 'एकीकृत बागवानी विकास मिशन (MIDH)',
    },
    sub_categories: ['horticulture', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Subsidizes fruit orchards, protected cultivation (polyhouse/shadenet), pack houses, and post-harvest horticulture units.',
      mr: 'फळबाग, पॉलीहाऊस, शेडनेट आणि पॅक हाऊस उभारणीसाठी केंद्रीय अनुदान.',
      hi: 'फलों के बाग, पॉलीहाउस, शेडनेट और पैक हाउस के लिए केंद्रीय सब्सिडी।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'crop_types', operator: 'contains_any', value: ['horticulture'], label: { en: 'Cultivating fruits, vegetables, flowers, or horticulture', mr: 'फळबाग / भाजीपाला / फुले शेती', hi: 'फल, सब्जी या बागवानी खेती' } },
      ],
    },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: '40%–50% cost-norm subsidy depending on component and area', notes: { en: '40%–50% subsidy as per NHB/MIDH cost norms; check midh.gov.in.', mr: 'घटकानुसार ४०% ते ५०% अनुदान.', hi: 'घटक के अनुसार 40% से 50% सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 250000, uptake_tier: 'medium', dataset_source: 'https://midh.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply via your State Horticulture Mission or MahaDBT.', mr: 'राज्य फलोत्पादन अभियान किंवा महाडीबीटीवर अर्ज करा.', hi: 'राज्य बागवानी मिशन या DBT पोर्टल से आवेदन करें।' },
    official_url: 'https://midh.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round via State Horticulture Missions' },
    source_urls: ['https://midh.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 12. PKVY Organic
  makeFarmerScheme({
    id: 'pkvy-organic',
    name: {
      en: 'Paramparagat Krishi Vikas Yojana (PKVY - Organic Farming)',
      mr: 'परंपरागत कृषी विकास योजना (PKVY - सेंद्रिय शेती)',
      hi: 'परंपरागत कृषि विकास योजना (PKVY - जैविक खेती)',
    },
    sub_categories: ['subsidy', 'general'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare',
    description: {
      en: 'Supports cluster-based chemical-free organic farming with PGS-India certification and ₹31,500/hectare over 3 years.',
      mr: 'गट सेंद्रिय शेती व PGS प्रमाणीकरणासाठी ३ वर्षांत प्रति हेक्टर ₹३१,५०० पर्यंत मदत.',
      hi: 'क्लस्टर आधारित जैविक खेती और PGS प्रमाणन हेतु 3 वर्षों में ₹31,500/हेक्टेयर सहायता।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: { amount: 31500, min: 15000, max: 31500, frequency: 'one-time', calculation_method: 'Up to ₹31,500/ha over 3 years (incl. ₹15,000/ha DBT to farmer for organic inputs)', notes: { en: 'Cluster-based assistance (max 2 ha/farmer); includes ₹15,000/ha DBT for on-farm organic inputs.', mr: '३ वर्षांत सेंद्रिय निविष्ठांसाठी थेट DBT व गट सहाय्य.', hi: 'जैविक इनपुट हेतु DBT एवं क्लस्टर सहायता।' } },
    ranking_data: { annual_beneficiaries_approx: 600000, uptake_tier: 'medium', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Join or form a 20+ hectare cluster through District Agriculture Officer / pgsindia-ncof.gov.in.', mr: 'जिल्हा कृषी कार्यालयामार्फत सेंद्रिय शेती गटात सहभागी व्हा.', hi: 'जिला कृषि कार्यालय के माध्यम से जैविक क्लस्टर से जुड़ें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Cluster enrollment via District Agriculture Office' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://agriwelfare.gov.in/'],
  }),

  // 13. National Livestock Mission
  makeFarmerScheme({
    id: 'national-livestock-mission',
    name: {
      en: 'National Livestock Mission (NLM - Entrepreneurship & Fodder)',
      mr: 'राष्ट्रीय पशुधन अभियान (NLM - शेळी/मेंढी/कुक्कुटपालन अनुदान)',
      hi: 'राष्ट्रीय पशुधन मिशन (NLM - बकरी/भेड़/मुर्गी पालन सब्सिडी)',
    },
    sub_categories: ['livestock', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Animal Husbandry and Dairying',
    description: {
      en: 'Provides 50% capital subsidy to rural entrepreneurs/farmers for goat, sheep, piggery, poultry breeder farms, and fodder units.',
      mr: 'शेळीपालन, मेंढीपालन, कुक्कुटपालन व चारा प्रकल्पांसाठी ५०% भांडवली अनुदान.',
      hi: 'बकरी, भेड़, सूअर, मुर्गी पालन और चारा इकाइयों के लिए 50% पूंजीगत सब्सिडी।',
    },
    eligibility: {
      field: 'crop_types',
      operator: 'contains_any',
      value: ['dairy_livestock'],
      label: { en: 'Engaged in / planning livestock, dairy, or poultry farming', mr: 'पशुपालन / दुग्धव्यवसाय / कुक्कुटपालन इच्छुक', hi: 'पशुपालन / डेयरी / मुर्गी पालन से जुड़े किसान' },
    },
    benefit: { amount: null, min: null, max: 5000000, frequency: 'subsidy_percent', calculation_method: '50% capital subsidy (up to ₹10L–₹50L depending on unit size)', notes: { en: '50% capital subsidy on approved project cost; requires bank loan tie-up or self-financing.', mr: 'प्रकल्प खर्चाच्या ५०% भांडवली अनुदान.', hi: 'स्वीकृत परियोजना लागत पर 50% पूंजीगत सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 20000, uptake_tier: 'medium', dataset_source: 'https://nlm.udyamimitra.in/' },
    documents_required: [DOCS.aadhaar, DOCS.bank, DOCS.land712],
    how_to_apply: { en: 'Apply online via nlm.udyamimitra.in with project DPR.', mr: 'nlm.udyamimitra.in वर प्रकल्प अहवालासह अर्ज करा.', hi: 'nlm.udyamimitra.in पर DPR के साथ ऑनलाइन आवेदन करें।' },
    official_url: 'https://nlm.udyamimitra.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round online DPR submission' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://nlm.udyamimitra.in/'],
  }),

  // 14. Rashtriya Gokul Mission
  makeFarmerScheme({
    id: 'rashtriya-gokul-mission',
    name: {
      en: 'Rashtriya Gokul Mission (RGM - Dairy & Breed Improvement)',
      mr: 'राष्ट्रीय गोकुळ मिशन (दुग्धव्यवसाय व देशी गोवंश संवर्धन)',
      hi: 'राष्ट्रीय गोकुल मिशन (डेयरी एवं देशी नस्ल सुधार)',
    },
    sub_categories: ['livestock', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Animal Husbandry and Dairying',
    description: {
      en: 'Supports dairy farmers through free Artificial Insemination, sex-sorted semen, and breed multiplication farm capital subsidy.',
      mr: 'दुग्ध उत्पादक शेतकऱ्यांना मोफत कृत्रिम रेतन व गोवंश संवर्धन प्रकल्पासाठी अनुदान.',
      hi: 'डेयरी किसानों को मुफ्त कृत्रिम गर्भाधान एवं नस्ल संवर्धन फार्म हेतु सब्सिडी।',
    },
    eligibility: {
      field: 'crop_types',
      operator: 'contains_any',
      value: ['dairy_livestock'],
      label: { en: 'Dairy / livestock farmer', mr: 'दुग्धव्यवसाय / पशुपालक शेतकरी', hi: 'डेयरी / पशुपालक किसान' },
    },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: 'Free AI/breeding services + up to 50% subsidy for Breed Multiplication Farms', notes: { en: 'Doorstep AI services plus up to 50% capital subsidy (max ₹2 Cr) for Breed Multiplication Farms.', mr: 'मोफत कृत्रिम रेतन सेवा आणि प्रजनन प्रकल्पासाठी ५०% पर्यंत अनुदान.', hi: 'निःशुल्क कृत्रिम गर्भाधान सेवा व 50% तक पूंजीगत सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 1000000, uptake_tier: 'high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.bank],
    how_to_apply: { en: 'Contact nearest Veterinary Dispensary or apply via dahd.nic.in / state livestock board.', mr: 'जवळच्या पशुवैद्यकीय दवाखान्याशी संपर्क साधा किंवा dahd.nic.in पहा.', hi: 'नजदीकी पशु चिकित्सालय से संपर्क करें या dahd.nic.in देखें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round veterinary & state dairy programs' },
    source_urls: ['https://www.myscheme.gov.in/'],
  }),

  // 15. PMMSY Fisheries
  makeFarmerScheme({
    id: 'pmmsy-fisheries',
    name: {
      en: 'Pradhan Mantri Matsya Sampada Yojana (PMMSY)',
      mr: 'प्रधानमंत्री मत्स्य संपदा योजना (PMMSY)',
      hi: 'प्रधानमंत्री मत्स्य संपदा योजना (PMMSY)',
    },
    sub_categories: ['livestock', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Fisheries',
    description: {
      en: 'Supports fish farmers and fishers for ponds, biofloc, RAS, cold chains, and transport vehicles with 40%–60% subsidy.',
      mr: 'मत्स्यपालक शेतकऱ्यांना मत्स्य तलाव, बायोफ्लॉक व शीतसाखळीसाठी ४०%–६०% अनुदान.',
      hi: 'मत्स्य पालकों को तालाब, बायोफ्लॉक, कोल्ड चेन आदि पर 40%–60% सब्सिडी।',
    },
    eligibility: {
      field: 'crop_types',
      operator: 'contains_any',
      value: ['dairy_livestock'],
      label: { en: 'Involved in fisheries / aquaculture / allied livestock', mr: 'मत्स्यपालन / संलग्न व्यवसाय इच्छुक', hi: 'मत्स्य पालन / संबद्ध क्षेत्र के किसान' },
    },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: '60% subsidy for SC/ST/Women; 40% for General category', notes: { en: '40% (General) or 60% (SC/ST/Women) financial assistance on approved unit cost.', mr: 'सर्वसाधारण ४०% आणि SC/ST/महिला ६०% अनुदान.', hi: 'सामान्य वर्ग को 40% और SC/ST/महिलाओं को 60% सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 120000, uptake_tier: 'medium', dataset_source: 'https://pmmsy.dof.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.bank, DOCS.land712],
    how_to_apply: { en: 'Submit proposal through District Fisheries Office or pmmsy.dof.gov.in.', mr: 'जिल्हा मत्स्यव्यवसाय कार्यालयात किंवा pmmsy.dof.gov.in वर अर्ज करा.', hi: 'जिला मत्स्य कार्यालय या pmmsy.dof.gov.in पर आवेदन करें।' },
    official_url: 'https://pmmsy.dof.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Annual state action plan calls' },
    source_urls: ['https://pmmsy.dof.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 16. NBHM Beekeeping
  makeFarmerScheme({
    id: 'nbhm-beekeeping',
    name: {
      en: 'National Beekeeping & Honey Mission (NBHM)',
      mr: 'राष्ट्रीय मधमाशी पालन व मध अभियान (NBHM)',
      hi: 'राष्ट्रीय मधुमक्खी पालन एवं शहद मिशन (NBHM)',
    },
    sub_categories: ['subsidy', 'horticulture'],
    benefit_type: 'subsidy',
    ministry: 'Ministry of Agriculture & Farmers Welfare (NBB)',
    description: {
      en: 'Provides training and financial assistance for bee boxes, colonies, and honey extraction kits to boost crop pollination & farmer income.',
      mr: 'मधमाशी पेट्या, प्रशिक्षण व मध काढणी यंत्रांसाठी शेतकऱ्यांना आर्थिक सहाय्य.',
      hi: 'मधुमक्खी बक्से, प्रशिक्षण और शहद निकालने के उपकरणों पर सहायता।',
    },
    eligibility: {
      operator: 'OR',
      rules: [RULE_OWNS_LAND, { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Rural / landless farmer trained in beekeeping', mr: 'मधुमक्षिका पालन प्रशिक्षित ग्रामीण शेतकरी', hi: 'मधुमक्खी पालन प्रशिक्षित ग्रामीण किसान' } }],
    },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: 'Subsidized bee boxes, colonies & honey equipment per NBB norms', notes: { en: 'Check nbb.gov.in / Madhukranti portal for active state cluster grants.', mr: 'तपशीलासाठी nbb.gov.in / मधुक्रांती पोर्टल पहा.', hi: 'विवरण के लिए nbb.gov.in / मधुक्रांति पोर्टल देखें।' } },
    ranking_data: { annual_beneficiaries_approx: 25000, uptake_tier: 'medium', dataset_source: 'https://nbb.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.bank],
    how_to_apply: { en: 'Register on Madhukranti Portal (madhukranti.in) / nbb.gov.in.', mr: 'madhukranti.in / nbb.gov.in वर नोंदणी करा.', hi: 'madhukranti.in / nbb.gov.in पर पंजीकरण करें।' },
    official_url: 'https://nbb.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Check nbb.gov.in' },
    source_urls: ['https://nbb.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 17. NHFDC Divyangjan Swavalamban Yojana (PwD self-employment / agri-allied loan)
  makeFarmerScheme({
    id: 'nhfdc-divyangjan-swavalamban',
    name: {
      en: 'Divyangjan Swavalamban Yojana (NHFDC Concessional Loan)',
      mr: 'दिव्यांगजन स्वावलंबन योजना (NHFDC सवलतीचे कर्ज)',
      hi: 'दिव्यांगजन स्वावलंबन योजना (NHFDC रियायती ऋण)',
    },
    sub_categories: ['pwd', 'loan'],
    benefit_type: 'loan',
    ministry: 'Ministry of Social Justice and Empowerment (NHFDC)',
    disability_requirement: { required: true, min_percentage: 40, independent_of_caste: true },
    description: {
      en: 'Concessional credit through State Channelizing Agencies for persons with ≥40% disability for agriculture-allied, dairy, or rural self-employment.',
      mr: '≥४०% दिव्यांग व्यक्तींना शेतीपूरक, दुग्धव्यवसाय किंवा स्वयंरोजगारासाठी सवलतीच्या व्याजदरात कर्ज.',
      hi: '≥40% दिव्यांग व्यक्तियों को कृषि-संबद्ध, डेयरी या स्व-रोजगार हेतु रियायती ऋण।',
    },
    eligible_castes: ['all'],
    eligibility: { field: 'is_pwd', operator: 'boolean', value: true, label: { en: 'Person with ≥40% disability', mr: 'किमान ४०% दिव्यांग व्यक्ती', hi: 'न्यूनतम 40% दिव्यांग व्यक्ति' } },
    benefit: { amount: 5000000, min: null, max: 5000000, frequency: 'one-time', calculation_method: 'Concessional term loan up to ₹50 lakh (4%–9% interest, 1% rebate for women)', notes: { en: 'Concessional loan (not a cash grant); covers agri-allied/small business activities with 1% interest rebate for women.', mr: 'सवलतीचे मुदत कर्ज (रोख अनुदान नाही).', hi: 'रियायती सावधि ऋण (नकद अनुदान नहीं)।' } },
    ranking_data: { annual_beneficiaries_approx: 15000, uptake_tier: 'specialized', dataset_source: 'https://www.nhfdc.nic.in/' },
    documents_required: [DOCS.aadhaar, DOCS.udid, DOCS.bank],
    how_to_apply: { en: 'Apply via State Channelizing Agency (SCA) or nhfdc.nic.in.', mr: 'राज्य चॅनलायझिंग एजन्सी किंवा nhfdc.nic.in वर अर्ज करा.', hi: 'राज्य चैनलाइजिंग एजेंसी या nhfdc.nic.in से आवेदन करें।' },
    official_url: 'https://www.nhfdc.nic.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round via State Channelizing Agencies' },
    source_urls: ['https://www.nhfdc.nic.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 18. IGNDPS Disability Pension
  makeFarmerScheme({
    id: 'igndps-disability-pension',
    name: {
      en: 'Indira Gandhi National Disability Pension Scheme (IGNDPS - NSAP)',
      mr: 'इंदिरा गांधी राष्ट्रीय दिव्यांग निवृत्तीवेतन योजना (IGNDPS)',
      hi: 'इंदिरा गांधी राष्ट्रीय दिव्यांग पेंशन योजना (IGNDPS)',
    },
    sub_categories: ['pwd', 'pension', 'income'],
    benefit_type: 'pension',
    ministry: 'Ministry of Rural Development (NSAP)',
    disability_requirement: { required: true, min_percentage: 80, independent_of_caste: true },
    age_limit: { min: 18, max: null },
    max_annual_income: 50000,
    description: {
      en: 'Monthly social security pension for BPL citizens (including rural farmers/labourers) aged 18+ with severe (≥80%) disability.',
      mr: 'दारिद्र्यरेषेखालील आणि ≥८०% तीव्र दिव्यांगत्व असलेल्या नागरिकांसाठी मासिक पेन्शन.',
      hi: 'बीपीएल परिवार के ≥80% गंभीर दिव्यांगता वाले 18+ नागरिकों के लिए मासिक पेंशन।',
    },
    eligible_castes: ['all'],
    eligibility: { field: 'disability_percentage', operator: 'greater_than_or_equal', value: 80, label: { en: 'Severe / multiple disability ≥ 80% & BPL family', mr: '≥ ८०% तीव्र दिव्यांगत्व व दारिद्र्यरेषेखालील कुटुंब', hi: '≥ 80% गंभीर दिव्यांगता और बीपीएल परिवार' } },
    benefit: { amount: 300, min: 300, max: 500, frequency: 'monthly', calculation_method: 'Central share ₹300/mo (age 18–79) or ₹500/mo (80+) + state top-up', notes: { en: 'Central pension ₹300/month (₹500/mo for 80+), often topped up by state governments.', mr: 'केंद्र हिस्सा ₹३००/महिना (८०+ साठी ₹५००) अधिक राज्य निधी.', hi: 'केंद्रीय हिस्सा ₹300/माह (80+ के लिए ₹500) + राज्य टॉप-अप।' }, },
    ranking_data: { annual_beneficiaries_approx: 1100000, uptake_tier: 'high', dataset_source: 'https://nsap.nic.in/' },
    documents_required: [DOCS.aadhaar, DOCS.udid, DOCS.income, DOCS.bank],
    how_to_apply: { en: 'Apply via Gram Panchayat / Tehsil Social Welfare Office or UMANG / myScheme.', mr: 'ग्रामपंचायत / तहसील कार्यालय किंवा UMANG अ‍ॅपवरून अर्ज करा.', hi: 'ग्राम पंचायत / तहसील कार्यालय या UMANG ऐप से आवेदन करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round local social welfare submission' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://nsap.nic.in/'],
  }),

  // 19. Maharashtra Namo Shetkari Mahasanman Nidhi
  makeFarmerScheme({
    id: 'mh-namo-shetkari-mahasanman',
    name: {
      en: 'Namo Shetkari Mahasanman Nidhi Yojana (Maharashtra)',
      mr: 'नमो शेतकरी महासन्मान निधी योजना (महाराष्ट्र)',
      hi: 'नमो शेतकरी महासम्मान निधि योजना (महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['general', 'income'],
    benefit_type: 'grant',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    description: {
      en: 'Maharashtra state top-up providing an additional ₹6,000/year to eligible PM-KISAN farmer beneficiaries in the state.',
      mr: 'महाराष्ट्रातील पात्र PM-KISAN शेतकऱ्यांना राज्य सरकारकडून दरवर्षी अतिरिक्त ₹६,०००.',
      hi: 'महाराष्ट्र में पात्र PM-KISAN किसानों को राज्य सरकार द्वारा अतिरिक्त ₹6,000 प्रति वर्ष।',
    },
    eligibility: { operator: 'AND', rules: [RULE_OWNS_LAND, RULE_AADHAAR_BANK] },
    benefit: { amount: 6000, min: 6000, max: 6000, frequency: 'annual', calculation_method: '₹6,000/year in three installments of ₹2,000 (in addition to PM-KISAN ₹6,000)', notes: { en: '₹6,000/year paid to PM-KISAN eligible farmers in Maharashtra (total ₹12,000/yr combined with PM-KISAN).', mr: 'PM-KISAN सह एकूण ₹१२,००० वार्षिक लाभ.', hi: 'PM-KISAN के साथ मिलाकर कुल ₹12,000 वार्षिक लाभ।' } },
    ranking_data: { annual_beneficiaries_approx: 9000000, uptake_tier: 'very_high', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Automatically linked for active PM-KISAN beneficiaries in Maharashtra with verified e-KYC and land seeding.', mr: 'महाराष्ट्रातील सक्रिय PM-KISAN लाभार्थ्यांना आपोआप लाभ (e-KYC पूर्ण आवश्यक).', hi: 'महाराष्ट्र में सक्रिय PM-KISAN लाभार्थियों के लिए स्वतः संलग्न (e-KYC अनिवार्य)।' },
    official_url: 'https://nsmny.mahait.org/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Synchronized with PM-KISAN cycles' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://mahadbt.maharashtra.gov.in/'],
  }),

  // 20. Dr. Babasaheb Ambedkar Krushi Swavalamban Yojana (SC Farmers - MH)
  makeFarmerScheme({
    id: 'mh-babasaheb-ambedkar-krushi',
    name: {
      en: 'Dr. Babasaheb Ambedkar Krushi Swavalamban Yojana (SC Farmers - MH)',
      mr: 'डॉ. बाबासाहेब आंबेडकर कृषी स्वावलंबन योजना (SC शेतकरी - महाराष्ट्र)',
      hi: 'डॉ. बाबासाहेब अम्बेडकर कृषि स्वावलंबन योजना (SC किसान - महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['caste', 'irrigation', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    eligible_castes: ['SC'],
    max_annual_income: null,
    description: {
      en: 'High subsidy for SC/Neo-Buddhist farmers in Maharashtra for new irrigation wells, well repairs, pumps, pipelines, and farm ponds (income cap ₹1.5L abolished).',
      mr: 'महाराष्ट्रातील अनुसूचित जातीच्या शेतकऱ्यांना नवीन विहीर, पंप व शेततळ्यासाठी भरघोस अनुदान (₹१.५ लाखाची उत्पन्न अट रद्द).',
      hi: 'महाराष्ट्र के SC किसानों को नए कुएं, पंप, पाइपलाइन एवं खेत तालाब हेतु अनुदान (₹1.5 लाख आय सीमा समाप्त)।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'land_size_hectares', operator: 'between', value: [0.4, 6.0], label: { en: 'Agricultural landholding between 0.40 and 6.00 hectares', mr: 'शेतजमीन ०.४० ते ६.०० हेक्टर दरम्यान', hi: 'कृषि भूमि 0.40 से 6.00 हेक्टेयर के बीच' } },
      ],
    },
    benefit: { amount: 400000, min: 50000, max: 400000, frequency: 'one-time', calculation_method: 'Up to ₹4,00,000 for new well; ₹50,000–₹1,00,000 for well repair/pumps/pipelines/solar', notes: { en: 'Subsidy up to ₹4 lakh for new irrigation well (earlier ₹1.5L annual income limit officially abolished by Maharashtra Govt).', mr: 'नवीन विहिरीसाठी ₹४ लाखापर्यंत अनुदान (उत्पन्न मर्यादा रद्द).', hi: 'नए कुएं के लिए ₹4 लाख तक सब्सिडी (आय सीमा समाप्त)।' } },
    ranking_data: { annual_beneficiaries_approx: 30000, uptake_tier: 'high', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.caste, DOCS.land712, DOCS.bank],
    how_to_apply: MAHA_FARMER_HOW,
    official_url: 'https://mahadbt.maharashtra.gov.in/Farmer/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round on MahaDBT Farmer Portal' },
    source_urls: ['https://mahadbt.maharashtra.gov.in/Farmer/', 'https://www.myscheme.gov.in/'],
  }),

  // 21. Birsa Munda Krishi Kranti Yojana (ST Farmers - MH)
  makeFarmerScheme({
    id: 'mh-birsa-munda-krishi',
    name: {
      en: 'Birsa Munda Krishi Kranti Yojana (ST Farmers - MH)',
      mr: 'बिरसा मुंडा कृषी क्रांती योजना (ST शेतकरी - महाराष्ट्र)',
      hi: 'बिरसा मुंडा कृषि क्रांति योजना (ST किसान - महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['caste', 'irrigation', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    eligible_castes: ['ST'],
    max_annual_income: null,
    description: {
      en: 'Provides ST farmers in Maharashtra financial subsidies for new wells, borewells, electric pumps, pipelines, and farm ponds (income cap abolished).',
      mr: 'महाराष्ट्रातील आदिवासी (ST) शेतकऱ्यांना विहीर, वीज पंप, पाईपलाईन व शेततळ्यासाठी अनुदान (उत्पन्न मर्यादा रद्द).',
      hi: 'महाराष्ट्र के आदिवासी (ST) किसानों को कुएं, पंप, पाइपलाइन एवं खेत तालाब हेतु अनुदान (आय सीमा समाप्त)।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'land_size_hectares', operator: 'between', value: [0.4, 6.0], label: { en: 'Landholding 0.40 to 6.00 hectares', mr: 'शेतजमीन ०.४० ते ६.०० हेक्टर', hi: 'भूमि 0.40 से 6.00 हेक्टेयर' } },
      ],
    },
    benefit: { amount: 400000, min: 50000, max: 400000, frequency: 'one-time', calculation_method: 'Up to ₹4,00,000 for new well + pump/pipeline/drip packages', notes: { en: 'Up to ₹4 lakh for new irrigation well; ₹1.5L income limit abolished by state resolution.', mr: 'नवीन विहिरीसाठी ₹४ लाखापर्यंत अनुदान.', hi: 'नए कुएं के लिए ₹4 लाख तक सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 25000, uptake_tier: 'high', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.caste, DOCS.land712, DOCS.bank],
    how_to_apply: MAHA_FARMER_HOW,
    official_url: 'https://mahadbt.maharashtra.gov.in/Farmer/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round on MahaDBT Farmer Portal' },
    source_urls: ['https://mahadbt.maharashtra.gov.in/Farmer/', 'https://www.myscheme.gov.in/'],
  }),

  // 22. Bhausaheb Fundkar Phalbaug Lagvad Yojana
  makeFarmerScheme({
    id: 'mh-bhausaheb-fundkar-phalbaug',
    name: {
      en: 'Bhausaheb Fundkar Phalbaag Lagvad Yojana (Orchard Plantation - MH)',
      mr: 'भाऊसाहेब फुंडकर फळबाग लागवड योजना (महाराष्ट्र)',
      hi: 'भाऊसाहेब फुंडकर फलबाग रोपण योजना (महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['horticulture', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    description: {
      en: '100% subsidy (50% Yr 1, 30% Yr 2, 20% Yr 3) for fruit orchard plantation in Maharashtra on 0.20–6.0 ha (0.10 ha in Konkan).',
      mr: 'महाराष्ट्रातील शेतकऱ्यांना फळबाग लागवडीसाठी ३ वर्षांत १००% अनुदान (५०:३०:२०).',
      hi: 'महाराष्ट्र में फलों के बाग लगाने हेतु 3 वर्षों में 100% सब्सिडी (50:30:20)।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'land_size_hectares', operator: 'between', value: [0.1, 6.0], label: { en: 'Landholding 0.20–6.00 ha (0.10 ha min in Konkan)', mr: 'जमीन ०.२० ते ६.०० हेक्टर (कोकणात ०.१० हे.)', hi: 'भूमि 0.20–6.00 हेक्टेयर (कोंकण में 0.10 हे.)' } },
      ],
    },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: '100% of approved plantation norm disbursed in 50% (Yr 1), 30% (Yr 2), 20% (Yr 3)', notes: { en: '100% subsidy over 3 years based on crop-wise cost norms (mango, cashew, pomegranate, orange, etc.).', mr: 'फळपिकानुसार ३ वर्षांत १००% अनुदान.', hi: 'फल फसल मानकों के अनुसार 3 वर्षों में 100% सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 60000, uptake_tier: 'high', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: MAHA_FARMER_HOW,
    official_url: 'https://mahadbt.maharashtra.gov.in/Farmer/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round on MahaDBT Farmer Portal' },
    source_urls: ['https://mahadbt.maharashtra.gov.in/Farmer/', 'https://www.myscheme.gov.in/'],
  }),

  // 23. CM Sustainable Agriculture Irrigation Scheme - Individual Farm Pond
  makeFarmerScheme({
    id: 'mh-cm-sustainable-irrigation-pond',
    name: {
      en: 'Chief Minister Sustainable Agriculture Irrigation Scheme — Individual Farm Pond (MH)',
      mr: 'मुख्यमंत्री शाश्वत कृषी सिंचन योजना — वैयक्तिक शेततळे (मागेल त्याला शेततळे)',
      hi: 'मुख्यमंत्री सतत कृषि सिंचाई योजना — व्यक्तिगत खेत तालाब (महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['irrigation', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    description: {
      en: 'Provides up to ₹75,000 subsidy for constructing individual rainwater-harvesting farm ponds and plastic lining in Maharashtra.',
      mr: 'वैयक्तिक शेततळे व प्लास्टिक अस्तरीकरणासाठी ₹७५,००० पर्यंत अनुदान.',
      hi: 'व्यक्तिगत खेत तालाब निर्माण एवं प्लास्टिक लाइनिंग के लिए ₹75,000 तक सब्सिडी।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'land_size_hectares', operator: 'greater_than_or_equal', value: 0.4, label: { en: 'Minimum 0.40 ha (0.20 ha in Konkan)', mr: 'किमान ०.४० हेक्टर जमीन (कोकणात ०.२० हे.)', hi: 'न्यूनतम 0.40 हेक्टेयर भूमि' } },
      ],
    },
    benefit: { amount: 75000, min: 14433, max: 75000, frequency: 'one-time', calculation_method: 'Up to ₹75,000 DBT subsidy depending on pond dimensions + plastic lining option', notes: { en: 'Up to ₹75,000 based on approved farm pond size.', mr: 'शेततळ्याच्या आकारानुसार ₹७५,००० पर्यंत थेट DBT अनुदान.', hi: 'तालाब के आकार के अनुसार ₹75,000 तक DBT सब्सिडी।' } },
    ranking_data: { annual_beneficiaries_approx: 50000, uptake_tier: 'high', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: MAHA_FARMER_HOW,
    official_url: 'https://mahadbt.maharashtra.gov.in/Farmer/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round on MahaDBT Farmer Portal' },
    source_urls: ['https://mahadbt.maharashtra.gov.in/Farmer/', 'https://www.myscheme.gov.in/'],
  }),

  // 24. PoCRA Nanaji Deshmukh Krishi Sanjivani
  makeFarmerScheme({
    id: 'mh-pocra-nanaji-deshmukh',
    name: {
      en: 'Nanaji Deshmukh Krishi Sanjivani Prakalp (PoCRA - Maharashtra)',
      mr: 'नानाजी देशमुख कृषी संजीवनी प्रकल्प (PoCRA - महाराष्ट्र)',
      hi: 'नानाजी देशमुख कृषि संजीवनी प्रकल्प (PoCRA - महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['irrigation', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    description: {
      en: 'Climate-resilient agriculture grants (50%–75%) for small/marginal farmers in notified drought-prone/saline project villages of Maharashtra.',
      mr: 'महाराष्ट्रातील दुष्काळप्रवण प्रकल्प गावांमधील अल्पभूधारक शेतकऱ्यांना हवामान-अनुकूल शेतीसाठी ५०%–७५% अनुदान.',
      hi: 'महाराष्ट्र के अधिसूचित सूखाग्रस्त गांवों में छोटे किसानों को जलवायु-अनुकूल खेती पर 50%–75% अनुदान।',
    },
    eligibility: { operator: 'AND', rules: [RULE_OWNS_LAND, RULE_SMALL_MARGINAL] },
    benefit: { amount: null, min: null, max: null, frequency: 'subsidy_percent', calculation_method: '50%–75% subsidy on drip, shade net, farm pond, seed production & soil treatments', notes: { en: 'Applicable in notified PoCRA project districts/villages; verify your village on mahapocra.gov.in.', mr: 'फक्त अधिसूचित PoCRA प्रकल्प गावांसाठी लागू; mahapocra.gov.in वर गाव तपासा.', hi: 'केवल अधिसूचित PoCRA गांवों के लिए; mahapocra.gov.in पर जांचें।' } },
    ranking_data: { annual_beneficiaries_approx: 200000, uptake_tier: 'high', dataset_source: 'https://mahapocra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply on dbt-ndksp.mahapocra.gov.in if your village is under PoCRA.', mr: 'तुमचे गाव PoCRA अंतर्गत असल्यास dbt-ndksp.mahapocra.gov.in वर अर्ज करा.', hi: 'यदि आपका गांव PoCRA में है तो dbt-ndksp.mahapocra.gov.in पर आवेदन करें।' },
    official_url: 'https://mahapocra.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Project district windows on mahapocra.gov.in' },
    source_urls: ['https://mahapocra.gov.in/', 'https://www.myscheme.gov.in/'],
  }),

  // 25. Gopinath Munde Shetkari Apghat Suraksha
  makeFarmerScheme({
    id: 'mh-gopinath-munde-accident',
    name: {
      en: 'Gopinath Munde Shetkari Apghat Suraksha Sanugrah Anudan Yojana (MH)',
      mr: 'गोपीनाथ मुंडे शेतकरी अपघात सुरक्षा सानुग्रह अनुदान योजना (महाराष्ट्र)',
      hi: 'गोपीनाथ मुंडे शेतकरी दुर्घटना सुरक्षा अनुदान योजना (महाराष्ट्र)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['insurance', 'general'],
    benefit_type: 'insurance',
    ministry: 'Department of Agriculture, Government of Maharashtra',
    age_limit: { min: 10, max: 75 },
    description: {
      en: 'Free ex-gratia accident cover of ₹2,00,000 (death/permanent total disability) or ₹1,00,000 (partial disability) for Maharashtra farmers.',
      mr: 'महाराष्ट्रातील शेतकऱ्यांच्या अपघाती मृत्यू/कायम अपंगत्वावर कुटुंबाला ₹२ लाख (आंशिक अपंगत्वावर ₹१ लाख) मदत.',
      hi: 'महाराष्ट्र के किसानों की आकस्मिक मृत्यु/पूर्ण दिव्यांगता पर ₹2 लाख (आंशिक पर ₹1 लाख) सहायता।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: { amount: 200000, min: 100000, max: 200000, frequency: 'one-time', calculation_method: '₹2,00,000 on accidental death/total disability; ₹1,00,000 on partial disability', notes: { en: 'Ex-gratia accident relief (zero premium paid by farmer).', mr: 'शेतकऱ्याकडून कोणताही हप्ता नाही; अपघात विमा सानुग्रह मदत.', hi: 'किसान से कोई प्रीमियम नहीं; दुर्घटना सुरक्षा सहायता।' } },
    ranking_data: { annual_beneficiaries_approx: 5000, uptake_tier: 'medium', dataset_source: 'https://mahadbt.maharashtra.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Submit claim through Taluka Agriculture Officer within 90 days of incident.', mr: 'घटना घडल्यापासून ९० दिवसांत तालुका कृषी अधिकाऱ्याकडे प्रस्ताव सादर करा.', hi: 'घटना के 90 दिनों के भीतर तालुका कृषि अधिकारी को दावा प्रस्तुत करें।' },
    official_url: 'https://mahadbt.maharashtra.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Claim-based throughout the year' },
    source_urls: ['https://mahadbt.maharashtra.gov.in/', 'https://www.india.gov.in/'],
  }),

  // 26. Maharashtra Sanjay Gandhi Niradhar Grant
  makeFarmerScheme({
    id: 'mh-sanjay-gandhi-niradhar',
    name: {
      en: 'Sanjay Gandhi Niradhar Grant Scheme (Maharashtra - PwD/Vulnerable)',
      mr: 'संजय गांधी निराधार अनुदान योजना (महाराष्ट्र - दिव्यांग व निराधार)',
      hi: 'संजय गांधी निराधार अनुदान योजना (महाराष्ट्र - दिव्यांग एवं निराश्रित)',
    },
    level: 'state',
    state: 'Maharashtra',
    sub_categories: ['pwd', 'pension', 'income'],
    benefit_type: 'pension',
    ministry: 'Social Justice and Special Assistance Department, Maharashtra',
    disability_requirement: { required: true, min_percentage: 40, independent_of_caste: true },
    max_annual_income: 21000,
    description: {
      en: 'Monthly state pension/grant for destitute, severely ill, or disabled residents of Maharashtra (income ≤ ₹21,000 or BPL).',
      mr: 'महाराष्ट्रातील दिव्यांग किंवा निराधार व्यक्तींना दरमहा आर्थिक अनुदान (उत्पन्न मर्यादा ₹२१,००० किंवा BPL).',
      hi: 'महाराष्ट्र के दिव्यांग एवं निराश्रित निवासियों को मासिक अनुदान (आय ≤ ₹21,000 या BPL)।',
    },
    eligibility: { field: 'is_pwd', operator: 'boolean', value: true, label: { en: 'Person with ≥40% disability (or destitute/widow/orphan)', mr: 'किमान ४०% दिव्यांग व्यक्ती', hi: 'न्यूनतम 40% दिव्यांग व्यक्ति' } },
    benefit: { amount: 1500, min: 600, max: 1500, frequency: 'monthly', calculation_method: 'Monthly DBT grant (revised state rates ₹1,500/mo; check local Tehsil circular)', notes: { en: 'Monthly pension/grant; confirm latest revised Maharashtra state rate at Tehsil/Aaple Sarkar.', mr: 'मासिक अनुदान; अद्ययावत दरासाठी तहसील/आपले सरकार पोर्टल तपासा.', hi: 'मासिक अनुदान; नवीनतम दर तहसील/आपले सरकार पोर्टल पर देखें।' } },
    ranking_data: { annual_beneficiaries_approx: 900000, uptake_tier: 'high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.domicile, DOCS.udid, DOCS.income, DOCS.bank],
    how_to_apply: { en: 'Apply via Aaple Sarkar (aaplesarkar.mahaonline.gov.in) or Tehsil office.', mr: 'आपले सरकार पोर्टल किंवा तहसील कार्यालयात अर्ज करा.', hi: 'आपले सरकार पोर्टल या तहसील कार्यालय में आवेदन करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Year-round applications' },
    source_urls: ['https://www.myscheme.gov.in/'],
  }),

  // 27. West Bengal Krishak Bandhu
  makeFarmerScheme({
    id: 'wb-krishak-bandhu',
    name: {
      en: 'Krishak Bandhu (Assured Income & Death Benefit - West Bengal)',
      mr: 'कृषक बंधू योजना (पश्चिम बंगाल)',
      hi: 'कृषक बंधु योजना (पश्चिम बंगाल)',
    },
    level: 'state',
    state: 'West Bengal',
    sub_categories: ['general', 'income'],
    benefit_type: 'grant',
    ministry: 'Agriculture Department, Government of West Bengal',
    age_limit: { min: 18, max: 60 },
    description: {
      en: 'Provides ₹4,000 to ₹10,000/year (pro-rata at ₹5,000/acre/year, or min ₹4,000) + ₹2,00,000 death benefit for farmers in West Bengal.',
      mr: 'पश्चिम बंगालमधील शेतकऱ्यांना ₹४,००० ते ₹१०,००० वार्षिक मदत व ₹२ लाखाचा जीवन विमा.',
      hi: 'पश्चिम बंगाल के किसानों को ₹4,000 से ₹10,000/वर्ष आय सहायता एवं ₹2 लाख मृत्यु लाभ।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: { amount: 10000, min: 4000, max: 10000, frequency: 'annual', calculation_method: '₹4,000/yr (<1 acre) up to ₹10,000/yr (≥1 acre) in 2 Kharif/Rabi installments + ₹2L death cover', notes: { en: '₹4,000–₹10,000/year in 2 installments plus ₹2,00,000 death/disability benefit.', mr: '२ हप्त्यांत ₹४,०००–₹१०,००० वार्षिक मदत + ₹२ लाख विमा.', hi: '2 किस्तों में ₹4,000–₹10,000/वर्ष + ₹2 लाख मृत्यु लाभ।' } },
    ranking_data: { annual_beneficiaries_approx: 10000000, uptake_tier: 'very_high', dataset_source: 'https://krishakbandhu.net/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply through Duare Sarkar camps or Block Agriculture Office (krishakbandhu.net).', mr: 'दुआरे सरकार शिबिर किंवा ब्लॉक कृषी कार्यालयात अर्ज करा.', hi: 'दुआरे सरकार शिविर या ब्लॉक कृषि कार्यालय से आवेदन करें।' },
    official_url: 'https://krishakbandhu.net/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Kharif & Rabi enrollment cycles' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://krishakbandhu.net/'],
  }),

  // 28. Odisha KALIA
  makeFarmerScheme({
    id: 'od-kalia',
    name: {
      en: 'KALIA (Krushak Assistance for Livelihood and Income Augmentation - Odisha)',
      mr: 'कालिया शेतकरी सहाय्य योजना (ओडिशा)',
      hi: 'कालिया किसान सहायता योजना (ओडिशा)',
    },
    level: 'state',
    state: 'Odisha',
    sub_categories: ['general', 'income'],
    benefit_type: 'grant',
    ministry: 'Department of Agriculture & Farmers’ Empowerment, Odisha',
    description: {
      en: 'Financial support for small/marginal cultivators and landless agricultural households in Odisha.',
      mr: 'ओडिशातील अल्पभूधारक व भूमिहीन शेतमजुरांसाठी थेट आर्थिक मदत.',
      hi: 'ओडिशा के लघु/सीमांत किसानों एवं भूमिहीन कृषि परिवारों के लिए वित्तीय सहायता।',
    },
    eligibility: {
      operator: 'OR',
      rules: [
        { operator: 'AND', rules: [RULE_OWNS_LAND, RULE_SMALL_MARGINAL] },
        { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Landless agricultural household', mr: 'भूमिहीन शेतमजूर कुटुंब', hi: 'भूमिहीन कृषि परिवार' } },
      ],
    },
    benefit: { amount: 4000, min: 4000, max: 12500, frequency: 'annual', calculation_method: '₹4,000/yr cultivation support (₹2,000 Kharif + ₹2,000 Rabi) or ₹12,500 livelihood support', notes: { en: 'Check kaliaportal.odisha.gov.in for updated CM-Kisan / KALIA convergence rates.', mr: 'अद्ययावत रकमेसाठी kaliaportal.odisha.gov.in तपासा.', hi: 'अद्यतन दरों के लिए kaliaportal.odisha.gov.in देखें।' } },
    ranking_data: { annual_beneficiaries_approx: 4500000, uptake_tier: 'very_high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.bank, DOCS.land712],
    how_to_apply: { en: 'Apply via kaliaportal.odisha.gov.in.', mr: 'kaliaportal.odisha.gov.in वर अर्ज करा.', hi: 'kaliaportal.odisha.gov.in पर आवेदन करें।' },
    official_url: 'https://kaliaportal.odisha.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'ongoing', typical_window: 'Portal-based verification' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://kaliaportal.odisha.gov.in/'],
  }),

  // 29. Telangana Rythu Bima
  makeFarmerScheme({
    id: 'ts-rythu-bima',
    name: {
      en: 'Rythu Bima Farmer Group Life Insurance Scheme (Telangana)',
      mr: 'रयतू विमा शेतकरी जीवन विमा योजना (तेलंगणा)',
      hi: 'रयतु बीमा किसान जीवन बीमा योजना (तेलंगाना)',
    },
    level: 'state',
    state: 'Telangana',
    sub_categories: ['insurance', 'general'],
    benefit_type: 'insurance',
    ministry: 'Department of Agriculture, Government of Telangana',
    age_limit: { min: 18, max: 59 },
    description: {
      en: 'Free ₹5,00,000 life insurance coverage via LIC for pattadar landholding farmers aged 18–59 in Telangana.',
      mr: 'तेलंगणातील १८–५९ वयोगटातील शेतकऱ्यांना LIC मार्फत ₹५ लाखाचे मोफत जीवन विमा संरक्षण.',
      hi: 'तेलंगाना में 18–59 वर्ष के किसानों को LIC के माध्यम से ₹5 लाख का मुफ्त जीवन बीमा।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: { amount: 500000, min: 500000, max: 500000, frequency: 'one-time', calculation_method: '₹5,00,000 life insurance cover paid to nominee (100% govt-paid premium)', notes: { en: 'Life insurance cover (not a cash grant); entire premium paid by Telangana Govt.', mr: 'जीवन विमा संरक्षण (संपूर्ण हप्ता सरकार भरते).', hi: 'जीवन बीमा सुरक्षा (पूरा प्रीमियम सरकार द्वारा देय)।' } },
    ranking_data: { annual_beneficiaries_approx: 3800000, uptake_tier: 'very_high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Enroll through local Agriculture Extension Officer (AEO) with Pattadar Passbook.', mr: 'स्थानिक कृषी विस्तार अधिकाऱ्याकडे (AEO) पट्टादार पासबुकसह नोंदणी करा.', hi: 'स्थानीय कृषि विस्तार अधिकारी (AEO) के पास पट्टादार पासबुक से नामांकन करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Annual policy renewal around August' },
    source_urls: ['https://www.myscheme.gov.in/'],
  }),

  // 30. Haryana Bhavantar Bharpai Yojana
  makeFarmerScheme({
    id: 'hr-bhavantar-bharpai',
    name: {
      en: 'Bhavantar Bharpai Yojana (Horticulture Price Deficit Protection - Haryana)',
      mr: 'भावांतर भरपाई योजना (फलोत्पादन दर संरक्षण - हरियाणा)',
      hi: 'भावांतर भरपाई योजना (बागवानी मूल्य संरक्षण - हरियाणा)',
    },
    level: 'state',
    state: 'Haryana',
    sub_categories: ['horticulture', 'subsidy'],
    benefit_type: 'subsidy',
    ministry: 'Horticulture Department, Government of Haryana',
    description: {
      en: 'Protects Haryana fruit/vegetable/spice farmers against market price crashes below a fixed protected price.',
      mr: 'हरियाणातील फळ व भाजीपाला शेतकऱ्यांना बाजारभाव घसरल्यास फरकाची रक्कम भरपाई.',
      hi: 'हरियाणा में फल/सब्जी किसानों को बाजार मूल्य में गिरावट से बचाने हेतु भाव अंतर भरपाई।',
    },
    eligibility: {
      operator: 'AND',
      rules: [
        RULE_OWNS_LAND,
        { field: 'crop_types', operator: 'contains_any', value: ['horticulture'], label: { en: 'Cultivating notified horticultural crops', mr: 'अधिसूचित फळ/भाजीपाला पिके', hi: 'अधिसूचित बागवानी फसलें' } },
      ],
    },
    benefit: { amount: null, min: null, max: null, frequency: 'seasonal', calculation_method: 'Price deficit compensation between Protected Price and Wholesale Mandi Price', notes: { en: 'Requires registration on Meri Fasal Mera Byora portal during sowing.', mr: 'पेरणीच्या वेळी Meri Fasal Mera Byora पोर्टलवर नोंदणी आवश्यक.', hi: 'बुवाई के समय मेरी फसल मेरा ब्योरा पोर्टल पर पंजीकरण अनिवार्य।' } },
    ranking_data: { annual_beneficiaries_approx: 150000, uptake_tier: 'medium', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Register crop details on fasal.haryana.gov.in and bby.hortharyana.gov.in.', mr: 'fasal.haryana.gov.in वर नोंदणी करा.', hi: 'fasal.haryana.gov.in पर पंजीकरण करें।' },
    official_url: 'https://www.myscheme.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Seasonal sowing windows' },
    source_urls: ['https://www.myscheme.gov.in/'],
  }),

  // 31. Jharkhand Rajya Fasal Rahat Yojana
  makeFarmerScheme({
    id: 'jh-fasal-rahat',
    name: {
      en: 'Jharkhand Rajya Fasal Rahat Yojana (JRFRY)',
      mr: 'झारखंड राज्य पीक मदत योजना (JRFRY)',
      hi: 'झारखंड राज्य फसल राहत योजना (JRFRY)',
    },
    level: 'state',
    state: 'Jharkhand',
    sub_categories: ['insurance', 'general'],
    benefit_type: 'grant',
    ministry: 'Department of Agriculture, Animal Husbandry & Cooperative, Jharkhand',
    description: {
      en: 'Zero-premium crop damage compensation scheme for both landowning and landless/tenant farmers in Jharkhand.',
      mr: 'झारखंडमधील जमीनधारक व बटईदार शेतकऱ्यांना शून्य हप्त्यावर पीक नुकसान भरपाई.',
      hi: 'झारखंड के भूमिधारक एवं बटाईदार किसानों के लिए बिना प्रीमियम फसल क्षति सहायता।',
    },
    eligibility: {
      operator: 'OR',
      rules: [RULE_OWNS_LAND, { field: 'tenant_farmer', operator: 'boolean', value: true, label: { en: 'Landless / tenant cultivator', mr: 'बटईदार शेतकरी', hi: 'बटाईदार किसान' } }],
    },
    benefit: { amount: 20000, min: 3000, max: 20000, frequency: 'seasonal', calculation_method: '₹3,000/acre (30%–50% loss) or ₹4,000/acre (>50% loss) up to 5 acres', notes: { en: 'Up to ₹4,000/acre (max 5 acres = ₹20,000) without any farmer premium.', mr: 'प्रती एकर ₹४,००० पर्यंत (कमाल ५ एकर) मोफत नुकसान भरपाई.', hi: 'प्रति एकड़ ₹4,000 तक (अधिकतम 5 एकड़) बिना किसी प्रीमियम के सहायता।' } },
    ranking_data: { annual_beneficiaries_approx: 900000, uptake_tier: 'high', dataset_source: 'https://jrfry.jharkhand.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply online on jrfry.jharkhand.gov.in or through Pragya Kendra.', mr: 'jrfry.jharkhand.gov.in वर अर्ज करा.', hi: 'jrfry.jharkhand.gov.in पर आवेदन करें।' },
    official_url: 'https://jrfry.jharkhand.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Kharif & Rabi seasonal notifications' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://jrfry.jharkhand.gov.in/'],
  }),

  // 32. Gujarat Mukhyamantri Kisan Sahay Yojana
  makeFarmerScheme({
    id: 'gj-mukhyamantri-kisan-sahay',
    name: {
      en: 'Mukhyamantri Kisan Sahay Yojana (Gujarat)',
      mr: 'मुख्यमंत्री किसान सहाय योजना (गुजरात)',
      hi: 'मुख्यमंत्री किसान सहाय योजना (गुजरात)',
    },
    level: 'state',
    state: 'Gujarat',
    sub_categories: ['insurance', 'general'],
    benefit_type: 'grant',
    ministry: 'Agriculture, Farmers Welfare and Co-operation Department, Gujarat',
    description: {
      en: 'Premium-free Kharif crop loss compensation (drought, excess rain, unseasonal rain) for Khatedar farmers in Gujarat.',
      mr: 'गुजरातमधील शेतकऱ्यांना अतिवृष्टी/दुष्काळामुळे झालेल्या खरीप पीक नुकसानीसाठी मोफत भरपाई.',
      hi: 'गुजरात के किसानों को सूखा/अतिवृष्टि से खरीफ फसल नुकसान पर बिना प्रीमियम मुआवजा।',
    },
    eligibility: RULE_OWNS_LAND,
    benefit: { amount: 100000, min: 20000, max: 100000, frequency: 'seasonal', calculation_method: '₹20,000/ha (33%–60% loss) or ₹25,000/ha (>60% loss) up to 4 hectares', notes: { en: 'Up to ₹25,000/ha for up to 4 hectares (max ₹1,00,000) without any premium.', mr: '४ हेक्टरपर्यंत प्रती हेक्टर ₹२५,००० पर्यंत भरपाई.', hi: 'अधिकतम 4 हेक्टेयर तक ₹25,000/हेक्टेयर सहायता।' } },
    ranking_data: { annual_beneficiaries_approx: 500000, uptake_tier: 'high', dataset_source: 'https://www.myscheme.gov.in/' },
    documents_required: [DOCS.aadhaar, DOCS.land712, DOCS.bank],
    how_to_apply: { en: 'Apply via i-Khedut / Digital Gujarat portal when calamity-affected talukas are notified.', mr: 'अधिसूचित तालुक्यांसाठी i-Khedut / Digital Gujarat पोर्टलवर अर्ज करा.', hi: 'अधिसूचित तालुकों के लिए i-Khedut / Digital Gujarat पोर्टल पर आवेदन करें।' },
    official_url: 'https://ikhedut.gujarat.gov.in/',
    application_window: { open_date: null, close_date: null, status: 'expected', typical_window: 'Triggered on Kharif natural calamity notification' },
    source_urls: ['https://www.myscheme.gov.in/', 'https://ikhedut.gujarat.gov.in/'],
  }),
];
