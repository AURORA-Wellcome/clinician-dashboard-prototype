// Tests for the mock data: data/mock-data.json follows its schema, mock-data.js carries it unchanged, and the parts
// that refer to each other agree, which the schema can't check. Run with npm test (node --test).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const Ajv2020 = require('ajv/dist/2020');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const MOCK = JSON.parse(read('data/mock-data.json'));
const SCHEMA = JSON.parse(read('data/mock-data.schema.json'));
const ids = MOCK.patients.map((p) => p.id);
const nWeeks = MOCK.timeline.weeks.length, nPhq = MOCK.timeline.phqWeeks.length;

test('data/mock-data.json follows data/mock-data.schema.json', () => {
  const validate = new Ajv2020({ allErrors: true, strict: true, strictTuples: false, allowUnionTypes: true }).compile(SCHEMA);
  const ok = validate(MOCK);
  assert.ok(ok, JSON.stringify(validate.errors, null, 2));
});

test('mock-data.js holds the JSON exactly (run python3 tools/stamp.py if not)', () => {
  const window = {};
  vm.runInNewContext(read('mock-data.js'), { window });
  assert.deepEqual(JSON.parse(JSON.stringify(window.AURORA_MOCK)), MOCK);
});

test('the timeline: day 0 is a Monday, today is after it, and each PHQ-9 week is on the timeline', () => {
  const day = (iso) => new Date(`${iso}T12:00:00Z`);
  assert.equal(day(MOCK.timeline.day0).getUTCDay(), 1);
  assert.ok(day(MOCK.timeline.today) > day(MOCK.timeline.day0));
  for (const w of MOCK.timeline.phqWeeks) assert.ok(w < nWeeks, `PHQ-9 week ${w}`);
});

test('patient ids are unique', () => assert.equal(new Set(ids).size, ids.length));

test('each weekly series has one value per week, and each PHQ-9 series one per PHQ-9', () => {
  for (const p of MOCK.patients) {
    for (const k of ['est', 'unc']) if (p[k]) assert.equal(p[k].length, nWeeks, `${p.id}.${k}`);
    for (const k of ['sleep', 'steps', 'contact']) if (p.drivers) assert.equal(p.drivers[k].length, nWeeks, `${p.id}.drivers.${k}`);
    assert.equal(p.phq.length, nPhq, `${p.id}.phq`);
    assert.equal(p.item9.length, nPhq, `${p.id}.item9`);
  }
});

test('an estimate comes with its uncertainty and baseline, and item 9 with its PHQ-9', () => {
  for (const p of MOCK.patients) {
    assert.equal(p.est == null, p.unc == null, `${p.id}: est and unc`);
    assert.equal(p.est == null, p.baseline == null, `${p.id}: est and baseline`);
    if (p.est) p.est.forEach((v, i) => assert.ok(v == null || p.unc[i] != null, `${p.id}: week ${i} has an estimate without its uncertainty`));
    p.phq.forEach((v, k) => {
      assert.equal(v == null, p.item9[k] == null, `${p.id}: PHQ-9 ${k}`);
      if (v != null) assert.ok(p.item9[k] <= v, `${p.id}: item 9 within the total`);
    });
  }
});

test('check-in rates add up, and a fixed pattern matches its rate', () => {
  for (const p of MOCK.patients) {
    const [cn, cd] = p.checkins.split('/').map(Number);
    assert.ok(cn <= cd, p.id);
    if (p.ciPattern) {
      assert.equal(p.ciPattern.length, cd, `${p.id}: pattern length`);
      assert.equal([...p.ciPattern].filter((c) => c === '1').length, cn, `${p.id}: check-ins done`);
    }
  }
});

test('a patient written as flagged for safety has a safety flag, and only they do', () => {
  for (const p of MOCK.patients) assert.equal(p.expectedStatus === 'safety', !!p.safety, p.id);
});

test('a visit rank goes with a scheduled visit', () => {
  for (const p of MOCK.patients) assert.equal(p.visitRank == null, p.visit === 'Not scheduled', p.id);
});

test('sections keyed by patient refer to patients in the data', () => {
  for (const k of Object.keys(MOCK.phqItemWeights)) assert.ok(ids.includes(k), `phqItemWeights.${k}`);
  for (const k of Object.keys(MOCK.clinicianNotes)) assert.ok(ids.includes(k), `clinicianNotes.${k}`);
  for (const k of Object.keys(MOCK.checkins)) assert.ok(ids.includes(k.split(':')[0]), `checkins.${k}`);
  for (const e of MOCK.checkinExamples) {
    assert.ok(ids.includes(e.pid), `checkinExamples ${e.pid}`);
    assert.ok(MOCK.checkins[`${e.pid}:${e.day}`], `checkinExamples ${e.pid}:${e.day} has its content in checkins`);
  }
});

test('the passages a check-in cites are in its transcript', () => {
  for (const [key, c] of Object.entries(MOCK.checkins)) {
    if (!c.lines) continue;
    const passages = new Set(c.lines.map((l) => l[2]).filter(Boolean));
    for (const t of c.topics || []) if (t.at) assert.ok(passages.has(t.at), `${key}: topic cites ${t.at}`);
    if (c.safety && c.safety.passage) assert.ok(passages.has(c.safety.passage), `${key}: safety cites ${c.safety.passage}`);
  }
});

test('every icon the data names is one the v3 page can draw', () => {
  const m = /^const ICONS = (\{.*\});$/m.exec(read('AURORA Dashboard v3.dc.html'));
  assert.ok(m, 'ICONS in the v3 page');
  const icons = new Set(Object.keys(JSON.parse(m[1])));
  const used = [];
  const walk = (v) => {
    if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') for (const [k, x] of Object.entries(v)) (k === 'icon' || k === 'flagIcon') ? used.push(x) : walk(x);
  };
  walk(MOCK);
  for (const i of new Set(used)) assert.ok(icons.has(i), i);
});
