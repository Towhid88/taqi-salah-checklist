import {PRAYERS} from './config.js';
import {fmtTime,fmtDate,localDate,uid} from './utils.js';

export function findPrayer(state,date,name) { return state.prayers.find(p=>p.date===date&&p.name===name); }
export function renderPrayers(state,date) {
  const done=PRAYERS.filter(([name])=>findPrayer(state,date,name)).length, pct=done*20;
  document.getElementById('prayerCount').textContent=done;
  document.getElementById('prayerPercent').textContent=pct+'%';
  document.getElementById('prayerBar').style.width=pct+'%';
  document.getElementById('prayerMessage').textContent=done===5?'All five are recorded. Alhamdulillah! 🌸':done===0?'Every little effort matters. Start whenever you are ready. 💜':`${5-done} more ${5-done===1?'prayer':'prayers'} to record. You're doing lovely!`;
  document.getElementById('prayerCards').innerHTML=PRAYERS.map(([name,icon])=>{
    const prayer=findPrayer(state,date,name);
    return `<article class="prayer-card"><div class="prayer-icon">${icon}</div><div class="prayer-info"><b>${name}</b><small class="${prayer?'done-time':''}">${prayer?'Prayed at '+fmtTime(prayer.time):'Not recorded yet'}</small></div>
      <div class="prayer-actions"><button class="done-btn ${prayer?'done':''}" data-prayer="${name}" aria-pressed="${!!prayer}">${prayer?'✓ Undo':'✓ Done'}</button>
      ${prayer?`<button class="edit-prayer" data-edit-prayer="${name}" aria-label="Edit ${name} time">Edit time</button>`:''}</div></article>`;
  }).join('');
}
export function openPrayerModal(state,date,name) {
  const existing=findPrayer(state,date,name);
  document.getElementById('prayerName').value=name;
  document.getElementById('prayerModalTitle').textContent=(existing?'Edit ':'Record ')+name+' 🌷';
  document.getElementById('prayerTime').value=existing?.time||new Date().toTimeString().slice(0,5);
  document.getElementById('prayerDateHint').textContent=date===localDate(new Date())?'For today':`For ${fmtDate(date)}. Choose the time you actually prayed.`;
  document.getElementById('prayerModal').classList.add('open');
}
export function savePrayer(state,date,name,time) {
  state.prayers=state.prayers.filter(p=>!(p.date===date&&p.name===name));
  state.prayers.push({id:uid(),date,name,time});
}
export function undoPrayer(state,date,name) {
  state.prayers=state.prayers.filter(prayer=>!(prayer.date===date&&prayer.name===name));
}
