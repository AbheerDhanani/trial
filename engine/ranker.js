import { evaluateScheme, normalizeProfile } from './evaluator.js';
import { evaluateDeadline } from './deadlines.js';

const STATUS_PRIORITY = {
  eligible: 5,
  potentially_eligible: 4,
  almost_eligible: 3,
  unable_to_verify: 2,
  not_eligible: 1,
};

const UPTAKE_WEIGHT = {
  very_high: 4,
  high: 3,
  medium: 2,
  specialized: 1,
};

export function estimateAnnualBenefitValue(scheme) {
  const b = scheme.benefit || {};
  // Never treat loans or insurance coverage as guaranteed cash benefit for ranking above direct scholarships/subsidies
  if (scheme.benefit_type === 'loan' || scheme.benefit_type === 'insurance') {
    return 1000;
  }
  const base = b.max ?? b.amount ?? b.min ?? 0;
  if (!base || typeof base !== 'number') return 0;
  if (b.frequency === 'monthly') return base * 12;
  return base;
}

export function evaluateAndRankSchemes(schemes, rawProfile, referenceDate = new Date()) {
  const profile = normalizeProfile(rawProfile);
  const seenIds = new Set();
  const results = [];

  for (const scheme of schemes) {
    if (!scheme || !scheme.id || seenIds.has(scheme.id)) continue;
    if (scheme.is_active === false) continue;
    seenIds.add(scheme.id);

    // Role filtering: only evaluate categories the user belongs to (student, farmer, or both)
    if (scheme.category === 'student' && !profile.is_student) continue;
    if (scheme.category === 'farmer' && !profile.is_farmer) continue;

    const evalRes = evaluateScheme(scheme, profile);
    const deadline = evaluateDeadline(scheme.application_window, referenceDate);
    const estimatedBenefit = estimateAnnualBenefitValue(scheme);
    const uptakeScore = UPTAKE_WEIGHT[scheme.ranking_data?.uptake_tier] || 1;
    const beneficiaryCount = scheme.ranking_data?.annual_beneficiaries_approx || 0;

    const effectiveGroup =
      evalRes.status === 'not_eligible' && evalRes.almostEligible
        ? 'almost_eligible'
        : evalRes.status;

    results.push({
      scheme,
      evaluation: evalRes,
      group: effectiveGroup,
      deadline,
      estimatedBenefit,
      uptakeScore,
      beneficiaryCount,
    });
  }

  results.sort((a, b) => {
    const statusDiff = (STATUS_PRIORITY[b.group] || 0) - (STATUS_PRIORITY[a.group] || 0);
    if (statusDiff !== 0) return statusDiff;

    // Prioritize open / closing_soon applications over closed ones
    const openDiff = b.deadline.urgencyScore - a.deadline.urgencyScore;
    if (openDiff !== 0) return openDiff;

    // Rank by official beneficiary dataset uptake tier & beneficiary count
    if (b.uptakeScore !== a.uptakeScore) return b.uptakeScore - a.uptakeScore;
    if (b.beneficiaryCount !== a.beneficiaryCount) return b.beneficiaryCount - a.beneficiaryCount;

    // Then by estimated annual financial benefit value
    if (b.estimatedBenefit !== a.estimatedBenefit) return b.estimatedBenefit - a.estimatedBenefit;

    // Finally by deadline urgency (fewer daysLeft first)
    const aDays = a.deadline.daysLeft ?? 9999;
    const bDays = b.deadline.daysLeft ?? 9999;
    return aDays - bDays;
  });

  return results;
}
