/* Calcula únicamente cantidades de dispensación a partir de una pauta explícita. */
(function(global){
'use strict';
const norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim().replace(/\s+/g,' ');
const units={tableta:'tabletas',tabletas:'tabletas',pastilla:'tabletas',pastillas:'tabletas',comprimido:'comprimidos',comprimidos:'comprimidos',capsula:'cápsulas',capsulas:'cápsulas',sobre:'sobres',sobres:'sobres',supositorio:'supositorios',supositorios:'supositorios',ampolla:'ampollas',ampollas:'ampollas',frasco:'frascos',frascos:'frascos',tubo:'tubos',tubos:'tubos',caja:'cajas',cajas:'cajas',unidad:'unidades',unidades:'unidades',inhalador:'inhaladores',inhaladores:'inhaladores',ml:'mL',g:'g'};
const number=s=>{const p=s.replace(',','.').split('/');return p.length===2?Number(p[0])/Number(p[1]):Number(p[0])};
const parse=s=>{const m=norm(s).match(/^(\d+(?:[.,]\d+|\/\d+)?)\s*([a-z]+)$/);if(!m||!Object.hasOwn(units,m[2]))return null;const n=number(m[1]);return Number.isFinite(n)&&n>0?{n,unit:units[m[2]]}:null};
const fail=reason=>({ok:false,reason});
// Descompone la presentación registrada; no infiere la dosis clínica ni el tamaño del envase.
function specification(row){
 const raw=String(row.presentacion||'').trim(),p=norm(raw),saved=row.especificaciones;if(saved?.presentacion_original===raw)return {forma:saved.forma||'',concentracion:saved.concentracion||'',via:saved.via||'',unidad:saved.unidad||'',envase:saved.envase||''};const formPatterns=[[/\btabletas?\b/,'Tableta','Oral','tabletas'],[/\bcomprimidos?\b/,'Comprimido','Oral','comprimidos'],[/\bcapsulas?\b/,'Cápsula','Oral','cápsulas'],[/\bsolido oral(?: de liberacion prolongada)?\b/,'Sólido oral','Oral','unidades'],[/\bpolvo oral\b/,'Polvo oral','Oral',''],[/\bliquido oral\b/,'Líquido oral','Oral',''],[/\bjarabe\b/,'Jarabe','Oral',''],[/\bsuspension\b/,'Suspensión','',''],[/\bcrema\b/,'Crema','',''],[/\bunguento\b/,'Ungüento','',''],[/\bampollas?\b/,'Ampolla','',''],[/\binhalador\b/,'Inhalador','Inhalatoria',''],[/\bliquido nasal\b/,'Líquido nasal','Nasal',''],[/\bsistema intrauterino\b/,'Sistema intrauterino','Intrauterina',''],[/\bsobres?\b/,'Sobre','','']];
 const hit=formPatterns.find(([re])=>re.test(p));
 const form=hit?(p.includes('liberacion prolongada')?'Sólido oral de liberación prolongada':hit[1]):'';
 const strength=(raw.match(/^(.*?)(?=\s*,?\s*(?:tabletas?|comprimidos?|c[aá]psulas?|s[oó]lido oral|polvo oral|l[ií]quido oral|jarabe|suspensi[oó]n|crema|ung[uü]ento|ampollas?|inhalador|l[ií]quido nasal|sistema intrauterino|sobres?)\b|$)/i)?.[1]||'').trim().replace(/,$/,'');
 const concentration=/\d/.test(strength)?strength:(String(row.principio_activo||'').match(/\b\d+(?:[.,]\d+)?\s*%/)?.[0]||'');
 return {forma:form,concentracion:concentration,via:hit?.[2]||'',unidad:hit?.[3]||'',envase:''};
}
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
function quantity(m){
 const auto=automatic(m);
 if(!String(m.cantidad_manual||'').trim())return auto;
 const manual=parse(m.cantidad_manual);
 if(!manual||!Number.isInteger(manual.n)||['g','mL'].includes(manual.unit))return fail('Cantidad manual: número entero y unidad de dispensación (p. ej. 2 frascos).');
 if(auto.ok&&manual.unit===auto.unit&&manual.n<auto.n)return fail('La cantidad manual es menor que la necesaria según la pauta.');
 return {...result(manual.n,manual.unit,'Cantidad manual confirmada por el prescriptor'+(auto.ok?' · cálculo de referencia: '+auto.n+' '+auto.unit:'')),manual:true};
}
const singular={'tabletas':'tableta','comprimidos':'comprimido','cápsulas':'cápsula','sobres':'sobre','supositorios':'supositorio','ampollas':'ampolla','frascos':'frasco','tubos':'tubo','cajas':'caja','unidades':'unidad','inhaladores':'inhalador'};
function label(q,words){const u=q.n===1?singular[q.unit]||q.unit:q.unit;let w=words(q.n);const fem=['tabletas','cápsulas','ampollas','cajas','unidades'].includes(q.unit);w=fem?w.replace(/veintiuno$/,'veintiuna').replace(/uno$/,'una').replace(/(dosc|tresc|cuatroc|quin|seisc|setec|ochoc|novec)ientos/g,'$1ientas'):w.replace(/veintiuno$/,'veintiún').replace(/uno$/,'un');return q.n+' ('+w+') '+u}
const api={quantity,label,specification};if(typeof module!=='undefined'&&module.exports)module.exports=api;global.CondorPrescription=api;
})(typeof window!=='undefined'?window:globalThis);
