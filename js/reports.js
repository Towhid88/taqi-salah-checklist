import {PRAYERS} from './config.js';
import {fmtDate,fmtTime,escapeHtml,localDate,toast} from './utils.js';
import {tasksForDate} from './checklist.js';
export function monthData(state,month) {
  const [year,monthNumber]=month.split('-').map(Number),days=new Date(year,monthNumber,0).getDate(),prayers=state.prayers.filter(p=>p.date.startsWith(month)),rows=[];
  for(let day=1;day<=days;day++) {
    const date=`${year}-${String(monthNumber).padStart(2,'0')}-${String(day).padStart(2,'0')}`;
    const dayPrayers=PRAYERS.map(([name])=>prayers.find(p=>p.date===date&&p.name===name));
    const checks=state.checks[date]||{};
    const tasks=tasksForDate(state,date);
    rows.push({date,dayPrayers,doneTasks:tasks.filter(t=>checks[t.id]).length,totalTasks:tasks.length,completedTasks:tasks.filter(t=>checks[t.id]).map(t=>t.name)});
  }
  return {rows};
}
export function reportHtml(state,month) {
  const {rows}=monthData(state,month);
  const prayerRows=rows.map(row=>`<tr><td>${fmtDate(row.date)}</td>${row.dayPrayers.map(p=>`<td>${p?fmtTime(p.time):'—'}</td>`).join('')}<td>${row.doneTasks}/${row.totalTasks}</td><td>${row.completedTasks.map(escapeHtml).join(', ')||'—'}</td></tr>`).join('');
  const taskNames=state.tasks.map(task=>`<li>${escapeHtml(task.name)} ${task.duration?'('+escapeHtml(task.duration)+')':''}</li>`).join('');
  return `<!doctype html><html><head><meta charset="utf-8"><title>My Salah Garden - ${month}</title><style>body{font:14px Arial,sans-serif;color:#333;padding:28px}h1,h2{color:#756ac8}table{border-collapse:collapse;width:100%;font-size:10px}th,td{border:1px solid #ddd;padding:6px;text-align:left}th{background:#eeeaff}p,li{line-height:1.6}.note{color:#777;font-size:12px}</style></head><body><h1>🌷 My Salah Garden</h1><h2>Monthly Journal: ${month}</h2><p>A little record of prayers and daily goals.</p><h2>Daily record</h2><table><thead><tr><th>Date</th><th>Fajr</th><th>Dhuhr</th><th>Asr</th><th>Maghrib</th><th>Isha</th><th>Tasks done</th><th>Completed tasks</th></tr></thead><tbody>${prayerRows}</tbody></table><h2>My checklist</h2><ul>${taskNames}</ul><p class="note">This report shows only records saved in this app. A dash means no prayer time was recorded; it does not make a judgement about the day.</p></body></html>`;
}
export function bindReportActions(state) {
  const monthInput=document.getElementById('reportMonth');
  monthInput.value=localDate(new Date()).slice(0,7);
  const selectedMonth=()=>monthInput.value||localDate(new Date()).slice(0,7);
  document.getElementById('docBtn').onclick=()=>{
    const month=selectedMonth(),blob=new Blob(['\ufeff',reportHtml(state,month)],{type:'application/msword'}),url=URL.createObjectURL(blob),a=document.createElement('a');
    a.href=url;a.download=`my-salah-garden-${month}.doc`;a.click();URL.revokeObjectURL(url);toast('Your Word report is ready! 📚');
  };
  document.getElementById('pdfBtn').onclick=()=>{
    const win=window.open('','_blank');if(!win){alert('Please allow pop-ups to create your PDF.');return;}
    win.document.write(reportHtml(state,selectedMonth()).replace('</body>','<script>window.onload=()=>window.print()<\/script></body>'));win.document.close();
  };
}
