/**
 * Learn French: source-aware 400-day practice curriculum.
 * Study estimates are not CEFR test scores. All time is user-recorded.
 */
import { addDays, dayKey, isDateKey, planDay } from './learning.mjs';

export const PLAN_VERSION = 3;
export const TECHNIQUES = Object.freeze(['input', 'shadowing', 'recall', 'retelling', 'grammar']);
export const STUDY_LABELS = {
  input: ['Comprendre', 'الفهم والاستماع'],
  shadowing: ['Imiter', 'تقليد النطق والإيقاع'],
  recall: ['Mes cartes', 'الاسترجاع بالبطاقات'],
  retelling: ['Parler', 'التحدث بكلماتك'],
  grammar: ['Grammaire', 'القواعد الأساسية'],
};
export const STAGES = [
  { from: 1, to: 40, level: 'A1–A2', title: 'Consolider les bases', ar: 'تثبيت الأساسيات', goalFr: 'Se présenter et raconter une journée pendant 2 minutes avec des phrases simples.', goalAr: 'تقديم النفس وحكي يومك لمدة دقيقتين بجمل مفهومة.' },
  { from: 41, to: 115, level: 'A2', title: 'Parler du quotidien', ar: 'التواصل اليومي', goalFr: 'Décrire une situation du quotidien et poser des questions pendant 3 à 5 minutes.', goalAr: 'شرح موقف يومي وطرح أسئلة لمدة 3 إلى 5 دقائق.' },
  { from: 116, to: 235, level: 'B1', title: 'Raconter et exprimer son avis', ar: 'السرد وإبداء الرأي', goalFr: 'Raconter une expérience et défendre une opinion simple pendant 5 à 7 minutes.', goalAr: 'حكي تجربة وتقديم رأي وحجج بسيطة لمدة 5 إلى 7 دقائق.' },
  { from: 236, to: 330, level: 'B2', title: 'Expliquer et argumenter', ar: 'النقاش وبناء الحجة', goalFr: 'Soutenir un échange de 10 minutes, nuancer ses idées et résumer une source authentique.', goalAr: 'نقاش من عشر دقائق، مع تبرير الآراء وتلخيص مصدر حقيقي.' },
  { from: 331, to: 400, level: 'C1 (entraînement)', title: 'Nuancer avec aisance', ar: 'الطلاقة والدقة', goalFr: 'Préparer une synthèse, argumenter spontanément et demander une évaluation externe.', goalAr: 'تلخيص مصادر ومناقشة أفكار معقدة بطلاقة، مع تقييم خارجي.' },
];
export const THEMES = [
  ['se présenter','التعريف بالنفس'], ['la famille et les proches','العائلة والأصدقاء'], ['le logement','السكن'],
  ['les courses','التسوق'], ['les transports','المواصلات'], ['les loisirs','الهوايات'],
  ['les repas et la cuisine','الأكل والطبخ'], ['la santé','الصحة'], ['le travail','العمل'],
  ['les études','الدراسة'], ['les voyages','السفر'], ['les rendez-vous','المواعيد'],
  ['la vie quotidienne','الحياة اليومية'], ['une expérience passée','تجربة من الماضي'],
  ['un projet futur','مشروع مستقبلي'], ['un problème à résoudre','حل مشكلة'],
  ['une décision','اتخاذ قرار'], ['une opinion personnelle','رأي شخصي'],
  ['un sujet de société','موضوع اجتماعي'], ['résumer et convaincre','التلخيص والإقناع'],
];
const grammar = {
  basics: [
    ['être et avoir au présent','استعمال être وavoir في المضارع',"J'ai 25 ans. Je suis étudiant.",'Avec l’âge, utilise « avoir » ; pour ton identité, « être ».'],
    ['articles : un / une / le / la','أدوات التعريف والتنكير',"J'ai un livre. Le livre est bleu.",'Un et une introduisent ; le et la désignent.'],
    ['le genre et le pluriel','المذكر والمؤنث والجمع',"Un ami, une amie, des amis.",'Vérifie l’accord du déterminant et du nom.'],
    ['les verbes en -er au présent','الأفعال المنتهية بـ er في المضارع',"Je parle, tu parles, nous parlons.",'Observe le sujet avant la terminaison.'],
    ['aller et faire','تصريف aller وfaire',"Je vais au marché. Je fais du sport.",'Apprends ces verbes dans des phrases complètes.'],
    ['la négation : ne… pas','النفي',"Je ne comprends pas cette phrase.",'À l’écrit, garde les deux parties « ne … pas ».'],
    ['poser une question','طرح الأسئلة',"Tu viens ? Est-ce que tu viens ?",'Transforme trois affirmations en questions.'],
    ['les prépositions : à / de / en','حروف الجر',"Je vais à Paris. Je viens de Tanger.",'Relie les prépositions à une situation réelle.'],
    ['adjectifs et accords','الصفات والمطابقة',"Une petite maison. Des maisons modernes.",'Fais correspondre la forme au nom.'],
    ['les possessifs : mon / ma / mes','أدوات الملكية',"Mon ami, ma sœur, mes livres.",'Choisis selon le genre et le nombre du nom.'],
    ['passé composé avec avoir','الماضي المركب مع avoir',"Hier, j'ai regardé un film.",'Parle d’une action terminée hier.'],
    ['passé composé avec être','الماضي المركب مع être',"Hier, je suis allé au travail.",'Avec certains verbes, utilise être et vérifie l’accord.'],
    ['imparfait : habitudes du passé','الماضي الناقص والعادات',"Quand j'étais petit, je jouais dehors.",'Parle d’une habitude ou d’une description du passé.'],
    ['futur proche','المستقبل القريب',"Demain, je vais étudier le français.",'Utilise aller au présent + infinitif.'],
    ['les pronoms sujets','ضمائر الفاعل',"Je comprends. Nous parlons. Ils arrivent.",'Vérifie qui effectue l’action.'],
    ['la comparaison','المقارنة',"Ce livre est plus facile que l'autre.",'Compare deux choses avec plus, moins ou aussi.'],
  ],
  a2: [
    ['passé composé et imparfait','الفرق بين الماضي المركب والناقص',"Je lisais quand il est arrivé.",'Mets en contraste le contexte et l’action terminée.'],
    ['les pronoms le / la / les','ضمائر المفعول به',"Je vois Marie. Je la vois.",'Réduis la répétition sans perdre le sens.'],
    ['les pronoms lui / leur','ضمائر المفعول غير المباشر',"J'appelle mon ami. Je lui parle.",'Identifie le verbe et sa construction.'],
    ['le futur simple','المستقبل البسيط',"Demain, nous visiterons le musée.",'Raconte trois plans pour la semaine prochaine.'],
    ['le conditionnel de politesse','الشرطية للطلب المهذب',"Je voudrais un rendez-vous.",'Remplace les demandes trop directes par une formule polie.'],
    ['les relatifs qui et que','الضمائر الموصولة',"C'est un film que j'aime.",'Relie deux phrases simples en une.'],
    ['depuis / pendant / il y a','تعبيرات الزمن',"J'apprends depuis deux mois.",'Distingue une durée en cours d’une durée terminée.'],
    ['comparatif et superlatif','صيغ المقارنة والتفضيل',"C'est le meilleur moment.",'Compare deux options et justifie ton choix.'],
  ],
  b1: [
    ['le conditionnel présent','الشرطية الحاضرة',"Si j'avais le temps, je voyagerais.",'Imagine une situation possible.'],
    ['si + présent / futur','الشرط الواقعي',"Si j'ai le temps, je viendrai.",'Sépare la condition de sa conséquence.'],
    ['exprimer la cause','التعبير عن السبب',"Je suis resté chez moi parce que j'étais malade.",'Explique le pourquoi d’une décision.'],
    ['exprimer la conséquence','التعبير عن النتيجة',"Il pleuvait, donc nous sommes partis.",'Relie une cause et son résultat.'],
    ['le discours indirect','الخطاب غير المباشر',"Elle dit qu'elle viendra demain.",'Rapporte une conversation avec tes mots.'],
    ['l’opposition : pourtant / cependant','الاستدراك والتعارض',"Il est fatigué, pourtant il travaille.",'Présente deux idées opposées.'],
    ['y et en','الضمائر y وen',"J'y vais. J'en parle.",'Repère le complément remplacé.'],
    ['le subjonctif : première approche','مدخل إلى صيغة subjonctif',"Il faut que je parte.",'Apprends quelques structures utiles sans viser la perfection.'],
  ],
  b2: [
    ['le subjonctif fréquent','استعمالات subjonctif',"Bien qu'il soit tard, je continue.",'Nuance une opposition avec une phrase complète.'],
    ['les hypothèses au passé','الافتراضات في الماضي',"Si j'avais su, je serais venu.",'Explique comment le passé aurait pu changer.'],
    ['la voix passive','المبني للمجهول',"Le projet a été accepté.",'Choisis le passif lorsque le résultat compte plus que l’auteur.'],
    ['les connecteurs d’argumentation','روابط الحجاج',"D'une part…, d'autre part…", 'Organise deux arguments et une conclusion.'],
    ['les temps du récit','أزمنة السرد',"Quand il est arrivé, nous parlions.",'Alterne contexte et actions principales.'],
    ['le registre formel','الأسلوب الرسمي',"Je souhaiterais obtenir des précisions.",'Adapte ta façon de parler à ton interlocuteur.'],
    ['la concession','التنازل في الحجة',"Même si c'est difficile, j'essaierai.",'Reconnais une difficulté avant de défendre ta position.'],
    ['les pronoms relatifs composés','الضمائر الموصولة المركبة',"C'est le sujet auquel je pense.",'Relie des propositions sans répétitions.'],
  ],
  c1: [
    ['nuancer une opinion','الدقة في إبداء الرأي',"Il me semble toutefois que la situation est plus nuancée.",'Distingue certitude, probabilité et opinion.'],
    ['articuler une synthèse','تنظيم التلخيص',"Les deux sources convergent sur ce point.",'Compare deux sources avant de conclure.'],
    ['reformuler sans répéter','إعادة الصياغة',"Autrement dit, cette mesure pourrait avoir un effet limité.",'Exprime la même idée autrement.'],
    ['construire une concession','التنازل المعقد',"Certes, l'idée est séduisante ; néanmoins, elle comporte des risques.",'Reconnais un contre-argument, puis réponds.'],
    ['la précision lexicale','اختيار المفردة الدقيقة',"Il s'agit davantage d'une tendance que d'une certitude.",'Remplace trois mots vagues par des termes précis.'],
    ['hypothèse et degré de certitude','الاحتمال ودرجات اليقين',"Cette évolution pourrait s'expliquer par plusieurs facteurs.",'Sépare hypothèse, preuve et conclusion.'],
    ['cohésion du discours','ترابط الأفكار',"En revanche…, en outre…, en somme…", 'Fais apparaître la structure d’un discours de deux minutes.'],
    ['parler spontanément','الحديث العفوي',"Je reformulerais la question de la manière suivante…", 'Réponds sans texte puis corrige seulement les erreurs importantes.'],
  ],
};
export const RESOURCES = [
  { id:'tv5-start', title:'TV5MONDE · Première classe', ar:'تمارين فيديو للمبتدئين مع شرح عربي', href:'https://apprendre.tv5monde.com/fr/exercices/premiere-classe', levels:['A1–A2','A2'], category:'input' },
  { id:'tv5-grammar', title:'TV5MONDE · Mémos de grammaire', ar:'قواعد وأمثلة وتمارين قصيرة', href:'https://apprendre.tv5monde.com/fr/help-all', levels:['A1–A2','A2','B1','B2'], category:'grammar' },
  { id:'tv5-exercises', title:'TV5MONDE · Exercices par niveau', ar:'استماع وفيديوهات حسب المستوى', href:'https://apprendre.tv5monde.com/fr/collection-all', levels:['A1–A2','A2','B1','B2'], category:'input' },
  { id:'rfi', title:'RFI · Le français facile', ar:'بودكاست وتسجيلات مع التفريغ النصي', href:'https://francaisfacile.rfi.fr/fr/', levels:['B1','B2','C1 (entraînement)'], category:'input' },
  { id:'cefr', title:'Conseil de l’Europe · Descripteurs CECRL', ar:'معايير وصف قدرات المستوى اللغوي', href:'https://www.coe.int/en/web/common-european-framework-reference-languages/cefr-descriptors', levels:['A1–A2','A2','B1','B2','C1 (entraînement)'], category:'assessment' },
  { id:'dalf', title:'France Éducation international · DALF', ar:'معلومات رسمية عن اختبار C1', href:'https://www.france-education-international.fr/diplome/dalf', levels:['C1 (entraînement)'], category:'assessment' },
  { id:'anki', title:'Anki · Comment réviser efficacement', ar:'كيف تختار Again وHard وGood وEasy', href:'https://docs.ankiweb.net/studying.html', levels:['A1–A2','A2','B1','B2','C1 (entraînement)'], category:'recall' },
];

