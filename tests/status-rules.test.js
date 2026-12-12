// Tests for status-rules.js: the mock patients get the statuses they were written to show, and each rule fires at its
// threshold and not below it. Run with npm test (node --test). If a threshold changes in status-rules.js, the boundary
// tests follow it, since they read RULES rather than repeating the numbers.
const test = require('node:test');
const assert = require('node:assert/strict');
const { RULES, MAX, expectedRange, offTrack, trendOf, statusOf, improvingWeeks } = require('../status-rules.js');
const MOCK = require('../data/mock-data.json');

const TL = { nWeeks: MOCK.timeline.weeks.length, phqWeeks: MOCK.timeline.phqWeeks };
const N = TL.nWeeks;
const flat = (v) => Array(N).fill(v);
const withLast = (arr, ...tail) => [...arr.slice(0, N - tail.length), ...tail];
// A made-up patient: established in care, in AURORA for the whole timeline, all check-ins done, steady at 8
const patient = (o = {}) => ({
  id: 'test', tenure: 20, weeksIn: N - 1, baseline: 8, est: flat(8), phq: TL.phqWeeks.map(() => 8), checkins: '12/12', ...o
});
const status = (o) => statusOf(patient(o), TL);

test('every mock patient gets the status it was written to show', () => {
  for (const p of MOCK.patients) assert.equal(statusOf(p, TL).status, p.expectedStatus, p.id);
});

test('the mock patients show each kind of Not improving, and the PHQ-9 fallback', () => {
  const by = Object.fromEntries(MOCK.patients.map((p) => [p.id, statusOf(p, TL).ot]));
  assert.equal(by.haddad.reason, 'Not improving as expected');
  assert.equal(by.haddad.branch, 'early');
  assert.equal(by.novak.source, 'PHQ-9');
  assert.equal(by.novak.kind, 'notimp');
  assert.equal(by.santoso.enough, false);
});

test('Worse than baseline fires at baseline + deterioration, not one point below', () => {
  const base = 3;
  assert.equal(status({ baseline: base, est: withLast(flat(base), base + RULES.deterioration) }).status, 'worse');
  assert.equal(status({ baseline: base, est: withLast(flat(base), base + RULES.deterioration - 1) }).status, 'stable');
});

test('Worse than baseline applies in the first months of care too', () => {
  const r = status({ tenure: 0, weeksIn: 6, baseline: 12, est: withLast(flat(12), 12 + RULES.deterioration) });
  assert.equal(r.ot.branch, 'early');
  assert.equal(r.status, 'worse');
});

test('Still symptomatic: at or above persistence for the last 2 weeks, from 3 months in care', () => {
  const p = RULES.persistence;
  const r = status({ baseline: p, est: flat(p) });
  assert.equal(r.status, 'notimp');
  assert.equal(r.ot.reason, 'Still symptomatic');
  assert.equal(status({ baseline: p, est: withLast(flat(p), p - 1) }).status, 'stable', 'only the last week');
  assert.equal(status({ baseline: p, est: withLast(flat(p), p - 1, p) }).status, 'stable', 'only the week before');
});

test('the established rule starts at 3 months in care, counting weeks in AURORA', () => {
  const weeksIn = 4, early = RULES.earlyMonths - weeksIn / 4.35;
  assert.equal(status({ tenure: early - 0.01, weeksIn }).ot.branch, 'early');
  assert.equal(status({ tenure: early, weeksIn }).ot.branch, 'established');
  // Persistently 10 in the first months isn't Not improving unless it is above the expected range
  const r = status({ tenure: 0, weeksIn: 2, baseline: RULES.persistence, est: flat(RULES.persistence) });
  assert.equal(r.ot.branch, 'early');
  assert.equal(r.status, 'stable');
});

