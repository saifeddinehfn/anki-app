'use client';
import { useEffect, useMemo, useRef, useState } from 'react';
import { addActivity, cardFingerprint, computeDue, createCard, dayKey, mergeImportedCards, reviewPreview, scheduleReview } from '../lib/learning.mjs';
import { LESSONS } from '../lib/lessons.mjs';
import { Arabic, Button, Empty, Icon, IconButton, Pill, Sheet } from './ui';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const shardCache = new Map();
function isArabic(text) { return /[\u0600-\u06ff]/.test(text || ''); }
function Meaning({ text }) { return isArabic(text) ? <Arabic>{text}</Arabic> : <span>{text}</span>; }
function dueLabel(card, now) {
  if (card.suspended) return 'En pause';
  if (card.dueAt <= now) return 'À revoir';
  return 'Le ' + new Date(card.dueAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', timeZone: 'Africa/Casablanca' });
}
export function CardEditor({ card, onSave, onClose, level = 'A2' }) {
  const [front, setFront] = useState(card?.front || ''), [back, setBack] = useState(card?.back || ''), [notes, setNotes] = useState(card?.notes || ''), [cardLevel, setCardLevel] = useState(card?.level || level), [error, setError] = useState('');
  function save(e) {
    e.preventDefault();
    try { onSave(createCard({ ...card, front, back, notes, level: cardLevel })); } catch (err) { setError(err.message); }
  }
  return <Sheet title={card?.id ? 'Modifier ma carte' : 'Une expression à retenir'} onClose={onClose}>
    <form className="form-grid" onSubmit={save}>
      <p className="caption">Une phrase utile, un sens clair, un contexte. Écrivez une traduction en arabe ou une explication simple en français.</p>
      <label>La phrase en français<textarea lang="fr" dir="ltr" required maxLength={3000} rows={3} value={front} onChange={e => setFront(e.target.value)} placeholder="J’aimerais prendre rendez-vous."/></label>
      <label>Le sens<textarea required dir="auto" maxLength={5000} rows={3} value={back} onChange={e => setBack(e.target.value)} placeholder="أودّ حجز موعد."/></label>
      <label>Mon contexte ou ma remarque <span className="field-help">Facultatif</span><textarea dir="auto" maxLength={8000} rows={2} value={notes} onChange={e => setNotes(e.target.value)} placeholder="Une expression polie pour appeler un cabinet."/></label>
      <label>Niveau de travail<select value={cardLevel} onChange={e => setCardLevel(e.target.value)}>{LEVELS.map(l => <option key={l}>{l}</option>)}</select></label>
      {error && <p className="notice error" role="alert">{error}</p>}
      <Button type="submit" icon="check">Enregistrer la carte</Button>
    </form>
  </Sheet>;
}

export default function CardsView({ state, setState, now, speech, toast, onCoach, requestedMode = 'review', language = 'fr' }) {
  const [mode, setMode] = useState(requestedMode), [editing, setEditing] = useState(null), [deleting, setDeleting] = useState(null), [revealed, setRevealed] = useState(false), [direction, setDirection] = useState('understand'), [search, setSearch] = useState(''), [listLimit, setListLimit] = useState(25), [reviewed, setReviewed] = useState(0);
  const ar=language==='ar';
  const ratingLock = useRef('');
  const due = useMemo(() => computeDue(state.cards, Math.max(now, Date.now())), [state.cards, now]);
  const active = due[0];
  const correction = active?.deck === 'Mes corrections';
  const choices = active ? reviewPreview(active, now) : null;
  const today=dayKey(now);
  const newToday=state.cards.filter(c=>dayKey(c.createdAt||0)===today&&c.reviews===0).length;
  const newLimit=state.profile.newCardsPerDay||10;
  useEffect(() => { setMode(requestedMode); }, [requestedMode]);
  useEffect(() => { setRevealed(false); ratingLock.current = ''; speech.stop(); }, [active?.id, active?.reviews, direction]);
  const filtered = useMemo(() => {
    const q = search.toLocaleLowerCase('fr').trim();
    return state.cards.filter(c => !q || (c.front + ' ' + c.back + ' ' + c.notes).toLocaleLowerCase('fr').includes(q));
  }, [state.cards, search]);
  function save(card) {
    const duplicate = state.cards.find(c => c.id !== card.id && cardFingerprint(c) === cardFingerprint(card));
    if (duplicate) { toast('Cette expression existe déjà dans vos cartes.'); return; }
    setState(s => ({ ...s, cards: s.cards.some(c => c.id === card.id) ? s.cards.map(c => c.id === card.id ? card : c) : [...s.cards, card] }));
    setEditing(null); toast('Carte enregistrée.'); setMode('mine');
  }
  function rate(rating) {
    if (!active || !revealed) return;
    const key = active.id + ':' + active.reviews;
    if (ratingLock.current === key) return;
    ratingLock.current = key;
    speech.stop();
    const time = Date.now();
    setState(s => {
      const current = s.cards.find(c => c.id === active.id);
      if (!current || current.reviews !== active.reviews) return s;
      const next = { ...s, cards: s.cards.map(c => c.id === current.id ? scheduleReview(c, rating, time) : c) };
      return addActivity(next, 'recall', { id: 'review-' + current.id + '-' + time, date: dayKey(time), at: time, minutes: 0, reviews: 1, cardId: current.id });
    });
    setReviewed(n => n + 1); setRevealed(false);
  }
  function remove(card) {
    setState(s => ({ ...s, cards: s.cards.filter(c => c.id !== card.id) }));
    setDeleting(null);
    toast('Carte supprimée.', () => setState(s => ({ ...s, cards: s.cards.some(c => c.id === card.id) ? s.cards : [...s.cards, card] })), 'Annuler');
  }
  function seed() {
    const starters = LESSONS.filter(l => l.level === 'A2').flatMap(l => l.chunks.map((c, i) => ({ front: c.fr, back: c.ar, notes: c.noteAr, level: 'A2', sourceId: l.id + '-chunk-' + i }))).slice(0, 5);
    setState(s => mergeImportedCards(s, starters)); setMode('review'); toast('5 expressions de départ ajoutées.');
  }
  return <div className="page">
    <header className="page-header"><div><div className="eyebrow">Mémoriser pour parler</div><h1>{ar?'بطاقاتي':'Mes cartes'}</h1><p className="muted">{ar?'راجع البطاقات القديمة قبل ما تزيد جمل جديدة.':'Retrouver les mots au bon moment.'}</p></div><Button icon="plus" className="small" onClick={() => setEditing({})}>Ajouter</Button></header>
    <div className="anki-hints"><Pill tone="neutral">{ar?'للمراجعة':'À revoir'} : {due.length}</Pill><Pill tone="neutral">{ar?'الجديد اليوم':'Nouvelles aujourd’hui'} : {newToday}/{newLimit}</Pill><span className="caption">{ar?'ابدأ بالمراجعة، ومن بعد 5 حتى 10 جمل من الحياة اليومية.':'Priorité aux révisions. Ajoutez seulement 5 à 10 phrases utiles par jour.'}</span></div>
    <div className="tabs" role="tablist" aria-label="Mes cartes">
      {[['review', (ar?'المراجعة':'À réviser') + (due.length ? ' · ' + due.length : '')], ['mine', ar?'بطاقاتي':'Mes cartes'], ['library', ar?'10 000 جملة':'10 000 phrases']].map(([id, label]) => <button key={id} role="tab" aria-selected={mode === id} onClick={() => { setMode(id); speech.stop(); }}>{label}</button>)}
    </div>
    {mode === 'review' && <section aria-label="Révision des cartes">
      {!active ? <div className="panel"><Empty icon={state.cards.length ? 'check' : 'cards'} title={state.cards.length ? 'C’est bon pour le moment !' : 'Vos premiers mots, vos premières cartes.'} action={<div className="row wrap">{!state.cards.length && <Button icon="plus" onClick={seed}>Commencer avec 5 expressions</Button>}<Button tone="secondary" onClick={() => setMode('library')}>Explorer les phrases</Button></div>}><p>{state.cards.length ? 'Les cartes reviennent lorsqu’elles sont à revoir. Continuez avec une séance d’écoute ou de conversation.' : 'Choisissez quelques expressions qui vous servent vraiment. Les anciennes cartes de ce navigateur sont conservées.'}</p>{state.cards.some(c => !c.suspended && c.dueAt > now) && <p className="caption">Prochaine révision : {new Date(Math.min(...state.cards.filter(c => !c.suspended && c.dueAt > now).map(c => c.dueAt))).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short', timeZone: 'Africa/Casablanca' })}.</p>}</Empty></div> : <>
        <div className="card-controls"><div className="row"><Pill>{due.length} à revoir</Pill><span className="caption">{reviewed} revue{reviewed > 1 ? 's' : ''} ici</span></div>{correction ? <Pill tone="red">Exercice de correction</Pill> : <label>Sens<select value={direction} onChange={e => setDirection(e.target.value)}><option value="understand">Comprendre</option><option value="produce">Produire en français</option></select></label>}</div>
        <div className="flashcard">
          <div className="card-eyebrow">{correction ? 'Retrouver la forme correcte' : direction === 'produce' ? 'Comment le dire en français ?' : 'Quel est le sens de cette phrase ?'}</div>
          <div className={'front' + (!correction && direction === 'produce' && isArabic(active.back) ? ' arabic' : '')} dir={!correction && direction === 'produce' ? 'auto' : 'ltr'} lang={!correction && direction === 'produce' && isArabic(active.back) ? 'ar' : 'fr'}>{correction ? active.front : direction === 'produce' ? active.back : active.front}</div>
          {!correction && direction === 'understand' && <Button tone="ghost" className="small" icon={speech.playing === active.id ? 'stop' : 'volume'} onClick={() => speech.playing === active.id ? speech.stop() : speech.speak(active.front, { id: active.id, rate: state.profile.speechRate })}>Écouter</Button>}
          {revealed ? <div className="answer">{correction ? <><span lang="fr">{active.back}</span><div className="row" style={{ justifyContent: 'center', marginTop: 14 }}><IconButton name={speech.playing === active.id ? 'stop' : 'volume'} label="Écouter la forme correcte" onClick={() => speech.playing === active.id ? speech.stop() : speech.speak(active.back, { id: active.id, rate: state.profile.speechRate })}/></div></> : direction === 'produce' ? <><span lang="fr">{active.front}</span><div className="row" style={{ justifyContent: 'center', marginTop: 14 }}><IconButton name={speech.playing === active.id ? 'stop' : 'volume'} label="Écouter la réponse" onClick={() => speech.playing === active.id ? speech.stop() : speech.speak(active.front, { id: active.id })}/></div></> : <Meaning text={active.back}/>} {active.notes && <p className="caption" dir="auto">{active.notes}</p>}</div> : <><Button icon="eye" onClick={() => setRevealed(true)}>Voir la réponse</Button><p className="caption">Essayez d’abord de répondre à voix haute.</p></>}
        </div>
        {revealed && <><p className="caption" style={{ textAlign: 'center', marginTop: 20 }}>Avez-vous retrouvé la réponse sans aide ?</p><div className="rating-grid">{[['again', 'À revoir'], ['hard', 'Difficile'], ['good', 'Bien'], ['easy', 'Facile']].map(([id, label]) => <button className="rating-button" key={id} onClick={() => rate(id)}><span>{label}</span><small>{choices[id].label}</small></button>)}</div></>}
        <p className="caption" style={{ marginTop: 18 }}>{ar?'Again إلا نسيت، Hard إذا صحيحة بصعوبة، Good إذا صحيحة، Easy إذا جاوبتي فوراً.':'Again si oubli, Hard si juste mais difficile, Good si rappel correct, Easy si rappel immédiat. Le calendrier est inspiré de SM-2, pas d’Anki FSRS.'}</p>
      </>}
    </section>}
    {mode === 'mine' && <section>
      <div className="search-field" style={{ marginBottom: 17 }}><Icon name="search"/><input aria-label="Rechercher dans mes cartes" placeholder="Retrouver une expression…" value={search} onChange={e => { setSearch(e.target.value); setListLimit(25); }}/></div>
      <div className="section-heading"><p className="caption">{filtered.length} carte{filtered.length > 1 ? 's' : ''}</p><span className="caption">Sauvegardées sur cet appareil</span></div>
      {!filtered.length ? <Empty title={search ? 'Aucune carte correspondante' : 'Un carnet qui vous ressemble'} action={<Button onClick={() => setEditing({})} icon="plus">Créer une carte</Button>}>Enregistrez les phrases que vous souhaitez réutiliser.</Empty> : <div className="list">{filtered.slice(0, listLimit).map(c => <article key={c.id} className="list-card">
        <div className="row between"><Pill tone={c.suspended ? 'neutral' : 'blue'}>{c.level} · {dueLabel(c, now)}</Pill><IconButton name={speech.playing === c.id ? 'stop' : 'volume'} label="Écouter cette carte" onClick={() => speech.playing === c.id ? speech.stop() : speech.speak(c.deck === 'Mes corrections' ? c.back : c.front, { id: c.id, rate: state.profile.speechRate })}/></div>
        <p className="french" lang="fr" style={{ marginTop: 12 }}>{c.front}</p><div style={{ marginTop: 8 }}><Meaning text={c.back}/></div>
        <div className="card-actions"><Button tone="ghost" className="small" icon="edit" onClick={() => setEditing(c)}>Modifier</Button><Button tone="ghost" className="small" icon={c.suspended ? 'play' : 'pause'} onClick={() => setState(s => ({ ...s, cards: s.cards.map(x => x.id === c.id ? { ...x, suspended: !x.suspended } : x) }))}>{c.suspended ? 'Reprendre' : 'Pause'}</Button><IconButton name="trash" label="Supprimer cette carte" onClick={() => setDeleting(c)}/></div>
      </article>)}</div>}
      {filtered.length > listLimit && <Button className="block" tone="ghost" style={{ marginTop: 18 }} onClick={() => setListLimit(n => n + 25)}>Afficher 25 cartes de plus</Button>}
    </section>}
    {mode === 'library' && <SentenceLibrary state={state} speech={speech} onSave={item => {
      if (state.cards.some(c => c.sourceId === item.id || c.front === item.fr)) { toast('Cette phrase est déjà dans vos cartes.'); return; }
      setEditing({ front: item.fr, back: item.ar || '', level: item.level, sourceId: item.id, sourceUrl: item.source?.url || '', sourceAuthor: item.source?.author || '' });
    }} onCoach={onCoach}/>}
    {editing && <CardEditor key={editing.id || editing.sourceId || 'new'} card={editing} level={state.profile.level} onClose={() => setEditing(null)} onSave={save}/>}
    {deleting && <Sheet title="Supprimer cette carte ?" onClose={() => setDeleting(null)}><div className="stack"><p lang="fr">{deleting.front}</p><p className="caption">Vous pourrez annuler immédiatement après la suppression. Exportez une sauvegarde dans les réglages pour conserver vos cartes.</p><Button tone="danger" icon="trash" onClick={() => remove(deleting)}>Supprimer la carte</Button><Button tone="ghost" onClick={() => setDeleting(null)}>Conserver</Button></div></Sheet>}
  </div>;
}

function SentenceLibrary({ state, speech, onSave, onCoach }) {
  const [catalog, setCatalog] = useState(null), [level, setLevel] = useState(state.profile.level), [sentences, setSentences] = useState([]), [topic, setTopic] = useState('all'), [search, setSearch] = useState(''), [limit, setLimit] = useState(20), [busy, setBusy] = useState(true), [error, setError] = useState(''), [retry, setRetry] = useState(0), [arabicOnly, setArabicOnly] = useState(false);
  useEffect(() => {
    const ctrl = new AbortController();
    fetch('/data/catalog.json', { signal: ctrl.signal }).then(r => { if (!r.ok) throw Error(); return r.json(); }).then(setCatalog).catch(e => { if (e.name !== 'AbortError') setError('La bibliothèque est indisponible. Vérifiez votre connexion et réessayez.'); });
    return () => ctrl.abort();
  }, [retry]);
  useEffect(() => {
    if (!catalog) return;
    let stale = false;
    setBusy(true); setError(''); setLimit(20); setSentences([]);
    const levels = level === 'all' ? LEVELS : [level];
    Promise.all(levels.map(async l => {
      if (shardCache.has(l)) return shardCache.get(l);
      const entry = catalog.levels.find(x => x.id === l);
      if (!entry) return [];
      const r = await fetch(entry.path); if (!r.ok) throw Error();
      const items = await r.json(); if (!Array.isArray(items)) throw Error();
      shardCache.set(l, items); return items;
    })).then(groups => { if (!stale) setSentences(groups.flat()); }).catch(() => { if (!stale) setError('Impossible de charger ce niveau. Réessayez quand la connexion sera rétablie.'); }).finally(() => { if (!stale) setBusy(false); });
    return () => { stale = true; };
  }, [catalog, level, retry]);
  const filtered = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('fr');
    return sentences.filter(s => (topic === 'all' || s.topic === topic) && (!arabicOnly || !!s.ar) && (!q || (s.fr + ' ' + (s.ar || '')).toLocaleLowerCase('fr').includes(q)));
  }, [sentences, topic, search, arabicOnly]);
  const saved = useMemo(() => new Set(state.cards.flatMap(c => [c.sourceId, c.front])), [state.cards]);
  return <section>
    <div className="notice" style={{ marginBottom: 18 }}><strong>Des phrases pour la vraie vie.</strong> Choisissez un contexte, écoutez et gardez seulement ce qui vous sera utile. <span className="caption">Difficulté estimée ; ce n’est pas un classement certifié des phrases les plus fréquentes.</span></div>
    <div className="filters"><div className="search-field"><Icon name="search"/><input aria-label="Rechercher dans la bibliothèque" value={search} placeholder="Un mot, une situation…" onChange={e => { setSearch(e.target.value); setLimit(20); }}/></div>
      <label className="sr-only" htmlFor="library-level">Niveau</label><select id="library-level" value={level} onChange={e => { setLevel(e.target.value); setLimit(20); }}><option value="all">Tous les niveaux</option>{LEVELS.map(l => <option key={l} value={l}>{l}</option>)}</select>
      <label className="sr-only" htmlFor="library-topic">Thème</label><select id="library-topic" value={topic} onChange={e => { setTopic(e.target.value); setLimit(20); }}><option value="all">Tous les thèmes</option>{catalog?.topics?.map(t => <option key={t.id} value={t.id}>{t.labelFr}</option>)}</select>
    </div>
    <label className="row caption" style={{ marginBottom: 16, fontWeight: 500 }}><input type="checkbox" checked={arabicOnly} onChange={e => { setArabicOnly(e.target.checked); setLimit(20); }}/>Avec une traduction arabe</label>
    <p className="caption" role="status" style={{ marginBottom: 15 }}>{busy && !error ? 'Chargement des phrases…' : !error ? filtered.length.toLocaleString('fr-FR') + ' phrases dans cette sélection' : ''}</p>
    {error && <div className="notice error" role="alert">{error}<Button tone="ghost" className="small" onClick={() => setRetry(n => n + 1)}>Réessayer</Button></div>}
    {!busy && !error && !filtered.length && <Empty title="Aucune phrase dans cette sélection">Essayez un autre thème ou un autre niveau.</Empty>}
    <div className="list">{filtered.slice(0, limit).map(item => <LibraryPhrase key={item.id} item={item} showArabic={state.profile.arabicHelp} speech={speech} saved={saved.has(item.id) || saved.has(item.fr)} onSave={onSave} onCoach={onCoach}/>)}</div>
    {filtered.length > limit && <Button tone="ghost" className="block" style={{ marginTop: 18 }} onClick={() => setLimit(n => n + 20)}>Afficher 20 phrases de plus</Button>}
    <details className="details"><summary>Sources et niveaux</summary><p className="caption">Phrases de Tatoeba, attribuées à leur auteur et utilisables sous licence CC BY 2.0 FR. Les niveaux sont des estimations de difficulté, pas une validation du CECRL. Certaines phrases n’ont pas de traduction arabe : ajoutez votre propre sens ou demandez une explication au coach.</p><p className="caption">La sélection favorise le vocabulaire fréquent et des contextes courants. Elle ne prouve pas que chaque phrase est couramment prononcée en France. Les voix de l’appareil sont synthétiques.</p><a className="text-button" href="https://tatoeba.org/en/downloads" target="_blank" rel="noreferrer">Consulter le corpus Tatoeba</a></details>
  </section>;
}

function LibraryPhrase({ item, speech, showArabic, saved, onSave, onCoach }) {
  const [meaning, setMeaning] = useState(false), [native, setNative] = useState(!!item.audio?.url);
  return <article className="list-card">
    <div className="row between"><Pill>{item.level}</Pill><IconButton name={speech.playing === item.id ? 'stop' : 'volume'} label="Écouter la phrase" onClick={() => speech.playing === item.id ? speech.stop() : speech.speak(item.fr, { id: item.id, rate: .9, audioUrl: native ? item.audio?.url : null })}/></div>
    <p className="french" lang="fr" style={{ marginTop: 12 }}>{item.fr}</p>
    {item.ar && meaning && <Arabic>{item.ar}</Arabic>}
    <div className="card-actions">
      {item.ar && showArabic && <Button tone="ghost" className="small" icon="eye" onClick={() => setMeaning(x => !x)}>{meaning ? 'Masquer le sens' : 'Voir le sens'}</Button>}
      {!item.ar && <Button tone="ghost" className="small" icon="spark" onClick={() => onCoach({ mode: 'explain', text: item.fr, topic: item.topic })}>Expliquer</Button>}
      <Button tone={saved ? 'ghost' : 'secondary'} className="small" icon={saved ? 'check' : 'plus'} disabled={saved} onClick={() => onSave(item)}>{saved ? 'Dans mes cartes' : 'Garder'}</Button>
    </div>
    {item.audio?.url && <button className="text-button" onClick={() => { speech.stop(); setNative(x => !x); }}>{native ? 'Voix de l’appareil' : 'Enregistrement humain'}</button>}
    <div className="source-line"><a href={item.source?.url} target="_blank" rel="noreferrer">Tatoeba · {item.source?.author || 'contributeur'}</a><span>CC BY 2.0 FR</span></div>
    {item.ar && meaning && item.arabicSource && <div className="source-line"><a href={item.arabicSource.url} target="_blank" rel="noreferrer">Traduction · {item.arabicSource.author}</a><span>{item.arabicSource.license}</span></div>}
    {native && item.audio?.url && <div className="source-line"><a href={item.audio.attributionUrl || item.source?.url} target="_blank" rel="noreferrer">Audio · {item.audio.author}</a><span>{item.audio.license}</span></div>}
  </article>;
}
