'use client';
import { useEffect, useRef, useState } from 'react';
import { MAX_BACKUP_BYTES, mergeImportedCards, validateImport, dayKey } from '../lib/learning.mjs';
import { Arabic, Button, Icon, Sheet } from './ui';

export function exportBackup(state) {
  const data = { application: 'Learn French', exportedAt: new Date().toISOString(), version: 2, state };
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = 'learn-french-' + dayKey() + '.json'; document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 2000);
}

export default function SettingsSheet({ state, setState, onClose, speech, toast, firstRun = false, onCoach }) {
  const [profile, setProfile] = useState({ ...state.profile }), [error, setError] = useState(''), [pending, setPending] = useState(null), [replace, setReplace] = useState(false);
  const fileRef = useRef(null), importGeneration = useRef(0);
  useEffect(() => () => { importGeneration.current++; }, []);
  function change(key, value) { setProfile(p => ({ ...p, [key]: value })); }
  function save(e) {
    e.preventDefault();
    const next = { ...profile, dailyMinutes: Number(profile.dailyMinutes), weekendMinutes: Number(profile.weekendMinutes), newCardsPerDay: Number(profile.newCardsPerDay), onboarded: true, ...(firstRun ? { startLevel: profile.level } : {}) };
    try {
      const validated = validateImport({ ...state, profile: next }).state.profile;
      setState(s => ({ ...s, profile: validated })); speech.setVoiceURI(validated.voiceURI || '');
      toast(firstRun ? 'Votre parcours est prêt. On commence ?' : 'Préférences enregistrées.'); onClose();
    } catch (err) { setError(err.message); }
  }
  async function readImport(e) {
    const generation = ++importGeneration.current;
    const file = e.target.files?.[0]; e.target.value = '';
    if (!file) return;
    setError(''); setPending(null); setReplace(false);
    try {
      if (file.size > MAX_BACKUP_BYTES) throw Error('Ce fichier dépasse 8 Mo.');
      const result = validateImport(JSON.parse(await file.text()));
      if (generation !== importGeneration.current) return;
      setPending(result);
    } catch (err) { if (generation === importGeneration.current) setError(err instanceof SyntaxError ? 'Ce fichier n’est pas une sauvegarde JSON valide.' : err.message); }
  }
  function confirmImport() {
    try {
      if (replace) {
        try { localStorage.setItem('learn-french-before-restore', JSON.stringify(state)); } catch { throw Error('Impossible de conserver une copie avant restauration. Exportez vos données et libérez de l’espace avant de réessayer.'); }
        setState(pending.state); setProfile(pending.state.profile);
      } else setState(s => mergeImportedCards(s, pending.state.cards));
      toast(replace ? 'Sauvegarde restaurée.' : 'Cartes importées sans doublons.');
      setPending(null); setReplace(false);
    } catch (err) { setError(err.message); }
  }
  return <Sheet title={firstRun ? 'Votre français commence ici' : 'À votre rythme'} onClose={onClose}>
    {firstRun && <div className="onboarding-intro"><img className="onboarding-logo" src="/learn-french-logo.png" alt="Learn French"/><h3>Un peu chaque jour.<br/>Beaucoup plus de confiance.</h3><p className="muted">Un parcours de 400 jours pour comprendre et prendre la parole.</p><Arabic>سنبدأ من A2 مع تقوية أساسيات A1. يمكنك تعديل كل شيء لاحقًا.</Arabic></div>}
    <form className="form-grid" onSubmit={save}>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend style={{ fontWeight: 700, marginBottom: 10 }}>Mon niveau de travail</legend><div className="level-choices">{['A1', 'A2', 'B1', 'B2', 'C1'].map(l => <button type="button" key={l} className={profile.level === l ? 'active' : ''} aria-pressed={profile.level === l} onClick={() => change('level', l)}>{l}</button>)}</div><p className="field-help" style={{ marginTop: 10 }}>{profile.level === 'A1' ? 'Je commence et j’utilise des phrases simples.' : profile.level === 'A2' ? 'Je comprends un peu et je construis des phrases, avec des erreurs.' : profile.level === 'B1' ? 'Je raconte et j’explique sur des sujets familiers.' : profile.level === 'B2' ? 'Je discute et je défends un point de vue.' : 'Je cherche plus de précision, de nuance et de spontanéité.'}</p></fieldset>
      <div className="two"><label>Du lundi au vendredi<select value={profile.dailyMinutes} onChange={e => change('dailyMinutes', Number(e.target.value))}>{[15, 30, 45, 60, 90, 120].map(v => <option key={v} value={v}>{v} min / jour</option>)}</select></label><label>Samedi et dimanche<select value={profile.weekendMinutes} onChange={e => change('weekendMinutes', Number(e.target.value))}>{[30, 60, 90, 120, 180, 240].map(v => <option key={v} value={v}>{v === 240 ? '4 h / jour, en plusieurs séances' : v + ' min / jour'}</option>)}</select></label></div>
      <label>Nouvelles cartes conseillées par jour<select value={profile.newCardsPerDay} onChange={e => change('newCardsPerDay', Number(e.target.value))}>{[5, 10, 15, 20, 25].map(v => <option key={v} value={v}>{v} cartes</option>)}</select><span className="field-help">Les révisions passent en premier. Réduisez ce nombre si elles s’accumulent.</span></label>
      <div className="toggle-row"><label htmlFor="arabic-help">Aide en arabe<span>Afficher les explications et le sens lorsque vous en avez besoin.</span></label><input id="arabic-help" type="checkbox" checked={profile.arabicHelp} onChange={e => change('arabicHelp', e.target.checked)}/></div>
      {!firstRun && <><label>Voix française<select value={profile.voiceURI || ''} onChange={e => change('voiceURI', e.target.value)}><option value="">Voix française de l’appareil</option>{speech.voices.map(v => <option key={v.voiceURI} value={v.voiceURI}>{v.name} · {v.lang}</option>)}</select><span className="field-help">Voix de synthèse. Les voix disponibles dépendent des langues installées sur votre iPhone.</span></label><label>Vitesse d’écoute<select value={profile.speechRate} onChange={e => change('speechRate', Number(e.target.value))}><option value={.7}>0,7× · Lent</option><option value={.85}>0,85× · Confortable</option><option value={1}>1× · Naturel</option></select></label></>}
      {firstRun && <p className="notice">Un objectif C1 se vérifie par vos compétences. Le parcours et les 400 jours vous donnent un cadre, sans garantir un niveau à une date précise.</p>}
      {error && <p className="notice error" role="alert">{error}</p>}
      <Button type="submit" icon={firstRun ? 'play' : 'check'}>{firstRun ? 'Commencer mon parcours' : 'Enregistrer mes préférences'}</Button>
    </form>
    {!firstRun && <>
      <div className="divider"/>
      <div className="stack"><h3>Mes données</h3><p className="caption">Vos cartes, séances et notes sont enregistrées dans ce navigateur, sur cet appareil. Exportez une sauvegarde pour les conserver ou les transférer. Les anciens fichiers Saif Flash Cards restent compatibles.</p><div className="row wrap"><Button tone="secondary" icon="download" onClick={() => { exportBackup(state); toast('Sauvegarde préparée pour le téléchargement.'); }}>Exporter</Button><Button tone="ghost" icon="upload" onClick={() => fileRef.current?.click()}>Importer</Button><input ref={fileRef} type="file" accept=".json,application/json" onChange={readImport} className="sr-only" tabIndex={-1} aria-label="Choisir une sauvegarde"/></div></div>
      {pending && <div className="notice stack" style={{ marginTop: 16 }}><strong>{pending.state.cards.length} cartes reconnues.</strong><p>Par défaut, seules les cartes sont ajoutées. Vos préférences et votre progression restent en place.</p>{pending.kind !== 'legacy' && <label className="row" style={{ fontWeight: 500 }}><input type="checkbox" checked={replace} onChange={e => setReplace(e.target.checked)}/>Remplacer aussi mes préférences et ma progression par cette sauvegarde.</label>}<Button onClick={confirmImport}>{replace ? 'Restaurer cette sauvegarde' : 'Ajouter les cartes'}</Button><Button tone="ghost" onClick={() => setPending(null)}>Annuler l’import</Button></div>}
      <details className="details"><summary>Installer sur mon iPhone</summary><div className="stack-sm caption"><p>Ouvrez ce site dans Safari, touchez le bouton Partager, puis « Sur l’écran d’accueil » et « Ajouter ».</p><p>Ouvrez ensuite Learn French depuis son icône. Les leçons et niveaux déjà consultés peuvent être accessibles hors connexion. Le coach et les enregistrements audio distants demandent une connexion.</p><p>Le micro s’active seulement après votre accord. Si le son ne démarre pas, vérifiez le volume et touchez de nouveau Écouter.</p></div></details>
      <details className="details"><summary>Mon coach et les sources</summary><div className="stack-sm"><p className="caption">Le mode ChatGPT prépare une consigne à copier dans votre compte. Le coach intégré utilise une configuration OpenAI privée côté serveur ; aucune clé API ne doit être collée ici.</p><Button tone="secondary" icon="spark" onClick={onCoach}>Ouvrir mon coach</Button><p className="caption">Bibliothèque : Tatoeba (CC BY 2.0 FR). Sélection lexicale : Lexique. Difficulté des phrases et des séances estimée. Plan inspiré de la pratique de récupération, de la répétition espacée et de l’équilibre entre compréhension et production.</p><a className="text-button" href="/data/ATTRIBUTION.md" target="_blank" rel="noreferrer">Voir les attributions</a></div></details>
      <p className="footer-note">Learn French · 2.0 · Pensé pour votre quotidien</p>
    </>}
  </Sheet>;
}
