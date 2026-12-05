'use client';
import { useEffect, useState } from 'react';
import { makeFocusDraft, restoreFocusDraft, advanceFocusDraft, pauseFocusDraft } from '../lib/focus.mjs';
import { addFocusSession } from '../lib/roadmap.mjs';
const KEY='learn-french-focus-draft';
export default function useFocus({state,setState,toast}) {
 const [draft,setDraft]=useState(null),[open,setOpen]=useState(false);
 useEffect(()=>{
  try {const s=localStorage.getItem(KEY);if(s)setDraft(restoreFocusDraft(JSON.parse(s)));}catch{}
 },[]);
 useEffect(()=>{
  if(!draft)return;
  try {localStorage.setItem(KEY,JSON.stringify({...draft,status:'paused',lastTick:null}));}catch{}
 },[draft]);
 useEffect(()=>{
  const interval=setInterval(()=>setDraft(d=>d?.status==='running'?advanceFocusDraft(d,Date.now(),!document.hidden):d),1000);
  const hide=()=>{if(document.hidden)setDraft(d=>d?.status==='running'?pauseFocusDraft(d):d);};
  document.addEventListener('visibilitychange',hide);
  return()=>{clearInterval(interval);document.removeEventListener('visibilitychange',hide);};
 },[]);
 function start(technique,minutes){
  if(draft){
   if(draft.technique!==technique)toast('Terminez ou abandonnez la séance active avant de commencer une autre technique.');
   setOpen(true);return;
  }
  try {setDraft(makeFocusDraft(technique,minutes));setOpen(true);}catch(e){toast(e.message);}
 }
 function close(){setDraft(d=>d?.status==='running'?pauseFocusDraft(d):d);setOpen(false);}
 function discard(){setDraft(null);setOpen(false);try{localStorage.removeItem(KEY);}catch{}}
 function save(value){
  try {
   setState(previous=>addFocusSession(previous,{
    id:value.id,technique:value.technique,date:value.date,seconds:value.seconds,
    targetSeconds:value.targetSeconds,at:Date.now()
   }));
   discard();toast('Séance enregistrée dans vos statistiques.');
  } catch(e){toast(e.message);}
 }
 return {draft,setDraft,open,setOpen,start,close,discard,save};
}
