'use strict';

// Single-source-of-truth adapter delegating all Auckland AT HOP 2026 Fare Cap
// calculations to calculator-kit + descriptor (exact BigInt NZ cents, HALF_UP / CEIL).
const NzAtHopCapCalc = (() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const CK = isNodeCjs
  ? require('./calc-kit.js')
  : (typeof CalculatorKit !== 'undefined' ? CalculatorKit : null);
const DESCRIPTOR = isNodeCjs
  ? require('./calc-descriptor.js')
  : (typeof CalculatorDescriptor !== 'undefined' ? CalculatorDescriptor : null);

if (!CK || !DESCRIPTOR) {
  throw new Error('CalculatorKit runtime and CalculatorDescriptor must be loaded before calc.js');
}

const kitEngine = CK.createCalculatorEngine(DESCRIPTOR);
const ATHOP_PARAMS = DESCRIPTOR.params.atHop2026;
const ACTIVE_RULESET = DESCRIPTOR.ruleSets[DESCRIPTOR.ruleSets.length - 1];

// Annual statutory checkpoint, not a hard lockout (R130/R196).
const LAW_META = Object.freeze({
  region: 'NZ',
  jurisdiction: DESCRIPTOR.LAW_META.jurisdiction,
  taxYear: Number(DESCRIPTOR.LAW_META.taxYear),
  effectiveFrom: DESCRIPTOR.LAW_META.effectiveFrom,
  effectiveTo: DESCRIPTOR.LAW_META.effectiveTo,
  reviewDue: DESCRIPTOR.LAW_META.reviewDue,
  timeZone: DESCRIPTOR.LAW_META.timeZone,
  authority: DESCRIPTOR.LAW_META.authority,
  officialUrl: DESCRIPTOR.LAW_META.officialUrl
});

function getAucklandIsoDate(now = new Date()) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-CA', {
      timeZone: LAW_META.timeZone || 'Pacific/Auckland',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).formatToParts(now).map(p => [p.type, p.value])
  );
  return `${parts.year}-${parts.month}-${parts.day}`;
}

function isLawReviewDue(now = new Date()) {
  return getAucklandIsoDate(now) >= LAW_META.reviewDue;
}

const FARE_TYPES = Object.freeze(['adult', 'tertiary', 'community']);
const FARE_ZONES = Object.freeze(['zone1', 'zone2', 'zone3', 'zone4_plus']);

const MAX_WEEKDAY_DAYS = Number(ATHOP_PARAMS.maxWeekdayDays);
const MAX_WEEKEND_DAYS = Number(ATHOP_PARAMS.maxWeekendDays);
const MIN_TRIPS_PER_DAY = Number(ATHOP_PARAMS.minTripsPerDay);
const MAX_TRIPS_PER_DAY = Number(ATHOP_PARAMS.maxTripsPerDay);
const MIN_ACTIVE_WEEKS = Number(ATHOP_PARAMS.minActiveWeeks);
const MAX_ACTIVE_WEEKS = Number(ATHOP_PARAMS.maxActiveWeeks);

const DEFAULT_STATE = Object.freeze({
  fareType: 'adult',
  fareZone: 'zone2',
  weekdayDays: 5,
  weekendDays: 1,
  tripsPerDay: 2,
  activeWeeksPerYear: 48
});

const PRESET_SCENARIOS = Object.freeze({
  'auckland-2zone-5d': Object.freeze({
    fareType: 'adult',
    fareZone: 'zone2',
    weekdayDays: 5,
    weekendDays: 1,
    tripsPerDay: 2,
    activeWeeksPerYear: 48
  }),
  'outer-4zone-commuter': Object.freeze({
    fareType: 'adult',
    fareZone: 'zone4_plus',
    weekdayDays: 5,
    weekendDays: 0,
    tripsPerDay: 2,
    activeWeeksPerYear: 48
  }),
  'hybrid-3d-bus': Object.freeze({
    fareType: 'adult',
    fareZone: 'zone2',
    weekdayDays: 3,
    weekendDays: 0,
    tripsPerDay: 2,
    activeWeeksPerYear: 48
  }),
  'tertiary-student': Object.freeze({
    fareType: 'tertiary',
    fareZone: 'zone2',
    weekdayDays: 5,
    weekendDays: 1,
    tripsPerDay: 2,
    activeWeeksPerYear: 40
  })
});

