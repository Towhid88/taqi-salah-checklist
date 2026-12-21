import {escapeHtml,uid} from './utils.js';

// Keep the checklist for recorded days stable when the recurring list changes.
export function tasksForDate(state,date) {
  return state.taskDays?.[date] ?? state.tasks;
}

function rememberDay(state,date) {
  state.taskDays ??= {};
  state.taskDays[date] ??= state.tasks.map(task=>({...task}));
}

function preserveRecordedDays(state) {
  const dates=new Set([...Object.keys(state.checks),...state.prayers.map(prayer=>prayer.date)]);
  dates.forEach(date=>rememberDay(state,date));
}

export function renderTasks(state,date,onChange,onRemove) {
  const tasks=tasksForDate(state,date), checks=state.checks[date]||{};
  const done=tasks.filter(task=>checks[task.id]).length;
  document.getElementById('taskScore').textContent=`${done}/${tasks.length}`;
  document.getElementById('taskBar').style.width=(tasks.length?done/tasks.length*100:0)+'%';
  document.getElementById('taskList').innerHTML=tasks.length?tasks.map(task=>
    `<div class="task-row ${checks[task.id]?'completed':''}">
      <label class="task-toggle"><input class="task-check" type="checkbox" data-task="${escapeHtml(task.id)}" ${checks[task.id]?'checked':''}>
      <span class="task-label">${escapeHtml(task.name)}<small>${escapeHtml(task.duration||'')}</small></span></label>
      <button class="remove-task" type="button" data-remove="${escapeHtml(task.id)}" aria-label="Remove ${escapeHtml(task.name)}">×</button>
    </div>`).join(''):'<p class="muted">No tasks yet. Add a goal whenever you like.</p>';
  document.querySelectorAll('[data-task]').forEach(input=>input.onchange=()=>onChange(input.dataset.task,input.checked));
  document.querySelectorAll('[data-remove]').forEach(button=>button.onclick=()=>onRemove(button.dataset.remove));
}

export function updateTaskCheck(state,date,id,checked) {
  rememberDay(state,date);
  state.checks[date]??={};
  state.checks[date][id]=checked;
}

export function addTask(state,date,name,duration) {
  preserveRecordedDays(state);
  rememberDay(state,date);
  const task={id:uid(),name,duration};
  state.tasks.push(task);
  state.taskDays[date].push({...task});
}

export function removeTask(state,date,id) {
  preserveRecordedDays(state);
  rememberDay(state,date);
  state.tasks=state.tasks.filter(task=>task.id!==id);
  state.taskDays[date]=state.taskDays[date].filter(task=>task.id!==id);
  if (state.checks[date]) delete state.checks[date][id];
}
