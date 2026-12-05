import { dayKey, isDateKey } from './learning.mjs';
import { TECHNIQUES } from './roadmap.mjs';
const boundedMs = value => Number.isFinite(value) ? Math.max(0, Math.min(14_400_000, Math.floor(value))) : 0;
export function makeFocusDraft(technique, minutes, now=Date.now()) {
 if(!TECHNIQUES.includes(technique)) throw Error('Technique inconnue.');
 const n=Number(minutes);
 if(!Number.isFinite(n)||n<1||n>240) throw Error('Durée comprise entre 1 et 240 minutes.');
 return { id:'focus-'+(globalThis.crypto?.randomUUID?.()||now.toString(36)+'-'+Math.random().toString(36).slice(2,12)), technique, date:dayKey(now), targetSeconds:Math.round(n*60), seconds:0, elapsedMs:0, status:'paused', lastTick:null };
}
export function restoreFocusDraft(value) {
 if(!value||typeof value!=='object'||!TECHNIQUES.includes(value.technique)||typeof value.id!=='string'||!/^focus-[a-zA-Z0-9-]{8,100}$/.test(value.id)||!isDateKey(value.date)||!Number.isFinite(value.targetSeconds)||value.targetSeconds<60||value.targetSeconds>14400) return null;
 const elapsedMs=boundedMs(Number.isFinite(value.elapsedMs)?value.elapsedMs:Number(value.seconds)*1000);
 return {id:value.id,technique:value.technique,date:value.date,targetSeconds:Math.floor(value.targetSeconds),elapsedMs,seconds:Math.floor(elapsedMs/1000),status:'paused',lastTick:null};
}
export function advanceFocusDraft(state,now=Date.now(),visible=true) {
 if(!state||state.status!=='running')return state;
 if(!visible) return {...state,status:'paused',lastTick:null};
 const dt=Number.isFinite(state.lastTick)?Math.max(0,Math.min(5000,now-state.lastTick)):0;
 const elapsedMs=boundedMs((Number.isFinite(state.elapsedMs)?state.elapsedMs:state.seconds*1000)+dt);
 return {...state,elapsedMs,seconds:Math.floor(elapsedMs/1000),lastTick:now,status:elapsedMs>=state.targetSeconds*1000?'paused':'running'};
}
export function pauseFocusDraft(state,now=Date.now()) {
 const next=advanceFocusDraft(state,now,true);
 return next?{...next,status:'paused',lastTick:null}:null;
}
export function resumeFocusDraft(state,now=Date.now()) {
 if(!state)return null;
 if(state.seconds>=state.targetSeconds)return {...state,status:'paused',lastTick:null};
 return {...state,status:'running',lastTick:now};
}
export function updateFocusTarget(state,minutes) {
 if(!state||state.status==='running')return state;
 const n=Number(minutes);
 if(!Number.isFinite(n)||n<1||n>240)return state;
 return {...state,targetSeconds:Math.round(n*60)};
}
