import {PRAYERS} from './config.js';
import {escapeHtml} from './utils.js';
import {findPrayer} from './prayers.js';
import {tasksForDate} from './checklist.js';
export function renderGarden(state,date) {
  const prayerFlowers=PRAYERS.map(([name])=>({label:name,done:!!findPrayer(state,date,name)}));
  const checks=state.checks[date]||{};
  const taskFlowers=tasksForDate(state,date).map(task=>({label:task.name,done:!!checks[task.id]}));
  const flowers=[...prayerFlowers,...taskFlowers], bloomed=flowers.filter(f=>f.done).length;
  const count=document.getElementById('gardenCount'),grid=document.getElementById('flowerGrid');
  if(!count||!grid)return;
  count.textContent=`${bloomed}/${flowers.length} blooming 🌸`;
  grid.innerHTML=flowers.map((flower,index)=>`<div class="garden-flower ${flower.done?'blooming':'sleepy'}" title="${escapeHtml(flower.label)}: ${flower.done?'Blooming':'Waiting for a little care'}"><span class="flower-face">${flower.done?['🌸','🌼','🌷','🌺','🪻'][index%5]:'🌷'}</span><small>${escapeHtml(flower.label)}</small></div>`).join('');
}
