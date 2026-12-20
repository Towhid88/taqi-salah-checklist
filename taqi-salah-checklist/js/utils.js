export function localDate(d) { return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`; }
export function uid() { return Date.now().toString(36)+Math.random().toString(36).slice(2,7); }
export function escapeHtml(s) { return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
export function fmtDate(s) { return new Date(s+'T12:00:00').toLocaleDateString('en-BD',{weekday:'long',day:'numeric',month:'long',year:'numeric'}); }
export function fmtTime(t) { if(!t)return ''; const [h,m]=t.split(':').map(Number); return `${h%12||12}:${String(m).padStart(2,'0')} ${h>=12?'PM':'AM'}`; }
export function toast(message) { const el=document.getElementById('toast'); if(!el)return; el.textContent=message; el.classList.add('show'); setTimeout(()=>el.classList.remove('show'),2100); }
export function closeModal(id) { document.getElementById(id)?.classList.remove('open'); }
