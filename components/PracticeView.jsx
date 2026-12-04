'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { selectFoundationDrills } from '../lib/lessons.mjs';
import { dayKey, planDay } from '../lib/learning.mjs';
import { Arabic, Button, Empty, Icon, IconButton, Pill, Recorder } from './ui';

const STEPS = [
  { id: 'input', name: 'Comprendre', icon: 'headphones', title: 'Écoute et comprends', ar: 'استمع وافهم المعنى قبل حفظ الكلمات.' },
  { id: 'shadowing', name: 'Imiter', icon: 'mic', title: 'Trouve le rythme', ar: 'افهم العبارة، ثم حاكِ نطقها وإيقاعها بصوتك.' },
  { id: 'recall', name: 'Retenir', icon: 'cards', title: 'Retrouve les expressions', ar: 'حاول التذكر قبل كشف الجواب، ثم اختر ما يفيدك.' },
  { id: 'retelling', name: 'Parler', icon: 'chat', title: 'À toi de raconter', ar: 'عبّر عن الفكرة بأسلوبك، دون قراءة النص الأصلي.' },
];
const normalizeStep = value => typeof value === 'number'
  ? STEPS[Math.max(0, Math.min(3, Math.floor(value)))]?.id ?? 'input'
  : STEPS.some(item => item.id === value) ? value : 'input';
const timerLabel = seconds => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** Visible study time only; long periods without interaction stop contributing. */
function useStudyClock(scope) {
  const clock = useRef({ scope, elapsed: 0, previous: Date.now(), active: Date.now() });
  const [seconds, setSeconds] = useState(0);
  function sample() {
    const now = Date.now();
    const current = clock.current;
    if (current.scope !== scope) return 0;
    const delta = Math.max(0, Math.min(2_000, now - current.previous));
    if (!document.hidden && now - current.active < 120_000) current.elapsed += delta;
    current.previous = now;
    return current.elapsed;
  }
  useEffect(() => {
    clock.current = { scope, elapsed: 0, previous: Date.now(), active: Date.now() };
    setSeconds(0);
    const sampleAndUpdate = () => setSeconds(Math.floor(sample() / 1000));
    const interval = setInterval(sampleAndUpdate, 1000);
    const visibility = () => { clock.current.previous = Date.now(); };
    document.addEventListener('visibilitychange', visibility);
    return () => { clearInterval(interval); document.removeEventListener('visibilitychange', visibility); };
  }, [scope]);
  return {
    seconds,
    mark: () => { sample(); clock.current.active = Date.now(); },
    minutes: () => Math.round(sample() / 600) / 100,
  };
}

function ChoiceQuestion({ question, selected, onAnswer, arabicHelp, id }) {
  const answered = Number.isInteger(selected);
  const correct = selected === question.answerIndex;
  return <section className="question" aria-labelledby={id}>
    <h3 id={id}>{question.prompt}</h3>
    <div className="question-options" role="group" aria-labelledby={id}>
      {question.options.map((option, index) => <button
        key={index}
        type="button"
        className={selected === index ? (correct ? 'chosen' : 'wrong') : ''}
        aria-pressed={selected === index}
        onClick={() => onAnswer(index)}
      >{option}</button>)}
    </div>
    {answered && <div role="status" className="stack-sm" style={{ marginTop: 12 }}>
      <p className={correct ? 'caption' : 'notice error'}>{correct ? 'Bonne réponse.' : `À reprendre : ${question.options[question.answerIndex]}`}</p>
      {arabicHelp && <Arabic>{question.explanationAr}</Arabic>}
      {!correct && <p className="caption">Relis le passage, puis essaie de l’expliquer avec tes mots.</p>}
    </div>}
  </section>;
}

