'use client';

import { Arabic, Button, Icon, Sheet } from './ui';
import { pauseFocusDraft, resumeFocusDraft, updateFocusTarget } from '../lib/focus.mjs';
import { STUDY_LABELS } from '../lib/roadmap.mjs';

const fmt = seconds => {
  const v = Math.max(0, Math.floor(Number(seconds) || 0));
  return (Math.floor(v/3600) ? String(Math.floor(v/3600)).padStart(2,'0')+':' : '') + String(Math.floor(v/60)%60).padStart(2,'0')+':' + String(v%60).padStart(2,'0');
};

export default function FocusTimer({ draft, setDraft, language = 'fr', onClose, onSave, onCancel }) {
  const ar=language==='ar', done=draft.seconds>=draft.targetSeconds;
  const elapsed=draft.seconds, percent=Math.min(100,Math.round(elapsed/Math.max(1,draft.targetSeconds)*100));
  const labels=STUDY_LABELS[draft.technique] || ['Étudier','المذاكرة'];
  const action= (verb) => setDraft(current => {
    if (!current) return current;
    return verb==='play' ? resumeFocusDraft(current) : pauseFocusDraft(current);
  });
  const setMinutes = event => setDraft(current => updateFocusTarget(current, Number(event.target.value)));
  function finish() {
    const latest = draft.status === 'running' ? pauseFocusDraft(draft) : draft;
    if (latest.seconds < 60) return;
    onSave(latest);
  }
  return <Sheet title={ar ? 'المؤقت ديال التعلّم' : 'Minuteur de concentration'} onClose={onClose}>
    <div className="stack focus-timer" dir={ar ? 'rtl' : 'ltr'}>
      <div className="row between wrap">
        <div><div className="eyebrow">{ar ? 'تقنية اليوم' : 'Technique du jour'}</div>
          <h3>{ar ? <Arabic>{labels[1]}</Arabic> : labels[0]}</h3>
        </div><span className="pill blue">{draft.date}</span>
      </div>
      <div className="focus-clock" role="timer" aria-label={ar ? 'الوقت المسجل' : 'Temps enregistré'}>
        <strong>{fmt(elapsed)}</strong><span>{ar ? 'من أصل' : 'sur'} {fmt(draft.targetSeconds)}</span>
        <div className="focus-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} aria-label={ar?'نسبة المدة المسجلة':'Progression du minuteur'}><div style={{width:percent+'%'}}/></div>
      </div>
      {done ? <p className="notice" role="status">{ar?'كملتي الوقت المحدد. سجل الجلسة وعلّم المهمة كمكتملة من لائحة اليوم.':'Objectif atteint. Enregistrez votre séance, puis cochez la tâche dans votre liste du jour.'}</p>
        : <p className="caption">{ar?'الوقت كيحسب غير ملي التطبيق مفتوح قدامك. إلا خرجتي من التطبيق كيتوقف باش ما يتحسبش وقت ما قريتيش فيه.':'Le temps est compté uniquement lorsque l’application est active. Sur iPhone, le minuteur se met en pause quand vous quittez la page.'}</p>}
      {draft.status !== 'running' && <label>{ar?'مدة الجلسة بالدقائق':'Durée de cette séance (minutes)'}
        <input type="number" min="1" max="240" step="1" inputMode="numeric" value={Math.round(draft.targetSeconds/60)} onChange={setMinutes}/>
      </label>}
      <div className="row wrap">
        {[10,20,40,60].map(mins => <button key={mins} type="button" className={'focus-preset'+(draft.targetSeconds===mins*60?' active':'')} disabled={draft.status==='running'} aria-pressed={draft.targetSeconds===mins*60} onClick={()=>setDraft(current=>updateFocusTarget(current,mins))}>{mins} min</button>)}
      </div>
      <div className="row wrap focus-controls">
        {draft.status==='running' ? <Button className="block" icon="pause" onClick={()=>action('pause')}>{ar?'توقيف مؤقت':'Mettre en pause'}</Button> : !done ? <Button className="block" icon="play" onClick={()=>action('play')}>{elapsed ? ar?'نكمل':'Reprendre' : ar?'نبدا':'Démarrer'}</Button> : null}
        <Button className="block" tone="secondary" icon="check" disabled={elapsed<60} onClick={finish}>{ar?'حفظ الوقت الفعلي':'Terminer et enregistrer'} {elapsed>=60 ? '· '+Math.floor(elapsed/60)+' min':''}</Button>
        <Button className="block" tone="ghost" onClick={onClose}>{ar?'خلي الجلسة للرجوع':'Garder la séance pour plus tard'}</Button>
        <button className="text-button focus-discard" type="button" onClick={onCancel}>{ar?'حذف الجلسة غير المسجلة':'Abandonner la séance non enregistrée'}</button>
      </div>
      <p className="caption">{ar?'الإحصائيات كتتحسب غير من الجلسات اللي ضغطتي فيها على حفظ. المؤقت ما كيسجلش صوتك.':'Seules les séances terminées et enregistrées apparaissent dans les statistiques. Aucun son n’est enregistré par ce minuteur.'}</p>
    </div>
  </Sheet>;
}

export function MiniFocus({draft,language='fr',onOpen}) {
 const ar=language==='ar';
 return <button className="mini-focus" type="button" onClick={onOpen} aria-label={ar?'رجع للمؤقت':'Reprendre le minuteur'}>
   <Icon name="clock" size={18}/>
   <span>{ar?'المؤقت':'Minuteur'} · {fmt(draft.seconds)} / {fmt(draft.targetSeconds)}</span>
   <Icon name="chevron" size={17}/>
 </button>;
}
