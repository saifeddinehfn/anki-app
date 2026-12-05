export const round=(n,d=0)=>Math.round((Number(n)||0)*10**d)/10**d;
export const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
export function localDay(date=new Date()){
  const d=new Date(date);
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
}
export function targets(p){
  const weight=clamp(Number(p.weight)||70,35,350),height=clamp(Number(p.height)||170,120,230),age=clamp(Number(p.age)||30,18,90);
  const sexAdjust=p.sex==='female'?-161:p.sex==='male'?5:-78;
  const bmr=10*weight+6.25*height-5*age+sexAdjust;
  const activity={sedentary:1.2,light:1.375,moderate:1.55,active:1.725}[p.activity]||1.375;
  const tdee=bmr*activity;
  const delta={cut:-350,gain:250,recomp:-150,maintain:0}[p.goal]||0;
  const calories=round(clamp(tdee+delta,1300,5200)/25)*25;
  const protein=round(clamp(weight*1.8,60,260)/5)*5;
  const fat=round(clamp(weight*.75,35,130)/5)*5;
  const carbs=Math.max(50,round((calories-4*protein-9*fat)/4));
  return {calories,protein,carbs,fat,tdee:round(tdee),bmr:round(bmr)};
}
export function macros(items){return items.reduce((sum,v)=>{sum.calories+=Number(v.calories)||0;sum.protein+=Number(v.protein)||0;sum.carbs+=Number(v.carbs)||0;sum.fat+=Number(v.fat)||0;return sum;},{calories:0,protein:0,carbs:0,fat:0});}
export function latestWeight(entries){return [...entries].sort((a,b)=>b.date.localeCompare(a.date))[0]||null;}
export function avgWeight(entries,days=7,endDate=new Date()){
  const end=localDay(endDate),start=localDay(new Date(new Date(`${end}T12:00:00`).getTime()-(days-1)*86400000));
  const rows=entries.filter(v=>v.date>=start&&v.date<=end);
  return rows.length?round(rows.reduce((a,b)=>a+Number(b.kg),0)/rows.length,1):null;
}
export function weightDelta(entries,days){
  const sorted=[...entries].sort((a,b)=>a.date.localeCompare(b.date));if(sorted.length<2)return null;
  const end=sorted.at(-1);const prior=sorted.filter(x=>x.date<=localDay(new Date(new Date(`${end.date}T12:00:00`).getTime()-days*86400000))).at(-1);
  return prior?round(end.kg-prior.kg,1):null;
}
export function paceMinutes(distanceKm,durationSeconds){return distanceKm>0&&durationSeconds>0?durationSeconds/60/distanceKm:0;}
export function fmtPace(p){if(!p||!Number.isFinite(p))return '—';const min=Math.floor(p),sec=Math.round((p-min)*60);return `${min+Math.floor(sec/60)}:${String(sec%60).padStart(2,'0')}`;}
export function distMeters(a,b){
  const R=6371000,dLat=(b.lat-a.lat)*Math.PI/180,dLng=(b.lng-a.lng)*Math.PI/180;
  const s=Math.sin(dLat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dLng/2)**2;
  return R*2*Math.asin(Math.min(1,Math.sqrt(s)));
}
export function oneRepMax(kg,reps){return reps>0&&kg>0?round(kg*(1+Math.min(reps,15)/30),1):0;}
export function compareProgress(workouts,exerciseId){
  const sessions=workouts.filter(w=>w.exercises?.some(e=>e.id===exerciseId)).sort((a,b)=>(b.endedAt||'').localeCompare(a.endedAt||''));
  if(!sessions.length)return {kind:'start',message:'بدا بأوزان مريحة وخلي 2 تكرارات فالاحتياط (RIR 2).'};
  const recent=sessions[0].exercises.find(e=>e.id===exerciseId).sets.filter(s=>s.done&&s.kg>0&&s.reps>0);
  if(!recent.length)return {kind:'hold',message:'ما كايناش مجموعات مكتملة باش نحسبو التقدم.'};
  const avg=recent.reduce((a,s)=>a+s.reps,0)/recent.length,avgRir=recent.reduce((a,s)=>a+(Number(s.rir)??2),0)/recent.length;
  const maxKg=Math.max(...recent.map(s=>Number(s.kg)));
  if(avg>=12&&avgRir>=2)return {kind:'increase',message:`اقتراح: جرب تزيد ${round(maxKg*.025,1)||1}–${round(maxKg*.05,1)||2} kg تدريجياً مع نفس التقنية.`};
  if(sessions.length>1){const prev=sessions[1].exercises.find(e=>e.id===exerciseId)?.sets.filter(s=>s.done&&s.kg>0&&s.reps>0)||[];const prevBest=Math.max(0,...prev.map(s=>oneRepMax(s.kg,s.reps)));const currentBest=Math.max(...recent.map(s=>oneRepMax(s.kg,s.reps)));if(currentBest<prevBest*.92)return {kind:'review',message:'الأداء نقص مقارنة بآخر حصة؛ راجع النوم والراحة والحركة وخفف الحمل إذا لزم.'};}
  return {kind:'hold',message:'خليك فنفس الوزن وحاول تزيد تكرار بنظافة قبل ما تزيد الحمل.'};
}
export function validateFoodItems(items){
 if(!Array.isArray(items))return [];
 return items.slice(0,16).map(it=>({
   id:globalThis.crypto?.randomUUID?.()||`${Date.now()}-${Math.random()}`,
   name:String(it.name||'وجبة').slice(0,100),
   grams:clamp(round(it.grams,1)||100,1,5000),
   calories:clamp(round(it.calories,1),0,8000),
   protein:clamp(round(it.protein,1),0,800),
   carbs:clamp(round(it.carbs,1),0,1000),
   fat:clamp(round(it.fat,1),0,800),
   source:String(it.source||'تقدير AI').slice(0,70),
   confidence:['low','medium','high'].includes(it.confidence)?it.confidence:'low',
 })).filter(it=>it.calories+it.protein+it.carbs+it.fat>0);
}
export function chartPoints(data,{width=300,height=150,pad=18}={}){
 if(!data.length)return '';
 const values=data.map(x=>Number(x.kg));const min=Math.min(...values)-.8,max=Math.max(...values)+.8,span=Math.max(.5,max-min);
 return data.map((item,i)=>`${round(pad+(i/(Math.max(1,data.length-1)))*(width-2*pad),1)},${round(height-pad-((item.kg-min)/span)*(height-2*pad),1)}`).join(' ');
}