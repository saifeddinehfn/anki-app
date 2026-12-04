/* DOM integration checks for the four guided practice stages.
 * No browser automation, live account, or OpenAI request is used.
 * Install dev dependencies, or set LEARN_FRENCH_QA_ROOT to a QA package directory.
 */
const assert = require('node:assert/strict');
const { createRequire } = require('node:module');
const path = require('node:path');
const fs = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const source = path.resolve(__dirname, '..');
const requireProject = createRequire(path.join(source, 'package.json'));
function qaDependency(name) {
  for (const directory of [source, process.env.LEARN_FRENCH_QA_ROOT, path.resolve(source, '../ui-verification'), path.resolve(source, '../Habit-Money-Tracker')].filter(Boolean)) {
    try { return createRequire(path.join(directory, 'package.json'))(name); } catch (error) { if (error.code !== 'MODULE_NOT_FOUND') throw error; }
  }
  throw new Error(`QA dependency missing: ${name}`);
}

async function main() {
  const { JSDOM } = qaDependency('jsdom');
  const { build } = qaDependency('esbuild');
  const temporary = await fs.mkdtemp(path.join(path.dirname(source), 'learn-french-practice-qa-'));
  const bundle = path.join(temporary, 'practice.cjs');
  await build({
    entryPoints: [path.join(source, 'components/PracticeView.jsx')], outfile: bundle,
    bundle: true, platform: 'node', format: 'cjs', jsx: 'automatic', logLevel: 'warning',
    plugins: [{ name: 'react-dependency', setup(build) {
      build.onResolve({ filter: /^(react|react-dom)(\/.*)?$/ }, args => ({ path: requireProject.resolve(args.path), external: true }));
    } }],
  });
  const { LESSONS } = await import(pathToFileURL(path.join(source, 'lib/lessons.mjs')).href);
  const { createInitialState, dayKey } = await import(pathToFileURL(path.join(source, 'lib/learning.mjs')).href);
  const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', { url: 'https://learn-french.test', pretendToBeVisual: true });
  const w = dom.window;
  for (const key of ['window', 'document', 'navigator', 'localStorage', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'Element', 'Event', 'MouseEvent', 'Node']) {
    Object.defineProperty(globalThis, key, { configurable: true, writable: true, value: key === 'window' ? w : w[key] });
  }
  globalThis.requestAnimationFrame = callback => { callback(); return 1; };
  globalThis.cancelAnimationFrame = () => {};
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let now = Date.now(), hidden = false;
  const originalNow = Date.now, originalSetInterval = globalThis.setInterval, originalClearInterval = globalThis.clearInterval;
  Date.now = () => now;
  Object.defineProperty(document, 'hidden', { get: () => hidden, configurable: true });
  const intervals = new Set();
  globalThis.setInterval = callback => { intervals.add(callback); return callback; };
  globalThis.clearInterval = callback => intervals.delete(callback);
  const React = requireProject('react'), { act } = React, { createRoot } = requireProject('react-dom/client');
  const PracticeView = require(bundle).default;
  const lesson = LESSONS.find(item => item.id === 'a2-retard');
  const originalError = console.error, diagnostics = [];
  console.error = (...args) => diagnostics.push(args.map(String).join(' '));
  const activities = [], savedCards = [], journals = [], coach = [], spoken = [];
  let failCard = false, failJournal = false, failComplete = false, setVisible, setStep;
  const speech = { playing: null, error: '', speak: (text, options) => spoken.push({ text, options }), stop: () => {} };
  function Harness() {
    const [visible, updateVisible] = React.useState(true);
    const [step, updateStep] = React.useState('input');
    const [state, updateState] = React.useState(createInitialState(dayKey()));
    setVisible = updateVisible; setStep = updateStep;
    if (!visible) return React.createElement('p', null, 'Accueil');
    return React.createElement(PracticeView, {
      state, lesson, step, onStepChange: updateStep, speech, onExit: () => updateVisible(false),
      onChangeLesson: () => {},
      onComplete: async (type, minutes) => {
        if (failComplete) { failComplete = false; throw Error('Échec de sauvegarde pour le test.'); }
        const event = { id: `${dayKey()}:${lesson.id}:${type}`, lessonId: lesson.id, date: dayKey(), type, minutes, completed: true };
        activities.push(event); updateState(previous => ({ ...previous, events: [...previous.events, event] }));
      },
      onSavePhrase: async (chunk, selectedLesson) => {
        if (failCard) { failCard = false; throw Error('Impossible de garder cette carte pour le test.'); }
        savedCards.push({ chunk, lesson: selectedLesson });
      },
      onJournal: async (text, selectedLesson) => {
        if (failJournal) { failJournal = false; throw Error('Journal indisponible pour le test.'); }
        journals.push({ text, lesson: selectedLesson });
      },
      onCoach: request => coach.push(request),
    });
  }
  const root = createRoot(document.querySelector('#root'));
  const settle = () => new Promise(resolve => setTimeout(resolve, 0));
  const action = async callback => act(async () => { callback(); await settle(); });
  const text = element => element.textContent.replace(/\s+/g, ' ').trim();
  const button = label => {
    const matches = [...document.querySelectorAll('button')].filter(element => text(element) === label);
    assert.equal(matches.length, 1, `one button: ${label}`); return matches[0];
  };
  async function click(element) { assert.ok(element); assert.equal(element.disabled, false); await action(() => element.click()); }
  async function type(value) {
    const element = document.querySelector('#retelling-text'); assert.ok(element);
    await action(() => { Object.getOwnPropertyDescriptor(w.HTMLTextAreaElement.prototype, 'value').set.call(element, value); element.dispatchEvent(new w.Event('input', { bubbles: true })); });
  }
  async function advance(seconds) {
    for (let index = 0; index < seconds; index++) await action(() => { now += 1000; for (const callback of [...intervals]) callback(); });
  }
  const pass = label => console.log(`PASS ${label}`);
  try {
    await action(() => root.render(React.createElement(Harness)));
    assert.equal(activities.length, 0);
    assert.equal(button('Valider et continuer').disabled, true);
    assert.equal(document.querySelectorAll('[id^="foundation-"]').length, 4);
    assert.equal(document.querySelectorAll('.passage-line .arabic').length, 0);
    await click(button('Aide en arabe'));
    assert.equal(document.querySelectorAll('.passage-line .arabic').length, 6);
    await click(button('Écouter le texte'));
    assert.equal(spoken.length, 1); assert.equal(spoken[0].options.rate, .85);
    for (let index = 0; index < lesson.questions.length; index++) {
      const section = document.querySelector(`#lesson-question-${index}`).closest('section');
      const choice = index === 0 ? 0 : lesson.questions[index].answerIndex;
      await click(section.querySelectorAll('button')[choice]);
    }
    assert.ok(document.querySelector('.question .notice.error'));
    assert.equal(button('Valider et continuer').disabled, false);
    pass('Input requires actual answers, supports Arabic reveal, and shows explanatory feedback after mistakes');

    await advance(5);
    await action(() => { hidden = true; document.dispatchEvent(new w.Event('visibilitychange')); });
    await advance(60);
    await action(() => { hidden = false; document.dispatchEvent(new w.Event('visibilitychange')); });
    await advance(3);
    const finishInput = button('Valider et continuer');
    await action(() => { finishInput.click(); finishInput.click(); });
    assert.equal(activities.length, 1); assert.equal(activities[0].type, 'input');
    assert.ok(activities[0].minutes >= .12 && activities[0].minutes < .15, String(activities[0].minutes));
    assert.match(document.querySelector('.panel-header h2').textContent, /rythme/);
    pass('Double completion is prevented and only eight visible active seconds are recorded');

    assert.equal(button('Valider et continuer').disabled, true);
    const checks = [...document.querySelectorAll('.self-checks input')];
    await click(checks[0]); assert.equal(button('Valider et continuer').disabled, true);
    await click(checks[1]); assert.equal(button('Valider et continuer').disabled, false);
    await click(button('3 répétitions')); assert.equal(spoken.at(-1).options.repeat, 3);
    await click(button('Valider et continuer'));
    assert.equal(activities.at(-1).type, 'shadowing');
    pass('Shadowing supports repeated model audio and explicit practice confirmation without a fake pronunciation score');

    assert.equal(button('Valider et continuer').disabled, true);
    for (let index = 0; index < lesson.chunks.length; index++) {
      assert.equal(document.querySelector('.flashcard .answer'), null);
      await click(button('J’ai essayé : voir la réponse'));
      await click(button(index === 0 ? 'À reprendre' : 'Je l’ai retrouvé'));
      if (index === 0) {
        failCard = true; await click(button('Ajouter à mes cartes'));
        assert.equal(savedCards.length, 0); assert.match(document.body.textContent, /Impossible de garder/);
        await click(button('Ajouter à mes cartes'));
        assert.equal(savedCards.length, 1); assert.equal(savedCards[0].chunk.fr, lesson.chunks[0].fr);
        assert.equal(button('Dans mes cartes').disabled, true);
      }
      if (index < lesson.chunks.length - 1) {
        assert.equal(button('Valider et continuer').disabled, true);
        await click(button('Expression suivante'));
      }
    }
    assert.equal(button('Valider et continuer').disabled, false);
    await click(button('Valider et continuer'));
    assert.equal(activities.at(-1).type, 'recall');
    pass('Recall hides answers, requires attempts on every expression, and preserves a failed card save for retry');

    assert.equal(document.querySelector('.passage'), null);
    assert.equal(button('Terminer cette étape').disabled, true);
    const response = 'Mehdi est parti tôt, mais son train était en retard. Il a appelé sa collègue.';
    await type(response);
    assert.equal(localStorage.getItem(`learn-french-draft:${lesson.id}`), response);
    failJournal = true; await click(button('Garder dans mon journal'));
    assert.equal(journals.length, 0); assert.equal(document.querySelector('textarea').value, response);
    await click(button('Garder dans mon journal')); assert.equal(journals.length, 1);
    await click(button('Corriger avec ChatGPT'));
    assert.equal(coach.at(-1).mode, 'feedback'); assert.equal(coach.at(-1).text, response);
    pass('Retelling hides the source, saves the local draft, retries journal failure, and sends only chosen text to the tutor');

    const previousCount = activities.length;
    await action(() => setVisible(false));
    await action(() => { setStep('retelling'); setVisible(true); });
    assert.equal(document.querySelector('textarea').value, response);
    assert.equal(activities.length, previousCount);
    failComplete = true; await click(button('Terminer cette étape'));
    assert.equal(activities.length, previousCount); assert.match(document.body.textContent, /Échec de sauvegarde/);
    await click(button('Terminer cette étape'));
    assert.equal(activities.length, previousCount + 1); assert.equal(activities.at(-1).type, 'retelling');
    assert.ok(button('Revenir à l’accueil'));
    pass('Navigation restores the draft without creating activity; failed completion stays retryable');

    await action(() => root.unmount());
    assert.equal(diagnostics.length, 0, diagnostics.join('\n'));
    console.log('PASS no React diagnostics or live network calls');
  } finally {
    console.error = originalError; Date.now = originalNow;
    globalThis.setInterval = originalSetInterval; globalThis.clearInterval = originalClearInterval;
    dom.window.close();
    await fs.rm(temporary, { recursive: true, force: true });
  }
}
main().catch(error => { console.error(error); process.exitCode = 1; });
