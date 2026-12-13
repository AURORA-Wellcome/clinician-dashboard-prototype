// DESIGN.md's Tokens tables and css/tokens.css must agree, since DESIGN.md says to add a value there before using it.
// Also checks that every var() in css/ is defined, and that v3 links every stylesheet in css/.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const CSS_DIR = path.join(ROOT, 'css');
const sheets = fs.readdirSync(CSS_DIR).filter((f) => f.endsWith('.css')).sort();
const noComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

// tokens.css: the custom properties on :root, on screen and in print
const tokensCss = noComments(read('css/tokens.css'));
const printAt = tokensCss.indexOf('@media print');
const varsIn = (text) => Object.fromEntries([...text.matchAll(/(--[\w-]+)\s*:\s*([^;}]+)/g)].map((m) => [m[1], m[2].trim()]));
const screen = varsIn(printAt < 0 ? tokensCss : tokensCss.slice(0, printAt));
const print = printAt < 0 ? {} : varsIn(tokensCss.slice(printAt));

// DESIGN.md: the Tokens section's two tables
const design = read('DESIGN.md');
const tokensSection = design.slice(design.indexOf('## Tokens'), design.indexOf('\n## ', design.indexOf('## Tokens') + 1));
const rows = tokensSection.split('\n').filter((l) => l.startsWith('| `')).map((l) => l.split('|').slice(1, -1).map((c) => c.trim()));
const typeRows = rows.filter((r) => /^`text-/.test(r[0]));
const colorRows = rows.filter((r) => /^`(#|rgba?\()/.test(r[1]));
const name = (cell) => cell.replace(/`/g, '');

// DESIGN.md names two colors differently from their custom properties
const CSS_NAME = { 'ink-muted': '--muted', 'ai-series': '--ai' };
const cssName = (token) => CSS_NAME[token] || `--${token}`;
const TYPE_VARS = /^--(fs|lh)-(sm|md|lg|xl)$/;
const NOT_COLORS = new Set(['--font', '--r']);

const px = (v) => {
  const m = /^([\d.]+)(px|rem)$/.exec(v);
  assert.ok(m, `not a px or rem size: ${v}`);
  return Number(m[1]) * (m[2] === 'rem' ? 16 : 1);
};
const normColor = (v) => v.toLowerCase().replace(/\s+/g, '');

test('DESIGN.md has the tables this test reads', () => {
  assert.equal(typeRows.length, 4, 'four type tokens, text-sm to text-xl');
  assert.ok(colorRows.length >= 20, `only ${colorRows.length} color rows found`);
});

test('screen type sizes match DESIGN.md (px, and rem at 16 px)', () => {
  for (const [token, sizes] of typeRows) {
    const size = name(token).slice('text-'.length);
    const m = /^(\d+(?:\.\d+)?) \/ (\d+(?:\.\d+)?) px \(([\d.]+) rem\)$/.exec(sizes);
    assert.ok(m, `${name(token)}: can't read "${sizes}"`);
    assert.equal(px(screen[`--fs-${size}`]), Number(m[1]), `--fs-${size}`);
    assert.equal(px(screen[`--lh-${size}`]), Number(m[2]), `--lh-${size}`);
    assert.equal(Number(m[3]) * 16, Number(m[1]), `${name(token)}: the rem in DESIGN.md doesn't match its px`);
  }
});

test('print type sizes match DESIGN.md', () => {
  for (const [token, , printSizes] of typeRows) {
    const size = name(token).slice('text-'.length);
    const m = /^(\d+(?:\.\d+)?) \/ (\d+(?:\.\d+)?) pt$/.exec(printSizes);
    assert.ok(m, `${name(token)}: can't read "${printSizes}"`);
    assert.equal(print[`--fs-${size}`], `${m[1]}pt`, `print --fs-${size}`);
    assert.equal(print[`--lh-${size}`], `${m[2]}pt`, `print --lh-${size}`);
  }
});

test('every color in DESIGN.md is a token with the same value', () => {
  for (const [token, value] of colorRows) {
    const v = screen[cssName(name(token))];
    assert.ok(v, `${name(token)} has no ${cssName(name(token))} in css/tokens.css`);
    assert.equal(normColor(v), normColor(name(value)), name(token));
  }
});

test('every color token in css/tokens.css is in DESIGN.md', () => {
  const documented = new Set(colorRows.map(([token]) => cssName(name(token))));
  const colors = Object.keys(screen).filter((k) => !TYPE_VARS.test(k) && !NOT_COLORS.has(k));
  assert.deepEqual(colors.filter((k) => !documented.has(k)), []);
});

test('typeface and radius match DESIGN.md', () => {
  assert.match(tokensSection, /Typeface: \*\*Source Sans 3\*\*/);
  assert.match(screen['--font'], /^"Source Sans 3",/);
  const radius = /Radius (\d+) px/.exec(tokensSection);
  assert.ok(radius, 'DESIGN.md states the radius');
  assert.equal(screen['--r'], `${radius[1]}px`);
});

test('every var() in css/ is defined in css/, or has a fallback', () => {
  const all = sheets.map((f) => noComments(fs.readFileSync(path.join(CSS_DIR, f), 'utf8'))).join('\n');
  const defined = new Set([...all.matchAll(/(--[\w-]+)\s*:/g)].map((m) => m[1]));
  // var(--x) with no fallback; one with a fallback, such as --tt-dx, which the page's script sets, may be undefined
  const used = new Set([...all.matchAll(/var\((--[\w-]+)\s*\)/g)].map((m) => m[1]));
  assert.deepEqual([...used].filter((v) => !defined.has(v)).sort(), []);
});

test('v3 links every stylesheet in css/, tokens first and print last', () => {
  const page = read('AURORA Dashboard v3.dc.html');
  const linked = [...page.matchAll(/<link rel="stylesheet" href="\.\/css\/([\w-]+\.css)(?:\?v=[0-9a-f]+)?">/g)].map((m) => m[1]);
  assert.deepEqual([...linked].sort(), sheets);
  assert.equal(linked[0], 'tokens.css');
  assert.equal(linked[linked.length - 1], 'print.css');
});