function parseStrictQuantityInt(raw, { min = 0, max = 52 } = {}) {
  if (typeof raw !== 'string') {
    return { ok: false, status: 'invalid', reason: 'not-string', value: null };
  }
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, status: 'missing', reason: 'empty', value: null };
  }
  if (/,/.test(trimmed)) {
    return { ok: false, status: 'invalid', reason: 'grouping-disabled', value: null };
  }
  const parsed = CK.parseStrictInputNumber(trimmed, {
    digits: 0,
    decimal: '.',
    allowGrouping: false,
    allowSpaceGrouping: false,
    signed: false,
    min: BigInt(min),
    max: BigInt(max)
  });
  if (parsed.status !== 'ok') {
    return { ok: false, status: parsed.status, reason: parsed.reason || parsed.status, value: null };
  }
  return {
    ok: true,
    status: 'ok',
    reason: null,
    value: CK.toSafeIntegerOrThrow(parsed.value)
  };
}

function fmtNzdCents(cents, { signed = false } = {}) {
  return CK.formatMoneyBidi(cents, {
    symbol: 'NZ$',
    digits: 2,
    forceDecimals: true,
    signed,
    locale: 'en-NZ',
    isRtl: false
  });
}

function fmtSignedNzdCents(cents) {
  return fmtNzdCents(cents, { signed: true });
}

function fmtInt(n) {
  const num = Math.round(Number(n) || 0);
  const mag = Math.abs(num);
  const neg = num < 0 && mag > 0 ? '−' : '';
  return `${neg}${new Intl.NumberFormat('en-NZ', { maximumFractionDigits: 0 }).format(mag)}`;
}

function clampInt(val, min, max, fallback) {
  if (typeof val !== 'number' || !Number.isFinite(val)) return fallback;
  return Math.min(max, Math.max(min, Math.round(val)));
}

function normalizeStateRuntime(raw) {
  const obj = raw && typeof raw === 'object' ? raw : {};
  return {
    fareType: FARE_TYPES.includes(obj.fareType) ? obj.fareType : DEFAULT_STATE.fareType,
    fareZone: FARE_ZONES.includes(obj.fareZone) ? obj.fareZone : DEFAULT_STATE.fareZone,
    weekdayDays: clampInt(obj.weekdayDays, 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays),
    weekendDays: clampInt(obj.weekendDays, 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays),
    tripsPerDay: clampInt(obj.tripsPerDay, MIN_TRIPS_PER_DAY, MAX_TRIPS_PER_DAY, DEFAULT_STATE.tripsPerDay),
    activeWeeksPerYear: clampInt(obj.activeWeeksPerYear, MIN_ACTIVE_WEEKS, MAX_ACTIVE_WEEKS, DEFAULT_STATE.activeWeeksPerYear)
  };
}

function detectMatchingPreset(st) {
  if (!st || typeof st !== 'object') return null;
  for (const [key, p] of Object.entries(PRESET_SCENARIOS)) {
    if (
      st.fareType === p.fareType &&
      st.fareZone === p.fareZone &&
      st.weekdayDays === p.weekdayDays &&
      st.weekendDays === p.weekendDays &&
      st.tripsPerDay === p.tripsPerDay &&
      st.activeWeeksPerYear === p.activeWeeksPerYear
    ) {
      return key;
    }
  }
  return null;
}

function encodeScenarioHash(cleanState) {
  const s = normalizeStateRuntime(cleanState);
  const p = new URLSearchParams({
    f: s.fareType,
    z: s.fareZone,
    wd: String(s.weekdayDays),
    we: String(s.weekendDays),
    t: String(s.tripsPerDay),
    a: String(s.activeWeeksPerYear)
  });
  return '#' + p.toString();
}

function parseScenarioHash(hashStr) {
  if (typeof hashStr !== 'string' || hashStr.length < 2) return null;
  try {
    const raw = hashStr.startsWith('#') ? hashStr.slice(1) : hashStr;
    const p = new URLSearchParams(raw);
    if (!p.has('f') && !p.has('z') && !p.has('wd')) return null;

    const f = p.get('f') ?? DEFAULT_STATE.fareType;
    const z = p.get('z') ?? DEFAULT_STATE.fareZone;
    if (!FARE_TYPES.includes(f) || !FARE_ZONES.includes(z)) {
      return null;
    }

    const parseBoundedIntParam = (key, min, max, fallback) => {
      if (!p.has(key)) return fallback;
      const v = p.get(key);
      if (!/^\d+$/.test(v)) return null;
      const n = Number(v);
      if (!Number.isSafeInteger(n) || n < min || n > max) return null;
      return n;
    };

    const wd = parseBoundedIntParam('wd', 0, MAX_WEEKDAY_DAYS, DEFAULT_STATE.weekdayDays);
    const we = parseBoundedIntParam('we', 0, MAX_WEEKEND_DAYS, DEFAULT_STATE.weekendDays);
    const t = parseBoundedIntParam('t', MIN_TRIPS_PER_DAY, MAX_TRIPS_PER_DAY, DEFAULT_STATE.tripsPerDay);
    const a = parseBoundedIntParam('a', MIN_ACTIVE_WEEKS, MAX_ACTIVE_WEEKS, DEFAULT_STATE.activeWeeksPerYear);

    if ([wd, we, t, a].some(v => v === null)) return null;

    return normalizeStateRuntime({
      fareType: f,
      fareZone: z,
      weekdayDays: wd,
      weekendDays: we,
      tripsPerDay: t,
      activeWeeksPerYear: a
    });
  } catch {
    return null;
  }
}

