import {DEFAULT_TASKS, STORAGE_KEY} from './config.js';
import {uid, localDate} from './utils.js';

export function loadState() {
  try {
    const saved=JSON.parse(localStorage.getItem(STORAGE_KEY));
    if(saved) return {...saved,prayers:saved.prayers||[],tasks:saved.tasks||DEFAULT_TASKS.map(t=>({...t})),checks:saved.checks||{}};
    // One-time migration from the original Salah Journal format.
    const old=JSON.parse(localStorage.getItem('salahJournal_v1'));
    if(old&&Array.isArray(old.entries)) return {prayers:old.entries.map(e=>({id:e.id||uid(),date:e.date,name:e.prayer,time:e.time})),tasks:DEFAULT_TASKS.map(t=>({...t})),checks:{}};
  } catch(error) { console.warn('Could not read saved journal data:',error); }
  return {prayers:[],tasks:DEFAULT_TASKS.map(t=>({...t})),checks:{}};
}
export function saveState(state) { localStorage.setItem(STORAGE_KEY,JSON.stringify(state)); }
export function downloadBackup(state) {
  const blob=new Blob([JSON.stringify({app:'My Salah Garden',version:4,exportedAt:new Date().toISOString(),...state},null,2)],{type:'application/json'});
  const url=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=url; a.download=`salah-garden-backup-${localDate(new Date())}.json`; a.click(); URL.revokeObjectURL(url);
}
