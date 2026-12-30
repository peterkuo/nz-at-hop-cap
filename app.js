'use strict';

(() => {
const isNodeCjs = typeof module !== 'undefined' && typeof require === 'function';
const hopCalcMod = isNodeCjs
  ? require('./calc.js')
  : (typeof NzAtHopCapCalc !== 'undefined' ? NzAtHopCapCalc : null);

if (!hopCalcMod) {
  throw new Error('NzAtHopCapCalc (calc.js) must be loaded before app.js');
}

const {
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
  evaluateRuntimeWithDrafts
} = hopCalcMod;

if (typeof document !== 'undefined') {
  const el = id => document.getElementById(id);

  const stateSchema = CalculatorKit.createStrictStateSchema({
    fareType: {
      type: 'enum',
      options: [...FARE_TYPES],
      default: DEFAULT_STATE.fareType
    },
    fareZone: {
      type: 'enum',
      options: [...FARE_ZONES],
      default: DEFAULT_STATE.fareZone
    },
    weekdayDays: {
      type: 'int',
      min: 0,
      max: MAX_WEEKDAY_DAYS,
      default: DEFAULT_STATE.weekdayDays,
      v2String: true
    },
    weekendDays: {
      type: 'int',
      min: 0,
      max: MAX_WEEKEND_DAYS,
      default: DEFAULT_STATE.weekendDays,
      v2String: true
    },
    tripsPerDay: {
      type: 'int',
      min: MIN_TRIPS_PER_DAY,
      max: MAX_TRIPS_PER_DAY,
      default: DEFAULT_STATE.tripsPerDay,
      v2String: true
    },
    activeWeeksPerYear: {
      type: 'int',
      min: MIN_ACTIVE_WEEKS,
      max: MAX_ACTIVE_WEEKS,
      default: DEFAULT_STATE.activeWeeksPerYear,
      v2String: true
    }
  }, {
    normalizeState: normalizeStateRuntime
  });

  const PRESET_BTN_MAP = [
    ['auckland-2zone-5d', 'preset2Zone5dBtn'],
    ['outer-4zone-commuter', 'preset4ZoneBtn'],
    ['hybrid-3d-bus', 'presetHybrid3dBtn'],
    ['tertiary-student', 'presetStudentBtn']
  ];

  // R266 Mother-Template Guardrail: include ALL derived DOM outputs AND traceRuleVal.
  const DERIVED_OUTPUT_IDS = [
    'heroVerdictOut',
    'heroSubCompareOut',
    'barUncappedVal',
    'barHopCapVal',
    'barContactlessVal',
    'capSaveOut',
    'capSaveSub',
    'vsClOut',
    'vsClSub',
    'tripCostOut',
    'tripCostSub',
    'annualSpendOut',
    'annualSpendSub',
    'traceRuleVal'
  ];

  function fareTypeLabel(f, t) {
    if (f === 'tertiary') return t.fareTertiaryBtn;
    if (f === 'community') return t.fareCommunityBtn;
    return t.fareAdultBtn;
  }

  function fareZoneLabel(z, t) {
    if (z === 'zone1') return t.zone1Btn;
    if (z === 'zone2') return t.zone2Btn;
    if (z === 'zone3') return t.zone3Btn;
    return t.zone4Btn;
  }

  const workbench = CalculatorKit.mountCalculatorWorkbench({
    appId: 'nz-at-hop-cap',
    release: typeof RELEASE === 'string' ? RELEASE : '',
    messages,
    matchLanguage,
    detectLanguage,
    stateSchema,
    normalizeState: normalizeStateRuntime,
    parseHashState: () => parseScenarioHash(location.hash),
    isLawReviewDue,
    derivedOutputIds: DERIVED_OUTPUT_IDS,
    inputs: [
      {
        id: 'weekdayDaysInput',
        field: 'weekdayDays',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_WEEKDAY_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'weekdayDaysDown',
        stepUpId: 'weekdayDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKDAY_DAYS
      },
      {
        id: 'weekendDaysInput',
        field: 'weekendDays',
        parse: raw => parseStrictQuantityInt(raw, { min: 0, max: MAX_WEEKEND_DAYS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'weekendDaysDown',
        stepUpId: 'weekendDaysUp',
        stepDelta: 1,
        stepMin: 0,
        stepMax: MAX_WEEKEND_DAYS
      },
      {
        id: 'tripsPerDayInput',
        field: 'tripsPerDay',
        parse: raw => parseStrictQuantityInt(raw, { min: MIN_TRIPS_PER_DAY, max: MAX_TRIPS_PER_DAY }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'tripsPerDayDown',
        stepUpId: 'tripsPerDayUp',
        stepDelta: 1,
        stepMin: MIN_TRIPS_PER_DAY,
        stepMax: MAX_TRIPS_PER_DAY
      },
      {
        id: 'activeWeeksInput',
        field: 'activeWeeksPerYear',
        parse: raw => parseStrictQuantityInt(raw, { min: MIN_ACTIVE_WEEKS, max: MAX_ACTIVE_WEEKS }),
        formatDisplay: val => String(val),
        formatFocus: val => String(val),
        stepDownId: 'activeWeeksDown',
        stepUpId: 'activeWeeksUp',
        stepDelta: 1,
        stepMin: MIN_ACTIVE_WEEKS,
        stepMax: MAX_ACTIVE_WEEKS
      }
    ],
    segmented: [
      {
        selector: '[data-fare-type]',
        datasetKey: 'fareType',
        field: 'fareType'
      },
      {
        selector: '[data-fare-zone]',
        datasetKey: 'fareZone',
        field: 'fareZone'
      }
    ],
    renderView({ state, drafts, hasDraftError, t }) {
      const activeDraftKeys = Object.keys(drafts);
      const matchedPreset = activeDraftKeys.length > 0 ? null : detectMatchingPreset(state);
      for (const [key, btnId] of PRESET_BTN_MAP) {
        const btn = el(btnId);
        if (btn) btn.setAttribute('aria-pressed', String(matchedPreset === key));
      }

      const previousInvalid = document.querySelector('input[aria-invalid]');
      if (previousInvalid) {
        previousInvalid.removeAttribute('aria-invalid');
        previousInvalid.removeAttribute('aria-describedby');
      }
      const existingErr = el('fieldError');

      const res = evaluateRuntimeWithDrafts(state, drafts);
      const lawBannerEl = el('lawReview');
      if (lawBannerEl) {
        lawBannerEl.hidden = !(
          isLawReviewDue() ||
          Boolean(res?.dateCtx?.staleRuleFallback) ||
          Boolean(res?.dateCtx?.reviewDue)
        );
      }

      const pill = el('statusPill');
      const banner = el('insightBanner');
      const heroOut = el('heroVerdictOut');

      if (!res.ok || (hasDraftError && activeDraftKeys.length > 0)) {
        const badInput = res.errorDomId ? el(res.errorDomId) : null;
        const minAttr = badInput?.dataset.min || '0';
        const maxAttr = badInput?.dataset.max || '';
        const errMsg = res.status === 'notApplicable'
          ? t.dateNotApplicableHint
          : t.invalidIntFmt.replaceAll('{min}', minAttr).replaceAll('{max}', maxAttr);

        if (badInput) {
          const errorNode = existingErr || document.createElement('small');
          errorNode.id = 'fieldError';
          errorNode.className = 'field-error';
          errorNode.setAttribute('role', 'alert');
          errorNode.textContent = errMsg;
          badInput.closest('.field').append(errorNode);
          badInput.setAttribute('aria-invalid', 'true');
          badInput.setAttribute('aria-describedby', errorNode.id);
        } else if (existingErr) {
          existingErr.remove();
        }

        for (const fillId of ['barUncappedFill', 'barHopCapFill', 'barContactlessFill']) {
          const fNode = el(fillId);
          if (fNode) fNode.style.width = '0%';
        }
        el('barRowHopCap').classList.remove('is-selected');
        el('barRowContactless').classList.remove('is-selected');
        heroOut.dataset.status = 'paused';
        pill.dataset.status = 'warn';
        pill.textContent = t.statusPaused;
        banner.dataset.tone = 'warn';
        banner.textContent = errMsg;
        return { actionsAllowed: false, snapshot: null };
      }

      if (existingErr) existingErr.remove();

      const traceNode = el('traceRuleVal');
      if (traceNode && res.snapshot) {
        traceNode.textContent = `${res.snapshot.ruleSetId} · ${res.snapshot.evaluationDate}`;
      }

      const hopUncappedWk = fmtNzdCents(res.hopUncappedWeeklyCents);
      const hopUncappedYr = fmtNzdCents(res.hopUncappedAnnualCents);
      const hopWk = fmtNzdCents(res.hopCappedWeeklyCents);
      const hopYr = fmtNzdCents(res.hopCappedAnnualCents);
      const hopMo = fmtNzdCents(res.hopMonthlyEqCents);
      const capSaveWk = fmtNzdCents(res.hopCapSavedWeeklyCents);
      const capSaveYr = fmtNzdCents(res.hopCapSavedAnnualCents);
      const clWk = fmtNzdCents(res.contactlessWeeklyCents);
      const clYr = fmtNzdCents(res.contactlessAnnualCents);
      const clDay = fmtNzdCents(res.contactlessCappedDayCents);
      const diffWkSigned = fmtSignedNzdCents(res.hopVsContactlessWeeklyDiffCents);
      const diffWkAbs = fmtNzdCents(Math.abs(res.hopVsContactlessWeeklyDiffCents));
      const diffYrAbs = fmtNzdCents(Math.abs(res.hopVsContactlessAnnualDiffCents));
      const perTrip = fmtNzdCents(res.effectiveCostPerTripCents);
      const hopSingle = fmtNzdCents(res.hopSingleCents);
      const adultSingle = fmtNzdCents(res.adultSingleCents);
      const hopCap = fmtNzdCents(res.hopWeeklyCapCents);
      const clCap = fmtNzdCents(res.contactlessDailyCapCents);
      const tripsStr = fmtInt(res.totalTripsPerWeek);
      const capTripStr = fmtInt(res.tripsToHitCap);
      const weeksStr = fmtInt(res.activeWeeksPerYear);

      if (res.verdict === 'zero') {
        pill.dataset.status = 'under';
        pill.textContent = t.statusTie;
        heroOut.dataset.status = 'under';
        heroOut.textContent = t.heroZeroTravel;
        el('heroSubCompareOut').textContent = t.heroSubZero;
      } else if (res.verdict === 'hop-cap') {
        pill.dataset.status = 'hop';
        pill.textContent = t.statusHopCap;
        heroOut.dataset.status = 'hop';
        heroOut.textContent = t.heroHopCapFmt
          .replaceAll('{annualDiff}', diffYrAbs)
          .replaceAll('{hopWk}', hopWk);
        el('heroSubCompareOut').textContent = t.heroSubFmt
          .replaceAll('{hopYr}', hopYr)
          .replaceAll('{hopMo}', hopMo)
          .replaceAll('{clYr}', clYr)
          .replaceAll('{weeks}', weeksStr);
      } else if (res.verdict === 'hop-conc') {
        pill.dataset.status = 'hop';
        pill.textContent = t.statusHopConc;
        heroOut.dataset.status = 'hop';
        heroOut.textContent = t.heroHopConcFmt
          .replaceAll('{annualDiff}', diffYrAbs);
        el('heroSubCompareOut').textContent = t.heroSubFmt
          .replaceAll('{hopYr}', hopYr)
          .replaceAll('{hopMo}', hopMo)
          .replaceAll('{clYr}', clYr)
          .replaceAll('{weeks}', weeksStr);
      } else if (res.verdict === 'contactless') {
        pill.dataset.status = 'contactless';
        pill.textContent = t.statusContactless;
        heroOut.dataset.status = 'contactless';
        heroOut.textContent = t.heroContactlessFmt
          .replaceAll('{annualDiff}', diffYrAbs);
        el('heroSubCompareOut').textContent = t.heroSubFmt
          .replaceAll('{hopYr}', hopYr)
          .replaceAll('{hopMo}', hopMo)
          .replaceAll('{clYr}', clYr)
          .replaceAll('{weeks}', weeksStr);
      } else {
        pill.dataset.status = 'under';
        pill.textContent = t.statusTie;
        heroOut.dataset.status = 'under';
        heroOut.textContent = t.heroTieFmt.replaceAll('{hopWk}', hopWk);
        el('heroSubCompareOut').textContent = t.heroSubFmt
          .replaceAll('{hopYr}', hopYr)
          .replaceAll('{hopMo}', hopMo)
          .replaceAll('{clYr}', clYr)
          .replaceAll('{weeks}', weeksStr);
      }

      const maxBarVal = Math.max(res.hopUncappedWeeklyCents, res.hopCappedWeeklyCents, res.contactlessWeeklyCents, 100);
      const pctW = v => (v > 0 ? Math.min(100, Math.max(5, (v / maxBarVal) * 100)) : 0);

      el('barUncappedFill').style.width = `${pctW(res.hopUncappedWeeklyCents).toFixed(1)}%`;
      el('barHopCapFill').style.width = `${pctW(res.hopCappedWeeklyCents).toFixed(1)}%`;
      el('barContactlessFill').style.width = `${pctW(res.contactlessWeeklyCents).toFixed(1)}%`;

      el('barUncappedVal').textContent = `${hopUncappedWk}/wk (${hopUncappedYr}/yr)`;
      el('barHopCapVal').textContent = `${hopWk}/wk (${hopYr}/yr)`;
      el('barContactlessVal').textContent = `${clWk}/wk (${clYr}/yr)`;

      el('barRowHopCap').classList.toggle('is-selected', res.totalDaysPerWeek > 0 && res.verdict !== 'contactless');
      el('barRowContactless').classList.toggle('is-selected', res.verdict === 'contactless');

      el('capSaveOut').textContent = `${capSaveWk}/wk`;
      el('capSaveSub').textContent = (res.hopCapSavedWeeklyCents > 0
        ? t.kpiCapHitFmt
        : t.kpiCapUnderFmt)
        .replaceAll('{cap}', hopCap)
        .replaceAll('{capTrip}', capTripStr)
        .replaceAll('{trips}', tripsStr);

      el('vsClOut').textContent = `${diffWkSigned}/wk`;
      el('vsClSub').textContent = t.kpiVsClSubFmt.replaceAll('{clWk}', clWk);

      el('tripCostOut').textContent = `${perTrip}/trip`;
      el('tripCostSub').textContent = t.kpiTripCostSubFmt
        .replaceAll('{hopSingle}', hopSingle)
        .replaceAll('{adultSingle}', adultSingle);

      el('annualSpendOut').textContent = `${hopYr}/yr`;
      el('annualSpendSub').textContent = t.kpiAnnualSubFmt
        .replaceAll('{monthly}', hopMo)
        .replaceAll('{weeks}', weeksStr);

      if (res.verdict === 'zero') {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightZeroFmt;
      } else if (res.verdict === 'hop-cap') {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightHopCapFmt
          .replaceAll('{hopCap}', hopCap)
          .replaceAll('{capTrip}', capTripStr)
          .replaceAll('{trips}', tripsStr)
          .replaceAll('{capSaveWk}', capSaveWk)
          .replaceAll('{capSaveYr}', capSaveYr)
          .replaceAll('{diffWk}', diffWkAbs)
          .replaceAll('{diffYr}', diffYrAbs)
          .replaceAll('{perTrip}', perTrip);
      } else if (res.verdict === 'hop-conc') {
        banner.dataset.tone = 'ok';
        banner.textContent = t.insightHopConcFmt
          .replaceAll('{hopCap}', hopCap)
          .replaceAll('{hopWk}', hopWk)
          .replaceAll('{trips}', tripsStr)
          .replaceAll('{adultSingle}', adultSingle)
          .replaceAll('{diffWk}', diffWkAbs)
          .replaceAll('{diffYr}', diffYrAbs)
          .replaceAll('{weeks}', weeksStr);
      } else if (res.verdict === 'contactless') {
        banner.dataset.tone = 'warn';
        banner.textContent = t.insightContactlessFmt
          .replaceAll('{clCap}', clCap)
          .replaceAll('{clDay}', clDay)
          .replaceAll('{clWk}', clWk)
          .replaceAll('{hopWk}', hopWk)
          .replaceAll('{clLeadWk}', diffWkAbs)
          .replaceAll('{clLeadYr}', diffYrAbs)
          .replaceAll('{hopCap}', hopCap);
      } else {
        banner.dataset.tone = 'neutral';
        banner.textContent = t.insightTieFmt
          .replaceAll('{hopWk}', hopWk)
          .replaceAll('{trips}', tripsStr)
          .replaceAll('{capTrip}', capTripStr)
          .replaceAll('{hopCap}', hopCap);
      }

      return res;
    },
    buildSharePayload({ evalResult: res, state, t, includePrivateScenario, isShareAction }) {
      const isHttp = typeof location !== 'undefined' && /^https?:$/.test(location.protocol);
      const baseUrl = isHttp ? location.origin + location.pathname : '';

      // Default-deny Share privacy: zero personal travel schedule unless explicitly opted in.
      if (isShareAction && !includePrivateScenario) {
        const pubText = t.sharePublicText;
        const copyText = baseUrl ? `${pubText}\n${baseUrl}` : pubText;
        return {
          title: document.title,
          text: pubText,
          url: baseUrl,
          copyText,
          copiedMessage: t.shareCopied
        };
      }

      const summary = t.summaryTemplate
        .replaceAll('{fareType}', fareTypeLabel(state.fareType, t))
        .replaceAll('{zone}', fareZoneLabel(state.fareZone, t))
        .replaceAll('{wd}', fmtInt(state.weekdayDays))
        .replaceAll('{we}', fmtInt(state.weekendDays))
        .replaceAll('{tpd}', fmtInt(state.tripsPerDay))
        .replaceAll('{weeks}', fmtInt(res.activeWeeksPerYear))
        .replaceAll('{hopWk}', fmtNzdCents(res.hopCappedWeeklyCents))
        .replaceAll('{hopYr}', fmtNzdCents(res.hopCappedAnnualCents))
        .replaceAll('{perTrip}', fmtNzdCents(res.effectiveCostPerTripCents))
        .replaceAll('{capTrip}', fmtInt(res.tripsToHitCap))
        .replaceAll('{clWk}', fmtNzdCents(res.contactlessWeeklyCents))
        .replaceAll('{clYr}', fmtNzdCents(res.contactlessAnnualCents))
        .replaceAll('{diffWk}', fmtSignedNzdCents(res.hopVsContactlessWeeklyDiffCents))
        .replaceAll('{diffYr}', fmtSignedNzdCents(res.hopVsContactlessAnnualDiffCents));

      const shareUrl = isHttp && includePrivateScenario ? baseUrl + encodeScenarioHash(state) : '';
      const bodyWithDisclaimer = `${summary}\n${t.disclaimerShort}`;
      const copyText = shareUrl ? `${bodyWithDisclaimer}\n${shareUrl}` : bodyWithDisclaimer;

      return {
        title: document.title,
        text: bodyWithDisclaimer,
        url: shareUrl,
        copyText,
        copiedMessage: shareUrl ? t.copiedSuccess : t.copied
      };
    },
    buildCsvRows({ evalResult: res, state, t }) {
      return [
        [{ kind: 'text', value: t.csvColItem }, { kind: 'text', value: t.csvColValue }, { kind: 'text', value: t.csvColUnit }],
        [{ kind: 'text', value: t.csvFareType }, { kind: 'text', value: fareTypeLabel(state.fareType, t) }, { kind: 'text', value: 'AT HOP' }],
        [{ kind: 'text', value: t.csvFareZone }, { kind: 'text', value: fareZoneLabel(state.fareZone, t) }, { kind: 'text', value: 'Zone' }],
        [{ kind: 'text', value: t.csvWeekdayDays }, { kind: 'validated-number', minor: BigInt(state.weekdayDays), digits: 0 }, { kind: 'text', value: 'days/wk' }],
        [{ kind: 'text', value: t.csvWeekendDays }, { kind: 'validated-number', minor: BigInt(state.weekendDays), digits: 0 }, { kind: 'text', value: 'days/wk' }],
        [{ kind: 'text', value: t.csvTotalDays }, { kind: 'validated-number', minor: BigInt(res.totalDaysPerWeek), digits: 0 }, { kind: 'text', value: 'days/wk' }],
        [{ kind: 'text', value: t.csvTripsPerDay }, { kind: 'validated-number', minor: BigInt(state.tripsPerDay), digits: 0 }, { kind: 'text', value: 'trips/day' }],
        [{ kind: 'text', value: t.csvTotalTrips }, { kind: 'validated-number', minor: BigInt(res.totalTripsPerWeek), digits: 0 }, { kind: 'text', value: 'trips/wk' }],
        [{ kind: 'text', value: t.csvActiveWeeks }, { kind: 'validated-number', minor: BigInt(res.activeWeeksPerYear), digits: 0 }, { kind: 'text', value: 'wks/yr' }],
        [{ kind: 'text', value: t.csvHopSingle }, { kind: 'validated-number', minor: BigInt(res.hopSingleCents), digits: 2 }, { kind: 'text', value: 'NZD/trip' }],
        [{ kind: 'text', value: t.csvAdultSingle }, { kind: 'validated-number', minor: BigInt(res.adultSingleCents), digits: 2 }, { kind: 'text', value: 'NZD/trip' }],
        [{ kind: 'text', value: t.csvHopWeeklyCap }, { kind: 'validated-number', minor: BigInt(res.hopWeeklyCapCents), digits: 2 }, { kind: 'text', value: 'NZD/7d' }],
        [{ kind: 'text', value: t.csvClDailyCap }, { kind: 'validated-number', minor: BigInt(res.contactlessDailyCapCents), digits: 2 }, { kind: 'text', value: 'NZD/day' }],
        [{ kind: 'text', value: t.csvTripsToHitCap }, { kind: 'validated-number', minor: BigInt(res.tripsToHitCap), digits: 0 }, { kind: 'text', value: 'trips' }],
        [{ kind: 'text', value: t.csvHopUncappedWeekly }, { kind: 'validated-number', minor: BigInt(res.hopUncappedWeeklyCents), digits: 2 }, { kind: 'text', value: 'NZD/wk' }],
        [{ kind: 'text', value: t.csvHopCappedWeekly }, { kind: 'validated-number', minor: BigInt(res.hopCappedWeeklyCents), digits: 2 }, { kind: 'text', value: 'NZD/wk' }],
        [{ kind: 'text', value: t.csvHopCapSavedWeekly }, { kind: 'validated-number', minor: BigInt(res.hopCapSavedWeeklyCents), digits: 2 }, { kind: 'text', value: 'NZD/wk' }],
        [{ kind: 'text', value: t.csvClWeekly }, { kind: 'validated-number', minor: BigInt(res.contactlessWeeklyCents), digits: 2 }, { kind: 'text', value: 'NZD/wk' }],
        [{ kind: 'text', value: t.csvHopVsClWeekly }, { kind: 'validated-number', minor: BigInt(res.hopVsContactlessWeeklyDiffCents), digits: 2 }, { kind: 'text', value: 'NZD/wk' }],
        [{ kind: 'text', value: t.csvHopCappedAnnual }, { kind: 'validated-number', minor: BigInt(res.hopCappedAnnualCents), digits: 2 }, { kind: 'text', value: 'NZD/yr' }],
        [{ kind: 'text', value: t.csvClAnnual }, { kind: 'validated-number', minor: BigInt(res.contactlessAnnualCents), digits: 2 }, { kind: 'text', value: 'NZD/yr' }],
        [{ kind: 'text', value: t.csvHopVsClAnnual }, { kind: 'validated-number', minor: BigInt(res.hopVsContactlessAnnualDiffCents), digits: 2 }, { kind: 'text', value: 'NZD/yr' }],
        [{ kind: 'text', value: t.csvPerTrip }, { kind: 'validated-number', minor: BigInt(res.effectiveCostPerTripCents), digits: 2 }, { kind: 'text', value: 'NZD/trip' }]
      ];
    }
  });

  for (const [key, btnId] of PRESET_BTN_MAP) {
    const btn = el(btnId);
    if (!btn) continue;
    btn.onclick = () => {
      const preset = PRESET_SCENARIOS[key];
      if (!preset) return;
      workbench.applyExternalState(
        { ...preset },
        { persist: true, pushToHistory: true, historyLabel: `preset-${key}` }
      );
    };
  }

  globalThis.webAppCanReload = () => Object.keys(workbench.getDrafts()).length === 0;
}

if (typeof module !== 'undefined') {
  module.exports = hopCalcMod;
}
})();
