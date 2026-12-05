/* DOM integration checks; run with React from this checkout plus jsdom/esbuild in the QA environment.
 * No browser automation, live account, or OpenAI request is used.
 */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const fs = require('node:fs/promises');
const os = require('node:os');
const { pathToFileURL } = require('node:url');
const project = path.resolve(__dirname, '..');
const requireProject = createRequire(path.join(project, 'package.json'));
function qaDependency(name) {
  for (const directory of [project, process.env.LEARN_FRENCH_QA_ROOT, path.resolve(project, '../ui-verification'), path.resolve(project, '../Habit-Money-Tracker')].filter(Boolean)) {
    try { return createRequire(path.join(directory, 'package.json'))(name); } catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
  }
  throw new Error(`QA dependency missing: ${name}`);
}

async function main() {
  const { JSDOM } = qaDependency('jsdom');
  const { build } = qaDependency('esbuild');
  const temporary = await fs.mkdtemp(path.join(path.dirname(project), 'learn-french-ui-qa-'));
  const bundle = path.join(temporary, 'components.cjs');
  await build({
    stdin: { contents: `export {default as CardsView} from './components/CardsView.jsx'; export {default as SettingsSheet} from './components/SettingsSheet.jsx'; export {default as CoachSheet} from './components/CoachSheet.jsx'; export {default as Home} from './app/page.jsx'; export {Recorder} from './components/ui.jsx'; export {default as useSpeech} from './components/useSpeech.js';`, resolveDir: project, loader: 'jsx' },
    outfile: bundle, bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', loader: { '.css': 'empty' }, logLevel: 'warning',
    plugins: [{ name: 'same-react', setup(builder) { builder.onResolve({ filter: /^(react|react-dom)(\/.*)?$/ }, args => ({ path: requireProject.resolve(args.path), external: true })); } }],
  });
  const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', { url: 'https://learn-french.test/', pretendToBeVisual: true });
  const { window } = dom;
  for (const name of ['window', 'document', 'navigator', 'location', 'localStorage', 'sessionStorage', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'HTMLSelectElement', 'HTMLDialogElement', 'Element', 'Event', 'MouseEvent', 'Node']) {
    Object.defineProperty(globalThis, name, { configurable: true, writable: true, value: name === 'window' ? window : window[name] });
  }
  window.scrollTo = () => {};
  window.Element.prototype.scrollIntoView = () => {};
  globalThis.requestAnimationFrame = callback => setTimeout(() => callback(Date.now()), 1);
  globalThis.cancelAnimationFrame = clearTimeout;
  if (!window.HTMLDialogElement.prototype.showModal) window.HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  if (!window.HTMLDialogElement.prototype.close) window.HTMLDialogElement.prototype.close = function () { this.open = false; };
  const speechSynth = { getVoices: () => [], addEventListener() {}, removeEventListener() {}, cancel() {}, speak() {} };
  window.speechSynthesis = speechSynth;
  let copiedPrompt = '';
  Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { async writeText(text) { copiedPrompt = text; } } });
  let blobId = 0;
  const revoked = [], blobs = new Map();
  URL.createObjectURL = blob => { const id = `blob:learn-french-${++blobId}`; blobs.set(id, blob); return id; };
  URL.revokeObjectURL = id => { revoked.push(id); blobs.delete(id); };
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const React = requireProject('react');
  const { act } = React;
  const { createRoot } = requireProject('react-dom/client');
  const { CardsView, SettingsSheet, CoachSheet, Home, Recorder, useSpeech } = require(bundle);
  const engine = await import(pathToFileURL(path.join(project, 'lib/learning.mjs')).href);
  const { LESSONS } = await import(pathToFileURL(path.join(project, 'lib/lessons.mjs')).href);
  const sampleLesson = LESSONS.find(lesson => lesson.level === 'A2');
  const diagnostics = [], originalError = console.error;
  console.error = (...args) => { diagnostics.push(args.map(String).join(' ')); originalError(...args); };
  let root, currentState, notices = [], acceptedLesson = null, savedPhrase = null, fetchCalls = [], groups = 0;
  let fetchHandler = async url => String(url) === '/api/coach/status' ? Response.json({ available: false }) : Promise.reject(new Error(`Unexpected network call: ${url}`));
  globalThis.fetch = async (...args) => { fetchCalls.push(args); return fetchHandler(...args); };
  const speech = { stop() {}, speak() {}, playing: null, voices: [], voiceURI: '', setVoiceURI() {}, error: '' };
  const initial = () => { const state = engine.createInitialState(engine.dayKey()); state.profile.onboarded = true; return state; };
  const card = fields => engine.createCard({ id: 'saved-card', front: 'Je voudrais un café.', back: 'أود قهوة.', dueAt: 0, ...fields });
  const step = fn => act(async () => { await fn(); await new Promise(resolve => setTimeout(resolve, 5)); });
  const button = (text, scope = document) => [...scope.querySelectorAll('button')].find(element => element.textContent.trim() === text || element.querySelector('span')?.textContent.trim() === text);
  const labelButton = label => document.querySelector(`button[aria-label="${label}"]`);
  const click = element => { assert.ok(element, 'Expected control exists'); return step(() => element.click()); };
  const value = async (element, text) => {
    assert.ok(element, 'Expected field exists');
    const prototype = element.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : element.tagName === 'SELECT' ? window.HTMLSelectElement.prototype : window.HTMLInputElement.prototype;
    await step(() => { Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, text); element.dispatchEvent(new window.Event(element.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true })); });
  };
  const upload = async (text, fileInput = document.querySelector('input[type=file]')) => {
    assert.ok(fileInput, 'Backup picker exists');
    const file = { name: 'backup.json', type: 'application/json', size: Buffer.byteLength(text), async text() { return text; } };
    Object.defineProperty(fileInput, 'files', { configurable: true, value: [file] });
    await step(() => fileInput.dispatchEvent(new window.Event('change', { bubbles: true })));
  };
  function Harness({ type, start = initial(), context = {}, fixedNow } = {}) {
    const [state, setState] = React.useState(start), [notice, setNotice] = React.useState(null), [closed, setClosed] = React.useState(false);
    currentState = state;
    const toast = (message, action, actionLabel) => { notices.push({ message, action, actionLabel }); setNotice({ message, action, actionLabel }); };
    const common = { state, setState, toast, speech, onClose: () => setClosed(true) };
    let component = null;
    if (!closed) {
      if (type === 'cards') component = React.createElement(CardsView, { ...common, now: fixedNow ?? Date.now(), onCoach() {} });
      if (type === 'settings') component = React.createElement(SettingsSheet, { ...common, onCoach() {} });
      if (type === 'coach') component = React.createElement(CoachSheet, { ...common, context, onLesson: lesson => { acceptedLesson = lesson; }, onSavePhrase: phrase => { savedPhrase = phrase; } });
    }
    return React.createElement(React.Fragment, null, component, notice?.action && React.createElement('button', { onClick: () => { notice.action(); setNotice(null); }, 'data-testid': 'undo' }, notice.actionLabel || 'Annuler'));
  }
  async function mount(element) {
    if (root) await act(async () => root.unmount());
    notices = []; acceptedLesson = null; savedPhrase = null; fetchCalls = [];
    root = createRoot(document.querySelector('#root'));
    await step(() => root.render(element));
  }
  const pass = message => { groups += 1; process.stdout.write(`PASS ${message}\n`); };
  try {
    await mount(React.createElement(Harness, { type: 'cards' }));
    await click(button('Ajouter'));
    assert.equal(document.querySelector('dialog').open, true);
    assert.equal(document.activeElement.tagName, 'H2');
    assert.equal(document.body.style.overflow, 'hidden');
    let fields = document.querySelectorAll('dialog textarea');
    await value(fields[0], 'Je voudrais réserver une table.');
    await value(fields[1], 'أود حجز طاولة.');
    await click(button('Enregistrer la carte'));
    assert.equal(currentState.cards.length, 1);
    assert.equal(currentState.cards[0].front, 'Je voudrais réserver une table.');
    assert.equal(document.querySelector('dialog'), null);
    const savedId = currentState.cards[0].id;
    await click(button('Modifier'));
    await value(document.querySelector('dialog textarea'), 'Je voudrais réserver pour deux personnes.');
    await click(button('Enregistrer la carte'));
    assert.equal(currentState.cards[0].id, savedId);
    assert.equal(currentState.cards[0].front, 'Je voudrais réserver pour deux personnes.');
    const beforeDelete = structuredClone(currentState.cards[0]);
    await click(labelButton('Supprimer cette carte'));
    await click(button('Supprimer la carte'));
    assert.equal(currentState.cards.length, 0);
    await click(document.querySelector('[data-testid=undo]'));
    assert.deepEqual(currentState.cards[0], beforeDelete);
    pass('Card add/edit/delete/undo preserves ID, contents and an accessible keyboard-free sheet opening');

    let state = initial(); state.cards = [card({ reviews: 7, interval: 21, notes: 'Contexte conservé' })];
    await mount(React.createElement(Harness, { type: 'cards', start: state }));
    assert.equal(button('Bien'), undefined);
    await click(button('Voir la réponse'));
    assert.ok(document.querySelector('.answer').textContent.includes('أود قهوة.'));
    await step(() => { button('À revoir').click(); button('À revoir')?.click(); });
    assert.equal(currentState.cards[0].reviews, 8);
    assert.equal(currentState.events.length, 1);
    assert.equal(currentState.cards[0].notes, 'Contexte conservé');
    assert.ok(currentState.cards[0].dueAt >= Date.now() + 599_000);
    pass('Reveal gates ratings, a double tap logs one review, and Again waits ten minutes');

    state = initial(); state.cards = [card()];
    await mount(React.createElement(Harness, { type: 'cards', start: state }));
    await value(document.querySelector('.card-controls select'), 'produce');
    assert.equal(document.querySelector('.flashcard .front').textContent, 'أود قهوة.');
    assert.equal(document.querySelector('.answer'), null);
    await click(button('Voir la réponse'));
    assert.ok(document.querySelector('.answer').textContent.includes('Je voudrais un café.'));
    pass('Production direction hides French until recall reveal');

    await mount(React.createElement(Harness, { type: 'cards', fixedNow: Date.now() - 10_000 }));
    await click(button('Commencer avec 5 expressions'));
    assert.equal(currentState.cards.length, 5);
    assert.ok(document.querySelector('.flashcard'), 'New cards should be available immediately even with the parent timer ten seconds old');
    pass('Starter cards enter the due queue immediately');

    state = initial(); state.profile.level = 'B1'; state.cards = [card()]; state.journal = [{ id: 'journal', text: 'Mon récit' }];
    state = engine.addActivity(state, 'input', { id: 'done', date: engine.dayKey(), minutes: 12 });
    await mount(React.createElement(Harness, { type: 'settings', start: state }));
    await upload(JSON.stringify([card(), card({ id: 'new', front: 'À demain !', back: 'إلى الغد!' })]));
    await click(button('Ajouter les cartes'));
    assert.equal(currentState.cards.length, 2);
    assert.equal(currentState.profile.level, 'B1');
    assert.equal(currentState.events.length, 1);
    assert.equal(currentState.journal[0].text, 'Mon récit');
    pass('Legacy import deduplicates cards and preserves preferences, history and journal');

    const backup = initial(); backup.profile.level = 'C1'; backup.cards = [card({ id: 'restored', front: 'Je suis partagé.', back: 'أنا متردد.' })];
    await upload(JSON.stringify({ application: 'Learn French', version: 2, state: backup }));
    await click([...document.querySelectorAll('.notice input[type=checkbox]')][0]);
    const beforeRestore = structuredClone(currentState);
    await click(button('Restaurer cette sauvegarde'));
    assert.equal(currentState.profile.level, 'C1');
    assert.equal(currentState.cards[0].id, 'restored');
    assert.deepEqual(JSON.parse(localStorage.getItem('learn-french-before-restore')), beforeRestore);
    pass('Full restore requires explicit selection and saves the previous state before replacement');

    await mount(React.createElement(Harness, { type: 'settings', start: state }));
    await upload(JSON.stringify({ version: 2, state: backup }));
    await click([...document.querySelectorAll('.notice input[type=checkbox]')][0]);
    const originalSet = window.Storage.prototype.setItem;
    window.Storage.prototype.setItem = function (key, item) { if (key === 'learn-french-before-restore') throw new window.DOMException('Full', 'QuotaExceededError'); return originalSet.call(this, key, item); };
    await click(button('Restaurer cette sauvegarde'));
    assert.equal(currentState.profile.level, 'B1');
    assert.match(document.querySelector('[role=alert]').textContent, /conserver une copie/);
    window.Storage.prototype.setItem = originalSet;
    await upload('{broken');
    assert.equal(currentState.cards.length, 1);
    assert.match(document.querySelector('[role=alert]').textContent, /JSON valide/);
    pass('Failed pre-restore backup or malformed import cannot replace current data');

    fetchHandler = async url => { assert.equal(url, '/api/coach/status'); return Response.json({ available: false }); };
    await mount(React.createElement(Harness, { type: 'coach' }));
    assert.equal(button('Créer ma séance'), undefined);
    await click(button('Copier la consigne'));
    assert.match(copiedPrompt, /400 jours/); assert.match(copiedPrompt, /Shadowing/);
    assert.equal(document.querySelector('a[href="https://chatgpt.com/"]').target, '_blank');
    await value(document.querySelector('details textarea'), `\`\`\`json\n${JSON.stringify(sampleLesson)}\n\`\`\``);
    await click(button('Ajouter ma séance'));
    assert.equal(acceptedLesson.id, sampleLesson.id);
    pass('Unconfigured coach has a real prompt bridge and validates imported ChatGPT lessons');

    sessionStorage.setItem('learn-french-coach-access', 'unit-test-owner-code-at-least-24-characters');
    let fulfill;
    fetchHandler = async (url, options) => {
      if (url === '/api/coach/status') return Response.json({ available: true });
      assert.equal(url, '/api/coach');
      assert.equal(JSON.parse(options.body).text, 'Ça me va.');
      return new Promise(resolve => { fulfill = resolve; });
    };
    await mount(React.createElement(Harness, { type: 'coach', context: { mode: 'explain', text: 'Ça me va.' } }));
    assert.equal(fetchCalls.length, 1);
    await click(button('Comprendre cette phrase'));
    const phraseInput = document.querySelector('textarea[lang=fr]');
    assert.ok(phraseInput.disabled || phraseInput.readOnly, 'Prevent edited text from being mismatched with an in-flight explanation');
    await step(() => fulfill(Response.json({ type: 'explanation', lesson: null, feedback: null, explanation: { meaningAr: 'هذا يناسبني.', simpleFrench: 'Cela me convient.', example: 'Vendredi ? Ça me va.' } })));
    await click(button('Créer une carte'));
    assert.equal(savedPhrase.fr, 'Ça me va.');
    assert.equal(savedPhrase.ar, 'هذا يناسبني.');
    pass('Integrated coach waits for explicit submission and keeps explanation tied to its requested phrase');

    fetchHandler = async url => url === '/api/coach/status' ? Response.json({ available: true }) : Response.json({ error: { message: 'Attendez une minute.' } }, { status: 429 });
    await mount(React.createElement(Harness, { type: 'coach', context: { mode: 'feedback', text: 'Hier je vais au marché.' } }));
    await click(button('Obtenir un retour'));
    assert.match(document.querySelector('[role=alert]').textContent, /Attendez une minute/);
    assert.equal(savedPhrase, null);
    assert.equal(button('Obtenir un retour').disabled, false);
    pass('Coach API failures retain the draft and offer a usable retry');

    localStorage.clear(); sessionStorage.clear();
    const legacy = JSON.stringify([{ id: 'old-card', front: 'Bonjour, comment allez-vous ?', back: 'مرحبًا، كيف حالك؟', reviews: 4, interval: 7, dueAt: 0 }]);
    localStorage.setItem(engine.LEGACY_KEY, legacy);
    fetchHandler = async url => { if (url === '/api/coach/status') return Response.json({ available: false }); throw new Error('Unexpected request'); };
    await mount(React.createElement(Home));
    assert.equal(localStorage.getItem(engine.LEGACY_KEY), legacy);
    let persisted = JSON.parse(localStorage.getItem(engine.STORAGE_KEY));
    assert.equal(persisted.cards[0].id, 'old-card');
    assert.equal(persisted.cards[0].reviews, 4);
    await click(labelButton('Fermer'));
    await click(button('Mes cartes'));
    assert.match(document.querySelector('.flashcard .front').textContent, /Bonjour/);
    await click(button('Voir la réponse'));
    await click(button('Bien'));
    persisted = JSON.parse(localStorage.getItem(engine.STORAGE_KEY));
    assert.equal(persisted.cards[0].reviews, 5);
    assert.equal(persisted.events.length, 1);
    assert.equal(localStorage.getItem(engine.LEGACY_KEY), legacy);
    pass('Real root page migrates legacy cards, persists new reviews and never edits the original key');

    await act(async () => root.unmount()); root = null;
    localStorage.clear(); localStorage.setItem(engine.STORAGE_KEY, '{broken'); localStorage.setItem(engine.LEGACY_KEY, legacy);
    await mount(React.createElement(Home));
    const recoveryKey = Object.keys(localStorage).find(key => key.startsWith('learn-french-recovery-'));
    assert.ok(recoveryKey);
    assert.equal(localStorage.getItem(recoveryKey), '{broken');
    assert.equal(JSON.parse(localStorage.getItem(engine.STORAGE_KEY)).cards[0].id, 'old-card');
    assert.match(document.querySelector('[role=alert]').textContent, /récupérées/);
    pass('Root recovery preserves unreadable original data before writing the recovered state');

    await act(async () => root.unmount()); root = null;
    localStorage.clear(); localStorage.setItem(engine.STORAGE_KEY, JSON.stringify(initial()));
    await mount(React.createElement(Home));
    await click(button('Pratiquer avec ChatGPT'));
    await value(document.querySelector('details textarea'), JSON.stringify(sampleLesson));
    await click(button('Ajouter ma séance'));
    persisted = JSON.parse(localStorage.getItem(engine.STORAGE_KEY));
    assert.equal(persisted.sessions.length, 1);
    assert.equal(persisted.sessions[0].kind, 'custom-lesson');
    assert.match(persisted.sessions[0].lesson.id, /^custom-/);
    assert.equal(persisted.sessions[0].lesson.title, sampleLesson.title);
    assert.deepEqual(engine.validateImport(persisted).state.sessions[0].lesson, persisted.sessions[0].lesson);
    await mount(React.createElement(Home));
    await click(button('Programme'));
    assert.ok(labelButton('Reprendre ' + sampleLesson.title));
    pass('Root ChatGPT lesson import saves the complete lesson and restores it after a fresh mount');

    await act(async () => root.unmount()); root = null;
    localStorage.clear(); localStorage.setItem(engine.STORAGE_KEY, JSON.stringify(initial()));
    await mount(React.createElement(Home));
    const savedSet = window.Storage.prototype.setItem;
    window.Storage.prototype.setItem = function (key, text) { if (key === engine.STORAGE_KEY) throw new window.DOMException('Full', 'QuotaExceededError'); return savedSet.call(this, key, text); };
    await click(labelButton('Afficher ou masquer l’aide en arabe'));
    assert.equal(labelButton('Afficher ou masquer l’aide en arabe').getAttribute('aria-pressed'), 'false');
    await step(() => window.dispatchEvent(new window.StorageEvent('storage', { key: engine.STORAGE_KEY, newValue: JSON.stringify(initial()) })));
    assert.equal(labelButton('Afficher ou masquer l’aide en arabe').getAttribute('aria-pressed'), 'false');
    assert.match(document.querySelector('[role=alert]').textContent, /sauvegardée/);
    window.Storage.prototype.setItem = savedSet;
    pass('A cross-tab update cannot overwrite a change whose local persistence failed');

    const recorders = [], stoppedTracks = [], recordings = [];
    let recordingPayload = 'sample-audio';
    const media = () => ({ getTracks: () => [{ stop() { stoppedTracks.push(true); } }] });
    class FakeMediaRecorder {
      static isTypeSupported(type) { return type === 'audio/mp4'; }
      constructor(stream, options = {}) { this.stream = stream; this.mimeType = options.mimeType || 'audio/mp4'; this.state = 'inactive'; recorders.push(this); }
      start() { this.state = 'recording'; }
      stop() { if (this.state !== 'recording') return; this.state = 'inactive'; const payload = recordingPayload; queueMicrotask(() => { this.ondataavailable?.({ data: new Blob(payload ? [payload] : [], { type: this.mimeType }) }); this.onstop?.(); }); }
    }
    globalThis.MediaRecorder = window.MediaRecorder = FakeMediaRecorder;
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { async getUserMedia() { return media(); } } });
    await mount(React.createElement(Recorder, { onRecorded: value => recordings.push(value) }));
    await click(button('M’enregistrer'));
    assert.equal(recorders.at(-1).state, 'recording');
    await click(document.querySelector('.recorder button'));
    const originalRecording = document.querySelector('audio').getAttribute('src');
    assert.equal(recordings.length, 1);
    assert.equal(blobs.has(originalRecording), true);
    recordingPayload = '';
    await click(button('Réenregistrer'));
    await click(document.querySelector('.recorder button'));
    assert.equal(document.querySelector('audio').getAttribute('src'), originalRecording);
    assert.equal(revoked.includes(originalRecording), false);
    assert.match(document.querySelector('[role=alert]').textContent, /Aucun son/);
    pass('An empty microphone retry retains the earlier playable recording');

    let grant;
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: { getUserMedia() { return new Promise(resolve => { grant = resolve; }); } } });
    await mount(React.createElement(Recorder));
    await click(button('M’enregistrer'));
    const countBeforeGrant = recorders.length, tracksBeforeGrant = stoppedTracks.length;
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    await step(() => { document.dispatchEvent(new window.Event('visibilitychange')); grant(media()); });
    assert.equal(recorders.length, countBeforeGrant);
    assert.ok(stoppedTracks.length > tracksBeforeGrant);
    assert.ok(button('M’enregistrer'));
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    await click(button('M’enregistrer'));
    const grantAfterUnmount = grant;
    await mount(React.createElement('div'));
    const tracksBeforeUnmountGrant = stoppedTracks.length;
    await step(() => grantAfterUnmount(media()));
    assert.equal(recorders.length, countBeforeGrant);
    assert.ok(stoppedTracks.length > tracksBeforeUnmountGrant);
    pass('Microphone permission resolving after hiding or unmounting releases tracks without recording');

    const players = [];
    class FakeAudio {
      constructor(url) { this.src = url; this.pauses = 0; players.push(this); }
      play() { return Promise.resolve(); }
      pause() { this.pauses += 1; }
    }
    globalThis.Audio = window.Audio = FakeAudio;
    window.speechSynthesis = undefined;
    let speechApi;
    function SpeechHarness() { speechApi = useSpeech(); return React.createElement('div', null, speechApi.playing || 'idle'); }
    await mount(React.createElement(SpeechHarness));
    await step(() => speechApi.speak('Bonjour.', { id: 'native-audio', audioUrl: 'https://audio.test/example.mp3' }));
    assert.equal(speechApi.playing, 'native-audio');
    const player = players.at(-1);
    await mount(React.createElement('div'));
    assert.ok(player.pauses >= 1);
    await step(() => player.onended?.());
    window.speechSynthesis = speechSynth;
    let utterance;
    class FakeUtterance { constructor(text) { this.text = text; } }
    globalThis.SpeechSynthesisUtterance = window.SpeechSynthesisUtterance = FakeUtterance;
    speechSynth.speak = value => { utterance = value; };
    await mount(React.createElement(SpeechHarness));
    await step(() => speechApi.speak('Une phrase française.', { id: 'tts' }));
    assert.equal(speechApi.playing, 'tts');
    await step(() => utterance.onerror({ error: 'interrupted' }));
    assert.equal(speechApi.playing, null);
    pass('Remote audio stops on unmount without TTS support and interrupted speech clears its play state');

    assert.deepEqual(diagnostics, []);
    process.stdout.write(JSON.stringify({ groups, reactDiagnostics: diagnostics.length, liveRequests: 0, reactVersion: React.version }) + '\n');
  } finally {
    if (root) await act(async () => root.unmount());
    console.error = originalError;
    window.close();
    await fs.rm(temporary, { recursive: true, force: true });
  }
}
main().then(() => process.exit(0), error => { console.error(error); process.exit(1); });