function PracticeSession({ state, lesson, step, onStepChange, onComplete, onSavePhrase, onJournal, onCoach, onExit, speech, onChangeLesson }) {
  const profile = state?.profile ?? {};
  const arabicHelp = profile.arabicHelp !== false;
  const activeStep = normalizeStep(step);
  const current = STEPS.find(item => item.id === activeStep);
  const heading = useRef(null);
  const busyRef = useRef(false);
  const clock = useStudyClock(`${lesson.id}:${activeStep}`);
  const plan = useMemo(() => planDay(state), [state?.profile]);
  const foundation = useMemo(() => selectFoundationDrills(plan.elapsedDays, 4), [plan.elapsedDays]);
  const [answers, setAnswers] = useState({});
  const [foundationAnswers, setFoundationAnswers] = useState({});
  const [showTranslations, setShowTranslations] = useState(false);
  const [showPassage, setShowPassage] = useState(true);
  const [rate, setRate] = useState(profile.speechRate || 0.85);
  const [chunkIndex, setChunkIndex] = useState(0);
  const [shadowChecks, setShadowChecks] = useState({});
  const [recallIndex, setRecallIndex] = useState(0);
  const [recallMode, setRecallMode] = useState('meaning');
  const [revealed, setRevealed] = useState({});
  const [recallRatings, setRecallRatings] = useState({});
  const [saved, setSaved] = useState({});
  const [saving, setSaving] = useState(null);
  const [showScaffold, setShowScaffold] = useState(false);
  const [production, setProduction] = useState('');
  const [draftWarning, setDraftWarning] = useState('');
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [spoken, setSpoken] = useState(false);
  const [journalSaved, setJournalSaved] = useState('');
  const [journalBusy, setJournalBusy] = useState(false);
  const [localDone, setLocalDone] = useState({});
  const [finishing, setFinishing] = useState(false);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  const completed = new Set((state?.events ?? []).filter(event =>
    event.lessonId === lesson.id && event.date === dayKey() && event.completed !== false,
  ).map(event => event.type));
  Object.entries(localDone).forEach(([key, value]) => { if (value) completed.add(key); });
  const done = completed.has(activeStep);
  const activeChunk = lesson.chunks[chunkIndex] ?? lesson.chunks[0];
  const recallChunk = lesson.chunks[recallIndex] ?? lesson.chunks[0];
  const recallKey = `${recallMode}:${recallIndex}`;
  const allAnswered = lesson.questions.length > 0 && lesson.questions.every((_, index) => Number.isInteger(answers[index]));
  const ratedCount = lesson.chunks.filter((_, index) => Object.hasOwn(recallRatings, index)).length;
  const canComplete = activeStep === 'input' ? allAnswered
    : activeStep === 'shadowing' ? Boolean(shadowChecks.listened && shadowChecks.repeated)
      : activeStep === 'recall' ? ratedCount === lesson.chunks.length && ratedCount > 0
        : production.trim().length >= 20 || recordingSeconds >= 5 || spoken;
  const missingAction = {
    input: 'Réponds aux deux questions pour terminer cette étape. Tu peux corriger ta réponse.',
    shadowing: 'Après avoir écouté et répété, coche les deux actions réalisées.',
    recall: 'Essaie chaque expression, révèle son sens et indique ce que tu as retrouvé.',
    retelling: 'Raconte à voix haute, enregistre au moins 5 secondes ou écris une réponse de 20 caractères.',
  }[activeStep];

  useEffect(() => {
    try {
      const draft = localStorage.getItem(`learn-french-draft:${lesson.id}`);
      if (draft) setProduction(draft.slice(0, 4_000));
    } catch { setDraftWarning('Le brouillon automatique est indisponible. Garde ton récit dans le journal ou copie-le avant de quitter.'); }
  }, [lesson.id]);
  useEffect(() => { if (!arabicHelp) setRecallMode('meaning'); }, [arabicHelp]);

  useEffect(() => {
    setNotice(''); setError('');
    const frame = requestAnimationFrame(() => heading.current?.focus({ preventScroll: true }));
    return () => cancelAnimationFrame(frame);
  }, [activeStep]);
  useEffect(() => () => speech.stop(), [speech.stop]);

  function moveTo(id) {
    if (busyRef.current) return;
    speech.stop(); onStepChange(id);
  }
  function play(text, id, repeat = 1) {
    clock.mark();
    if (speech.playing === id) speech.stop();
    else speech.speak(text, { id, rate, repeat });
  }
  function updateProduction(text) {
    setProduction(text);
    try {
      if (text) localStorage.setItem(`learn-french-draft:${lesson.id}`, text);
      else localStorage.removeItem(`learn-french-draft:${lesson.id}`);
      setDraftWarning('');
    } catch { setDraftWarning('Le brouillon n’a pas pu être sauvegardé sur cet appareil. Garde-le dans le journal ou copie-le avant de quitter.'); }
  }
  async function savePhrase(chunk, index) {
    if (saving !== null || saved[index]) return;
    setError(''); setSaving(index);
    try {
      const result = await onSavePhrase(chunk, lesson);
      if (result === false) return;
      setSaved(value => ({ ...value, [index]: true }));
      setNotice('Expression ajoutée à tes cartes. Tu la retrouveras dans les révisions.');
    } catch (err) { setError(err?.message || 'La carte n’a pas pu être enregistrée. Réessaie.'); }
    finally { setSaving(null); }
  }
  async function saveJournal() {
    if (!production.trim() || journalBusy) return;
    setError(''); setJournalBusy(true);
    const text = production.trim();
    try {
      const result = await onJournal(text, lesson);
      if (result === false) return;
      setJournalSaved(text);
      setNotice('Ton récit est enregistré dans ton journal.');
    } catch (err) { setError(err?.message || 'Ton récit n’a pas pu être enregistré. Réessaie.'); }
    finally { setJournalBusy(false); }
  }
  async function finish() {
    if (busyRef.current || (!canComplete && !done)) return;
    if (done) {
      const next = STEPS[STEPS.findIndex(item => item.id === activeStep) + 1];
      if (next) moveTo(next.id); else onExit();
      return;
    }
    busyRef.current = true; setFinishing(true); setError('');
    try {
      const result = await onComplete(activeStep, clock.minutes());
      if (result === false) return;
      setLocalDone(value => ({ ...value, [activeStep]: true }));
      setNotice('Étape terminée. Ton temps de pratique a été enregistré.');
      speech.stop();
      const next = STEPS[STEPS.findIndex(item => item.id === activeStep) + 1];
      if (next) onStepChange(next.id);
    } catch (err) { setError(err?.message || 'Impossible d’enregistrer cette étape. Réessaie.'); }
    finally { busyRef.current = false; setFinishing(false); }
  }

  const speedControl = <div className="speed-control" role="group" aria-label="Vitesse de lecture">
    {[...new Set([0.75, 0.85, 1, profile.speechRate || 0.85])].sort((a, b) => a - b).map(value => <button key={value} type="button" className={Math.abs(rate - value) < 0.01 ? 'active' : ''} aria-pressed={Math.abs(rate - value) < 0.01} onClick={() => { speech.stop(); setRate(value); }}>{String(value).replace('.', ',')}×</button>)}
  </div>;

  return <div className="page stack" onPointerDownCapture={clock.mark} onKeyDownCapture={clock.mark}>
    <div>
      <div className="session-header">
        <IconButton name="back" label="Revenir à l’accueil" onClick={() => { speech.stop(); onExit(); }}/>
        <span className="caption">Ma séance</span>
        <Pill>{lesson.level} · indicatif</Pill>
      </div>
      <h1 className="lesson-title">{lesson.title}</h1>
      <p className="caption">{lesson.topic}</p>
      {onChangeLesson && <button type="button" className="text-button" onClick={() => { speech.stop(); onChangeLesson(); }}>Changer de séance</button>}
      <nav className="stepper" aria-label="Étapes de la séance">
        {STEPS.map(item => <button key={item.id} type="button" className={`${item.id === activeStep ? 'active ' : ''}${completed.has(item.id) ? 'done' : ''}`} aria-current={item.id === activeStep ? 'step' : undefined} aria-label={`${item.name}${completed.has(item.id) ? ', terminé' : ''}`} disabled={finishing} onClick={() => moveTo(item.id)}>
          <Icon name={completed.has(item.id) ? 'check' : item.icon}/><span>{item.name}</span>
        </button>)}
      </nav>
    </div>

    <section className="panel">
      <div className="panel-header"><h2 tabIndex={-1} ref={heading}>{current.title}</h2>{done && <Pill>Terminé</Pill>}</div>
      {arabicHelp && <Arabic className="lesson-lead">{current.ar}</Arabic>}
      {speech.error && <p className="notice error" role="alert">{speech.error}</p>}

      {activeStep === 'input' && <>
        <p className="muted">Écoute d’abord l’idée générale. Lis ensuite pour comprendre les détails.</p>
        <div className="listen-toolbar">
          <Button icon={speech.playing === `${lesson.id}:passage` ? 'stop' : 'volume'} onClick={() => play(lesson.passage.map(line => line.fr).join('\n'), `${lesson.id}:passage`)}>{speech.playing === `${lesson.id}:passage` ? 'Arrêter' : 'Écouter le texte'}</Button>
          {speedControl}
        </div>
        <p className="caption">Voix de synthèse de l’appareil · Choisis une vitesse confortable.</p>
        <div className="row wrap" style={{ margin: '12px 0' }}>
          <Button tone="ghost" className="small" icon="eye" aria-pressed={showPassage} onClick={() => setShowPassage(value => !value)}>{showPassage ? 'Masquer le texte' : 'Afficher le texte'}</Button>
          {arabicHelp && <Button tone="ghost" className="small" aria-pressed={showTranslations} onClick={() => { setShowTranslations(value => !value); setShowPassage(true); }}>{showTranslations ? 'Masquer l’arabe' : 'Aide en arabe'}</Button>}
        </div>
        {showPassage && <div className="passage">
          {lesson.passage.map((line, index) => <div key={index} className="passage-line">
            <div><p lang="fr">{line.fr}</p>{arabicHelp && showTranslations && <Arabic>{line.ar}</Arabic>}</div>
            <IconButton name={speech.playing === `${lesson.id}:line:${index}` ? 'stop' : 'volume'} label={`${speech.playing === `${lesson.id}:line:${index}` ? 'Arrêter' : 'Écouter'} la phrase ${index + 1}`} onClick={() => play(line.fr, `${lesson.id}:line:${index}`)}/>
          </div>)}
        </div>}
        <div style={{ marginTop: 24 }}><h3>Vérifie le sens</h3><p className="caption">Une erreur te montre quelle partie réécouter.</p></div>
        {lesson.questions.map((question, index) => <ChoiceQuestion key={index} id={`lesson-question-${index}`} question={question} selected={answers[index]} arabicHelp={arabicHelp} onAnswer={value => setAnswers(previous => ({ ...previous, [index]: value }))}/>)}
        {plan.phase.isFoundation && <details className="details">
          <summary>Mes bases : 4 questions courtes</summary>
          <p className="caption">Articles, négation, passé et pronoms. Reprends ensuite une réponse dans une phrase personnelle.</p>
          {arabicHelp && <Arabic>هذه مراجعة للأساسيات، وليست اختبارًا لتحديد مستواك.</Arabic>}
          {foundation.map(question => <ChoiceQuestion key={question.id} id={`foundation-${question.id}`} question={question} selected={foundationAnswers[question.id]} arabicHelp={arabicHelp} onAnswer={value => setFoundationAnswers(previous => ({ ...previous, [question.id]: value }))}/>)}
        </details>}
        {onCoach && <details className="details"><summary>Besoin d’un texte adapté à tes intérêts ?</summary><p className="caption">Prépare une leçon avec ChatGPT sur le sujet de ton choix.</p><Button tone="secondary" icon="spark" onClick={() => onCoach({ mode: 'lesson', lesson, topic: lesson.topic, text: '' })}>Personnaliser ma leçon</Button></details>}
      </>}

      {activeStep === 'shadowing' && <>
        <p className="muted">Écoute une fois, puis parle juste derrière la voix. Cherche le rythme et le sens avant la vitesse.</p>
        <div className="chunk-picker" role="group" aria-label="Expression à imiter">
          {lesson.chunks.map((_, index) => <button type="button" key={index} className={chunkIndex === index ? 'active' : ''} aria-pressed={chunkIndex === index} aria-label={`Expression ${index + 1}`} onClick={() => { speech.stop(); setChunkIndex(index); }}>{index + 1}</button>)}
        </div>
        <div className="shadow-sentence">
          <Pill tone="neutral">Expression {chunkIndex + 1} sur {lesson.chunks.length}</Pill>
          <p lang="fr">{activeChunk.fr}</p>
          {arabicHelp && <Arabic>{activeChunk.ar}</Arabic>}
        </div>
        <div className="listen-toolbar">
          <div className="row wrap"><Button icon={speech.playing === `${lesson.id}:shadow:${chunkIndex}` ? 'stop' : 'volume'} onClick={() => play(activeChunk.fr, `${lesson.id}:shadow:${chunkIndex}`)}>{speech.playing === `${lesson.id}:shadow:${chunkIndex}` ? 'Arrêter' : 'Écouter'}</Button><Button tone="secondary" icon="repeat" onClick={() => play(activeChunk.fr, `${lesson.id}:repeat:${chunkIndex}`, 3)}>3 répétitions</Button></div>
          {speedControl}
        </div>
        {arabicHelp && <div className="notice"><Arabic>{activeChunk.noteAr}</Arabic></div>}
        <Recorder key={`${lesson.id}:shadow-recorder`} onRecorded={({ seconds }) => { if (seconds > 0) setShadowChecks(value => ({ ...value, repeated: true })); }}/>
        <p className="caption" style={{ marginTop: 12 }}>Écoute ton enregistrement puis le modèle. Compare les groupes de mots et les pauses. Aucun score de prononciation automatique n’est calculé.</p>
        <div className="self-checks">
          <label><input type="checkbox" checked={!!shadowChecks.listened} onChange={event => setShadowChecks(value => ({ ...value, listened: event.target.checked }))}/>J’ai écouté le modèle et compris la phrase.</label>
          <label><input type="checkbox" checked={!!shadowChecks.repeated} onChange={event => setShadowChecks(value => ({ ...value, repeated: event.target.checked }))}/>J’ai répété à voix haute, avec ou sans enregistrement.</label>
        </div>
        <p className="caption">Tu peux refaire les autres expressions avant de continuer.</p>
      </>}

      {activeStep === 'recall' && <>
        <p className="muted">Essaie de retrouver le sens à voix haute avant d’afficher la réponse. Garde seulement les expressions que tu veux vraiment utiliser.</p>
        {arabicHelp && <div className="filter-chips" role="group" aria-label="Sens de l’exercice" style={{ marginTop: 18 }}>
          <button type="button" className={recallMode === 'meaning' ? 'active' : ''} aria-pressed={recallMode === 'meaning'} onClick={() => setRecallMode('meaning')}>Comprendre le français</button>
          <button type="button" className={recallMode === 'french' ? 'active' : ''} aria-pressed={recallMode === 'french'} onClick={() => setRecallMode('french')}>Retrouver le français</button>
        </div>}
        <div className="chunk-picker" role="group" aria-label="Expression à retrouver">
          {lesson.chunks.map((_, index) => <button type="button" key={index} className={recallIndex === index ? 'active' : ''} aria-pressed={recallIndex === index} aria-label={`Expression ${index + 1}${Object.hasOwn(recallRatings, index) ? ', essayée' : ''}`} onClick={() => { speech.stop(); setRecallIndex(index); }}>{Object.hasOwn(recallRatings, index) ? <Icon name="check" size={18}/> : index + 1}</button>)}
        </div>
        <div className="flashcard">
          <div className="card-eyebrow">Expression {recallIndex + 1} sur {lesson.chunks.length}</div>
          {recallMode === 'french' && arabicHelp ? <Arabic className="front">{recallChunk.ar}</Arabic> : <p lang="fr" className="front">{recallChunk.fr}</p>}
          {!revealed[recallKey] ? <><p className="caption">Prends quelques secondes pour chercher, même si la réponse ne vient pas.</p><Button icon="eye" onClick={() => setRevealed(value => ({ ...value, [recallKey]: true }))}>J’ai essayé : voir la réponse</Button></> : <>
            <div className="answer">{recallMode === 'french' && arabicHelp ? <p lang="fr">{recallChunk.fr}</p> : <Arabic>{recallChunk.ar}</Arabic>}</div>
            {arabicHelp && <Arabic className="caption">{recallChunk.noteAr}</Arabic>}
            <Button tone="ghost" icon="volume" onClick={() => play(recallChunk.fr, `${lesson.id}:recall:${recallIndex}`)}>Réécouter l’expression</Button>
          </>}
        </div>
        {revealed[recallKey] && <div className="stack-sm" style={{ marginTop: 16 }}>
          <p className="caption">Qu’as-tu retrouvé avant de regarder ? Cette réponse guide ta pratique, pas une note de niveau.</p>
          <div className="row wrap">
            <Button tone={recallRatings[recallIndex] === false ? 'danger' : 'ghost'} aria-pressed={recallRatings[recallIndex] === false} onClick={() => setRecallRatings(value => ({ ...value, [recallIndex]: false }))}>À reprendre</Button>
            <Button tone={recallRatings[recallIndex] === true ? 'secondary' : 'ghost'} aria-pressed={recallRatings[recallIndex] === true} icon="check" onClick={() => setRecallRatings(value => ({ ...value, [recallIndex]: true }))}>Je l’ai retrouvé</Button>
          </div>
          {Object.hasOwn(recallRatings, recallIndex) && <p role="status" className="caption">{recallRatings[recallIndex] ? 'Utilise maintenant cette expression dans une phrase qui parle de toi.' : 'Réécoute, dis une phrase personnelle, puis reviens à cette expression plus tard.'}</p>}
          {onSavePhrase && <Button tone="secondary" icon={saved[recallIndex] ? 'check' : 'plus'} disabled={saving !== null || !!saved[recallIndex]} onClick={() => savePhrase(recallChunk, recallIndex)}>{saved[recallIndex] ? 'Dans mes cartes' : saving === recallIndex ? 'Enregistrement…' : 'Ajouter à mes cartes'}</Button>}
          {recallIndex < lesson.chunks.length - 1 && <Button tone="ghost" onClick={() => { speech.stop(); setRecallIndex(value => value + 1); }}>Expression suivante</Button>}
          {onCoach && <button type="button" className="text-button" onClick={() => onCoach({ mode: 'explain', lesson, topic: lesson.topic, text: recallChunk.fr })}>Expliquer cette expression avec ChatGPT</button>}
        </div>}
        <p className="caption" style={{ marginTop: 16 }}>{ratedCount} sur {lesson.chunks.length} expressions essayées.</p>
      </>}

      {activeStep === 'retelling' && <>
        <div className="stack">
          <p className="phrase-text">{lesson.retell.prompt}</p>
          <p className="muted">Le texte est caché. Garde les idées et raconte avec tes mots. Si un mot manque, explique-le autrement.</p>
          <div><Button tone="ghost" icon="eye" className="small" aria-pressed={showScaffold} onClick={() => setShowScaffold(value => !value)}>{showScaffold ? 'Masquer les débuts de phrases' : 'Un peu d’aide pour commencer'}</Button>{showScaffold && <div className="scaffold">{lesson.retell.scaffold.map((line, index) => <span key={index}>{line}</span>)}</div>}</div>
          <Recorder key={`${lesson.id}:retell-recorder`} onRecorded={({ seconds }) => setRecordingSeconds(seconds)}/>
          <label htmlFor="retelling-text">Mon récit en français
            <textarea id="retelling-text" lang="fr" dir="ltr" value={production} maxLength={4000} rows={6} onChange={event => updateProduction(event.target.value)} placeholder="Je raconte la situation avec mes mots…"/>
            <span className="field-help">{production.length}/4 000 · Tu peux écrire, parler, ou faire les deux.</span>
          </label>
          {draftWarning ? <p className="notice error" role="alert">{draftWarning}</p> : <p className="caption">Ton brouillon écrit est conservé automatiquement sur cet appareil.</p>}
          <div className="row wrap">
            {onJournal && <Button tone="secondary" icon={journalSaved === production.trim() && journalSaved ? 'check' : 'book'} disabled={!production.trim() || journalBusy || journalSaved === production.trim()} onClick={saveJournal}>{journalBusy ? 'Enregistrement…' : journalSaved === production.trim() && journalSaved ? 'Récit enregistré' : 'Garder dans mon journal'}</Button>}
            {onCoach && <Button tone="ghost" icon="spark" disabled={!production.trim()} onClick={() => onCoach({ mode: 'feedback', lesson, text: production.trim(), topic: lesson.topic })}>Corriger avec ChatGPT</Button>}
          </div>
          <p className="caption">La correction porte sur le texte que tu choisis d’envoyer. Ton enregistrement n’est pas envoyé automatiquement.</p>
          <div className="notice"><strong>Un pas de plus</strong><p>{lesson.retell.challenge}</p></div>
          <details className="details"><summary>Penser directement en français</summary><p>{lesson.thinkingPrompt}</p><p className="caption">Réponds pendant une minute sans préparer une traduction mot à mot.</p></details>
          <div className="self-checks"><label><input type="checkbox" checked={spoken} onChange={event => setSpoken(event.target.checked)}/>J’ai raconté à voix haute, sans lire un texte préparé.</label></div>
          {recordingSeconds >= 5 && <p className="caption">Un récit de {recordingSeconds} secondes a été enregistré sur cet appareil.</p>}
        </div>
      </>}

      {notice && <p className="notice" role="status" style={{ marginTop: 18 }}>{notice}</p>}
      {error && <p className="notice error" role="alert" style={{ marginTop: 18 }}>{error}</p>}
      <div className="session-footer">
        <div><span className="caption">Temps actif de cette étape</span><p><strong>{timerLabel(clock.seconds)}</strong></p></div>
        <Button icon={done ? 'check' : undefined} disabled={finishing || (!canComplete && !done)} onClick={finish}>{finishing ? 'Enregistrement…' : activeStep === 'retelling' ? done ? 'Revenir à l’accueil' : 'Terminer cette étape' : done ? 'Continuer' : 'Valider et continuer'}</Button>
      </div>
      {!canComplete && !done && <p className="caption" style={{ marginTop: 12 }}>{missingAction}</p>}
      <p className="caption" style={{ marginTop: 12 }}>Tu peux changer d’étape librement. Le temps passé avec l’écran masqué n’est pas compté.</p>
    </section>
  </div>;
}

export default function PracticeView(props) {
  if (!props.lesson?.passage?.length || !props.lesson?.chunks?.length) return <Empty title="Choisis une leçon" icon="book" action={<Button onClick={props.onExit}>Revenir à l’accueil</Button>}>Une situation simple suffit pour commencer.</Empty>;
  return <PracticeSession key={props.lesson.id} {...props}/>;
}
