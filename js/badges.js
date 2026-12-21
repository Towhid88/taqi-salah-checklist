import {PRAYERS} from './config.js';
import {tasksForDate} from './checklist.js';
import {findPrayer} from './prayers.js';
import {localDate} from './utils.js';

function dateAtNoon(date) { return new Date(date+'T12:00:00'); }

export function weekStart(date) {
  const day=dateAtNoon(date);
  day.setDate(day.getDate()-(day.getDay()+6)%7);
  return localDate(day);
}

export function weekDates(date) {
  const start=dateAtNoon(weekStart(date));
  return Array.from({length:7},(_,index)=>{
    const day=new Date(start);
    day.setDate(day.getDate()+index);
    return localDate(day);
  });
}

export function completeDay(state,date) {
  const tasks=tasksForDate(state,date);
  return tasks.length>0 &&
    PRAYERS.every(([name])=>!!findPrayer(state,date,name)) &&
    tasks.every(task=>!!state.checks[date]?.[task.id]);
}

export function earnedWeeks(state) {
  const dates=[...state.prayers.map(prayer=>prayer.date),...Object.keys(state.checks)];
  return [...new Set(dates.map(weekStart))]
    .filter(start=>weekDates(start).every(date=>completeDay(state,date)))
    .sort().reverse();
}

export function renderBadges(state,date) {
  const days=weekDates(date), count=days.filter(day=>completeDay(state,day)).length;
  const format=day=>dateAtNoon(day).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'});
  document.getElementById('badgeWeek').textContent=`${format(days[0])} – ${format(days[6])}`;
  document.getElementById('badgeProgress').textContent=`${count}/7 complete days`;
  document.getElementById('badgeBar').style.width=(count/7*100)+'%';
  const weeks=earnedWeeks(state);
  document.getElementById('badgeList').innerHTML=weeks.length?weeks.map(start=>
    `<div class="earned-badge"><span aria-hidden="true">🏅</span><div><b>Weekly Bloom</b><small>${format(start)} – ${format(weekDates(start)[6])}</small></div></div>`
  ).join(''):'<p class="muted tiny">Your weekly badges will appear here when earned.</p>';
}
