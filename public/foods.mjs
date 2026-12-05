// Representative estimates per 100g; not a substitute for verified package labels.
// Data are intentionally marked as estimates, and can be edited before saving.
const F = [
 ['chicken','صدر دجاج مطبوخ','Cooked chicken breast','djaj|djej|chicken|poulet|دجاج|جاج',165,31,0,3.6],
 ['thigh','فخذ دجاج مطبوخ','Chicken thigh','fkhad|فخذ دجاج|cuisse poulet',209,26,0,10.9],
 ['beef','لحم بقري قليل الدهون','Lean beef','beef|viande|l7am|لحم|boeuf',217,26,0,11],
 ['mince','كفتة بقري','Beef kefta','kefta|kofta|كفتة|viande hachee',240,20,3,16],
 ['egg','بيض','Egg','eggs|egg|bayd|bid|بيض|بيضة|oeuf|oeufs',143,12.6,0.7,9.5,50],
 ['whites','بياض البيض','Egg whites','egg white|blanc oeuf|بياض',52,11,0.7,0.2],
 ['milk','حليب كامل','Whole milk','milk|l7lib|hlib|حليب|lait entier',61,3.2,4.8,3.3],
 ['skimmilk','حليب خالي الدسم','Skim milk','lait ecreme|حليب منزوع الدسم|skim milk',35,3.4,5,0.1],
 ['yogurt','ياغورت طبيعي','Plain yogurt','yaourt|yoghurt|yogurt|yaghourt|ياغورت|زبادي',62,3.5,4.7,3.3],
 ['greek','ياغورت يوناني','Greek yogurt','greek yogurt|yaourt grec|ياغورت يوناني',97,9,3.5,5],
 ['cheese','جبن طري','Soft cheese','fromage|jben|جبن',240,14,5,18],
 ['tuna','تونة في الماء','Canned tuna in water','tuna|thon|tona|تونة',116,26,0,1],
 ['sardine','سردين مشوي','Sardines','sardine|sardines|سردين|srdin',208,25,0,11],
 ['salmon','سلمون','Salmon','salmon|saumon|سلمون',208,20,0,13],
 ['shrimp','كروفيت','Shrimp','crevette|shrimp|قمرون|كروفيت',99,24,0.2,0.3],
 ['rice','أرز أبيض مطبوخ','Cooked white rice','roz|rouz|riz|rice|أرز|روز|رز',130,2.7,28.2,0.3],
 ['basmati','أرز بسمتي مطبوخ','Cooked basmati rice','basmati|بسمتي',121,3.5,25,0.4],
 ['pasta','معكرونة مطبوخة','Cooked pasta','pasta|pate|macaroni|مكرونة|معكرونة',158,5.8,30.9,0.9],
 ['oats','شوفان جاف','Dry oats','oats|avoine|chofan|شوفان',389,16.9,66.3,6.9],
 ['bread','خبز مغربي','Moroccan bread','khobz|khbz|خبز|pain|bread',265,9,49,3.2,50],
 ['toast','خبز توست','Toast bread','toast|توست|pain de mie',266,8,50,3.2,30],
 ['baguette','باغيت','Baguette','baguette|باغيت',270,9,55,1.5],
 ['potato','بطاطس مسلوقة','Boiled potatoes','potato|pomme de terre|batata|بطاطا|بطاطس',87,1.9,20.1,0.1],
 ['sweetpotato','بطاطا حلوة','Sweet potato','sweet potato|patate douce|بطاطا حلوة',86,1.6,20,0.1],
 ['lentils','عدس مطبوخ','Cooked lentils','lentil|lentille|3dess|عدس',116,9,20.1,0.4],
 ['chickpea','حمص مطبوخ','Cooked chickpeas','chickpeas|pois chiche|7ommos|حمص',164,8.9,27.4,2.6],
 ['beans','لوبيا مطبوخة','Cooked white beans','loubia|لوبيا|haricot blanc',114,7.7,20.4,0.5],
 ['couscous','كسكس مطبوخ','Cooked couscous','couscous|seksou|كسكس|كسكسي',112,3.8,23.2,0.2],
 ['harira','حريرة مغربية','Moroccan harira','harira|7rira|حريرة',75,3.5,10,2.5],
 ['tajine','طاجين دجاج بالخضر','Chicken vegetable tagine','tagine|tajine|طاجين',115,11,6,5],
 ['rfissa','رفيسة مغربية','Moroccan rfissa','rfissa|رفيسة',195,10,21,8],
 ['bissara','بيصارة','Bissara fava soup','bissara|bessara|بيصارة',100,6,15,2],
 ['msemen','مسمن','Msemen','msemen|msmen|مسمن',335,7,43,15,80],
 ['baghrir','بغرير','Baghrir','baghrir|بغرير',181,5,33,3,50],
 ['harcha','حرشة','Harcha','harcha|حرشة',340,7,47,14],
 ['banana','موز','Banana','banana|banane|mouz|موز',89,1.1,22.8,0.3,120],
 ['apple','تفاح','Apple','apple|pomme|tffa7|تفاح',52,0.3,13.8,0.2,180],
 ['orange','برتقال','Orange','orange|limoun|برتقال',47,0.9,11.8,0.1,140],
 ['dates','تمر','Dates','date|datte|tmar|تمر|تمور',282,2.5,75,0.4],
 ['avocado','أفوكادو','Avocado','avocado|avocat|افوكادو|أفوكادو',160,2,8.5,14.7],
 ['almonds','لوز','Almonds','almond|amande|louzz|لوز',579,21.2,21.6,49.9],
 ['peanut','كاوكاو','Peanuts','cacahuete|peanut|kawkaw|كاوكاو|فول سوداني',567,25.8,16.1,49.2],
 ['oliveoil','زيت زيتون','Olive oil','olive oil|huile olive|zit zitoun|زيت الزيتون|زيت زيتون',884,0,0,100,14],
 ['butter','زبدة','Butter','beurre|butter|zebda|زبدة',717,0.9,0.1,81.1],
 ['honey','عسل','Honey','honey|miel|3ssel|عسل',304,0.3,82.4,0],
 ['sugar','سكر','Sugar','sugar|sucre|sokkar|سكر',387,0,100,0],
 ['lettuce','خس','Lettuce','lettuce|laitue|خس',15,1.4,2.9,0.2],
 ['tomato','طماطم','Tomato','tomato|tomate|maticha|مطيشة|طماطم',18,0.9,3.9,0.2],
 ['cucumber','خيار','Cucumber','cucumber|concombre|khiyar|خيار',15,0.7,3.6,0.1],
 ['carrot','جزر','Carrots','carotte|carrot|khizo|خيزو|جزر',41,0.9,9.6,0.2],
 ['broccoli','بروكولي','Broccoli','brocoli|بروكولي',34,2.8,6.6,0.4],
 ['onion','بصل','Onion','onion|oignon|bassla|بصل',40,1.1,9.3,0.1],
 ['chocolate','شوكولاتة داكنة','Dark chocolate','chocolate|chocolat|شكلاط|شوكولاتة',598,7.8,45.9,42.6],
 ['protein','واي بروتين','Whey protein powder','whey|protein powder|proteine|واي بروتين',400,80,8,6,30],
 ['coffee','قهوة بلا سكر','Black coffee','coffee|cafe|9ahwa|قهوة',2,0.3,0,0],
 ['olive','زيتون','Olives','olives|zitoune|زيتون',115,0.8,6.3,10.7],
 ['briouat','بريوات مالحة','Savory briouat','briouat|briwat|بريوات',290,10,29,15],
 ['bastilla','بسطيلة دجاج','Chicken pastilla','pastilla|bastilla|بسطيلة',280,14,25,14],
 ['chebakia','شباكية','Chebakia','chebakia|chbakia|شباكية',490,8,64,23],
 ['sfenj','سفنج','Sfenj','sfenj|سفنج',320,6,51,10],
 ['khlii','خليع','Khlii preserved meat','khlii|khlea|خليع',350,25,0,28]
];
export const FOODS = F.map(([id,ar,en,aliases,kcal,p,c,f,unit=100])=>({id,ar,en,aliases:aliases.split('|'),kcal,p,c,f,unit,source:'indicative-average'}));
export function searchFoods(term){
  const q=norm(term);
  if(!q)return FOODS.slice(0,12);
  return FOODS.map(food=>{
    const aliases=[food.ar,food.en,...food.aliases].map(norm);
    let score=aliases.some(a=>a===q)?10:aliases.some(a=>a.startsWith(q))?6:aliases.some(a=>a.includes(q))?3:0;
    return {food,score};
  }).filter(x=>x.score>0).sort((a,b)=>b.score-a.score).slice(0,16).map(x=>x.food);
}
export function norm(s=''){
  return String(s).normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/[^a-z0-9\u0600-\u06ff ]/g,' ').replace(/\s+/g,' ').trim();
}
export function foodEntry(food,grams=100){
  grams=Math.max(1,Math.min(5000,Number(grams)||100));const scale=grams/100;
  return {id:globalThis.crypto?.randomUUID?.()||`food-${Date.now()}-${Math.random().toString(36).slice(2)}`,name:food.ar,grams,calories:Math.round(food.kcal*scale),protein:round(food.p*scale),carbs:round(food.c*scale),fat:round(food.f*scale),source:'قاعدة تقديرية',confidence:'medium',foodId:food.id};
}
export function round(n){return Math.round((Number(n)||0)*10)/10;}
export function parseLocalFood(text){
  const chunks=String(text).split(/\s*\+\s*|[,؛،]|\s+و\s+|\s+and\s+/i).map(s=>s.trim()).filter(Boolean);
  const result=[];
  for(const chunk of chunks){
    let food=FOODS.find(f=>[f.ar,f.en,...f.aliases].some(a=>norm(chunk).includes(norm(a))&&norm(a).length>2));
    if(!food)continue;
    const match=chunk.match(/(\d+(?:[.,]\d+)?)\s*(kg|kilo|كيلو|g|gr|gram|grams|غ|جرام|ml|مل)?/i);
    let grams=food.unit;
    if(match){const count=Number(match[1].replace(',','.'));const unit=(match[2]||'').toLowerCase();grams=unit==='kg'||unit==='kilo'||unit==='كيلو'?count*1000:(unit?'':null)===null?count*food.unit:count;}
    result.push(foodEntry(food,grams));
  }
  return result;
}