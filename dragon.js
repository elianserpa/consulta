const SerpaDragon=(()=>{
 const marker='Asistente · Dragoncito',wa='https://wa.me/message/EIVC7MHKZDDBK1';
 const defaults=(en=false)=>({
   name:'',seconds:3,frequency:'always',flight:true,motion:true,greet:true,
   morning:en?'Good morning':'Buenos días',afternoon:en?'Good afternoon':'Buenas tardes',night:en?'Good evening':'Buenas noches',
   message:en?'Can I help you find something?':'¿Te ayudo a buscar algo?',
   buttons:[
     {label:en?'Book a visit':'Agendar cita',url:wa},
     {label:en?'Prices':'Consultar precios',url:'#telemedicina'},
     {label:en?'Health guides':'Buscar guías',url:'#guias'},
     {label:en?'Meet the doctor':'Conocer al médico',url:'#consulta'}
   ],
   rules:[{words:'contacto, contactar, contactarme, contactarlos, contactar al doctor, llamar, cita, citas, turnos, turno, agendar, agenda, agendamiento, agendarme, reservar, reserva, whatsapp, whats app, teléfono, escribir, teleconsulta, consultar, contact, booking, book, appointment, phone, schedule',
    reply:en?'You can arrange your appointment directly on WhatsApp.':'Puedes coordinar tu cita directamente por WhatsApp.',
    label:en?'Book on WhatsApp':'Agendar por WhatsApp',url:wa}]
 });
 const safe=u=>{if(typeof u!=='string'||/[\s\\]/.test(u))return false;if(/^#[a-zA-Z0-9_-]+$/.test(u))return true;try{const a=new URL(u);return a.protocol==='https:'&&!a.username&&!a.password}catch{return false}};
 function read(data,en=false){
   try{
     const c=JSON.parse(data);
     if(!Array.isArray(c.rules)||!Array.isArray(c.buttons)||!Number.isFinite(c.seconds))throw Error();
     return {...defaults(en),...c,rules:c.rules.filter(r=>safe(r.url)),buttons:c.buttons.filter(b=>safe(b.url))};
   }catch{return defaults(en)}
 }
 const normalize=s=>String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
 function match(c,input){
   const q=' '+normalize(input)+' ';
   let result=null,size=0;
   for(const r of c.rules)for(const term of r.words.split(/[,;\n]+/)){
     const key=normalize(term);
     if(key.length>size&&q.includes(' '+key+' ')){result=r;size=key.length}
   }
   return result;
 }
 function greeting(c,hour=new Date().getHours()){
   const salutation=c.greet?(hour<6||hour>=19?c.night:hour<12?c.morning:c.afternoon):'';
   return [salutation,c.name].filter(Boolean).join(' · ');
 }
 function link(item,preview=false,en=false){
   const a=document.createElement('a');a.textContent=item.label;
   if(!safe(item.url))return a;
   if(item.url.startsWith('#')&&!preview){
     a.href=item.url;
     a.onclick=()=>{document.querySelector('.finder[open]')?.close();document.querySelector('.search-helper')?.setAttribute('hidden','');const target=document.getElementById(item.url.slice(1));if(target?.matches('details'))target.open=true};
   }else{
     a.href=item.url.startsWith('#')?'/consulta/'+(en?'en/':'')+item.url:item.url;
     a.target='_blank';a.rel='noopener noreferrer';
   }
   return a;
 }
 function response(parent,rule,preview=false,en=false){
   if(rule.reply){
     const p=document.createElement('p');p.className='dragon-reply';p.textContent=rule.reply;parent.append(p);
   }
   const a=link(rule,preview,en);a.className='find-book';parent.append(a);
 }
 function draw(parent,c,open,hide,preview=false,en=false,hour){
   parent.replaceChildren();
   parent.className='search-helper'+(preview?' sample':'')+(c.flight?' fly':'')+(c.motion?' wave':'');
   const make=(tag,cls,text)=>{const el=document.createElement(tag);el.className=cls;if(text)el.textContent=text;return el};
   const mascot=make('button','little-dragon');mascot.type='button';mascot.innerHTML=art;mascot.onclick=open;
   mascot.setAttribute('aria-label',en?'Search':'Buscar');
   const ask=make('button','ask-search');ask.type='button';ask.onclick=open;
   const greet=greeting(c,hour);if(greet)ask.append(make('small','',greet));
   ask.append(make('span','',c.message));
   const dismiss=make('button','dismiss-dragon','×');dismiss.type='button';dismiss.setAttribute('aria-label',en?'Close':'Cerrar');dismiss.onclick=hide;
   const links=make('div','dragon-links');
   for(const item of c.buttons)links.append(link(item,preview,en));
   parent.append(mascot,ask,dismiss);
   if(links.childElementCount)parent.append(links);
 }
 function allowed(c,date=new Date()){
   const day=[date.getFullYear(),date.getMonth(),date.getDate()].join('-');
   try{
     if(c.frequency==='session')return !sessionStorage.getItem('serpa-dragon-25');
     if(c.frequency==='daily')return localStorage.getItem('serpa-dragon-day')!==day;
   }catch{}
   return c.frequency!=='off';
 }
 function remember(c,date=new Date()){
   try{
     if(c.frequency==='session')sessionStorage.setItem('serpa-dragon-25','1');
     if(c.frequency==='daily')localStorage.setItem('serpa-dragon-day',[date.getFullYear(),date.getMonth(),date.getDate()].join('-'));
   }catch{}
 }
 const art=`<svg aria-hidden="true" viewBox="0 0 104 108" fill="none" stroke="#14524f" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round">
      <ellipse cx="50" cy="99" rx="40" ry="5" fill="#114a4522" stroke="none"/>
      <path d="M45 89Q17 105 5 79Q4 72 10 77Q25 87 33 72" fill="#43b6a4"/>
      <path class="dragon-wing" d="M36 73Q21 46 6 53L9 74Q18 66 31 85Z" fill="#9ee6d6"/><path d="M13 58L26 73"/>
      <path d="M41 52Q22 75 31 92Q51 103 72 91Q81 73 65 54" fill="#48bba9"/>
      <ellipse cx="54" cy="79" rx="14" ry="16" fill="#fff2ce"/>
      <path d="M32 91q-8 9 3 9h10q6-6-6-10m24 2q-7 8 3 8h10q4-9-8-10" fill="#62c9b7"/>
      <g class="dragon-head">
      <path d="M30 27Q16 8 24 5L43 21M63 20L80 5Q86 12 76 29" fill="#f0c16a"/>
      <path d="M31 26Q3 14 13 37L24 46M78 23Q103 15 91 37L80 44" fill="#72d4bc"/>
      <path d="M24 47Q14 17 49 15Q87 9 85 45Q91 66 54 66Q25 65 24 47" fill="#65d5bf"/>
      <path d="M45 18L51 6L58 16" fill="#f0c16a"/>
      <ellipse cx="56" cy="53" rx="24" ry="12" fill="#e2faec" stroke="none"/>
      <g class="dragon-eyes" fill="#123f41" stroke="none"><ellipse cx="39" cy="37" rx="5" ry="7"/><ellipse cx="71" cy="36" rx="5" ry="7"/><circle cx="40" cy="34" r="2" fill="white"/><circle cx="72" cy="33" r="2" fill="white"/></g>
      <path d="M51 54Q57 60 64 53M50 48h1m12 0h1"/><path d="M29 46h5m43-1h4" stroke="#f09b80" stroke-width="4"/></g>
      <path d="M34 69q-5 17 9 12l5-5q-2-6-10-5" fill="#64d2bb"/>
      <g class="dragon-wave"><path d="M68 75Q80 86 93 66Q98 56 89 60Q84 51 82 67L72 65" fill="#64d2bb"/></g>
      <path d="M56 72v12m-6-6h12" stroke="#38978c" stroke-width="4"/></svg>`;
 return {marker,defaults,read,safe,greeting,match,link,response,draw,allowed,remember};
})();
