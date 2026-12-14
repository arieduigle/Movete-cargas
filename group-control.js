/* MOVETE! Control grupal: consulta y registro individual desde la planilla. */
(function(){
'use strict';
const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim().toLowerCase().replace(/\s+/g,' ');
const base=['Sentadilla','Peso Muerto','Banco Plano','Trap Bar','Hip Thrust','Good Morning'];
const selected=new Set();
const rosterKey='movete_group_rosters_v1';
let rosters={};try{rosters=JSON.parse(localStorage.getItem(rosterKey)||'{}')||{}}catch{}

const savedCells=new Set();
const home=document.querySelector('#home');
const panel=document.createElement('section');panel.id='groupPanel';panel.className='hidden';home.after(panel);
const launch=document.createElement('button');launch.type='button';launch.className='primary big';launch.textContent='Control grupal';home.prepend(launch);
const style=document.createElement('style');style.textContent='#groupPanel .group-scroll{overflow:auto;max-height:65vh} #groupPanel table{border-collapse:separate;border-spacing:0;min-width:100%;font-size:13px} #groupPanel th,#groupPanel td{padding:8px;border-bottom:1px solid #414a43;text-align:center;white-space:nowrap;background:#18211b;color:#f5f7f5} #groupPanel th{position:sticky;top:0;z-index:2} #groupPanel tr>*:first-child{position:sticky;left:0;z-index:1;text-align:left;white-space:normal;min-width:110px;max-width:150px} #groupPanel thead th:first-child{z-index:3} #groupPanel .group-pick{max-height:220px;overflow:auto} #groupPanel .group-pick label{display:flex;align-items:center;gap:8px;padding:6px} #groupPanel .group-pick input{width:auto}';document.head.append(style);
const today=()=>new Date(Date.now()-new Date().getTimezoneOffset()*60000).toISOString().slice(0,10);
panel.innerHTML='<button type="button" class="ghost" id="groupBack">← Alumnos</button><h2>Control grupal</h2><p class="meta">Selección manual · TurnosWeb aún no conectado</p><div class="row"><div><label>Fecha</label><input id="groupDate" type="date"></div><div><label>Horario</label><input id="groupTime" type="time" value="08:00"></div></div><details open id="groupPicker"><summary>Seleccionar asistentes</summary><input id="groupSearch" placeholder="Buscar alumno…"><div class="group-pick" id="groupNames"></div></details><p id="groupCount"></p><label>Vista</label><select id="groupMode"><option value="last">Últimas dos cargas</option><option value="target">Objetivo semanal</option></select><div class="group-scroll" id="groupTable"></div><div id="groupEditor" class="card hidden"></div><p class="meta">Pesos en kg. — indica ausencia de datos. Objetivos según plan guardado; no se calculan incrementos automáticos.</p>';
const $=s=>panel.querySelector(s);
$('#groupDate').value=today();
const turnKey=()=>$('#groupDate').value+'T'+$('#groupTime').value;
function loadRoster(){selected.clear();const valid=new Set(allStudents());const list=rosters[turnKey()];if(Array.isArray(list))for(const n of list.slice(0,16))if(valid.has(n))selected.add(n);$('#groupEditor').classList.add('hidden');picker();draw()}
function persistRoster(){rosters[turnKey()]=[...selected];try{localStorage.setItem(rosterKey,JSON.stringify(rosters))}catch{alert('No se pudo conservar la lista en este dispositivo.')}}
function names(){return allStudents().filter(n=>norm(n).includes(norm($('#groupSearch').value)))}
function picker(){const host=$('#groupNames');host.replaceChildren();for(const n of names()){const label=document.createElement('label'),input=document.createElement('input');input.type='checkbox';input.checked=selected.has(n);input.onchange=()=>{if(input.checked){if(selected.size>=16){input.checked=false;alert('Máximo 16 asistentes.');return}selected.add(n)}else selected.delete(n);persistRoster();draw()};label.append(input,document.createTextNode(n));host.append(label)}}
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
for(const n of chosen){const row=body.insertRow();row.insertCell().textContent=n;for(const e of exs){const cell=row.insertCell();if(mode==='target'){const plan=plans[norm(n)]?.[date.slice(0,7)]||{},k=Object.keys(plan).find(k=>norm(k)===norm(e)),v=plan[k]?.[Math.floor((Number(date.slice(8,10))-1)/7)];cell.textContent=v===null||v===undefined||v===''?'—':Number(v)===0?'Descanso':String(v)}else{const rs=relevant.filter(r=>r.student_name===n&&norm(r.exercise)===norm(e)).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,2);cell.textContent=rs.map(r=>r.weight_kg).join(' / ')||'—';cell.title=rs.map(r=>String(r.date).slice(0,10)).join(' / ')}
const btn=document.createElement('button');btn.type='button';btn.className='ghost';btn.textContent=cell.textContent;btn.title=cell.title||'Registrar carga';btn.style.cssText='min-width:44px;padding:6px;white-space:nowrap';if(savedCells.has(JSON.stringify([date,time,n,norm(e)]))||relevant.some(r=>r.student_name===n&&norm(r.exercise)===norm(e)&&String(r.date).slice(0,16)===date+'T'+time)){btn.style.color='#79df83';btn.textContent+=' ✓'}cell.replaceChildren(btn);btn.onclick=()=>edit(n,e,date,time);
}}
$('#groupTable').replaceChildren(table);
}
function edit(n,e,date,time){
const host=$('#groupEditor');host.classList.remove('hidden');
const rs=records.filter(r=>r.student_name===n&&norm(r.exercise)===norm(e)&&String(r.date).slice(0,16)<=date+'T'+time).sort((a,b)=>String(b.date).localeCompare(String(a.date))).slice(0,2);
host.innerHTML='<h3></h3><p class="meta" id="groupHistory"></p><label>Peso realizado (kg)</label><input id="groupWeight" type="number" min="0" step="any" inputmode="decimal"><div class="row"><div><label>Series</label><input id="groupSets" type="number" min="1" step="1" value="5"></div><div><label>Repeticiones</label><input id="groupReps" type="number" min="1" step="1" value="5"></div></div><label>Observación</label><textarea id="groupNotes"></textarea><div class="row"><button type="button" class="primary" id="groupSave">Guardar carga</button><button type="button" class="ghost" id="groupCancel">Cancelar</button></div><p id="groupStatus" role="status"></p>';
host.querySelector('h3').textContent=n+' · '+e;
$('#groupHistory').textContent='Últimas cargas: '+(rs.map(r=>r.weight_kg+' kg ('+String(r.date).slice(0,10)+')').join(' / ')||'Sin registros');
$('#groupCancel').onclick=()=>host.classList.add('hidden');
$('#groupSave').onclick=()=>{
const raw=$('#groupWeight').value,w=Number(raw),sets=Number($('#groupSets').value),reps=Number($('#groupReps').value),notes=$('#groupNotes').value.trim();
const status=$('#groupStatus');if(!raw.trim()||!Number.isFinite(w)||w<0||!Number.isInteger(sets)||sets<1||!Number.isInteger(reps)||reps<1||!date||!time){status.textContent='Revisá peso, series, repeticiones y horario.';return}
if(date!==$('#groupDate').value||time!==$('#groupTime').value||!selected.has(n)){status.textContent='Cambió el turno o el alumno. Volvé a abrir la celda.';return}
const canonical=rs[0]?.exercise||knownExercises().find(x=>norm(x)===norm(e))||e;
const record={student_name:n,student_key:rs[0]?.student_key||n.toLowerCase(),student_id_raw:'app',exercise:canonical,exercise_raw:canonical,category:'General',weight_kg:w,reps,sets,notes,date:date+'T'+time};
const duplicate=[...seed,...extra].some(x=>norm(x.student_name)===norm(n)&&norm(x.exercise)===norm(canonical)&&String(x.date).slice(0,10)===date&&Number(x.weight_kg)===w&&Number(x.sets)===sets&&Number(x.reps)===reps&&String(x.notes||'').trim()===notes);
if(duplicate){status.textContent='Esta carga ya existe. No se duplicó.';return}
try{const next=[...extra,record];localStorage.setItem('movete_records',JSON.stringify(next));extra=next;records=window.moveteStableRecords?window.moveteStableRecords():[...seed,...extra];savedCells.add(JSON.stringify([date,time,n,norm(e)]));host.classList.add('hidden');draw();renderHome()}catch(err){status.textContent='Error al guardar: '+err.message}
};host.scrollIntoView({block:'nearest'});
}
launch.onclick=()=>{show('home');home.classList.add('hidden');panel.classList.remove('hidden');loadRoster()};
$('#groupBack').onclick=()=>{$('#groupEditor').classList.add('hidden');panel.classList.add('hidden');show('home');renderHome()};
$('#groupSearch').oninput=picker;for(const id of ['#groupDate','#groupTime'])$(id).onchange=loadRoster;$('#groupMode').onchange=draw;
})();
