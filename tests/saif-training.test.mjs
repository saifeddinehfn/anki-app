import test from 'node:test';
import assert from 'node:assert/strict';
import {targets,macros,avgWeight,weightDelta,paceMinutes,fmtPace,distMeters,compareProgress,validateFoodItems,chartPoints} from '../public/saif-training/logic.mjs';
import {FOODS,parseLocalFood,searchFoods,foodEntry} from '../public/saif-training/foods.mjs';

test('onboarding calculates reasonable adaptive targets',()=>{
 const t=targets({weight:80,height:180,age:30,sex:'male',activity:'moderate',goal:'cut'});
 assert.equal(t.bmr,1780);
 assert.ok(t.calories>2200&&t.calories<2600);
 assert.ok(t.protein>=120);
 assert.ok(t.carbs>100);
});
test('local Darija meal parser handles weighed chicken rice and counted eggs',()=>{
 const items=parseLocalFood('200g djaj + 150g roz + 2 eggs');
 assert.equal(items.length,3);
 assert.equal(items[0].calories,330);
 assert.equal(items[1].calories,195);
 assert.equal(items[2].grams,100);
 assert.equal(macros(items).calories,668);
});
test('food database searches Arabic and Latin aliases',()=>{
 assert.ok(searchFoods('حريرة').some(f=>f.id==='harira'));
 assert.ok(searchFoods('msemen').some(f=>f.id==='msemen'));
 assert.ok(searchFoods('poulet').some(f=>f.id==='chicken'));
 assert.ok(FOODS.length>=55);
});
test('food entries scale amounts and label indicative data',()=>{
 const f=FOODS.find(f=>f.id==='rice');
 const v=foodEntry(f,150);
 assert.equal(v.calories,195);
 assert.equal(v.source,'قاعدة تقديرية');
});
test('nutritional model validates and clips uncertain AI values',()=>{
 const items=validateFoodItems([{name:'test',grams:-10,calories:1e6,protein:45,carbs:70,fat:5,confidence:'unknown'}]);
 assert.equal(items.length,1);assert.equal(items[0].calories,8000);assert.equal(items[0].grams,1);assert.equal(items[0].confidence,'low');
});
test('rolling weights and weekly deltas are stable',()=>{
 const d=[{date:'2026-11-01',kg:90},{date:'2026-11-10',kg:89},{date:'2026-11-18',kg:88},{date:'2026-11-25',kg:87.5}];
 assert.equal(avgWeight(d,7,new Date('2026-11-25T12:00:00')),87.5);
 assert.equal(weightDelta(d,7),-0.5);
 assert.ok(chartPoints(d).includes(','));
});
test('running pace and GPS meters avoid zero errors',()=>{
 assert.equal(fmtPace(paceMinutes(5,1500)),'5:00');
 assert.equal(fmtPace(paceMinutes(0,0)),'—');
 assert.ok(distMeters({lat:35,lng:-5},{lat:35.001,lng:-5})>100);
});
test('progression gives optional increases after strong completed sets',()=>{
 const workouts=[{endedAt:'2026-11-27T10:00:00Z',exercises:[{id:'bench',sets:[{kg:60,reps:12,rir:2,done:true},{kg:60,reps:12,rir:2,done:true}]}]}];
 assert.equal(compareProgress(workouts,'bench').kind,'increase');
 assert.equal(compareProgress([],'bench').kind,'start');
});