'use client';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { STORAGE_KEY, LEGACY_KEY, addActivity, addDays, cardFingerprint, createCard, createInitialState, dayKey, parseState, planDay, summarizeProgress } from '../lib/learning.mjs';
import { LESSONS, selectDailyLesson } from '../lib/lessons.mjs';
import { validateLesson } from '../lib/coach.mjs';
import { Arabic, Button, Empty, Icon, IconButton, Pill, ProgressRing, Sheet } from '../components/ui';
import CardsView from '../components/CardsView';
import PracticeView from '../components/PracticeView';
import CoachSheet from '../components/CoachSheet';
import SettingsSheet, { exportBackup } from '../components/SettingsSheet';
import useSpeech from '../components/useSpeech';
import MistakeNotebook from '../components/MistakeNotebook';
import StudyPlan from '../components/StudyPlan';
import FocusTimer, {MiniFocus} from '../components/FocusTimer';
import useFocus from '../components/useFocus';

const NAV = [
  { id: 'today', label: 'Aujourd’hui', icon: 'home' },
  { id: 'cards', label: 'Mes cartes', icon: 'cards' },
  { id: 'practice', label: 'Pratiquer', icon: 'headphones' },
  { id: 'progress', label: 'Parcours', icon: 'path' },
];
const AR_NAV={today:'اليوم',cards:'البطاقات',practice:'التمارين',progress:'البرنامج'};
const PILLARS = [
  { id: 'input', title: 'Écouter & comprendre', short: 'Comprendre', ar: 'استقبال اللغة وفهمها', icon: 'headphones', detail: 'Des histoires à votre portée.' },
  { id: 'shadowing', title: 'Imiter à voix haute', short: 'Imiter', ar: 'محاكاة النطق والإيقاع', icon: 'mic', detail: 'Le rythme avant la perfection.' },
  { id: 'recall', title: 'Retrouver les mots', short: 'Retenir', ar: 'اكتساب التعبيرات وتذكّرها', icon: 'cards', detail: 'Des expressions à réutiliser.' },
  { id: 'retelling', title: 'Parler avec vos mots', short: 'Parler', ar: 'إنتاج اللغة بشكل مستقل', icon: 'chat', detail: 'Raconter, expliquer, penser.' },
];

function Brand() {
  return <a className="brand" href="/" aria-label="Learn French, accueil"><img src="/learn-french-logo.png" alt="" width="55" height="55"/><div><strong>Learn French</strong><div className="flag-line" aria-hidden="true"><i/><i/><i/></div></div></a>;
}
function useLearningState() {
  const [state, setState] = useState(null), [warning, setWarning] = useState(''), [blocked, setBlocked] = useState(false);
  const stateRef = useRef(null), unsaved = useRef(false);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY), legacy = localStorage.getItem(LEGACY_KEY);
      const parsed = parseState(raw, legacy);
      if (parsed.recovered && raw) {
        try { localStorage.setItem('learn-french-recovery-' + Date.now(), raw); }
        catch { setBlocked(true); setWarning('Le stockage est plein. Vos données précédentes sont conservées ; exportez une copie avant de poursuivre.'); }
      }
      if (parsed.warnings.length) setWarning(parsed.warnings.join(' '));
      setState(parsed.state); stateRef.current = parsed.state;
    } catch {
      setBlocked(true); setWarning('Ce navigateur ne permet pas l’enregistrement local. Vous pouvez pratiquer, puis exporter vos données avant de fermer.');
      setState(createInitialState(dayKey()));
    }
  }, []);
  useEffect(() => {
    stateRef.current = state;
    if (!state) return;
    if (blocked) { unsaved.current = true; return; }
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); unsaved.current = false; }
    catch { unsaved.current = true; setWarning('La dernière modification n’a pas pu être sauvegardée sur cet appareil. Exportez vos données maintenant pour les conserver.'); }
  }, [state, blocked]);
  useEffect(() => {
    function sync(e) {
      if (e.key !== STORAGE_KEY || !e.newValue || unsaved.current) return;
      try {
        const next = parseState(e.newValue);
        if (!next.recovered && JSON.stringify(next.state) !== JSON.stringify(stateRef.current)) setState(next.state);
      } catch {}
    }
    window.addEventListener('storage', sync); return () => window.removeEventListener('storage', sync);
  }, []);
  return { state, setState, warning, setWarning };
}

