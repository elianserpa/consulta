(() => {
  const one = (s, root=document) => root.querySelector(s);
  const en = document.documentElement.lang === 'en';
  const t = (es,eng) => en ? eng : es;
  const svg = d => '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
  const icons = {
    agenda:svg('<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>'),
    contacto:svg('<path d="M21 11.5a9 9 0 0 1-12.4 8.4L3 21l1.3-5.4A9 9 0 1 1 21 11.5Z"/><path d="M8 10h8m-8 4h5"/>'),
    redes:svg('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.4 6.8-4M8.6 13.6l6.8 4"/>'),
    close:svg('<path d="m6 6 12 12M18 6 6 18"/>'),
    menu:svg('<path d="M3 8h18M3 16h18"/>'),
    next:svg('<path d="m9 5 7 7-7 7"/>'),prev:svg('<path d="m15 5-7 7 7 7"/>'),
    scroll:svg('<rect x="5" y="2" width="14" height="20" rx="7"/><path d="M12 7v4"/>'),
    mail:svg('<rect x="2" y="5" width="20" height="14" rx="3"/><path d="m3 7 9 6 9-6"/>'),
    phone:svg('<path d="M6 3h3l2 5-3 2a15 15 0 0 0 6 6l2-3 5 2v3q0 3-3 3A18 18 0 0 1 3 6q0-3 3-3Z"/>'),
  };
  function el(tag,cls,content='') {
    const e = document.createElement(tag);e.className=cls;e.innerHTML=content;return e;
  }
  function button(label,icon,cls,action) {
    const b=el('button',cls,icons[icon]); b.type='button';b.setAttribute('aria-label',label);b.title=label;b.onclick=action;return b;
  }
  const main=one('main'), hero=one('.hero'), nav=one('.nav nav'), foot=one('footer');
  const onGuide=!!window.guideIndex;
  const home='/consulta/'+(en?'en/':'');
  const labels={agenda:t('Agendar cita','Book a visit'),contacto:t('Contacto','Contact'),redes:t('Redes sociales','Social media')};

  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const quiet=()=>reduced.matches;

  let dragonSettings=SerpaDragon.defaults(en);
  const quick=el('div','quick');quick.setAttribute('role','navigation');quick.setAttribute('aria-label',t('Accesos rápidos','Quick access'));
  for(const k of ['agenda','contacto','redes']){
    const a=el('a','',icons[k]);a.href=(onGuide?home:'')+'#'+k;a.title=labels[k];a.setAttribute('aria-label',a.title);quick.append(a)
  }

  if(onGuide){
    for(const row of window.guideIndex.querySelectorAll('.office-extras [data-piece]')){
      if(one('summary,strong',row)?.textContent===SerpaDragon.marker)dragonSettings=SerpaDragon.read(one('p',row)?.textContent,en);
    }
    setupSearch();document.body.append(quick);return;
  }
  if(!hero)return;
  const names=[t('Recepción','Reception'),t('Consulta','Consultation'),t('Servicios','Services'),t('Biblioteca','Library'),t('Sobre el médico','About the doctor')];
  const intro=one('.intro'), info=one('.strip'), service=one('#servicios'), library=one('#guias'), profile=one('#consulta');
  function motionMode(){document.documentElement.classList.toggle("still",quiet())}
  motionMode();reduced.addEventListener('change',motionMode);
  const gallery=one('.gallery'),office=one('.office-photos');
  arrangeContents('Fotos del consultorio',office,[...office.children],[]);
  const photos=[...office.querySelectorAll('.scene')];
  arrangeSection('Formación académica',one('.academics'),'.milestone');
  const courses=one('.courses');
  arrangeContents('Formación continua',courses,[...courses.querySelectorAll('.milestone')],courses.querySelectorAll('[data-piece]'));
  courses.open=false;
  const videoLink=one('.video-link',gallery);
  if(videoLink&&/\.(mp4|webm)$/i.test(new URL(videoLink.href).pathname)){
    const video=el('video','presentation-film');
    video.controls=true;video.playsInline=true;video.preload='none';video.hidden=true;
    video.setAttribute('aria-label',videoLink.textContent);
    const stop=button(t('Cerrar video','Close video'),'close','stop-video',()=>{
      video.pause();video.hidden=true;stop.hidden=true;gallery.classList.remove('playing');videoLink.focus()
    });
    stop.hidden=true;
    videoLink.onclick=e=>{
      e.preventDefault();if(!video.src)video.src=videoLink.href;
      video.hidden=false;stop.hidden=false;gallery.classList.add('playing');stop.focus();
      video.play().catch(()=>{if(video.error){stop.click();videoLink.onclick=null}});
    };
    video.addEventListener('keydown',e=>{if(e.key==='Escape')stop.click()});
    gallery.append(video,stop);
  }
  const controls=el('div','gallery-nav'),counter=el('span','counter');
  counter.setAttribute('aria-live','polite');
  let slide=0;
  function display(n){
    slide=(n+photos.length)%photos.length;
    photos.forEach((photo,i)=>{
      photo.classList.toggle('active',i===slide);
      photo.setAttribute('aria-hidden',String(i!==slide));
      if(photo.parentElement.matches('a'))photo.parentElement.tabIndex=i===slide?0:-1;
    });
    counter.textContent='0'+(slide+1)+' / 0'+photos.length;
    counter.setAttribute('aria-label',photos[slide].alt);
  }
  controls.append(button(t('Foto anterior','Previous photo'),'prev','round',()=>display(slide-1)),counter,button(t('Foto siguiente','Next photo'),'next','round',()=>display(slide+1)));
  one('.office-heading').append(controls);display(0);
  const track=one('.track');
  arrangeContents('Formación y experiencia',track,[...track.querySelectorAll(':scope > .milestone,:scope > .courses')],track.querySelectorAll(':scope > [data-piece]'));
  const extra=one('.office-extras');
  arrangeContents('Consultorio',extra,[],extra.querySelectorAll('[data-piece]'));
  let startX,startY;
  office.addEventListener('touchstart',e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY},{passive:true});
  office.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-startX;if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY))display(slide+(dx<0?1:-1))},{passive:true});
  const appointment=one('.intro .primary');
  function book(){
    const a=appointment.cloneNode(true);a.removeAttribute('data-field');return a;
  }
  const headerBook=one('.nav-actions .primary');
  if(!headerBook.dataset.destination){headerBook.href='#agenda';headerBook.removeAttribute('target')}
  appointment.prepend(el('span','',icons.agenda));
  const profileBook=book();
  one('.profile-grid>div').append(profileBook);
  const visit=one('.visit');
  info.removeAttribute('id');visit.id='telemedicina';
  const visitBook=book();
  one('.visit-title').append(visitBook);
  const serviceTitle=one('#servicios h2');service.prepend(serviceTitle);
  service.append(one('[data-program]'));
  one('#servicios div:empty')?.remove();
  if(document.body.dataset.layout&&JSON.parse(decodeURIComponent(document.body.dataset.layout))['Servicios']?.length){
    const list=one('#servicios ul'),pieces=[...service.querySelectorAll(':scope > [data-piece]')];
    const originals=[...list.children]; originals.splice(8,0,wrap(one('[data-program]')));
    function wrap(node){
      const li=document.createElement('li');li.className='service-item';li.append(node);
      if(node.dataset.piece)li.dataset.piece=node.dataset.piece;
      return li;
    }
    arrangeContents('Servicios',list,originals,pieces.map(wrap));
  }
  const grid=one('.guide-grid');
  const shelf=el('div','shelf');grid.before(shelf);shelf.append(grid);
  arrangeContents('Biblioteca',library,[shelf],library.querySelectorAll(':scope > [data-piece]'));
  const shelfNav=el('div','shelf-nav'),indicator=el('span','book-index');indicator.setAttribute('aria-live','polite');
  for(const h of grid.querySelectorAll('h3[hidden]'))h.closest('.guide-card')?.remove();
  const cards=[...grid.children];
  if(cards.length<2)shelfNav.style.display='none';
  if(!cards.length)shelf.style.display='none';
  const distance=()=>cards.length<2?1:cards[1].offsetLeft-cards[0].offsetLeft;
  function step(n){grid.scrollBy({left:distance()*n,behavior:quiet()?'instant':'smooth'})}
  const prev=button(t('Guía anterior','Previous guide'),'prev','glass',()=>step(-1));
  const next=button(t('Guía siguiente','Next guide'),'next','glass',()=>step(1));
  shelfNav.append(prev,indicator,next);shelf.append(shelfNav);
  function position(){
    const n=Math.round(grid.scrollLeft/distance());
    const count=Math.max(1,Math.round(grid.clientWidth/distance()));
    indicator.textContent=(n+1)+(count>1?' – '+Math.min(n+count,cards.length):'')+' / '+cards.length;
    prev.disabled=grid.scrollLeft<2;next.disabled=grid.scrollLeft+grid.clientWidth>=grid.scrollWidth-2;
  }
  grid.addEventListener('scroll',position,{passive:true});
  const column=el('div','service-label');
  column.append(el('span','eyebrow',t('Apoyo al paciente','Patient support')),serviceTitle,book());
  service.prepend(column);
  const program=one('[data-program]');
  program.id='programas-medicos';
  const serviceList=one('.service');
  if(program.parentElement===service)serviceList.append(program);
  const [consult,guides,emergency,social]=nav.querySelectorAll('a');
  if(!consult.dataset.destination)consult.href='#telemedicina';
  social.remove();
  const services=el('a','',names[2]);services.href='#servicios';
  const about=el('a','',t('El médico','Physician'));about.href='#consulta';
  consult.after(services);guides.after(about);
  arrangeContents('Menú',nav,[consult,services,guides,about,emergency],nav.querySelectorAll(':scope > [data-piece]'));
  for(const id of ['formacion','consultorio']){
    const link=el('a',''),heading=one('#'+id+' h2');
    if(!heading.hidden){link.textContent=heading.textContent;link.href='#'+id;nav.append(link)}
  }
  function renderAccreditations(){
    const section=one('#habilitaciones'),header=one('h2',section);
    if(/^(Habilitaciones internacionales|International registrations)$/i.test(header.textContent.trim()))
      header.textContent=t('Acreditaciones Internacionales','International Accreditations');
    const attachments=new Map();
    const records=[...section.querySelectorAll('[data-piece]')];
    const title=node=>node.querySelector('summary,strong').textContent.trim();
    const web=node=>node&&[...node.querySelectorAll('a')].find(a=>!a.querySelector('img')&&!/\.pdf$/i.test(a.pathname.split('/archivo/')[1]||'')&&a.protocol==='https:')?.href;
    const pdf=node=>node&&[...node.querySelectorAll('a')].find(a=>a.pathname.startsWith('/archivo/')&&a.pathname.endsWith('.pdf'))?.href;
    for(const row of records){
      const match=title(row).match(/^Referencia · ([a-f0-9-]{36})$/);
      if(match){attachments.set('b'+match[1],row);row.remove()}
    }
    function external(url){
      const a=el('a','');a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a;
    }
    for(const row of records.filter(x=>x.parentNode)){
      const meta=attachments.get(row.dataset.piece);
      const name=title(row),image=one('img',row),body=one('p',row)?.textContent||'';
      const file=pdf(meta)||pdf(row);
      const destination=web(row)||(!meta||meta.matches('details')?file:null);
      const imageUrl=meta?web(meta):web(row);
      const card=el('article','credential');card.dataset.piece=row.dataset.piece;
      if(image){
        const trigger=imageUrl?external(imageUrl):el('button','');
        trigger.className='badge-view';
        trigger.setAttribute('aria-label',(imageUrl?t('Abrir referencia','Open reference'):t('Ampliar imagen','Enlarge image'))+' · '+name);
        if(!imageUrl){
          trigger.type='button';
          trigger.onclick=()=>{
            const modal=el('dialog','badge-zoom'),close=button(t('Cerrar','Close'),'close','round',()=>modal.close());
            modal.setAttribute('aria-label',name);
            const large=image.cloneNode();large.loading='eager';
            modal.append(close,large);document.body.append(modal);
            modal.onclose=()=>modal.remove();modal.onclick=e=>{if(e.target===modal)modal.close()};
            modal.showModal();
          };
        }
        const hint=el('span','badge-hint');hint.textContent=imageUrl?'↗':'＋';hint.setAttribute('aria-hidden','true');
        trigger.append(image,hint);card.append(trigger);
      }
      const details=el('details',''),summary=el('summary',''),copy=el('div','credential-text');
      summary.textContent=name;details.append(summary);
      for(const line of body.split(/\n+/).map(x=>x.trim()).filter(Boolean)){
        const p=el('p','');p.textContent=line;copy.append(p);
      }
      if(destination){
        const a=external(destination);a.className='credential-link';
        a.textContent=t('VISUALIZAR EL CERTIFICADO OFICIAL','VIEW OFFICIAL CERTIFICATE');copy.append(a);
      }
      details.append(copy);card.append(details);row.replaceWith(card);
    }
  }
  renderAccreditations();
  for(const section of document.querySelectorAll('.optional')){
    const entries=one('.entries',section);
    if(!entries.childElementCount){section.hidden=true;continue}
    const title=one('h2',section);
    const id=title.dataset.field.split('-').slice(1,-1).join('-');
    const category={habilitaciones:'Habilitaciones',programas:'Programas de salud',testimonios:'Testimonios',preguntas:'Preguntas frecuentes',apoyo:'Apoyo al paciente',centros:'Centros de atención'}[id];
    arrangeContents(category,entries,[],entries.querySelectorAll('[data-piece]'));
    if(!title.hidden){const link=el('a','');link.textContent=title.textContent;link.href='#'+section.id;nav.append(link)}
  }
  const contact=el('a','',t('Contacto','Contact'));contact.href='#contacto';nav.append(contact);

  function organizePage(){
    const attachments=new Map(),custom=new Map();let postsTitle=t('Publicaciones','Posts');
    const order=JSON.parse(decodeURIComponent(document.body.dataset.layout||'%7B%7D')).Consultorio||[];
    const official=t('VISUALIZAR EL CERTIFICADO OFICIAL','VIEW OFFICIAL CERTIFICATE');
    const label=node=>node.querySelector('summary,strong')?.textContent||'';
    function certificate(a){
      a.className='certificate credential-link';a.textContent=official;a.target='_blank';a.rel='noopener noreferrer';return a;
    }
    for(const row of [...extra.querySelectorAll('[data-piece]')]){
      const name=label(row);
      if(name===SerpaDragon.marker){dragonSettings=SerpaDragon.read(one('p',row)?.textContent,en);row.remove();continue}
      if(name.startsWith('Certificado · ')){
        const a=row.querySelector('a:not(:has(img))');
        if(a)attachments.set(name.slice(14),a);
        row.remove();
      }else if(name.startsWith('Sección · ')){
        const key='g'+row.dataset.piece.slice(1),section=el('section','section wrap personal-section');
        section.id='seccion-'+key.slice(1);
        const heading=el('h2','');heading.textContent=name.slice(10);
        const item=el('div','personal-body');
        for(const child of row.querySelectorAll(':scope > p,:scope > a'))item.append(child);
        section.append(heading,item);custom.set(key,section);row.remove();
        const link=el('a','');link.href='#'+section.id;link.textContent=heading.textContent;nav.append(link);
      }else if(name.startsWith('Publicaciones · ')){
        postsTitle=name.slice(16);const h=one('#publicaciones h2');if(h)h.textContent=postsTitle;row.remove();
      }
    }
    for(const item of document.querySelectorAll('.academics > *, .courses > :not(summary), .track > .milestone,.track > .extra-block')){
      const heading=item.querySelector(':scope > strong,:scope > summary');
      if(!heading)continue;
      const key=heading.dataset.field?.replace(/-(es|en)$/,'');
      const link=attachments.get(key)||item.querySelector('a:not(:has(img))');
      const card=el('div','milestone'),strong=el('strong','');
      strong.textContent=heading.textContent;strong.hidden=heading.hidden;
      if(item.dataset.piece)card.dataset.piece=item.dataset.piece;
      if(item.dataset.course)card.dataset.course=item.dataset.course;
      if(heading.dataset.field)strong.dataset.field=heading.dataset.field;
      const academic=!!item.closest('.courses'),details=el('details','training-detail');
      let container=card;
      if(academic||(!item.closest('.academics')&&item.matches('details'))){
        const summary=el('summary','');summary.append(strong);details.append(summary);card.append(details);container=details;
      }else card.append(strong);
      for(const node of item.querySelectorAll(':scope > span,:scope > p,:scope > a:has(img)')){
        if(node.matches('p')){
          const lines=node.textContent.split(/\n+/);
          for(const line of lines){const span=el('span','');span.textContent=line;container.append(span)}
        }else container.append(node);
      }
      if(link)container.append(certificate(link));
      if(container===details&&details.children.length===1)details.replaceWith(strong);
      item.replaceWith(card);
    }
    for(const heading of document.querySelectorAll('.service li strong[data-field]')){
      const link=attachments.get(heading.dataset.field.replace(/-(es|en)$/,''));
      if(link)heading.parentNode.append(certificate(link));
    }
    for(const a of document.querySelectorAll('.extra-block a[href*="/archivo/"][href$=".pdf"],.personal-body a[href$=".pdf"]'))certificate(a);
    const training=one('#formacion'),left=one('.training-label'),right=one('.track'),source=one('.profile-source');
    const groups=[hero,profile,training,courses,right,one('#habilitaciones'),one('.visit'),service,one('#programas'),one('#consultorio'),library,one('#testimonios'),one('#preguntas'),one('#apoyo'),one('#centros'),one('#publicaciones'),one('#contacto')];
    function placeParts(){
      const destinations=[intro,one('.profile-grid > div'),one('.academics'),courses,right,one('#habilitaciones .entries'),one('.visit'),one('#servicios .service'),one('#programas .entries'),extra,library,one('#testimonios .entries'),one('#preguntas .entries'),one('#apoyo .entries'),one('#centros .entries'),one('#publicaciones'),one('#contacto')];
      for(const row of [...extra.querySelectorAll('[data-piece]')]){
        const match=label(row).match(/^Bloque · (p\d+|g[a-f0-9-]+) · (text|image|pdf|fold|link) · (.+)$/s);
        if(!match)continue;
        const [,key,kind,name]=match;row.remove();
        const dest=key.startsWith('g')?custom.get(key)?.querySelector('.personal-body'):destinations[Number(key.slice(1))];
        if(!dest)continue;
        const part=el(kind==='fold'?'details':'article','content-piece piece-'+kind);
        const head=el(kind==='fold'?'summary':'h3','');head.textContent=name;
        const image=row.querySelector('a:has(img)'),links=[...row.querySelectorAll('a:not(:has(img))')],body=one('p',row);
        const pdf=links.find(a=>a.pathname.startsWith('/archivo/')&&a.pathname.endsWith('.pdf')),link=links.find(a=>a!==pdf);
        if(kind!=='link')part.append(head);
        if(image){
          const img=one('img',image);img.alt=body?.textContent||name;
          if(link)image.href=link.href;
          part.append(image);
        }
        if(body)part.append(body);
        if(pdf){pdf.textContent=t('Abrir PDF','Open PDF');part.append(pdf)}
        if(link&&!image){link.textContent=kind==='link'?name:t('Más información','Learn more');part.append(link)}
        if(dest.matches('.entries')&&dest.closest('section').hidden){
          const section=dest.closest('section');section.hidden=false;
          const a=el('a','');a.href='#'+section.id;a.textContent=one('h2',section).textContent;nav.append(a);
        }
        if(key==='p15'&&!one('h2',dest)){const heading=el('h2','wrap');heading.textContent=postsTitle;dest.append(heading)}
        dest.append(part);
      }
      for(const section of custom.values()){
        if(!one('.personal-body',section).childElementCount){
          section.hidden=true;
          nav.querySelector('a[href="#'+section.id+'"]')?.remove();
        }
      }
    }
    placeParts();
    const nodes=new Map(groups.map((n,i)=>['p'+i,n]).concat([...custom]));
    const ranked=order.filter(k=>nodes.has(k));
    const keys=[...new Set([...ranked,...nodes.keys()])];
    const ix=keys.indexOf('p2');
    if(keys[ix+1]==='p3'&&keys[ix+2]==='p4'){
      nodes.delete('p3');nodes.delete('p4');
    }else{
      for(const [k,child] of [['p3',courses],['p4',right]]){
        const wrap=el('section','wrap training solo-training');wrap.append(child);nodes.set(k,wrap);
        if(k==='p4'&&source)wrap.append(source);
      }
      training.classList.add('solo-training');
    }
    for(const key of keys){const node=nodes.get(key);if(node)main.insertBefore(node,one('#programa'))}
    const ranks=new Map([...main.children].map((s,i)=>[s,i]));
    const target=a=>a.hash&&document.getElementById(a.hash.slice(1))?.closest('main > section');
    const links=[...nav.querySelectorAll('a')].filter(a=>target(a));
    if(ranked.length)for(const link of links.sort((a,b)=>ranks.get(target(a))-ranks.get(target(b))))nav.append(link);
  }
  organizePage();
  const menu=button(t('Menú','Menu'),'menu','menu-toggle',()=>toggleMenu(!nav.classList.contains('shown')));
  one('.nav-actions').append(menu);nav.id='tour-menu';menu.setAttribute('aria-controls',nav.id);
  function toggleMenu(open){
    nav.classList.toggle('shown',open);menu.setAttribute('aria-expanded',String(open));menu.innerHTML=open?icons.close:icons.menu;
    if(open)nav.querySelector('a:not([hidden])')?.focus({preventScroll:true});
  }
  toggleMenu(false);
  nav.addEventListener('click',e=>{if(e.target.closest('a'))toggleMenu(false)});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('shown')){toggleMenu(false);menu.focus()}});
  document.addEventListener('pointerdown',e=>{if(!nav.contains(e.target)&&!menu.contains(e.target))toggleMenu(false)});
  document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&e.target!==menu)toggleMenu(false)});
  function setupSearch(){
    const trigger=el('button','find-trigger',svg('<circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/>'));
    const prompt=t('Buscar en el sitio','Search the site');
    trigger.type='button';trigger.title=prompt;trigger.setAttribute('aria-label',prompt);
    quick.prepend(trigger);
    const dialog=el('dialog','finder');dialog.setAttribute('aria-label',prompt);
    const head=el('div','find-head'),input=el('input',''),results=el('div','find-results'),notice=el('p','find-notice');
    notice.role='status';input.type='search';input.setAttribute('aria-label',prompt);input.placeholder=t('Busca servicios, guías o citas…','Search services, guides or appointments…');input.autocomplete='off';input.maxLength=100;
    head.append(input,button(t('Cerrar','Close'),'close','round',()=>dialog.close()));
    dialog.append(head,notice,results);document.body.append(dialog);
    const normalize=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
    const clean=s=>s.replace(/\s+/g,' ').trim();
    const entries=[];
    function index(node,title,text,url){
      if(!title||node?.closest('[hidden]'))return;
      entries.push({node,title:clean(title),text:normalize(title+' '+text),url});
    }
    for(const node of main.querySelectorAll('h1,h2,.milestone,.content-piece,.credential,.extra-block,.service li,.guide-card,.publication-grid article,.strip>div,#contacto dt,.personal-body>p,[data-program]')){
      if(node.closest('[hidden]')||node.closest('dialog')||node.matches('li')&&node.querySelector('.extra-block,[data-program]'))continue;
      const heading=node.querySelector('summary,strong,h3,small')||node;
      const text=node.matches('h1,h2')?[...node.parentElement.children].filter(n=>n.matches('p,small,.eyebrow')).map(n=>n.textContent).join(' '):node.textContent;
      if(!node.matches('h1,h2')&&node.closest('li:has(>span[hidden])'))continue;
      index(node,heading.textContent.slice(0,130),text,node.matches('.guide-card')?node.href:'');
    }
    if(onGuide){
      for(const n of window.guideIndex.querySelectorAll('main h2,main .guide-card,main .service li,main .milestone,main .credential,main .content-piece')){
        const id=n.closest('section[id]')?.id;
        const url=n.matches('a.guide-card')?n.href:home+(id?'#'+id:'');
        if(!url.startsWith(home)&&!url.startsWith(location.origin+home))continue;
        index(n,(n.querySelector('summary,strong,h3')||n).textContent.slice(0,130),n.textContent,url);
      }
    }
    let loaded=false;
    async function loadGuides(){
      if(loaded||typeof fetch!=='function')return;loaded=true;
      const cards=[...(onGuide?window.guideIndex:main).querySelectorAll('a.guide-card')];
      for(const card of cards){
        try{
          const u=new URL(card.href);
          if(u.origin!==location.origin||!/^\/consulta\/(en\/)?(nutricion|cirugia|emergencia|rehabilitacion|familias)\/$/.test(u.pathname))continue;
          let res;
          try{res=await fetch(originSite+u.pathname.slice('/consulta'.length),{credentials:'omit',signal:AbortSignal.timeout(3500)})}catch{}
          if(!res?.ok)res=await fetch(u.href,{credentials:'omit'});
          if(!res.ok)continue;
          const doc=new DOMParser().parseFromString((await res.text()).replace(/<img\b[^>]*>/gi,''),'text/html');
          const entry=entries.find(x=>x.node===card);
          if(entry)entry.text+=' '+normalize((doc.querySelector('article')||doc.querySelector('main'))?.textContent||'');
          if(dialog.open&&input.value&&document.activeElement===input)paint();
        }catch{}
      }
    }
    function paint(){
      results.replaceChildren();
      const q=normalize(input.value).replace(/\bmaestria\b/g,'master');
      const rule=SerpaDragon.match(dragonSettings,input.value);
      if(rule)SerpaDragon.response(results,rule);
      else if(!q)for(const item of dragonSettings.buttons){
        const a=SerpaDragon.link(item);a.className='find-book';results.append(a);
      }
      const matches=q?entries.filter(x=>q.split(' ').every(w=>x.text.includes(w))).sort((a,b)=>Number(normalize(b.title).includes(q))-Number(normalize(a.title).includes(q))):entries.filter(x=>x.node?.matches('h2')&&!x.node.closest('dialog'));
      const shown=new Set();
      for(const x of matches){
        if(shown.has(x.title))continue;shown.add(x.title);
        const go=el(x.url?'a':'button','find-item');go.textContent=x.title;
        if(x.url)go.href=x.url;
        else go.onclick=()=>{
          dialog.close();
          if(x.node.matches('[data-program]')){x.node.click();return}
          for(let n=x.node;n;n=n.parentElement)if(n.matches('details'))n.open=true;
          const inner=x.node.querySelector('details');if(inner)inner.open=true;
          x.node.tabIndex=-1;x.node.focus({preventScroll:true});x.node.scrollIntoView({block:'center',behavior:quiet()?'instant':'smooth'});
        };
        results.append(go);
      }
      notice.textContent=!q?t('Explora la página','Explore the site'):!results.children.length?t('Sin resultados. Prueba otra palabra.','No results. Try another word.'):t('Resultados','Results');
    }
    const helper=el('aside','search-helper');helper.hidden=true;
    const settings=dragonSettings;
    const arrival=one('.arrival26');
    const {flight,frequency,motion,bodyColor,goldColor}=settings;
    try{localStorage.setItem('dragon-flight26',JSON.stringify({flight,frequency,motion,bodyColor,goldColor}))}catch{}
    if(arrival)arrival.innerHTML=SerpaDragon.paintArt(settings);
    if(!flight||!SerpaDragon.allowed(settings))arrival?.remove();
    if(frequency!=='off'){
      const friend=el('span','friend26'+(motion?' lively26':''));
      friend.innerHTML=SerpaDragon.paintArt(settings);
      head.prepend(friend);
    }
    function dock(){
      if(frequency==='off'||dialog.open||!trigger.getBoundingClientRect)return;
      const from=(one('.little-dragon',helper)||head).getBoundingClientRect();
      const to=trigger.getBoundingClientRect();
      const mini=el('span','dock26'+(motion?' lively26':''));
      mini.innerHTML=SerpaDragon.paintArt(settings);
      trigger.querySelector('.dock26')?.remove();
      trigger.append(mini);
      if(!quiet()&&mini.animate)mini.animate([{transform:'translate('+(from.left-to.left+22)+'px,'+(from.top-to.top+14)+'px) scale(2)'},{transform:'none'}],{duration:620,easing:'ease-in-out'});
    }
    let stopped=false,used=false,reminded=false,reminder;
    function cancelReminder(){used=true;window.clearTimeout(reminder)}
    document.addEventListener('click',event=>{
      if(event.target.closest('a,summary,button')&&!event.target.closest('.dismiss-dragon'))cancelReminder();
    },true);
    function scheduleReminder(ms=120000){
      if(used||reminded||frequency!=='always')return;
      window.clearTimeout(reminder);
      reminder=window.setTimeout(()=>{
        if(used||reminded)return;
        if(document.hidden||one('dialog[open]')||nav?.classList.contains('shown')||document.activeElement?.matches('input,textarea')){scheduleReminder(2000);return}
        reminded=true;
        trigger.querySelector('.dock26')?.remove();
        stopped=false;appear();
        if(!quiet()&&helper.animate){
          const a=trigger.getBoundingClientRect(),b=helper.getBoundingClientRect();
          helper.animate([{opacity:0,transform:'translate('+(a.left-b.left)+'px,'+(a.top-b.bottom)+'px) scale(.15)',transformOrigin:'bottom left'},{opacity:1,transform:'none',transformOrigin:'bottom left'}],{duration:600,easing:'ease-out'});
        }
      },ms);
    }
    function hide(){arrival?.remove();stopped=true;helper.hidden=true;SerpaDragon.remember(settings)}
    function open(){cancelReminder();trigger.querySelector(".dock26")?.remove();hide();if(!onGuide)toggleMenu(false);paint();dialog.showModal();input.focus();loadGuides()}
    trigger.onclick=open;
    dialog.addEventListener('close',dock);
    input.oninput=paint;dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
    document.body.append(helper);
    function appear(){
      if(stopped||!SerpaDragon.allowed(settings))return;
      if(document.hidden||one('dialog[open]')||nav.classList.contains('shown')){window.setTimeout(appear,750);return}
      arrival?.remove();
      SerpaDragon.draw(helper,settings,open,()=>{dock();hide();scheduleReminder()},false,en);
      helper.classList.remove('fly');
      helper.hidden=false;SerpaDragon.remember(settings);scheduleReminder();
    }
    const elapsed=typeof performance!=='undefined'?performance.now():0;
    window.setTimeout(appear,Math.max(0,settings.seconds*1000-elapsed));
  }
  setupSearch();
  const small=matchMedia('(max-width:1050px)');
  function placeQuick(){document.body.append(quick)}
  small.addEventListener('change',placeQuick);placeQuick();
  const scrollLabel=el('a','explore',icons.scroll+t('Conóceme','About me'));scrollLabel.href='#consulta';one('.hero-inner').append(scrollLabel);
  document.addEventListener('siteReady',()=>display(slide));
  const observer=new IntersectionObserver(records=>records.forEach(r=>{
    if(r.isIntersecting){r.target.classList.add('in-view');observer.unobserve(r.target)}
  }),{rootMargin:'0px 0px 0px 0px',threshold:0});
  document.querySelectorAll('.profile-grid>*,.training-label,.track>.milestone,.office-heading,.visit-title,.strip>div,.service li,.section-head,.optional:not([hidden]),.contact>*,.publication-grid>article').forEach(n=>{n.classList.add('reveal');observer.observe(n)});
  const header=one('header');
  let running=false;
  function draw(){
    running=false;
    header.classList.toggle('scrolled',scrollY>80);
    quick.classList.toggle('visible',scrollY>innerHeight*.55);
    if(!quiet())gallery.style.setProperty('--drift',Math.min(scrollY*.12,120)+'px');
  }
  window.addEventListener('scroll',()=>{if(!running){running=true;requestAnimationFrame(draw)}},{passive:true});
  window.addEventListener('resize',position);position();draw();
  function follow(){
    const id=location.hash.slice(1);
    if(id==='programa'){if(!one('#programa').open)one('#programa').showModal();return}
    if(id)document.getElementById(id)?.scrollIntoView({behavior:'instant'});
  }
  if(location.hash)requestAnimationFrame(follow);
  window.addEventListener('hashchange',()=>{if(location.hash==='#programa')follow()});
})();
