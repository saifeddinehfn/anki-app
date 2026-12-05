import {FOODS,searchFoods,parseLocalFood,foodEntry,round as foodRound} from './foods.mjs';
import {round,clamp,localDay,targets,macros,latestWeight,avgWeight,weightDelta,paceMinutes,fmtPace,distMeters,oneRepMax,compareProgress,validateFoodItems,chartPoints} from './logic.mjs';

const STORE='saif-training-v1';
const RAW=(()=>{try{return JSON.parse(localStorage.getItem(STORE))||{}}catch{return {}}})();
const state={
 profile:RAW.profile||null,
 meals:Array.isArray(RAW.meals)?RAW.meals:[],
 weights:Array.isArray(RAW.weights)?RAW.weights:[],
 workouts:Array.isArray(RAW.workouts)?RAW.workouts:[],
 runs:Array.isArray(RAW.runs)?RAW.runs:[],
 draft:RAW.draft||null,
 runDraft:RAW.runDraft||null,
 templates:Array.isArray(RAW.templates)?RAW.templates:[],
 customFoods:Array.isArray(RAW.customFoods)?RAW.customFoods:[],
 customExercises:Array.isArray(RAW.customExercises)?RAW.customExercises:[]
};
const ui={tab:'today',sheet:null,foodMode:'text',foodDraft:[],foodNote:'',foodQuery:'',foodSearchRemote:[],photoData:null,photoMime:null,onboarding:0,ob:{sex:'male',age:25,height:175,weight:75,goal:'recomp',activity:'light',days:4,location:'gym',running:true,name:'',lang:'ar'},libQuery:'',libGroup:'all',templateId:'',restUntil:0,scanStream:null,scanLoop:0,requesting:false,coachText:'',coachAnswer:'',goalFilter:'all',photoName:'',gpsWatch:null,gpsStatus:'',runStartTime:0};
let geminiKey='';try{geminiKey=sessionStorage.getItem('saif-gemini-key')||'';}catch{}
let geminiModel='gemini-2.5-flash';
const $=s=>document.querySelector(s);
const $$=s=>Array.from(document.querySelectorAll(s));
const h=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=(n,d=0)=>Number(n||0).toLocaleString('en-US',{maximumFractionDigits:d});
const id=()=>globalThis.crypto?.randomUUID?.()||`st-${Date.now()}-${Math.random().toString(36).slice(2)}`;
const today=()=>localDay();
const friendlyDate=(date)=>new Date(`${date}T12:00:00`).toLocaleDateString('ar-MA',{weekday:'long',day:'numeric',month:'long'});
const save=()=>{try{localStorage.setItem(STORE,JSON.stringify(state))}catch{toast('المساحة ممتلئة؛ خرج نسخة احتياطية من الإعدادات.')}};
const ICONS={
 home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
 food:'<path d="M4 3v7a3 3 0 0 0 3 3h1V3M7 3v10m-3-4h8M18 3v18M18 3c-5 3-5 10 0 10"/>',
 dumbbell:'<path d="m6.5 6.5 11 11M3 9l6-6m6 18 6-6M2 12l10-10m0 20L22 12"/>',
 run:'<circle cx="13" cy="4" r="2"/><path d="m7 21 3-5 3 1 2 4m-8-8 4-5 3 3 4 1m-10 2-4 1m7-8 2 4"/>',
 chart:'<path d="M3 3v18h18M7 16l4-5 4 3 5-7"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 settings:'<circle cx="12" cy="12" r="3"/><path d="M12 2v2m0 16v2M4.9 4.9l1.4 1.4m11.4 11.4 1.4 1.4M2 12h2m16 0h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 arrow:'<path d="M19 12H5m7-7-7 7 7 7"/>',
 spark:'<path d="m12 2 2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3L12 2z"/>',
 camera:'<path d="M5 6h3l2-2h4l2 2h3a2 2 0 0 1 2 2v11H3V8a2 2 0 0 1 2-2z"/><circle cx="12" cy="13" r="4"/>',
 scan:'<path d="M4 9V5a1 1 0 0 1 1-1h4m6 0h4a1 1 0 0 1 1 1v4M4 15v4a1 1 0 0 0 1 1h4m6 0h4a1 1 0 0 0 1-1v-4M7 9v6m3-7v8m3-8v8m3-7v6"/>',
 mic:'<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v4m-4 0h8"/>',
 keyboard:'<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M5 9h2m3 0h2m3 0h2M5 12h2m3 0h2m3 0h2M7 16h10"/>',
 weight:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M8 10a4 4 0 0 1 8 0m-4 0 2-2"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 close:'<path d="M18 6 6 18M6 6l12 12"/>',
 trash:'<path d="M3 6h18M8 6V4h8v2M6 6l1 15h10l1-15M10 10v7m4-7v7"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 calendar:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M7 3v4m10-4v4M3 10h18"/>',
 flame:'<path d="M12 22c5 0 8-4 8-8 0-4-3-6-4-8 0 4-3 5-3 5 1-4-1-7-4-9 1 6-5 8-5 13 0 4 3 7 8 7z"/>',
 info:'<circle cx="12" cy="12" r="10"/><path d="M12 11v5m0-8h.01"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/>',
 search:'<circle cx="11" cy="11" r="7"/><path d="m16 16 5 5"/>',
 trophy:'<path d="M7 3h10v8a5 5 0 0 1-10 0V3zM7 5H3v3a4 4 0 0 0 4 4m10-7h4v3a4 4 0 0 1-4 4M12 16v5m-5 0h10"/>',
 trend:'<path d="m3 17 7-7 4 4 7-7m-6 0h6v6"/>',
 play:'<path d="m8 5 11 7-11 7z"/>',
 pause:'<path d="M8 5v14m8-14v14"/>',
 more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',
 back:'<path d="m9 18 6-6-6-6"/>',
 heart:'<path d="M20 8c0 5-8 11-8 11S4 13 4 8a4 4 0 0 1 8-2 4 4 0 0 1 8 2z"/>',
 star:'<path d="m12 2 3 7 7 .5-5.5 5 1.5 7-6-3.5-6 3.5 1.5-7-5.5-5L9 9z"/>',
 target:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 folder:'<path d="M3 5h7l2 2h9v12H3z"/>'
};
function icon(name,cls=''){return `<svg class="i ${cls}" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">${ICONS[name]||ICONS.spark}</svg>`;}
function logo(){return `<div class="brand-mark"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26" fill="none" stroke="#1ed5f3" stroke-width="5" stroke-dasharray="118 45" stroke-linecap="round" transform="rotate(-92 32 32)"/><path d="M16 33h32M22 27v12m20-12v12M28 24v18m8-18v18" stroke="#d9faff" stroke-width="4" stroke-linecap="round"/></svg></div>`;}
function toast(message){document.querySelector('.toast')?.remove();let d=document.createElement('div');d.className='toast';d.textContent=message;document.body.appendChild(d);setTimeout(()=>d.remove(),3600);}
function pageHeader(){return `<header class="site-top"><button class="brand" data-action="tab" data-tab="today" aria-label="Saif Training">${logo()}<div><span class="brand-word">SAIF</span><span class="brand-small">TRAINING</span></div></button><div class="header-actions"><button class="icon-btn" data-action="coach" aria-label="Gemini AI">${icon('spark')}${geminiKey?'<i class="status-bubble"></i>':''}</button><button class="icon-btn" data-action="settings" aria-label="الإعدادات">${icon('settings')}</button></div></header>`;}
const NAV=[['today','home','اليوم'],['nutrition','food','التغذية'],['+','plus','إضافة'],['training','dumbbell','التدريب'],['progress','chart','التقدم']];
function nav(){return `<nav class="tabbar" aria-label="التنقل">${NAV.map(([tab,ico,label])=>tab==='+'?`<button class="nav-add" data-action="quick" aria-label="إضافة سريعة">${icon('plus')}</button>`:`<button class="nav-btn ${ui.tab===tab?'active':''}" data-action="tab" data-tab="${tab}" aria-label="${label}" aria-current="${ui.tab===tab?'page':'false'}">${icon(ico)}<span>${label}</span></button>`).join('')}</nav>`;}
function panel(title,sub,body){return `<div class="card"><div class="simple-row mb"><div><h2 style="font-size:18px;margin:0 0 5px">${title}</h2>${sub?`<div class="sub">${sub}</div>`:''}</div></div>${body}</div>`;}
function empty(ico,title,sub){return `<div class="empty">${icon(ico)}<strong style="color:#d0e7f3">${title}</strong><br>${sub}</div>`;}
function stat(v,label){return `<div class="stat"><b class="ltr">${v}</b><small>${label}</small></div>`;}
function ring(p,label,color='var(--cyan)',size=''){return `<div class="gauge" style="--p:${clamp(p,0,100)};--color:${color};${size}"><div class="gauge-label"><strong>${num(clamp(p,0,999))}%</strong><small>${label}</small></div></div>`;}
function macroTile(title,done,goal,color){let p=goal?Math.round(100*done/goal):0;return `<div class="macro-card"><div class="micro-circle" style="--v:${clamp(p,0,100)};--mc:${color}"><b>${p}%</b></div><b class="value">${num(done,1)} / ${num(goal)}g</b><small>${title}</small></div>`;}
function weekDates(){let a=[];for(let i=6;i>=0;i--){let d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-i);a.push(localDay(d));}return a;}
function mealToday(date=today()){return state.meals.filter(m=>m.date===date);}
function userTargets(){return {...targets(state.profile||ui.ob),...(state.profile?.customTargets||{})};}
function timeStr(sec){let s=Math.max(0,Math.floor(sec));return `${String(Math.floor(s/60)).padStart(2,'0')}:${String(s%60).padStart(2,'0')}`;}
function noteBox(text){return `<div class="caption-note" style="margin-top:12px">${text}</div>`;}
function appRoot(){return $('#app');}

