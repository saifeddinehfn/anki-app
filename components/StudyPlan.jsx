'use client';
import { useMemo, useState } from 'react';
import { addDays, dayKey } from '../lib/learning.mjs';
import { Arabic, Button, Icon, Pill } from './ui';
import { checkedTasks, dailyRoadmap, listFocusSessions, RESOURCES, roadmapStats, setDailyCheck, STAGES, STUDY_LABELS, TECHNIQUES } from '../lib/roadmap.mjs';

const ICONS = {input:'headphones',shadowing:'mic',recall:'cards',retelling:'chat',grammar:'book'};
const duration = seconds => (Math.round(seconds / 60)).toLocaleString('fr-FR') + ' min';
const daysBetween = (left,right) => Math.round((Date.parse(left+'T00:00:00Z')-Date.parse(right+'T00:00:00Z')) / 86400000);
const safeDay = (start,offset) => addDays(start,Math.max(0,Math.min(399,offset)));
export default function StudyPlan({ state, setState, now, language='fr', toast, onTimer, onNavigate, onLesson, onCoach }) {
  const ar=language==='ar';
  const today=dayKey(now);
  const [selected,setSelected]=useState(today), [openTech,setOpenTech]=useState('input'), [showAll,setShowAll]=useState(false);
  const viewDay=selected<state.profile.startDate ? state.profile.startDate : selected;
  const roadmap=useMemo(()=>dailyRoadmap(state,viewDay),[state.profile,viewDay]);
  const stats=useMemo(()=>roadmapStats(state,today),[state,now,today]);
  const marked=checkedTasks(state,viewDay);
  const sessions=listFocusSessions(state.sessions);
  const daySessions=sessions.filter(s=>s.date===viewDay);
  const dayMinutes=daySessions.reduce((n,s)=>n+s.seconds,0);
  const targetSeconds=roadmap.dailyMinutes*60;
  const dayPercent=Math.min(100,Math.round(dayMinutes/Math.max(1,targetSeconds)*100));
  const selectedIsToday=viewDay===today;
  const checklist=roadmap.tasks;
  const topic=ar?roadmap.topicAr:roadmap.topicFr;
  const startedOn=state.profile.startDate;
  const shownResources=RESOURCES.filter(v=>roadmap.resourceIds.includes(v.id));
  function toggle(id,checked) {
    try {setState(previous=>setDailyCheck(previous,viewDay,id,checked));}
    catch(e){toast(e.message);}
  }
  return <section className="study-plan">
    <div className="study-header">
      <div>
        <div className="eyebrow">{ar?'البرنامج اليومي ديال الفرنسية':'MON PROGRAMME DE FRANÇAIS'}</div>
        <h2>{ar?'الطريق ديالك نحو C1':'Mon chemin vers C1'}</h2>
        <p className="muted">{ar?'برنامج 400 يوم، مع قواعد وأمثلة وتقنيات وتدريب حقيقي. C1 هدف ماشي ضمان.':'400 jours de pratique : comprendre, parler, mémoriser et corriger. C1 est un objectif, pas une promesse.'}</p>
      </div><Pill>{ar?'اليوم':'Jour'} {roadmap.day} / 400</Pill>
    </div>
    <div className="study-overview">
      <div className="study-metric"><span>{ar?'الوقت المسجل اليوم':'Temps réel aujourd’hui'}</span><strong>{duration(stats.todaySeconds)}</strong><small>{ar?'الهدف':'objectif'} : {roadmapStats(state,today).goalSeconds/60} min</small></div>
      <div className="study-metric"><span>{ar?'المهام المكتملة اليوم':'Tâches du jour'}</span><strong>{stats.completedCount} / 5</strong><small>{ar?'الوقت والمهام محسوبين بوحدهم':'Temps et cases suivis séparément'}</small></div>
      <div className="study-metric"><span>{ar?'الالتزام فـ 7 أيام':'Respect du plan · 7 jours'}</span><strong>{stats.fullDays} / {stats.trackedDays}</strong><small>{ar?'الوقت كامل + جميع المهام':'Durée atteinte + 5 tâches cochées'}</small></div>
    </div>
    <div className="study-select row wrap">
      <label>{ar?'اختار اليوم':'Choisir une journée'}
        <input type="date" value={viewDay} min={startedOn} max={addDays(startedOn,399)} onChange={e=>setSelected(e.target.value||today)}/>
      </label>
      <Button tone="ghost" icon="calendar" onClick={()=>setSelected(today)}>{ar?'اليوم':'Aujourd’hui'}</Button>
    </div>
    <article className="study-situation">
      <div className="row between wrap"><Pill tone="white">{roadmap.stage.level}</Pill><span className="caption">{ar?'المرحلة':'Étape'} · {roadmap.stage.from}–{roadmap.stage.to}</span></div>
      <h3>{ar?roadmap.stage.ar:roadmap.stage.title}</h3>
      <p>{ar?'موضوع اليوم: ':'Situation du jour : '}<strong>{topic}</strong></p>
      <p className="study-goal">{ar?roadmap.stage.goalAr:roadmap.stage.goalFr}</p>
      <div className="focus-track" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={dayPercent} aria-label={ar?'نسبة وقت اليوم':'Temps étudié aujourd’hui'}><div style={{width:dayPercent+'%'}}/></div>
      <span className="caption">{duration(dayMinutes)} / {roadmap.dailyMinutes} min · {marked.length}/5 {ar?'مهام':'tâches'}</span>
    </article>
    <div className="section-heading"><div><h3>{ar?'لائحة مهام اليوم':'Ma liste du jour'}</h3><p className="caption">{ar?'علم غير المهمة اللي درتي بالفعل. الضغط على المؤقت بوحدو ما كيكمّلهاش.':'Cochez seulement ce que vous avez réellement pratiqué. Le minuteur ne valide pas les tâches à votre place.'}</p></div></div>
    <div className="study-task-list">
      {checklist.map((item,index)=>{
        const done=marked.includes(item.id), opened=openTech===item.id;
        const tracked=daySessions.filter(s=>s.technique===item.id).reduce((n,s)=>n+s.seconds,0);
        return <article className={'study-task'+(done?' is-done':'')} key={item.id}>
          <div className="study-task-head">
            <label className="study-task-check" aria-label={ar?'إنجاز '+item.titleAr:'Terminer '+item.titleFr}>
              <input type="checkbox" checked={done} onChange={e=>toggle(item.id,e.target.checked)}/>
              <span className="sr-only">{ar?'تعليم المهمة':'Marquer comme terminée'}</span>
            </label>
            <span className="pillar-icon"><Icon name={ICONS[item.id]}/></span>
            <button className="study-task-name" type="button" aria-expanded={opened} onClick={()=>setOpenTech(opened?'':item.id)}>
              <strong>{index+1}. {ar?<Arabic>{item.titleAr}</Arabic>:item.titleFr}</strong>
              <span>{item.minutes} min {tracked? ' · '+duration(tracked)+(ar?' مسجلة':' réalisées'):''}</span>
            </button>
            <button type="button" className="study-task-expand" aria-label={ar?'عرض التفاصيل':'Voir les détails'} aria-expanded={opened} onClick={()=>setOpenTech(opened?'':item.id)}><Icon name={opened?'down':'chevron'} size={18}/></button>
          </div>
          {opened && <div className="study-task-details">
            <p className="muted">{ar?item.resultAr:item.resultFr}</p>
            <ol dir={ar?'rtl':'ltr'} className="study-steps">{(ar?item.ar:item.fr).map((line,i)=><li key={i}>{line}</li>)}</ol>
            {item.id==='recall' && <p className="caption">{ar?'راجع البطاقة من نفسك قبل كشف الجواب. هاد النظام مستوحى من SM-2 وماشي Anki FSRS.':'Révisez sans regarder le verso. La planification est inspirée de SM-2, pas de l’algorithme FSRS officiel d’Anki.'}</p>}
            {item.id==='grammar' && <div className="study-grammar-short"><strong>{ar?roadmap.grammar.ruleAr:roadmap.grammar.ruleFr}</strong><span lang="fr">{roadmap.grammar.example}</span><p className="caption">{roadmap.grammar.practice}</p></div>}
            <div className="row wrap">
              <Button icon="clock" className="small" onClick={()=>onTimer(item.id,item.minutes)}>{ar?'بدا المؤقت':'Lancer le minuteur'} · {item.minutes} min</Button>
              {(item.id==='recall') && <Button tone="ghost" className="small" icon="cards" onClick={()=>onNavigate('cards')}>{ar?'راجع البطاقات':'Mes cartes'}</Button>}
              {(item.id==='input'||item.id==='shadowing'||item.id==='retelling') && <Button tone="ghost" className="small" icon="play" onClick={onLesson}>{ar?'دير التمرين':'Exercice guidé'}</Button>}
              {(item.id==='retelling'||item.id==='grammar') && <Button tone="ghost" className="small" icon="spark" onClick={()=>onCoach({mode:'feedback',topic:roadmap.topicFr,text:''})}>{ar?'شرح مع ChatGPT':'Demander au coach'}</Button>}
            </div>
          </div>}
        </article>;
      })}
    </div>
    <section className="panel study-grammar">
      <div className="row between wrap"><div><div className="eyebrow">{ar?'قاعدة اليوم':'LA RÈGLE DU JOUR'}</div><h3>{ar?<Arabic>{roadmap.grammar.ruleAr}</Arabic>:roadmap.grammar.ruleFr}</h3></div><Pill tone="neutral">A1 → C1</Pill></div>
      <div className="study-example" lang="fr">{roadmap.grammar.example}</div>
      <p className="muted">{roadmap.grammar.practice}</p>
      <p className="caption">{ar?'كتب 3 جمل من حياتك بهاد القاعدة، ودير جملة من الأخطاء ديالك فدفتر الأخطاء.':'Écrivez 3 phrases personnelles avec cette règle. Ajoutez une erreur récurrente à votre carnet.'}</p>
    </section>
    <section className="panel study-resources">
      <h3>{ar?'مصادر مناسبة لنهار اليوم':'Ressources pour commencer'}</h3>
      <p className="caption">{ar?'مصادر مجانية رسمية، حاول تختار منها محتوى كتفهمو جزئيا.':'Des sources accessibles. Choisissez un contenu dont vous comprenez déjà une bonne partie.'}</p>
      <div className="study-resource-list">
        {shownResources.map(resource=><a key={resource.id} href={resource.href} target="_blank" rel="noreferrer" className="study-resource">
          <span className="pillar-icon"><Icon name={resource.category==='recall'?'cards':resource.category==='assessment'?'target':resource.category==='grammar'?'book':'headphones'} size={20}/></span>
          <span><strong>{resource.title}</strong>{ar && <Arabic>{resource.ar}</Arabic>}</span><Icon name="chevron" size={18}/>
        </a>)}
      </div>
    </section>
    <section className="panel">
      <div className="row between wrap"><h3>{ar?'خريطة 400 يوم':'Feuille de route · 400 jours'}</h3><Pill tone="neutral">{roadmap.day}/400</Pill></div>
      <div className="study-stage-list">
        {STAGES.map(stage=><button type="button" key={stage.from} className={'study-stage'+(roadmap.day>=stage.from&&roadmap.day<=stage.to?' current':'')} onClick={()=>setSelected(safeDay(startedOn,stage.from-1))}>
          <span className="study-stage-n">{stage.from}–{stage.to}</span><span><strong>{ar?stage.ar:stage.title}</strong><small>{stage.level} · {ar?stage.goalAr:stage.goalFr}</small></span><Icon name="chevron" size={18}/>
        </button>)}
      </div>
      <div className="row wrap" style={{marginTop:16}}>
        <Button tone="ghost" onClick={()=>setShowAll(value=>!value)} icon="calendar">{showAll?(ar?'إخفاء الجدول':'Masquer les jours'):(ar?'عرض الأيام الجاية':'Voir les prochains jours')}</Button>
      </div>
      {showAll && <div className="study-next-days">
        {Array.from({length:14},(_,i)=>{
          const date=safeDay(startedOn,Math.max(0,daysBetween(viewDay,startedOn))+i);
          const plan=dailyRoadmap(state,date);
          return <button type="button" className="study-next-day" key={date} onClick={()=>setSelected(date)}>
            <span>{date}</span><strong>{ar?plan.topicAr:plan.topicFr}</strong><small>{ar?plan.grammar.ruleAr:plan.grammar.ruleFr}</small>
          </button>;
        })}
      </div>}
    </section>
    <section className="panel study-statistics">
      <h3>{ar?'إحصائيات المؤقت والالتزام':'Mes statistiques de concentration'}</h3>
      <div className="study-overview">
        <div className="study-metric"><span>{ar?'اليوم':'Aujourd’hui'}</span><strong>{duration(stats.todaySeconds)}</strong></div>
        <div className="study-metric"><span>{ar?'آخر 7 أيام':'7 derniers jours'}</span><strong>{duration(stats.weekSeconds)}</strong></div>
        <div className="study-metric"><span>{ar?'مجموع الوقت المسجل':'Total enregistré'}</span><strong>{Math.round(stats.totalSeconds/3600*10)/10} h</strong></div>
      </div>
      <div className="study-week">
        {stats.week.map(entry=><div className="study-week-day" key={entry.date}>
          <strong>{new Date(entry.date+'T12:00:00Z').toLocaleDateString(ar?'ar-MA':'fr-FR',{weekday:'short'})}</strong>
          <div className="study-week-track"><div style={{height:Math.min(100,Math.round(entry.seconds/entry.targetSeconds*100))+'%'}}/></div>
          <small>{Math.round(entry.seconds/60)}m</small><span>{entry.complete?'✓':'·'}</span>
        </div>)}
      </div>
      <div className="study-breakdown">
        {TECHNIQUES.map(id=><div className="row between" key={id}>
          <span>{ar?STUDY_LABELS[id][1]:STUDY_LABELS[id][0]}</span><strong>{duration(stats.byTechnique[id])}</strong>
        </div>)}
      </div>
      <p className="caption">{ar?'الوقت كيتحسب غير من الجلسات المحفوظة. الإنجاز الكامل كيتطلب تكمل وقت النهار وتعلم المهام الخمسة.':'Seules les séances enregistrées comptent. Une journée tenue signifie durée atteinte et cinq tâches cochées. Les cases cochées seules ne constituent pas du temps étudié.'}</p>
    </section>
  </section>;
}
