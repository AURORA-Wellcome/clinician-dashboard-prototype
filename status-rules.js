// The caseload's status rules: which status each patient gets from their AI severity estimate or PHQ-9, and the
// Improving note. v3 loads this file before its own script, as window.AuroraRules; the tests load it with require()
// (tests/status-rules.test.js), so the rules run the same in both and are checked outside the page.
//
// The off-track rules (Study design/Measurement/AURORA_additional_data_collection.md, section 5) run on the AI estimate:
// - At any time: 6 or more above baseline is Worse than baseline.
// - Under 3 months in care: above the expected range for 2 weeks in a row, after a 4-week grace period, is Not
//   improving ("Not improving as expected").
// - From 3 months: 10 or more for 2 weeks in a row is Not improving ("Still symptomatic").
// - In this trial only, if check-ins are too few for an estimate (under 25% of those expected), the same rules run on
//   the PHQ-9, labeled, and logged by source.
// A safety flag outranks all of them in the caseload.
//
// Every threshold is on the PHQ-9 scale and is a placeholder until set from the estimate's measured reliable change
// (bead aurora-dey), and the expected range is a made-up curve. Change them here, and the page, the tests and the
// handoff all follow.
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AuroraRules = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const MAX = 27; // the top of the PHQ-9 scale

  const RULES = Object.freeze({
    earlyMonths: 3, // months in care before the established rule applies
    deterioration: 6, // points above baseline for Worse than baseline, at any time
    persistence: 10, // the level that counts as still symptomatic, from 3 months
    graceWeeks: 4, // weeks in AURORA before Not improving as expected can fire
    minCheckinShare: 0.25 // the share of expected check-ins below which the rules run on the PHQ-9 instead
  });

  // The range a patient is expected to be in, t weeks after joining, from their baseline: a 40% fall that levels off,
  // give or take 3 points (mock)
  const expectedRange = (base, t) => {
    const mid = base * (1 - 0.4 * (1 - Math.exp(-t / 5)));
    return { mid, hi: Math.min(MAX, mid + 3), lo: Math.max(0, mid - 3) };
  };

  // Whether a patient is off track. p is a patient from the mock data (data/mock-data.json): its weekly estimate (est),
  // baseline, PHQ-9 totals (phq), months in care before AURORA (tenure) and weeks in AURORA (weeksIn). cn and cd are
  // the check-ins completed and expected in the last 14 days. timeline gives the number of weeks shown (nWeeks) and the
  // weeks each PHQ-9 falls in (phqWeeks).
  // Returns kind ('worse', 'notimp' or null), with reason for Not improving; branch ('early' or 'established'); months
  // in care; source ('AI' or 'PHQ-9'); and enough (whether there were 2 or more points to judge from).
  function offTrack(p, cn, cd, timeline) {
    const lastW = timeline.nWeeks - 1, x0 = Math.max(0, lastW - p.weeksIn);
    const months = p.tenure + p.weeksIn / 4.35;
    const branch = months < RULES.earlyMonths ? 'early' : 'established';
    const useAI = !!p.est && cn / cd >= RULES.minCheckinShare;
    const series = useAI ? p.est.map((v, i) => [i, v]).filter(([i, v]) => i >= x0 && v != null)
      : timeline.phqWeeks.map((w, k) => [w, p.phq[k]]).filter(([w, v]) => w >= x0 && v != null);
    const res = { kind: null, branch, months, source: useAI ? 'AI' : 'PHQ-9', enough: series.length >= 2 };
    if (!res.enough) return res;
    const base = useAI ? p.baseline : series[0][1];
    const [lw, lv] = series[series.length - 1], [pw, pv] = series[series.length - 2];
    if (base != null && lv - base >= RULES.deterioration) return { ...res, kind: 'worse' };
    if (branch === 'early') {
      if (lw - x0 >= RULES.graceWeeks && lv > expectedRange(base, lw - x0).hi && pv > expectedRange(base, pw - x0).hi) {
        return { ...res, kind: 'notimp', reason: 'Not improving as expected' };
      }
    } else if (lv >= RULES.persistence && pv >= RULES.persistence) {
      return { ...res, kind: 'notimp', reason: 'Still symptomatic' };
    }
    return res;
  }

  // The trend status from offTrack's result: off track, or else Too few check-ins for a status when the rules ran on
  // the PHQ-9 or had too little to go on, or else On track
  const trendOf = (ot) => ot.kind || (ot.source === 'PHQ-9' || !ot.enough ? 'nodata' : 'stable');

  // A patient's status in the caseload: a safety flag first, then the trend. Returns { status, trend, ot }.
  function statusOf(p, timeline) {
    const [cn, cd] = p.checkins.split('/').map(Number);
    const ot = offTrack(p, cn, cd, timeline);
    const trend = trendOf(ot);
    return { status: p.safety ? 'safety' : trend, trend, ot };
  }

  // Improving: weeks over which the AI estimate has come down steadily, ending now. The longest span of 4 or more
  // weeks with no weekly rise of more than 1 point and a net fall of 3 or more; 0 if none. Shown only for patients
  // on track, as a note, never as a status (mock rule, to set with the estimate's measured reliability).
  const improvingWeeks = (p) => {
    if (!p.est) return 0;
    const last = p.est.length - 1;
    let best = 0;
    for (let k = 1; k <= last; k++) {
      const i = last - k;
      if (p.est[i] == null || p.est[i + 1] - p.est[i] > 1) break;
      if (k >= 4 && p.est[i] - p.est[last] >= 3) best = k;
    }
    return best;
  };

  return Object.freeze({ MAX, RULES, expectedRange, offTrack, trendOf, statusOf, improvingWeeks });
});