const RUNTIME_FIELD_SPECS = Object.freeze([
  {
    stateKey: 'weekdayDays',
    domId: 'weekdayDaysInput',
    min: 0,
    max: MAX_WEEKDAY_DAYS
  },
  {
    stateKey: 'weekendDays',
    domId: 'weekendDaysInput',
    min: 0,
    max: MAX_WEEKEND_DAYS
  },
  {
    stateKey: 'tripsPerDay',
    domId: 'tripsPerDayInput',
    min: MIN_TRIPS_PER_DAY,
    max: MAX_TRIPS_PER_DAY
  },
  {
    stateKey: 'activeWeeksPerYear',
    domId: 'activeWeeksInput',
    min: MIN_ACTIVE_WEEKS,
    max: MAX_ACTIVE_WEEKS
  }
]);

function verdictCodeToKey(code) {
  if (code === 1) return 'hop-cap';
  if (code === 2) return 'hop-conc';
  if (code === 3) return 'contactless';
  if (code === 4) return 'tie';
  return 'zero';
}

function projectSnapshotToResult(cleanState, snapshot, dateCtx) {
  const out = snapshot.outputs;
  const intOut = k => CK.toSafeIntegerOrThrow(out[k]);
  const verdictCode = intOut('verdictCode');
  return {
    ok: true,
    status: 'ok',
    actionsAllowed: true,
    state: cleanState,
    snapshot,
    dateCtx,
    hopSingleCents: intOut('hopSingleCents'),
    adultSingleCents: intOut('adultSingleCents'),
    hopWeeklyCapCents: intOut('hopWeeklyCapCents'),
    contactlessDailyCapCents: intOut('contactlessDailyCapCents'),
    totalDaysPerWeek: intOut('totalDaysPerWeek'),
    totalTripsPerWeek: intOut('totalTripsPerWeek'),
    tripsToHitCap: intOut('tripsToHitCap'),
    hopUncappedWeeklyCents: intOut('hopUncappedWeeklyCents'),
    hopCappedWeeklyCents: intOut('hopCappedWeeklyCents'),
    hopCapSavedWeeklyCents: intOut('hopCapSavedWeeklyCents'),
    contactlessCappedDayCents: intOut('contactlessCappedDayCents'),
    contactlessDailyCapSavedWeeklyCents: intOut('contactlessDailyCapSavedWeeklyCents'),
    contactlessWeeklyCents: intOut('contactlessWeeklyCents'),
    hopVsContactlessWeeklyDiffCents: intOut('hopVsContactlessWeeklyDiffCents'),
    activeWeeksPerYear: intOut('activeWeeksPerYear'),
    hopUncappedAnnualCents: intOut('hopUncappedAnnualCents'),
    hopCappedAnnualCents: intOut('hopCappedAnnualCents'),
    hopCapSavedAnnualCents: intOut('hopCapSavedAnnualCents'),
    contactlessAnnualCents: intOut('contactlessAnnualCents'),
    hopVsContactlessAnnualDiffCents: intOut('hopVsContactlessAnnualDiffCents'),
    hopMonthlyEqCents: intOut('hopMonthlyEqCents'),
    effectiveCostPerTripCents: intOut('effectiveCostPerTripCents'),
    verdictCode,
    verdict: verdictCodeToKey(verdictCode)
  };
}