function renderOnboarding(){
 const ob=ui.ob,st=ui.onboarding;
 const steps=['بدا الرحلة','من أنت؟','شنو الهدف ديالك؟','كيفاش كتعيش وكتتمرن؟'];
 const head=`<div class="row" style="justify-content:space-between"><div class="brand">${logo()}<b style="letter-spacing:2px">SAIF TRAINING</b></div><span class="onboard-index">0${st+1} / 04</span></div><div class="onboard-bar"><span style="width:${25*(st+1)}%"></span></div>`;
 let body='';
 if(st===0)body=`<div class="onboard-hero"><p class="eyebrow">YOUR FITNESS. YOUR DATA. YOUR JOURNEY.</p><h1>القوة كتبدأ<br><span style="color:var(--cyan)">بخطوة وحدة.</span></h1><p class="sub">التغذية، الجيم، الجري والوزن فبلاصة وحدة. التطبيق غادي يتكيف معاك، ماشي العكس.</p></div><div class="card hero"><div class="row" style="justify-content:space-around;margin:8px 0 22px">${ring(72,'TRAIN','#ff6e98','width:94px;height:94px;')}${ring(84,'NUTRITION','#78eead','width:94px;height:94px;')}${ring(60,'RUN','#30e5f6','width:94px;height:94px;')}</div><div class="simple-row"><div><b>Saif Training</b><p class="sub">AI • Smart tracking • Progressive overload</p></div>${icon('spark','xl')}</div></div><div class="banner"><div class="banner-icon">${icon('heart','xl')}</div><div><b>خصوصيتك أولاً</b><p>بياناتك كتبقى محفوظة فهاد الجهاز، وكتقدر تصدرها فأي وقت.</p></div></div>`;
 if(st===1)body=`<div class="onboard-hero"><p class="eyebrow">PERSONAL PROFILE</p><h1>خلينا نتعرفو عليك.</h1><p class="sub">غير معلومات بسيطة باش نعطيوك تقدير أولي للسعرات والتدريب.</p></div><form id="onboard-form" data-form="onboard"><div class="card"><div class="field mb"><label>الاسم (اختياري)</label><input class="input" name="name" maxlength="35" value="${h(ob.name)}" placeholder="شنو نسميك؟"></div><div class="form-grid"><div class="field"><label>العمر (18+)</label><input class="input ltr" name="age" type="number" min="18" max="90" required value="${h(ob.age)}"></div><div class="field"><label>الطول / cm</label><input class="input ltr" name="height" type="number" min="120" max="230" required value="${h(ob.height)}"></div><div class="field"><label>الوزن / kg</label><input class="input ltr" name="weight" type="number" min="35" max="350" step="0.1" required value="${h(ob.weight)}"></div><div class="field"><label>الحساب التقريبي للسعرات</label><select class="input" name="sex"><option value="male" ${ob.sex==='male'?'selected':''}>ذكر</option><option value="female" ${ob.sex==='female'?'selected':''}>أنثى</option><option value="other" ${ob.sex==='other'?'selected':''}>متوسط تقديري</option></select></div></div>${noteBox('التقديرات ديال الطاقة للبالغين فقط، وتقدر تبدّلها فالإعدادات. ماشي تشخيص طبي.')}</div></form>`;
 if(st===2)body=`<div class="onboard-hero"><p class="eyebrow">YOUR GOAL</p><h1>فين باغي توصل؟</h1><p class="sub">اختار الهدف اللي مناسب ليك. تقدر تبدلو من بعد فأي وقت.</p></div><div class="choice-grid">${[['cut','تنشيف','فقدان الدهون بتدرج'],['gain','تضخيم','زيادة العضلات بذكاء'],['recomp','إعادة تركيب الجسم','توازن القوة والوزن'],['maintain','تثبيت','بناء العادات والصحة']].map(([v,t,s])=>`<button type="button" class="choice ${ob.goal===v?'selected':''}" data-action="ob-pick" data-field="goal" data-value="${v}">${icon(v==='cut'?'flame':v==='gain'?'dumbbell':'target')}<strong>${t}</strong><small>${s}</small></button>`).join('')}</div>`;
 if(st===3)body=`<div class="onboard-hero"><p class="eyebrow">MAKE IT YOURS</p><h1>كيفاش نهارك؟</h1><p class="sub">غادي نقترحو أهداف مناسبة، ولكن القرار النهائي ليك.</p></div><div class="card"><div class="field mb"><label>النشاط اليومي</label><select name="activity" class="input ob-choice"><option value="sedentary" ${ob.activity==='sedentary'?'selected':''}>قليل — الجلوس أغلب اليوم</option><option value="light" ${ob.activity==='light'?'selected':''}>خفيف — مشي وحركة بسيطة</option><option value="moderate" ${ob.activity==='moderate'?'selected':''}>متوسط — حركة وتمارين</option><option value="active" ${ob.activity==='active'?'selected':''}>مرتفع — نشاط قوي يومياً</option></select></div><div class="field mb"><label>أيام الجيم فالأسبوع</label><select name="days" class="input ob-choice">${[2,3,4,5,6].map(n=>`<option value="${n}" ${ob.days===n?'selected':''}>${n} أيام</option>`).join('')}</select></div><div class="field mb"><label>فين كتتمرن؟</label><select name="location" class="input ob-choice"><option value="gym" ${ob.location==='gym'?'selected':''}>Gym</option><option value="home" ${ob.location==='home'?'selected':''}>Home</option><option value="both" ${ob.location==='both'?'selected':''}>الزوج</option></select></div><label class="row" style="padding:12px 0"><input type="checkbox" name="running" class="ob-check" ${ob.running?'checked':''} style="width:19px;height:19px;accent-color:var(--cyan)"><span class="small">باغي نتبع الجري والكارديو</span></label></div><div class="banner"><div class="banner-icon">${icon('spark','xl')}</div><div><b>ذكاء فالتخصيص</b><p>غادي نحسبو البداية، ومن بعد تقدر تخصص الماكروز والبرنامج.</p></div></div>`;
 appRoot().innerHTML=`<div class="onboarding">${head}${body}<div class="onboard-actions">${st>0?`<button class="btn soft" data-action="ob-back">${icon('back')}رجوع</button>`:''}<button class="btn block" data-action="ob-next">${st===3?'بدا التدريب':'متابعة'} ${icon('arrow')}</button></div></div>`;
}

