/* AURORA review notes: post-it notes pinned to parts of the dashboard mockups and the landing page, shared through Firebase.
   Review scaffolding, like the review strip: not part of the design. MAINTAINING.md ("Review notes") covers the
   invite link, the facilitator link and the Firebase project; firestore.rules is the access template. */
(function () {
  'use strict';

  // Firebase web config for the aurora-dashboard-notes project. It is public by design: the Firestore rules
  // protect the notes. Without it (null), notes are kept in this browser only.
  const FIREBASE_CONFIG = {
    apiKey: 'AIzaSyDzlG5Faa7YkFOGf0YIzbhFw6jYkanLnEA',
    authDomain: 'aurora-dashboard-notes.firebaseapp.com',
    projectId: 'aurora-dashboard-notes',
    storageBucket: 'aurora-dashboard-notes.firebasestorage.app',
    messagingSenderId: '279283200593',
    appId: '1:279283200593:web:5b407fb0d9d4b8e65f3e70'
  };
  const SDK = 'https://www.gstatic.com/firebasejs/13.1.0/';
  const PAGE_FILES = { v2: 'AURORA%20Dashboard%20v2.dc.html', v3: 'AURORA%20Dashboard%20v3.dc.html', landing: 'index.html' };
  const VIEW_NAMES = { list: 'Patients list', patient: 'Patient page', handout: 'Patient handout', checkin: 'Check-in', site: 'Site PI page', settings: 'Site settings', account: 'Your settings', welcome: 'Welcome', landing: 'Landing page' };
  const KINDS = [['idea', 'Idea'], ['problem', 'Problem'], ['question', 'Question'], ['like', 'Like']];
  const ROLES = ['Clinician', 'Supervisor', 'Researcher', 'Lived experience', 'Technology team', 'Other'];
  // A reviewer's site, optional, shared by the notes and the landing page's high scores: the trial sites and partner
  // organizations named in the proposal, then Other
  const SITES = [
    ['Trial sites', ['Baylor', 'Mass General', 'Avon & Wiltshire', 'North London', 'Gregorio Marañón', 'La Sabana', 'UTEPSA', 'Universidad Nacional de Asunción', 'CITBM', 'Universitas Brawijaya']],
    ['Partners', ['Deliberate AI', 'Behapp', 'One Mind', 'Stanford']]
  ];
  window.auroraSites = SITES;
  // Questions for the clinician working group (v3), in the panel's Questions tab. An answer is saved as a note of kind
  // 'answer', with the question (q), the choice and an optional comment, so the Firestore rules need no change. Saving
  // again updates it. Others' answers appear once you have given yours. "As now" marks the current design.
  const QUESTIONS = [
    { id: 'list-dates', view: 'list', part: 'list', short: 'Caseload without visit dates', show: { view: 'list', dates: '0' },
      title: 'Most sites won’t have visit dates. Without them, the list is grouped by status, by last name. Does that work for you?',
      options: [['yes', 'Yes, as now'], ['flat', 'I’d rather it opened as one list by last name, as clicking the Patient heading does'], ['need', 'I need to see visit dates']] },
    { id: 'list-flagged', view: 'list', part: 'list', short: 'Where flagged visits appear', show: { view: 'list', dates: '1', order: 'visit' },
      title: 'Where visit dates are known and the list runs by next visit, where should a safety-flagged patient appear? Switch between them with Safety flags in the striped strip.',
      options: [['pinned', 'Only in a Safety flag group at the top'], ['day', 'Only under their visit day, flagged there, as now'], ['both', 'In both places']] },
    { id: 'list-checkins', view: 'list', part: 'columns', short: 'Check-ins column', show: { view: 'list' },
      title: 'Should the list show every patient’s check-in count?',
      options: [['all', 'Yes, for every patient, as now'], ['few', 'Only when there are too few'], ['page', 'No, the patient page is enough']] },
    { id: 'look', view: 'list', part: 'page', short: 'Refined or Original look', show: { view: 'list' },
      title: 'Which look do you prefer? Switch between them with Look in the striped strip at the top.',
      options: [['refined', 'Refined, as now'], ['original', 'Original'], ['none', 'No preference']] },
    { id: 'greet-tone', view: 'list', part: 'greet', short: 'How the greeting line feels', show: { view: 'list', look: 'refined', hero: '1' },
      title: 'The greeting ends with a short line about your work in AURORA. Switch between them with Greeting line in the striped strip. How does it feel?',
      options: [['encouraging', 'Encouraging'], ['fine', 'Fine, but I wouldn’t miss it'], ['patronizing', 'Patronizing']] },
    { id: 'greet-line', view: 'list', part: 'greet', short: 'Which greeting line', show: { view: 'list', look: 'refined', hero: '1' },
      title: 'Which line would you want in the greeting?',
      options: [['checkins', 'Your patients’ check-ins, as now'], ['pages', 'How many of your patients you looked at this week'], ['flags', 'Whether you looked at new flags within 3 days'], ['group', 'How much AURORA clinicians used the dashboard this month'], ['tips', 'A tip on using the dashboard'], ['clinicians', 'That you’re one of the AURORA clinicians'], ['rotate', 'A different one each day'], ['none', 'None']] },
    { id: 'pt-lead', view: 'patient', part: 'band', short: 'PHQ-9 or AI severity estimate first', show: { view: 'patient', p: 'delgado' },
      title: 'Which number should come first on the patient page? Switch between them with First number in the striped strip.',
      options: [['phq', 'The patient’s PHQ-9, their own account, as now'], ['ai', 'The AI severity estimate, which the status is calculated from'], ['none', 'No preference']] },
    { id: 'pt-items', view: 'patient', part: 'band', short: 'PHQ-9 answers question by question', show: { view: 'patient', p: 'delgado' },
      title: 'Under the PHQ-9, “Answers by question” shows the patient’s answer to each question, highest first. Would you use it?',
      options: [['all', 'Yes, when I ask for them, as now'], ['top', 'Yes, and show the highest-scoring questions on the page'], ['total', 'No, the total and item 9 are enough']] },
    { id: 'pt-dots', view: 'patient', part: 'chart', short: 'The AI severity estimate at each check-in', show: { view: 'patient', p: 'delgado' },
      title: 'The faint dots around the trend line are the AI severity estimate at each check-in. Do they help?',
      options: [['keep', 'Yes, keep them, as now'], ['hover', 'Show them only when pointing at the chart'], ['drop', 'No, remove them']] },
    { id: 'pt-ai-label', view: 'patient', part: 'band', short: 'How AI values are labeled', show: { view: 'patient', p: 'delgado' },
      title: 'How should values that come from the AI be labeled?',
      options: [['each', '“(AI)” beside each one, as now'], ['once', 'Once per page'], ['none', 'No preference']] },
    { id: 'pt-suggest', view: 'patient', part: 'changes', short: 'Suggestions for off-track patients', show: { view: 'patient', p: 'delgado' },
      title: 'When a patient is off track, how far should the page go?',
      options: [['describe', 'Describe what changed, as now'], ['topics', 'Also suggest topics that may be worth raising, if I ask'], ['steps', 'Also suggest next steps']] },
    { id: 'pt-supervisor', view: 'patient', part: 'title', short: 'Sharing with a supervisor', show: { view: 'patient', p: 'osei' },
      title: 'How should you be able to share a patient’s page with your clinical supervisor?',
      options: [['print', 'Print it or show it in supervision'], ['button', 'A share button that gives my supervisor access'], ['view', 'Supervisors see all their supervisees’ patients'], ['none', 'Not at all']] },
    { id: 'ho-measure', view: 'handout', part: 'ho-weeks', short: 'What the handout chart is based on', show: { view: 'handout', p: 'osei' },
      title: 'What should the handout’s chart, “Your scores over the last few weeks”, be based on? Switch between them with Chart in the striped strip.',
      options: [['phq', 'The patient’s own PHQ-9 answers, as now'], ['ai', 'The AI severity estimate from their check-ins'], ['both', 'Both']] },
    { id: 'ho-numbers', view: 'handout', part: 'ho-weeks', short: 'Scores on the handout chart', show: { view: 'handout', p: 'osei' },
      title: 'The handout’s chart now shows the PHQ-9 scale on its side and each point’s score. Should it?',
      options: [['points', 'Yes, as now'], ['scale', 'Just the scale on the side'], ['no', 'No, just more and fewer symptoms'], ['choose', 'Let me choose for each patient']] },
    { id: 'ho-style', view: 'handout', part: 'page', short: 'Full or simple handout', show: { view: 'handout', p: 'nguyen' },
      title: 'Which handout would you give your patients? Switch between them with Handout in the striped strip.',
      options: [['full', 'The full one, as now'], ['simple', 'The simple one: the scores, and things to talk about'], ['neither', 'Neither as it is']] },
    { id: 'ci-see', view: 'checkin', part: 'ci-came', short: 'What clinicians see of check-ins', show: { view: 'checkin', p: 'delgado', d: '2026-08-10' },
      title: 'What should you be able to see of a check-in conversation? This also depends on the consent form.',
      options: [['summary', 'An AI summary only'], ['quotes', 'The summary and the patient’s own words'], ['all', 'Those and the full transcript, collapsed, as now']] },
    { id: 'site-detail', view: 'site', part: 'site-list', short: 'What a site PI sees', show: { view: 'site' },
      title: 'What should a site PI see about the site’s clinicians?',
      options: [['each', 'Each clinician’s enrollment and dashboard use, as now'], ['enroll', 'Each clinician’s enrollment, and dashboard use for the site as a whole'], ['totals', 'Site totals only']] },
    { id: 'set-offtrack', view: 'account', part: 'set-sec', short: 'Hearing about off-track patients', show: { view: 'account' },
      title: 'Between visits, how would you want to hear that a patient has gone off track?',
      options: [['dashboard', 'Only on the dashboard'], ['weekly', 'A weekly email'], ['daily', 'An email the day it happens'], ['choose', 'Let each clinician choose, as Your settings does now']] }
  ];
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const DEFAULT_STATE = { view: 'list', pid: 'delgado', order: 'visit', distinct: true, big: true, icons: true, clock24: false, drivers: false, refined: false, hero: true, dates: true, cday: null };
  const CS = document.currentScript;
  const VERSION = (CS && CS.dataset.version) || '';
  // A plain page such as the landing page names itself (data-page) and has no mockup state: no patient or settings
  const STATIC = (CS && CS.dataset.page) || '';

  // localStorage can throw in private windows
  const LS = (() => { try { return window.localStorage; } catch (e) { return null; } })();
  const lsGet = (k) => { try { return LS ? LS.getItem(k) : null; } catch (e) { return null; } };
  const lsSet = (k, v) => { try { if (LS) { if (v == null) LS.removeItem(k); else LS.setItem(k, v); } } catch (e) { /* full or blocked */ } };

  // Invite link: ?board=<id>, remembered so later links work without it. Facilitators add &facilitator=1.
  const query = new URLSearchParams(location.search);
  if (query.get('board')) lsSet('aurora-notes-board', query.get('board'));
  if (query.has('facilitator')) lsSet('aurora-notes-facilitator', query.get('facilitator') === '1' ? '1' : null);
  const BOARD = lsGet('aurora-notes-board');
  const FACILITATOR = lsGet('aurora-notes-facilitator') === '1';
  const EMULATOR = query.get('emulator') === '1'; // tests against the Firebase emulator on this machine

  let page = { ...DEFAULT_STATE, ...(STATIC ? { view: STATIC } : {}) }; // the mockup's state, from its dc:render events
  // The site build this page was loaded from: GitHub Pages fills in build.json on each deploy. Locally it stays blank.
  let BUILD = { commit: '', built: '' };
  fetch('build.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).then((b) => {
    if (!b) return;
    BUILD = { commit: /^[0-9a-f]{7,40}$/.test(b.commit || '') ? b.commit : '', built: /^\d{4}-/.test(b.built || '') ? b.built : '' };
  }).catch(() => { /* opened from disk or served without Jekyll */ });
  let notes = []; // every note on the board, replies included
  let store = null;
  let status = { ok: false, text: 'Connecting…' };
  let composer = null, pendingPanel = false, pendingScroll = null, timer = 0;
  const ui = { open: lsGet('aurora-notes-open') === '1', adding: false, filter: 'page', showResolved: false, focus: null, reply: null, edit: null, me: false, error: '', tab: 'notes', draft: {},
    showOthers: lsGet('aurora-notes-show-others') === '1' };
  // The first visit from an invite link opens the panel, so reviewers find it. The invite can also come through the
  // landing page, which saves the code and marks the browser as invited.
  if ((query.get('board') || lsGet('aurora-notes-invited') === '1') && !lsGet('aurora-notes-welcomed')) {
    ui.open = true; lsSet('aurora-notes-open', '1'); lsSet('aurora-notes-welcomed', '1');
  }
  lsSet('aurora-notes-invited', null);

  // The mockup announces each render with its state (componentDidMount and componentDidUpdate)
  window.addEventListener('dc:render', (e) => { page = { ...DEFAULT_STATE, ...(e.detail || {}) }; schedule(); });

  /* ---------- Helpers ---------- */
  function h(tag, props, ...kids) {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(props || {})) {
      if (v == null || v === false) continue;
      if (k === 'class') el.className = v;
      else if (k.startsWith('on')) el.addEventListener(k.slice(2), v);
      else el.setAttribute(k, v === true ? '' : String(v));
    }
    for (const c of kids.flat(Infinity)) if (c != null && c !== false) el.append(c instanceof Node ? c : String(c));
    return el;
  }
  const clean = (el) => (el ? el.textContent.replace(/\s+/g, ' ').trim() : '');
  const without = (el, sel) => { const c = el.cloneNode(true); c.querySelectorAll(sel).forEach((x) => x.remove()); return clean(c); };
  const short = (s, n = 48) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const byTime = (a, b) => (a.createdAt || 0) - (b.createdAt || 0);
  const msg = (e) => (e && (e.code || e.message)) || String(e);
  const plural = (n, word) => `${n} ${word}${n === 1 ? '' : 's'}`;
  // An access code (the board id), typed alone or inside a whole review link
  const parseCode = (text) => {
    const t = String(text || '').trim();
    const m = /[?&]board=([^&#\s]+)/.exec(t);
    const code = m ? decodeURIComponent(m[1]) : t;
    return /^[A-Za-z0-9_-]{8,64}$/.test(code) ? code : null;
  };
  // Notes kept only in this browser: written without a review link, or while the shared notes were out of reach
  const LOCAL_KEYS = ['aurora-notes:local', 'aurora-notes:unshared'];
  const readLocal = (key) => { try { return JSON.parse(lsGet(key) || '[]'); } catch (e) { return []; } };
  const localNotes = () => LOCAL_KEYS.flatMap(readLocal);
  const me = () => ({ name: lsGet('aurora-notes-name') || '', role: lsGet('aurora-notes-role') || '', site: lsGet('aurora-notes-site') || '' });
  // A name with the role and site, as notes show it
  const whoIs = (n) => { const more = [n.role, n.site].filter(Boolean).join(', '); return n.name + (more ? ` (${more})` : ''); };
  function ago(ms) {
    if (!ms) return 'just now';
    const s = (Date.now() - ms) / 1000;
    if (s < 60) return 'just now';
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    const d = new Date(ms);
    return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }
  const kindName = (k) => (KINDS.find(([v]) => v === k) || [k, k])[1];
  const pageName = (key) => { const [v, view] = key.split(':'); return v === view ? VIEW_NAMES[view] || view : `${VIEW_NAMES[view] || view} (${v})`; };

  /* ---------- Parts of the page a note can be pinned to ---------- */
  // Innermost first. id() tells repeated parts apart (rows, tiles, goals).
  const SECTIONS = [
    // Dialogs, each its own part: until November 23 every dialog was "Model Facts" (review note). v3 labels its
    // dialogs by their headings; v2's only dialog, Model Facts, has no label.
    { k: 'rec', sel: '.modal[aria-labelledby="rec-title"]', label: () => 'Record what you did' },
    { k: 'phq-items', sel: '.modal[aria-labelledby="pi-title"]', label: () => 'PHQ-9 answers by question' },
    { k: 'facts', sel: '.modal[aria-labelledby="mf-title"], .modal:not([aria-labelledby])', label: () => 'Model Facts' },
    // v3 site PI page and site settings (before the caseload's list parts, which share the .list class)
    { k: 'site-row', sel: '.site-list > .srow', id: (el) => clean(el.querySelector('.cl-name')), label: (id) => `Clinician: ${id}` },
    { k: 'site-cols', sel: '.site-list > .lhead', label: () => 'Clinicians list headings' },
    { k: 'site-list', sel: '.site-list', label: () => 'Clinicians list' },
    { k: 'site-head', sel: '.site-head', label: () => 'Site heading' },
    { k: 'wel-sec', sel: '.wel-sec', id: (el) => clean(el.querySelector('.h2')), label: (id) => `Welcome: ${id}` },
    { k: 'set-sec', sel: '.set-sec', id: (el) => clean(el.querySelector('.h2')), label: (id) => `Settings: ${id}` },
    { k: 'row', sel: '.list > .row', id: (el) => clean(el.querySelector('.pt-name')), label: (id) => `Row: ${id}` },
    { k: 'group', sel: '.list > .grp', id: (el) => without(el, '.count, .rel, .grp-note'), label: (id) => `Group: ${id}` },
    { k: 'columns', sel: '.list > .lhead', label: () => 'Column headings' },
    { k: 'list', sel: '.list', label: () => 'Patients list' },
    { k: 'greet', sel: '.greet', label: () => 'Greeting band' },
    { k: 'tile', sel: '.stats > .stat', id: (el) => clean(el.querySelector('.stat-label')).replace(/\s*\(.*$/, ''), label: (id) => `Tile: ${id}` },
    { k: 'status', sel: '.pt-status', label: () => 'Status line' },
    { k: 'title', sel: '.pt-title', label: () => 'Name and actions' },
    { k: 'visit', sel: '.pt-band .sub', label: () => 'Next-visit line' },
    { k: 'callout', sel: '.callout', label: () => 'PHQ-9 and AI severity estimate note' },
    { k: 'change', sel: '.pt-changes li', id: (el) => clean(el.querySelector('.change-title')), label: (id) => `What changed: ${short(id)}` },
    { k: 'changes', sel: '.pt-changes', label: () => 'What changed' },
    { k: 'drivers', sel: '.drivers', label: () => 'Sleep, activity and contact' },
    { k: 'key', sel: '.pt-trend .key', label: () => 'Chart key' },
    { k: 'chart', sel: '.pt-trend', label: () => 'Trend chart' },
    { k: 'goal', sel: '.pt-goals li', id: (el) => clean(el.querySelector('.goal-text')), label: (id) => `Goal: ${short(id)}` },
    { k: 'goals', sel: '.pt-goals', label: () => 'Goals' },
    { k: 'notes', sel: '.pt-notes', label: () => 'Your notes' },
    // v2's single checkbox (.check) and v3's two tick boxes (.disc) share the key, so older notes still find their place
    { k: 'discussed', sel: '.disc, .check', label: () => 'Discussed AURORA data' },
    // v3 patient handout (the keys hgoals and hpara are kept, so older notes still find their place)
    { k: 'ho-prep', sel: '.ho-prep', label: () => 'Before you print' },
    { k: 'ho-head', sel: '.ho-head', label: () => 'Handout heading' },
    { k: 'hpara', sel: '.handout > p', id: (el) => String([...document.querySelectorAll('.handout > p')].indexOf(el) + 1), label: (id) => `Handout summary ${id}` },
    { k: 'ho-well', sel: '.ho-well', label: () => 'What’s going well' },
    { k: 'hgoals', sel: '.ho-goals', label: () => 'Handout goals' },
    { k: 'ho-weeks', sel: '.ho-weeks', label: () => 'Your scores over the last few weeks' },
    { k: 'ho-talk', sel: '.ho-talk', label: () => 'Things to talk about' },
    { k: 'ho-next', sel: '.ho-next', label: () => 'Your next step' },
    { k: 'ho-help', sel: '.ho-help', label: () => 'If things get hard' },
    { k: 'ho-about', sel: '.ho-about', label: () => 'About your check-ins' },
    { k: 'ho-foot', sel: '.ho-foot', label: () => 'Privacy line' },
    { k: 'handout', sel: '.handout', label: () => 'Patient handout' },
    // v3 check-in page
    { k: 'ci-steps', sel: '.ci-steps', label: () => 'Safety steps' },
    { k: 'ci-safety', sel: '.ci-safety', label: () => 'Check-in safety' },
    { k: 'ci-est', sel: '.ci-est', label: () => 'Check-in estimate' },
    { k: 'ci-head', sel: '.ci-head', label: () => 'Check-in title' },
    { k: 'ci-nav', sel: '.ci-nav', label: () => 'Previous and Next' },
    { k: 'ci-point', sel: '.ci-topics > li', id: (el) => clean(el.querySelector('.ci-topic-text')), label: (id) => `Point: ${short(id)}` },
    { k: 'ci-came', sel: '.ci-came', label: () => 'What came up' },
    { k: 'ci-side', sel: '.ci-side', label: () => 'Signals' },
    { k: 'ci-tx', sel: '.ci-transcript', label: () => 'Transcript' },
    { k: 'ci-band', sel: '.ci-band', label: () => 'Check-in summary band' },
    { k: 'footer', sel: 'main .foot', label: () => 'Footer' },
    { k: 'band', sel: '.pt-band', label: () => 'Summary band' },
    { k: 'topbar', sel: '.topbar', label: () => 'Top bar' }
  ];
  // The landing page's parts, innermost first
  const LANDING_SECTIONS = [
    { k: 'l-headline', sel: '.hero h1', label: () => 'Headline' },
    { k: 'l-intro', sel: '.hero .lede', label: () => 'Introduction' },
    { k: 'l-status', sel: '.statuses li', id: (el) => clean(el.querySelector('strong')), label: (id) => `Status: ${id}` },
    { k: 'l-statuses', sel: '.statuses', label: () => 'Statuses card' },
    { k: 'l-hero', sel: '.hero', label: () => 'Opening section' },
    { k: 'l-shot', sel: '.featured .frame', label: () => 'v3 screenshot' },
    { k: 'l-v3', sel: '.featured', label: () => 'v3 card' },
    { k: 'l-step', sel: '.steps li', id: (el) => clean(el.querySelector('strong')), label: (id) => `Step: ${id}` },
    { k: 'l-review', sel: '.review', label: () => 'How to review' },
    { k: 'l-card', sel: '.cards .card', id: (el) => clean(el.querySelector('h3')), label: (id) => `Earlier version: ${id}` },
    { k: 'l-history', sel: '.history', label: () => 'How we got here' },
    { k: 'l-banner', sel: '.banner', label: () => 'Banner' },
    { k: 'l-foot', sel: '.foot', label: () => 'Footer' },
    { k: 'l-night', sel: '.nightfoot', label: () => 'Treeline band' },
    { k: 'l-top', sel: 'header.top', label: () => 'Header' }
  ];
  const PARTS = STATIC ? LANDING_SECTIONS : SECTIONS;
  const dcRoot = () => (STATIC ? document.body : document.getElementById('dc-root'));
  const keyOf = (s, el) => { const id = s.id ? s.id(el) : ''; return { key: s.k + (id ? ':' + id : ''), label: s.label(id) }; };
  function sectionOf(target) {
    const root = dcRoot();
    for (let el = target; el && el !== root && el !== document.body; el = el.parentElement) {
      const s = PARTS.find((x) => el.matches(x.sel));
      if (s) return { el, ...keyOf(s, el) };
    }
    return root ? { el: root, key: 'page', label: 'Whole page' } : null;
  }
  // Parts renamed since notes were pinned to them, so those notes keep their place. The old name is tried first,
  // since v2 keeps some of them.
  const RENAMED = { 'tile:Check-ins': 'tile:App check-ins', 'tile:Check-ins done': 'tile:App check-ins', 'tile:AURORA check-ins': 'tile:App check-ins', 'group:Too few check-ins': 'group:Too few check-ins for a status' };
  function findAnchor(key) {
    const root = dcRoot();
    if (!root || !key) return null;
    if (key === 'page') return root;
    const find = (key) => {
      const i = key.indexOf(':'), k = i < 0 ? key : key.slice(0, i), id = i < 0 ? '' : key.slice(i + 1);
      const s = PARTS.find((x) => x.k === k);
      if (!s) return null;
      for (const el of root.querySelectorAll(s.sel)) if (!s.id || s.id(el) === id) return el;
      return null;
    };
    return find(key) || (RENAMED[key] ? find(RENAMED[key]) : null);
  }
  // Every part on screen, in page order, for the note form's "On" menu
  function sectionsOnPage() {
    const root = dcRoot();
    if (!root) return [];
    const seen = new Set(), out = [];
    for (const s of PARTS) {
      for (const el of root.querySelectorAll(s.sel)) {
        const r = el.getBoundingClientRect();
        if (!r.width || !r.height) continue;
        const p = keyOf(s, el);
        if (!seen.has(p.key)) { seen.add(p.key); out.push({ el, ...p }); }
      }
    }
    return out.sort((a, b) => (a.el.compareDocumentPosition(b.el) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  }

  /* ---------- What is on screen ---------- */
  const pageKey = () => `${VERSION}:${page.view}`;
  // On this page, as the panel's This page lists it. Every patient's page has the same parts, so a note written on one
  // patient's page, handout or check-in is pinned to that part on the others too.
  const here = (n) => n.pageKey === pageKey();
  // Written on what is on screen: the same patient and, on the check-in page, the same check-in
  const sameSpot = (n) => here(n) && (page.view === 'list' || !n.pid || n.pid === page.pid)
    && (page.view !== 'checkin' || !n.ctx || !n.ctx.day || n.ctx.day === page.cday);
  function patientName() {
    if (['list', 'site', 'settings', 'account', 'welcome'].includes(page.view)) return '';
    const parts = [...document.querySelectorAll('#dc-root .crumbs .crumb, #dc-root .crumbs .cur')].map(clean);
    return parts[1] || '';
  }
  // The patient handout can print in the patient's language (v3), so a note on it records which one was on screen
  const handoutLang = () => { const a = page.view === 'handout' && document.querySelector('#dc-root .handout'); return (a && a.getAttribute('lang')) || null; };
  function contextNow() {
    return {
      version: VERSION, view: page.view, pid: ['list', 'site', 'settings', 'account', 'welcome'].includes(page.view) || STATIC ? null : page.pid, pname: STATIC ? '' : patientName(), pageKey: pageKey(),
      commit: BUILD.commit, built: BUILD.built,
      ctx: STATIC ? {} : { order: page.order, sort: page.sort ? page.sort + (page.sortRev ? '-reversed' : '') : null, dates: page.dates !== false, line: page.greetLine || '', style: page.distinct ? 'distinct' : 'plain', text: page.big ? 'larger' : 'current', icons: !!page.icons, clock: page.clock24 ? 24 : 12, drivers: !!page.drivers, look: page.refined ? 'refined' : 'current', hero: page.hero !== false, day: page.view === 'checkin' ? page.cday || null : null, lang: handoutLang(), ho: page.view === 'handout' ? (page.hoStyle === 'simple' ? 'simple' : 'full') : null, flagged: page.view === 'list' && page.dates && page.order === 'visit' && !page.sort ? page.flagged || 'day' : null, empty: page.view === 'list' && page.empty ? true : null, lead: page.view === 'patient' ? (page.lead === 'ai' ? 'ai' : 'phq') : null, hom: page.view === 'handout' && page.hoStyle !== 'simple' ? page.hoMeasure || 'phq' : null, tiers: page.view === 'list' && page.tiers ? true : null, sev: page.view === 'list' && page.sevCol === false ? 'hidden' : null }
    };
  }
  // After posting: a reviewer sees others' notes on a page once they have added one there. Facilitators see all, and
  // so does a reviewer who chooses to see them first (ui.showOthers): the page knows a reviewer only by this browser,
  // so on a second computer their earlier notes don't count. Answers to the questions are kept apart: they aren't
  // pinned or listed with the notes. Each reviewer's latest answer to a question counts; others' answers show once
  // you have answered it.
  function model() {
    const uid = store ? store.uid : '';
    const tops = notes.filter((n) => !n.parent && n.kind !== 'answer');
    const mine = new Set(tops.filter((n) => n.uid === uid).map((n) => n.pageKey));
    const shown = (n) => FACILITATOR || ui.showOthers || n.uid === uid || mine.has(n.pageKey);
    const visible = tops.filter(shown).sort(byTime);
    const num = new Map(), count = {};
    for (const n of visible) num.set(n.id, (count[n.pageKey] = (count[n.pageKey] || 0) + 1));
    const latest = new Map();
    for (const a of notes.filter((n) => n.kind === 'answer' && n.q)) {
      const k = `${a.uid}|${a.q}`, b = latest.get(k);
      if (!b || (a.updatedAt || a.createdAt || 0) >= (b.updatedAt || b.createdAt || 0)) latest.set(k, a);
    }
    const answers = [...latest.values()];
    const answered = new Set(answers.filter((a) => a.uid === uid).map((a) => a.q));
    return { uid, visible, hidden: tops.filter((n) => !shown(n)), num, replies: (id) => notes.filter((r) => r.parent === id).sort(byTime),
      answers, answered, answersShown: answers.filter((a) => FACILITATOR || a.uid === uid || answered.has(a.q)) };
  }

  /* ---------- Stores: this browser only, or shared through Firestore ---------- */
  const rand = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
  function localStore(name) {
    const KEY = 'aurora-notes:' + name;
    let uid = lsGet('aurora-notes-local-uid');
    if (!uid) { uid = 'local-' + rand(); lsSet('aurora-notes-local-uid', uid); }
    const read = () => { try { return JSON.parse(lsGet(KEY) || '[]'); } catch (e) { return []; } };
    const subs = [];
    const write = (list) => { lsSet(KEY, JSON.stringify(list)); subs.forEach((cb) => cb(read())); };
    window.addEventListener('storage', (e) => { if (e.key === KEY) subs.forEach((cb) => cb(read())); });
    const now = () => Date.now();
    return {
      uid,
      subscribe(cb) { subs.push(cb); cb(read()); },
      add: async (n) => { const id = rand(); write([...read(), { ...n, id, uid, createdAt: now(), updatedAt: now() }]); return id; },
      update: async (id, patch) => write(read().map((n) => (n.id === id ? { ...n, ...patch, updatedAt: now() } : n))),
      remove: async (id) => write(read().filter((n) => n.id !== id)),
      plus: async (id, on) => write(read().map((n) => {
        if (n.id !== id) return n;
        const p = { ...(n.plus || {}) };
        if (on) p[uid] = true; else delete p[uid];
        return { ...n, plus: p };
      }))
    };
  }
  async function sharedStore(cfg, board) {
    const [appSdk, authSdk, fs] = await Promise.all(['app', 'auth', 'firestore'].map((m) => import(`${SDK}firebase-${m}.js`)));
    const app = appSdk.initializeApp(cfg, 'aurora-notes');
    const auth = authSdk.getAuth(app);
    const db = fs.getFirestore(app);
    if (EMULATOR) {
      authSdk.connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true });
      fs.connectFirestoreEmulator(db, '127.0.0.1', 8080);
    }
    if (auth.authStateReady) await auth.authStateReady();
    const user = auth.currentUser || (await authSdk.signInAnonymously(auth)).user;
    const col = fs.collection(db, 'boards', board, 'notes'), scores = fs.collection(db, 'boards', board, 'scores'), bearScores = fs.collection(db, 'boards', board, 'bearScores'), moonScores = fs.collection(db, 'boards', board, 'moonScores'), cabinScores = fs.collection(db, 'boards', board, 'cabinScores');
    const ref = (id) => fs.doc(col, id);
    const millis = (t) => (t && typeof t.toMillis === 'function' ? t.toMillis() : t || 0);
    return {
      uid: user.uid,
      subscribe(cb, onError) {
        fs.onSnapshot(col, (snap) => cb(snap.docs.map((d) => {
          const x = d.data({ serverTimestamps: 'estimate' });
          return { ...x, id: d.id, createdAt: millis(x.createdAt), updatedAt: millis(x.updatedAt) };
        })), onError);
      },
      add: (n) => fs.addDoc(col, { ...n, uid: user.uid, createdAt: fs.serverTimestamp(), updatedAt: fs.serverTimestamp() }).then((r) => r.id),
      update: (id, patch) => fs.updateDoc(ref(id), { ...patch, updatedAt: fs.serverTimestamp() }),
      remove: (id) => fs.deleteDoc(ref(id)),
      // +1s change only the plus map, as the rules require
      plus: (id, on) => fs.updateDoc(ref(id), { [`plus.${user.uid}`]: on ? true : fs.deleteField() }),
      // The landing page's shooting star game shares its high scores through this connection
      leaderboard: {
        top: () => fs.getDocs(fs.query(scores, fs.orderBy('points', 'desc'), fs.limit(10))).then((snap) => snap.docs.map((d) => d.data())),
        add: (initials, points, site) => {
          const entry = { uid: user.uid, initials, points, at: fs.serverTimestamp() };
          // If the rules don't take sites yet, the score still counts
          return fs.addDoc(scores, site ? { ...entry, site } : entry).catch((e) => {
            if (site && e.code === 'permission-denied') return fs.addDoc(scores, entry);
            throw e;
          });
        },
        // The bear game's, which also keep the animal played
        bear: {
          top: () => fs.getDocs(fs.query(bearScores, fs.orderBy('points', 'desc'), fs.limit(10))).then((snap) => snap.docs.map((d) => d.data())),
          add: (initials, points, site, animal) => fs.addDoc(bearScores, { uid: user.uid, initials, points, animal, at: fs.serverTimestamp(), ...(site ? { site } : {}) })
        },
        // The cabin game's, which also keep how far the run got
        cabin: {
          top: () => fs.getDocs(fs.query(cabinScores, fs.orderBy('points', 'desc'), fs.limit(10))).then((snap) => snap.docs.map((d) => d.data())),
          add: (initials, points, site, reached) => fs.addDoc(cabinScores, { uid: user.uid, initials, points, reached, at: fs.serverTimestamp(), ...(site ? { site } : {}) })
        },
        // The moon game's, which keep how far the run got
        moon: {
          top: () => fs.getDocs(fs.query(moonScores, fs.orderBy('points', 'desc'), fs.limit(10))).then((snap) => snap.docs.map((d) => d.data())),
          add: (initials, points, site, reached) => fs.addDoc(moonScores, { uid: user.uid, initials, points, reached, at: fs.serverTimestamp(), ...(site ? { site } : {}) })
        }
      }
    };
  }
  // Copies notes kept in this browser to the shared board, notes before their replies, then forgets the copies
  async function carryOver(shared) {
    let moved = 0;
    for (const key of LOCAL_KEYS) {
      const list = readLocal(key);
      if (!list.length) continue;
      const ids = new Map(), keep = [];
      for (const n of [...list.filter((x) => !x.parent), ...list.filter((x) => x.parent)]) {
        if (n.parent && !ids.has(n.parent)) { keep.push(n); continue; }
        const { id, uid, createdAt, updatedAt, plus, ...rest } = n;
        try {
          ids.set(id, await shared.add({ ...rest, parent: n.parent ? ids.get(n.parent) : null, plus: {} }));
          moved++;
        } catch (e) { keep.push(n); }
      }
      lsSet(key, keep.length ? JSON.stringify(keep) : null);
    }
    return moved;
  }
  async function connect() {
    const cfg = EMULATOR ? { apiKey: 'demo-key', authDomain: 'localhost', projectId: 'demo-aurora', appId: '1:1:web:1' } : FIREBASE_CONFIG;
    if (cfg && BOARD && /^https?:$/.test(location.protocol)) {
      try {
        store = await sharedStore(cfg, BOARD);
        window.auroraLeaderboard = store.leaderboard;
        window.dispatchEvent(new Event('aurora-leaderboard'));
        let carried = 0;
        if (lsGet('aurora-notes-carry') === '1') { lsSet('aurora-notes-carry', null); carried = await carryOver(store); }
        status = { ok: true, text: 'Shared with everyone who has the review link.' + (carried ? ` Copied ${plural(carried, 'note')} from this browser.` : '') };
      } catch (e) {
        store = localStore('unshared');
        status = { ok: false, text: `Couldn’t reach the shared notes (${msg(e)}). New notes are saved in this browser only.` };
      }
    } else {
      store = localStore(BOARD || 'local');
      status = {
        ok: false,
        text: !cfg ? 'Saved in this browser only, until shared notes are set up.'
          : !BOARD ? 'Saved in this browser only. To share notes, open your review link or enter its access code.'
            : 'Saved in this browser only. Open the published site to share notes.'
      };
    }
    store.subscribe((list) => { notes = list; schedule(); }, (e) => {
      // A wrong access code reaches Firebase but is refused: say so, and keep new notes in this browser meanwhile
      if (e && e.code === 'permission-denied') {
        status = { ok: false, text: 'That access code didn’t open the shared notes. Check it, or ask the study team for the review link. New notes are saved in this browser only.' };
        store = localStore('unshared');
        store.subscribe((list) => { notes = list; schedule(); });
      } else {
        status = { ok: false, text: `Lost the connection to the shared notes (${msg(e)}).` };
      }
      render(true);
    });
    render(true);
  }
  // Access code dialog: for reviewers who opened the public link, or got the code on its own. It saves the code
  // in this browser and reloads, so every mockup page then shares notes. Closes from its button, Escape or outside.
  function openCodeDialog() {
    const n = localNotes().length;
    const input = h('input', { class: 'an-input', type: 'text', autocomplete: 'off', spellcheck: 'false', 'aria-labelledby': 'an-code-title', 'aria-describedby': 'an-code-help' });
    const carry = n ? h('input', { type: 'checkbox', checked: true }) : null;
    const err = h('p', { class: 'an-err', role: 'alert' });
    const dlg = h('dialog', { class: 'an-dialog an-ui', 'aria-labelledby': 'an-code-title' });
    const form = h('form', { method: 'dialog', onsubmit: (e) => {
      e.preventDefault();
      const code = parseCode(input.value);
      if (!code) { err.textContent = 'That doesn’t look like an access code. It’s the part of the review link after “board=”.'; input.focus(); return; }
      lsSet('aurora-notes-board', code);
      lsSet('aurora-notes-carry', carry && carry.checked ? '1' : null);
      dlg.close();
      location.reload();
    } },
      h('div', { class: 'an-c-title', id: 'an-code-title' }, 'Enter an access code'),
      h('p', { class: 'an-c-as', id: 'an-code-help' }, 'It’s in the review link the study team sent you, after “board=”. You can paste the whole link.'),
      input,
      carry ? h('label', { class: 'an-check' }, carry, ` Copy the ${plural(n, 'note')} saved in this browser to the shared notes`) : null,
      err,
      h('div', { class: 'an-row' }, h('button', { type: 'submit', class: 'an-btn' }, 'Save'), h('button', { type: 'button', class: 'an-btn quiet', onclick: () => dlg.close() }, 'Cancel')));
    dlg.append(form);
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); }); // a click on the backdrop
    dlg.addEventListener('close', () => dlg.remove());
    document.body.append(dlg);
    dlg.showModal();
    input.focus();
  }
  async function act(fn) {
    ui.error = '';
    try { await fn(); } catch (e) { ui.error = `Couldn’t save: ${msg(e)}`; }
    render(true);
  }

  /* ---------- Rendering ---------- */
  // The Notes button stays in place while the panel is open and closes it, so opening and closing need no pointer travel
  const fabCount = h('span', { class: 'an-fab-count', hidden: true });
  const fabLabel = h('span', {}, 'Notes');
  const fab = h('button', { type: 'button', class: 'an-fab an-ui', 'aria-controls': 'an-panel', 'aria-expanded': 'false', onclick: () => setOpen(!ui.open) }, fabLabel, fabCount);
  const panelHead = h('div', { class: 'an-head' },
    h('div', {}, h('div', { class: 'an-title' }, 'Review notes'), h('div', { class: 'an-sub' }, 'Not part of the design')),
    h('button', { type: 'button', class: 'an-x', 'aria-label': 'Close notes', onclick: () => setOpen(false) }, '×'));
  const panelBody = h('div', { class: 'an-body' });
  const panelFoot = h('div', { class: 'an-foot' });
  const panel = h('aside', { id: 'an-panel', class: 'an-panel an-ui', 'aria-label': 'Review notes', hidden: true }, panelHead, panelBody, panelFoot);
  const pins = h('div', { class: 'an-pins' });
  // Pins a reviewer has dragged out of the way, as offsets in pixels from the spots they mark. They're kept in this
  // browser, so a note stays where its writer put it for everyone else.
  const readMoved = () => { try { return JSON.parse(lsGet('aurora-notes-moved') || '{}') || {}; } catch (e) { return {}; } };
  const saveMoved = () => lsSet('aurora-notes-moved', Object.keys(moved).length ? JSON.stringify(moved) : null);
  let moved = readMoved(), drag = null, dragged = false;
  const hlLabel = h('span', { class: 'an-hl-label' });
  const hl = h('div', { class: 'an-hl', hidden: true, 'aria-hidden': 'true' }, hlLabel);
  const live = h('p', { class: 'an-sr', 'aria-live': 'polite' });
  const announce = (t) => { live.textContent = ''; setTimeout(() => { live.textContent = t; }, 30); };

  // A timer rather than an animation frame, which background tabs pause; React has committed by the time it fires
  function schedule() { if (!timer) timer = setTimeout(() => { timer = 0; render(false); }, 16); }
  // Renders before the store connects too, so the panel opens at once and says it is connecting
  function render(force) {
    const m = model();
    renderPins(m);
    renderPanel(m, force);
    const k = m.visible.filter((n) => here(n) && !n.resolved).length;
    fabLabel.textContent = ui.open ? 'Close notes' : 'Notes';
    fabCount.textContent = String(k);
    fabCount.hidden = !k || ui.open;
    fab.classList.toggle('open', ui.open);
    fab.setAttribute('aria-expanded', String(ui.open));
    fab.setAttribute('aria-label', ui.open ? 'Close review notes' : `Review notes: ${plural(k, 'note')} on this page`);
    if (pendingScroll && m.visible.some((n) => n.id === pendingScroll && sameSpot(n))) {
      const p = pins.querySelector('.an-pin.on');
      if (p) { p.scrollIntoView({ block: 'center' }); pendingScroll = null; }
    }
  }
  function renderPins(m) {
    if (drag) return; // the pin being dragged stays put; the drop renders them again
    const a = document.activeElement, keep = a && a.matches && a.matches('.an-pin') ? a.dataset.id : null;
    pins.replaceChildren();
    if (!ui.open) return;
    for (const n of m.visible) {
      if (!here(n) || (n.resolved && !ui.showResolved)) continue;
      const el = findAnchor(n.anchor);
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (!r.width && !r.height) continue;
      const k = m.num.get(n.id);
      const what = { handout: 'handout', checkin: 'check-in' }[n.view] || 'page';
      const from = sameSpot(n) ? '' : n.pid !== page.pid ? `, written on ${n.pname || 'another patient'}’s ${what}` : ', written on another check-in';
      const state = (ui.focus === n.id ? ' on' : '') + (n.resolved ? ' resolved' : '');
      const pin = {
        id: n.id, x: r.left + window.scrollX + (n.x == null ? 0.03 : n.x) * r.width, y: r.top + window.scrollY + (n.y == null ? 0.1 : n.y) * r.height,
        line: h('div', { class: 'an-tail' + state, 'aria-hidden': 'true' }),
        el: h('button', {
          type: 'button', class: 'an-pin' + state, 'data-id': n.id, title: 'Drag to move it out of the way',
          'aria-label': `Note ${k} by ${n.name}${from}: ${n.text}`,
          onclick: () => { if (!dragged) focusNote(n.id, false); },
          onpointerdown: (e) => startDrag(e, pin), onpointermove: moveDrag, onpointerup: endDrag, onpointercancel: endDrag,
          onkeydown: (e) => nudge(e, pin)
        }, String(k))
      };
      place(pin);
      pins.prepend(pin.line); // under every pin
      pins.append(pin.el);
    }
    // A pin with focus keeps it when the pins are redrawn
    const p = keep && pins.querySelector(`.an-pin[data-id="${keep}"]`);
    if (p) p.focus({ preventScroll: true });
  }
  // A pin sits where it was dragged to, with a dashed line back to the spot it marks
  function place(pin) {
    const [dx, dy] = moved[pin.id] || [0, 0];
    const left = Math.max(14, pin.x + dx), top = Math.max(14, pin.y + dy), len = Math.hypot(left - pin.x, top - pin.y);
    Object.assign(pin.el.style, { left: `${left.toFixed(1)}px`, top: `${top.toFixed(1)}px` });
    pin.line.hidden = len < 16; // a short line hides under the pin
    Object.assign(pin.line.style, { left: `${pin.x.toFixed(1)}px`, top: `${pin.y.toFixed(1)}px`, width: `${len.toFixed(1)}px`, transform: `rotate(${Math.atan2(top - pin.y, left - pin.x).toFixed(4)}rad)` });
  }
  function startDrag(e, pin) {
    if (e.button !== 0) return;
    const [dx, dy] = moved[pin.id] || [0, 0];
    drag = { pin, sx: e.clientX, sy: e.clientY, dx, dy, on: false };
    pin.el.setPointerCapture(e.pointerId);
  }
  function moveDrag(e) {
    if (!drag) return;
    const mx = e.clientX - drag.sx, my = e.clientY - drag.sy;
    if (!drag.on && Math.hypot(mx, my) < 5) return; // a click, so far
    drag.on = true;
    drag.pin.el.classList.add('dragging');
    moved[drag.pin.id] = [Math.round(drag.dx + mx), Math.round(drag.dy + my)];
    place(drag.pin);
  }
  function endDrag() {
    if (!drag) return;
    const d = drag;
    drag = null;
    d.pin.el.classList.remove('dragging');
    if (!d.on) return;
    // The click that ends a drag doesn't open the note
    dragged = true;
    setTimeout(() => { dragged = false; }, 0);
    saveMoved();
    schedule(); // the panel offers to put it back
  }
  // The arrow keys move a pin too, 10 pixels at a time, or 50 with Shift
  function nudge(e, pin) {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (!d) return;
    e.preventDefault();
    const step = e.shiftKey ? 50 : 10, [dx, dy] = moved[pin.id] || [0, 0];
    moved[pin.id] = [dx + d[0] * step, dy + d[1] * step];
    saveMoved();
    place(pin);
    schedule();
  }
  function putBack() {
    notes.filter(here).forEach((n) => { delete moved[n.id]; });
    saveMoved();
    render(true);
    announce('The pins are back in place.');
  }
  const typing = () => { const a = document.activeElement; return panel.contains(a) && /^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName); };
  function renderPanel(m, force) {
    panel.hidden = !ui.open;
    if (!ui.open) return;
    // A note arriving while someone types would wipe their reply; catch up when they leave the box
    if (!force && typing()) { pendingPanel = true; return; }
    pendingPanel = false;
    const pk = pageKey();
    const onPage = ui.filter === 'page';
    const list = m.visible.filter((n) => (!onPage || n.pageKey === pk) && (ui.showResolved || !n.resolved));
    const resolvedN = m.visible.filter((n) => (!onPage || n.pageKey === pk) && n.resolved).length;
    const hidden = m.hidden.filter((n) => !onPage || n.pageKey === pk);
    const movedN = m.visible.filter((n) => here(n) && moved[n.id] && (ui.showResolved || !n.resolved)).length;
    const seg =(label, value) => h('button', { type: 'button', class: ui.filter === value ? 'on' : '', 'aria-pressed': String(ui.filter === value), onclick: () => { ui.filter = value; render(true); } }, label);
    // Notes or Questions: the questions for the working group are on v3 only
    const qs = VERSION === 'v3' && !STATIC ? QUESTIONS : [];
    const toAnswer = qs.filter((q) => q.view === page.view && !m.answered.has(q.id)).length;
    const tabBtn = (label, value) => h('button', { type: 'button', class: ui.tab === value ? 'on' : '', 'aria-pressed': String(ui.tab === value), onclick: () => { ui.tab = value; render(true); } }, label);
    const head = [
      identity(),
      h('p', { class: 'an-status' + (status.ok ? '' : ' warn') }, status.text),
      !status.ok && FIREBASE_CONFIG && /^https?:$/.test(location.protocol) && status.text !== 'Connecting…'
        ? h('p', { class: 'an-status' }, h('button', { type: 'button', class: 'an-tool', onclick: openCodeDialog }, BOARD ? 'Enter a different access code' : 'Enter an access code')) : null,
      FACILITATOR ? h('p', { class: 'an-status' }, qs.length ? 'Facilitator view: you see every note and answer.' : 'Facilitator view: you see every note.') : null,
      qs.length ? h('div', { class: 'an-seg an-tabs', role: 'group', 'aria-label': 'Notes or questions' },
        tabBtn('Notes', 'notes'), tabBtn(toAnswer ? `Questions (${toAnswer} here)` : 'Questions', 'questions')) : null
    ];
    if (qs.length && ui.tab === 'questions') {
      panelBody.replaceChildren(...[...head, ...questionsBody(m, seg)].filter(Boolean));
      panelFoot.replaceChildren(h('button', { type: 'button', class: 'an-tool', onclick: downloadCsv }, 'Download notes and answers (CSV)'));
      return;
    }
    const items = [];
    let lastPage = '';
    for (const n of onPage ? list : [...list].sort((a, b) => a.pageKey.localeCompare(b.pageKey) || byTime(a, b))) {
      if (!onPage && n.pageKey !== lastPage) { lastPage = n.pageKey; items.push(h('li', { class: 'an-subhead' }, pageName(n.pageKey))); }
      items.push(card(n, m));
    }
    panelBody.replaceChildren(...[
      ...head,
      m.visible.some((n) => n.uid === m.uid) ? null : h('p', { class: 'an-intro' }, 'Click “Add a note”, then the part of the page it’s about.'
        + (FACILITATOR || ui.showOthers ? '' : ' Others’ notes on a page appear once you’ve added one there.')),
      h('div', { class: 'an-actions' },
        h('button', { type: 'button', class: 'an-btn an-add' + (ui.adding ? ' on' : ''), 'aria-pressed': String(ui.adding), disabled: !store, onclick: onAdd }, ui.adding ? 'Cancel adding' : 'Add a note'),
        h('div', { class: 'an-seg', role: 'group', 'aria-label': 'Which notes' }, seg('This page', 'page'), seg('All pages', 'all'))),
      ui.adding ? h('p', { class: 'an-hint' }, 'Click the part of the page your note is about. Press Escape to cancel.') : null,
      ui.error ? h('p', { class: 'an-status warn', role: 'alert' }, ui.error) : null,
      hidden.length ? h('p', { class: 'an-gate' }, gateText(hidden, onPage), ' ',
        h('button', { type: 'button', class: 'an-tool', onclick: () => setShowOthers(true) }, 'Show them now')) : null,
      ui.showOthers && !FACILITATOR ? h('p', { class: 'an-gate' }, 'You’re seeing others’ notes before adding your own. ',
        h('button', { type: 'button', class: 'an-tool', onclick: () => setShowOthers(false) }, 'Hide them until I add mine')) : null,
      movedN ? h('p', { class: 'an-gate' }, `You’ve moved ${plural(movedN, 'pin')} on this page. Others still see ${movedN === 1 ? 'it' : 'them'} in place. `,
        h('button', { type: 'button', class: 'an-tool', onclick: putBack }, movedN === 1 ? 'Put it back' : 'Put them back')) : null,
      items.length ? h('ol', { class: 'an-list' }, items)
        : h('p', { class: 'an-empty' }, onPage ? 'No notes on this page yet. What do you notice, like or suggest?' : 'No notes yet.'),
      resolvedN ? h('label', { class: 'an-check' }, h('input', { type: 'checkbox', checked: ui.showResolved, onchange: (e) => { ui.showResolved = e.target.checked; render(true); } }), ` Show resolved (${resolvedN})`) : null
    ].filter(Boolean)); // replaceChildren would print null as text
    panelFoot.replaceChildren(h('button', { type: 'button', class: 'an-tool', onclick: downloadCsv }, qs.length ? 'Download notes and answers (CSV)' : 'Download notes (CSV)'));
  }

  /* ---------- Questions for the working group ---------- */
  const labelOf = (q, v) => (q.options.find(([k]) => k === v) || [v, v])[1];
  // Whether the page shows what a question is about; otherwise its Show me link opens the right page and settings
  const onQuestion = (q) => page.view === q.show.view && (q.show.dates == null || (page.dates !== false ? '1' : '0') === q.show.dates)
    && (!q.show.order || page.order === q.show.order);
  function showQuestion(q) {
    location.hash = '#' + new URLSearchParams(q.show).toString();
    render(true);
  }
  function questionsBody(m, seg) {
    const onPage = ui.filter === 'page';
    const list = QUESTIONS.filter((q) => !onPage || q.view === page.view);
    const items = [];
    let last = '';
    for (const q of list) {
      if (!onPage && q.view !== last) { last = q.view; items.push(h('li', { class: 'an-subhead' }, VIEW_NAMES[q.view])); }
      items.push(questionCard(q, m));
    }
    return [
      h('p', { class: 'an-intro' }, 'A few questions for the clinician working group. Your answer is shared like a note.'
        + (FACILITATOR ? '' : ' Others’ answers to a question appear once you’ve given yours.')),
      h('div', { class: 'an-actions' }, h('div', { class: 'an-seg', role: 'group', 'aria-label': 'Which questions' }, seg('This page', 'page'), seg('All pages', 'all'))),
      ui.error ? h('p', { class: 'an-status warn', role: 'alert' }, ui.error) : null,
      items.length ? h('ol', { class: 'an-list' }, items)
        : h('p', { class: 'an-empty' }, 'No questions about this page. Choose All pages to see the others.')
    ];
  }
  function questionCard(q, m) {
    const mine = m.answers.find((a) => a.q === q.id && a.uid === m.uid);
    // A choice or comment not yet saved survives the panel redrawing
    const cur = () => ui.draft[q.id] || { choice: mine ? mine.choice : '', comment: mine ? mine.comment || '' : '' };
    const d = cur();
    const err = h('p', { class: 'an-err', role: 'alert' });
    const opts = h('div', { class: 'an-opts', role: 'radiogroup', 'aria-label': q.title },
      q.options.map(([v, l]) => h('label', { class: 'an-opt' },
        h('input', { type: 'radio', name: `an-q-${q.id}`, value: v, checked: d.choice === v, onchange: () => { ui.draft[q.id] = { ...cur(), choice: v }; } }), h('span', {}, l))));
    const ta = h('textarea', { class: 'an-input', rows: 2, maxlength: 1000, 'aria-label': 'Why (optional)', placeholder: 'Why? (optional)' }, d.comment);
    ta.addEventListener('input', () => { ui.draft[q.id] = { ...cur(), comment: ta.value }; });
    const all = m.answers.filter((a) => a.q === q.id);
    const others = all.filter((a) => a.uid !== m.uid);
    const seeAll = FACILITATOR || !!mine;
    return h('li', { class: 'an-q', 'data-q': q.id },
      h('div', { class: 'an-q-title' }, q.title),
      onQuestion(q) ? null : h('div', {}, h('button', { type: 'button', class: 'an-tool', onclick: () => showQuestion(q) }, 'Show me')),
      opts, ta, err,
      h('div', { class: 'an-row' },
        h('button', { type: 'button', class: 'an-btn', disabled: !store, onclick: () => saveAnswer(q, cur(), mine, err) }, mine ? 'Update answer' : 'Save answer'),
        mine ? h('span', { class: 'an-saved' }, `Saved ${ago(mine.updatedAt || mine.createdAt)}`) : null),
      seeAll && all.length ? h('div', { class: 'an-tally' },
        h('div', { class: 'an-tally-head' }, `${plural(all.length, 'answer')} so far`),
        h('ul', { class: 'an-counts' }, q.options.map(([v, l]) => h('li', {}, h('span', {}, l), h('span', { class: 'an-count' }, String(all.filter((a) => a.choice === v).length))))),
        others.length ? h('ul', { class: 'an-others' }, others.sort(byTime).map((a) => h('li', {},
          h('span', { class: 'an-who' }, whoIs(a)), `: ${labelOf(q, a.choice)}`,
          a.comment ? h('div', { class: 'an-text' }, a.comment) : null))) : null)
        : others.length ? h('p', { class: 'an-q-gate' }, `${plural(others.length, 'answer')} from others so far. They appear once you answer.`) : null);
  }
  async function saveAnswer(q, d, mine, err) {
    if (!d.choice) { err.textContent = 'Choose an answer first.'; return; }
    const who = me();
    if (!who.name) { err.textContent = 'Add your name at the top of the panel first.'; focusIn('.an-me-form input'); return; }
    const comment = (d.comment || '').trim().slice(0, 1000);
    const text = (comment ? `${labelOf(q, d.choice)}: ${comment}` : labelOf(q, d.choice)).slice(0, 4000);
    const c = contextNow();
    await act(async () => {
      if (mine) await store.update(mine.id, { choice: d.choice, comment, text, name: who.name, role: who.role, site: who.site, ctx: c.ctx, commit: c.commit, built: c.built });
      else {
        await store.add({
          ...c, version: 'v3', view: q.view, pid: null, pname: '', pageKey: `v3:${q.view}`, anchor: q.part, anchorLabel: `Question: ${q.short}`, x: null, y: null,
          kind: 'answer', q: q.id, choice: d.choice, comment, text, name: who.name, role: who.role, site: who.site, parent: null, plus: {}, resolved: false, resolvedBy: ''
        });
      }
      delete ui.draft[q.id];
    });
    if (!ui.error) announce('Answer saved.');
  }

  function gateText(hidden, onPage) {
    if (onPage) return `${plural(hidden.length, 'note')} from others on this page will appear once you add yours, so they don’t steer what you write.`;
    const by = {};
    hidden.forEach((n) => { by[n.pageKey] = (by[n.pageKey] || 0) + 1; });
    return 'Others’ notes on a page appear once you add one there, so they don’t steer what you write: ' + Object.entries(by).map(([k, c]) => `${pageName(k)} (${c})`).join(', ') + '.';
  }
  // Seeing others' notes first: for a reviewer on a second computer or browser, or anyone who would rather. Kept in
  // this browser.
  function setShowOthers(on) {
    ui.showOthers = on;
    lsSet('aurora-notes-show-others', on ? '1' : null);
    render(true);
    announce(on ? 'Others’ notes are shown.' : 'Others’ notes are hidden until you add one on a page.');
  }
  function card(n, m) {
    const mine = n.uid === m.uid;
    const plusN = Object.keys(n.plus || {}).length, iPlus = !!(n.plus || {})[m.uid];
    const reps = m.replies(n.id);
    const where = [VIEW_NAMES[n.view] || n.view, n.pname, n.anchorLabel].filter(Boolean).join(' › ');
    // Its pin is on screen. Clicking the note finds the pin, or opens the page the note was written on: another
    // patient's page or check-in, or this one with the settings that show its part.
    const pinned = here(n) && !!findAnchor(n.anchor);
    const shownHere = pinned && sameSpot(n);
    const tool = (label, onclick, extra = {}) => h('button', { type: 'button', class: 'an-tool', onclick, ...extra }, label);
    return h('li', {
      class: 'an-card' + (ui.focus === n.id ? ' on' : '') + (n.resolved ? ' resolved' : '') + (mine ? ' mine' : ''), 'data-id': n.id,
      onclick: (e) => { if (!e.target.closest('button, textarea, input, select, label, a')) { if (shownHere) focusNote(n.id, true); else goTo(n); } }
    },
    h('div', { class: 'an-meta' }, h('span', { class: 'an-num', 'aria-hidden': 'true' }, String(m.num.get(n.id))),
      h('span', { class: 'an-who' }, whoIs(n)), h('span', { class: 'an-when' }, ago(n.createdAt))),
    h('div', { class: 'an-where' }, n.version === n.view ? where : `${where} (${n.version})`, pinned ? null : [' ', tool('Show', () => goTo(n), { class: 'an-tool an-inline' })]),
    n.kind ? h('div', { class: 'an-kind' }, kindName(n.kind)) : null,
    ui.edit === n.id ? editBox(n) : h('p', { class: 'an-text' }, n.text),
    n.resolved ? h('div', { class: 'an-where' }, `Resolved${n.resolvedBy ? ' by ' + n.resolvedBy : ''}`) : null,
    h('div', { class: 'an-tools' },
      tool(`+1${plusN ? ` (${plusN})` : ''}`, () => act(() => store.plus(n.id, !iPlus)), { 'aria-pressed': String(iPlus), class: 'an-tool' + (iPlus ? ' on' : ''), 'aria-label': `Plus one, ${plusN} so far` }),
      tool('Reply', () => { ui.reply = n.id; render(true); focusIn(`[data-id="${n.id}"] .an-reply textarea`); }),
      tool(n.resolved ? 'Reopen' : 'Resolve', () => act(() => store.update(n.id, { resolved: !n.resolved, resolvedBy: n.resolved ? '' : me().name || 'someone' }))),
      mine ? tool('Edit', () => { ui.edit = n.id; render(true); focusIn(`[data-id="${n.id}"] .an-edit textarea`); }) : null,
      mine && !reps.length ? tool('Delete', () => { if (confirm('Delete this note?')) act(() => store.remove(n.id)); }) : null),
    reps.length ? h('ul', { class: 'an-replies' }, reps.map((r) => h('li', {},
      h('div', { class: 'an-meta' }, h('span', { class: 'an-who' }, whoIs(r)), h('span', { class: 'an-when' }, ago(r.createdAt))),
      h('p', { class: 'an-text' }, r.text),
      r.uid === m.uid ? h('div', { class: 'an-tools' }, tool('Delete', () => { if (confirm('Delete this reply?')) act(() => store.remove(r.id)); })) : null))) : null,
    ui.reply === n.id ? replyBox(n) : null);
  }
  const focusIn = (sel) => setTimeout(() => { const el = panel.querySelector(sel); if (el) el.focus(); }, 0);
  function nameFields() {
    const name = h('input', { class: 'an-input', autocomplete: 'name', 'aria-label': 'Your name', placeholder: 'Your name', maxlength: 80 });
    const role = h('select', { class: 'an-input', 'aria-label': 'Your role' }, h('option', { value: '' }, 'Role (optional)'), ROLES.map((r) => h('option', { value: r }, r)));
    const site = siteSelect();
    return { name, role, site, el: h('div', { class: 'an-c-row' }, name, role, site) };
  }
  function siteSelect() {
    return h('select', { class: 'an-input an-site', 'aria-label': 'Your site' }, h('option', { value: '' }, 'Site (optional)'),
      SITES.map(([group, names]) => h('optgroup', { label: group }, names.map((s) => h('option', { value: s }, s)))), h('option', { value: 'Other' }, 'Other'));
  }
  function saveName(f) {
    const name = f.name.value.trim().slice(0, 80);
    if (!name) return false;
    lsSet('aurora-notes-name', name);
    lsSet('aurora-notes-role', f.role.value || null);
    lsSet('aurora-notes-site', f.site.value || null);
    return true;
  }
  function replyBox(n) {
    const f = me().name ? null : nameFields();
    const ta = h('textarea', { class: 'an-input', rows: 2, maxlength: 4000, 'aria-label': 'Reply', placeholder: 'Reply…' });
    const close = () => { ui.reply = null; render(true); };
    const send = () => {
      const t = ta.value.trim();
      if (!t) return ta.focus();
      if (f && !saveName(f)) return f.name.focus();
      const who = me();
      ui.reply = null;
      act(() => store.add({
        version: n.version, view: n.view, pid: n.pid || null, pname: n.pname || '', pageKey: n.pageKey, ctx: n.ctx || {}, commit: BUILD.commit, built: BUILD.built,
        anchor: n.anchor, anchorLabel: n.anchorLabel, x: null, y: null, kind: '', text: t.slice(0, 4000),
        name: who.name, role: who.role, site: who.site, parent: n.id, plus: {}, resolved: false, resolvedBy: ''
      }));
    };
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) send(); if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    return h('div', { class: 'an-reply' }, f ? f.el : null, ta,
      h('div', { class: 'an-row' }, h('button', { type: 'button', class: 'an-btn', onclick: send }, 'Reply'), h('button', { type: 'button', class: 'an-btn quiet', onclick: close }, 'Cancel')));
  }
  function editBox(n) {
    const ta = h('textarea', { class: 'an-input', rows: 3, maxlength: 4000, 'aria-label': 'Edit note' }, n.text);
    const close = () => { ui.edit = null; render(true); };
    const saveEdit = () => { const t = ta.value.trim(); if (!t) return ta.focus(); ui.edit = null; act(() => store.update(n.id, { text: t.slice(0, 4000) })); };
    ta.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) saveEdit(); if (e.key === 'Escape') { e.stopPropagation(); close(); } });
    return h('div', { class: 'an-edit' }, ta,
      h('div', { class: 'an-row' }, h('button', { type: 'button', class: 'an-btn', onclick: saveEdit }, 'Save'), h('button', { type: 'button', class: 'an-btn quiet', onclick: close }, 'Cancel')));
  }
  // Who you are, at the top of the panel: the form until there is a name, then one line with Change
  function identity() {
    const who = me();
    if (who.name && !ui.me) {
      const more = [who.role, who.site].filter(Boolean).join(', ');
      return h('div', { class: 'an-me' }, h('span', {}, 'You: ', h('strong', {}, who.name), more ? ` (${more})` : ''),
        h('button', { type: 'button', class: 'an-tool', onclick: () => { ui.me = true; render(true); focusIn('.an-me-form input'); } }, 'Change'));
    }
    const f = nameFields();
    f.name.value = who.name;
    f.role.value = who.role;
    f.site.value = who.site;
    const err = h('p', { class: 'an-err', role: 'alert' });
    const save = () => {
      if (!saveName(f)) { err.textContent = 'Type your name first.'; f.name.focus(); return; }
      ui.me = false;
      render(true);
      announce('Name saved.');
    };
    f.name.addEventListener('keydown', (e) => { if (e.key === 'Enter') save(); });
    return h('div', { class: 'an-me-form' },
      h('div', { class: 'an-c-title' }, who.name ? 'Your name, shown with your notes' : 'Add your name so others know who wrote each note'),
      f.el, err,
      h('div', { class: 'an-row' }, h('button', { type: 'button', class: 'an-btn', onclick: save }, 'Save'),
        who.name ? h('button', { type: 'button', class: 'an-btn quiet', onclick: () => { ui.me = false; render(true); } }, 'Cancel') : null));
  }

  /* ---------- Panel, adding, the note form ---------- */
  function setOpen(on) {
    ui.open = on;
    lsSet('aurora-notes-open', on ? '1' : null);
    document.body.classList.toggle('an-open', on);
    if (!on) { stopAdding(); closeComposer(); }
    render(true);
    if (on) schedule(); // pins follow the narrower page
  }
  function focusNote(id, scrollPage) {
    ui.focus = id;
    if (!ui.open) setOpen(true); else render(true);
    setTimeout(() => {
      const c = panel.querySelector(`[data-id="${id}"]`);
      if (c) c.scrollIntoView({ block: 'nearest' });
      const p = scrollPage && pins.querySelector('.an-pin.on');
      if (p) p.scrollIntoView({ block: 'center', behavior: 'smooth' });
    }, 0);
  }
  // Open the page, patient and settings the note was written on
  function goTo(n) {
    const c = n.ctx || {};
    const hp = new URLSearchParams({
      view: n.view, p: n.pid || page.pid, order: c.order || page.order, icons: c.icons === false ? '0' : '1',
      style: c.style || 'distinct', text: c.text || 'larger', clock: String(c.clock || 12)
    });
    if (c.drivers) hp.set('drivers', '1');
    if (n.view === 'checkin' && c.day) hp.set('d', c.day);
    if (n.view === 'handout' && c.lang) hp.set('lang', c.lang);
    hp.set('look', c.look || 'current');
    hp.set('hero', c.hero === false ? '0' : '1');
    hp.set('dates', c.dates === false ? '0' : '1'); // notes from before the switch saw visit dates
    if (c.line) hp.set('line', c.line);
    if (c.ho) hp.set('ho', c.ho);
    if (c.flagged) hp.set('flagged', c.flagged);
    if (c.tiers) hp.set('tiers', '1');
    if (c.sev === 'hidden') hp.set('sev', '0');
    if (c.empty) hp.set('empty', '1');
    if (c.lead === 'ai') hp.set('lead', 'ai');
    if (c.hom && c.hom !== 'phq') hp.set('hom', c.hom);
    if (c.sort) { hp.set('sort', c.sort.replace('-reversed', '')); if (c.sort.endsWith('-reversed')) hp.set('rev', '1'); }
    ui.focus = n.id;
    if (n.version !== VERSION && PAGE_FILES[n.version]) { location.href = `${PAGE_FILES[n.version]}${location.search}#${hp}&note=${n.id}`; return; }
    pendingScroll = n.id;
    if (!STATIC) location.hash = '#' + hp.toString();
    render(true);
  }
  function onAdd(e) {
    if (!store) return;
    if (ui.adding) return stopAdding();
    closeComposer();
    if (e.detail === 0) return openComposer(null, null); // from the keyboard: pick the part from the menu
    ui.adding = true;
    document.body.classList.add('an-adding');
    announce('Click the part of the page your note is about. Press Escape to cancel.');
    render(true);
  }
  function stopAdding() {
    if (!ui.adding) return;
    ui.adding = false;
    document.body.classList.remove('an-adding');
    hl.hidden = true;
    render(true);
  }
  // The notes' own interface, and on the mockups their review strip (the landing page's How to review is a part)
  const OURS = '.an-ui, .an-pins, .review-dock, .review-note' + (STATIC ? '' : ', .review');
  const ours = (t) => !!(t && t.closest && t.closest(OURS));
  // While adding, a click places the note instead of acting on the page; the review strip still works
  function intercept(e) {
    if (!ui.adding || ours(e.target)) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.type !== 'click') return;
    const sec = sectionOf(e.target);
    if (!sec) return;
    const r = sec.el.getBoundingClientRect();
    stopAdding();
    openComposer({ x: e.clientX, y: e.clientY }, { ...sec, x: clamp01((e.clientX - r.left) / (r.width || 1)), y: clamp01((e.clientY - r.top) / (r.height || 1)) });
  }
  function highlight(e) {
    if (!ui.adding || ours(e.target)) { hl.hidden = true; return; }
    const sec = sectionOf(e.target);
    if (!sec) return;
    const r = sec.el.getBoundingClientRect();
    Object.assign(hl.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    hlLabel.textContent = sec.label;
    hl.classList.toggle('below', r.top < 32);
    hl.hidden = false;
  }
  function closeComposer(back) {
    if (!composer) return;
    composer.remove();
    composer = null;
    if (back) { const b = panel.querySelector('.an-add'); if (b) b.focus(); }
  }
  function openComposer(at, sec) {
    const who = me(), parts = sectionsOnPage();
    const f = who.name ? null : nameFields();
    const partIn = h('select', { class: 'an-input', 'aria-label': 'Part of the page' },
      h('option', { value: 'page' }, 'Whole page'),
      parts.map((p) => h('option', { value: p.key, selected: !!sec && p.key === sec.key }, p.label)));
    if (sec && sec.key !== 'page' && !parts.some((p) => p.key === sec.key)) partIn.append(h('option', { value: sec.key, selected: true }, sec.label));
    const kinds = h('div', { class: 'an-kinds', role: 'radiogroup', 'aria-label': 'Kind of note (optional)' },
      KINDS.map(([k, l]) => h('label', { class: 'an-chip' }, h('input', { type: 'radio', name: 'an-kind', value: k }), ' ', l)));
    const text = h('textarea', { class: 'an-input an-textarea', rows: 4, maxlength: 4000, 'aria-label': 'Note', placeholder: 'What do you notice, like or suggest?' });
    const err = h('p', { class: 'an-err', role: 'alert' });
    const save = h('button', { type: 'button', class: 'an-btn' }, 'Save note');
    // Someone who gave a name before sites were asked for gets the chance here
    const askSite = !f && !who.site ? siteSelect() : null;
    composer = h('div', { class: 'an-composer an-ui', role: 'dialog', 'aria-label': 'New note' },
      h('div', { class: 'an-c-title' }, 'New note'),
      f ? f.el : h('p', { class: 'an-c-as' }, `As ${whoIs(who)}`),
      askSite ? h('label', { class: 'an-field' }, h('span', {}, 'Site'), askSite) : null,
      h('label', { class: 'an-field' }, h('span', {}, 'About'), partIn),
      kinds, text,
      h('p', { class: 'an-c-hint' }, (status.ok ? 'Everyone with the review link can read notes.' : 'Only you can see notes saved in this browser.') + ' Please leave out patient information.'),
      err,
      h('div', { class: 'an-row' }, save, h('button', { type: 'button', class: 'an-btn quiet', onclick: () => closeComposer(true) }, 'Cancel')));
    save.addEventListener('click', async () => {
      if (f && !saveName(f)) { err.textContent = 'Add your name so others know who wrote this note.'; f.name.focus(); return; }
      const body = text.value.trim();
      if (!body) { err.textContent = 'Write your note first.'; text.focus(); return; }
      const key = partIn.value, same = !!sec && key === sec.key;
      const part = key === 'page' ? { label: 'Whole page' } : parts.find((p) => p.key === key) || sec || { label: key };
      if (askSite && askSite.value) lsSet('aurora-notes-site', askSite.value);
      const mine = me();
      save.disabled = true;
      try {
        const id = await store.add({
          ...contextNow(), anchor: key, anchorLabel: part.label, x: same ? sec.x : 0.03, y: same ? sec.y : 0.1,
          kind: (composer.querySelector('input[name="an-kind"]:checked') || {}).value || '', text: body.slice(0, 4000),
          name: mine.name, role: mine.role, site: mine.site, parent: null, plus: {}, resolved: false, resolvedBy: ''
        });
        closeComposer();
        ui.focus = id;
        if (!ui.open) setOpen(true); else render(true);
        announce('Note saved.');
      } catch (e2) {
        save.disabled = false;
        err.textContent = `Couldn’t save: ${msg(e2)}`;
      }
    });
    text.addEventListener('keydown', (e) => { if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) save.click(); });
    document.body.append(composer);
    const w = composer.offsetWidth, ht = composer.offsetHeight;
    const right = innerWidth - (ui.open ? panel.offsetWidth : 0) - w - 16; // keep clear of the panel
    const x = at ? at.x + 14 : right;
    const y = at ? at.y + 14 : 88;
    composer.style.left = `${Math.max(16, Math.min(x, right))}px`;
    composer.style.top = `${Math.max(16, Math.min(y, innerHeight - ht - 16))}px`;
    (f ? f.name : text).focus();
  }

  /* ---------- CSV ---------- */
  function downloadCsv() {
    const m = model();
    const cell = (v) => {
      let s = v == null ? '' : String(v);
      if (/^[=+\-@]/.test(s)) s = "'" + s; // keep spreadsheets from running it as a formula
      return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
    };
    const iso = (ms) => (ms ? new Date(ms).toISOString().replace('T', ' ').slice(0, 16) : '');
    const head = ['id', 'created_utc', 'name', 'role', 'site', 'kind', 'text', 'reply_to', 'plus_ones', 'resolved', 'resolved_by', 'version', 'page', 'patient', 'part', 'x', 'y', 'order', 'list_sort', 'style', 'text_size', 'icons', 'clock', 'drivers_open', 'look', 'commit', 'built_utc', 'checkin_day', 'handout_language', 'handout_style', 'visit_dates', 'flagged_visits', 'caseload_empty', 'first_number', 'handout_chart', 'question', 'choice', 'greeting_line'];
    // Notes, their replies, and the answers to the questions you may see
    const rows = [...m.visible, ...m.visible.flatMap((n) => m.replies(n.id)), ...m.answersShown].sort(byTime).map((n) => {
      const c = n.ctx || {};
      return [n.id, iso(n.createdAt), n.name, n.role, n.site || '', n.kind, n.text, n.parent || '', Object.keys(n.plus || {}).length, n.resolved ? 'yes' : '', n.resolvedBy || '',
        n.version, VIEW_NAMES[n.view] || n.view, n.pname || n.pid || '', n.anchorLabel, n.x == null ? '' : n.x.toFixed(3), n.y == null ? '' : n.y.toFixed(3),
        c.order, c.sort || '', c.style, c.text, c.icons, c.clock, c.drivers, c.look || 'current', (n.commit || '').slice(0, 7), n.built || '', c.day || '', c.lang || '', c.ho || '', c.dates === false ? 'not known' : 'known', c.flagged || '', c.empty ? 'yes' : '', c.lead || '', c.hom || '', n.q || '', n.choice || '', c.line || ''];
    });
    const csv = [head, ...rows].map((r) => r.map(cell).join(',')).join('\r\n');
    const d = new Date(), pad = (v) => String(v).padStart(2, '0');
    const a = h('a', { href: URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv' })), download: `AURORA review notes ${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}.csv` });
    document.body.append(a);
    a.click();
    a.remove();
  }

  /* ---------- Updates: an open tab picks up a new build ---------- */
  // GitHub Pages stamps every file with the time of the last deploy (Last-Modified), so a page with an older stamp than
  // the server's came from an earlier build. The check runs every 5 minutes while the tab is in view, and whenever the
  // reviewer comes back to it. On their return the page reloads itself, since the address keeps the page, patient and
  // settings, unless they are partway through something a reload would lose; then, as while they're on the page, a
  // bar offers Reload. Nothing is checked when the page is opened from disk. MAINTAINING.md has the details.
  const LOADED = Date.parse(document.lastModified);
  const RELOAD_KEY = 'aurora-reload-target'; // the build a reload was for, so a reload that brings back the old page can't loop
  let newer = 0, lastCheck = 0, bar = null, barDismissed = false;
  const ssGet = (k) => { try { return sessionStorage.getItem(k); } catch (e) { return null; } };
  const ssSet = (k, v) => { try { if (v == null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) { /* blocked */ } };
  // Typing, dragging a pin, or partway through a note, reply, edit, answer or name; or, in v3, the handout's topics or wording,
  // or the site settings, which the mockup keeps in the state it passes on with dc:render
  function busy() {
    const a = document.activeElement;
    if (a && (/^(TEXTAREA|INPUT|SELECT)$/.test(a.tagName) || a.isContentEditable)) return true;
    if (composer || ui.adding || drag || ui.reply || ui.edit || ui.me || Object.keys(ui.draft).length) return true;
    return !!(page.hoEdit || (page.hoOff || []).length || Object.keys(page.hoText || {}).length || Object.keys(page.siteSet || {}).length || Object.keys(page.acctSet || {}).length || Object.values(page.ptAlerts || {}).some(Boolean)
      || Object.values(page.myNotes || {}).some((a) => a.length) || Object.values(page.noteDraft || {}).some((v) => (v || '').trim()) || Object.values(page.disc || {}).some((d) => d && d.said)
      || page.recOpen || Object.keys(page.safetyRec || {}).length || page.noteEdit);
  }
  async function checkForUpdate() {
    if (!/^https?:$/.test(location.protocol) || !LOADED || Date.now() - lastCheck < 60000) return;
    lastCheck = Date.now();
    try {
      const r = await fetch(location.href.split('#')[0], { method: 'HEAD', cache: 'no-store' });
      const stamp = Date.parse(r.headers.get('last-modified') || '');
      if (r.ok && stamp > LOADED + 1000) newer = Math.max(newer, stamp);
    } catch (e) { /* offline: the next check tries again */ }
  }
  // The page's own scripts are fetched fresh into the browser's cache first, so the reload can't pair the new page
  // with scripts kept from the old one
  async function reloadNow() {
    ssSet(RELOAD_KEY, String(newer));
    const own = [...document.querySelectorAll('script[src], link[rel="stylesheet"][href]')].map((el) => el.src || el.href)
      .filter((u) => { try { return new URL(u).origin === location.origin; } catch (e) { return false; } });
    await Promise.all([location.href.split('#')[0], ...own].map((u) => fetch(u, { cache: 'reload' }).catch(() => null)));
    location.reload();
  }
  function showBar() {
    if (bar) return;
    bar = h('div', { class: 'an-update an-ui', role: 'status' },
      h('span', {}, 'This page has been updated since you opened it. Saved notes stay when you reload.'),
      h('button', { type: 'button', class: 'an-btn', onclick: () => reloadNow() }, 'Reload'),
      h('button', { type: 'button', class: 'an-x', 'aria-label': 'Not now', onclick: () => { bar.remove(); bar = null; barDismissed = true; } }, '×'));
    document.body.append(bar);
  }
  async function updateCheck(returning) {
    await checkForUpdate();
    if (!newer) return;
    if (returning && !busy() && Number(ssGet(RELOAD_KEY) || 0) < newer) return reloadNow();
    if (returning || !barDismissed) { barDismissed = false; showBar(); }
  }
  function watchForUpdates() {
    if (Number(ssGet(RELOAD_KEY) || 0) <= LOADED + 1000) ssSet(RELOAD_KEY, null); // the reload brought the new build
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') updateCheck(true); });
    window.addEventListener('pageshow', (e) => { if (e.persisted) updateCheck(true); }); // back to a page the browser kept
    setInterval(() => { if (document.visibilityState === 'visible') updateCheck(false); }, 5 * 60 * 1000);
  }

  /* ---------- Styles: review scaffolding, in the review strip's colors ---------- */
  const CSS = `
.an-fab{position:fixed;right:16px;bottom:16px;z-index:60;display:flex;align-items:center;gap:8px;padding:10px 16px;font:600 15px/20px var(--font,system-ui,sans-serif);color:#4A3B12;background:repeating-linear-gradient(45deg,#F3EFE6,#F3EFE6 12px,#EFEAE0 12px,#EFEAE0 24px);border:1px dashed #A8986F;border-radius:999px;box-shadow:0 4px 14px rgba(0,0,0,.16);cursor:pointer}
.an-fab:focus-visible,.an-panel button:focus-visible,.an-composer button:focus-visible,.an-pin:focus-visible{outline:2px solid #0072B2;outline-offset:2px}
.an-fab-count{min-width:24px;padding:0 6px;border-radius:999px;background:#FFD54A;color:#4A3B12;text-align:center}
.an-fab-count[hidden],.an-panel[hidden],.an-hl[hidden]{display:none}
.an-fab.open{z-index:61}
@media screen and (min-width:1100px){body.an-open{padding-right:23rem}}
/* On narrow screens the Notes button sits over a dialog's bottom right, where the mockups' dialogs keep their buttons,
   so dialogs stop above it (selectors outrank the pages' own .modal-bg and .modal rules) */
@media screen and (max-width:800px){body .modal-bg{padding-bottom:72px}.modal-bg .modal{max-height:calc(100vh - 96px);max-height:calc(100dvh - 96px)}}
.an-panel{position:fixed;top:0;right:0;bottom:0;z-index:60;display:flex;flex-direction:column;width:min(23rem,100vw);background:#FBF8F1;border-left:1px dashed #A8986F;box-shadow:-8px 0 24px rgba(0,0,0,.10);font:400 15px/21px var(--font,system-ui,sans-serif);color:#1F2A33}
.an-head{display:flex;align-items:flex-start;gap:8px;padding:12px 16px;background:repeating-linear-gradient(45deg,#F3EFE6,#F3EFE6 12px,#EFEAE0 12px,#EFEAE0 24px);border-bottom:1px dashed #A8986F}
.an-title{font-size:17px;line-height:24px;font-weight:600}
.an-sub{color:#7A6A45}
.an-x{margin-left:auto;width:32px;height:32px;font:400 24px/1 var(--font,system-ui,sans-serif);color:#4A3B12;background:transparent;border:0;border-radius:6px;cursor:pointer}
.an-x:hover{background:rgba(0,0,0,.06)}
.an-body{flex:1;overflow:auto;padding:12px 16px}
.an-foot{display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:6px;min-height:74px;padding:10px 16px 12px;border-top:1px dashed #C9BFA8}
.an-status{margin:0 0 10px;color:#4C6272}
.an-status.warn{color:#9C4400}
.an-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin-bottom:8px}
.an-btn{font:600 15px/20px var(--font,system-ui,sans-serif);padding:7px 14px;color:#fff;background:#6B5A2E;border:0;border-radius:6px;cursor:pointer}
.an-btn:hover{background:#574820}
.an-btn.quiet{color:#4A3B12;background:transparent}
.an-btn.quiet:hover{background:rgba(0,0,0,.06)}
.an-btn.on{background:#9C4400}
.an-btn:disabled{opacity:.6;cursor:default}
.an-seg{display:inline-flex;border:1px solid #C9BFA8;border-radius:6px;overflow:hidden;background:#fff}
.an-seg button{font:600 15px/20px var(--font,system-ui,sans-serif);padding:6px 10px;color:#5B6B78;background:transparent;border:0;border-right:1px solid #E3E7EA;cursor:pointer}
.an-seg button:last-child{border-right:0}
.an-seg button.on{color:#1F2A33;background:#EDE5D2}
.an-intro{margin:0 0 10px;color:#1F2A33}
.an-hint{margin:0 0 10px;padding:8px 10px;color:#4A3B12;background:#FFF1B8;border-radius:6px}
.an-gate{margin:0 0 10px;padding:8px 10px;color:#4A3B12;background:#F1EBDD;border-radius:6px}
.an-empty{color:#5B6B78}
.an-list{list-style:none;margin:0;padding:0}
.an-subhead{margin:14px 0 4px;font-weight:600;color:#7A6A45}
.an-card{margin:0 0 10px;padding:10px 12px;background:#FFF8D6;border:1px solid #E8D896;border-radius:6px;box-shadow:0 1px 2px rgba(0,0,0,.06);cursor:pointer}
.an-card.on{border-color:#B8860B;box-shadow:0 0 0 2px #E7C35A}
.an-card.resolved{background:#F4F1E8}
.an-meta{display:flex;align-items:baseline;gap:8px;color:#5B6B78}
.an-num{display:inline-grid;place-items:center;min-width:24px;height:24px;padding:0 4px;border-radius:4px;background:#FFD54A;color:#4A3B12;font-weight:600}
.an-who{font-weight:600;color:#1F2A33}
.an-when{margin-left:auto;white-space:nowrap}
.an-where{margin-top:2px;color:#5B6B78}
.an-kind{margin-top:4px;font-weight:600;color:#7A6A45}
.an-text{margin:4px 0 0;white-space:pre-wrap;overflow-wrap:anywhere}
.an-tools{display:flex;flex-wrap:wrap;gap:2px 14px;margin-top:6px}
.an-tool{font:400 15px/21px var(--font,system-ui,sans-serif);padding:2px 0;color:#0072B2;background:transparent;border:0;cursor:pointer}
.an-tool:hover{text-decoration:underline}
.an-tool.on{font-weight:600}
.an-inline{padding:0;margin-left:4px}
.an-replies{list-style:none;margin:8px 0 0;padding:0 0 0 12px;border-left:2px solid #E8D896}
.an-replies li{margin-top:6px}
.an-reply,.an-edit{margin-top:8px}
.an-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:6px}
.an-me{display:flex;align-items:baseline;gap:10px;margin:0 0 10px;color:#4C6272}
.an-me strong{color:#1F2A33;font-weight:600}
.an-me-form{margin:0 0 12px;padding:10px 12px;background:#FFF1B8;border-radius:6px}
.an-me-form .an-c-row{margin-bottom:0}
.an-check{display:flex;align-items:center;gap:6px;color:#4C6272}
.an-input{box-sizing:border-box;width:100%;font:400 15px/21px var(--font,system-ui,sans-serif);color:#1F2A33;padding:6px 8px;background:#fff;border:1px solid #C9BFA8;border-radius:6px}
.an-input:focus{outline:2px solid #0072B2;outline-offset:0}
.an-textarea{resize:vertical}
.an-c-row{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:8px}
.an-c-row .an-site{grid-column:1/-1}
.an-composer{position:fixed;z-index:70;box-sizing:border-box;width:min(23rem,calc(100vw - 32px));padding:12px 14px;background:#FFF8D6;border:1px solid #E0CC7A;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.22);font:400 15px/21px var(--font,system-ui,sans-serif);color:#1F2A33}
.an-c-title{margin-bottom:6px;font-weight:600}
.an-c-as{margin:0 0 8px;color:#5B6B78}
.an-field{display:grid;grid-template-columns:auto 1fr;align-items:center;gap:8px;margin-bottom:8px}
.an-kinds{display:flex;flex-wrap:wrap;gap:5px;margin-bottom:8px}
.an-chip{position:relative;display:inline-flex;align-items:center;gap:4px;padding:2px 10px;background:#fff;border:1px solid #C9BFA8;border-radius:999px;cursor:pointer}
.an-chip input{position:absolute;width:1px;height:1px;margin:0;opacity:0}
.an-chip:has(input:checked){background:#FFE38A;border-color:#B8860B;font-weight:600}
.an-chip:has(input:focus-visible){outline:2px solid #0072B2;outline-offset:2px}
.an-c-hint{margin:6px 0 0;color:#5B6B78}
.an-err{margin:6px 0 0;color:#9C4400}
.an-dialog{box-sizing:border-box;width:min(26rem,calc(100vw - 32px));padding:14px 16px;background:#FFF8D6;border:1px solid #E0CC7A;border-radius:6px;box-shadow:0 10px 30px rgba(0,0,0,.22);font:400 15px/21px var(--font,system-ui,sans-serif);color:#1F2A33}
.an-dialog::backdrop{background:rgba(31,42,51,.35)}
.an-dialog .an-input{margin:2px 0 8px}
.an-dialog button:focus-visible{outline:2px solid #0072B2;outline-offset:2px}
.an-err:empty{display:none}
.an-tabs{display:flex;margin:0 0 10px}
.an-tabs button{flex:1}
.an-q{margin:0 0 12px;padding:10px 12px;background:#fff;border:1px solid #E3D9C2;border-radius:6px}
.an-q-title{font-weight:600}
.an-opts{display:flex;flex-direction:column;gap:4px;margin:8px 0}
.an-opt{display:flex;align-items:flex-start;gap:8px;cursor:pointer}
.an-opt input{flex:none;margin:3px 0 0}
.an-saved,.an-q-gate{color:#5B6B78}
.an-q-gate{margin:8px 0 0}
.an-tally{margin-top:10px;padding-top:8px;border-top:1px dashed #E3D9C2}
.an-tally-head{font-weight:600;color:#7A6A45}
.an-counts,.an-others{list-style:none;margin:4px 0 0;padding:0}
.an-counts li{display:flex;justify-content:space-between;gap:12px}
.an-count{font-weight:600;font-variant-numeric:tabular-nums}
.an-others li{margin-top:6px;color:#4C6272}
.an-pins{position:absolute;top:0;left:0;width:100%;height:0;z-index:55}
.an-pin{position:absolute;transform:translate(-50%,-50%) rotate(-3deg);display:grid;place-items:center;min-width:28px;height:28px;padding:0 4px;font:700 15px/1 var(--font,system-ui,sans-serif);color:#4A3B12;background:#FFD54A;border:1px solid #C9A227;border-radius:3px 3px 3px 10px;box-shadow:0 3px 8px rgba(0,0,0,.25);cursor:grab;touch-action:none}
.an-pin:hover,.an-pin.on{background:#FFC107;box-shadow:0 0 0 3px rgba(184,134,11,.45),0 3px 8px rgba(0,0,0,.25)}
.an-pin.dragging{cursor:grabbing;box-shadow:0 0 0 3px rgba(184,134,11,.45),0 8px 18px rgba(0,0,0,.3)}
.an-pin.resolved,.an-tail.resolved{opacity:.55}
.an-tail{position:absolute;height:0;margin-top:-1px;border-top:2px dashed #B8860B;transform-origin:0 50%;pointer-events:none}
.an-tail::before{content:'';position:absolute;left:-5px;top:-6px;width:8px;height:8px;border-radius:50%;background:#FFD54A;border:1px solid #B8860B}
.an-tail.on{border-top-style:solid}
.an-tail[hidden]{display:none}
.an-hl{position:fixed;z-index:58;box-sizing:border-box;pointer-events:none;border:2px dashed #B8860B;border-radius:6px;background:rgba(255,213,74,.14)}
.an-hl-label{position:absolute;left:-2px;bottom:100%;margin-bottom:4px;padding:2px 8px;font:600 15px/21px var(--font,system-ui,sans-serif);color:#fff;background:#4A3B12;border-radius:4px;white-space:nowrap}
.an-hl.below .an-hl-label{top:100%;bottom:auto;margin:4px 0 0}
.an-adding #dc-root,.an-adding #dc-root *,.an-adding.an-static :not(.an-ui,.an-ui *){cursor:crosshair!important}
.an-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.an-update{position:fixed;left:16px;bottom:16px;z-index:62;box-sizing:border-box;display:flex;align-items:center;gap:10px;max-width:min(36rem,calc(100vw - 32px));padding:8px 8px 8px 14px;font:400 15px/21px var(--font,system-ui,sans-serif);color:#1F2A33;background:repeating-linear-gradient(45deg,#F3EFE6,#F3EFE6 12px,#EFEAE0 12px,#EFEAE0 24px);border:1px dashed #A8986F;border-radius:8px;box-shadow:0 4px 14px rgba(0,0,0,.16)}
.an-update .an-btn,.an-update .an-x{flex:none}
.an-update button:focus-visible{outline:2px solid #0072B2;outline-offset:2px}
@media (max-width:640px){.an-update{right:16px;bottom:72px}}
@media print{.an-fab,.an-panel,.an-pins,.an-composer,.an-hl,.an-sr,.an-update{display:none!important}body.an-open{padding-right:0!important}}
`;

  /* ---------- Start ---------- */
  function init() {
    document.head.append(h('style', { id: 'an-style' }, CSS));
    document.body.append(pins, hl, fab, panel, live);
    if (STATIC) document.body.classList.add('an-static');
    const hq = new URLSearchParams(location.hash.slice(1));
    if (hq.get('note')) { ui.focus = hq.get('note'); ui.open = true; pendingScroll = ui.focus; }
    document.body.classList.toggle('an-open', ui.open);
    ['pointerdown', 'mousedown', 'mouseup', 'pointerup', 'click', 'dblclick', 'mouseover', 'mouseout'].forEach((t) => window.addEventListener(t, intercept, true));
    window.addEventListener('mousemove', highlight, true);
    window.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (composer) { e.stopPropagation(); closeComposer(true); } else if (ui.adding) { e.stopPropagation(); stopAdding(); }
    }, true);
    panel.addEventListener('focusout', () => setTimeout(() => { if (pendingPanel && !typing()) render(true); }, 150));
    window.addEventListener('resize', schedule);
    if (window.ResizeObserver) new ResizeObserver(schedule).observe(document.body);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
    setInterval(() => { if (ui.open) schedule(); }, 30000); // "5 min ago" stays current
    render(true);
    connect();
    watchForUpdates();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
