/* Calcula únicamente cantidades de dispensación a partir de una pauta explícita. */
(function(global){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const units={tableta:'tabletas',tabletas:'tabletas',pastilla:'tabletas',pastillas:'tabletas',comprimido:'comprimidos',comprimidos:'comprimidos',capsula:'cápsulas',capsulas:'cápsulas',sobre:'sobres',sobres:'sobres',supositorio:'supositorios',supositorios:'supositorios',ampolla:'ampollas',ampollas:'ampollas',frasco:'frascos',frascos:'frascos',tubo:'tubos',tubos:'tubos',caja:'cajas',cajas:'cajas',unidad:'unidades',unidades:'unidades',inhalador:'inhaladores',inhaladores:'inhaladores',puff:'puffs',puffs:'puffs',puf:'puffs',pufs:'puffs',pulverizacion:'puffs',pulverizaciones:'puffs',inhalacion:'puffs',inhalaciones:'puffs',ml:'mL',g:'g'};
const number=s=>{const p=s.replace(',','.').split('/');return p.length===2?Number(p[0])/Number(p[1]):Number(p[0])};
const parse=s=>{const m=norm(s).match(/^(\d+(?:[.,]\d+|\/\d+)?)\s*([a-z]+)$/);if(!m||!Object.hasOwn(units,m[2]))return null;const n=number(m[1]);return Number.isFinite(n)&&n>0?{n,unit:units[m[2]]}:null};
const fail=reason=>({ok:false,reason});
// Descompone la presentación registrada; no infiere la dosis clínica ni el tamaño del envase.
function specification(row){
 const raw=String(row.presentacion||'').trim(),p=norm(raw),saved=row.especificaciones;
 const capacity=p.match(/\b(\d+)\s*(?:puffs?|pufs?|inhalaciones|pulsaciones|dosis)\b/),per=p.match(/\b(\d+(?:[.,]\d+)?)\s*ml\s*(?:\/|por)\s*(?:puff|puf|pulsacion|pulverizacion|inhalacion)\b/),pack=p.match(/\b(?:frasco|envase|tubo)\s*(?:de|x)?\s*(\d+(?:[.,]\d+)?)\s*(ml|g)\b/);
 const metered=capacity&&/inhal|spray|nasal|aerosol|puff|pulsacion/.test(p)?capacity[1]:'',vol=per?per[1]:'',size=pack?pack[1]+' '+pack[2]:'';
if(saved?.presentacion_original===raw)return {forma:saved.forma||'',concentracion:saved.concentracion||'',via:saved.via||'',unidad:saved.unidad||'',envase:saved.envase||size,puffs_envase:saved.puffs_envase||metered,ml_por_puff:saved.ml_por_puff||vol};const formPatterns=[[/\btabletas?\b/,'Tableta','Oral','tabletas'],[/\bcomprimidos?\b/,'Comprimido','Oral','comprimidos'],[/\bcapsulas?\b/,'Cápsula','Oral','cápsulas'],[/\bsolido oral(?: de liberacion prolongada)?\b/,'Sólido oral','Oral','unidades'],[/\bpolvo oral\b/,'Polvo oral','Oral',''],[/\bliquido oral\b/,'Líquido oral','Oral',''],[/\bjarabe\b/,'Jarabe','Oral',''],[/\bsuspension\b/,'Suspensión','',''],[/\bcrema\b/,'Crema','',''],[/\bunguento\b/,'Ungüento','',''],[/\bampollas?\b/,'Ampolla','',''],[/\binhalador\b/,'Inhalador','Inhalatoria',''],[/\bliquido nasal\b/,'Líquido nasal','Nasal',''],[/\bsistema intrauterino\b/,'Sistema intrauterino','Intrauterina',''],[/\bsobres?\b/,'Sobre','','']];
 const hit=formPatterns.find(([re])=>re.test(p));
 const form=hit?(p.includes('liberacion prolongada')?'Sólido oral de liberación prolongada':hit[1]):'';
 const strength=(raw.match(/^(.*?)(?=\s*,?\s*(?:tabletas?|comprimidos?|c[aá]psulas?|s[oó]lido oral|polvo oral|l[ií]quido oral|jarabe|suspensi[oó]n|crema|ung[uü]ento|ampollas?|inhalador|l[ií]quido nasal|sistema intrauterino|sobres?)\b|$)/i)?.[1]||'').trim().replace(/,$/,'');
 const concentration=/\d/.test(strength)?strength:(String(row.principio_activo||'').match(/\b\d+(?:[.,]\d+)?\s*%/)?.[0]||'');
 return {forma:form,concentracion:concentration,via:hit?.[2]||'',unidad:hit?.[3]||'',envase:size,puffs_envase:metered,ml_por_puff:vol};
}
function isMarimer(m){return /^marimer(?:\s|$)/.test(norm(m.medicamento))&&!/baby|hiperton|monodosis|ampolla/.test(norm(m.medicamento))&&(/liquido nasal|isoton|spray nasal/.test(norm(m.medicamento))||norm(m.medicamento)==='marimer')&&(!m.principio_activo||/0[.,]9\s*%|isoton/.test(norm(m.principio_activo)))}
function applyCatalog(m,row){
 const spec=specification(row);
 const mar=isMarimer({...m,principio_activo:row.principio_activo||m.principio_activo});
 return {...m,principio_activo:row.principio_activo||m.principio_activo||'',forma:spec.forma||m.forma||'',concentracion:spec.concentracion||m.concentracion||'',unidad_forma:spec.unidad||m.unidad_forma||'',via:m.via||spec.via||'',envase:m.envase||spec.envase||(mar?'100 mL':''),puffs_envase:m.puffs_envase||spec.puffs_envase||'',ml_por_puff:m.ml_por_puff||spec.ml_por_puff||''};
}
function prepare(input){
 const m={...input};const raw=String(m.medicamento||'');
 // A legacy label retains its actual presentation; never guess an unlabelled strength.
 if(!m.unidad_forma||!m.concentracion||!m.forma){
  const tail=raw.match(/\d.*$/)?.[0];
  if(tail){const spec=specification({presentacion:tail});m.forma=m.forma||spec.forma;m.concentracion=m.concentracion||spec.concentracion;m.unidad_forma=m.unidad_forma||spec.unidad;m.via=m.via||spec.via;}
 }
 if(isMarimer(m)){m.via=m.via||'Nasal';m.envase=m.envase||'100 mL';}
 const clinicalText=x=>norm(x).replace(/\bc\s*\/\s*(?=\d)/g,'cada ').replace(/\b(\d+(?:[.,]\d+|\/\d+)?)\s*(?:tab|tabs)\.?(?=\s|$|[;,])/g,'$1 tabletas').replace(/\b(\d+(?:[.,]\d+|\/\d+)?)\s*(?:cap|caps)\.?(?=\s|$|[;,])/g,'$1 capsulas');const f=clinicalText(m.frecuencia),d=clinicalText(m.duracion),i=clinicalText(m.indicaciones),explicit=clinicalText(m.dosis);if(explicit)m.dosis=explicit;
 // Extract only an unambiguous, fixed schedule from the clinician's text.
 const text=[f,d,i].filter(Boolean).join(' ');
 const tricky=/\b(?:si|segun|prn|rescate|altern[ao]|a demanda|hasta|aumentar|disminuir|luego|inicialmente|maximo|titulacion)\b/.test(text);
 if(tricky&&!m.cantidad_manual)return {...m,frecuencia:'Pauta variable'};
 const fs=[...text.matchAll(/\bcada\s+(\d+)\s*(?:horas?|h)\b/g)].map(x=>'cada '+x[1]+' horas');
 const ds=[...text.matchAll(/\b(?:por|durante|x)\s*(\d+)\s*(dias?|semanas?|horas?|d)\b/g)].map(x=>x[1]+' '+(x[2]==='d'?'dias':x[2]));
 if(!/^cada \d+ horas?$|^(?:una|dos|tres|cuatro|[1-9]) (?:vez|veces) al dia$|^dosis unica$/.test(f)){
  if(new Set(fs).size===1)m.frecuencia=fs[0];
  else if(!f&&/\bdosis unica\b/.test(text))m.frecuencia='dosis única';
  else if(!f){const times=[...text.matchAll(/\b(una|dos|tres|cuatro|[1-9]) (?:vez|veces) al dia\b/g)].map(x=>x[0]);if(new Set(times).size===1)m.frecuencia=times[0];}
 }
 if(new Set(fs).size>1||new Set(ds).size>1||(/^\d+ (?:dia|dias|semana|semanas|hora|horas)$/.test(d)&&ds.length&&!ds.includes(d)))return {...m,frecuencia:'Pauta variable'};
 if(!/^\d+ (?:dia|dias|semana|semanas|hora|horas)$/.test(d)){
  const simple=d.match(/^\s*(\d+)\s*(d|dias?|sem|semanas?|h|horas?)?$/);
  if(simple)m.duracion=simple[1]+' '+({d:'días',sem:'semanas',h:'horas'}[simple[2]]||simple[2]||'días');
  else if(new Set(ds).size===1)m.duracion=ds[0];
 }
 if(!explicit){
  const doseText=[f,i].join('; ');const doses=[...doseText.matchAll(/(?:^|;\s*|\b(?:tomar|tome|administrar|aplicar)\s+)(\d+(?:[.,]\d+|\/\d+)?)\s*(tabletas?|pastillas?|comprimidos?|capsulas?|sobres?|puffs?|pufs?|pulverizaciones?|inhalaciones?|ml|mg|mcg|g)\b/g)].map(x=>x[1]+' '+x[2]);
  // A number immediately before “cada” is a dose only for a known discrete form.
  const discrete=['tabletas','comprimidos','cápsulas','unidades'].includes(m.unidad_forma);
  if(discrete){for(const x of doseText.matchAll(/(?:^|;\s*|\b(?:tomar|tome|administrar)\s+)(\d+(?:[.,]\d+|\/\d+)?)\s+cada\s+\d+/g))doses.push(x[1]+' '+m.unidad_forma);}
  if(new Set(doses).size===1)m.dosis=doses[0];
 }else if(/^\d+(?:[.,]\d+|\/\d+)?$/.test(explicit)&&['tabletas','comprimidos','cápsulas','unidades'].includes(m.unidad_forma))m.dosis=explicit+' '+m.unidad_forma;
 const bilateral=norm(m.dosis).match(/^(\d+)\s*(?:puffs?|pufs?|pulverizaciones?)\s*(?:en|por)?\s*cada fosa(?: nasal)?$/);
 if(bilateral)m.dosis=Number(bilateral[1])*2+' puffs';
 if(/(?:cada|por) fosa/.test(i)&&!bilateral&&/puffs?|pufs?|pulveriz/.test(norm(m.dosis)))m.dosis='';
 return m;
}
function defaultDose(input){const m=prepare(input);return !m.dosis&&['tabletas','comprimidos','cápsulas','unidades'].includes(m.unidad_forma)?'1 '+({tabletas:'tableta',comprimidos:'comprimido','cápsulas':'cápsula',unidades:'unidad'}[m.unidad_forma]):''}
function doseFromStrength(m){
 const a=norm(m.dosis).match(/^(\d+(?:[.,]\d+)?)\s*(mcg|mg|g)$/),b=norm(m.concentracion).match(/^(\d+(?:[.,]\d+)?)\s*(mcg|mg|g)$/);
 const unit=String(m.unidad_forma||'');
 const liquid=norm(m.concentracion).match(/^(\d+(?:[.,]\d+)?)\s*(mcg|mg|g)\s*\/\s*(\d+(?:[.,]\d+)?)?\s*ml$/);
 if(a&&liquid&&norm(m.via)==='oral'&&/jarabe|liquido oral|suspension|polvo oral/.test(norm(m.forma))){
  const mg=(x,u)=>number(x)*({mcg:.001,mg:1,g:1000}[u]);const v=mg(a[1],a[2])*number(liquid[3]||'1')/mg(liquid[1],liquid[2]);if(Number.isFinite(v)&&v>0)return {n:v,unit:'mL'};
 }
 if(!a||!b||!['tabletas','comprimidos','cápsulas','unidades'].includes(unit))return null;
 const mg=(x,u)=>number(x)*({mcg:.001,mg:1,g:1000}[u]);
 const ratio=mg(a[1],a[2])/mg(b[1],b[2]);
 return Number.isInteger(ratio)&&ratio>=1?{n:ratio,unit}:null;
}
function automatic(m){
 const converted=doseFromStrength(m);if(!converted&&['tabletas','comprimidos','cápsulas','unidades'].includes(m.unidad_forma)&&/^\d+(?:[.,]\d+)?\s*(?:mcg|mg|g)$/i.test(String(m.dosis||'').trim()))return fail('La dosis no corresponde a unidades enteras de la concentración registrada. Expresa la cantidad por toma en unidades o confirma manualmente.');const dose=converted||parse(m.dosis),f=norm(m.frecuencia),d=norm(m.duracion);
 if(!dose)return fail('Indica la dosis por toma con unidad, p. ej. 1 tableta o 5 mL.');
 let count;
 if(f==='dosis unica')count=1;
 else{
  const h=f.match(/^cada (\d+) horas?$/),day=f.match(/^(una|dos|tres|cuatro|[1-9]) (?:vez|veces) al dia$/);
  const rate=h?24/Number(h[1]):day?({una:1,dos:2,tres:3,cuatro:4}[day[1]]||Number(day[1])):0;
  if(!Number.isInteger(rate)||rate<=0)return fail('Frecuencia no fija: confirma cantidad de dispensación manual.');
  const t=d.match(/^(\d+) (dia|dias|semana|semanas|hora|horas)$/);
  if(!t)return fail('Indica duración exacta en días, semanas u horas.');
  const days=Number(t[1])*(t[2].startsWith('semana')?7:t[2].startsWith('hora')?1/24:1);
  count=days*rate;if(!Number.isInteger(count)||count<1)return fail('La duración no coincide con un número entero de tomas; confirma manualmente.');
 }
 const total=dose.n*count;
 if(!Number.isFinite(total)||total<=0)return fail('Cantidad no válida.');
 const packageSize=String(m.envase||'').trim();
 if(dose.unit==='puffs'){
  if(!Number.isInteger(dose.n)||!Number.isInteger(total))return fail('Indica pulsaciones enteras por toma.');
  const capacity=Number(String(m.puffs_envase||'').trim()),per=Number(String(m.ml_por_puff||'').replace(',','.')),pack=parse(packageSize);
  const device=/inhalatoria|inhalador/.test(norm(m.via+' '+m.forma))?'inhaladores':'frascos';
  if(Number.isInteger(capacity)&&capacity>0)return result(Math.ceil(total/capacity),device,total+' pulsaciones · '+capacity+' por envase (verificar presentación)');
  if(Number.isFinite(per)&&per>0&&pack?.unit==='mL')return result(Math.ceil(total*per/pack.n-1e-10),device,total+' pulsaciones · '+Number((total*per).toFixed(4))+' mL');
  return fail('No consta capacidad dosificada ni volumen por pulsación. Verifica el envase o confirma la cantidad.');
 }
 if(dose.unit==='mL'||dose.unit==='g'){
  const pack=parse(packageSize);
  if(!pack||pack.unit!==dose.unit)return fail('Indica contenido real del envase en la misma unidad (mL o g).');
  return result(Math.ceil(total/pack.n-1e-10),dose.unit==='mL'?'frascos':'tubos',(converted?Number(dose.n.toFixed(6))+' '+dose.unit+' por toma · ':'')+Number(total.toFixed(6))+' '+dose.unit+' en total · '+pack.n+' '+pack.unit+'/envase');
 }
 if(packageSize)return fail('Para dosis en unidades, deja el envase vacío o confirma la cantidad manualmente.');
 if(!['tabletas','comprimidos','cápsulas','sobres','supositorios','ampollas','unidades'].includes(dose.unit))return fail('Presentación no calculable automáticamente; confirma cantidad manual.');
 return result(Math.ceil(total-1e-10),dose.unit,total+' '+dose.unit+' de consumo total');
}
function result(n,unit,detail){return Number.isSafeInteger(n)&&n>0&&n<1000000?{ok:true,n,unit,detail}:fail('Cantidad fuera del intervalo admitido; revisa los datos.')}
function quantity(input){
 const m=prepare(input),auto=automatic(m);
 if(!String(m.cantidad_manual||'').trim()&&isMarimer(m)&&!auto.ok)return {...result(1,'frascos','1 frasco comercial (cantidad inicial indicada por el prescriptor; no estima pulverizaciones)'),commercial:true};
 if(!String(m.cantidad_manual||'').trim())return auto;
 const manual=parse(m.cantidad_manual);
 if(!manual||!Number.isInteger(manual.n)||['g','mL','puffs'].includes(manual.unit))return fail('Cantidad manual: número entero y unidad de dispensación (p. ej. 2 frascos).');
 const under=auto.ok&&manual.unit===auto.unit&&manual.n<auto.n;
 return {...result(manual.n,manual.unit,'Cantidad manual confirmada por el prescriptor'+(auto.ok?' · cálculo de referencia: '+auto.n+' '+auto.unit:'')),manual:true,under};
}
function suggestQuantity(input){const m=prepare(input);if(m.dosis||!['tabletas','comprimidos','cápsulas','unidades'].includes(m.unidad_forma))return null;const q=automatic({...m,dosis:'1 '+m.unidad_forma});return q.ok?q:null}
const singular={'tabletas':'tableta','comprimidos':'comprimido','cápsulas':'cápsula','sobres':'sobre','supositorios':'supositorio','ampollas':'ampolla','frascos':'frasco','tubos':'tubo','cajas':'caja','unidades':'unidad','inhaladores':'inhalador'};
function label(q,words){const u=q.n===1?singular[q.unit]||q.unit:q.unit;let w=words(q.n);const fem=['tabletas','cápsulas','ampollas','cajas','unidades'].includes(q.unit);w=fem?w.replace(/veintiuno$/,'veintiuna').replace(/uno$/,'una').replace(/(dosc|tresc|cuatroc|quin|seisc|setec|ochoc|novec)ientos/g,'$1ientas'):w.replace(/veintiuno$/,'veintiún').replace(/uno$/,'un');return q.n+' ('+w+') '+u}
const api={quantity,label,specification,applyCatalog,prepare,suggestQuantity,defaultDose};if(typeof module!=='undefined'&&module.exports)module.exports=api;global.CondorPrescription=api;
})(typeof window!=='undefined'?window:globalThis);
