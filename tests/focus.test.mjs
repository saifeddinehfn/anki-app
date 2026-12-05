import test from 'node:test';
import assert from 'node:assert/strict';
import { makeFocusDraft, restoreFocusDraft, advanceFocusDraft, resumeFocusDraft, pauseFocusDraft, updateFocusTarget } from '../lib/focus.mjs';
const now=Date.parse('2026-12-05T12:00:00Z');
test('starting and ticking a focus timer count foreground time only',()=>{
 const base=makeFocusDraft('input',40,now);
 assert.equal(base.targetSeconds,2400);
 const running=resumeFocusDraft(base,now);
 const t1=advanceFocusDraft(running,now+1200,true);
 assert.equal(t1.seconds,1);
 assert.equal(advanceFocusDraft(t1,now+2000,false).status,'paused');
 assert.equal(advanceFocusDraft({...t1,lastTick:now},now+600000,true).seconds,6);
});
test('pausing, restoring, and editing timers never count background time',()=>{
 const base=makeFocusDraft('shadowing',10,now);
 const paused=pauseFocusDraft(resumeFocusDraft(base,now),now+3500);
 assert.equal(paused.seconds,3);
 const restored=restoreFocusDraft({...paused,status:'running',lastTick:now-500000});
 assert.equal(restored.seconds,3);assert.equal(restored.status,'paused');
 const updated=updateFocusTarget(restored,40);
 assert.equal(updated.targetSeconds,2400);
 assert.equal(updateFocusTarget(resumeFocusDraft(updated,now),30).targetSeconds,2400);
 assert.equal(restoreFocusDraft({technique:'bad'}),null);
 assert.throws(()=>makeFocusDraft('input',0,now),/Durée/);
});