function renderToday(){
 const p=state.profile,t=userTargets(),cons=macros(mealToday()),cal=Math.round(cons.calories),percentage=t.calories?Math.round(cal*100/t.calories):0,remain=Math.max(0,t.calories-cal);
 const latest=latestWeight(state.weights);
 const completedThisWeek=state.workouts.filter(w=>Date.now()-new Date(w.endedAt||0).getTime()<7*86400000).length;
 const runThisWeek=state.runs.filter(w=>Date.now()-new Date(w.endedAt||0).getTime()<7*86400000).length;
 const name=p.name?h(p.name):'البطل';
 return `<div class="hello">السلام عليك ${name} 👋</div><h1 class="page-title">اليوم ديالك، تقدم ديالك.</h1><p class="sub">${new Date().toLocaleDateString('ar-MA',{weekday:'long',day:'numeric',month:'long'})} · كل قرار صغير كيحسب</p>
 <div class="section-head"><h2>الطاقة ديال اليوم</h2><span class="pill">${icon('target','sm')} هدفك اليومي</span></div>
 <section class="card hero"><div class="hero-header"><span class="mini-label">CALORIE BALANCE</span><span class="pill green">${p.goal==='cut'?'هدف التنشيف':p.goal==='gain'?'هدف التضخيم':p.goal==='recomp'?'إعادة التركيب':'الحفاظ على الوزن'}</span></div>
 <div class="hero-row"><div><div class="calorie-title">السعرات المستهلكة</div><div class="big-number">${num(cal)} <span class="unit">kcal</span></div><p class="sub">باقي ${num(remain)} من ${num(t.calories)} kcal</p></div>${ring(percentage,'من الهدف')}</div>
 <div class="progress" style="margin-bottom:18px"><span style="--v:${clamp(percentage,0,100)}%"></span></div>
 <div class="macro-grid">${macroTile('بروتين',cons.protein,t.protein,'#62f4bf')}${macroTile('كاربوهيدرات',cons.carbs,t.carbs,'#3bd9fb')}${macroTile('دهون',cons.fat,t.fat,'#b8a0ff')}</div>
 <div class="simple-row mt"><span class="caption-note">القيم المرجعية تقديرية وقابلة للتعديل.</span><button class="btn sm-btn" data-action="food" data-mode="text">${icon('plus','sm')} زيد وجبة</button></div></section>
 <div class="section-head"><h2>إضافة سريعة</h2><span class="tiny muted">كلشي فنفس البلاصة</span></div>
 <div class="quick-grid"><button class="quick" data-action="food" data-mode="text"><span class="ico">${icon('food','xl')}</span>سجل الماكلة</button><button class="quick" data-action="start-template" data-id="full"><span class="ico">${icon('dumbbell','xl')}</span>بدا تمرين</button><button class="quick" data-action="weight-sheet"><span class="ico">${icon('weight','xl')}</span>سجل الوزن</button></div>
 <div class="section-head"><h2>ملخص النشاط</h2><button class="section-link" data-action="tab" data-tab="progress">شوف التقدم ${icon('arrow','sm')}</button></div>
 <div class="stat-grid">${stat(latest?`${num(latest.kg,1)} kg`:'—','آخر وزن مسجل')}${stat(`${completedThisWeek} / ${p.days}`,'حصص الأسبوع')}${stat(`${runThisWeek}`,'جريات هاد الأسبوع')}${stat(`${num(mealToday().length)}`,'وجبات اليوم')}</div>
 <div class="section-head"><h2>مدربك الذكي</h2><span class="pill">AI COACH</span></div>
 <div class="banner coach-card"><div class="coach-orb">${icon('spark','xl')}</div><div style="flex:1"><b>نصيحة اليوم</b><p>${dailyTip()}</p><button class="btn text sm-btn" data-action="coach">هضر مع Gemini ${icon('arrow','sm')}</button></div></div>
 <div class="section-head"><h2>باغي تبدا تجري؟</h2></div><div class="banner"><div class="banner-icon">${icon('run','xl')}</div><div class="grow"><b>RUN TRACKER</b><p>تبع المسافة والـpace وطور اللياقة ديالك.</p></div><button class="btn sm-btn soft" data-action="tab" data-tab="running">فتح</button></div>`;
}
function dailyTip(){
 const t=userTargets(),l=latestWeight(state.weights),w=state.workouts.at(-1);
 if(!geminiKey&&state.meals.length===0)return 'دخل أول وجبة باش نتابعو الماكروز. Gemini كيتفعل بالمفتاح ديالك.';
 if(!l)return 'وزن الصباح مع متوسط 7 أيام كيعطيك اتجاه أدق من قياس واحد.';
 if(!w)return 'بدا بحصة مناسبة، خلي تقريبا جوج تكرارات فالاحتياط، وسجل الأوزان.';
 if(state.meals.length)return `الهدف اليومي التقريبي ديالك ${t.protein}g بروتين. راقب المعدل الأسبوعي بلا مبالغة.`;
 return 'استمر فالتدريب وتبع النوم والتعافي. الاقتراحات ما كتبدلش قرارك.';
}
function renderNutrition(){
 const t=userTargets(),items=mealToday(),tot=macros(items);
 const week=weekDates();
 const max=Math.max(t.calories,...week.map(date=>macros(mealToday(date)).calories),1);
 return `<p class="eyebrow">NUTRITION STUDIO</p><h1 class="page-title">التغذية الذكية</h1><p class="sub">كتب، صور، سكانِ الباركود، أو استعمل Gemini.</p>
 <section class="card hero" style="margin-top:20px"><div class="simple-row"><div><div class="mini-label">السعرات اليوم</div><div class="big-number">${num(tot.calories)} <span class="unit">/ ${num(t.calories)}</span></div></div>${ring(Math.round(100*tot.calories/t.calories),'اليوم','#75edc1','width:108px;height:108px;')}</div>
 <div class="macro-grid">${macroTile('بروتين',tot.protein,t.protein,'#68efbd')}${macroTile('كارب',tot.carbs,t.carbs,'#49d5fa')}${macroTile('دهون',tot.fat,t.fat,'#b5a2ff')}</div></section>
 <div class="section-head"><h2>سجل وجبة</h2><span class="pill">${icon('spark','sm')} AI + DATABASES</span></div>
 <div class="quick-grid"><button class="quick" data-action="food" data-mode="text"><span class="ico">${icon('keyboard','xl')}</span>كتابة وAI</button><button class="quick" data-action="food" data-mode="photo"><span class="ico">${icon('camera','xl')}</span>صورة الطبق</button><button class="quick" data-action="food" data-mode="barcode"><span class="ico">${icon('scan','xl')}</span>باركود</button></div>
 <div class="row mt"><button class="btn soft grow" data-action="food" data-mode="search">${icon('search','sm')} بحث في المنتوجات</button><button class="btn soft grow" data-action="food" data-mode="manual">${icon('plus','sm')} إضافة يدوية</button></div>
 <div class="section-head"><h2>آخر 7 أيام</h2><span class="tiny muted">السعرات مقارنة بالهدف</span></div>
 <div class="card"><div class="simple-row" style="align-items:end;height:135px;gap:9px">${week.map(d=>{const c=macros(mealToday(d)).calories;const hp=clamp(c/max*100,2,100);return `<div class="grow" style="display:flex;flex-direction:column;justify-content:end;align-items:center;height:100%;gap:7px"><small class="tiny muted">${c?num(c):''}</small><div style="height:${hp}%;width:100%;min-width:14px;max-width:38px;border-radius:11px 11px 6px 6px;background:${c?'linear-gradient(#45e0ef,#3975c2)':'#1b3346'};border:1px solid #376278"></div><small class="tiny muted">${new Date(`${d}T12:00:00`).toLocaleDateString('ar-MA',{weekday:'short'})}</small></div>`}).join('')}</div>${noteBox('تقديرات AI ماشي بديل لوزن المكونات أو معلومات التغذية ديال العلبة.')}</div>
 <div class="section-head"><h2>وجبات اليوم</h2><span class="pill">${items.length} وجبة</span></div>
 ${items.length?items.slice().reverse().map(item=>`<div class="list-item"><div class="row grow" style="min-width:0"><span class="avatar">${icon('food')}</span><div style="min-width:0"><h3>${h(item.name)}</h3><small>${num(item.grams,0)}g · P ${num(item.protein,1)} · C ${num(item.carbs,1)} · F ${num(item.fat,1)}</small><br><span class="tag">${h(item.source||'تقدير')}</span></div></div><div><div class="aside">${num(item.calories)} kcal</div><button class="btn text sm-btn" data-action="remove-meal" data-id="${h(item.id)}">حذف</button></div></div>`).join(''):empty('food','مازال ما سجلتي حتى وجبة','استعمل صورة، كتابة أو باركود.')}
 <div class="section-head"><h2>حساب الأسبوع</h2></div>
 <div class="card"><div class="simple-row"><div><b style="font-size:25px">${num(week.filter(d=>mealToday(d).length).length)}/7</b><p class="sub">أيام تسجلت فيها التغذية</p></div><span class="pill green">${icon('chart','sm')} CONSISTENCY</span></div></div>`;
}
const EXERCISES=[
 ['bench','Bench Press','صدر','Barbell',90,6,10],['dbpress','Incline Dumbbell Press','صدر','Dumbbells',90,8,12],['chestpress','Machine Chest Press','صدر','Machine',90,8,12],['cablefly','Cable Chest Fly','صدر','Cable',60,10,15],['pushup','Push-up','صدر','Bodyweight',60,8,20],
 ['lat','Lat Pulldown','ظهر','Cable',90,8,12],['row','Seated Cable Row','ظهر','Cable',90,8,12],['pullup','Pull-up','ظهر','Bodyweight',120,5,12],['dbrow','Dumbbell Row','ظهر','Dumbbells',90,8,12],['tbar','T-Bar Row','ظهر','Machine',90,8,12],['deadlift','Deadlift','ظهر','Barbell',180,3,6],['rdelts','Reverse Pec Deck','كتف خلفي','Machine',60,12,20],
 ['squat','Back Squat','رجل','Barbell',150,5,10],['legpress','Leg Press','رجل','Machine',120,8,12],['rdl','Romanian Deadlift','رجل','Barbell',120,6,10],['legext','Leg Extension','رجل','Machine',60,10,15],['legcurl','Seated Leg Curl','رجل','Machine',60,10,15],['calf','Calf Raise','رجل','Machine',60,12,20],['hipthrust','Hip Thrust','رجل','Barbell',90,8,12],['split','Bulgarian Split Squat','رجل','Dumbbells',90,8,12],['goblet','Goblet Squat','رجل','Dumbbells',90,10,15],
 ['ohp','Overhead Press','أكتاف','Barbell',120,6,10],['dbshoulder','Dumbbell Shoulder Press','أكتاف','Dumbbells',90,8,12],['lateral','Lateral Raise','أكتاف','Dumbbells',60,12,20],['facepull','Face Pull','أكتاف','Cable',60,12,20],['front','Front Raise','أكتاف','Dumbbells',60,12,15],
 ['curl','Biceps Curl','ذراع','Dumbbells',60,8,12],['hammer','Hammer Curl','ذراع','Dumbbells',60,10,15],['preacher','Preacher Curl','ذراع','Machine',60,8,12],['triceps','Triceps Pushdown','ذراع','Cable',60,10,15],['overhead','Overhead Triceps Extension','ذراع','Cable',60,10,15],['skull','Skull Crusher','ذراع','Barbell',60,8,12],
 ['plank','Plank','بطن','Bodyweight',45,1,1],['crunch','Cable Crunch','بطن','Cable',60,12,20],['raise','Hanging Leg Raise','بطن','Bodyweight',60,8,15],['abwheel','Ab Wheel','بطن','Equipment',60,8,15],
 ['pullover','Cable Pullover','ظهر','Cable',60,10,15],['inclcurl','Incline Curl','ذراع','Dumbbells',60,10,15],['fly','Rear Delt Fly','أكتاف','Dumbbells',60,12,20],['glute','Glute Bridge','رجل','Bodyweight',60,12,20],['dip','Dips','صدر','Bodyweight',90,6,12]
].map(([id,name,group,equipment,rest,min,max])=>({id,name,group,equipment,rest,min,max}));
const TEMPLATES=[
 {id:'push',name:'Push Day',desc:'صدر، أكتاف، ترايسبس',ids:['bench','dbpress','cablefly','dbshoulder','lateral','triceps']},
 {id:'pull',name:'Pull Day',desc:'ظهر، بايسبس',ids:['lat','row','tbar','rdelts','curl','hammer']},
 {id:'legs',name:'Leg Day',desc:'رجل كاملة',ids:['squat','legpress','rdl','legext','legcurl','calf']},
 {id:'upper',name:'Upper Body',desc:'الجزء العلوي',ids:['bench','lat','dbshoulder','row','lateral','curl','triceps']},
 {id:'lower',name:'Lower Body',desc:'الجزء السفلي',ids:['squat','rdl','legpress','legcurl','calf']},
 {id:'full',name:'Full Body',desc:'جسم كامل',ids:['squat','bench','lat','dbshoulder','rdl','plank']},
 {id:'home',name:'Home Workout',desc:'بلا آلات',ids:['pushup','goblet','dbrow','lateral','split','plank']}
];
function allExercises(){return [...EXERCISES,...state.customExercises];}
function getEx(id){return allExercises().find(e=>e.id===id)||{id,name:id||'Exercise',group:'أخرى',rest:90,min:8,max:12,equipment:''};}
function exBlock(id){const ex=getEx(id);return `<div class="row"><span class="avatar" style="width:40px;height:40px;border-radius:13px;background:#1c394c;color:#72def1;display:grid;place-items:center">${icon('dumbbell')}</span><div class="grow"><b>${h(ex.name)}</b><p class="sub">${h(ex.group)} · ${h(ex.equipment)}</p></div></div>`;}
function renderTraining(){
 if(state.draft)return renderWorkout();
 const completed=state.workouts.slice().reverse().slice(0,5),count7=state.workouts.filter(w=>Date.now()-new Date(w.endedAt||0).getTime()<7*86400000).length;
 return `<p class="eyebrow">PROGRESSIVE OVERLOAD</p><h1 class="page-title">التدريب الذكي</h1><p class="sub">كل سيت كيساهم فالتقدم ديالك. سجل الوزن والـreps بسهولة.</p>
 <div class="card hero" style="margin-top:21px"><div class="simple-row"><div><div class="mini-label">THIS WEEK</div><div class="big-number">${count7}<span class="unit"> / ${state.profile.days} حصص</span></div><p class="sub">بدا بحصة أو اختار برنامج من المكتبة.</p></div>${ring(Math.round(count7/state.profile.days*100),'الأسبوع','#79efc7','width:104px;height:104px;')}</div><div class="row mt"><button class="btn grow" data-action="start-template" data-id="${state.profile.location==='home'?'home':'full'}">${icon('play','sm')} بدا حصة</button><button class="btn soft" data-action="browse-exercises">${icon('search','sm')} تمارين</button></div></div>
 <div class="section-head"><h2>برامج جاهزة</h2><span class="tiny muted">اختار وبدّل كيف بغيتي</span></div>
 <div class="library-grid">${TEMPLATES.map(t=>`<button class="template" data-action="start-template" data-id="${t.id}"><span class="simple-row">${icon('dumbbell','xl')}<span class="pill">${t.ids.length} تمارين</span></span><div><strong>${t.name}</strong><br><small>${t.desc}</small></div></button>`).join('')}</div>
 <div class="section-head"><h2>آخر الحصص</h2><button class="section-link" data-action="browse-exercises">مكتبة التمارين</button></div>
 ${completed.length?completed.map(w=>`<div class="list-item"><div class="row grow">${icon('check')}<div><h3>${h(w.name)}</h3><small>${new Date(w.endedAt).toLocaleDateString('ar-MA')} · ${w.exercises.length} تمارين</small></div></div><div style="text-align:left"><b class="ltr">${num(w.exercises.flatMap(e=>e.sets).filter(s=>s.done).reduce((a,s)=>a+(Number(s.kg)||0)*(Number(s.reps)||0),0)/1000,1)}k kg</b><br><button class="btn text sm-btn" data-action="delete-workout" data-id="${h(w.id)}">حذف</button></div></div>`).join(''):empty('dumbbell','مازال ما كايناش حصص','اختار حصة جاهزة وبدأ سجل أول مجموعة.')}
 <div class="banner mt"><div class="banner-icon">${icon('trophy','xl')}</div><div><b>Smart Progressive Overload</b><p>من بعد الحصص، التطبيق يقارن الأداء ويقترح زيادة الوزن أو التكرارات، مع الاحتفاظ بالقرار ليك.</p></div></div>`;
}
function defaultSets(exId){
 const previous=[...state.workouts].reverse().flatMap(w=>w.exercises).find(e=>e.id===exId&&e.sets.some(s=>s.done));
 const sets=previous?.sets.filter(s=>s.done).map(s=>({kg:Number(s.kg)||0,reps:Number(s.reps)||0,rir:Number(s.rir??2),done:false}))||[];
 return sets.length?sets.slice(0,6):Array.from({length:3},()=>({kg:'',reps:getEx(exId).min,rir:2,done:false}));
}
function createDraftExercise(exId){return {id:exId,uid:id(),sets:defaultSets(exId)};}
function renderWorkout(){
 const w=state.draft,done=w.exercises.flatMap(e=>e.sets).filter(s=>s.done).length,all=w.exercises.flatMap(e=>e.sets).length;
 return `<p class="eyebrow">LIVE WORKOUT · ${new Date(w.startedAt).toLocaleDateString('ar-MA')}</p><h1 class="page-title">${h(w.name)}</h1><p class="sub">سجل كل مجموعة، وراقب التقدم. البيانات كتتحفظ تلقائياً.</p>
 <div class="card hero" style="margin-top:20px"><div class="simple-row"><div><span class="mini-label">SESSION LIVE <span class="glow-dot"></span></span><div class="big-number" style="font-size:35px">${done}<span class="unit"> / ${all} SETS</span></div></div><span class="pill">${icon('clock','sm')} <span id="workout-time">00:00</span></span></div><div class="progress mt"><span style="--v:${all?done/all*100:0}%"></span></div></div>
 ${w.exercises.map((e,idx)=>{const ex=getEx(e.id),rec=compareProgress(state.workouts,e.id);return `<section class="ex-card"><div class="simple-row"><div><div class="eyebrow" style="margin-bottom:5px">EXERCISE ${idx+1}</div><h3>${h(ex.name)}</h3><p class="sub">${h(ex.group)} · راحة مقترحة ${ex.rest} ثانية</p></div><button class="icon-btn" data-action="remove-exercise" data-uid="${e.uid}" aria-label="حذف التمرين">${icon('trash')}</button></div><div class="pill green mt">${icon('trend','sm')} ${h(rec.message)}</div>
 <div class="sets-table"><div class="set-row head"><span>#</span><span>الوزن kg</span><span>التكرارات</span><span>تم</span><span>×</span></div>
 ${e.sets.map((s,i)=>`<div class="set-row"><span class="tiny center" style="color:#80d9ed">${i+1}</span><input aria-label="وزن المجموعة ${i+1} للتمرين ${h(ex.name)}" class="set-input ltr" type="number" inputmode="decimal" min="0" max="1000" step=".5" value="${h(s.kg)}" data-set="${e.uid}" data-index="${i}" data-field="kg"><input aria-label="تكرارات المجموعة ${i+1}" class="set-input ltr" type="number" min="0" max="100" value="${h(s.reps)}" data-set="${e.uid}" data-index="${i}" data-field="reps"><button class="set-check ${s.done?'done':''}" data-action="toggle-set" data-uid="${e.uid}" data-index="${i}" aria-label="تمت المجموعة">${icon('check')}</button><button class="set-delete" data-action="remove-set" data-uid="${e.uid}" data-index="${i}" aria-label="حذف مجموعة">×</button></div>`).join('')}
 </div><div class="simple-row mt"><button class="btn soft sm-btn" data-action="add-set" data-uid="${e.uid}">${icon('plus','sm')} مجموعة</button><label class="row tiny muted">RIR آخر مجموعة <input class="set-input ltr" style="width:55px" type="number" min="0" max="5" value="${h(e.sets.at(-1)?.rir??2)}" data-rir="${e.uid}"></label><button class="btn text sm-btn" data-action="start-rest" data-seconds="${ex.rest}">${icon('clock','sm')} راحة</button></div></section>`}).join('')}
 <div id="rest-holder">${restTimer()}</div><button class="btn soft block mb" data-action="browse-exercises">${icon('plus')} إضافة تمرين من المكتبة</button><button class="btn block" data-action="finish-workout">${icon('check')} إنهاء وحفظ الحصة</button><button class="btn text block mt" data-action="cancel-workout">إلغاء الحصة</button>
 ${noteBox('RIR: شحال من تكرار كنت تقدر تزيد قبل الفشل. النصح ديال التدرج تقريبي وما كيهمّش التقنية أو الألم.')}`;
}
function restTimer(){const remain=Math.max(0,Math.ceil((ui.restUntil-Date.now())/1000));return remain?`<div class="timer"><div>${icon('clock')} <span>مؤقت الراحة</span><br><small>خد نفس واستعد للمجموعة الجاية</small></div><b id="rest-clock">${timeStr(remain)}</b><button class="btn soft sm-btn" data-action="stop-rest">إيقاف</button></div>`:'';}
function renderWeightChart(){
 const rows=state.weights.slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-35);
 if(!rows.length)return empty('weight','سجل أول وزن','القياسات كتعاونك تشوف الاتجاه الحقيقي بلا تسرع.');
 const points=chartPoints(rows,{width:340,height:160,pad:25});
 const vals=rows.map(x=>x.kg),min=Math.min(...vals)-1,max=Math.max(...vals)+1;
 return `<svg class="chart" viewBox="0 0 340 175" role="img" aria-label="منحنى الوزن عبر الزمن"><defs><linearGradient id="weightFill" x1="0" x2="0" y1="0" y2="1"><stop stop-color="#27dff6" stop-opacity=".25"/><stop offset="1" stop-color="#27dff6" stop-opacity="0"/></linearGradient></defs>
 ${[28,75,122].map(y=>`<line x1="25" y1="${y}" x2="316" y2="${y}" stroke="#274156" stroke-width="1"/>`).join('')}
 <polygon points="25,150 ${points} 315,150" fill="url(#weightFill)"/><polyline points="${points}" fill="none" stroke="#52d9f5" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
 ${points.split(' ').map((xy,i)=>`<circle cx="${xy.split(',')[0]}" cy="${xy.split(',')[1]}" r="${i===rows.length-1?4:2}" fill="${i===rows.length-1?'#a1fff1':'#459fe5'}"/>`).join('')}
 <text x="5" y="20">${num(max,1)}</text><text x="5" y="154">${num(min,1)}</text></svg><div class="simple-row tiny muted"><span>${rows[0].date}</span><span>${rows.at(-1).date}</span></div>`;
}
function renderProgress(){
 const last=latestWeight(state.weights),a7=avgWeight(state.weights,7),d7=weightDelta(state.weights,7),d30=weightDelta(state.weights,30),sessionCount=state.workouts.length;
 const volume=state.workouts.flatMap(w=>w.exercises||[]).flatMap(e=>e.sets||[]).filter(s=>s.done).reduce((a,s)=>a+Number(s.kg||0)*Number(s.reps||0),0);
 const runs=state.runs.length,dist=state.runs.reduce((a,r)=>a+Number(r.km||0),0);
 return `<p class="eyebrow">THE BIG PICTURE</p><h1 class="page-title">التقدم ديالك</h1><p class="sub">ماشي نهار واحد؛ ركز على المتوسط والاتجاه.</p>
 <div class="section-head"><h2>تتبع الوزن</h2><button class="btn sm-btn" data-action="weight-sheet">${icon('plus','sm')} سجل الوزن</button></div>
 <div class="card hero"><div class="simple-row"><div><div class="mini-label">CURRENT WEIGHT</div><div class="big-number">${last?num(last.kg,1):'—'} <span class="unit">kg</span></div><p class="sub">متوسط 7 أيام: ${a7??'—'} kg</p></div><span class="pill ${d7==null?'':d7<=0?'green':'gold'}">${d7==null?'مازال':`${d7>0?'+':''}${d7} kg / 7d`}</span></div><div class="mt">${renderWeightChart()}</div></div>
 <div class="stat-grid">${stat(d30===null?'—':`${d30>0?'+':''}${d30} kg`,'التغير خلال 30 يوم')}${stat(a7===null?'—':`${a7} kg`,'المتوسط الأسبوعي')}${stat(sessionCount,'الحصص المكتملة')}${stat(`${num(volume/1000,1)}k`,'حجم التدريب kg')}</div>
 <div class="section-head"><h2>التزام الأسبوع</h2></div>
 <div class="card"><div style="display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px">${weekDates().map(date=>{const w=state.workouts.some(w=>localDay(new Date(w.endedAt))===date),food=mealToday(date).length;return `<div class="day-card ${w||food?'active':''}"><span class="date">${date.slice(-2)}</span><small>${w?'🏋':food?'●':'·'}</small></div>`}).join('')}</div>${noteBox('الأزرق = تسجيل الأكل أو إتمام تمرين فداك اليوم.')}</div>
 <div class="section-head"><h2>التدريب والقوة</h2></div>
 <div class="card"><div class="row"><div class="coach-orb" style="width:55px;height:55px">${icon('trophy','xl')}</div><div class="grow"><b>${sessionCount} حصص</b><p class="sub">مجموع الحصص اللي كملتي</p></div></div>
 <div class="separate"></div>${state.workouts.length?state.workouts.slice(-3).reverse().map(w=>`<div class="simple-row" style="padding:8px 0"><b>${h(w.name)}</b><small class="muted">${new Date(w.endedAt).toLocaleDateString('ar-MA')}</small></div>`).join(''):empty('chart','بدا حصة أولاً','التقدم كيبان من بعد تسجيل الأداء.')}</div>
 <div class="section-head"><h2>الجري</h2><button class="section-link" data-action="tab" data-tab="running">سجل الجري</button></div>
 <div class="stat-grid">${stat(`${num(dist,1)} km`,'المسافة الإجمالية')}${stat(runs,'مرات الجري')}</div>
 <div class="section-head"><h2>مساعد Gemini</h2></div><div class="banner coach-card"><div class="coach-orb">${icon('spark','xl')}</div><div class="grow"><b>تحليل تلقائي بطلبك</b><p>AI يقارن الهدف بالوزن والتغذية والتمارين، ويعطي اقتراحات قابلة للتعديل.</p></div><button class="btn sm-btn" data-action="coach">فتح</button></div>`;
}

