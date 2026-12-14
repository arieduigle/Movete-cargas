/* MOVETE! Control grupal: primera versión de consulta, sin escrituras de cargas. */
(function(){
'use strict';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const base=['Sentadilla','Peso Muerto','Banco Plano','Trap Bar','Hip Thrust','Good Morning'];
const selected=new Set();
const home=document.querySelector('#home');
const panel=document.createElement('section');panel.id='groupPanel';panel.className='hidden';home.after(panel);
const launch=document.createElement('button');launch.type='button';launch.className='primary big';launch.textContent='Control grupal';home.prepend(launch);
const style=document.createElement('style');style.textContent='#groupPanel .group-scroll{overflow:auto;max-height:65vh} #groupPanel table{border-collapse:separate;border-spacing:0;min-width:100%;font-size:13px} #groupPanel th,#groupPanel td{padding:8px;border-bottom:1px solid #414a43;text-align:center;white-space:nowrap;background:#18211b;color:#f5f7f5} #groupPanel th{position:sticky;top:0;z-index:2} #groupPanel tr>*:first-child{position:sticky;left:0;z-index:1;text-align:left;white-space:normal;min-width:110px;max-width:150px} #groupPanel thead th:first-child{z-index:3} #groupPanel .group-pick{max-height:220px;overflow:auto} #groupPanel .group-pick label{display:flex;align-items:center;gap:8px;padding:6px} #groupPanel .group-pick input{width:auto}';document.head.append(style);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
panel.innerHTML='<button type="button" class="ghost" id="groupBack">← Alumnos</button><h2>Control grupal</h2><p class="meta">Selección manual · TurnosWeb aún no conectado · Solo consulta</p><div class="row"><div><label>Fecha</label><input id="groupDate" type="date"></div><div><label>Horario</label><input id="groupTime" type="time" value="08:00"></div></div><details open id="groupPicker"><summary>Seleccionar asistentes</summary><input id="groupSearch" placeholder="Buscar alumno…"><div class="group-pick" id="groupNames"></div></details><p id="groupCount"></p><label>Vista</label><select id="groupMode"><option value="last">Últimas dos cargas</option><option value="target">Objetivo semanal</option></select><div class="group-scroll" id="groupTable"></div><p class="meta">Pesos en kg. — indica ausencia de datos. Objetivos según plan guardado; no se calculan incrementos automáticos.</p>';
const $=s=>panel.querySelector(s);
$('#groupDate').value=today();
function names(){return allStudents().filter(n=>norm(n).includes(norm($('#groupSearch').value)))}
function picker(){const host=$('#groupNames');host.replaceChildren();for(const n of names()){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=selected.has(n);input.onchange=()=>{if(input.checked){if(selected.size>=16){input.checked=false;alert('Máximo 16 asistentes.');return}selected.add(n)}else selected.delete(n);draw()};label.append(input,document.createTextNode(n));host.append(label)}}
function draw(){
$('#groupCount').textContent=selected.size+'/16 asistentes';
const date=$('#groupDate').value,time=$('#groupTime').value||'23:59',mode=$('#groupMode').value;
let plans={};try{plans=JSON.parse(localStorage.getItem('movete_monthly_plans_v1')||'{}')||{}}catch{}
const chosen=[...selected].sort((a,b)=>a.localeCompare(b,'es'));
const relevant=records.filter(r=>chosen.includes(r.student_name)&&String(r.date).slice(0,16)<=date+'T'+time);
const exMap=new Map(base.map(e=>[norm(e),e]));
for(const r of relevant)if(r.exercise&&!exMap.has(norm(r.exercise)))exMap.set(norm(r.exercise),r.exercise);
for(const n of chosen)for(const e of Object.keys(plans[norm(n)]?.[date.slice(0,7)]||{}))if(!exMap.has(norm(e)))exMap.set(norm(e),e);
const exs=[...exMap.values()],table=document.createElement('table'),head=table.createTHead().insertRow();
for(const v of ['Alumno',...exs]){const th=document.createElement('th');th.textContent=v;head.append(th)}
const body=table.createTBody();
for(const n of chosen){const row=body.insertRow();row.insertCell().textContent=n;for(const e of exs){const cell=row.insertCell();if(mode==='target'){const plan=plans[norm(n)]?.[date.slice(0,7)]||{},k=Object.keys(plan).find(k=>norm(k)===norm(e)),v=plan[k]?.[Math.floor((Number(date.slice(8,10))-1)/7)];cell.textContent=v===null||v===undefined||v===''?'—':Number(v)===0?'Descanso':String(v)}else{const rs=relevant.filter(r=>r.student_name===n&&norm(r.exercise)===norm(e)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,2);cell.textContent=rs.map(r=>r.weight_kg).join(' / ')||'—';cell.title=rs.map(r=>String(r.date).slice(0,10)).join(' / ')}}}
$('#groupTable').replaceChildren(table);
}
launch.onclick=()=>{show('home');home.classList.add('hidden');panel.classList.remove('hidden');picker();draw()};
$('#groupBack').onclick=()=>{panel.classList.add('hidden');show('home');renderHome()};
$('#groupSearch').oninput=picker;for(const id of ['#groupDate','#groupTime','#groupMode'])$(id).onchange=draw;
})();
