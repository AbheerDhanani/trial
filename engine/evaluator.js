/**
 * Deterministic, rule-based eligibility engine for Haq Saathi.
 * Never uses AI/LLM for eligibility decisions.
 *
 * Supports:
 * - Leaf operators: equals, not_equals, in, not_in, less_than, less_than_or_equal,
 *   greater_than, greater_than_or_equal, between, boolean, contains_any
 * - Composite nodes: AND, OR, NOT
 * - Missing-value awareness: missing profile fields produce "unknown" -> potentially_eligible,
 *   never falsely disqualifying the citizen.
 * - Independent evaluation of disability (PwD), caste, merit, income, and geography.
 */

function isMissing(val) {
  return val === undefined || val === null || val === '';
}

function defaultLabel(rule) {
  if (rule.label && typeof rule.label === 'object') return rule.label;
  if (typeof rule.label === 'string') return { en: rule.label, mr: rule.label, hi: rule.label };
  const text = `${rule.field} ${rule.operator} ${JSON.stringify(rule.value)}`;
  return { en: text, mr: text, hi: text };
}

function evaluateLeaf(rule, profile) {
  const actual = profile[rule.field];
  const label = defaultLabel(rule);

  if (isMissing(actual) || actual === 'unknown' || actual === 'prefer_not_to_say') {
    return {
      outcome: 'unknown',
      field: rule.field,
      operator: rule.operator,
      expected: rule.value,
      actual: actual ?? null,
      label,
    };
  }

  let passed = false;
  switch (rule.operator) {
    case 'equals':
      passed = actual === rule.value;
      break;
    case 'not_equals':
      passed = actual !== rule.value;
      break;
    case 'in':
      passed = Array.isArray(rule.value) && rule.value.includes(actual);
      break;
    case 'not_in':
      passed = Array.isArray(rule.value) && !rule.value.includes(actual);
      break;
    case 'less_than':
      passed = typeof actual === 'number' && actual < Number(rule.value);
      break;
    case 'less_than_or_equal':
      passed = typeof actual === 'number' && actual <= Number(rule.value);
      break;
    case 'greater_than':
      passed = typeof actual === 'number' && actual > Number(rule.value);
      break;
    case 'greater_than_or_equal':
      passed = typeof actual === 'number' && actual >= Number(rule.value);
      break;
    case 'between': {
      const [min, max] = Array.isArray(rule.value) ? rule.value : [0, 0];
      passed = typeof actual === 'number' && actual >= Number(min) && actual <= Number(max);
      break;
    }
    case 'boolean':
      passed = Boolean(actual) === Boolean(rule.value);
      break;
    case 'contains_any': {
      const arr = Array.isArray(actual) ? actual : [actual];
      const targets = Array.isArray(rule.value) ? rule.value : [rule.value];
      if (arr.length === 0) {
        return {
          outcome: 'unknown',
          field: rule.field,
          operator: rule.operator,
          expected: rule.value,
          actual,
          label,
        };
      }
      passed = targets.some((t) => arr.includes(t));
      break;
    }
    default:
      throw new Error(`Unsupported operator: ${rule.operator}`);
  }

  return {
    outcome: passed ? 'true' : 'false',
    field: rule.field,
    operator: rule.operator,
    expected: rule.value,
    actual,
    label,
  };
}

function evaluateNode(node, profile) {
  if (!node) {
    return { outcome: 'true', matched: [], failed: [], unknown: [] };
  }

  // Leaf condition
  if (node.field && node.operator) {
    const res = evaluateLeaf(node, profile);
    return {
      outcome: res.outcome,
      matched: res.outcome === 'true' ? [res] : [],
      failed: res.outcome === 'false' ? [res] : [],
      unknown: res.outcome === 'unknown' ? [res] : [],
    };
  }

  const op = (node.operator || 'AND').toUpperCase();
  const children = Array.isArray(node.rules) ? node.rules : [];

  if (op === 'NOT') {
    const target = children[0] || node.rule;
    const sub = evaluateNode(target, profile);
    if (sub.outcome === 'unknown') {
      return { outcome: 'unknown', matched: [], failed: [], unknown: sub.unknown };
    }
    if (sub.outcome === 'true') {
      return {
        outcome: 'false',
        matched: [],
        failed: sub.matched.map((item) => ({
          ...item,
          label: defaultLabel(node),
        })),
        unknown: [],
      };
    }
    return {
      outcome: 'true',
      matched: sub.failed.map((item) => ({
        ...item,
        label: defaultLabel(node),
      })),
      failed: [],
      unknown: [],
    };
  }

  const results = children.map((child) => evaluateNode(child, profile));

  if (op === 'AND') {
    const matched = results.flatMap((r) => r.matched);
    const failed = results.flatMap((r) => r.failed);
    const unknown = results.flatMap((r) => r.unknown);

    if (failed.length > 0) {
      return { outcome: 'false', matched, failed, unknown };
    }
    if (unknown.length > 0) {
      return { outcome: 'unknown', matched, failed: [], unknown };
    }
    return { outcome: 'true', matched, failed: [], unknown: [] };
  }

  if (op === 'OR') {
    const anyTrue = results.find((r) => r.outcome === 'true');
    if (anyTrue) {
      return {
        outcome: 'true',
        matched: anyTrue.matched,
        failed: [],
        unknown: [],
      };
    }
    const unknowns = results.filter((r) => r.outcome === 'unknown');
    if (unknowns.length > 0) {
      return {
        outcome: 'unknown',
        matched: results.flatMap((r) => r.matched),
        failed: [],
        unknown: unknowns.flatMap((r) => r.unknown),
      };
    }
    // All failed in OR: report as single combined failed condition
    return {
      outcome: 'false',
      matched: [],
      failed: [
        node.label
          ? {
              outcome: 'false',
              field: 'composite_or',
              operator: 'OR',
              expected: null,
              actual: null,
              label: defaultLabel(node),
            }
          : results[0]?.failed?.[0],
      ].filter(Boolean),
      unknown: [],
    };
  }

  throw new Error(`Unsupported logical operator: ${op}`);
}

