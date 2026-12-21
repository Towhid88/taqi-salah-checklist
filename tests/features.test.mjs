import test from 'node:test';
import assert from 'node:assert/strict';
import {DEFAULT_TASKS,PRAYERS} from '../js/config.js';
import {addTask,removeTask,tasksForDate,updateTaskCheck} from '../js/checklist.js';
import {savePrayer,undoPrayer,findPrayer} from '../js/prayers.js';
import {weekStart,weekDates,completeDay,earnedWeeks} from '../js/badges.js';
import {monthData} from '../js/reports.js';

function freshState() {
  return {tasks:DEFAULT_TASKS.map(task=>({...task})),prayers:[],checks:{}};
}

test('every starter task can be removed and the empty list stays empty',()=>{
  const state=freshState(),date='2026-12-21';
  for (const task of [...state.tasks]) removeTask(state,date,task.id);
  assert.deepEqual(state.tasks,[]);
  assert.deepEqual(tasksForDate(state,date),[]);
  assert.equal(completeDay(state,date),false);
});

test('prayers can be recorded, edited and undone',()=>{
  const state=freshState(),date='2026-12-21';
  savePrayer(state,date,'Fajr','05:20');
  savePrayer(state,date,'Fajr','05:30');
  assert.equal(state.prayers.length,1);
  assert.equal(findPrayer(state,date,'Fajr').time,'05:30');
  undoPrayer(state,date,'Fajr');
  assert.equal(findPrayer(state,date,'Fajr'),undefined);
});

test('weekly badge requires all prayers and tasks on all seven days',()=>{
  const state=freshState(),days=weekDates('2026-12-24');
  assert.equal(weekStart('2026-12-27'),'2026-12-21');
  for (const day of days) {
    for (const [name] of PRAYERS) savePrayer(state,day,name,'12:00');
    for (const task of state.tasks) updateTaskCheck(state,day,task.id,true);
  }
  assert.deepEqual(earnedWeeks(state),['2026-12-21']);
  undoPrayer(state,days[0],'Fajr');
  assert.deepEqual(earnedWeeks(state),[]);
  savePrayer(state,days[0],'Fajr','05:00');
  updateTaskCheck(state,days[1],state.tasks[0].id,false);
  assert.deepEqual(earnedWeeks(state),[]);
});

test('changing recurring tasks preserves other recorded days and reports',()=>{
  const state=freshState(),past='2026-12-21',today='2026-12-22';
  updateTaskCheck(state,past,'typing',true);
  removeTask(state,today,'typing');
  addTask(state,today,'Read','10 minutes');
  assert.equal(tasksForDate(state,past).length,5);
  assert.equal(tasksForDate(state,today).some(task=>task.id==='typing'),false);
  assert.equal(tasksForDate(state,today).some(task=>task.name==='Read'),true);
  assert.deepEqual(monthData(state,'2026-12').rows[20].completedTasks,['Typing practice']);
});