function renderRunning(){
 const active=state.runDraft,dist=active?round((active.meters||0)/1000,2):0,duration=active?Math.floor((Date.now()-new Date(active.startedAt).getTime())/1000):0;
 const totalKm=state.runs.reduce((a,b)=>a+Number(b.km||0),0);
 return `<p class="eyebrow">RUN CLUB · SAIF TRAINING</p><h1 class="page-title">وقت الجري 🏃</h1><p class="sub">بدا بهدوء، سجل المسافة والوقت، وراقب الـpace ديالك.</p>
 <div class="card hero" style="margin-top:20px"><div class="simple-row"><div><div class="mini-label">${active?'RUN IN PROGRESS':'READY TO MOVE?'}</div><div class="big-number">${active?timeStr(duration):num(totalKm,1)} <span class="unit">${active?'min:s':'km'}</span></div><p class="sub">${active?'GPS: '+h(ui.gpsStatus||'يدوي'):'المسافة اللي قطعت حتى الآن'}</p></div>${ring(state.runs.length?clamp(state.runs.length/10*100,0,100):0,'RUNS','#54e8fa','width:108px;height:108px;')}</div>
 ${active?`<div class="stat-grid">${stat(`${num(dist,2)} km`,'المسافة')}${stat(`${fmtPace(paceMinutes(dist,duration))}/km`,'Pace')}</div><div class="row mt"><button class="btn danger grow" data-action="finish-run">${icon('check')} إنهاء وحفظ</button><button class="btn soft" data-action="cancel-run">إلغاء</button></div>`:
 `<div class="row mt"><button class="btn grow" data-action="start-run">${icon('play')} ابدأ بالجهاز GPS</button><button class="btn soft" data-action="manual-run">${icon('plus','sm')} تسجيل يدوي</button></div>`}
 ${noteBox('التتبع المباشر كيحتاج إذن الموقع والتطبيق يبقى مفتوحاً على الآيفون. مع قفل الشاشة التتبع ممكن يتوقف، لهذا تقدر تسجل الجري يدوياً.')}
 </div>
 <div class="section-head"><h2>الأنشطة</h2><span class="pill green">${state.runs.length} RUNS</span></div>
 <div class="stat-grid">${stat(`${num(totalKm,1)} km`,'المسافة الإجمالية')}${stat(`${num(state.runs.reduce((a,r)=>a+Number(r.seconds||0),0)/3600,1)} h`,'ساعات الجري')}</div>
 <div class="section-head"><h2>التاريخ</h2></div>
 ${state.runs.length?state.runs.slice().reverse().map(r=>`<div class="list-item"><div class="row"><span class="avatar">${icon('run')}</span><div><h3>${h(r.name||'جري')}</h3><small>${friendlyDate(r.date)} · ${r.mode==='gps'?'GPS':'يدوي'}</small></div></div><div style="text-align:left"><div class="aside">${num(r.km,2)} km</div><small class="muted">${fmtPace(paceMinutes(r.km,r.seconds))}/km</small><br><button class="btn text sm-btn" data-action="remove-run" data-id="${h(r.id)}">حذف</button></div></div>`).join(''):empty('run','بدا أول جري','مشي سريع أو جري خفيف، مع الوقت غادي تشوف التقدم.')}
 <div class="section-head"><h2>خطة بسيطة للمبتدئ</h2></div><div class="card"><div class="row"><div class="avatar" style="color:#6ee9ff">${icon('target')}</div><div><b>Run / Walk</b><p class="sub">سخّن 5 دقايق مشي، ثم 1 دقيقة جري + 2 دقايق مشي × 6، وبرّد 5 دقايق. عدل حسب قدرتك.</p></div></div></div>`;
}
function renderCoach(){
 const t=userTargets(),p=state.profile;
 return `<p class="eyebrow">GEMINI POWERED</p><h1 class="page-title">AI Training Coach</h1><p class="sub">اسول بالدارجة، العربية، الفرنسية أو الإنجليزية. نصائح للتدريب والتغذية والتعافي.</p>
 <section class="card hero coach-card" style="margin-top:21px"><div class="simple-row"><div><div class="mini-label">ASSISTANT STATUS</div><h2 style="margin:9px 0 3px;font-size:21px">${geminiKey?'Gemini مرتبط على هاد الجهاز':'خاصك تربط Gemini API'}</h2><p class="sub">${geminiKey?'المفتاح محفوظ فهاد الجلسة فقط':'دخل المفتاح من الإعدادات باش يفهم الصور ويحلل أهدافك.'}</p></div><div class="coach-orb">${icon('spark','xl')}</div></div><div class="row mt"><button class="btn soft grow" data-action="settings">${icon('settings','sm')} إعداد Gemini</button><span class="pill">${h(geminiModel)}</span></div></section>
 <div class="section-head"><h2>سول المدرب</h2></div>
 <div class="card"><form data-form="coach"><div class="field"><label>شنو بغيتي تعرف؟</label><textarea class="input" name="question" maxlength="1200" placeholder="مثلاً: واش نزيد الوزن ف Bench Press؟ واش نحتاج نرتاح اليوم؟">${h(ui.coachText)}</textarea></div><div class="row wrap mt">${['نزيد الوزن فالجيم؟','شنو ناكل اليوم؟','واش نرتاح ولا نتمرن؟','حلل التقدم ديالي'].map(q=>`<button type="button" class="chip" data-action="coach-example" data-text="${h(q)}">${h(q)}</button>`).join('')}</div><button class="btn block mt" type="submit">${ui.requesting?'<span class="spinner"></span> كنحلل...':icon('spark','sm')+' اسول Gemini'}</button></form>
 ${ui.coachAnswer?`<div class="separate"></div><div class="pill green">${icon('spark','sm')} GEMINI RESPONSE</div><p style="line-height:1.95;white-space:pre-line">${h(ui.coachAnswer)}</p>`:''}
 </div><div class="banner"><div class="banner-icon">${icon('info','xl')}</div><div><b>نصيحة، ماشي أمر</b><p>المساعد ما يقدرش يعرف التعافي من غير البيانات الكافية. أوقف التمرين عند ألم غير عادي، وراجع مختص إذا لزم.</p></div></div>
 <div class="section-head"><h2>ملخصك اللي غادي يشوفو AI</h2></div><div class="stat-grid">${stat(`${p.weight} kg`,'الوزن المبدئي')}${stat(`${t.calories} kcal`,'الهدف الغذائي')}${stat(`${state.workouts.length}`,'حصص محفوظة')}${stat(`${state.meals.length}`,'وجبات مسجلة')}</div>`;
}
function settingsContent(){
 const p=state.profile,t=userTargets();
 return `<div class="section-head"><h2>الملف الشخصي</h2></div>
 <form data-form="settings"><div class="form-grid"><div class="field"><label>الاسم</label><input class="input" name="name" maxlength="35" value="${h(p.name||'')}"></div><div class="field"><label>العمر</label><input class="input ltr" name="age" type="number" min="18" max="90" value="${h(p.age)}" required></div><div class="field"><label>الطول cm</label><input class="input ltr" name="height" type="number" min="120" max="230" value="${h(p.height)}" required></div><div class="field"><label>الوزن المرجعي kg</label><input class="input ltr" name="weight" type="number" min="35" max="350" step=".1" value="${h(p.weight)}" required></div><div class="field"><label>الهدف</label><select class="input" name="goal">${[['cut','تنشيف'],['gain','تضخيم'],['recomp','إعادة التركيب'],['maintain','تثبيت']].map(([v,l])=>`<option value="${v}" ${p.goal===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>الحركة اليومية</label><select class="input" name="activity">${[['sedentary','قليل'],['light','خفيف'],['moderate','متوسط'],['active','مرتفع']].map(([v,l])=>`<option value="${v}" ${p.activity===v?'selected':''}>${l}</option>`).join('')}</select></div><div class="field"><label>حصص/أسبوع</label><input class="input" name="days" type="number" min="1" max="7" value="${h(p.days)}" required></div><div class="field"><label>المكان</label><select class="input" name="location"><option value="gym" ${p.location==='gym'?'selected':''}>Gym</option><option value="home" ${p.location==='home'?'selected':''}>Home</option><option value="both" ${p.location==='both'?'selected':''}>Both</option></select></div></div><div class="section-head"><h2>الماكروز الخاصة بيك</h2><button type="button" class="section-link" data-action="reset-targets">رجع الحساب التقديري</button></div><div class="form-grid">${[['calories','Calories / kcal'],['protein','Protein / g'],['carbs','Carbs / g'],['fat','Fats / g']].map(([name,label])=>`<div class="field"><label>${label}</label><input class="input ltr" type="number" name="${name}" min="0" max="8000" value="${h(t[name])}" required></div>`).join('')}</div><p class="caption-note">تقدر تغير الماكروز بحرية. إذا ما بقاوش مجموع الماكروز مطابق للسعرات، التطبيق يوري الأهداف اللي دخلتي.</p><button class="btn block mt" type="submit">${icon('check')} حفظ التغييرات</button></form>
 <div class="section-head"><h2>Gemini AI</h2></div>
 <div class="card"><div class="row"><div class="coach-orb">${icon('spark','xl')}</div><div class="grow"><b>${geminiKey?'مربوط':'غير مربوط'}</b><p class="sub">مفتاح كل مستخدم خاص به. ما كنحفظوهش فـCloudflare ولا فقاعدة البيانات.</p></div></div><form data-form="gemini"><div class="field mt"><label>Gemini API Key</label><input class="input ltr" type="password" name="key" value="${h(geminiKey)}" autocomplete="off" placeholder="AIza..." spellcheck="false"></div><div class="field mt"><label>الموديل</label><select class="input" name="model">${['gemini-2.5-flash','gemini-2.5-flash-lite','gemini-2.5-pro'].map(v=>`<option value="${v}" ${geminiModel===v?'selected':''}>${v}</option>`).join('')}</select></div><button class="btn block mt" type="submit">${icon('check')} تفعيل Gemini</button></form><button class="btn text block mt" data-action="forget-key">حذف المفتاح من الجهاز</button>${noteBox('المفتاح كيتخزن فـsessionStorage فقط حتى تسالي الجلسة. الاتصال كيدوز عبر Cloudflare Worker بـHTTPS إلى Google. حساب Gemini Plus ماشي هو Gemini API Key.')}</div>
 <div class="section-head"><h2>إشعارات الوزن</h2></div><div class="card"><p class="sub">باش يوصلك تذكير يومي حتى منين التطبيق مسدود، أضف موعد متكرر لتقويم iPhone.</p><button class="btn block soft mt" data-action="calendar-reminder">${icon('calendar')} إضافة تذكير يومي 08:00</button>${noteBox('هاد التذكير عبر تقويم الهاتف، ماشي Push مباشر من التطبيق. ممكن تحتاج تفتح ملف .ics وتضيفو للـCalendar.')}</div>
 <div class="section-head"><h2>بياناتك وخصوصيتك</h2></div><div class="card"><p class="sub">هاد النسخة كتخزن كلشي محلياً على الجهاز الحالي؛ ما كاينش login أو مزامنة بين الأجهزة.</p><div class="row wrap mt"><button class="btn soft" data-action="export">${icon('download','sm')} Export JSON</button><label class="btn soft" style="cursor:pointer">${icon('folder','sm')} Import <input type="file" id="import-file" accept="application/json,.json" hidden></label></div><button class="btn danger block mt" data-action="wipe">${icon('trash','sm')} مسح جميع البيانات</button></div>
 <div class="caption-note" style="padding-bottom:22px">Saif Training v1 • GitHub + Cloudflare • Open Food Facts للمنتوجات • الماكروز المصورة تقديرية.</div>`;
}
function renderSheet(){
 if(!ui.sheet)return '';
 let title='',sub='',body='';
 if(ui.sheet==='settings'){title='الإعدادات';sub='Customize your training space';body=settingsContent();}
 else if(ui.sheet==='quick'){title='شنو غادي تسجل؟';sub='أقل نقرات، أكثر تقدم';body=`<div class="quick-grid" style="margin:17px 0">${[['text','keyboard','كتابة أكل'],['photo','camera','صورة ماكلة'],['barcode','scan','باركود']].map(([mode,ico,label])=>`<button class="quick" data-action="food" data-mode="${mode}"><span class="ico">${icon(ico,'xl')}</span>${label}</button>`).join('')}</div><div class="row"><button class="btn soft grow" data-action="weight-sheet">${icon('weight','sm')} وزن</button><button class="btn soft grow" data-action="tab" data-tab="running">${icon('run','sm')} جري</button></div><button class="btn block mt" data-action="start-template" data-id="full">${icon('dumbbell','sm')} حصة تدريب</button>`;}
 else if(ui.sheet==='weight'){title='سجل الوزن';sub='أحسن وقت هو الصباح، ونفس ظروف القياس';body=`<form data-form="weight"><div class="form-grid mt"><div class="field"><label>التاريخ</label><input class="input ltr" name="date" type="date" max="${today()}" value="${today()}" required></div><div class="field"><label>الوزن kg</label><input class="input ltr" name="kg" type="number" min="35" max="350" step=".1" placeholder="مثلاً 81.5" required></div></div><button class="btn block mt" type="submit">${icon('check')} حفظ الوزن</button></form>${noteBox('تقدر تسجل وزن واحد فكل يوم، وتعدل نفس اليوم بإدخاله مجدداً.')}`;}
 else if(ui.sheet==='run-manual'){title='سجل الجري';sub='المسافة والوقت اللي كملتي';body=`<form data-form="run-manual"><div class="field mt"><label>اسم النشاط</label><input class="input" name="name" value="جري"></div><div class="form-grid mt"><div class="field"><label>المسافة km</label><input class="input ltr" type="number" name="km" min=".05" max="300" step=".01" required placeholder="5.0"></div><div class="field"><label>المدة / دقائق</label><input class="input ltr" type="number" name="minutes" min="1" max="1440" step="1" required placeholder="35"></div></div><button class="btn block mt" type="submit">حفظ الجري</button></form>`;}
 else if(ui.sheet==='food'){title='أضف وجبة';sub='AI يفهم الدارجة والفرنسية والعربية والإنجليزية';body=renderFoodSheet();}
 else if(ui.sheet==='exercise-library'){title='مكتبة التمارين';sub=`${allExercises().length} تمرين جاهز · زيد أي تمرين للحصة`;body=`<div class="field mt"><input class="input" id="ex-query" placeholder="بحث: Bench press, Lat Pulldown..." value="${h(ui.libQuery)}"></div><div class="chips mt">${['all','صدر','ظهر','رجل','أكتاف','ذراع','بطن'].map(g=>`<button class="chip ${ui.libGroup===g?'active':''}" data-action="ex-filter" data-group="${g}">${g==='all'?'الكل':g}</button>`).join('')}</div><div id="exercise-results">${exerciseResults()}</div><button class="btn ghost block mt" data-action="custom-exercise">${icon('plus','sm')} تمرين غير موجود؟ زيدو</button>`;}
 else if(ui.sheet==='custom-exercise'){title='تمرين جديد';sub='المكتبة فيها تمارين جاهزة، وزيد اللي ناقص';body=`<form data-form="custom-exercise"><div class="field mt"><label>اسم التمرين</label><input class="input" name="name" maxlength="80" required placeholder="مثلاً Cable Lateral Raise"></div><div class="form-grid mt"><div class="field"><label>العضلة</label><select class="input" name="group">${['صدر','ظهر','رجل','أكتاف','ذراع','بطن','أخرى'].map(g=>`<option>${g}</option>`).join('')}</select></div><div class="field"><label>راحة بالثواني</label><input class="input ltr" name="rest" type="number" min="15" max="300" value="90"></div></div><button class="btn block mt" type="submit">حفظ وإضافة للحصة</button></form>`;}
 return `<div class="sheet-mask" data-action="mask"><div class="sheet" role="dialog" aria-modal="true" aria-label="${h(title)}"><div class="sheet-grab"></div><div class="simple-row"><div><h2>${title}</h2><p class="sub">${sub}</p></div><button class="icon-btn" data-action="close" aria-label="إغلاق">${icon('close')}</button></div>${body}</div></div>`;
}
function exerciseResults(){
 const q=ui.libQuery.toLowerCase().trim();
 return allExercises().filter(e=>(ui.libGroup==='all'||ui.libGroup===e.group)&&(!q||e.name.toLowerCase().includes(q)||e.group.includes(q))).slice(0,65).map(e=>`<button class="list-item" data-action="select-exercise" data-id="${h(e.id)}">${exBlock(e.id)}<div class="aside" style="color:#7ee7ef">${icon('plus')}</div></button>`).join('')||empty('search','ما لقيناش هاد التمرين','جرب اسم آخر أو زيد تمرين جديد.');
}

function renderFoodSheet(){
 if(ui.foodDraft.length){
  return `<div class="pill green mt">${icon('check','sm')} ${ui.foodDraft.length} عناصر متحللة</div><p class="caption-note">${h(ui.foodNote||'راجع الكميات قبل التسجيل؛ القيم تقديرية إلا كانت من AI.')}</p>
 <div class="mt">${ui.foodDraft.map((f,i)=>`<div class="card draft-food" data-draft-index="${i}" style="padding:14px"><div class="field"><label>اسم العنصر</label><input class="input" data-f="name" value="${h(f.name)}"></div><div class="form-grid mt">${[['grams','الكمية g'],['calories','kcal'],['protein','Protein g'],['carbs','Carbs g'],['fat','Fats g']].map(([n,t])=>`<div class="field"><label>${t}</label><input class="input ltr" type="number" step=".1" min="0" max="8000" data-f="${n}" value="${h(f[n])}"></div>`).join('')}</div><div class="row mt"><span class="tag">${h(f.source)}</span><button class="btn text sm-btn" data-action="remove-draft-food" data-index="${i}">حذف</button></div></div>`).join('')}</div>
 <button class="btn block" data-action="save-food">${icon('check')} حفظ ${ui.foodDraft.length} عناصر فاليوم</button><button class="btn soft block mt" data-action="new-food">تحليل جديد</button>`;
 }
 const modes=[['text','keyboard','كتابة'],['photo','camera','صورة'],['barcode','scan','باركود'],['search','search','بحث'],['manual','plus','يدوي']];
 let body=`<div class="chips mt">${modes.map(([mode,ico,label])=>`<button class="chip ${ui.foodMode===mode?'active':''}" data-action="food-mode" data-mode="${mode}">${icon(ico,'sm')} ${label}</button>`).join('')}</div>`;
 if(ui.foodMode==='text')body+=`<form data-form="analyze-text"><div class="field mt"><label>شنو كلّيتي؟</label><textarea class="input" name="text" id="food-text" maxlength="1200" placeholder="مثلاً: klit 200g djaj tayeb + 150g roz + 2 beydat">${h(ui.foodText||'')}</textarea></div><div class="row mt"><button class="btn grow" type="submit">${ui.requesting?'<span class="spinner"></span> تحليل...':icon('spark','sm')+' حلل الماكروز'}</button><button class="icon-btn" type="button" data-action="voice" aria-label="الميكروفون">${icon('mic')}</button></div></form><p class="caption-note">Gemini إلا كان مفتاح مربوط. وإلا غادي نجرب تحليل محلي للمكونات المعروفة، ونوريك واش كاين تقدير.</p>`;
 if(ui.foodMode==='photo')body+=`<div class="field mt"><label>صور الطبق أو Nutrition Facts</label><input id="food-photo" type="file" accept="image/*" capture="environment" class="input" style="padding:10px"></div>${ui.photoData?`<img class="preview-img mt" alt="Preview" src="data:image/jpeg;base64,${ui.photoData}">`:''}<button class="btn block mt" data-action="analyze-photo" ${!ui.photoData?'disabled':''}>${ui.requesting?'<span class="spinner"></span> تحليل الصورة...':icon('spark','sm')+' حلل الصورة بـ Gemini'}</button><p class="caption-note">الكاميرا ما كتقدرش توزن الماكلة؛ النتائج تقديرية، وتقدر تعدلها قبل الحفظ. الصورة ما كتتخزنش فالسجل.</p>`;
 if(ui.foodMode==='barcode')body+=`<form data-form="barcode"><div class="field mt"><label>Barcode / EAN</label><input class="input ltr" name="code" type="text" inputmode="numeric" minlength="8" maxlength="14" pattern="[0-9]{8,14}" placeholder="مثلاً 3017624010701" required></div><button class="btn block mt" type="submit">${ui.requesting?'<span class="spinner"></span> كنقلب...':icon('search','sm')+' بحث عن المنتوج'}</button></form><div class="row mt"><button class="btn soft block" data-action="scan-camera">${icon('camera','sm')} سكان بالكاميرا</button></div><div id="camera-container"></div><p class="caption-note">المعلومات من Open Food Facts (بيانات مجتمعية). إلا ما خدمش السكان فـSafari، دخل الرقم اللي فالباركود يدوياً.</p>`;
 if(ui.foodMode==='search')body+=`<div class="field mt"><label>مكونات مغربية ومنتوجات الماركات</label><input id="food-search" class="input" value="${h(ui.foodQuery)}" placeholder="مثلاً: Harira, Jaouda, riz, خبز"></div><div class="row mt"><button class="btn soft block" data-action="remote-search">${icon('search','sm')} بحث فـOpen Food Facts</button></div><div id="food-results" class="mt">${searchFoodResults()}</div><p class="caption-note">قاعدة محلية بالقيم التقديرية + Open Food Facts للمنتوجات اللي عندها بطاقة غذائية.</p>`;
 if(ui.foodMode==='manual')body+=`<form data-form="manual-food"><div class="field mt"><label>اسم الماكلة</label><input class="input" name="name" maxlength="100" required placeholder="مثلاً Jaouda Milk 250ml"></div><div class="form-grid mt">${[['grams','الكمية g/ml',100],['calories','السعرات kcal',0],['protein','البروتين g',0],['carbs','الكارب g',0],['fat','الدهون g',0]].map(([k,l,v])=>`<div class="field"><label>${l}</label><input class="input ltr" type="number" name="${k}" min="0" step=".1" value="${v}" required></div>`).join('')}</div><button class="btn block mt" type="submit">${icon('check','sm')} حفظ الماكلة</button></form><p class="caption-note">إذا عندك ملصق المنتوج، دخّل القيم حسب الكمية اللي كلّيتي.</p>`;
 return body;
}
function searchFoodResults(){
 const local=searchFoods(ui.foodQuery);
 const remote=ui.foodSearchRemote;
 return [...local.map(f=>`<button class="list-item" data-action="pick-food" data-id="${h(f.id)}"><div><h3>${h(f.ar)} / ${h(f.en)}</h3><small>لكل 100g · P ${f.p} · C ${f.c} · F ${f.f}</small><br><span class="tag">تقدير محلي</span></div><div class="aside">${f.kcal} kcal</div></button>`),...remote.map((f,i)=>`<button class="list-item" data-action="pick-remote-food" data-index="${i}"><div><h3>${h(f.name)}</h3><small>${h(f.brand||'Open Food Facts')} · قيم لكل 100g</small><br><span class="tag green">Open Food Facts</span></div><div class="aside">${num(f.kcal)} kcal</div></button>`)].join('')||empty('search','ما لقيناش نتيجة','جرب كلمات أخرى، أو أضف يدوياً.');
}
function render(){
 if(!state.profile){renderOnboarding();return;}
 const views={today:renderToday,nutrition:renderNutrition,training:renderTraining,progress:renderProgress,running:renderRunning,coach:renderCoach};
 const view=(views[ui.tab]||renderToday)();
 appRoot().innerHTML=`<div class="screen">${pageHeader()}<main id="main-content">${view}</main></div>${nav()}${renderSheet()}`;
 updateClocks();
}
function showSheet(name){stopCamera();ui.sheet=name;render();setTimeout(()=>$('.sheet')?.focus(),0);}
function closeSheet(){stopCamera();ui.sheet=null;ui.photoData=null;ui.foodDraft=[];ui.foodNote='';ui.foodSearchRemote=[];render();}
function go(tab){stopCamera();ui.sheet=null;ui.tab=tab;window.scrollTo({top:0,behavior:'instant'});render();}
function showFood(mode='text'){ui.foodMode=mode;ui.foodDraft=[];ui.foodNote='';ui.photoData=null;ui.foodQuery='';ui.foodSearchRemote=[];showSheet('food');}
function setFoodDraft(items,note=''){
 ui.foodDraft=validateFoodItems(items);ui.foodNote=note;ui.requesting=false;render();
 if(!ui.foodDraft.length)toast('ما لقيتش معلومات كافية؛ جرب تفاصيل أخرى.');
}
function getDraftFoodsFromDOM(){
 return $$('.draft-food').map(el=>{const i=Number(el.dataset.draftIndex),base=ui.foodDraft[i];if(!base)return null;const it={...base};el.querySelectorAll('[data-f]').forEach(field=>{let key=field.dataset.f;it[key]=key==='name'?field.value:Math.max(0,Number(field.value)||0);});return it;}).filter(Boolean);
}
function localParsed(text){const items=parseLocalFood(text);return items.length?items:[];}
async function callAI(kind,{text='',photoData='',photoMime='image/jpeg'}={}){
 if(!geminiKey){toast('دخل Gemini API Key فالإعدادات أولاً.');return null;}
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),36000);
 try{
  const response=await fetch('/api/training/ai',{method:'POST',headers:{'Content-Type':'application/json'},signal:controller.signal,body:JSON.stringify({kind,text,image:photoData?{mimeType:photoMime,data:photoData}:undefined,apiKey:geminiKey,model:geminiModel,context:{profile:{age:state.profile.age,height:state.profile.height,weight:latestWeight(state.weights)?.kg||state.profile.weight,goal:state.profile.goal,days:state.profile.days},targets:userTargets(),lastWorkouts:state.workouts.slice(-4).map(w=>({name:w.name,at:w.endedAt,exercises:w.exercises.map(e=>({name:getEx(e.id).name,sets:e.sets.filter(s=>s.done).map(s=>({kg:s.kg,reps:s.reps,rir:s.rir}))}))})),weightTrend:{avg7:avgWeight(state.weights,7),change30:weightDelta(state.weights,30)},todayMacros:macros(mealToday())}})});
  const data=await response.json().catch(()=>({}));
  if(!response.ok)throw new Error(data?.error||`Gemini error ${response.status}`);
  return data;
 }catch(error){toast(error.name==='AbortError'?'Gemini ما جاوبش فالمهلة.':'Gemini: '+String(error.message).slice(0,140));return null;}
 finally{clearTimeout(timeout);}
}
async function analyzeText(text){
 ui.foodText=text;ui.requesting=true;render();
 let res=null;
 if(geminiKey)res=await callAI('food',{text});
 if(res?.items?.length){setFoodDraft(res.items,res.note||'تقدير Gemini — راجع الكميات.');return;}
 const fallback=localParsed(text);
 if(fallback.length){setFoodDraft(fallback,'تحليل محلي تقريبي بالاعتماد على متوسطات لكل 100g. للحصول على فهم أفضل للجمل، دخل Gemini API Key.');return;}
 ui.requesting=false;render();toast('ما عرفتش هاد الماكلة؛ جرب تفاصيل أكثر أو دخلها يدوياً.');
}
async function analyzePhoto(){
 if(!ui.photoData)return toast('اختار صورة أولاً.');
 if(!geminiKey)return toast('تحليل الصور كيحتاج Gemini API Key فالإعدادات.');
 ui.requesting=true;render();const res=await callAI('food',{text:'Analyze this food photo or nutrition label. Output estimated edible portions. If a nutrition label is visible, use its values and serving size.',photoData:ui.photoData});
 if(res?.items?.length){setFoodDraft(res.items,res.note||'تقدير الصورة؛ راجع الكميات.');return;}
 ui.requesting=false;render();
}
async function photoToBase64(file){
 if(!file||!file.type.startsWith('image/'))throw Error('اختار صورة صالحة.');
 if(file.size>15_000_000)throw Error('حجم الصورة كبير بزاف.');
 return await new Promise((resolve,reject)=>{const fr=new FileReader();fr.onerror=()=>reject(Error('ما قدرناش نقراو الصورة.'));fr.onload=()=>{const img=new Image();img.onload=()=>{const scale=Math.min(1,1100/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*scale);c.height=Math.round(img.height*scale);c.getContext('2d').drawImage(img,0,0,c.width,c.height);const data=c.toDataURL('image/jpeg',.75).split(',')[1];if(data.length>2_400_000)return reject(Error('الصورة كبيرة، جرب صورة أصغر.'));resolve(data);};img.onerror=()=>reject(Error('صورة غير مدعومة.'));img.src=fr.result;};fr.readAsDataURL(file);});
}
async function lookupBarcode(code){
 if(!/^\d{8,14}$/.test(code))return toast('دخل باركود فيه 8 حتى 14 رقم.');
 ui.requesting=true;render();
 try{const r=await fetch(`/api/training/food/${encodeURIComponent(code)}`),data=await r.json();
  if(!r.ok)throw Error(data.error||'لم يتم العثور على المنتوج');
  setFoodDraft([{name:data.name,grams:100,calories:data.kcal,protein:data.p,carbs:data.c,fat:data.f,source:'Open Food Facts / 100g',confidence:'high'}],`المنتوج: ${data.brand||''}. تأكد من كمية الأكل ديالك (القيم لكل 100g)، وتحقق من الملصق إذا كانت المعلومات ناقصة.`);
 }catch(err){ui.requesting=false;render();toast(String(err.message).slice(0,150));}
}
async function remoteSearch(){
 const q=$('#food-search')?.value.trim()||ui.foodQuery;ui.foodQuery=q;
 if(q.length<2)return toast('دخل على الأقل جوج حروف.');
 ui.requesting=true;const btn=$('[data-action="remote-search"]');if(btn){btn.disabled=true;btn.textContent='كنقلب...';}
 try{const r=await fetch(`/api/training/food-search?q=${encodeURIComponent(q)}`),d=await r.json();if(!r.ok)throw Error(d.error||'Search failed');ui.foodSearchRemote=d.products||[];$('#food-results').innerHTML=searchFoodResults();if(!ui.foodSearchRemote.length)toast('ما لقيناش منتوج بهاذ البحث، جرب باركود.');}
 catch(e){toast('البحث الخارجي ما خدمش؛ القاعدة المحلية مازالت موجودة.');}finally{ui.requesting=false;if(btn){btn.disabled=false;btn.innerHTML=icon('search','sm')+' بحث فـOpen Food Facts';}}
}
let scanActive=false;
function stopCamera(){scanActive=false;cancelAnimationFrame(ui.scanLoop||0);if(ui.scanStream){ui.scanStream.getTracks().forEach(t=>t.stop());ui.scanStream=null;}}
async function startScan(){
 const panel=$('#camera-container');if(!panel)return;
 if(!navigator.mediaDevices?.getUserMedia){toast('الكاميرا غير متوفرة. دخل رقم الباركود يدوياً.');return;}
 if(!('BarcodeDetector'in window)){toast('Safari فهاد الجهاز ما كيدعمش BarcodeDetector؛ دخل الرقم يدوياً أو استعمل صورة مع Gemini.');return;}
 try{
  const detector=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e','code_128']});
  const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:'environment'},width:{ideal:960},height:{ideal:720}},audio:false});
  ui.scanStream=stream;scanActive=true;panel.innerHTML=`<video class="camera-view" autoplay playsinline muted></video><button class="btn soft block mt" data-action="stop-camera">إغلاق الكاميرا</button>`;
  const video=panel.querySelector('video');video.srcObject=stream;await video.play();
  const scan=async()=>{if(!scanActive)return;try{const found=await detector.detect(video);if(found.length){const code=found[0].rawValue?.replace(/\D/g,'');if(code){stopCamera();await lookupBarcode(code);return;}}}catch{}ui.scanLoop=requestAnimationFrame(scan);};scan();
 }catch(e){stopCamera();toast('ما قدرناش نفتح الكاميرا؛ استعمل إدخال الباركود اليدوي.');}
}
function startVoice(){
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return toast('التعرف على الصوت غير متوفر فهاد المتصفح.');
 const recog=new SR();recog.lang='ar-MA';recog.interimResults=false;recog.maxAlternatives=1;
 recog.onresult=e=>{const text=e.results[0][0].transcript;const input=$('#food-text');if(input)input.value=(input.value+' '+text).trim();toast('سمعتك! دابا اضغط حلل الماكروز.');};
 recog.onerror=()=>toast('الميكروفون ما خدمش؛ استعمل الكتابة.');try{recog.start();toast('هضر دابا على الماكلة ديالك...');}catch{toast('الميكروفون غير متاح.');}
}
function downloadFile(name,data,type='application/json'){
 const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
function calendarReminder(){
 const next=new Date();next.setDate(next.getDate()+1);const date=`${next.getFullYear()}${String(next.getMonth()+1).padStart(2,'0')}${String(next.getDate()).padStart(2,'0')}`;
 const ics=`BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Saif Training//Weight Reminder//EN\r\nBEGIN:VEVENT\r\nUID:saif-weight-${id()}@saif-training\r\nDTSTART:${date}T080000\r\nDTEND:${date}T080500\r\nRRULE:FREQ=DAILY\r\nSUMMARY:Saif Training - Weight check\r\nDESCRIPTION:Log your morning body weight in Saif Training.\r\nBEGIN:VALARM\r\nTRIGGER:-PT0M\r\nACTION:DISPLAY\r\nDESCRIPTION:Log your body weight\r\nEND:VALARM\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n`;
 downloadFile('saif-training-daily-weight.ics',ics,'text/calendar;charset=utf-8');toast('فتح ملف التقويم لإضافة تذكير يومي.');
}
function updateClocks(){
 if(state.draft){const d=$('#workout-time');if(d)d.textContent=timeStr((Date.now()-new Date(state.draft.startedAt).getTime())/1000);}
 if(state.runDraft&&ui.tab==='running'&&window._lastRunSecond!==Math.floor(Date.now()/5e3)){window._lastRunSecond=Math.floor(Date.now()/5e3);const root=$('#main-content');if(root&&!ui.sheet){root.innerHTML=renderRunning();}}
 const clock=$('#rest-clock'),rest=Math.ceil((ui.restUntil-Date.now())/1000);
 if(clock)clock.textContent=timeStr(rest);
 if(ui.restUntil&&rest<=0){ui.restUntil=0;const panel=$('#rest-holder');if(panel)panel.innerHTML='';if(navigator.vibrate)navigator.vibrate([150,100,150]);toast('الراحة سالات، إلا كنت مستعد كمل المجموعة.');}
}
setInterval(updateClocks,1000);

function startTemplate(templateId){
 if(state.draft){if(ui.sheet){ui.sheet=null;go('training');}else toast('عندك حصة جارية، كملها أو الغيها أولاً.');return;}
 const t=TEMPLATES.find(x=>x.id===templateId)||TEMPLATES[5];
 state.draft={id:id(),name:t.name,startedAt:new Date().toISOString(),exercises:t.ids.map(createDraftExercise)};
 save();go('training');toast('بالتوفيق! سجّل الوزن والتكرارات ديال كل مجموعة.');
}
function addExercise(exId){
 if(!state.draft){state.draft={id:id(),name:'حصة حرة',startedAt:new Date().toISOString(),exercises:[]};}
 state.draft.exercises.push(createDraftExercise(exId));save();ui.sheet=null;go('training');toast('تزاد التمرين للحصة.');
}
function finishWorkout(){
 const w=state.draft;if(!w)return;
 const valid=w.exercises.some(e=>e.sets.some(s=>s.done&&Number(s.reps)>0));
 if(!valid)return toast('سجّل مجموعة مكتملة على الأقل قبل حفظ الحصة.');
 w.endedAt=new Date().toISOString();state.workouts.push(w);state.draft=null;ui.restUntil=0;save();render();toast('برافو! تحفضات الحصة والتقدم ديالك.');
}
function startRun(){
 if(state.runDraft)return;
 state.runDraft={id:id(),startedAt:new Date().toISOString(),meters:0,positions:[],mode:'gps',lastPosition:null};ui.gpsStatus='GPS كيتحضر...';save();render();
 if(!navigator.geolocation){ui.gpsStatus='GPS غير متاح';toast('تقدر تسجل الجري يدوياً.');return;}
 ui.gpsWatch=navigator.geolocation.watchPosition(pos=>{
  const coords=pos.coords;if(!state.runDraft)return;
  if(coords.accuracy>65){ui.gpsStatus='الدقة ضعيفة';return;}
  const item={lat:coords.latitude,lng:coords.longitude,time:pos.timestamp};
  const prev=state.runDraft.lastPosition;
  if(prev){const d=distMeters(prev,item),sec=(item.time-prev.time)/1000;
   if(d>=4&&d<Math.max(75,sec*8)&&sec>0){state.runDraft.meters+=d;state.runDraft.positions.push(item);}
  }else state.runDraft.positions.push(item);
  state.runDraft.lastPosition=item;ui.gpsStatus=`GPS ±${Math.round(coords.accuracy)}m`;save();
 },err=>{ui.gpsStatus=err.code===1?'إذن الموقع مرفوض':'إشارة GPS ضعيفة';toast('GPS ما خدمش مزيان؛ التسجيل اليدوي متاح.');},{enableHighAccuracy:true,maximumAge:1000,timeout:20000});
}
function stopGps(){if(ui.gpsWatch!==null){navigator.geolocation.clearWatch(ui.gpsWatch);ui.gpsWatch=null;}}
function finishRun(){
 if(!state.runDraft)return;const d=state.runDraft;stopGps();const km=round(d.meters/1000,3),seconds=Math.floor((Date.now()-new Date(d.startedAt).getTime())/1000);
 state.runDraft=null;save();
 if(km<.05){ui.runManualMinutes=Math.max(1,Math.round(seconds/60));showSheet('run-manual');toast('GPS ما جمعش مسافة كافية، دخلها يدوياً.');return;}
 state.runs.push({id:d.id,name:'جري GPS',date:today(),km,seconds,mode:'gps'});save();render();toast('تحفظات الجري ديالك!');}
function bkgColor(goal){return goal==='cut'?'#ffadad':goal==='gain'?'#78ffc4':'#68d8ff';}
async function handleClick(event){
 const btn=event.target.closest('[data-action]');if(!btn)return;
 if(btn.dataset.action==='mask'&&btn!==event.target)return;
 const action=btn.dataset.action,uid=btn.dataset.uid,idx=Number(btn.dataset.index||0);
 if(btn.tagName==='BUTTON'&&btn.type==='submit'&&btn.closest('form[data-form]'))return;
 if(action==='mask'||action==='close'){closeSheet();return;}
 if(action==='tab'){go(btn.dataset.tab);return;}
 if(action==='settings'){showSheet('settings');return;}
 if(action==='coach'){go('coach');return;}
 if(action==='quick'){showSheet('quick');return;}
 if(action==='weight-sheet'){showSheet('weight');return;}
 if(action==='manual-run'){showSheet('run-manual');return;}
 if(action==='food'){showFood(btn.dataset.mode);return;}
 if(action==='food-mode'){ui.foodMode=btn.dataset.mode;ui.photoData=null;ui.foodDraft=[];ui.foodSearchRemote=[];stopCamera();render();return;}
 if(action==='new-food'){ui.foodDraft=[];ui.foodNote='';render();return;}
 if(action==='browse-exercises'){ui.libQuery='';ui.libGroup='all';showSheet('exercise-library');return;}
 if(action==='ex-filter'){ui.libGroup=btn.dataset.group;render();return;}
 if(action==='select-exercise'){addExercise(btn.dataset.id);return;}
 if(action==='custom-exercise'){showSheet('custom-exercise');return;}
 if(action==='start-template'){startTemplate(btn.dataset.id);return;}
 if(action==='add-set'){
  const e=state.draft?.exercises.find(e=>e.uid===uid);if(!e)return;
  const s=e.sets.at(-1);e.sets.push({kg:s?.kg??'',reps:s?.reps??8,rir:s?.rir??2,done:false});save();render();return;
 }
 if(action==='toggle-set'){
  const e=state.draft?.exercises.find(e=>e.uid===uid);const s=e?.sets[idx];if(!s)return;
  if(!s.done&&(Number(s.kg)<0||!Number.isFinite(Number(s.kg))||Number(s.reps)<1))return toast('دخل تكرارات صحيحة ووزن 0 أو أكثر.');
  s.done=!s.done;
  if(s.done){ui.restUntil=Date.now()+getEx(e.id).rest*1000;}
  save();render();return;
 }
 if(action==='remove-set'){
  const e=state.draft?.exercises.find(e=>e.uid===uid);if(e&&e.sets.length>1){e.sets.splice(idx,1);save();render();}return;
 }
 if(action==='remove-exercise'){
  if(!confirm('تحذف هاد التمرين من الحصة؟'))return;
  state.draft.exercises=state.draft.exercises.filter(e=>e.uid!==uid);save();render();return;
 }
 if(action==='finish-workout'){finishWorkout();return;}
 if(action==='cancel-workout'){if(confirm('واش متأكد باغي تلغي الحصة كاملة؟')){state.draft=null;ui.restUntil=0;save();render();}return;}
 if(action==='start-rest'){ui.restUntil=Date.now()+Number(btn.dataset.seconds||90)*1000;render();return;}
 if(action==='stop-rest'){ui.restUntil=0;render();return;}
 if(action==='start-run'){startRun();return;}
 if(action==='finish-run'){finishRun();return;}
 if(action==='cancel-run'){if(confirm('تلغي الجري الجاري؟')){stopGps();state.runDraft=null;save();render();}return;}
 if(action==='analyze-photo'){await analyzePhoto();return;}
 if(action==='scan-camera'){await startScan();return;}
 if(action==='stop-camera'){stopCamera();const panel=$('#camera-container');if(panel)panel.innerHTML='';return;}
 if(action==='voice'){startVoice();return;}
 if(action==='remote-search'){await remoteSearch();return;}
 if(action==='pick-food'){
  const food=FOODS.find(f=>f.id===btn.dataset.id);if(food){const grams=Number(prompt(`الكمية بالجرام لـ ${food.ar} (قيمة تقريبية لكل 100g):`,'100'));if(grams>0&&grams<=5000)setFoodDraft([foodEntry(food,grams)],'المعلومات متوسطات غذائية تقريبية؛ تحقق من طريقة التحضير والكمية.');}return;
 }
 if(action==='pick-remote-food'){
  const f=ui.foodSearchRemote[Number(btn.dataset.index)];if(!f)return;const grams=Number(prompt(`كم جرام كلّيتي من ${f.name}؟`,'100'));
  if(grams>0&&grams<=5000)setFoodDraft([{name:f.name,grams,calories:round(f.kcal*grams/100,1),protein:round(f.p*grams/100,1),carbs:round(f.c*grams/100,1),fat:round(f.f*grams/100,1),source:'Open Food Facts',confidence:'high'}],'الأرقام من بطاقة منتوج مسجلة من المجتمع في Open Food Facts. تحقق من ملصق المنتوج.');return;
 }
 if(action==='remove-draft-food'){ui.foodDraft.splice(idx,1);render();return;}
 if(action==='save-food'){
  const items=getDraftFoodsFromDOM();if(!items.length)return toast('ما بقا والو باش يتحفظ.');
  state.meals.push(...validateFoodItems(items).map(f=>({...f,date:today(),createdAt:new Date().toISOString()})));save();closeSheet();go('nutrition');toast('تسجلات الماكلة ديالك بنجاح.');return;
 }
 if(action==='remove-meal'){if(confirm('تحذف هاد الوجبة؟')){state.meals=state.meals.filter(m=>m.id!==btn.dataset.id);save();render();}return;}
 if(action==='remove-run'){if(confirm('تحذف هاد الجري؟')){state.runs=state.runs.filter(r=>r.id!==btn.dataset.id);save();render();}return;}
 if(action==='delete-workout'){if(confirm('تحذف الحصة من التاريخ؟')){state.workouts=state.workouts.filter(w=>w.id!==btn.dataset.id);save();render();}return;}
 if(action==='reset-targets'){if(confirm('نرجعو الماكروز للحساب التقديري؟')){delete state.profile.customTargets;save();render();}return;}
 if(action==='forget-key'){geminiKey='';try{sessionStorage.removeItem('saif-gemini-key')}catch{}render();toast('تحذف المفتاح من الجلسة.');return;}
 if(action==='calendar-reminder'){calendarReminder();return;}
 if(action==='export'){downloadFile(`saif-training-backup-${today()}.json`,JSON.stringify({...state,exportedAt:new Date().toISOString(),version:1},null,2));return;}
 if(action==='wipe'){if(confirm('تحذف كل البيانات المحلية ديالك؟ هادشي ما يمكنش يتراجع إلا بالنسخة الاحتياطية.')){localStorage.removeItem(STORE);location.reload();}return;}
 if(action==='coach-example'){ui.coachText=btn.dataset.text;const el=$('textarea[name="question"]');if(el){el.value=ui.coachText;el.focus();}return;}
 if(action==='ob-pick'){ui.ob[btn.dataset.field]=btn.dataset.value;renderOnboarding();return;}
 if(action==='ob-back'){ui.onboarding=Math.max(0,ui.onboarding-1);renderOnboarding();return;}
 if(action==='ob-next'){
  if(ui.onboarding===1){const form=$('#onboard-form');if(!form?.reportValidity())return;Object.assign(ui.ob,Object.fromEntries(new FormData(form)));ui.ob.age=Number(ui.ob.age);ui.ob.height=Number(ui.ob.height);ui.ob.weight=Number(ui.ob.weight);if(ui.ob.age<18){toast('هاد النسخة مخصصة للبالغين (+18).');return;}}
  if(ui.onboarding===3){state.profile={...ui.ob,days:Number(ui.ob.days),running:Boolean(ui.ob.running)};state.weights.push({id:id(),date:today(),kg:Number(ui.ob.weight)});save();render();toast('مرحبا بيك ف Saif Training!');return;}
  ui.onboarding++;renderOnboarding();return;
 }
}
async function handleSubmit(event){
 const form=event.target.closest('form[data-form]');if(!form)return;event.preventDefault();
 const kind=form.dataset.form,data=Object.fromEntries(new FormData(form));
 if(kind==='analyze-text'){const text=String(data.text||'').trim();if(!text)return toast('كتب الماكلة أولاً.');await analyzeText(text);}
 if(kind==='barcode')await lookupBarcode(String(data.code||'').trim());
 if(kind==='manual-food'){
  const vals={name:data.name,grams:Number(data.grams),calories:Number(data.calories),protein:Number(data.protein),carbs:Number(data.carbs),fat:Number(data.fat),source:'إدخال يدوي',confidence:'high'};
  setFoodDraft([vals],'القيم حسب المعلومات اللي دخلتي أنت؛ راجع الملصق والكميات.');
 }
 if(kind==='weight'){
  const kg=Number(data.kg),date=data.date;if(!(kg>=35&&kg<=350)||!date||date>today())return toast('وزن أو تاريخ غير صالح.');
  const old=state.weights.find(w=>w.date===date);
  if(old)old.kg=kg;else state.weights.push({id:id(),kg,date});
  state.weights.sort((a,b)=>a.date.localeCompare(b.date));save();closeSheet();go('progress');toast('تسجل الوزن.');
 }
 if(kind==='run-manual'){
  const km=Number(data.km),seconds=Number(data.minutes)*60;if(km<.05||km>300||seconds<60)return toast('دخل المسافة والمدة بشكل صحيح.');
  state.runs.push({id:id(),date:today(),name:String(data.name||'جري').slice(0,50),km,seconds,mode:'manual'});save();closeSheet();go('running');toast('تسجل الجري.');
 }
 if(kind==='custom-exercise'){
  const name=String(data.name||'').trim();if(name.length<3)return toast('اسم التمرين قصير بزاف.');
  const e={id:'custom-'+id(),name,group:data.group,equipment:'Custom',rest:clamp(Number(data.rest)||90,15,300),min:8,max:12};
  state.customExercises.push(e);save();addExercise(e.id);
 }
 if(kind==='settings'){
  const p=state.profile;
  Object.assign(p,{name:String(data.name||'').slice(0,35),age:Number(data.age),height:Number(data.height),weight:Number(data.weight),goal:data.goal,activity:data.activity,days:Number(data.days),location:data.location});
  p.customTargets={calories:clamp(Number(data.calories),1000,8000),protein:clamp(Number(data.protein),0,500),carbs:clamp(Number(data.carbs),0,1000),fat:clamp(Number(data.fat),0,400)};save();closeSheet();toast('تحفظات الإعدادات.');
 }
 if(kind==='gemini'){
  geminiKey=String(data.key||'').trim();geminiModel=String(data.model||'gemini-2.5-flash');
  try{if(geminiKey)sessionStorage.setItem('saif-gemini-key',geminiKey);else sessionStorage.removeItem('saif-gemini-key');}catch{}
  render();toast(geminiKey?'Gemini مرتبط فهاد الجلسة.':'المفتاح فارغ، AI غير مفعل.');
 }
 if(kind==='coach'){
  const question=String(data.question||'').trim();if(!question)return toast('كتب السؤال ديالك.');ui.coachText=question;
  if(!geminiKey){toast('ربط Gemini API فالإعدادات أولاً.');return;}
  ui.requesting=true;render();const response=await callAI('coach',{text:question});ui.requesting=false;
  if(response?.answer)ui.coachAnswer=response.answer;render();
 }
}
function handleChange(event){
 const node=event.target;
 if(node.matches('.ob-choice')){ui.ob[node.name]=node.name==='days'?Number(node.value):node.value;return;}
 if(node.matches('.ob-check')){ui.ob.running=node.checked;return;}
 if(node.dataset.set){
  const e=state.draft?.exercises.find(e=>e.uid===node.dataset.set),s=e?.sets[Number(node.dataset.index)];if(!s)return;
  s[node.dataset.field]=node.value===''?'':Number(node.value);if(s.done)s.done=false;save();return;
 }
 if(node.dataset.rir){const e=state.draft?.exercises.find(e=>e.uid===node.dataset.rir);if(e&&e.sets.length){e.sets.at(-1).rir=clamp(Number(node.value),0,5);save();}return;}
 if(node.id==='food-photo'){const file=node.files?.[0];if(file)photoToBase64(file).then(data=>{ui.photoData=data;ui.photoName=file.name;render();}).catch(e=>toast(e.message));return;}
 if(node.id==='import-file'){
  const file=node.files?.[0];if(!file)return;if(file.size>4e6)return toast('ملف كبير بزاف.');
  file.text().then(str=>{const raw=JSON.parse(str);
   if(!raw||!raw.profile||!Array.isArray(raw.meals)||!Array.isArray(raw.weights)||!Array.isArray(raw.workouts)||!Array.isArray(raw.runs))throw Error('Invalid format');
   if(!confirm('غادي نعوضو البيانات الحالية بالنسخة الاحتياطية، واش متأكد؟'))return;
   for(const key of ['profile','meals','weights','workouts','runs','customFoods','customExercises','templates'])state[key]=raw[key]|| (Array.isArray(state[key])?[]:null);
   state.draft=null;state.runDraft=null;save();location.reload();
  }).catch(()=>toast('ما قدرناش نقراو ملف النسخة الاحتياطية.'));return;
 }
}
function handleInput(event){
 if(event.target.id==='ex-query'){ui.libQuery=event.target.value;const root=$('#exercise-results');if(root)root.innerHTML=exerciseResults();}
 if(event.target.id==='food-search'){ui.foodQuery=event.target.value;ui.foodSearchRemote=[];const root=$('#food-results');if(root)root.innerHTML=searchFoodResults();}
 if(event.target.id==='food-text')ui.foodText=event.target.value;
}
document.addEventListener('click',handleClick);
document.addEventListener('submit',handleSubmit);
document.addEventListener('change',handleChange);
document.addEventListener('input',handleInput);
window.addEventListener('beforeunload',stopCamera);
if('serviceWorker'in navigator&&location.protocol==='https:')navigator.serviceWorker.register('./sw.js',{scope:'./'}).catch(()=>{});
render();