test('Not improving as expected: above the expected range for 2 weeks, only after the grace period', () => {
  const base = 18; // flat at baseline, well above a range that falls with time
  const at = (weeksIn) => status({ tenure: 0, weeksIn, baseline: base, est: flat(base) });
  assert.equal(at(RULES.graceWeeks).status, 'notimp');
  assert.equal(at(RULES.graceWeeks).ot.reason, 'Not improving as expected');
  assert.equal(at(RULES.graceWeeks - 1).status, 'stable', 'still in the grace period');
  // Falling as expected stays on track
  const x0 = N - 1 - 8;
  const est = flat(null).map((_, i) => (i < x0 ? null : Math.round(expectedRange(base, i - x0).mid)));
  assert.equal(status({ tenure: 0, weeksIn: 8, baseline: base, est }).status, 'stable');
  // Above the range in the last week only isn't enough
  const lastOnly = est.slice(); lastOnly[N - 1] = Math.ceil(expectedRange(base, 8).hi) + 1;
  assert.equal(status({ tenure: 0, weeksIn: 8, baseline: base, est: lastOnly }).status, 'stable');
});

test('below the minimum share of check-ins, the rules run on the PHQ-9 and the status says too few', () => {
  const cd = 12, cut = Math.ceil(RULES.minCheckinShare * cd);
  assert.equal(status({ checkins: `${cut}/${cd}` }).ot.source, 'AI');
  const r = status({ checkins: `${cut - 1}/${cd}` });
  assert.equal(r.ot.source, 'PHQ-9');
  assert.equal(r.status, 'nodata');
});

test('on the PHQ-9 fallback, baseline is the first PHQ-9 and the rules still fire', () => {
  const phq = TL.phqWeeks.map(() => 5);
  phq[phq.length - 1] = 5 + RULES.deterioration;
  const r = status({ checkins: '1/12', est: null, baseline: null, phq });
  assert.equal(r.ot.source, 'PHQ-9');
  assert.equal(r.status, 'worse');
});

test('with fewer than 2 values to judge from, there is no status', () => {
  const phq = TL.phqWeeks.map(() => null); phq[phq.length - 1] = 20;
  const r = status({ checkins: '2/12', est: null, baseline: null, phq });
  assert.equal(r.ot.enough, false);
  assert.equal(r.status, 'nodata');
});

test('a safety flag outranks the trend, which is still worked out', () => {
  const r = status({ safety: { head: 'x' }, baseline: 3, est: withLast(flat(3), 3 + RULES.deterioration) });
  assert.equal(r.status, 'safety');
  assert.equal(r.trend, 'worse');
});

test('trendOf', () => {
  assert.equal(trendOf({ kind: 'worse', source: 'PHQ-9', enough: true }), 'worse');
  assert.equal(trendOf({ kind: null, source: 'AI', enough: true }), 'stable');
  assert.equal(trendOf({ kind: null, source: 'AI', enough: false }), 'nodata');
  assert.equal(trendOf({ kind: null, source: 'PHQ-9', enough: true }), 'nodata');
});

test('expected range: starts at baseline, falls by up to 40%, stays on the scale', () => {
  assert.equal(expectedRange(15, 0).mid, 15);
  assert.ok(Math.abs(expectedRange(15, 1000).mid - 9) < 1e-9);
  assert.equal(expectedRange(MAX, 0).hi, MAX);
  assert.equal(expectedRange(2, 0).lo, 0);
});

test('Improving: a steady fall of 3 or more over 4 or more weeks, ending now', () => {
  const est = (...tail) => ({ est: withLast(flat(10), ...tail) }); // a jump from 10 starts each run
  assert.equal(improvingWeeks(est(16, 15, 14, 13, 12)), 4, 'a fall of 4 over 4 weeks');
  assert.equal(improvingWeeks(est(17, 16, 15, 16, 14, 13)), 5, 'a rise of 1 point doesn\u2019t break the run');
  assert.equal(improvingWeeks(est(16, 15, 17, 14, 13, 12)), 0, 'a rise of 2 does, leaving 3 weeks');
  assert.equal(improvingWeeks(est(14, 14, 13, 13, 12)), 0, 'a fall of 2 isn\u2019t enough');
  assert.equal(improvingWeeks(est(15, 14, 13, 12)), 0, 'nor 3 weeks');
  assert.equal(improvingWeeks({ est: null }), 0);
  const kaur = MOCK.patients.find((p) => p.id === 'kaur');
  assert.equal(improvingWeeks(kaur), N - 1, 'the mock patient written as improving, for the whole timeline');
});