export function normalizeProfile(raw = {}) {
  const occupation = raw.occupation || 'student';
  const roles =
    occupation === 'both'
      ? ['student', 'farmer']
      : occupation === 'farmer'
      ? ['farmer']
      : ['student'];

  const isPwd =
    raw.disability_status === 'yes' || raw.is_pwd === true
      ? true
      : raw.disability_status === 'no' || raw.is_pwd === false
      ? false
      : 'unknown';

  return {
    ...raw,
    occupation,
    roles,
    is_student: roles.includes('student'),
    is_farmer: roles.includes('farmer'),
    is_pwd: isPwd,
    disability_percentage:
      isPwd === false
        ? 0
        : raw.disability_percentage === '' || raw.disability_percentage === undefined
        ? null
        : Number(raw.disability_percentage),
    age: isMissing(raw.age) ? null : Number(raw.age),
    annual_income: isMissing(raw.annual_income) ? null : Number(raw.annual_income),
    last_exam_percentage: isMissing(raw.last_exam_percentage)
      ? null
      : Number(raw.last_exam_percentage),
    last_exam_percentile: isMissing(raw.last_exam_percentile)
      ? null
      : Number(raw.last_exam_percentile),
    land_size_hectares:
      raw.owns_land === false
        ? 0
        : isMissing(raw.land_size_hectares)
        ? null
        : Number(raw.land_size_hectares),
  };
}

/**
 * Evaluates a single scheme against a normalized user profile.
 */