function evaluateRuntimeWithDrafts(state = DEFAULT_STATE, drafts = {}, options = {}) {
  const now = options.now instanceof Date ? options.now : new Date();
  const dateCtx = CK.resolveUiEvaluationDate(DESCRIPTOR, options.evaluationDate, now);
  if (dateCtx.status === 'notApplicable') {
    return {
      ok: false,
      status: 'notApplicable',
      errorDomId: null,
      errorKind: 'date',
      reason: dateCtx.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }

  const cleanRuntime = normalizeStateRuntime(state);

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    if (Object.hasOwn(drafts, fSpec.stateKey)) {
      const rawDraft = drafts[fSpec.stateKey] === '__BAD_INPUT__' ? '' : String(drafts[fSpec.stateKey]);
      const parsed = parseStrictQuantityInt(rawDraft, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorDomId: fSpec.domId,
          errorKind: 'int',
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null,
          dateCtx
        };
      }
      cleanRuntime[fSpec.stateKey] = parsed.value;
    }
  }

  const engineInputs = {
    fareType: cleanRuntime.fareType,
    fareZone: cleanRuntime.fareZone,
    weekdayDays: String(cleanRuntime.weekdayDays),
    weekendDays: String(cleanRuntime.weekendDays),
    tripsPerDay: String(cleanRuntime.tripsPerDay),
    activeWeeksPerYear: String(cleanRuntime.activeWeeksPerYear)
  };

  const evalRes = kitEngine.evaluate(engineInputs, {
    evaluationDate: dateCtx.evaluationDate,
    now
  });
  if (!evalRes.actionsAllowed || !evalRes.snapshot) {
    return {
      ok: false,
      status: evalRes.status,
      errorDomId: null,
      errorKind: 'engine',
      reason: evalRes.reason,
      actionsAllowed: false,
      snapshot: null,
      dateCtx
    };
  }
  return projectSnapshotToResult(cleanRuntime, evalRes.snapshot, dateCtx);
}

function computeAtHopCap(input = {}, options = {}) {
  const src = input && typeof input === 'object' ? input : {};
  const fareType = src.fareType !== undefined ? src.fareType : DEFAULT_STATE.fareType;
  if (!FARE_TYPES.includes(fareType)) {
    return { ok: false, status: 'invalid', errorField: 'fareType', actionsAllowed: false, snapshot: null };
  }
  const fareZone = src.fareZone !== undefined ? src.fareZone : DEFAULT_STATE.fareZone;
  if (!FARE_ZONES.includes(fareZone)) {
    return { ok: false, status: 'invalid', errorField: 'fareZone', actionsAllowed: false, snapshot: null };
  }

  const runtimePatch = {
    ...DEFAULT_STATE,
    fareType,
    fareZone
  };

  for (const fSpec of RUNTIME_FIELD_SPECS) {
    const rawVal = src[fSpec.stateKey];
    if (rawVal === undefined) continue;
    if (typeof rawVal === 'string') {
      const parsed = parseStrictQuantityInt(rawVal, { min: fSpec.min, max: fSpec.max });
      if (!parsed.ok) {
        return {
          ok: false,
          status: parsed.status,
          errorField: fSpec.stateKey,
          reason: parsed.reason,
          actionsAllowed: false,
          snapshot: null
        };
      }
      runtimePatch[fSpec.stateKey] = parsed.value;
    } else if (typeof rawVal === 'number') {
      if (!Number.isSafeInteger(rawVal) || rawVal < fSpec.min || rawVal > fSpec.max) {
        return { ok: false, status: 'outOfRange', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
      }
      runtimePatch[fSpec.stateKey] = rawVal;
    } else {
      return { ok: false, status: 'invalid', errorField: fSpec.stateKey, actionsAllowed: false, snapshot: null };
    }
  }

  const hasExplicitDateOrClock = src.evaluationDate !== undefined || options.evaluationDate !== undefined || options.now !== undefined;
  return evaluateRuntimeWithDrafts(runtimePatch, {}, {
    evaluationDate: src.evaluationDate ?? options.evaluationDate ?? (hasExplicitDateOrClock ? undefined : ACTIVE_RULESET.from),
    now: options.now
  });
}

return Object.freeze({
  LAW_META,
  isLawReviewDue,
  FARE_TYPES,
  FARE_ZONES,
  MAX_WEEKDAY_DAYS,
  MAX_WEEKEND_DAYS,
  MIN_TRIPS_PER_DAY,
  MAX_TRIPS_PER_DAY,
  MIN_ACTIVE_WEEKS,
  MAX_ACTIVE_WEEKS,
  DEFAULT_STATE,
  PRESET_SCENARIOS,
  parseStrictQuantityInt,
  fmtNzdCents,
  fmtSignedNzdCents,
  fmtInt,
  normalizeStateRuntime,
  detectMatchingPreset,
  encodeScenarioHash,
  parseScenarioHash,
  evaluateRuntimeWithDrafts,
  computeAtHopCap
});
})();

if (typeof module !== 'undefined') {
  module.exports = NzAtHopCapCalc;
}
