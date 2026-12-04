'use client';
import { useEffect, useRef, useState } from 'react';
import { buildChatGPTPrompt, parseLessonImport, validateCoachResponse } from '../lib/coach.mjs';
import { Arabic, Button, Icon, Pill, Sheet } from './ui';

export default function CoachSheet({ context = {}, state, onClose, onLesson, onSavePhrase, toast }) {
  const [mode, setMode] = useState(context.mode || 'lesson'), [topic, setTopic] = useState(context.topic || 'La vie quotidienne en France'), [text, setText] = useState(context.text || ''), [available, setAvailable] = useState(false), [checked, setChecked] = useState(false), [token, setToken] = useState(''), [busy, setBusy] = useState(false), [result, setResult] = useState(null), [error, setError] = useState(''), [showPrompt, setShowPrompt] = useState(false), [importText, setImportText] = useState('');
  const controller = useRef(null);
  useEffect(() => {
    const ctrl = new AbortController();
    try { setToken(sessionStorage.getItem('learn-french-coach-access') || ''); } catch {}
    fetch('/api/coach/status', { signal: ctrl.signal, cache: 'no-store' }).then(r => r.ok ? r.json() : { available: false }).then(r => { setAvailable(r.available === true); setChecked(true); }).catch(e => { if (e.name !== 'AbortError') setChecked(true); });
    return () => { ctrl.abort(); controller.current?.abort(); };
  }, []);
  const prompt = buildChatGPTPrompt({ mode, level: state.profile.level, topic, text, lesson: context.lesson, arabicHelp: state.profile.arabicHelp });
  async function copyPrompt() {
    setShowPrompt(true);
    try { await navigator.clipboard.writeText(prompt); toast('Consigne copiée. Collez-la dans ChatGPT.'); } catch { toast('Sélectionnez la consigne ci-dessous pour la copier.'); }
  }
  async function request() {
    if (mode !== 'lesson' && !text.trim()) { setError('Ajoutez d’abord la phrase ou votre réponse.'); return; }
    if (token.length < 24) { setError('Saisissez le code d’accès privé du coach intégré. Ce n’est pas une clé OpenAI.'); return; }
    setBusy(true); setResult(null); setError('');
    const ctrl = new AbortController(); controller.current = ctrl;
    const timeout = setTimeout(() => ctrl.abort(), 55000);
    try {
      try { sessionStorage.setItem('learn-french-coach-access', token); } catch {}
      const r = await fetch('/api/coach', { method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token }, body: JSON.stringify({ mode, level: state.profile.level, topic, text, arabicHelp: state.profile.arabicHelp, ...(context.lesson ? { lesson: context.lesson } : {}) }), signal: ctrl.signal });
      const data = await r.json();
      if (!r.ok) throw new Error(data.error?.message || 'Le coach est indisponible pour le moment.');
      setResult({ ...validateCoachResponse(data, mode), sourceText: text, sourceMode: mode });
    } catch (err) { if (!ctrl.signal.aborted || controller.current === ctrl) setError(err.name === 'AbortError' ? 'Le coach met trop de temps à répondre. Réessayez ou continuez dans ChatGPT.' : err.message); }
    finally { clearTimeout(timeout); setBusy(false); }
  }
  function importLesson() {
    try { const lesson = parseLessonImport(importText); onLesson(lesson); } catch (err) { setError(err.message || 'Le contenu doit être une séance JSON valide.'); }
  }
  return <Sheet title="Votre coach de français" onClose={onClose} wide>
    <div className="stack">
      <div className="row between"><Pill>{state.profile.level} · Aide en arabe</Pill><Pill tone="neutral">{available ? 'Coach intégré disponible' : 'Avec votre ChatGPT'}</Pill></div>
      <p className="muted">Pratiquez sur vos propres situations. Demandez des corrections utiles et réutilisez aussitôt la bonne formulation.</p>
      <div className="tabs" role="tablist" aria-label="Activité du coach" style={{ marginBottom: 0 }}>
        {[['lesson', 'Ma séance'], ['feedback', 'Corriger'], ['explain', 'Expliquer']].map(([id, label]) => <button key={id} role="tab" aria-selected={mode === id} disabled={busy} onClick={() => { setMode(id); setResult(null); setError(''); }}>{label}</button>)}
      </div>
      <label>Votre situation<input maxLength={300} value={topic} disabled={busy} onChange={e => { setTopic(e.target.value); setResult(null); }} placeholder="Au travail, chez le médecin, avec des amis…"/></label>
      {mode !== 'lesson' && <label>{mode === 'feedback' ? 'Votre réponse en français' : 'La phrase à comprendre'}<textarea lang="fr" maxLength={4000} rows={5} value={text} disabled={busy} onChange={e => { setText(e.target.value); setResult(null); }} placeholder={mode === 'feedback' ? 'Racontez avec vos mots…' : 'Collez une phrase en français…'}/></label>}
      {available && <div className="coach-card stack">
        <h3>Pratiquer ici</h3>
        {!token && <p className="caption">Le coach intégré utilise votre accès privé. Le texte envoyé sera traité par OpenAI uniquement lorsque vous appuyez sur ce bouton.</p>}
        <label>Code d’accès privé<input type="password" autoComplete="off" maxLength={200} value={token} onChange={e => setToken(e.target.value)} placeholder="Votre code d’accès au coach"/></label>
        <Button icon="spark" disabled={busy} onClick={request}>{busy ? 'Le coach prépare sa réponse…' : mode === 'lesson' ? 'Créer ma séance' : mode === 'feedback' ? 'Obtenir un retour' : 'Comprendre cette phrase'}</Button>
        <p className="caption">Votre code reste dans cet onglet. Aucune clé OpenAI n’est enregistrée dans l’application.</p>
      </div>}
      {error && <p className="notice error" role="alert">{error}</p>}
      {result?.lesson && <div className="panel stack"><Pill>Nouvelle séance · {result.lesson.level}</Pill><h3>{result.lesson.title}</h3><Arabic>{result.lesson.summaryAr}</Arabic><Button icon="play" onClick={() => onLesson(result.lesson)}>Commencer cette séance</Button></div>}
      {result?.feedback && <div className="panel stack"><h3>Une version plus naturelle</h3><p lang="fr">{result.feedback.corrected}</p><Arabic>{result.feedback.explanationAr}</Arabic><div className="notice">{result.feedback.strength}</div><h3>À vous de répondre</h3><p lang="fr">{result.feedback.nextPrompt}</p><Button tone="secondary" icon="plus" onClick={() => onSavePhrase({ fr: result.feedback.corrected, ar: result.feedback.explanationAr, noteAr: 'Correction du coach · à vérifier dans son contexte.' }, { level: state.profile.level, id: 'coach' })}>Garder cette correction</Button></div>}
      {result?.explanation && <div className="panel stack"><h3>Le sens</h3><Arabic>{result.explanation.meaningAr}</Arabic><p lang="fr">{result.explanation.simpleFrench}</p><div className="notice" lang="fr">{result.explanation.example}</div><Button icon="plus" tone="secondary" onClick={() => onSavePhrase({ fr: result.sourceText, ar: result.explanation.meaningAr }, { id: 'coach', level: state.profile.level })}>Créer une carte</Button></div>}
      <div className="coach-card stack">
        <div className="row"><span className="pillar-icon"><Icon name="chat"/></span><div><h3>Continuer dans ChatGPT</h3><p className="caption">Une consigne adaptée à votre niveau.</p></div></div>
        <p className="caption">{checked && !available ? 'Le coach intégré n’est pas encore activé. Vous pouvez déjà utiliser votre compte ChatGPT : copiez la consigne, ouvrez ChatGPT et collez-la.' : 'Vous pouvez aussi poursuivre la séance dans votre compte ChatGPT.'}</p>
        <div className="row wrap"><Button tone="secondary" icon="copy" onClick={copyPrompt}>Copier la consigne</Button><a className="button ghost" href="https://chatgpt.com/" target="_blank" rel="noreferrer">Ouvrir ChatGPT</a></div>
        <button className="text-button" onClick={() => setShowPrompt(x => !x)}>{showPrompt ? 'Masquer la consigne' : 'Voir la consigne préparée'}</button>
        {showPrompt && <textarea className="prompt-box" aria-label="Consigne à copier dans ChatGPT" readOnly value={prompt} rows={9} onFocus={e => e.target.select()}/>}
      </div>
      <details className="details"><summary>Importer une séance créée par ChatGPT</summary><p className="caption">Demandez la séance au format JSON indiqué dans la consigne, puis collez la réponse. Elle sera vérifiée avant d’être ajoutée à vos séances.</p><label>Réponse JSON<textarea rows={5} value={importText} onChange={e => setImportText(e.target.value)} maxLength={60000} spellCheck={false}/></label><Button tone="secondary" className="block" style={{ marginTop: 12 }} disabled={!importText.trim()} onClick={importLesson}>Ajouter ma séance</Button></details>
      <p className="caption">Le coach peut se tromper. Une correction de texte n’est pas une évaluation de votre accent. Vos enregistrements ne sont pas envoyés automatiquement.</p>
    </div>
  </Sheet>;
}
