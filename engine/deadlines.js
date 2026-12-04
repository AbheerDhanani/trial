/**
 * Deterministic deadline status evaluator.
 * Never fabricates dates. Returns Open (daysLeft), Closing soon (<15 days),
 * Closed, Expected (with typical_window), or Ongoing.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

function parseIsoDateUTC(dateStr) {
  if (!dateStr || typeof dateStr !== 'string') return null;
  const match = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [, y, m, d] = match;
  return Date.UTC(Number(y), Number(m) - 1, Number(d));
}

export function getTodayUTC(referenceDate) {
  if (referenceDate instanceof Date) {
    return Date.UTC(
      referenceDate.getUTCFullYear(),
      referenceDate.getUTCMonth(),
      referenceDate.getUTCDate()
    );
  }
  if (typeof referenceDate === 'string') {
    const parsed = parseIsoDateUTC(referenceDate);
    if (parsed !== null) return parsed;
  }
  const now = new Date();
  return Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
}

export function evaluateDeadline(applicationWindow = {}, referenceDate = new Date()) {
  const todayUTC = getTodayUTC(referenceDate);
  const openUTC = parseIsoDateUTC(applicationWindow.open_date);
  const closeUTC = parseIsoDateUTC(applicationWindow.close_date);
  const explicitStatus = applicationWindow.status || 'expected';
  const typicalWindow = applicationWindow.typical_window || null;

  if (explicitStatus === 'ongoing' && !closeUTC) {
    return {
      status: 'ongoing',
      daysLeft: null,
      typicalWindow,
      openDate: applicationWindow.open_date || null,
      closeDate: null,
      urgencyScore: 2,
    };
  }

  if (closeUTC !== null) {
    const daysLeft = Math.ceil((closeUTC - todayUTC) / MS_PER_DAY);
    if (daysLeft < 0 || explicitStatus === 'closed') {
      return {
        status: 'closed',
        daysLeft: 0,
        typicalWindow,
        openDate: applicationWindow.open_date || null,
        closeDate: applicationWindow.close_date,
        urgencyScore: 0,
      };
    }
    if (openUTC !== null && todayUTC < openUTC) {
      return {
        status: 'expected',
        daysLeft: null,
        typicalWindow: typicalWindow || `Opens ${applicationWindow.open_date}`,
        openDate: applicationWindow.open_date,
        closeDate: applicationWindow.close_date,
        urgencyScore: 1,
      };
    }
    if (daysLeft < 15) {
      return {
        status: 'closing_soon',
        daysLeft,
        typicalWindow,
        openDate: applicationWindow.open_date || null,
        closeDate: applicationWindow.close_date,
        urgencyScore: 4,
      };
    }
    return {
      status: 'open',
      daysLeft,
      typicalWindow,
      openDate: applicationWindow.open_date || null,
      closeDate: applicationWindow.close_date,
      urgencyScore: 3,
    };
  }

  if (explicitStatus === 'closed') {
    return {
      status: 'closed',
      daysLeft: null,
      typicalWindow,
      openDate: applicationWindow.open_date || null,
      closeDate: null,
      urgencyScore: 0,
    };
  }

  if (explicitStatus === 'open') {
    return {
      status: 'open',
      daysLeft: null,
      typicalWindow,
      openDate: applicationWindow.open_date || null,
      closeDate: null,
      urgencyScore: 3,
    };
  }

  return {
    status: 'expected',
    daysLeft: null,
    typicalWindow,
    openDate: applicationWindow.open_date || null,
    closeDate: null,
    urgencyScore: 1,
  };
}
