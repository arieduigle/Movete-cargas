/* MOVETE! Cargas semanales 21/12/2026. 5x5. Omite automáticamente alumno + ejercicio + peso ya cargados. */
(function(){
 const incoming=[
 ["Trap Bar","Vivi Insua",60],["Trap Bar","Sabri Tusa",45],["Trap Bar","Patricia Dipardo",40],["Trap Bar","Maru Garcia",55],["Trap Bar","Gabriel Canepa",65],["Trap Bar","Ana Yanez",55],["Trap Bar","Andrea Brazuna",60],["Trap Bar","Martin Suarez",85],["Trap Bar","Luz Cecchi",40],["Trap Bar","Flor Placeres",40],["Trap Bar","Analia Yanez",60],["Trap Bar","Victoria Croulliere",60],["Trap Bar","Mariela Duarte",45],["Trap Bar","Mica Avila",50],["Trap Bar","Nico Bruno",45],["Trap Bar","Benja Salinas",45],["Trap Bar","Euge Salinas",40],["Trap Bar","Alicia Sole",40],["Trap Bar","Nico Caveri",80],["Trap Bar","JuanMa Vidarte",80],["Trap Bar","Rodrigo Cordoba",70],["Trap Bar","Ornella Anzenvino",55],
 ["Banco Plano","Nazareno Maldonado",65],["Banco Plano","Marcela Golinelli",35],["Banco Plano","Loana Kostiuk",60],["Banco Plano","Andres Gil",60],["Banco Plano","Natalia Goncalvez",30],["Banco Plano","Sofia Delgado",32.5],["Banco Plano","Elda Trillo",30],["Banco Plano","Rocio Carretala",27.5],["Banco Plano","Maricel Amat",40],["Banco Plano","Rodrigo Cordoba",60],["Banco Plano","Mauricio Ahumada",45],["Banco Plano","Ricky Stoco",55],["Banco Plano","Agustin Chamorro",55],["Banco Plano","Nidia Del Castillo",27.5],["Banco Plano","Mayra Lopez",30],["Banco Plano","Flor Rodriguez",30],["Banco Plano","Susana Fernandez",30],["Banco Plano","Silvina Lopez",32.5],["Banco Plano","Maru Garcia",32.5],["Banco Plano","Sabrina Tusa",30],["Banco Plano","Ofelia Quintana",20],["Banco Plano","Maria Hidalgo",25],["Banco Plano","Monica Cattini",25],["Banco Plano","Noelia Gonzalez",32.5],["Banco Plano","Maxi Catoira",62.5],["Banco Plano","Martin Iglesias",55],["Banco Plano","Nacho Kresser",55],["Banco Plano","Ezequiel Iglesias",70],["Banco Plano","Adrian Leider",70],["Banco Plano","Flor Placeres",27.5],
 ["Sentadilla","Rodrigo Videla",70],["Sentadilla","Alejandra Travaglini",50],["Sentadilla","Julieta Grillanini",50],["Sentadilla","Benja Verabarros",40],["Sentadilla","Felipe Verabarros",30],["Sentadilla","Stefi Gonzalez",60],["Sentadilla","Caro Di Salvo",50],["Sentadilla","Sofia Delgado",40],["Sentadilla","Natalia Gonzalez Presa",40],["Sentadilla","Juan Palacio",95],["Sentadilla","Ignacio Bruno",45],["Sentadilla","Martu Salinas",40],["Sentadilla","Matias Grieco",45],["Sentadilla","Tomas Bryzzy",45],["Sentadilla","Franco Peluso",65],["Sentadilla","Guillermo Bragagnolo",50],["Sentadilla","Leo Bertelli",50],["Sentadilla","Martina Bragagnolo",50]
 ];
 const norm=n=>String(n||'').normalize('NFD').replace(/[\\u0300-\\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]/g,'');
 const slug=n=>norm(n).replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
 const aliases=new Map([
  ['sabri tusa','Sabrina Tusa'],['steFi gonzalez'.toLowerCase(),'Stefi Gonzalez'],
  ['florencia placeres','Flor Placeres'],['rodrigo cordoba','Rodrigo Córdoba'],
  ['juanma vidarte','JuanMa Vidarte'],['ana yanez','Ana Yanez'],['analia yanez','Analia Yanez'],
  ['martin suarez','Martin Suarez'],['martin iglesias','Martín Iglesias'],
  ['ornella anzenvino','Ornella Anzenvino'],['agustin chamorro','Agustin Chamorro'],
  ['nidia del castillo','Nidia Del castillo'],['noelia gonzalez','Noelia Gonzalez'],
  ['adrian leider','Adrian Leider'],['maricel amat','Maricel amat'],['maxi catoira','Maxi Catoira'],
  ['guillermo bragagnolo','Guillermo Bragagnolo'],['martina bragagnolo','Martina Bragagnolo'],
  ['nazareno maldonado','Nazareno Maldonado'],['marcela golinelli','Marcela Golinelli'],
  ['andres gil','Andres Gil'],['sofia delgado','Sofia Delgado'],['nico caveri','Nico Caveri'],
  ['alicia sole','Alicia Sole'],['flor placeres','Flor Placeres'],['vivi insua','Viví Insua'],
  ['victoria croulliere','Victoria Croulliere'],['ofelia quintana','Ofelia Quintana'],
  ['monica cattini','Monica Cattini']
 ]);
 const names=new Map((typeof records!=='undefined'?records:[]).map(r=>[norm(r.student_name),r.student_name]));
 const seen=new Set((typeof records!=='undefined'?records:[]).map(r=>JSON.stringify([norm(r.student_name),norm(r.exercise),Number(r.weight_kg)])));
 let added=0, skipped=0;
 for(const [exercise,input,weight] of incoming){
  const canonical=aliases.get(norm(input))||input;
  const student_name=names.get(norm(canonical))||canonical;
  const key=JSON.stringify([norm(student_name),norm(exercise),Number(weight)]);
  if(seen.has(key)){skipped++;continue}
  const r={exercise_raw:exercise,category:exercise==='Banco Plano'?'Pecho':'Piernas',weight_kg:Number(weight),reps:5,sets:5,notes:'Carga semanal 21/12/2026',date:'2026-12-21T10:00',student_name,student_id_raw:'app',exercise,student_key:slug(student_name)};
  records.push(r);seen.add(key);names.set(norm(student_name),student_name);added++;
 }
 window.MOVETE_WEEK_2026_12_21={added,skipped};
})();