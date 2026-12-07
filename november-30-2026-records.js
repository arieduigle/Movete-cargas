/* MOVETE! Semana 30/11–06/12/2026. Sin escrituras en almacenamiento local. */
(function(){
 const incoming=[["Peso Muerto","Maricel Amat","60"],["Peso Muerto","Analia Yanez","55"],["Peso Muerto","Analia Pizarro","55"],["Peso Muerto","Julia Pra","50"],["Peso Muerto","Jero Wilson","60"],["Peso Muerto","Sole Furchi","60"],["Peso Muerto","Mel Gonzalez","60"],["Peso Muerto","Emiliano Primiterra","70"],["Peso Muerto","Adrian Leider","70"],["Peso Muerto","Guillermo Bragagnolo","70"],["Peso Muerto","Ornella Anzenvino","50"],["Peso Muerto","Lola Jaime","50"],["Peso Muerto","Juan Verabarros","50"],["Peso Muerto","Amadeo Ramirez","60"],["Peso Muerto","Gabriel Calviello","70"],["Peso Muerto","JuanMa Vidarte","70"],["Peso Muerto","Sebastián Basilli","70"],["Peso Muerto","Hernan Alvarez","70"],["Peso Muerto","Laura Tolosa","50"],["Peso Muerto","Mariano Perez","100"],["Peso Muerto","Noelia Gonzalez","70"],["Peso Muerto","Nico Caveri","70"],["Peso Muerto","Belen Chazarreta","50"],["Peso Muerto","Maxi Catoira","70"],["Peso Muerto","Martín Iglesias","90"],["Peso Muerto","Ezequiel Iglesias","100"],["Peso Muerto","Rodrigo Córdoba","70"],["Peso Muerto","Mauricio Ahumad","70"],["Peso Muerto","Agustin Chamorro","70"],["Peso Muerto","Loana Kostiuk","55"],["Peso Muerto","Silvia Lopez","55"],["Peso Muerto","Silvana Vasques","50"],["Peso Muerto","Silvia Wasinger","50"],["Peso Muerto","Andrea Brazuna","70"],["Peso Muerto","Franco Peluso","80"],["Peso Muerto","Tobias Gordon","70"],["Peso Muerto","Inez Vasques","65"],["Hip Thrust","Hernan Alvarez","90"],["Hip Thrust","Mercedes Romero","50"],["Hip Thrust","Pamela Cirulli","70"],["Hip Thrust","Barbara Mosquera","70"],["Hip Thrust","Juana Diforti","80"],["Hip Thrust","Martina Bragagnolo","50"],["Hip Thrust","Anabella Jiménez","70"],["Hip Thrust","Rosalia Boully","80"],["Hip Thrust","Paula Marceletti","100"],["Banco Plano","Juana Diforti","22.5"]];
 const norm=n=>normalizeName(String(n||''));
 const slug=n=>norm(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const names=new Map([...seed,...extra].map(r=>[norm(r.student_name),r.student_name]));
 const known=new Set([...seed,...extra].map(r=>JSON.stringify([norm(r.student_name),norm(r.exercise),String(r.date).slice(0,10),Number(r.weight_kg),Number(r.reps),Number(r.sets)])));
 for(const [exercise,input,weight] of incoming){
  const weight_kg=Number(weight);
  const mapped=aliases.get(norm(input))||input;
  const student_name=names.get(norm(mapped))||mapped;
  const key=JSON.stringify([norm(student_name),norm(exercise),'2026-11-30',weight_kg,5,5]);
  if(known.has(key))continue;
  seed.push({exercise_raw:exercise,category:exercise==='Banco Plano'?'Pecho':'Piernas',weight_kg,reps:5,sets:5,notes:'Fecha de referencia semanal 30/11–06/12/2026',date:'2026-11-30T10:00',student_name,student_id_raw:'app',exercise,student_key:slug(student_name)});
  known.add(key);names.set(norm(student_name),student_name);
 }
 records=[...seed,...extra];
 const oldProfile=profile;
 profile=function(name){
  oldProfile(name);
  const chips=document.querySelector('#profile .chips');
  if(chips&&!Array.from(chips.querySelectorAll('[data-exercise]')).some(b=>norm(b.dataset.exercise)==='peso muerto')){
   const button=document.createElement('button');button.type='button';button.dataset.action='exercise';button.dataset.student=name;button.dataset.exercise='Peso Muerto';button.textContent='Peso Muerto';chips.appendChild(button);
  }
 };
 const oldKnown=knownExercises;
 knownExercises=function(){return [...new Set([...oldKnown(),'Peso Muerto'])].sort((a,b)=>a.localeCompare(b,'es'));};
})();
