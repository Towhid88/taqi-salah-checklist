import {DEFAULT_TASKS} from './config.js';
import {escapeHtml,uid,toast} from './utils.js';

export function renderTasks(state,date,onChange,onRemove) {
  const checks=state.checks[date]||{}, total=state.tasks.length, done=state.tasks.filter(t=>checks[t.id]).length;
  document.getElementById('taskScore').textContent=`${done}/${total}`;
  document.getElementById('taskBar').style.width=(total?done/total*100:0)+'%';
  document.getElementById('taskList').innerHTML=state.tasks.map(task=>`<label class="task-row ${checks[task.id]?'completed':''}"><input class="task-check" type="checkbox" data-task="${task.id}" ${checks[task.id]?'checked':''}><span class="task-label">${escapeHtml(task.name)}<small>${escapeHtml(task.duration||'')}</small></span>${!DEFAULT_TASKS.some(item=>item.id===task.id)?`<button class="remove-task" type="button" data-remove="${task.id}" aria-label="Remove task">×</button>`:''}</label>`).join('');
  document.querySelectorAll('[data-task]').forEach(input=>input.onchange=()=>onChange(input.dataset.task,input.checked));
  document.querySelectorAll('[data-remove]').forEach(button=>button.onclick=event=>{event.preventDefault();onRemove(button.dataset.remove)});
}
export function updateTaskCheck(state,date,id,checked) { state.checks[date]??={}; state.checks[date][id]=checked; }
export function addTask(state,name,duration) { state.tasks.push({id:uid(),name,duration}); }