export function evaluateScheme(scheme, rawProfile) {
  const profile = normalizeProfile(rawProfile);

  // If scheme verification_status is explicitly unverified or lacks official sources
  if (
    scheme.verification_status === 'unverified' ||
    !Array.isArray(scheme.source_urls) ||
    scheme.source_urls.length === 0
  ) {
    return {
      schemeId: scheme.id,
      status: 'unable_to_verify',
      almostEligible: false,
      matchedReasons: [],
      failedConditions: [],
      missingInfo: [],
    };
  }

  // Build top-level mandatory checks from scheme metadata + explicit eligibility rule tree
  const syntheticRules = [];

  if (scheme.category === 'student' || scheme.category === 'farmer') {
    syntheticRules.push({
      field: scheme.category === 'student' ? 'is_student' : 'is_farmer',
      operator: 'boolean',
      value: true,
      label: {
        en: scheme.category === 'student' ? 'Applicant is a Student' : 'Applicant is a Farmer',
        mr: scheme.category === 'student' ? 'अर्जदार विद्यार्थी आहे' : 'अर्जदार शेतकरी आहे',
        hi: scheme.category === 'student' ? 'आवेदक छात्र है' : 'आवेदक किसान है',
      },
    });
  }

  if (scheme.state && scheme.state !== 'all') {
    const allowedStates = Array.isArray(scheme.state) ? scheme.state : [scheme.state];
    syntheticRules.push({
      field: 'state',
      operator: 'in',
      value: allowedStates,
      label: {
        en: `Domicile of ${allowedStates.join(' / ')}`,
        mr: `${allowedStates.join(' / ')} राज्याचे रहिवासी`,
        hi: `${allowedStates.join(' / ')} राज्य का निवास`,
      },
    });
  }

  if (Array.isArray(scheme.eligible_castes) && !scheme.eligible_castes.includes('all')) {
    syntheticRules.push({
      field: 'caste',
      operator: 'in',
      value: scheme.eligible_castes,
      label: {
        en: `Category in ${scheme.eligible_castes.join(', ')}`,
        mr: `प्रवर्ग: ${scheme.eligible_castes.join(', ')}`,
        hi: `श्रेणी: ${scheme.eligible_castes.join(', ')}`,
      },
    });
  }

  if (scheme.disability_requirement?.required) {
    syntheticRules.push({
      field: 'is_pwd',
      operator: 'boolean',
      value: true,
      label: {
        en: 'Person with Disability (PwD)',
        mr: 'दिव्यांग व्यक्ती (PwD)',
        hi: 'दिव्यांग व्यक्ति (PwD)',
      },
    });
    if (typeof scheme.disability_requirement.min_percentage === 'number') {
      syntheticRules.push({
        field: 'disability_percentage',
        operator: 'greater_than_or_equal',
        value: scheme.disability_requirement.min_percentage,
        label: {
          en: `Disability percentage ≥ ${scheme.disability_requirement.min_percentage}%`,
          mr: `दिव्यांगत्व किमान ${scheme.disability_requirement.min_percentage}%`,
          hi: `दिव्यांगता कम से कम ${scheme.disability_requirement.min_percentage}%`,
        },
      });
    }
  }

  if (typeof scheme.max_annual_income === 'number') {
    syntheticRules.push({
      field: 'annual_income',
      operator: 'less_than_or_equal',
      value: scheme.max_annual_income,
      label: {
        en: `Annual family income ≤ ₹${scheme.max_annual_income.toLocaleString('en-IN')}`,
        mr: `वार्षिक कौटुंबिक उत्पन्न ≤ ₹${scheme.max_annual_income.toLocaleString('en-IN')}`,
        hi: `वार्षिक पारिवारिक आय ≤ ₹${scheme.max_annual_income.toLocaleString('en-IN')}`,
      },
    });
  }

  if (scheme.age_limit) {
    if (typeof scheme.age_limit.min === 'number' && typeof scheme.age_limit.max === 'number') {
      syntheticRules.push({
        field: 'age',
        operator: 'between',
        value: [scheme.age_limit.min, scheme.age_limit.max],
        label: {
          en: `Age between ${scheme.age_limit.min} and ${scheme.age_limit.max} years`,
          mr: `वय ${scheme.age_limit.min} ते ${scheme.age_limit.max} वर्षे`,
          hi: `आयु ${scheme.age_limit.min} से ${scheme.age_limit.max} वर्ष`,
        },
      });
    } else if (typeof scheme.age_limit.min === 'number') {
      syntheticRules.push({
        field: 'age',
        operator: 'greater_than_or_equal',
        value: scheme.age_limit.min,
        label: {
          en: `Age ≥ ${scheme.age_limit.min} years`,
          mr: `वय किमान ${scheme.age_limit.min} वर्षे`,
          hi: `आयु कम से कम ${scheme.age_limit.min} वर्ष`,
        },
      });
    } else if (typeof scheme.age_limit.max === 'number') {
      syntheticRules.push({
        field: 'age',
        operator: 'less_than_or_equal',
        value: scheme.age_limit.max,
        label: {
          en: `Age ≤ ${scheme.age_limit.max} years`,
          mr: `वय कमाल ${scheme.age_limit.max} वर्षे`,
          hi: `आयु अधिकतम ${scheme.age_limit.max} वर्ष`,
        },
      });
    }
  }

  if (scheme.eligibility) {
    syntheticRules.push(scheme.eligibility);
  }

  const rootTree = { operator: 'AND', rules: syntheticRules };
  const evalResult = evaluateNode(rootTree, profile);

  // Evaluate exclusions independently
  const triggeredExclusions = [];
  if (Array.isArray(scheme.exclusions)) {
    for (const ex of scheme.exclusions) {
      const exRes = evaluateNode(ex, profile);
      if (exRes.outcome === 'true') {
        triggeredExclusions.push({
          field: ex.field || 'exclusion',
          label: defaultLabel(ex),
        });
      }
    }
  }

  const allFailed = [...evalResult.failed, ...triggeredExclusions];

  if (allFailed.length > 0) {
    return {
      schemeId: scheme.id,
      status: 'not_eligible',
      almostEligible: allFailed.length === 1 && triggeredExclusions.length === 0,
      matchedReasons: evalResult.matched,
      failedConditions: allFailed,
      missingInfo: evalResult.unknown,
    };
  }

  if (evalResult.unknown.length > 0) {
    return {
      schemeId: scheme.id,
      status: 'potentially_eligible',
      almostEligible: false,
      matchedReasons: evalResult.matched,
      failedConditions: [],
      missingInfo: evalResult.unknown,
    };
  }

  return {
    schemeId: scheme.id,
    status: 'eligible',
    almostEligible: false,
    matchedReasons: evalResult.matched,
    failedConditions: [],
    missingInfo: [],
  };
}