const GUIDES = {
  input: {
    fr: ['Choisis une vidéo ou un audio que tu comprends en grande partie.', 'Première écoute : saisis le sujet sans lire le texte.', 'Deuxième écoute : vérifie avec les sous-titres ou la transcription.', 'Note 3 expressions utiles, puis explique en deux phrases ce que tu as compris.'],
    ar: ['ختار فيديو أو صوت كتفهم منو الجزء الأكبر.', 'سمع أول مرة بلا ترجمة وحدد الموضوع.', 'عاود السمع مع النص أو الترجمة للتحقق.', 'خرج 3 تعبيرات مفيدة وشرح الفكرة بجملتين.'],
    resultFr: 'Je comprends l’idée principale et retiens 3 expressions.',
    resultAr: 'فهمت الفكرة الأساسية وسجلت 3 تعبيرات.',
  },
  shadowing: {
    fr: ['Choisis 10 à 20 secondes d’audio compréhensible.', 'Écoute le rythme, les liaisons et l’intonation.', 'Répète 3 fois, d’abord lentement puis à vitesse normale.', 'Enregistre ta voix si possible et compare. Ne note qu’un point à améliorer.'],
    ar: ['ختار 10 حتى 20 ثانية من صوت مفهوم.', 'ركز على الإيقاع والربط بين الكلمات.', 'عاود 3 مرات من بطيء للعادي.', 'سجل صوتك وقارنو مع النموذج، واختار خطأ واحد تصلحو.'],
    resultFr: 'J’ai répété, enregistré ou comparé le rythme.',
    resultAr: 'قلدت النطق وقارنت الإيقاع.',
  },
  recall: {
    fr: ['Révise d’abord les cartes dues, avant d’ajouter des nouvelles.', 'Cache la réponse et rappelle-la à voix haute.', 'Clique Again si tu as oublié ; Hard si c’était correct mais difficile ; Good si correct ; Easy si immédiat.', 'Ajoute 3 à 10 expressions réellement utiles, pas toutes les phrases du catalogue.'],
    ar: ['راجع البطاقات القديمة اللي وصل موعدها قبل الجديد.', 'خبي الجواب وحاول تتذكرو بصوتك.', 'Again إلا نسيتي، Hard إلا صحيحة بصعوبة، Good إلا صحيحة، Easy إلا جات فوراً.', 'زيد 3 حتى 10 تعبيرات كتحتاجها، ماشي تحفظ كلشي.'],
    resultFr: 'J’ai tenté le rappel avant de révéler les réponses.',
    resultAr: 'حاولت التذكر قبل إظهار الأجوبة.',
  },
  retelling: {
    fr: ['Ferme le texte étudié aujourd’hui.', 'Raconte l’histoire à voix haute avec tes propres mots pendant 1 à 3 minutes.', 'Écris un court résumé de 3 à 6 phrases.', 'Repère une erreur, corrige-la et transforme-la en carte si elle revient.'],
    ar: ['سد النص اللي قريتيه.', 'عاود حكي القصة بصوتك وبكلماتك لمدة دقيقة حتى 3.', 'كتب ملخص من 3 حتى 6 جمل.', 'لقى خطأ واحد، صححو وزيدو لدفتر الأخطاء إلا تكرر.'],
    resultFr: 'J’ai raconté sans lire, puis corrigé au moins une phrase.',
    resultAr: 'حكيت بلا قراءة وصححت جملة.',
  },
  grammar: {
    fr: ['Lis la règle du jour et un exemple.', 'Écris 3 phrases qui parlent vraiment de ta vie.', 'Transforme l’une en question ou en négation.', 'Utilise une phrase corrigée lors de ta prochaine conversation.'],
    ar: ['قرا قاعدة اليوم والمثال ديالها.', 'كتب 3 جمل من حياتك الحقيقية.', 'حوّل وحدة منهم لسؤال أو نفي.', 'استعمل الجملة المصححة فالهضرة الجاية.'],
    resultFr: 'J’ai produit 3 exemples personnels avec la règle.',
    resultAr: 'كتبت 3 جمل شخصية بالقاعدة.',
  },
};
export function allocateDailyMinutes(minutes) {
  const target = Math.max(10, Math.min(480, Math.round(Number(minutes) || 60)));
  const base = target >= 120 ? [55, 30, 40, 40, 15] : [20, 10, 15, 10, 5];
  const baseTotal = base.reduce((sum, value) => sum + value, 0);
  const amounts = base.map(v => Math.floor(v * target / baseTotal));
  const remainders = base.map((v, i) => ({ i, fraction: v * target / baseTotal - amounts[i] }));
  remainders.sort((a, b) => b.fraction - a.fraction || a.i - b.i);
  let spare = target - amounts.reduce((sum, value) => sum + value, 0);
  for (let i = 0; i < spare; i++) amounts[remainders[i].i]++;
  return Object.fromEntries(TECHNIQUES.map((id, index) => [id, amounts[index]]));
}
export function dailyRoadmap(state, date = dayKey()) {
  const plan = planDay(state, date);
  const stage = STAGES.find(s => plan.day >= s.from && plan.day <= s.to) || STAGES.at(-1);
  const [topicFr, topicAr] = THEMES[(plan.day - 1) % THEMES.length];
  const grammarKey = plan.day <= 40 ? 'basics' : plan.day <= 115 ? 'a2' : plan.day <= 235 ? 'b1' : plan.day <= 330 ? 'b2' : 'c1';
  const set = grammar[grammarKey];
  const [ruleFr, ruleAr, example, practice] = set[Math.floor((plan.day - 1) / 2) % set.length];
  const allocations = allocateDailyMinutes(plan.dailyMinutes);
  return {
    ...plan, stage, topicFr, topicAr, grammar: { ruleFr, ruleAr, example, practice },
    tasks: TECHNIQUES.map(id => ({
      id, titleFr: STUDY_LABELS[id][0], titleAr: STUDY_LABELS[id][1],
      minutes: allocations[id], ...GUIDES[id],
    })),
    resourceIds: stage.level === 'A1–A2' ? ['tv5-start','tv5-grammar','anki'] :
      stage.level === 'A2' ? ['tv5-exercises','tv5-grammar','anki'] :
        stage.level === 'B1' ? ['rfi','tv5-exercises','anki'] :
          stage.level === 'B2' ? ['rfi','tv5-exercises','tv5-grammar'] :
            ['rfi','dalf','cefr'],
  };
}
function isRecord(value) { return value !== null && typeof value === 'object' && !Array.isArray(value); }
function timeNumber(value) { return Number.isFinite(value) ? Math.floor(value) : NaN; }
export function addFocusSession(state, raw) {
  if (!isRecord(state) || !Array.isArray(state.sessions)) throw Error('Données d’étude indisponibles.');
  if (!isRecord(raw) || !TECHNIQUES.includes(raw.technique) || !isDateKey(raw.date)) throw Error('Séance invalide.');
  if (typeof raw.id !== 'string' || !/^focus-[a-zA-Z0-9-]{8,100}$/.test(raw.id)) throw Error('Identifiant de séance invalide.');
  const seconds = timeNumber(raw.seconds), targetSeconds = timeNumber(raw.targetSeconds);
  if (!Number.isInteger(seconds) || !Number.isInteger(targetSeconds) || seconds < 60 || seconds > 14_400 || targetSeconds < 60 || targetSeconds > 14_400) throw Error('La durée doit être comprise entre une minute et quatre heures.');
  if (state.sessions.some(s => s.id === raw.id)) return state;
  if (state.sessions.length >= 5000) throw Error('Votre historique est complet : exportez une sauvegarde.');
  const record = {
    id: raw.id, kind: 'focus-session', technique: raw.technique, date: raw.date,
    seconds, targetSeconds, at: Number.isFinite(raw.at) ? Math.floor(raw.at) : Date.now(),
  };
  return { ...state, sessions: [...state.sessions, record] };
}
export function listFocusSessions(sessions) {
  return (Array.isArray(sessions) ? sessions : []).filter(s =>
    isRecord(s) && s.kind === 'focus-session' && TECHNIQUES.includes(s.technique)
    && isDateKey(s.date) && Number.isInteger(s.seconds) && s.seconds >= 60 && s.seconds <= 14_400);
}
export function dailyCheckId(date, technique) {
  if (!isDateKey(date) || !TECHNIQUES.includes(technique)) throw Error('Étape inconnue.');
  return 'daily-check:' + date + ':' + technique;
}
export function setDailyCheck(state, date, technique, completed) {
  const id = dailyCheckId(date, technique);
  const existing = state.sessions || [];
  const present = existing.some(s => s.id === id);
  if (present === !!completed) return state;
  if (!completed) return { ...state, sessions: existing.filter(s => s.id !== id) };
  if (existing.length >= 5000) throw Error('Votre historique est complet : exportez une sauvegarde.');
  return { ...state, sessions: [...existing, { id, kind:'daily-check', date, technique, checkedAt:Date.now() }] };
}
export function checkedTasks(state, date) {
  return TECHNIQUES.filter(id => state?.sessions?.some(s => s?.id === dailyCheckId(date, id) && s?.kind === 'daily-check'));
}
export function roadmapStats(state, date = dayKey()) {
  const records = listFocusSessions(state?.sessions);
  const sessionsToday = records.filter(s => s.date === date);
  const focusSeconds = sessionsToday.reduce((n, s) => n + s.seconds, 0);
  const plan = dailyRoadmap(state, date);
  const checked = checkedTasks(state, date);
  const byTechnique = Object.fromEntries(TECHNIQUES.map(id =>
    [id, sessionsToday.filter(s => s.technique === id).reduce((n, s) => n + s.seconds, 0)]));
  const days = Array.from({ length: 7 }, (_, i) => addDays(date, i - 6))
    .filter(d => d >= (state?.profile?.startDate || date));
  const week = days.map(d => {
    const seconds = records.filter(s => s.date === d).reduce((n, s) => n + s.seconds, 0);
    const checkCount = checkedTasks(state, d).length;
    const target = dailyRoadmap(state, d).dailyMinutes * 60;
    return { date:d, seconds, targetSeconds:target, checked:checkCount, complete:seconds >= target && checkCount === TECHNIQUES.length };
  });
  const weekSeconds = week.reduce((n, d) => n + d.seconds, 0);
  const totalSeconds = records.reduce((n, s) => n + s.seconds, 0);
  const wholeDays = week.filter(d => d.complete).length;
  const goalSeconds = plan.dailyMinutes * 60;
  return {
    todaySeconds: focusSeconds, goalSeconds, todayPercent: Math.min(100, Math.round(100 * focusSeconds / goalSeconds)),
    completedCount: checked.length, checked, byTechnique, weekSeconds, totalSeconds,
    week, fullDays: wholeDays, trackedDays: days.length,
    todayComplete: focusSeconds >= goalSeconds && checked.length === TECHNIQUES.length,
  };
}
