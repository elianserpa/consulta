/* CONDOR MEDICAL — v1.0. Clinical workflow: no individualized energy/deficit prescription by software. */
(function(global){
'use strict';
const n=(x)=>x==null||String(x).trim()===''?NaN:Number(String(x).replace(',','.'));
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const norm=x=>String(x??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
const round=(x,k=1)=>Math.round(x*10**k)/10**k;
const keys=['energia_kcal','proteina_g','grasa_g','carbohidrato_total_g','fibra_g'];
const alias={huevo:'Huevo',leche:'Leche y lácteos',pescado:'Pescado',crustaceo:'Crustáceos',molusco:'Moluscos',trigo:'Trigo',gluten:'Gluten / celiaquía',mani:'Maní',frutos_secos:'Frutos secos',soya:'Soya',sesamo:'Sésamo',lupino:'Lupino / chocho',apio:'Apio'};
const groups={proteina_animal:'Proteínas animales',legumbre:'Legumbres',lacteo:'Lácteos',cereal_tuberculo:'Cereales y tubérculos',grasa:'Grasas saludables',fruta:'Frutas',verdura:'Verduras',bebida:'Bebidas'};
const times=['07:00','10:00','13:00','16:00','19:00'];
const names=['Desayuno','Media mañana','Almuerzo','Media tarde','Cena'];
const age=(birth,now=new Date())=>{const b=new Date(birth+'T12:00:00');if(!birth||!Number.isFinite(+b)||b>now)return NaN;let a=now.getFullYear()-b.getFullYear();if(now.getMonth()<b.getMonth()||now.getMonth()===b.getMonth()&&now.getDate()<b.getDate())a--;return a};
const nutrient=(f,k)=>Number.isFinite(f.nutrientes_por_100g?.[k])?f.nutrientes_por_100g[k]:null;
// Suggestions only: literal matches never replace professional reconciliation.
function suggestAllergies(history,catalog){
 const allergens=new Set(),excluded=new Set(),unresolved=[];
 const lookup={
  huevo:['huevo'],huevos:['huevo'],leche:['leche'],lacteos:['leche'],'leche y lacteos':['leche'],
  pescado:['pescado'],pescados:['pescado'],mariscos:['crustaceo','molusco'],crustaceos:['crustaceo'],crustaceo:['crustaceo'],moluscos:['molusco'],molusco:['molusco'],
  trigo:['trigo'],gluten:['gluten'],celiaquia:['gluten'],mani:['mani'],cacahuate:['mani'],cacahuetes:['mani'],'frutos secos':['frutos_secos'],
  soya:['soya'],soja:['soya'],sesamo:['sesamo'],ajonjoli:['sesamo'],lupino:['lupino'],chocho:['lupino'],apio:['apio']
 };
 const ids=new Map();
 for(const f of catalog.alimentos){
  const key=norm(f.identidad.replace(/_/g,' '));ids.set(key,f.identidad);
 }
 // Match singular catalog names or common Ecuadorian synonyms; no substring inference.
 ids.set('platano verde','VERDE');ids.set('platano maduro','MADURO');ids.set('banana','BANANO');ids.set('pechuga de pollo','POLLO');ids.set('fresa','FRUTILLA');ids.set('frejoles','FREJOL');
 for(const part of String(history??'').split(/[,;\n]+/)){
  const t=norm(part).replace(/^(?:alergias?\s*(?:alimentarias?)?\s*:\s*|alergias?\s+a(?:l)?\s+|alergic[oa]\s+a(?:l)?\s+|intolerancia\s+a(?:l)?\s+)/,'').trim().replace(/^(?:el|la|los|las)\s+/,'').replace(/\.$/,'');
  if(!t)continue;
  if(Object.hasOwn(lookup,t))for(const a of lookup[t])allergens.add(a);
  else if(ids.has(t))excluded.add(ids.get(t));
  else unresolved.push(part.trim());
 }
 return {allergens:[...allergens],excluded:[...excluded],unresolved};
}
function validate(v){
 const missing=[],blocked=[];
 if(!v.saved)missing.push('Guardar primero la ficha del paciente');
 if(!v.ozempic)blocked.push('Paciente no marcado como OZEMPIC');
 if(!v.name||!v.birth)missing.push('Nombre y fecha de nacimiento');
 if(!Number.isFinite(v.age))missing.push('Edad válida');
 else if(v.age<18)blocked.push('Menor de edad: requiere evaluación especializada');
 if(!v.sex)missing.push('Sexo registrado');
 if(!(n(v.weight)>0&&n(v.weight)<=500))missing.push('Peso actual válido (kg)');
 if(!(n(v.height)>=100&&n(v.height)<=250))missing.push('Talla actual válida (cm)');
 if(!v.activity)missing.push('Actividad física');
 if(!v.measureConfirmed)missing.push('Confirmar medidas actuales');
 if(!v.allergyMode)missing.push('Estado de alergias alimentarias');
 if(v.allergyMode==='yes'&&!(v.allergens.length||v.excluded.length))missing.push('Seleccionar alérgenos o alimentos a excluir');
 if(!v.allergyChecked)missing.push('Conciliar alergias de la historia, ingredientes y trazas');
 if(v.allergyMode==='none'&&(v.allergens.length||v.excluded.length))blocked.push('Alergias contradictorias: revisar selección');
 if(!v.screen)missing.push('Evaluación de comorbilidades, medicación, tolerancia e hidratación');
 if(v.screen==='special')blocked.push('Circuito especializado: no se genera un plan estándar');
 if(!v.context?.trim())missing.push('Resumen de valoración clínica y preferencias');
 if(!(n(v.energy)>0))missing.push('Objetivo energético indicado por el profesional');
 else if(n(v.energy)<1500||n(v.energy)>4000)blocked.push('Objetivo fuera del alcance de este módulo estándar; requiere planificación individual externa');
 if(!(n(v.proteinMin)>0))missing.push('Objetivo mínimo de proteína (g/día)');
 if(!(n(v.proteinMax)>=n(v.proteinMin)&&n(v.proteinMax)>0))missing.push('Límite superior de proteína aprobado (g/día)');
 if(!(n(v.fiberMin)>0))missing.push('Objetivo mínimo de fibra aprobado (g/día)');
 if(!(n(v.fiberMax)>=n(v.fiberMin)&&n(v.fiberMax)>0))missing.push('Límite superior de fibra según tolerancia (g/día)');
 if(!v.targetsConfirmed)missing.push('Validar suficiencia energética, proteína, fibra y demás nutrientes');
 if(!v.foodsConfirmed)missing.push('Confirmar lista de alimentos y preparación tolerada');
 if(v.time?.length!==5||v.time.some(t=>!/^([01]\d|2[0-3]):[0-5]\d$/.test(t))||v.time.some((t,i)=>i&&t<=v.time[i-1]))missing.push('Cinco horarios válidos en orden');
 return {missing,blocked,ok:!missing.length&&!blocked.length};
}
function compatible(f,v){
 if(f.revision_ingredientes==='solo_referencia'||f.revision_ingredientes==='confirmar_receta'||f.revision_ingredientes==='confirmar_variedad')return false;
 if(!keys.every(k=>nutrient(f,k)!==null))return false;
 if(v.excluded.includes(f.identidad))return false;
 const a=[...f.alergenos_intrinsecos,...f.alergenos_posibles_etiqueta];
 if(v.allergens.some(x=>a.includes(x)))return false;
 if(v.allergens.includes('gluten')&&f.gluten!=='sin_fuente_intrinseca_identificada')return false;
 if(v.allergens.includes('mani')&&a.includes('lupino'))return false;
 // All label-dependent foods are excluded when allergies are present: generic composition cannot establish ingredient-level safety.
 if(f.revision_ingredientes!=='directo'&&v.allergyMode==='yes'&&['PAN_INTEGRAL','PASTA','PITA','TORTILLA_MAIZ'].includes(f.identidad))return false;
 return true;
}
const directIds=new Set(['POLLO','PAVO','RES','CERDO','TILAPIA','TRUCHA','SALMON','HUEVO','LENTEJA','GARBANZO','FREJOL','FREJOL_NEGRO','ARVEJA','ARROZ_INTEGRAL','QUINUA','PAPA','CAMOTE','VERDE','MADURO','AGUACATE','BANANO','PAPAYA','MANZANA','PERA','NARANJA','MANGO','FRUTILLA','PINA','GUAYABA','MANDARINA','TOMATE','BROCOLI','ZANAHORIA','PEPINO','ESPINACA','VAINITA','LECHUGA','ZUCCHINI']);
const initial=f=>f.revision_ingredientes==='directo'&&directIds.has(f.identidad)&&keys.every(k=>nutrient(f,k)!==null);
function totals(rows){
 const t={};for(const k of keys)t[k]=rows.reduce((s,r)=>s+r.nutrients[k],0);return t;
}
function line(f,g){
 const nutrients={};for(const k of keys)nutrients[k]=nutrient(f,k)*g/100;
 return {fdc_id:f.fdc_id,nombre:f.nombre_es,identidad:f.identidad,grupo:f.grupo,estado:f.estado,gramos:g,nutrients,allergens:[...f.alergenos_intrinsecos,...f.alergenos_posibles_etiqueta]};
}
// Reference component ranges are computational bounds, not clinical portion recommendations.
// Recompose meals against clinician approved targets; no automatic deficit or drug changes.
const structure=[
 [['proteina_animal',65,35,110],['cereal_tuberculo',150,70,260],['fruta',100,60,180],['grasa',40,15,80]],
 [['fruta',120,70,200],['grasa',35,15,75]],
 [['proteina_animal',125,75,190],['cereal_tuberculo',175,80,290],['verdura',130,70,220],['legumbre',60,20,110],['grasa',45,15,85]],
 [['lacteo',150,80,220],['fruta',120,60,200]],
 [['proteina_animal',100,60,170],['cereal_tuberculo',145,65,250],['verdura',150,70,230],['grasa',35,15,80]]
];
const PREFER={proteina_animal:['HUEVO','POLLO','PAVO','TILAPIA','TRUCHA','SALMON','RES','CERDO'],legumbre:['LENTEJA','GARBANZO','FREJOL','FREJOL_NEGRO','ARVEJA'],cereal_tuberculo:['QUINUA','VERDE','CAMOTE','ARROZ_INTEGRAL','PAPA','MADURO'],fruta:['BANANO','PAPAYA','MANZANA','PERA','NARANJA','MANGO','FRUTILLA','PINA','GUAYABA','MANDARINA'],verdura:['BROCOLI','ZANAHORIA','PEPINO','ESPINACA','VAINITA','LECHUGA','ZUCCHINI','TOMATE'],grasa:['AGUACATE']};
function choose(pool,group,idx,meal){
 let list=pool.filter(f=>f.grupo===group);
 if(group==='lacteo'&&!list.length)list=pool.filter(f=>f.grupo==='proteina_animal');
 if(group==='proteina_animal'&&meal!==0){const x=list.filter(f=>f.identidad!=='HUEVO');if(x.length)list=x}
 if(group==='proteina_animal'&&meal===0){const x=list.filter(f=>f.identidad==='HUEVO');if(x.length&&idx%3===0)return x[0]}
 if(!list.length)return null;
 const preferred=PREFER[group]||[];
 list.sort((a,b)=>(preferred.includes(a.identidad)?preferred.indexOf(a.identidad):999)-(preferred.includes(b.identidad)?preferred.indexOf(b.identidad):999)||a.fdc_id-b.fdc_id);
 const unique=[...new Map(list.map(f=>[f.identidad,f])).values()];
 return unique[idx%unique.length];
}
function score(t,v){
 const e=n(v.energy),pmin=n(v.proteinMin),pmax=n(v.proteinMax),fiber=n(v.fiberMin),fiberMax=n(v.fiberMax);
 return ((t.energia_kcal-e)/e*8)**2+(Math.max(0,pmin-t.proteina_g,t.proteina_g-pmax)/Math.max(pmin,1)*6)**2+(Math.max(0,fiber-t.fibra_g,t.fibra_g-fiberMax)/fiber*4)**2;
}
function acceptable(t,v){return Math.abs(t.energia_kcal-n(v.energy))<=n(v.energy)*.05&&t.proteina_g>=n(v.proteinMin)&&t.proteina_g<=n(v.proteinMax)&&t.fibra_g>=n(v.fiberMin)&&t.fibra_g<=n(v.fiberMax)}
function buildDay(pool,v,d,attempt){
 const components=[];
 for(let m=0;m<structure.length;m++)for(let s=0;s<structure[m].length;s++){
  const [group,ref,min,max]=structure[m][s],f=choose(pool,group,d*(m+1)+s*3+m+attempt*(s+1)+Math.floor(attempt/3),m);
  if(!f)return null;
  // If dairy unavailable, use a confirmed protein; do not imply calcium equivalence.
  const changed=group!==f.grupo,lo=changed?30:min,hi=changed?100:max;
  const oil=f.identidad.startsWith('ACEITE'), lower=oil?3:lo,upper=oil?12:hi;components.push({f,m,lo:lower,hi:upper,g:Math.min(upper,Math.max(lower,oil?7:changed?65:ref))});
 }
 const recalc=()=>totals(components.map(c=>line(c.f,c.g)));
 let t=recalc(),best=score(t,v);
 for(let i=0;i<130&&!acceptable(t,v);i++){
  let improvement=null;
  for(const c of components)for(const step of [-10,10,-5,5]){
   const next=c.g+step;if(next<c.lo||next>c.hi)continue;
   const nt={};for(const k of keys)nt[k]=t[k]+nutrient(c.f,k)*step/100;
   const s=score(nt,v);if(s<best-1e-9&&(!improvement||s<improvement.s))improvement={c,next,nt,s};
  }
  if(!improvement)break;improvement.c.g=improvement.next;t=improvement.nt;best=improvement.s;
 }
 if(!acceptable(t,v))return null;
 const meals=names.map((nombre,i)=>{const foods=components.filter(c=>c.m===i).map(c=>line(c.f,c.g));return {nombre,hora:v.time[i],foods,totals:totals(foods)}});
 return {day:d+1,meals,totals:totals(meals.flatMap(m=>m.foods))};
}
function generate(catalog,v){
 const checks=validate(v);if(!checks.ok)throw Error([...checks.missing,...checks.blocked].join(' · '));
 const pool=catalog.alimentos.filter(f=>v.selected.includes(f.fdc_id)&&compatible(f,v));
 const absent=['proteina_animal','legumbre','cereal_tuberculo','grasa','fruta','verdura'].filter(g=>!pool.some(f=>f.grupo===g));
 if(absent.length)throw Error('Sin alternativas compatibles confirmadas: '+absent.map(g=>groups[g]).join(', ')+'. Revisar con nutrición.');
 const days=[];
 for(let day=0;day<30;day++){
  let entry=null;for(let a=0;a<30&&!entry;a++)entry=buildDay(pool,v,day,a);
  if(!entry)throw Error('Día '+(day+1)+': no se encontraron porciones que cumplan simultáneamente los objetivos dentro de los límites del módulo. Revisa selección y metas con nutrición; no se ha emitido un plan incompleto.');
  days.push(entry);
 }
 const used=new Set(days.flatMap(d=>d.meals.flatMap(m=>m.foods.map(f=>f.fdc_id))));
 const allN=Object.keys(catalog.alimentos[0].nutrientes_por_100g);
 const map=new Map(catalog.alimentos.map(f=>[f.fdc_id,f]));
 const micronutrients=days.map(d=>{const items=d.meals.flatMap(m=>m.foods);const result={};for(const k of allN){const vals=items.map(x=>nutrient(map.get(x.fdc_id),k));result[k]=vals.some(x=>x===null)?null:vals.reduce((s,x,i)=>s+x*items[i].gramos/100,0)}return result});
 const equivalents=[];
 for(const g of Object.keys(groups)){
  const k=g==='proteina_animal'||g==='legumbre'||g==='lacteo'?'proteina_g':g==='grasa'?'energia_kcal':g==='fruta'||g==='cereal_tuberculo'?'carbohidrato_total_g':null;
  if(!k)continue;
  const list=pool.filter(f=>f.grupo===g&&nutrient(f,k)>0);
  const base=list.find(f=>used.has(f.fdc_id))||list[0];if(!base)continue;
  const quantity=nutrient(base,k);
  const options=list.filter(f=>f.identidad!==base.identidad).slice(0,4).map(f=>{const grams=round(quantity/nutrient(f,k)*100,0);return {nombre:f.nombre_es,gramos:grams,kcal:round(nutrient(f,'energia_kcal')*grams/100),proteina:round(nutrient(f,'proteina_g')*grams/100)}});
  if(options.length)equivalents.push({group:groups[g],criterion:k,base:base.nombre_es,options});
 }
 return {version:catalog.version,created:new Date().toISOString(),patient:{name:v.name,birth:v.birth,age:v.age,sex:v.sex,weight:n(v.weight),height:n(v.height),bmi:round(n(v.weight)/(n(v.height)/100)**2)},clinical:{activity:v.activity,history:v.history,allergens:v.allergens,excluded:v.excluded,context:v.context,energy:n(v.energy),proteinMin:n(v.proteinMin),proteinMax:n(v.proteinMax),fiberMin:n(v.fiberMin),fiberMax:n(v.fiberMax),selected:v.selected,allergyMode:v.allergyMode},days,micronutrients,equivalents,sources:catalog.fuentes.map(s=>({id:s.id,label:s.label,release:s.release})),foods:catalog.alimentos.filter(f=>used.has(f.fdc_id)).map(f=>({fdc_id:f.fdc_id,nombre:f.nombre_es,fuente_url:f.fuente_url,estado:f.estado}))};
}
const fmt=x=>round(x,0).toLocaleString('es-EC');
function pdfDefinition(p,logo){
 const txt=(text,style)=>({text:String(text),style});
 const content=[txt('PLAN NUTRICIONAL · 30 DÍAS','title'),{text:'CONDOR MEDICAL · Dr. Elian Serpa',color:'#157B80',margin:[0,0,0,16]}, {table:{widths:['*','*'],body:[
 [{text:'PACIENTE\n'+p.patient.name,fillColor:'#E7F3F2'},{text:'FECHA\n'+new Date(p.created).toLocaleDateString('es-EC'),fillColor:'#E7F3F2'}],
 [{text:'Edad: '+p.patient.age+' años · '+p.patient.sex},{text:'Peso: '+p.patient.weight+' kg · Talla: '+p.patient.height+' cm · IMC: '+p.patient.bmi}]
 ]},layout:'lightHorizontalLines'},txt('Indicaciones','section'),{text:'Mantén una alimentación variada y los horarios acordados. Come despacio; adapta el volumen y la textura según tolerancia, sin reducir la ingesta por tu cuenta. Hidrátate según las indicaciones médicas. En caso de vómitos persistentes, incapacidad para beber o dolor abdominal intenso, busca atención médica. Consulta antes de realizar sustituciones y comprueba ingredientes y alérgenos.'}, {text:'Las kcal son estimaciones. Los pesos corresponden a la parte comestible, en el estado de preparación indicado. Las cantidades de los líquidos están en gramos.',margin:[0,10,0,0]}];
 for(let i=0;i<30;i+=3){
  content.push({text:'DÍAS '+(i+1)+' A '+(i+3),style:'title',pageBreak:'before'});
  for(const day of p.days.slice(i,i+3)){
   content.push({text:'DÍA '+day.day+'   ·   '+fmt(day.totals.energia_kcal)+' kcal',style:'day',margin:[0,8,0,4]});
   const body=day.meals.map((m,idx)=>[{text:m.hora+'\n'+m.nombre,bold:true,color:'#174552',fillColor:idx%2?'#FFFFFF':'#EEF6F5'}, {text:m.foods.map(f=>f.nombre+' — '+f.gramos+' g ('+fmt(f.nutrients.energia_kcal)+' kcal)').join('\n'),fillColor:idx%2?'#FFFFFF':'#EEF6F5'}, {text:fmt(m.totals.energia_kcal)+' kcal',alignment:'right',bold:true,fillColor:idx%2?'#FFFFFF':'#EEF6F5'}]);
   content.push({table:{widths:[71,'*',60],body,dontBreakRows:true},layout:{hLineWidth:()=>.3,vLineWidth:()=>0,hLineColor:()=> '#D4E3E3',paddingTop:()=>4,paddingBottom:()=>4}});
  }
 }
 content.push({text:'EQUIVALENCIAS NUTRICIONALES',style:'title',pageBreak:'before'}, {text:'Estas comparaciones conservan aproximadamente un nutriente, no todos. Usar únicamente tras consultar con el profesional; comprobar siempre ingredientes, alérgenos y preparación.',margin:[0,0,0,8]});
 for(const e of p.equivalents){content.push(txt(e.group+' · referencia: '+e.base+' (100 g)','section'),{text:'Equivalencia por '+({proteina_g:'proteína',energia_kcal:'energía',carbohidrato_total_g:'carbohidratos'}[e.criterion]),fontSize:9},{table:{headerRows:1,widths:['*',56,55,57],body:[['Alimento','Gramos','kcal','Proteína (g)'],...e.options.map(f=>[f.nombre,String(f.gramos),String(f.kcal),String(f.proteina)])]},layout:'lightHorizontalLines',margin:[0,3,0,6]})}
 return {pageSize:'A4',pageMargins:[35,38,35,55],defaultStyle:{font:'Roboto',fontSize:8.5,color:'#17383D',lineHeight:1.06},styles:{title:{fontSize:17,bold:true,color:'#174552',margin:[0,0,0,8]},section:{fontSize:11,bold:true,color:'#157B80',margin:[0,10,0,4]},day:{fontSize:10,bold:true,color:'#157B80'}},content,footer:(page,pages)=>({columns:[{text:'CONDOR MEDICAL',color:'#A4C4C4',fontSize:8,margin:[0,8,0,0]},logo?{image:logo,fit:[112,34],alignment:'center',opacity:.5}:{text:'Dr. Elian Serpa',color:'#A4C4C4',alignment:'center',fontSize:10}, {text:page+' / '+pages,alignment:'right',color:'#617783',fontSize:8,margin:[0,8,0,0]}],margin:[35,7,35,0]})};
}
let cached;
function loadCatalog(){return cached||(cached=fetch('./nutrition-catalog.json',{cache:'no-cache'}).then(r=>{if(!r.ok)throw Error('No se pudo cargar el catálogo');return r.json()}).then(j=>{if(!Array.isArray(j.alimentos)||!j.alimentos.length)throw Error('Catálogo no válido');return j}).catch(e=>{cached=null;throw e}))}
function open(opts){
 const {r,dialog,save,loadSaved,pdf,logo,showBlob}=opts;const d=r.d;
 if(!d.ozempic||r.isNew)return;
 dialog.innerHTML='<h3>Plan nutricional · Ozempic</h3><p>Cargando catálogo…</p><button class="s" data-close>Cerrar</button>';dialog.querySelector('[data-close]').onclick=()=>dialog.close();dialog.showModal();
 (async()=>{
 const catalog=await loadCatalog();if(!dialog.open)return;
 const vit=r.cons?.find(c=>c.signos_vitales?.peso&&c.signos_vitales?.talla),v=vit?.signos_vitales||{};
 const hist=String(r.ant?.alergias||'').trim();const suggestions=suggestAllergies(hist,catalog);const selected=new Set(catalog.alimentos.filter(initial).map(f=>f.fdc_id));let plan=null,approved=false;
 const options=(arr)=>'<option value="">Seleccionar</option>'+arr.map(([x,y])=>'<option value="'+esc(x)+'">'+esc(y)+'</option>').join('');
 const field=(id,label,val='',type='text')=>'<div><label for="'+id+'">'+label+'</label><input id="'+id+'" type="'+type+'" value="'+esc(val)+'" '+(type==='number'?'step="any"':'')+'></div>';
 const check=(id,text)=>'<label class="nut-check"><input id="'+id+'" type="checkbox"> '+text+'</label>';
 const groupBy=Object.keys(groups).filter(g=>g!=='bebida');
 dialog.innerHTML='<div class="nut-head"><h3>Plan nutricional · Ozempic</h3><button class="s" data-close>Cerrar</button></div><p>'+esc([d.nombres,d.apellidos].join(' '))+' · '+(Number.isFinite(age(d.fecha_nacimiento))?age(d.fecha_nacimiento)+' años':'Edad pendiente')+' · '+esc(d.sexo||'Sexo pendiente')+'</p><div class="warn" id="nut-status" role="status" aria-live="polite"></div>'+
 '<h3>1. Datos y valoración</h3><div class="g">'+field('nut-weight','Peso actual (kg)',v.peso||'','number')+field('nut-height','Talla actual (cm)',v.talla||'','number')+'<div><label for="nut-act">Actividad física</label><select id="nut-act">'+options([['sedentaria','Sedentaria'],['ligera','Ligera'],['moderada','Moderada'],['alta','Alta']])+'</select></div><div><label>IMC (automático)</label><output id="nut-bmi">—</output></div></div><small>'+(vit?'Medidas de consulta del '+esc(new Date(vit.fecha).toLocaleDateString('es-EC'))+'. Confirma si están actualizadas.':'No hay consulta con ambas medidas; ingrésalas para esta valoración.')+'</small>'+check('nut-measures','Confirmo medidas actuales')+
 '<label for="nut-screen">Valoración clínica</label><select id="nut-screen">'+options([['standard','Adulto evaluado, sin condición que impida plan estándar'],['special','Embarazo/lactancia, condición compleja, riesgo nutricional o intolerancia importante']])+'</select><small>Revisar comorbilidades, función renal, medicación (insulina/sulfonilureas), síntomas digestivos, hidratación y riesgo nutricional.</small><label for="nut-context">Resumen clínico y preferencias (uso interno)</label><textarea id="nut-context" rows="2"></textarea>'+
 '<h3>2. Alergias e intolerancias</h3><div class="card"><b>Historia registrada:</b> '+esc(hist||'Sin texto registrado (no equivale a ausencia de alergias)')+'</div><p id="nut-suggestions" class="nut-muted"></p><label for="nut-allergy">Estado de alergias alimentarias</label><select id="nut-allergy">'+options([['none','Sin alergias alimentarias conocidas, comprobado'],['yes','Con alergias o exclusiones confirmadas']])+'</select><div id="nut-allergen-list" class="nut-tags">'+Object.entries(alias).map(([k,l])=>'<label class="nut-check"><input type="checkbox" data-allergen="'+k+'"> '+l+'</label>').join('')+'</div><label for="nut-excluded">Excluir identidades específicas (Ctrl/Cmd o selección múltiple)</label><select multiple id="nut-excluded" size="5">'+[...new Map(catalog.alimentos.map(f=>[f.identidad,f.nombre_es]))].sort((a,b)=>a[1].localeCompare(b[1],'es')).map(([id,label])=>'<option value="'+esc(id)+'">'+esc(label)+'</option>').join('')+'</select>'+check('nut-allergy-checked','Concilié el texto de alergias y confirmé ingredientes, derivados, trazas y exclusiones. Las alergias no representadas requieren planificación externa.')+
 '<h3>3. Objetivos nutricionales aprobados</h3><p class="nut-muted">Indica objetivos clínicos establecidos para esta persona. El módulo ajustará gramos a esos objetivos; no prescribe un déficit ni una dosis de semaglutida.</p><div class="g">'+field('nut-energy','Energía aprobada (kcal/día)','','number')+field('nut-pmin','Proteína mínima (g/día)','','number')+field('nut-pmax','Proteína máxima (g/día)','','number')+field('nut-fiber','Fibra mínima (g/día)','','number')+field('nut-fibermax','Fibra máxima (g/día)','','number')+'</div>'+check('nut-targets','Confirmo que los objetivos son suficientes y están individualizados; revisaré carbohidratos, grasas, micronutrientes y tolerancia antes de emitir.')+
 '<h3>4. Alimentos confirmados y horarios</h3><p class="nut-muted">Se proponen alimentos simples. Los genéricos de etiqueta deben confirmarse individualmente; ante alergias, los productos ambiguos se excluyen; confirma explícitamente la etiqueta real de los restantes. Los alimentos locales sin composición confirmada no se usan.</p><div id="nut-foods">'+groupBy.map(g=>'<details><summary>'+groups[g]+'</summary><div class="nut-tags">'+catalog.alimentos.filter(f=>f.grupo===g&&['directo','etiqueta'].includes(f.revision_ingredientes)&&keys.every(k=>nutrient(f,k)!==null)).map(f=>'<label class="nut-check"><input type="checkbox" data-food="'+f.fdc_id+'" '+(selected.has(f.fdc_id)?'checked':'')+'> '+esc(f.nombre_es)+(f.revision_ingredientes==='etiqueta'?' · comprobar etiqueta':'')+'</label>').join('')+'</div></details>').join('')+'</div>'+check('nut-foods-checked','Confirmo que los alimentos seleccionados, preparación y porciones son adecuados y disponibles para este paciente.')+'<div class="g">'+times.map((t,i)=>field('nut-time-'+i,names[i],t,'time')).join('')+'</div><div class="row"><button id="nut-generate" disabled>Generar borrador de 30 días</button></div><div id="nut-review"></div><h3 style="margin-top:16px">Planes emitidos</h3><div id="nut-saved">Cargando…</div>';
 const q=s=>dialog.querySelector(s);
 if(suggestions.allergens.length||suggestions.excluded.length)q('#nut-allergy').value='yes';
 for(const input of dialog.querySelectorAll('[data-allergen]'))input.checked=suggestions.allergens.includes(input.dataset.allergen);
 for(const opt of q('#nut-excluded').options)opt.selected=suggestions.excluded.includes(opt.value);
 q('#nut-suggestions').textContent=(suggestions.allergens.length||suggestions.excluded.length?'Se han preseleccionado coincidencias literales de la historia. Confirma o corrige antes de generar. ':'No se detectaron coincidencias literales; verifica manualmente. ')+(suggestions.unresolved.length?'Texto pendiente de interpretar: '+suggestions.unresolved.join('; '):'');
 q('[data-close]').onclick=()=>dialog.close();
 const read=()=>({saved:!r.isNew,ozempic:!!r.d.ozempic,name:[r.d.nombres,r.d.apellidos].filter(Boolean).join(' ').trim(),birth:r.d.fecha_nacimiento,age:age(r.d.fecha_nacimiento),sex:r.d.sexo,weight:q('#nut-weight').value,height:q('#nut-height').value,activity:q('#nut-act').value,measureConfirmed:q('#nut-measures').checked,screen:q('#nut-screen').value,context:q('#nut-context').value,history:hist,allergyMode:q('#nut-allergy').value,allergens:[...dialog.querySelectorAll('[data-allergen]:checked')].map(x=>x.dataset.allergen),excluded:[...q('#nut-excluded').selectedOptions].map(x=>x.value),allergyChecked:q('#nut-allergy-checked').checked,energy:q('#nut-energy').value,proteinMin:q('#nut-pmin').value,proteinMax:q('#nut-pmax').value,fiberMin:q('#nut-fiber').value,fiberMax:q('#nut-fibermax').value,targetsConfirmed:q('#nut-targets').checked,foodsConfirmed:q('#nut-foods-checked').checked,time:times.map((_,i)=>q('#nut-time-'+i).value),selected:[...dialog.querySelectorAll('[data-food]:checked')].map(x=>Number(x.dataset.food))});
 const refresh=()=>{const val=read(),check=validate(val);const bmi=n(val.weight)/(n(val.height)/100)**2;q('#nut-bmi').textContent=Number.isFinite(bmi)&&bmi>0?round(bmi):'—';
 for(const input of dialog.querySelectorAll('[data-food]')){const food=catalog.alimentos.find(f=>f.fdc_id===Number(input.dataset.food));const ok=compatible(food,val);input.disabled=!ok;if(!ok)input.checked=false;input.parentElement.title=ok?'':'Excluido por alergia, preparación o ingrediente no comprobado'}
 const absent=['proteina_animal','legumbre','cereal_tuberculo','grasa','fruta','verdura'].filter(g=>!catalog.alimentos.some(f=>f.grupo===g&&compatible(f,val)&&dialog.querySelector('[data-food="'+f.fdc_id+'"]')?.checked));if(absent.length)check.blocked.push('Sin alimentos confirmados en: '+absent.map(g=>groups[g]).join(', '));
 const lines=[...check.missing,...check.blocked];q('#nut-status').innerHTML=lines.length?'<b>Para generar el plan, revisa:</b><ul>'+lines.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ul>':'<b>Datos completos. Puedes generar el borrador.</b>';q('#nut-generate').disabled=!!lines.length;
 };
 dialog.oninput=e=>{if(e.target.closest('#nut-review')||e.target.closest('#nut-saved'))return;plan=null;approved=false;q('#nut-review').innerHTML='';if(e.target.matches('[data-food]'))q('#nut-foods-checked').checked=false;if(e.target.matches('[data-allergen],#nut-excluded,#nut-allergy')){q('#nut-allergy-checked').checked=false;q('#nut-foods-checked').checked=false}if(e.target.matches('#nut-weight,#nut-height'))q('#nut-measures').checked=false;if(e.target.matches('#nut-energy,#nut-pmin,#nut-pmax,#nut-fiber,#nut-fibermax'))q('#nut-targets').checked=false;refresh()};
 const display=async p=>{const maker=await pdf(),lg=await logo(),blob=await maker.createPdf(pdfDefinition(p,lg)).getBlob();showBlob(blob)};
 const saved=async()=>{try{const list=await loadSaved();if(!dialog.open)return;q('#nut-saved').innerHTML=list.length?list.map((x,i)=>'<div class="card"><b>'+esc(new Date(x.created_at).toLocaleString('es-EC'))+'</b> <button class="s" data-saved="'+i+'">Abrir PDF emitido</button></div>').join(''):'<p class="nut-muted">Aún no hay planes emitidos.</p>';q('#nut-saved').onclick=async e=>{const ix=e.target.dataset.saved;if(ix==null)return;try{await display(list[Number(ix)].plan)}catch(err){alert(err.message)}}}catch(e){q('#nut-saved').textContent='No se pudo consultar el historial de planes: '+e.message}};
 q('#nut-generate').onclick=()=>{try{plan=generate(catalog,read());approved=false;const min=k=>round(Math.min(...plan.days.map(d=>d.totals[k]))),max=k=>round(Math.max(...plan.days.map(d=>d.totals[k])));const missingN=Object.keys(plan.micronutrients[0]).filter(k=>plan.micronutrients.some(d=>d[k]===null));q('#nut-review').innerHTML='<div class="card"><h3>Revisión clínica del borrador</h3><p>Energía: '+min('energia_kcal')+'–'+max('energia_kcal')+' kcal/día · Proteína: '+min('proteina_g')+'–'+max('proteina_g')+' g/día · Fibra: '+min('fibra_g')+'–'+max('fibra_g')+' g/día</p><p>Carbohidratos: '+min('carbohidrato_total_g')+'–'+max('carbohidrato_total_g')+' g · Grasas: '+min('grasa_g')+'–'+max('grasa_g')+' g/día</p><p class="warn">La suficiencia de micronutrientes y preferencias no se certifica automáticamente. Datos incompletos en: '+esc(missingN.join(', ')||'ninguno de los campos de referencia')+'. Verifica las sustituciones y corrige las metas si procede.</p><details><summary>Totales diarios de nutrientes</summary><div class="nut-scroll"><table><thead><tr><th>Día</th>'+Object.keys(plan.micronutrients[0]).map(k=>'<th>'+esc(k)+'</th>').join('')+'</tr></thead><tbody>'+plan.micronutrients.map((x,i)=>'<tr><td>'+(i+1)+'</td>'+Object.values(x).map(y=>'<td>'+(y===null?'N/D':round(y,2))+'</td>').join('')+'</tr>').join('')+'</tbody></table></div></details><details open><summary>Menú completo (30 días)</summary>'+plan.days.map(d=>'<details><summary>Día '+d.day+' · '+fmt(d.totals.energia_kcal)+' kcal</summary>'+d.meals.map(m=>'<p><b>'+esc(m.hora+' '+m.nombre)+'</b><br>'+m.foods.map(f=>esc(f.nombre)+' · '+f.gramos+' g · '+fmt(f.nutrients.energia_kcal)+' kcal').join('<br>')+'</p>').join('')+'</details>').join('')+'</details>'+check('nut-approve','He revisado los 30 días, alergias, adecuación nutricional, volumen y tolerancia. Apruebo la emisión.')+'<button id="nut-issue" disabled>Guardar y abrir PDF</button><p id="nut-issue-status" role="status"></p></div>';q('#nut-approve').onchange=e=>{approved=e.target.checked;q('#nut-issue').disabled=!approved};q('#nut-issue').onclick=async()=>{if(!approved||!plan)return;const btn=q('#nut-issue');btn.disabled=true;try{const p=plan;await save(p);btn.textContent='Plan guardado';q('#nut-issue-status').textContent='Plan guardado en la historia. Puedes volver a abrirlo desde el historial.';await saved();await display(p)}catch(e){q('#nut-issue-status').textContent='No se pudo completar: '+e.message;if(btn.textContent!=='Plan guardado')btn.disabled=false}}}catch(e){q('#nut-review').innerHTML='<div class="warn" role="alert">'+esc(e.message)+'</div>'}};
 refresh();saved();
 })().catch(e=>{if(dialog.open)dialog.innerHTML='<p class="warn">'+esc(e.message)+'</p><button class="s" data-close>Cerrar</button>';if(dialog.querySelector('[data-close]'))dialog.querySelector('[data-close]').onclick=()=>dialog.close()});
}
const api={suggestAllergies,validate,compatible,generate,pdfDefinition,initial,age,open};
if(typeof module!=='undefined'&&module.exports)module.exports=api;
global.CondorNutrition=api;
})(typeof window!=='undefined'?window:globalThis);
