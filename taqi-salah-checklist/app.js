import {localDate,fmtDate,toast,closeModal} from './js/utils.js';
import {loadState,saveState,downloadBackup} from './js/storage.js';
import {renderPrayers,openPrayerModal,savePrayer} from './js/prayers.js';
import {renderTasks,updateTaskCheck,addTask} from './js/checklist.js';
import {renderGarden} from './js/garden.js';
import {bindReportActions} from './js/reports.js';

// Application state and selected day live here. Feature modules receive these as arguments.
const state=loadState();
let selectedDate=localDate(new Date());
const persist=()=>saveState(state);
function render() {
  document.getElementById('dayPicker').value=selectedDate;
  document.getElementById('dateCaption').textContent=fmtDate(selectedDate);
  renderPrayers(state,selectedDate);
  renderTasks(state,selectedDate,handleTaskChange,handleTaskRemove);
  renderGarden(state,selectedDate);
}
function handleTaskChange(id,checked) {
  updateTaskCheck(state,selectedDate,id,checked);persist();renderTasks(state,selectedDate,handleTaskChange,handleTaskRemove);renderGarden(state,selectedDate);
  if(checked)toast('Lovely work! 🌷');
}
function handleTaskRemove(id) {
  if(!confirm('Remove this task from your checklist?'))return;
  state.tasks=state.tasks.filter(task=>task.id!==id);persist();render();
}
function bindPrayerActions() {
  document.getElementById('prayerCards').addEventListener('click',event=>{
    const button=event.target.closest('[data-prayer]');if(button)openPrayerModal(state,selectedDate,button.dataset.prayer);
  });
  document.getElementById('prayerForm').onsubmit=event=>{
    event.preventDefault();const name=document.getElementById('prayerName').value,time=document.getElementById('prayerTime').value;
    savePrayer(state,selectedDate,name,time);persist();closeModal('prayerModal');render();toast(name+' saved. MashaAllah! 💜');
  };
}
function bindChecklistActions() {
  document.getElementById('addTaskBtn').onclick=()=>{document.getElementById('taskForm').reset();document.getElementById('taskModal').classList.add('open');};
  document.getElementById('taskForm').onsubmit=event=>{
    event.preventDefault();const name=document.getElementById('newTaskName').value.trim(),duration=document.getElementById('newTaskDuration').value.trim();
    if(!name)return;addTask(state,name,duration);persist();closeModal('taskModal');render();toast('Your new task is ready! 🌈');
  };
}
function bindNavigationAndDates() {
  document.getElementById('dayPicker').onchange=event=>{if(event.target.value){selectedDate=event.target.value;render();}};
  document.getElementById('todayBtn').onclick=()=>{selectedDate=localDate(new Date());render();};
  document.getElementById('historyBtn').onclick=()=>document.querySelector('.history-section').scrollIntoView({behavior:'smooth'});
  const backup=()=>{downloadBackup(state);toast('Backup downloaded. Keep it safe! 💜');};
  document.getElementById('backupBtn').onclick=backup;
  document.getElementById('backupNavBtn').onclick=backup;
}
function bindModals() {
  document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>closeModal(button.dataset.close));
  document.querySelectorAll('.modal-backdrop').forEach(modal=>modal.addEventListener('click',event=>{if(event.target===modal)closeModal(modal.id);}));
}
function startApp() {
  bindPrayerActions();bindChecklistActions();bindNavigationAndDates();bindModals();bindReportActions(state);render();
  if('serviceWorker' in navigator && location.protocol!=='file:')window.addEventListener('load',()=>navigator.serviceWorker.register('./sw.js').catch(error=>console.warn('Offline setup unavailable:',error)));
}
startApp();
