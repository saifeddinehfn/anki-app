'use client';

import { useState } from 'react';
import { cardFingerprint } from '../lib/learning.mjs';
import { createMistake, listMistakes, makeCorrectionCard, MAX_PERSONAL_MISTAKES } from '../lib/mistakes.mjs';
import { Arabic, Button, Icon, Pill, Sheet } from './ui';

const empty = { incorrect: '', corrected: '', explanation: '' };

export default function MistakeNotebook({ state, setState, toast, onCoach, onNavigate }) {
  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [draft, setDraft] = useState(empty);
  const [error, setError] = useState('');
  const [limit, setLimit] = useState(4);
  const mistakes = listMistakes(state.sessions);
  const existing = new Set(state.cards.map(card => card.sourceId).filter(Boolean));

  function openEditor(entry = null) {
    setEditing(entry);
    setDraft(entry ? { incorrect: entry.incorrect, corrected: entry.corrected, explanation: entry.explanation || '' } : { ...empty });
    setError(''); setEditorOpen(true);
  }
  function closeEditor() { setEditorOpen(false); setEditing(null); setError(''); }
  function save(event) {
    event.preventDefault();
    try {
      const entry = createMistake(draft, editing?.at || Date.now(), editing?.id || null);
      if (!editing && mistakes.length >= MAX_PERSONAL_MISTAKES) throw new Error('Votre carnet contient 500 corrections. Exportez vos données avant de continuer.');
      const duplicate = mistakes.some(item => item.id !== editing?.id
        && item.incorrect.toLocaleLowerCase('fr') === entry.incorrect.toLocaleLowerCase('fr')
        && item.corrected.toLocaleLowerCase('fr') === entry.corrected.toLocaleLowerCase('fr'));
      if (duplicate) throw new Error('Cette correction se trouve déjà dans votre carnet.');
      setState(previous => ({
        ...previous,
        sessions: editing
          ? previous.sessions.map(item => item.id === editing.id ? entry : item)
          : [...previous.sessions, entry],
      }));
      closeEditor();
      toast(editing ? 'Correction modifiée.' : 'Erreur ajoutée à votre carnet.');
    } catch (cause) { setError(cause.message); }
  }
  function remove(entry) {
    setState(previous => ({ ...previous, sessions: previous.sessions.filter(item => item.id !== entry.id) }));
    toast('Correction retirée du carnet.', () => setState(previous => ({
      ...previous,
      sessions: previous.sessions.some(item => item.id === entry.id) ? previous.sessions : [...previous.sessions, entry],
    })), 'Annuler');
  }
  function turnIntoCard(entry) {
    try {
      const card = makeCorrectionCard(entry, state.profile.level);
      if (state.cards.some(item => item.sourceId === card.sourceId || cardFingerprint(item) === cardFingerprint(card))) {
        toast('Une carte existe déjà pour cette correction.'); return;
      }
      setState(previous => previous.cards.some(item => item.sourceId === card.sourceId || cardFingerprint(item) === cardFingerprint(card))
        ? previous : { ...previous, cards: [...previous.cards, card] });
      toast('Carte de correction ajoutée. Elle sera proposée à la révision.');
    } catch (cause) { toast(cause.message); }
  }

  return <div className="stack" id="mes-erreurs">
    <header className="row between wrap">
      <div><div className="eyebrow">Réparer les bases</div><h2>Mon carnet d’erreurs</h2></div>
      <Pill tone="neutral">{mistakes.length} correction{mistakes.length > 1 ? 's' : ''}</Pill>
    </header>
    <p className="muted">Une erreur corrigée puis réutilisée vous fait progresser. Notez votre phrase, sa version correcte et, si possible, la règle.</p>
    <Button icon="plus" className="block" onClick={() => openEditor()}>Ajouter une erreur corrigée</Button>
    {!mistakes.length && <div className="mistake-empty">
      <Icon name="edit" size={26}/>
      <p><strong>Exemple :</strong> « Je suis 25 ans » → « J’ai 25 ans ».</p>
      <Arabic>سجّل أخطاءك المتكررة، ثم راجع التصحيح ببطاقة قصيرة.</Arabic>
    </div>}
    <div className="stack-sm">
      {mistakes.slice(0, limit).map(item => <article className="mistake-entry" key={item.id}>
        <div className="row between wrap"><Pill tone="red">À corriger</Pill><span className="caption">{new Date(item.at).toLocaleDateString('fr-FR', { timeZone: 'Africa/Casablanca' })}</span></div>
        <div className="mistake-pair">
          <div><small>Votre première phrase</small><p lang="fr" dir="ltr">{item.incorrect}</p></div>
          <div className="mistake-fixed"><small>La bonne formulation</small><p lang="fr" dir="ltr">{item.corrected}</p></div>
        </div>
        {item.explanation && <div className="mistake-rule" dir="auto"><strong>À retenir</strong><p>{item.explanation}</p></div>}
        <div className="row wrap mistake-actions">
          <Button tone={existing.has('correction:' + item.id) ? 'ghost' : 'secondary'} className="small" icon={existing.has('correction:' + item.id) ? 'check' : 'cards'} disabled={existing.has('correction:' + item.id)} onClick={() => turnIntoCard(item)}>{existing.has('correction:' + item.id) ? 'Carte enregistrée' : 'Créer une carte'}</Button>
          <Button tone="ghost" className="small" icon="edit" onClick={() => openEditor(item)}>Modifier</Button>
          <Button tone="ghost" className="small" icon="spark" onClick={() => onCoach({ mode: 'feedback', text: item.incorrect, topic: 'Corrige cette phrase et explique une seule règle simple.' })}>Coach</Button>
          <Button tone="danger" className="small" icon="trash" onClick={() => remove(item)}>Supprimer</Button>
        </div>
      </article>)}
    </div>
    {mistakes.length > limit && <Button className="block" tone="ghost" onClick={() => setLimit(n => n + 5)}>Voir 5 autres corrections</Button>}
    {state.cards.some(card => card.deck === 'Mes corrections') && <Button tone="ghost" className="block" icon="cards" onClick={() => onNavigate('cards')}>Réviser mes cartes de correction</Button>}
    <p className="caption">Les corrections restent sur cet appareil et figurent dans votre sauvegarde JSON. Une proposition du coach doit toujours être vérifiée dans son contexte.</p>
    {editorOpen && <Sheet title={editing ? 'Modifier ma correction' : 'Une erreur de moins'} onClose={closeEditor}>
      <form className="form-grid" onSubmit={save}>
        <p className="caption">Une seule erreur par fiche. Vous pourrez la transformer en carte de rappel.</p>
        <label>Ma phrase avant correction<textarea required lang="fr" dir="ltr" maxLength={600} rows={2} value={draft.incorrect} onChange={event => setDraft(d => ({ ...d, incorrect: event.target.value }))} placeholder="Je suis 25 ans."/></label>
        <label>La phrase correcte<textarea required lang="fr" dir="ltr" maxLength={600} rows={2} value={draft.corrected} onChange={event => setDraft(d => ({ ...d, corrected: event.target.value }))} placeholder="J'ai 25 ans."/></label>
        <label>Pourquoi ? <span className="caption">Facultatif</span><textarea maxLength={1200} rows={3} dir="auto" value={draft.explanation} onChange={event => setDraft(d => ({ ...d, explanation: event.target.value }))} placeholder="Avec l'âge, on utilise avoir, pas être."/></label>
        {error && <p className="notice error" role="alert">{error}</p>}
        <Button type="submit" className="block" icon="check">{editing ? 'Enregistrer la correction' : 'Garder cette correction'}</Button>
        <Button className="block" tone="ghost" onClick={closeEditor}>Annuler</Button>
      </form>
    </Sheet>}
  </div>;
}