export default function Home() {
  const { state, setState, warning, setWarning } = useLearningState();
  const [language,setLanguage]=useState('fr');
  const [tab, setTab] = useState('today'), [cardMode, setCardMode] = useState('review'), [now, setNow] = useState(Date.now()), [settings, setSettings] = useState(false), [welcome, setWelcome] = useState(false), [coach, setCoach] = useState(null), [lessonChooser, setLessonChooser] = useState(false), [practice, setPractice] = useState(null), [toastMessage, setToastMessage] = useState(null), [online, setOnline] = useState(true);
  const initialized = useRef(false), toastTimer = useRef(null), main = useRef(null);
  const speech = useSpeech();
  const date = dayKey(now);
  const plan = useMemo(() => state ? planDay(state, date) : null, [state?.profile, date]);
  const stats = useMemo(() => state ? summarizeProgress(state, date, Math.max(now, Date.now())) : null, [state, date, now]);
  const customLessons = useMemo(() => (state?.sessions || []).filter(s => s.kind === 'custom-lesson').flatMap(s => { try { return [validateLesson(s.lesson)]; } catch { return []; } }), [state?.sessions]);
  const dailyLevel = state?.profile.level === 'A2' && plan?.phase.isFoundation && plan.day % 3 === 0 ? 'A1' : state?.profile.level || 'A2';
  const dailyLesson = useMemo(() => selectDailyLesson(dailyLevel, (plan?.day || 1) - 1), [dailyLevel, plan?.day]);
  const activeLesson = practice ? [...customLessons, ...LESSONS].find(l => l.id === practice.lessonId) || dailyLesson : dailyLesson;
  const toast = useCallback((message, action = null, actionLabel = 'Annuler') => {
    clearTimeout(toastTimer.current); setToastMessage({ message, action, actionLabel });
    toastTimer.current = setTimeout(() => setToastMessage(null), action ? 12000 : 4500);
  }, []);
  const focus=useFocus({state,setState,toast});
  useEffect(()=>{try{if(localStorage.getItem('learn-french-ui-lang')==='ar')setLanguage('ar');}catch{}},[]);
  function switchLanguage(){const next=language==='ar'?'fr':'ar';setLanguage(next);try{localStorage.setItem('learn-french-ui-lang',next);}catch{}if(next==='ar')setState(s=>({...s,profile:{...s.profile,arabicHelp:true}}));}
  useEffect(() => {
    if (!state || initialized.current) return;
    initialized.current = true;
    setWelcome(!state.profile.onboarded);
    speech.setVoiceURI(state.profile.voiceURI || '');
    const requested = new URLSearchParams(window.location.search).get('view');
    if (NAV.some(n => n.id === requested)) setTab(requested);
  }, [state]);
  useEffect(() => { if (state) speech.setVoiceURI(state.profile.voiceURI || ''); }, [state?.profile.voiceURI]);
  useEffect(() => {
    const refresh = () => setNow(Date.now());
    const connection = () => setOnline(navigator.onLine);
    connection();
    const timer = setInterval(refresh, 30000);
    document.addEventListener('visibilitychange', refresh); window.addEventListener('focus', refresh);
    window.addEventListener('online', connection); window.addEventListener('offline', connection);
    if ('serviceWorker' in navigator && location.protocol === 'https:') navigator.serviceWorker.register('/sw.js').catch(() => {});
    return () => { clearInterval(timer); clearTimeout(toastTimer.current); document.removeEventListener('visibilitychange', refresh); window.removeEventListener('focus', refresh); window.removeEventListener('online', connection); window.removeEventListener('offline', connection); };
  }, []);
  useEffect(() => {
    const viewport = window.visualViewport;
    const resize = () => {
      const editing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || '');
      document.body.classList.toggle('keyboard-open', !!(editing && viewport && window.innerHeight - viewport.height > 130));
    };
    viewport?.addEventListener('resize', resize); document.addEventListener('focusin', resize); document.addEventListener('focusout', resize);
    return () => { viewport?.removeEventListener('resize', resize); document.removeEventListener('focusin', resize); document.removeEventListener('focusout', resize); document.body.classList.remove('keyboard-open'); };
  }, []);
  function navigate(next, cards = 'review') {
    speech.stop(); setNow(Date.now()); setTab(next); if (next === 'cards') setCardMode(cards);
    if (next === 'practice' && !practice) setPractice({ lessonId: dailyLesson.id, step: 'input' });
    window.scrollTo({ top: 0, behavior: 'auto' });
    requestAnimationFrame(() => main.current?.focus({ preventScroll: true }));
  }
  function startLesson(lesson = dailyLesson, step = 'input') {
    speech.stop(); setPractice({ lessonId: lesson.id, step }); setTab('practice'); setLessonChooser(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  function savePhrase(chunk, lesson = activeLesson) {
    try {
      const card = createCard({ front: chunk.fr, back: chunk.ar, notes: chunk.noteAr || '', level: lesson.level || state.profile.level, sourceId: (lesson.id || 'own') + ':' + chunk.fr.slice(0, 100) });
      if (state.cards.some(c => cardFingerprint(c) === cardFingerprint(card))) { toast('Cette expression est déjà dans vos cartes.'); return false; }
      setState(s => s.cards.some(c => cardFingerprint(c) === cardFingerprint(card)) ? s : { ...s, cards: [...s.cards, card] });
      toast('Expression ajoutée à vos cartes.'); return true;
    } catch (err) { toast(err.message); return false; }
  }
  function complete(type, minutes = 0) {
    const time = Date.now(), today = dayKey(time), id = today + ':' + activeLesson.id + ':' + type;
    setState(s => addActivity(s, type, { id, date: today, at: time, minutes: Math.max(0, Math.min(240, Number(minutes) || 0)), lessonId: activeLesson.id }));
    toast('Étape validée. Vous avancez.'); setNow(time);
  }
  function saveJournal(text, lesson = activeLesson) {
    if (!text?.trim()) return;
    const today = dayKey(), id = 'journal:' + today + ':' + lesson.id;
    const entry = { id, date: today, at: Date.now(), lessonId: lesson.id, title: lesson.title, level: lesson.level, text: text.trim().slice(0, 12000) };
    setState(s => ({ ...s, journal: s.journal.some(j => j.id === id) ? s.journal.map(j => j.id === id ? entry : j) : [...s.journal, entry] }));
    toast('Votre récit est enregistré dans le parcours.');
  }
  function acceptLesson(value) {
    try {
      const lesson = validateLesson({ ...value, id: 'custom-' + crypto.randomUUID() });
      const record = { id: lesson.id, kind: 'custom-lesson', date: dayKey(), at: Date.now(), lesson };
      setState(s => ({ ...s, sessions: [...s.sessions, record] }));
      setPractice({ lessonId: lesson.id, step: 'input' }); setCoach(null); setTab('practice');
      toast('Nouvelle séance ajoutée à votre parcours.');
    } catch (err) { toast(err.message); }
  }
  if (!state) return <main className="loading"><img src="/learn-french-logo.png" alt="Learn French"/><p>Préparons votre français…</p></main>;
  return <div className="app-shell">
    <a className="skip-link" href="#main-content">Aller au contenu</a>
    <aside className="sidebar"><Brand/><nav className="side-nav" aria-label="Navigation principale">{NAV.map(n => <button key={n.id} className={tab === n.id ? 'active' : ''} aria-current={tab === n.id ? 'page' : undefined} onClick={() => navigate(n.id)}><Icon name={n.icon}/><span>{language==='ar'?AR_NAV[n.id]:n.label}</span></button>)}</nav><div className="side-bottom"><div className="sidebar-note"><strong>Un peu chaque jour.</strong><span>Comprendre, retenir, puis oser parler.</span><div style={{ marginTop: 13 }}><Pill>Jour {plan.day} / {plan.totalDays}</Pill></div></div><Button tone="ghost" icon="settings" onClick={() => setSettings(true)}>Mes préférences</Button><p className="caption tiny">Learn French · 2.0</p></div></aside>
    <div className="app-body">
      <header className="topbar"><Brand/><div className="topbar-caption">VOTRE FRANÇAIS, AU QUOTIDIEN</div><div className="topbar-actions"><Pill>{state.profile.level} · Objectif C1</Pill><button className="arabic-toggle" aria-pressed={state.profile.arabicHelp} aria-label="Afficher ou masquer l’aide en arabe" onClick={() => setState(s=>({...s,profile:{...s.profile,arabicHelp:!s.profile.arabicHelp}}))}>ترجمة</button><button className="arabic-toggle" aria-label="Changer la langue d’affichage" onClick={switchLanguage}>{language==='ar'?'Français':'العربية'}</button><IconButton name="settings" label="Mes préférences" onClick={() => setSettings(true)}/></div></header>
      <main id="main-content" ref={main} tabIndex={-1}>
        {!online && <p className="notice storage-warning" role="status">Vous êtes hors connexion. Les contenus déjà consultés restent disponibles ; le coach et les nouveaux niveaux attendront votre retour en ligne.</p>}
        {warning && <div className="notice error storage-warning" role="alert"><p>{warning}</p><div className="row wrap"><Button tone="ghost" className="small" onClick={() => exportBackup(state)}>Exporter mes données</Button><Button tone="ghost" className="small" onClick={() => setWarning('')}>Fermer le message</Button></div></div>}
        {speech.error && <p className="notice error storage-warning" role="alert">{speech.error}</p>}
        {tab === 'today' && <Today language={language} state={state} date={date} plan={plan} stats={stats} lesson={dailyLesson} speech={speech} onStart={startLesson} onNavigate={navigate} onSavePhrase={savePhrase} onCoach={() => setCoach({ mode: 'lesson', lesson: dailyLesson })}/>}
        {focus.draft && <MiniFocus draft={focus.draft} language={language} onOpen={()=>focus.setOpen(true)}/>}
        {tab === 'cards' && <CardsView language={language} state={state} setState={setState} now={now} speech={speech} toast={toast} onCoach={setCoach} requestedMode={cardMode}/>}
        {tab === 'practice' && <PracticeView key={activeLesson.id} state={state} lesson={activeLesson} step={practice?.step || 'input'} onStepChange={step => { speech.stop(); setPractice({ lessonId: activeLesson.id, step }); }} onComplete={complete} onSavePhrase={savePhrase} onJournal={saveJournal} onCoach={setCoach} onExit={() => navigate('today')} speech={speech} onChangeLesson={() => setLessonChooser(true)}/>}
        {tab === 'progress' && <><StudyPlan state={state} setState={setState} now={now} language={language} toast={toast} onTimer={focus.start} onNavigate={navigate} onLesson={()=>startLesson()} onCoach={setCoach}/><div className="study-old-progress"><Progress state={state} setState={setState} toast={toast} onNavigate={navigate} plan={plan} stats={stats} date={date} onCoach={setCoach} onStart={startLesson} onSettings={() => setSettings(true)} customLessons={customLessons}/></div></>}
      </main>
      <p className="footer-note">Le français se construit aussi dans la vraie vie.</p>
    </div>
    <nav className="bottom-nav" aria-label="Navigation mobile">{NAV.map(n => <button key={n.id} className={tab === n.id ? 'active' : ''} aria-current={tab === n.id ? 'page' : undefined} onClick={() => navigate(n.id)}><Icon name={n.icon}/><span>{language==='ar'?AR_NAV[n.id]:n.label}</span></button>)}</nav>
    {toastMessage && <div className="toast" role="status"><span>{toastMessage.message}</span>{toastMessage.action && <button onClick={() => { toastMessage.action(); setToastMessage(null); }}>{toastMessage.actionLabel}</button>}</div>}
    {(settings || welcome) && <SettingsSheet key={welcome ? 'welcome' : 'settings'} state={state} setState={setState} firstRun={welcome} speech={speech} toast={toast} onClose={() => { setSettings(false); setWelcome(false); }} onCoach={() => { setSettings(false); setCoach({ mode: 'lesson', lesson: dailyLesson }); }}/>}
    {focus.draft && focus.open && <FocusTimer draft={focus.draft} setDraft={focus.setDraft} language={language} onClose={focus.close} onSave={focus.save} onCancel={focus.discard}/>}
    {coach && <CoachSheet context={coach} state={state} toast={toast} onClose={() => setCoach(null)} onLesson={acceptLesson} onSavePhrase={savePhrase}/>}
    {lessonChooser && <LessonChooser level={state.profile.level} lessons={[...customLessons, ...LESSONS]} onClose={() => setLessonChooser(false)} onChoose={startLesson} onCoach={() => { setLessonChooser(false); setCoach({ mode: 'lesson' }); }}/>}
  </div>;
}

function Today({ language='fr', state, date, plan, stats, lesson, speech, onStart, onNavigate, onSavePhrase, onCoach }) {
  const [showMeaning, setShowMeaning] = useState(false);
  const phrase = lesson.chunks[(plan.day - 1) % lesson.chunks.length];
  const completed = stats.today.completedPillars;
  const labelDate = new Date(date + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Casablanca' });
  const started = state.events.some(e => e.lessonId === lesson.id && e.date === date);
  return <section className="page">
    <header className="page-header"><div><div className="eyebrow">{labelDate}</div><h1>{language==='ar'?'واش نهضرو الفرنسية اليوم؟':'On parle français ?'}</h1><p className="muted">{language==='ar'?'سمع، كرر، راجع، وعبر بكلامك.':'Une séance. Quatre façons de progresser.'}</p></div><Pill tone="neutral">Jour {plan.day}</Pill></header>
    <div className="today-layout">
      <div className="today-main">
        <article className="hero"><div><div className="hero-label"><Icon name="book" size={18}/> {language==='ar'?'درس اليوم':'VOTRE SÉANCE DU JOUR'} <Pill tone="white">{lesson.level}</Pill></div><h2>{lesson.title}</h2><p className="hero-description">{state.profile.arabicHelp ? <Arabic>{lesson.summaryAr}</Arabic> : 'Comprenez une situation, retenez quelques expressions et racontez-la avec vos propres mots.'}</p><Button tone="white" icon="play" onClick={() => onStart(lesson, PILLARS.find(p => !completed.includes(p.id))?.id || 'input')} >{language==='ar'?(started?'كمل الدرس':'بدا درس اليوم'):(started?'Continuer ma séance':'Commencer ma séance')}</Button></div><div className="hero-art" aria-hidden="true"><img src="/learn-french-logo.png" alt=""/></div></article>
        <div><div className="section-heading"><div><h2>{language==='ar'?'التمارين الأربعة':'Votre routine, en quatre temps'}</h2><p className="caption">{plan.isWeekend ? (plan.dailyMinutes / 60).toLocaleString('fr-FR', { maximumFractionDigits: 1 }) + ' h disponibles, à répartir dans la journée.' : plan.dailyMinutes + ' minutes prévues aujourd’hui.'}</p></div></div><div className="pillar-grid">{PILLARS.map(p => <button key={p.id} className="pillar-card" onClick={() => onStart(lesson, p.id)}><div className="pillar-top"><span className="pillar-icon"><Icon name={p.icon}/></span>{completed.includes(p.id) ? <span className="complete-tag"><Icon name="check" size={16}/> Fait</span> : <Pill tone="neutral">{plan.activities.find(a => a.id === p.id)?.minutes} min</Pill>}</div><div><h3>{p.title}</h3>{state.profile.arabicHelp && <Arabic>{p.ar}</Arabic>}</div><p className="caption">{p.detail}</p></button>)}</div></div>
        <div className="reminder-card"><span className="pillar-icon"><Icon name="cards"/></span><div><strong>{stats.dueCount ? stats.dueCount + ' cartes vous attendent' : 'Vos expressions, toujours à portée'}</strong><p className="caption">Retrouver avant de relire.</p></div><IconButton name="chevron" label="Ouvrir mes révisions" onClick={() => onNavigate('cards')}/></div>
        <article className="coach-card"><div className="row"><span className="pillar-icon"><Icon name="spark"/></span><div><h3>Et si on parlait de votre journée ?</h3><p className="caption">Votre coach transforme le quotidien en pratique.</p></div></div><div className="row wrap" style={{ marginTop: 18 }}><Button tone="secondary" icon="chat" onClick={onCoach}>Pratiquer avec ChatGPT</Button><Button tone="ghost" icon="edit" onClick={() => onNavigate('progress')}>{language==='ar'?'البرنامج والمؤقت':'Programme et minuteur'}</Button></div></article>
      </div>
      <div className="today-aside">
        <section className="panel"><div className="panel-header"><h3>Aujourd’hui</h3><Pill tone="neutral">{state.profile.level}</Pill></div><div className="daily-progress"><ProgressRing value={completed.length * 25} label={completed.length + ' étapes validées sur 4'}/><div><div className="stat-number">{completed.length}<span className="muted" style={{ fontSize: 18 }}> / 4</span></div><p className="caption">étapes validées</p></div></div><div className="mini-stats"><div className="mini-stat"><div className="row"><Icon name="flame" size={20}/><strong className="stat-number">{stats.streak}</strong></div><p className="caption">jours de pratique</p></div><div className="mini-stat"><div className="row"><Icon name="clock" size={20}/><strong className="stat-number">{Math.round(stats.today.minutes)}</strong></div><p className="caption">minutes enregistrées</p></div></div></section>
        <section className="panel"><div className="panel-header"><h3>Une phrase à emporter</h3><IconButton name={speech.playing === 'phrase-day' ? 'stop' : 'volume'} label="Écouter la phrase du jour" onClick={() => speech.playing === 'phrase-day' ? speech.stop() : speech.speak(phrase.fr, { id: 'phrase-day', rate: state.profile.speechRate })}/></div><p className="phrase-quote" lang="fr">« {phrase.fr} »</p>{showMeaning && <div className="phrase-translation"><Arabic>{phrase.ar}</Arabic></div>}<div className="row wrap">{state.profile.arabicHelp && <button className="text-button" onClick={() => setShowMeaning(x => !x)}>{showMeaning ? 'Masquer le sens' : 'Voir le sens'}</button>}<Button className="small" tone="secondary" icon="plus" onClick={() => onSavePhrase(phrase, lesson)}>Garder</Button></div></section>
        <section className="panel"><div className="row" style={{ marginBottom: 12 }}><Icon name="target"/><h3>{plan.phase.titleFr}</h3></div><p className="caption">Votre niveau se construit avec des compétences réelles. La première étape : réparer les bases et parler sans attendre d’être parfait.</p><button className="text-button" onClick={() => onNavigate('progress')}>Voir mon parcours</button></section>
      </div>
    </div>
  </section>;
}

function Progress({ state, setState, toast, onNavigate, plan, stats, date, onCoach, onStart, onSettings, customLessons }) {
  const [journalLimit, setJournalLimit] = useState(5);
  const week = Array.from({ length: 7 }, (_, i) => {
    const key = addDays(date, i - 6);
    const minutes = state.events.filter(e => e.date === key && e.completed !== false).reduce((n, e) => n + (e.minutes || 0), 0);
    return { key, minutes, label: new Date(key + 'T12:00:00Z').toLocaleDateString('fr-FR', { weekday: 'short' }).slice(0, 2) };
  });
  const max = Math.max(60, ...week.map(d => d.minutes));
  const journal = state.journal.filter(j => j.text).slice().sort((a, b) => b.at - a.at);
  return <section className="page">
    <header className="page-header"><div><div className="eyebrow">Chaque effort compte</div><h1>Votre chemin vers C1</h1><p className="muted">Un cap de 400 jours. Un niveau à démontrer.</p></div><IconButton name="settings" label="Ajuster mon rythme" onClick={onSettings}/></header>
    <div className="stat-grid" style={{ marginBottom: 24 }}><div className="stat-box"><Icon name="flame"/><div className="stat-number">{stats.activeDays}</div><p className="caption">jours pratiqués</p></div><div className="stat-box"><Icon name="cards"/><div className="stat-number">{stats.totalReviews}</div><p className="caption">rappels effectués</p></div><div className="stat-box"><Icon name="clock"/><div className="stat-number">{(stats.totalMinutes / 60).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} h</div><p className="caption">temps enregistré</p></div></div>
    <div className="grid-2">
      <section className="panel"><div className="panel-header"><h2>Les sept derniers jours</h2><Pill tone="neutral">Minutes</Pill></div><div className="week-bars">{week.map(d => <div key={d.key} className="week-bar"><strong>{Math.round(d.minutes)}</strong><div className={'bar ' + (d.minutes ? 'active' : '')} style={{ height: Math.max(5, d.minutes / max * 115) }} aria-label={d.key + ' : ' + Math.round(d.minutes) + ' minutes'}/><span>{d.label}</span></div>)}</div><p className="caption" style={{ marginTop: 20 }}>Temps réellement enregistré pendant les étapes validées. Les pauses et les objectifs prévus ne sont pas ajoutés.</p></section>
      <section className="panel"><div className="panel-header"><h2>Votre rythme</h2><Pill>Jour {plan.day} / {plan.totalDays}</Pill></div><div className="stack-sm"><div className="row between"><span className="caption">En semaine</span><strong>{plan.weekdayMinutes} min / jour</strong></div><div className="row between"><span className="caption">Le week-end</span><strong>{plan.weekendMinutes / 60} h / jour</strong></div><div className="row between"><span className="caption">Temps prévu sur le parcours</span><strong>{Math.round(plan.plannedHours)} h</strong></div></div><p className="notice" style={{ marginTop: 20 }}>Répartissez les longues journées en plusieurs séances. Gardez une place pour écouter du français réel et parler avec une personne.</p></section>
    </div>
    <div className="grid-2" style={{ marginTop: 24 }}>
      <section className="panel"><h2>Le parcours de travail</h2><p className="caption" style={{ marginTop: 8 }}>Des étapes indicatives, ajustables selon vos acquis.</p><div className="timeline">{plan.stages.map(s => <article className={'timeline-item' + (plan.phase.startDay === s.startDay ? ' current' : '')} key={s.startDay}><div className="timeline-dot">{s.isFoundation ? <Icon name="book"/> : s.level}</div><div><h3>{s.titleFr}</h3><p>Jours {s.startDay}–{s.endDay}</p>{state.profile.arabicHelp && <Arabic className="caption">{s.titleAr}</Arabic>}</div></article>)}</div><p className="caption">Le calendrier ne valide pas un niveau automatiquement. Restez sur une étape tant que ses activités ne sont pas assez confortables.</p></section>
      <div className="stack"><section className="panel"><h2>Comment savoir si je progresse ?</h2><ul className="checklist"><li><Icon name="check" size={18}/><span>Comprendre l’essentiel avant d’afficher la traduction.</span></li><li><Icon name="check" size={18}/><span>Retrouver une expression après plusieurs jours.</span></li><li><Icon name="check" size={18}/><span>Raconter la même situation avec moins d’hésitations.</span></li><li><Icon name="check" size={18}/><span>Corriger un type d’erreur et réutiliser la bonne forme.</span></li><li><Icon name="check" size={18}/><span>Échanger avec une personne, puis demander un retour.</span></li></ul><Button tone="secondary" icon="chat" style={{ marginTop: 20 }} onClick={() => onCoach({ mode: 'lesson', topic: 'Bilan de mes compétences : pose-moi une question à la fois, évalue ma compréhension et ma production sans prétendre certifier mon niveau.' })}>Préparer mon bilan avec le coach</Button></section><section className="panel"><h3>Du français au-delà des cartes</h3><p className="caption" style={{ marginTop: 8 }}>Choisissez un contenu dont vous comprenez déjà une bonne partie. Notez trois expressions, puis racontez ce que vous avez compris.</p><div className="stack-sm" style={{ marginTop: 12 }}><a className="text-button" href="https://apprendre.tv5monde.com/fr" target="_blank" rel="noreferrer">TV5MONDE · vidéos et exercices</a><a className="text-button" href="https://francaisfacile.rfi.fr/fr/" target="_blank" rel="noreferrer">RFI · écouter avec un texte</a><a className="text-button" href="https://www.france-education-international.fr/diplome/dalf" target="_blank" rel="noreferrer">DALF · comprendre l’objectif C1</a></div></section></div>
    </div>
    <section className="panel" style={{ marginTop: 24 }}><MistakeNotebook state={state} setState={setState} toast={toast} onCoach={onCoach} onNavigate={onNavigate}/></section>
    {customLessons.length > 0 && <section className="panel" style={{ marginTop: 24 }}><div className="panel-header"><h2>Mes séances personnalisées</h2><Pill tone="neutral">{customLessons.length}</Pill></div><div className="list">{customLessons.slice(-10).reverse().map(l => <div className="row between" key={l.id}><div><strong>{l.title}</strong><p className="caption">{l.level}</p></div><IconButton name="play" label={'Reprendre ' + l.title} onClick={() => onStart(l)}/></div>)}</div></section>}
    <section className="panel" style={{ marginTop: 24 }}><div className="panel-header"><h2>Mon carnet d’expression</h2><Pill tone="neutral">{journal.length} récits</Pill></div>{journal.length ? <div className="list">{journal.slice(0, journalLimit).map(j => <article key={j.id} className="list-card"><div className="row between"><strong>{j.title}</strong><Pill tone="neutral">{j.level}</Pill></div><p className="caption">{new Date(j.date + 'T12:00:00Z').toLocaleDateString('fr-FR')}</p><p lang="fr" style={{ whiteSpace: 'pre-wrap', marginTop: 12, overflowWrap: 'anywhere' }}>{j.text}</p><Button tone="ghost" className="small" icon="spark" style={{ marginTop: 15 }} onClick={() => onCoach({ mode: 'feedback', text: j.text, topic: j.title })}>Demander un retour</Button></article>)}</div> : <Empty icon="edit" title="Vos propres mots ont leur place ici.">Après l’étape « Parler », enregistrez votre récit. Revenez le lire dans quelques semaines pour observer vos progrès.</Empty>}{journal.length > journalLimit && <Button tone="ghost" className="block" style={{ marginTop: 16 }} onClick={() => setJournalLimit(n => n + 5)}>Voir les récits précédents</Button>}</section>
  </section>;
}

function LessonChooser({ level, lessons, onClose, onChoose, onCoach }) {
  const [selected, setSelected] = useState(level);
  return <Sheet title="Choisir ma séance" onClose={onClose}><div className="filter-chips">{['A1', 'A2', 'B1', 'B2', 'C1'].map(l => <button key={l} className={selected === l ? 'active' : ''} onClick={() => setSelected(l)}>{l}</button>)}</div><p className="caption" style={{ marginBottom: 16 }}>25 séances guidées bilingues, à refaire pour gagner en aisance. Votre coach peut créer d’autres séances sur vos propres situations.</p><div className="list">{lessons.filter(l => l.level === selected).map(l => <button className="list-card row between" style={{ textAlign: 'left', width: '100%' }} key={l.id} onClick={() => onChoose(l)}><div><strong>{l.title}</strong><Arabic className="caption">{l.summaryAr}</Arabic></div><Icon name="play"/></button>)}</div><Button className="block" tone="secondary" icon="spark" style={{ marginTop: 20 }} onClick={onCoach}>Créer une séance avec mon coach</Button></Sheet>;
}
