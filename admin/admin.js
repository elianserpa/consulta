async function suggestEnglish(values,inputs,notice,retry,dialog){
 const options={sourceLanguage:'es',targetLanguage:'en'};
 let translator;
 retry.hidden=true;
 if(!globalThis.Translator?.create){
   notice.textContent='Este navegador no ofrece traducción local. Escribe el inglés o usa el texto anterior.';
   return;
 }
 try{
   notice.textContent='Comprobando la traducción local…';
   const available=await Translator.availability(options);
   if(available==='unavailable')throw Error();
   notice.textContent=available==='available'?'Preparando la sugerencia…':'Preparando el paquete de idiomas en este dispositivo…';
   translator=await Translator.create({...options,monitor(m){
    m.addEventListener('downloadprogress',e=>{notice.textContent='Descargando idiomas en este dispositivo · '+Math.round(e.loaded*100)+' %'});
   }});
   let failed=false;
   for(const [key,input] of Object.entries(inputs)){
     if(!dialog.open)return;
     if(input.value||input.dataset.touched)continue;
     const src=values[key].trim();
     try{
       const parts=src.match(/[\s\S]{1,1600}(?:\s+|$)|[\s\S]{1,1600}/g)||[];
       const translated=[];
       for(const part of parts){
         if(!dialog.open)return;
         translated.push(await translator.translate(part.trim())+(part.match(/\s+$/)?.[0]||''));
       }
       const text=translated.join('').trim();
       if(!text||text.length>input.maxLength)throw Error();
       if(dialog.open&&!input.dataset.touched&&!input.value)input.value=text;
     }catch{failed=true}
   }
   notice.textContent=failed?'Revisa la sugerencia y completa los campos que faltan.':'Revisa el inglés antes de publicar, en especial los términos médicos y las cifras.';
   retry.hidden=!failed;
 }catch{
   notice.textContent='No se pudo iniciar la traducción local. Puedes escribir el texto o volver a intentarlo.';
   retry.hidden=false;
 }finally{translator?.destroy?.()}
}
function reviewEnglish(values,existing={},limits={}){
 return new Promise((resolve,reject)=>{
  const dialog=document.createElement('dialog'),form=document.createElement('form');
  dialog.className='translate';dialog.setAttribute('aria-labelledby','reviewTitle');
  const add=(tag,text,parent=form)=>{const node=document.createElement(tag);node.textContent=text;parent.append(node);return node};
  add('h2','Versión en inglés').id='reviewTitle';
  add('p','Revisa la traducción antes de publicar ambos idiomas. Si cancelas, se conserva tu edición en el formulario.');
  const notice=add('output','');notice.role='status';
  const retry=add('button','Iniciar traducción local');retry.type='button';retry.className='button outline';retry.hidden=true;
  const inputs={};
  for(const [key,value] of Object.entries(values)){
   if(!value?.trim())continue;
   const name=({institution:'Universidad o instituto',title:'Título',summary:'Resumen',body:'Contenido',label:'Botón',value:'Texto'})[key]||key;
   add('small','🇪🇨 '+name+' en español');
   add('blockquote',value);
   const label=add('label','🇺🇸 '+name+' en inglés');
   const field=add('textarea','',label);
   field.name=key;field.lang='en';field.required=true;field.maxLength=limits[key]||8000;
   field.rows=Math.min(10,Math.max(2,Math.ceil(value.length/60)));
   field.placeholder='Escribe la versión en inglés';
   if(existing[key]){
    const use=add('button','Usar y revisar la versión anterior');
    use.type='button';use.className='button outline';
    use.onclick=()=>{field.dataset.touched="yes";field.value=existing[key];field.focus()};
   }
   inputs[key]=field;
  }
  const row=add('div','');row.className='actions';
  const cancel=add('button','Cancelar',row);cancel.className='button outline';cancel.type='button';cancel.onclick=()=>dialog.close();
  const save=add('button','Publicar ambos idiomas',row);save.className='button primary';save.type='submit';
  form.onsubmit=e=>{
   e.preventDefault();const result={};
   for(const [key,input] of Object.entries(inputs)){
    if(!input.value.trim()){input.value='';input.reportValidity();return}
    result[key]=input.value.trim();
   }
   resolve(result);dialog.close();
  };
  dialog.onclose=()=>{dialog.remove();reject(Error('No se publicó ningún cambio.'))};
  dialog.append(form);document.body.append(dialog);dialog.showModal();
  retry.onclick=()=>suggestEnglish(values,inputs,notice,retry,dialog);
  retry.onclick();
 });
}

const panel = document.querySelector('#editor');
const status = document.querySelector('#status');


const source='https://elian-serpa-salud.heroicgate32.chatgpt.site';
const media=v=>v?.startsWith('/')?source+v:v;
let session='';
if(window.self!==window.top){document.body.replaceChildren();throw Error('Abre el editor directamente.')}
async function api(path,payload){
 const response=await fetch(source+'/editor-api/'+path,{method:'POST',mode:'cors',credentials:'omit',cache:'no-store',redirect:'error',headers:{'Content-Type':'text/plain'},body:JSON.stringify({session,payload})});
 const data=await response.json();
 if(!response.ok){
   if(response.status===401&&session){session='';location.reload()}
   throw Error(data.error||'No se pudo completar la solicitud.');
 }
 if(path==='login')session=data.session;
 if(path==='logout')session='';
 return data;
}
function run(callback) {
  return async event => {
    event.preventDefault();
    const buttons = [...event.currentTarget.querySelectorAll('button')];
    buttons.forEach(button => button.disabled = true);
    status.textContent = '';
    try { await callback(event.currentTarget); }
    catch(error) { status.textContent = error.message; }
    finally { buttons.forEach(button => button.disabled = false); }
  };
}
const login = document.querySelector('#login');
if (login) login.addEventListener('submit', run(async form => {
  await api('login',Object.fromEntries(new FormData(form)));
  form.reset();form.hidden=true;await startEditor();
}));

function imageSource(input, address) {
  const file = input.files[0];
  if (!file) return Promise.resolve(address.trim());
  if (file.size > 640000) return Promise.reject(Error('El archivo debe pesar 640 KB o menos. Usa JPG, PNG o WebP.'));
  return new Promise((resolve,reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(Error('No se pudo leer la imagen.'));
    reader.readAsDataURL(file);
  });
}

function startEditor() {
  const categories = panel.querySelector('#categories');
  const fieldList = panel.querySelector('#field-list');
  const title = panel.querySelector('#category-title');
  const content = panel.querySelector('#content-panel');
  const publications = panel.querySelector('#publication-panel');
  const language = panel.querySelector('#field-language');
  const languageLabel = panel.querySelector('#language-label');
  const search = panel.querySelector('#field-search');
  const noFields = panel.querySelector('#no-fields');
  function action(text,fn,primary=false){
    const b=element('button',text);b.type='button';b.className='button '+(primary?'primary':'outline');b.onclick=fn;return b;
  }
  function control(parent,name,value='',type='text',limit=160){
    const l=element('label',name),i=element(type==='textarea'?'textarea':'input');
    if(type==='textarea')i.rows=9;else i.type=type;
    if(type!=='file')i.value=value;
    i.maxLength=limit;l.append(i);parent.append(l);return i;
  }
  function destination(parent,original,initial='',lang='es'){
    const l=element('label','Destino al hacer clic'),select=element('select');
    const root=lang==='en'?'/en/':'/';
    const choices=[['',original],...['Inicio','Consulta','Servicios','Guías','Perfil médico','Agendar cita','Contacto','Redes sociales'].map((label,n)=>[root+'#'+['recepcion','telemedicina','servicios','guias','consulta','agenda','contacto','redes'][n],label]),
      ...['Habilitaciones','Programas de salud','Testimonios','Preguntas frecuentes','Apoyo al paciente','Centros de atención'].flatMap((section,i)=>Object.entries(state.edits).some(([k,v])=>k.startsWith('block:')&&JSON.parse(v).section===section&&JSON.parse(v).lang===lang)?[[root+'#'+['habilitaciones','programas','testimonios','preguntas','apoyo','centros'][i],section]]:[]),
      ['https://wa.me/message/EIVC7MHKZDDBK1','WhatsApp'],['tel:+593991315176','Llamar'],['mailto:elian.serpa@hotmail.com','Correo electrónico'],
      ...Object.entries({nutricion:'Nutrición',rehabilitacion:'Rehabilitación',familias:'Familias',cirugia:'Cirugía',emergencia:'Emergencia'}).map(([k,t])=>['/'+k+'/',t]),
      ...state.guides.map(g=>['/guia/'+g.id+'/',g.title]),['custom','Otro enlace…']];
    for(const [v,t] of choices)select.add(new Option(t,v));
    l.append(select);parent.append(l);
    const url=control(parent,'Dirección web, teléfono o correo','','text',2048);url.placeholder='https://…';
    select.onchange=()=>{url.parentNode.hidden=select.value!=='custom';url.required=!url.parentNode.hidden};
    function set(v){select.value=choices.some(([key])=>key===v)?v:'custom';url.value=select.value==='custom'?v:'';select.onchange()}
    set(initial);return {set,get:()=>select.value==='custom'?url.value.trim():select.value};
  }
  function library(){
    title.textContent='Guías para pacientes';
    fieldList.replaceChildren(action('Nueva guía',()=>editor(),true),placement('Carrusel','es').button);
    function row(name,fn,href){
      const div=element('div');div.className='guide-row';
      div.append(element('strong',name));
      if(href){const view=element('a','Ver');view.href=media(href);view.target='_blank';div.append(view)}
      div.append(action('Editar',fn));fieldList.append(div);
    }
    for(const g of state.guides)row(g.title,()=>editor(g),'/guia/'+g.id+'/');
    fieldList.append(element('h3','Guías originales'));
    for(const category of originals)row(category,()=>showCategory(category));
  }
  function editor(g){
    title.textContent=g?'Editar guía':'Nueva guía';
    const form=element('form');form.className='guide-form';
    fieldList.replaceChildren(form);
    const id=g?.id||crypto.randomUUID();
    const name=control(form,'Título',g?.title,'text',120);name.required=true;
    const summary=control(form,'Resumen para la biblioteca',g?.summary,'text',220);
    const body=control(form,'Contenido de la guía',g?.body,'textarea',40000);
    body.placeholder='Escribe la guía o adjunta un PDF más abajo.';
    const color=control(form,'Color de la guía',g?.color||'#24566b','color');
    form.append(element('h3','Imágenes'),element('p','La primera será la portada. Añade hasta 6 imágenes JPG, PNG o WebP de hasta 640 KB cada una.'));
    const gallery=element('div');form.append(gallery);
    function picture(i={}){
      if(gallery.children.length>=6)return;
      const box=element('div');box.className='picture';gallery.append(box);
      const preview=element('img');preview.className='image-preview';preview.hidden=!i.src;if(i.src)preview.src=media(i.src);box.append(preview);
      const file=control(box,'Subir imagen','','file');file.accept='image/jpeg,image/png,image/webp';
      const address=control(box,'O usar una URL de imagen',i.src?.startsWith('https:')?i.src:'','url',2048);
      file.onchange=()=>{if(file.files[0]){preview.src=URL.createObjectURL(file.files[0]);preview.hidden=false}};
      const alt=control(box,'Descripción de la imagen',i.alt);
      const link=destination(box,'Sin enlace',i.link);
      box.append(action('Usar como portada',()=>gallery.prepend(box)),action('Quitar imagen',()=>box.remove()));
      box.read=async()=>({src:await imageSource(file,address.value||i.src||''),alt:alt.value,link:link.get()});
    }
    (g?.images.length?g.images:[{}]).forEach(picture);
    form.append(action('Añadir imagen',()=>picture()));
    const pdf=control(form,'Adjuntar PDF (hasta 1,4 MB)','','file');pdf.accept='application/pdf';
    let existing=g?.pdf||'';
    if(existing){const discard=action('Quitar PDF actual',()=>{existing='';discard.remove()});form.append(discard)}
    const label=control(form,'Texto del botón opcional',g?.label,'text',80);
    const url=destination(form,'Sin botón',g?.url);
    const message=element('output');message.setAttribute('role','status');
    const save=action(g?'Publicar cambios':'Publicar guía',null,true);save.type='submit';
    const buttons=element('div');buttons.className='actions';buttons.append(save,action('Cancelar',library));
    if(g)buttons.append(action('Retirar guía',async()=>{
      if(!confirm('¿Eliminar esta guía y sus archivos de la web?'))return;
      try{await api('guide',{id,remove:true});state.guides=state.guides.filter(x=>x.id!==id);library()}catch(e){message.textContent=e.message}
    }));
    form.append(message,buttons);
    form.onsubmit=async e=>{
      e.preventDefault();save.disabled=true;message.textContent='Publicando…';
      try{
        const images=(await Promise.all([...gallery.children].map(box=>box.read()))).filter(i=>i.src);
        const file=pdf.files[0];
        if(file?.size>1400000)throw Error('El PDF supera 1,4 MB.');
        const documentFile=file?await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=()=>reject(Error('No se pudo leer el PDF.'));r.readAsDataURL(file)}):existing;
        if(!body.value.trim()&&!documentFile&&!url.get())throw Error('Agrega contenido, un PDF o un enlace.');
        const en=await reviewEnglish({title:name.value,summary:summary.value,body:body.value,label:label.value},g?.en||{},{title:120,summary:220,body:40000,label:80});
        const {guide}=await api('guide',{id,en,title:name.value.trim(),summary:summary.value,body:body.value,color:color.value,images,pdf:documentFile,label:label.value,url:url.get()});
        state.guides=[guide,...state.guides.filter(x=>x.id!==id)];library();fieldList.prepend(element('output','Guía publicada.'));title.scrollIntoView();
      }catch(error){message.textContent=error.message}finally{save.disabled=false}
    };
    name.focus();
  }
  const originals=['Nutrición','Ejercicios y rehabilitación','Padres de familia','Cirugía','Emergencia'];
  const optionalSections=['Habilitaciones','Programas de salud','Apoyo al paciente','Centros de atención','Preguntas frecuentes','Testimonios'];
  const fallbackName=s=>({'Habilitaciones':'Acreditaciones Internacionales','Formación y experiencia':'Experiencia profesional','Formación continua':'Cursos y formación continua'})[s]||s;
  const menu=[
    ['Página principal',['Menú','Portada','Perfil profesional','Formación académica','Formación continua','Formación y experiencia','Habilitaciones','Datos de consulta','Servicios','Programa de peso','Programas de salud','Consultorio','Biblioteca','Mis guías','Testimonios','Preguntas frecuentes','Apoyo al paciente','Centros de atención','Publicaciones','Contacto','Pie de página']],
    ['Asistente',['Dragoncito']],
    ['Ajustes generales',['Imágenes','Botones y enlaces','Colores']]
  ];
  const topSections=menu[0][1].filter(s=>!['Menú','Programa de peso','Mis guías','Pie de página'].includes(s));
  const headingKeys=['headline-es','index-html-56','training-title-es','training-courses-es','training-experience-es','heading-habilitaciones-es','visit-title-es','index-html-23','heading-programas-es','office-title-es','index-html-34','heading-testimonios-es','heading-preguntas-es','heading-apoyo-es','heading-centros-es',null,'index-html-59'];
  const headerKey=s=>headingKeys[topSections.indexOf(s)];
  const sectionBlocks=()=>Object.entries(state.edits).filter(([k])=>k.startsWith('block:')).map(([,v])=>JSON.parse(v)).filter(b=>b.section==='Consultorio'&&b.lang==='es');
  const special=b=>b.section==='Consultorio'&&(b.title===SerpaDragon.marker||/^(Certificado|Sección|Publicaciones|Bloque) · /.test(b.title));
  const pageOrder=()=>JSON.parse(state.edits['order:es:Consultorio']||'[]').filter(k=>/^[pg]/.test(k));
  function sections(){
    const entries=topSections.map((s,i)=>({key:'p'+i,s}));
    for(const b of sectionBlocks())if(b.title.startsWith('Sección · '))entries.push({key:'g'+b.id,b,s:'g'+b.id});
    const keys=[...new Set([...pageOrder(),...entries.map(x=>x.key)])];
    return keys.map(k=>entries.find(e=>e.key===k)).filter(Boolean);
  }
  function displayName(s){
    const k=headerKey(s);
    if(k&&state?.fields[k]&&(state.edits[k]||['Consultorio','Formación académica','Formación continua','Formación y experiencia','Habilitaciones','Servicios'].includes(s)))return state.edits[k]||state.fields[k][2];
    if(state&&s==='Publicaciones')return sectionBlocks().find(b=>b.title.startsWith('Publicaciones · '))?.title.slice(16)||s;
    return fallbackName(s);
  }
  async function savePageOrder(keys){
    for(const lang of ['es','en']){
      const key='order:'+lang+':Consultorio';
      const order=[...keys,...JSON.parse(state.edits[key]||'[]').filter(k=>!/^([pg])/.test(k))];
      await api('order',{section:'Consultorio',lang,order});state.edits[key]=JSON.stringify(order);
    }
  }
  function pageEditor(section,b,creating=false){
    const k=headerKey(section),custom=creating||!!b;
    if(!custom&&!k)b=sectionBlocks().find(x=>x.title.startsWith('Publicaciones · '));
    const dialog=element('dialog');dialog.className='translate';const form=element('form');form.className='guide-form';
    const prefix=custom?'Sección · ':'Publicaciones · ';
    const value=k?(state.edits[k]??state.fields[k][2]):b?.title.slice(prefix.length)||(!custom?'Publicaciones':'');
    const english=k?(state.edits[state.pairs[k]]??state.fields[state.pairs[k]]?.[2]):b?.en?.title.slice(prefix.length);
    form.append(element('h2',creating?'Añadir sección':custom?'Editar sección':'Cambiar nombre de sección'));
    const field=control(form,'Nombre que aparecerá en la página',value,'text',k?200:140);field.required=true;
    const error=element('output');error.role='status';
    let body,file,url,clear=false,position;
    if(custom){
      if(b&&(b.body||b.file||b.url)){
      body=control(form,'Contenido',b?.body||'','textarea',16000);body.rows=6;
      file=control(form,'Imagen o PDF opcional','','file');file.accept='application/pdf,image/png,image/webp,image/jpeg';
      if(b?.file){const a=element('a','Abrir archivo actual');a.href=media(b.file);a.target='_blank';form.append(a,action('Quitar archivo',e=>{clear=true;a.remove();e.target.remove()}))}
      url=control(form,'Enlace opcional',b?.url||'','url',2048);url.placeholder='https://…';
      }
      const group=element('label','Posición');position=element('select');group.append(position);form.append(group);
      const list=sections();for(const row of list.filter(r=>r.s!==section))position.add(new Option('Antes de '+(row.b?.title.slice(10)||displayName(row.s)),row.key));
      position.add(new Option('Al final',''));
      position.value=creating?'p16':list[list.findIndex(x=>x.s===section)+1]?.key||'';
    }
    const buttons=element('div');buttons.className='actions';
    const submit=action('Revisar y publicar',null,true);submit.type='submit';
    buttons.append(action('Cancelar',()=>dialog.close()),submit);
    if(custom&&b)buttons.prepend(action('Eliminar sección',async()=>{
      if(!confirm('¿Eliminar esta sección y su archivo?'))return;
      try{for(const part of childParts(section))await api('block',{id:part.id,remove:true});await api('block',{id:b.id,remove:true});await refresh();renderRail();openSection('Portada');dialog.close()}catch(e){error.textContent=e.message}
    }));
    form.append(error,buttons);dialog.append(form);dialog.onclose=()=>dialog.remove();document.body.append(dialog);dialog.showModal();field.focus();
    form.onsubmit=async e=>{
      e.preventDefault();submit.disabled=true;
      try{
        const title=field.value.trim();if(!title)throw Error('Escribe el nombre de la sección.');
        const values={title,body:body?.value.trim()||''};
        const en=await reviewEnglish(values,{title:english,body:b?.en?.body},{title:field.maxLength,body:16000});
        let destination=section;
        if(k){
          await api('pair',{id:k,value:title,english:en.title});
          drafts.delete(k);drafts.delete(state.pairs[k]);
        }else{
          const id=b?.id||crypto.randomUUID();
          await api('block',{id,lang:'es',section:'Consultorio',title:prefix+title,body:values.body,url:url?.value.trim()||'',label:'',fold:false,clear,upload:await readUpload(file),en:{title:prefix+en.title,body:en.body||''}});
          if(custom){
            destination='g'+id;
            const keys=sections().map(x=>x.key).filter(key=>key!=='g'+id);
            keys.splice(position.value?keys.indexOf(position.value):keys.length,0,'g'+id);
            await savePageOrder(keys);
          }
        }
        await refresh();renderRail();openSection(destination);
        dialog.close();status.textContent='Sección publicada.';
      }catch(err){error.textContent=err.message}finally{submit.disabled=false}
    };
  }
  async function readUpload(file){
    const f=file?.files?.[0];if(!f)return '';
    if(f.size>(f.type==='application/pdf'?1400000:640000))throw Error('Máximo 1,4 MB para PDF o 640 KB para imagen.');
    return new Promise((ok,fail)=>{const reader=new FileReader();reader.onload=()=>ok(reader.result);reader.onerror=()=>fail(Error('No se pudo leer el archivo.'));reader.readAsDataURL(f)});
  }
  const kinds={text:'Texto',fold:'Desplegable',image:'Imagen',pdf:'PDF',link:'Enlace'};
  const paths24={text:'M4 5h16M12 5v15M8 20h8',fold:'M3 5h18v14H3z M8 10l4 4 4-4',image:'M3 4h18v16H3z M3 17l6-6 4 4 3-3 5 5 M16 8h.1',pdf:'M5 3h9l5 5v13H5z M14 3v6h5 M8 13h8 M8 17h5',link:'M10 14l4-4 M8 10l-3 3a4.2 4.2 0 0 0 6 6l3-3 M10 8l3-3a4.2 4.2 0 0 1 6 6l-3 3',add:'M12 4v16M4 12h16'};
  function icon24(type){
    const i=element('span');i.className='tool-icon';
    i.innerHTML='<svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" fill="none" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths24[type]+'"/></svg>';return i;
  }
  function childParts(key){
    const order=JSON.parse(state.edits['order:es:Consultorio']||'[]');
    const prefix='Bloque · '+key+' · ';
    return sectionBlocks().filter(b=>b.title.startsWith(prefix)).map(b=>{
      const [kind,...title]=b.title.slice(prefix.length).split(' · ');
      return {...b,kind,display:title.join(' · '),prefix:prefix+kind+' · '};
    }).sort((a,b)=>(order.includes('b'+a.id)?order.indexOf('b'+a.id):1e6)-(order.includes('b'+b.id)?order.indexOf('b'+b.id):1e6)||a.created-b.created);
  }
  function keepParts(){
    const ids=new Set(sectionBlocks().filter(b=>b.title.startsWith('Bloque · ')).map(b=>'b'+b.id));
    return JSON.parse(state.edits['order:es:Consultorio']||'[]').filter(k=>ids.has(k));
  }
  function tools24(key,host,empty,primary){
    const parts=childParts(key);
    const box=element('div');box.className='toolbox '+(empty&&!parts.length?'tiles':'bubbles');
    const slot=element('div'),list=element('div');list.className='parts-list';
    host.append(box,slot,list);
    function tool(kind,name,fn){
      const button=action('',fn);button.className='insert-tool';button.title=name;button.setAttribute('aria-label',name);
      button.append(icon24(kind),element('span',name));box.append(button);
    }
    if(primary)tool('add',primary.textContent,()=>primary.click());
    for(const [kind,label] of Object.entries(kinds))tool(kind,'Añadir '+label.toLowerCase(),()=>editor(kind));
    async function reload(){await refresh();showCategory(selected)}
    function editor(kind,b){
      const form=element('form');form.className='guide-form picture part-editor';slot.replaceChildren(form);
      form.append(element('h3',(b?'Editar ':'Añadir ')+kinds[kind].toLowerCase()));
      const name=control(form,kind==='fold'?'Título del desplegable':kind==='link'?'Texto del enlace':'Título',b?.display||'','text',92);name.required=true;
      const body=control(form,kind==='image'?'Descripción de la imagen':'Contenido',b?.body||'','textarea',16000);body.rows=4;body.required=kind==='text';
      const file=control(form,kind==='pdf'?'Documento PDF · hasta 1,4 MB':'Imagen hasta 640 KB o PDF hasta 1,4 MB','','file');
      file.accept=kind==='pdf'?'application/pdf':kind==='image'?'image/png,image/jpeg,image/webp':'image/png,image/jpeg,image/webp,application/pdf';
      file.required=['pdf','image'].includes(kind)&&!b?.file;file.parentNode.hidden=kind==='link';
      let clear=false;
      if(b?.file){
        const a=element('a','Ver archivo actual');a.href=media(b.file);a.target='_blank';a.rel='noopener';form.append(a);
        if(!['pdf','image'].includes(kind))form.append(action('Quitar archivo',e=>{clear=true;a.remove();e.target.remove()}));
      }
      const url=control(form,kind==='link'?'Dirección web':'Enlace opcional',b?.url||'','url',2048);url.required=kind==='link';url.placeholder='https://…';
      const row=element('div');row.className='actions';const save=action('Revisar y publicar',null,true);save.type='submit';
      const msg=element('output');msg.role='status';row.append(action('Cancelar',()=>slot.replaceChildren()),save);form.append(msg,row);
      form.onsubmit=async e=>{
        e.preventDefault();save.disabled=true;
        try{
          const title=name.value.trim(),text=body.value.trim(),link=url.value.trim();
          if(!title||link&&!/^https:\/\//i.test(link))throw Error('Escribe un título y utiliza enlaces HTTPS.');
          const upload=await readUpload(file);
          if(kind==='fold'&&!text&&!link&&!upload&&(!b?.file||clear))throw Error('Añade contenido al desplegable.');
          if(upload&&((kind==='image'&&!upload.startsWith('data:image/'))||(kind==='pdf'&&!upload.startsWith('data:application/pdf;'))))throw Error('Revisa el tipo de archivo.');
          const prefix='Bloque · '+key+' · '+kind+' · ';
          const en=await reviewEnglish({title,body:text},{title:b?.en?.title?.slice(prefix.length),body:b?.en?.body},{title:92,body:16000});
          await api('block',{id:b?.id||crypto.randomUUID(),section:'Consultorio',lang:'es',title:prefix+title,body:text,label:'',url:link,fold:kind==='fold',upload,clear,en:{title:prefix+en.title,body:en.body||''}});
          await reload();status.textContent='Contenido publicado.';
        }catch(err){msg.textContent=err.message}finally{save.disabled=false}
      };
      name.focus();form.scrollIntoView({block:'nearest'});
    }
    let drag=null;
    async function move(from,to){
      if(from===null||from===to||!parts[to])return;
      const next=parts.map(b=>'b'+b.id);next.splice(to,0,next.splice(from,1)[0]);
      list.inert=true;
      try{
        for(const lang of ['es','en']){
          const order=JSON.parse(state.edits['order:'+lang+':Consultorio']||'[]').filter(k=>!next.includes(k)).concat(next);
          await api('order',{section:'Consultorio',lang,order});
        }
        await reload();status.textContent='Orden publicado.';
      }catch(e){status.textContent=e.message}finally{list.inert=false}
    }
    parts.forEach((b,i)=>{
      const row=element('div');row.className='part-row';row.draggable=true;
      row.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',b.id)};
      row.ondragover=e=>{if(drag!==null){e.preventDefault();row.classList.add('drop')}};
      row.ondragleave=()=>row.classList.remove('drop');
      row.ondrop=e=>{e.preventDefault();row.classList.remove('drop');move(drag,i);drag=null};
      row.ondragend=()=>{drag=null;list.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))};
      const label=element('div');label.append(element('small',kinds[b.kind]),element('strong',b.display));
      const up=action('↑',()=>move(i,i-1)),down=action('↓',()=>move(i,i+1));up.disabled=!i;down.disabled=i===parts.length-1;
      up.setAttribute('aria-label','Subir '+b.display);down.setAttribute('aria-label','Bajar '+b.display);
      row.append(element('span','⠿'),icon24(b.kind),label,up,down,action('Editar',()=>editor(b.kind,b)),action('Eliminar',async()=>{
        if(!confirm('¿Eliminar «'+b.display+'» y su archivo?'))return;
        try{await api('block',{id:b.id,remove:true});await reload()}catch(e){status.textContent=e.message}
      }));
      list.append(row);visibleFields.push({filter(q){row.hidden=!normalize(b.display+' '+b.body).includes(q);return !row.hidden}});
    });
  }
  function personal24(b){
    title.textContent=b.title.slice(10);
    languageLabel.hidden=true;visibleFields=[];fieldList.replaceChildren();
    const rename=action('✎ Cambiar nombre',()=>pageEditor(selected,b));rename.classList.add('rename-current');title.after(rename);
    const old=!!(b.body||b.file||b.url);
    const host=element('div');fieldList.append(host);tools24(selected,host,!old);
    if(old)fieldList.prepend(action('Editar contenido inicial',()=>pageEditor(selected,b)));
    if(old||childParts(selected).length){
      const view=element('a','Ver sección');view.className='section-preview';view.href='/consulta/#seccion-'+b.id;view.target='_blank';title.parentNode.append(view);
    }
    applySearch();
  }
  function renderRail(){
    categories.replaceChildren();sectionChoice.replaceChildren();
    const list=sections();
    let drag=null;
    async function move(from,to){
      if(from===to)return;
      const keys=list.map(x=>x.key);keys.splice(to,0,keys.splice(from,1)[0]);
      categories.inert=true;
      try{await savePageOrder(keys);status.textContent='Orden de secciones publicado.'}catch(err){status.textContent=err.message}
      finally{categories.inert=false;renderRail()}
    }
    for(const [heading,items] of menu){
      const group=element('optgroup');group.label=heading;sectionChoice.append(group);
      const buttons=element('div');buttons.className='category-buttons';
      categories.append(element('h3',heading),buttons);
      function add(s,parent=buttons,b){
        const name=b?.title.slice(10)||displayName(s);
        group.append(new Option(name,s));
        const option=element('button',name);option.type='button';option.dataset.sectionKey=s;
        option.setAttribute('aria-current',String(s===selected));
        option.onclick=()=>openSection(s);
        parent.append(option);
      }
      if(heading!=='Página principal'){items.forEach(x=>add(x));continue}
      const plus=action('＋ Añadir sección',()=>pageEditor('',null,true));plus.className='new-section';buttons.append(plus);
      add('Menú');
      list.forEach(({s,b},i)=>{
        const row=element('div');row.className='rail-row';buttons.append(row);
        const handle=action('⠿',()=>{});handle.className='rail-tool grip';handle.draggable=true;
        handle.title='Arrastra o usa las flechas ↑ ↓';handle.setAttribute('aria-label','Mover '+(b?.title.slice(10)||displayName(s)));
        handle.onkeydown=e=>{const step=e.key==='ArrowUp'?-1:e.key==='ArrowDown'?1:0;if(step&&list[i+step]){e.preventDefault();move(i,i+step)}};
        handle.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',s);e.dataTransfer.effectAllowed='move'};
        handle.ondragend=()=>{drag=null;row.parentNode?.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))};
        row.ondragover=e=>{if(drag!==null){e.preventDefault();row.classList.add('drop')}};
        row.ondragleave=()=>row.classList.remove('drop');
        row.ondrop=e=>{if(drag===null)return;e.preventDefault();row.classList.remove('drop');move(drag,i);drag=null};
        row.append(handle);add(s,row,b);
        const pencil=action('✎',()=>pageEditor(s,b));pencil.className='rail-tool';pencil.title='Editar nombre de sección';pencil.setAttribute('aria-label','Editar '+(b?.title.slice(10)||displayName(s)));row.append(pencil);
        if(s==='Biblioteca')add('Mis guías');
        if(s==='Servicios')add('Programa de peso');
      });
      add('Pie de página');
    }
    sectionChoice.add(new Option('＋ Añadir sección','add-section'));
    sectionChoice.value=selected||'Portada';
    sectionChoice.onchange=()=>{const key=sectionChoice.value,b=list.find(r=>r.s===key)?.b;if(key==='add-section'){sectionChoice.value=selected;pageEditor(key,b,!b)}else openSection(key)};
  }
  function attachmentControls(form,id){
    const key=id.replace(/-(es|en)$/,''),name='Certificado · '+key;
    const b=sectionBlocks().find(x=>x.title===name);
    const original=state.edits['cert:'+key.slice(9)];
    const current=b?.url||b?.file||original;
    const box=element('fieldset');box.className='cert-options';
    box.append(element('legend','Certificado oficial · ambos idiomas'));
    const select=element('select');select.add(new Option('Adjuntar PDF','pdf'));select.add(new Option('Enlazar página web','url'));
    select.value=b?.url?'url':'pdf';box.append(select);
    const file=control(box,'PDF público · hasta 1,4 MB','','file');file.accept='application/pdf';
    const url=control(box,'URL del certificado',b?.url||'','url',2048);url.placeholder='https://…';
    function mode(){url.disabled=url.parentNode.hidden=select.value!=='url';file.disabled=file.parentNode.hidden=select.value!=='pdf'}
    select.onchange=mode;mode();
    const msg=element('output');msg.role='status';
    const controls=element('div');controls.className='actions';
    async function save(remove){
      controls.inert=true;
      try{
        const upload=!remove&&!file.disabled?await readUpload(file):'';
        const dest=!remove&&!url.disabled?url.value.trim():'';
        if(!remove&&!upload&&!/^https:\/\//i.test(dest))throw Error('Elige un PDF o escribe un enlace HTTPS.');
        if(remove){
          if(b)await api('block',{id:b.id,remove:true});
          if(original)await api('certificate',{id:key+'-es',remove:true});
        }else{
          await api('block',{id:b?.id||crypto.randomUUID(),section:'Consultorio',lang:'es',title:name,body:'',url:dest,label:'',fold:false,clear:!!dest,upload,en:{title:name}});
          if(original)await api('certificate',{id:key+'-es',remove:true});
        }
        await refresh();showCategory(selected);status.textContent=remove?'Certificado retirado.':'Certificado publicado.';
      }catch(e){msg.textContent=e.message}finally{controls.inert=false}
    }
    if(current){
      const a=element('a','Ver certificado actual');a.href=media(current);a.target='_blank';a.rel='noopener';box.append(a);
      controls.append(action('Quitar certificado',()=>save(true)));
    }
    controls.append(action(current?'Reemplazar certificado':'Publicar certificado',()=>save(false)));
    box.append(controls,msg);form.append(box);
  }
  const sectionChoice=panel.querySelector('#section-choice');
  const localImages={'Menú':['logo'],'Portada':['detalle'],'Perfil profesional':['retrato'],'Consultorio':['recepcion','portada','pared','biblioteca'],'Pie de página':['logo']};
  const imagesBySection=section=>localImages[section]?.map(key=>'image-'+key)||[];
  function openSection(category){
    status.textContent='';search.value='';showCategory(category);
    window.scrollTo({top:0,behavior:'instant'});
  }
  sectionChoice.onchange=()=>openSection(sectionChoice.value);
  let state;
  let selected;
  let visibleFields = [];
  const drafts = new Map();
  const element = (tag,text) => {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  };

  function degreeInputs(form,detail='',registration='',date=''){
    const institute=control(form,'Universidad o instituto',detail,'text',500);
    institute.required=true;
    const line=element('div');line.className='degree-line';form.append(line);
    const code=control(line,'Código o registro (opcional)',registration,'text',160);
    const when=control(line,'Fecha de expedición (opcional)',date,'text',80);
    when.placeholder='AAAA o DD/MM/AAAA';
    return ()=>({institution:institute.value.trim(),code:code.value.trim(),date:when.value.trim()});
  }
  function degreeCard(id){
    const lang=state.fields[id][4];
    const keys=['degree','degree-detail','acess'].map(k=>'training-'+k+'-'+lang);
    const read=k=>state.edits[k]??state.fields[k][2];
    const previous=keys.map(read),hidden=!!state.edits['hide:'+id];
    const card=element('details');card.className='edit-field';card.dataset.key=id;card.dataset.kind='text';
    const caption=element('summary');caption.append(element('small',hidden?'Oculto':'Título'),element('span',previous.filter(Boolean).join(' · ')));
    const form=element('form');form.className='guide-form';
    const title=control(form,'Título académico',previous[0],'text',500);title.required=true;
    const date=state.edits['degree-date-'+lang]||'';
    const suffix=date?' · '+date:'';
    const registration=date&&previous[2]===date?'':suffix&&previous[2].endsWith(suffix)?previous[2].slice(0,-suffix.length):previous[2];
    const readDetails=degreeInputs(form,previous[1],registration,date);
    const buttons=element('div');buttons.className='actions';
    const feedback=element('output');feedback.role='status';
    const save=action(lang==='es'?'Revisar y publicar':'Publicar cambios',null,true);save.type='submit';
    async function send(restore){
      save.disabled=true;
      try{
        const data={title:title.value.trim(),...readDetails()};
        const en=!restore&&lang==='es'?await reviewEnglish({title:data.title,institution:data.institution},{title:read(state.pairs[id]),institution:read(state.pairs[keys[1]])},{title:500,institution:500}):undefined;
        await api('degree',{lang,restore,data,en});
        await refresh();showCategory(selected);status.textContent='Formación académica actualizada.';
      }catch(err){feedback.textContent=err.message}finally{save.disabled=false}
    }
    buttons.append(save,action('Restaurar original',()=>{if(confirm('¿Restaurar la ficha original?'))send(true)}),action(hidden?'Volver a mostrar':'Quitar de la página',async()=>{
      try{await api('visibility',{id,hidden:!hidden});await refresh();showCategory(selected)}catch(err){feedback.textContent=err.message}
    }));
    form.onsubmit=e=>{e.preventDefault();send(false)};
    form.append(buttons,feedback);attachmentControls(form,id);card.append(caption,form);
    return {card,id,filter(q){card.hidden=!normalize(previous.join(' ')+' título universidad instituto código fecha').includes(q);return !card.hidden}};
  }
  function fieldCard(id,[,kind,fallback,label,lang,original]) {
    const card = element('details');
    card.className = 'edit-field';card.dataset.kind=kind;card.dataset.key=id;
    const caption = element('summary');
    card.addEventListener('toggle',()=>{if(card.open)card.scrollIntoView({block:'nearest',behavior:'instant'})});
    const summaryText = element('span');
    if(label==='Institución y fecha')card.classList.add('subfield');
    caption.append(element('small',label),summaryText);
    const form = element('form');
    const preview = element('div');
    const input = element(kind === 'text' ? 'textarea' : 'input');
    const upload = element('input');
    const inputLabel = element('label',kind === 'image' ? 'Dirección HTTPS de la imagen' : label);
    inputLabel.append(input);
    if (kind === 'text') {
      input.rows = fallback.length > 100 ? 4 : 2;
      input.maxLength = 8000;
    } else input.type = kind === 'color' ? 'color' : 'url';
    const feedback = element('output');
    feedback.setAttribute('aria-live','polite');
    const actions = element('div');
    actions.className = 'actions';
    const save = element('button','Publicar cambios');
    save.className = 'button primary';
    const reset = element('button','Restaurar original');
    reset.className = 'button outline';
    reset.type = 'button';
    actions.append(save,reset);
    if(kind==='text'){
      const hidden=!!state.edits['hide:'+id];
      if(hidden)caption.prepend(element('small','Oculto'));
      actions.append(action(hidden?'Volver a mostrar':(['Curso','Trayectoria'].includes(label)||selected==='Formación académica'&&label==='Título')?'Quitar de la página':selected==='Biblioteca'&&label==='Subtítulo'?'Ocultar guía completa':'Ocultar',async()=>{
        try{await api('visibility',{id,hidden:!hidden});await refresh();showCategory(selected)}
        catch(err){feedback.textContent=err.message}
      }));
    }

    if (kind === 'image') {
      upload.type = 'file';
      upload.accept = 'image/jpeg,image/png,image/webp';
      const uploadLabel = element('label','Subir foto (JPG, PNG o WebP, hasta 640 KB)');
      uploadLabel.append(upload);
      form.append(preview,inputLabel,uploadLabel);
    } else form.append(inputLabel);
    if(label==='Curso'||label==='Trayectoria'||label==='Nombre del servicio')attachmentControls(form,id);
    if(kind==='video'){
      input.placeholder='https://…';
      form.append(element('p','Pega el enlace de tu video. Los archivos MP4 o WebM se reproducen en la portada. Otros enlaces se abren en una pestaña nueva. Deja el campo vacío para ocultarlo.'));
    }
    const linked=kind==='image'||original;
    const key='link:'+id;
    const dest=linked?destination(form,original?'Original · '+original:'Sin enlace personalizado',state.edits[key],lang):null;
    form.append(actions,feedback);
    card.append(caption,form);

    function update() {
      const saved = state.edits[id] ?? fallback;
      const draft = drafts.get(id);
      if (kind === 'image') {
        preview.replaceChildren();
        if (saved) {
          const img = element('img');
          img.className = 'image-preview';
          img.alt = label;
          img.referrerPolicy = 'no-referrer';
          img.src = media(saved);
          preview.append(img);
        } else {
          const tile = element('div');
          tile.className = 'image-preview guide-image ' + id.slice(6);
          tile.append(element('span'));
          preview.append(tile);
        }
        input.value = draft?.value ?? (state.edits[id]?.startsWith('https://') ? saved : '');
        input.placeholder = 'https://…';
      } else input.value = draft?.value ?? saved;
      if(kind==='image'&&saved){
        const thumb=element('img');thumb.src=media(saved);thumb.alt='';thumb.className='asset-thumb';thumb.loading='lazy';
        caption.querySelector('.asset-thumb')?.remove();caption.prepend(thumb);
      }
      summaryText.textContent = kind === 'text' ? (saved.trim().slice(0,110) || 'Sin texto') : kind === 'color' ? saved : kind==='video'?(saved?'Publicado':'Sin video'):'';
      reset.disabled = !Object.hasOwn(state.edits,id)&&!state.edits[key];
    }
    function filter(query) {
      const haystack = [label,fallback.slice(0,8000),state.edits[id] ?? '',input.value].join(' ');
      card.hidden = !normalize(haystack).includes(query);
      return !card.hidden;
    }
    input.addEventListener('input',() => drafts.set(id,{value:input.value}));
    async function commit(restore) {
      feedback.textContent = '';
      save.disabled = reset.disabled = true;
      try {
        const value = restore ? null : kind === 'image' ? await imageSource(upload,input.value||state.edits[id]||"") : input.value.trim();
        const other=state.pairs[id];
        if(other){
          const link=linked?(restore?'':dest.get()):undefined;
          if(!restore&&!value)throw Error('Escribe el texto o usa Quitar de la página.');
          const english=restore?null:(await reviewEnglish({value},{value:state.edits[other]??state.fields[other][2]})).value;
          await api('pair',{id,value,english,link});
          if(restore)delete state.edits[other];else state.edits[other]=english;
          drafts.delete(other);
          if(linked){state.edits[key]=link;state.edits['link:'+other]=link.replace(/^\/#/,'/en/#');dest.set(link)}
        }else if(linked){
          const link=restore?'':dest.get();
          await api('publishField',{id,value:value||null,link});
          state.edits[key]=link;dest.set(link);
        }else await api('edit',{id,value});
        if (restore || (linked&&!value)) delete state.edits[id];
        else state.edits[id] = value;
        drafts.delete(id);
        if(headingKeys.includes(id)){renderRail();title.textContent=displayName(selected)}
        upload.value = '';
        feedback.textContent = restore ? 'Se restauró el contenido original.' : 'Cambios publicados.';
        update();
      } catch(error) { feedback.textContent = error.message; }
      finally { save.disabled = false; reset.disabled = !Object.hasOwn(state.edits,id)&&!state.edits[key]; }
    }
    form.addEventListener('submit',event=>{event.preventDefault();commit(false);});
    reset.addEventListener('click',()=>commit(true));
    update();
    return {card,filter,id};
  }

  const normalize = value => value.normalize('NFD').replace(/\p{Diacritic}/gu,'').toLowerCase();
  function placement(section,lang,blocks=[]){
    const fields=Object.entries(state.fields).filter(([,v])=>v[0]===(section==='Carrusel'?'Biblioteca':section)&&v[4]===lang&&v[1]==='text');
    function names(kind){
      return fields.filter(([,v])=>v[3]===kind).map(([id,v])=>(state.edits['hide:'+id]?'Oculto · ':'')+(state.edits[id]||v[2]));
    }
    const text=names('Texto'),labels=names('Etiqueta'),buttons=names('Botón'),links=names('Enlace');
    const mapped={
      'Fotos del consultorio':imagesBySection('Consultorio').map(id=>state.fields[id][3]),
      'Formación académica':names('Título'),
      'Formación continua':names('Curso'),
      'Formación y experiencia':names('Trayectoria'),
      'Servicios':[...names('Nombre del servicio').slice(0,8),...buttons,...names('Nombre del servicio').slice(8)],
      'Perfil profesional':[text.at(-1)],
      'Biblioteca':['Carrusel de guías'],
      'Carrusel':names('Subtítulo'),
      'Datos de consulta':labels,
      'Contacto':labels,
      'Menú':[links[1],'Servicios',links[2],'Perfil profesional',links[3]],
      'Portada':[text[1],'Botones de la portada'],
      'Pie de página':[names('Dato')[0],labels.at(-1)],
      'Programa de peso':[...names('Subtítulo'),names('Dato')[0],'Aviso y reserva'],
      'Publicaciones':[]
    };
    const base=(mapped[section]||names('Tema')).map((name,i)=>({id:'o'+i,name:name||'Elemento '+(i+1)}));
    if(section==='Servicios')base.push(...base.splice(8,1));
    if(section==='Carrusel')base.unshift(...state.guides.map(g=>({id:'g'+g.id,name:g.title})));
    if(section==='Publicaciones')base.push(...state.posts.map(p=>({id:'p'+p.id,name:p.title})));
    base.push(...blocks.map(b=>({id:'b'+b.id,name:b.title,kind:b.fold?'Desplegable':b.file?'Archivo':'Contenido'})));
    const key='order:'+lang+':'+section;
    const previous=JSON.parse(state.edits[key]||'[]');
    const found=previous.map(id=>base.find(x=>x.id===id)).filter(Boolean);
    const extra=base.filter(x=>!previous.includes(x.id));
    const items=['Carrusel','Publicaciones'].includes(section)?extra.concat(found):found.concat(extra);
    function choose(form,id){
      const label=element('label','Posición en la sección'),select=element('select');
      const others=items.filter(x=>x.id!==id);
      for(const [i,x] of others.entries())select.add(new Option((i+1)+' · Antes de '+x.name.slice(0,48),i));
      select.add(new Option((others.length+1)+' · Al final',others.length));
      select.selectedIndex=items.some(x=>x.id===id)?items.findIndex(x=>x.id===id):others.length;
      label.append(select);form.append(label);
      return ()=>{const ids=others.map(x=>x.id);ids.splice(select.selectedIndex,0,id);return ids};
    }
    function open(){
      let draft=items.slice(),history=[],drag=null;
      const modal=element('dialog');modal.className='order-dialog';document.body.append(modal);
      const head=element('header'),foot=element('div'),list=element('ol'),message=element('output');
      message.setAttribute('role','status');
      const heading=element('h2',section==='Carrusel'?'Orden de las guías':section);
      heading.id='order-heading';modal.setAttribute('aria-labelledby',heading.id);
      head.append(element('small','ORDEN DE APARICIÓN'+(section==='Publicaciones'||originals.includes(section)?'':lang==='es'?' · ESPAÑOL':' · INGLÉS')),heading,element('p','Sube o baja cada elemento, arrástralo o selecciona su número de posición.'));
      if(section==='Publicaciones'&&items.length>30)head.append(element('p','La portada muestra las primeras 30 publicaciones.'));
      const undo=action('Deshacer',()=>{draft=history.pop();paint()});
      const cancel=action('Cancelar',()=>modal.close());
      const publish=action('Publicar orden',async()=>{
        const order=draft.map(x=>x.id);if(section==='Consultorio')order.unshift(...pageOrder(),...keepParts());
        modal.inert=true;message.textContent='Publicando…';
        try{
          await api('order',{section,lang,order});
          state.edits[key]=JSON.stringify(order);
          items.splice(0,items.length,...draft);sortButton.dispatchEvent(new Event('published'));
          modal.close();
          status.textContent='Orden publicado · '+section;
          const toast=element('div','✓ Orden publicado');toast.className='saved-order';toast.role='status';document.body.append(toast);setTimeout(()=>toast.remove(),3200);
        }catch(error){message.textContent=error.message}finally{modal.inert=false}
      },true);
      foot.className='order-actions';foot.append(message,undo,cancel,publish);modal.append(head,list,foot);
      modal.onclose=()=>modal.remove();
      function move(from,to){
        if(from===to||from<0||to<0||to>=draft.length)return;
        history.push(draft.slice());draft.splice(to,0,draft.splice(from,1)[0]);paint();
        const row=list.children[to];row.classList.add('moved');row.scrollIntoView({block:'nearest'});row.focus({preventScroll:true});
      }
      function paint(){
        list.replaceChildren();undo.disabled=!history.length;
        publish.disabled=draft.every((x,i)=>items[i]===x);
        message.textContent=publish.disabled?items.length+' elementos':'Cambios sin publicar';
        draft.forEach((x,i)=>{
          const row=element('li'),select=element('select'),name=element('span',x.name);
          row.tabIndex=-1;row.draggable=true;
          if(x.kind)name.prepend(element('small',x.kind));
          select.setAttribute('aria-label','Posición de '+x.name);
          draft.forEach((_,n)=>select.add(new Option(n+1,n)));select.selectedIndex=i;
          select.onchange=()=>move(i,select.selectedIndex);
          const controls=['Subir','Bajar'].map((label,n)=>{
            const delta=n?1:-1,b=element('button',label);
            b.type='button';b.disabled=!draft[i+delta];b.setAttribute('aria-label',label+' '+x.name);
            b.onclick=()=>move(i,i+delta);return b;
          });
          row.ondragstart=e=>{drag=i;e.dataTransfer.setData('text/plain',String(i))};
          row.ondragover=e=>{if(drag!==null){e.preventDefault();row.classList.add('over')}};
          row.ondragleave=()=>row.classList.remove('over');
          row.ondrop=e=>{e.preventDefault();row.classList.remove('over');if(drag!==null)move(drag,i);drag=null};
          row.ondragend=()=>{drag=null;list.querySelectorAll('.over').forEach(n=>n.classList.remove('over'))};
          row.append(select,name,...controls);list.append(row);
        });
      }
      paint();modal.showModal();
    }
    const sortButton=action(section==='Carrusel'?'Ordenar guías':section==='Fotos del consultorio'?'Ordenar fotos':'Ordenar',open);
    return {choose,items,button:sortButton};
  }
  function extras(section){
    const lang=languageLabel.hidden?'es':language.value;
    const menuLink=section==='Menú';
    const area=element('div'),bar=element('div'),slot=element('div');
    bar.className='actions';area.append(bar,slot);fieldList.prepend(area);
    const name=({'Servicios':'servicio','Biblioteca':'recurso','Perfil profesional':'información','Formación académica':'título','Formación y experiencia':'experiencia','Formación continua':'curso','Habilitaciones':'acreditación','Programas de salud':'programa','Testimonios':'testimonio','Preguntas frecuentes':'pregunta','Centros de atención':'centro','Menú':'enlace'})[section]||'contenido';
    bar.append(action('Añadir '+name,()=>edit({fold:section==='Preguntas frecuentes'}),true));
    if(!menuLink&&section!=='Habilitaciones'&&section!=='Formación académica'&&section!=='Preguntas frecuentes')bar.append(action('Añadir desplegable',()=>edit({fold:true})));
    if(section==='Formación académica')bar.append(action('Editar cursos',()=>openSection('Formación continua')));
    if(section==='Perfil profesional')bar.append(action('Añadir certificado',()=>edit({fold:true},true)));
    if(section==='Biblioteca')bar.append(action('Gestionar guías',()=>showCategory('Mis guías')));
    const allRecords=Object.entries(state.edits).filter(([k])=>k.startsWith('block:')).map(([,v])=>JSON.parse(v)).filter(b=>b.section===section&&b.lang===lang&&!special(b)).sort((a,b)=>a.created-b.created);
    const references=new Map();
    const blocks=allRecords.filter(b=>{
      const match=section==='Habilitaciones'&&b.title.match(/^Referencia · ([a-f0-9-]{36})$/);
      if(match){references.set(match[1],b);return false}
      return true;
    });
    const keyIndex=topSections.indexOf(section);
    if(keyIndex>=0){
      const primary=bar.firstElementChild;
      primary.remove();
      if(bar.firstElementChild?.textContent==='Añadir desplegable')bar.firstElementChild.remove();
      const host=element('div');area.prepend(host);
      tools24('p'+keyIndex,host,!blocks.length&&!visibleFields.length,primary);
    }
    if(keyIndex<0){
      for(const btn of bar.querySelectorAll('button'))if(btn.textContent.startsWith('Añadir ')){
        const caption=btn.textContent;btn.title=caption;btn.prepend(icon24(caption.includes('desplegable')?'fold':'add'));btn.classList.add('compact-add');
      }
    }
    const preview=element('a','Ver sección');
    if(optionalSections.includes(section)&&!blocks.length&&!childParts('p'+keyIndex).length){
      preview.hidden=true;
      area.append(element('p','Esta sección está oculta. Aparecerá al publicar el primer elemento.'+(section==='Testimonios'?' Usa solo testimonios autorizados y sin datos clínicos identificables.':'')));
    }
    const layout=placement(section,lang,blocks);
    if(!preview.hidden&&layout.items.length>1)bar.append(layout.button);
    const routes={'Formación académica':'#formacion','Formación continua':'#cursos','Formación y experiencia':'#formacion','Consultorio':'#consultorio','Habilitaciones':'#habilitaciones','Programas de salud':'#programas','Testimonios':'#testimonios','Preguntas frecuentes':'#preguntas','Apoyo al paciente':'#apoyo','Centros de atención':'#centros','Servicios':'#servicios','Perfil profesional':'#consulta','Datos de consulta':'#telemedicina','Biblioteca':'#guias','Contacto':'#contacto','Pie de página':'#pie','Programa de peso':'#programa','Portada':'#recepcion','Menú':''};
    const paths=['nutricion','rehabilitacion','familias','cirugia','emergencia'];

    preview.href=originals.includes(section)?(lang==='en'?'/en/':'/')+paths[originals.indexOf(section)]+'/':(lang==='en'?'/en/':'/')+(routes[section]||'');
    preview.href='/consulta'+preview.getAttribute('href');preview.target='_blank';preview.rel='noopener';preview.className='section-preview';bar.append(preview);
    if(section==='Biblioteca')bar.append(placement('Carrusel',lang).button);
    title.parentElement.append(preview);
    for(const b of blocks){
      const row=element('div');row.className='guide-row';
      if(section==='Habilitaciones'&&b.file?.endsWith('.img')){
        const icon=element('img');icon.className='asset-thumb';icon.alt='';icon.src=media(b.file);row.append(icon);
      }
      row.append(element('strong',(b.fold&&section!=='Habilitaciones'?'Desplegable · ':'')+b.title),action('Editar',()=>edit(b)),action('Eliminar',async event=>{
        if(!confirm('¿Eliminar «'+b.title+'» y su archivo?'))return;
        event.target.disabled=true;
        try{await api('block',{id:b.id,remove:true});if(references.has(b.id))await api('block',{id:references.get(b.id).id,remove:true});await refresh();showCategory(selected)}
        catch(err){event.target.disabled=false;alert(err.message)}
      }));
      row.dataset.block='b'+b.id;area.append(row);
      visibleFields.push({filter(q){row.hidden=!normalize(b.title+' '+b.body).includes(q);return !row.hidden}});
    }
    // Place editable rows in their published order without rebuilding open forms.
    if(section==='Consultorio'){
      const gallery=placement('Fotos del consultorio',lang);
      const photos=imagesBySection(section).map(id=>visibleFields.find(x=>x.id===id).card);
      const arrangePhotos=()=>{for(const x of gallery.items)fieldList.append(photos[Number(x.id.slice(1))])};
      arrangePhotos();gallery.button.addEventListener('published',arrangePhotos);
      bar.prepend(gallery.button);
    }
    const rows=new Map([...area.querySelectorAll('[data-block]')].map(node=>[node.dataset.block,[node]]));
    const parts=visibleFields.filter(x=>x.card&&x.id&&state.fields[x.id][1]==='text');
    const ofType=type=>parts.filter(x=>state.fields[x.id][3]===type);
    const put=(i,group)=>rows.set('o'+i,group.map(x=>x.card));
    if(section==='Servicios'){
      ofType('Elemento de lista').forEach((x,i)=>put(i<8?i:i+1,[ofType('Nombre del servicio')[i],x]));
      put(8,ofType('Botón'));
    }else if(section==='Formación académica'){
      put(0,[...ofType('Título'),...ofType('Universidad'),...ofType('Código ACESS')]);
    }else if(section==='Formación continua'){
      ofType('Curso').forEach((x,i)=>put(i,parts.slice(parts.indexOf(x),parts.indexOf(x)+2)));
    }else if(section==='Formación y experiencia'){
      ofType('Trayectoria').forEach((x,i)=>put(i,parts.slice(parts.indexOf(x),parts.indexOf(x)+2)));

    }else if(section==='Perfil profesional'){
      put(0,ofType('Texto').slice(-1));
    }else if(section==='Datos de consulta'){
      const strip=parts.filter(x=>!x.id.startsWith('visit-title'));
      for(let i=0;i<3;i++)put(i,strip.slice(3*i,3*i+3));
      ofType('Encabezado').forEach(x=>area.after(x.card));
    }else if(section==='Portada'){
      put(0,ofType('Texto').slice(-1));put(1,ofType('Botón'));
    }else if(section==='Biblioteca'){
      const group=parts.slice(-20);
      const order=placement('Carrusel',lang).items.filter(x=>x.id.startsWith('o'));
      put(0,order.flatMap(x=>group.slice(Number(x.id.slice(1))*4,Number(x.id.slice(1))*4+4)));
    }else if(section==='Contacto'){
      const terms=ofType('Etiqueta');
      terms.forEach((x,i)=>put(i,parts.slice(parts.indexOf(x),terms[i+1]?parts.indexOf(terms[i+1]):undefined)));
    }else if(originals.includes(section)){
      const topics=ofType('Tema');
      topics.forEach((x,i)=>put(i,parts.slice(parts.indexOf(x),parts.indexOf(x)+2)));
    }
    const sortRows=()=>{
      for(const item of layout.items)if(rows.has(item.id))fieldList.append(...rows.get(item.id));
    };
    sortRows();layout.button.addEventListener('published',sortRows);
    if(layout.items.length>1&&['Formación académica','Formación continua','Formación y experiencia','Servicios'].includes(section)){
      let moving=null;
      layout.items.forEach(item=>{
        const group=rows.get(item.id);if(!group?.length)return;
        const head=group[0].querySelector('summary')||group[0];
        const grip=element('span','⠿');grip.className='sort-grip';grip.draggable=true;grip.title='Arrastrar para cambiar de posición';head.prepend(grip);
        grip.onclick=e=>{e.stopPropagation();e.preventDefault()};
        grip.ondragstart=e=>{moving=item;e.dataTransfer.setData('text/plain',item.id);e.dataTransfer.effectAllowed='move'};
        grip.ondragend=()=>{moving=null;fieldList.querySelectorAll('.drop').forEach(n=>n.classList.remove('drop'))};
        for(const card of group){
          card.ondragover=e=>{if(moving){e.preventDefault();card.classList.add('drop')}};
          card.ondragleave=()=>card.classList.remove('drop');
          card.ondrop=async e=>{
            card.classList.remove('drop');if(!moving||moving===item)return;e.preventDefault();
            const draft=layout.items.slice(),from=draft.indexOf(moving),to=draft.indexOf(item);
            draft.splice(to,0,draft.splice(from,1)[0]);moving=null;
            const order=draft.map(x=>x.id);
            fieldList.inert=true;
            try{
              await api('order',{section,lang,order});
              state.edits['order:'+lang+':'+section]=JSON.stringify(order);
              layout.items.splice(0,layout.items.length,...draft);sortRows();status.textContent='Orden publicado.';
            }catch(err){status.textContent=err.message}finally{fieldList.inert=false}
          };
        }
      });
    }
    function credentialEditor(b){
      const id=b.id||crypto.randomUUID(),reference=references.get(id);
      const originalPdf=b.file?.endsWith('.pdf')?b.file:'';
      const oldImage=b.file?.endsWith('.img')?b.file:'';
      const oldFile=reference?.file||originalPdf;
      const imageLink=reference?reference.url:b.url;
      const form=element('form');form.className='guide-form picture credential-editor';slot.replaceChildren(form);
      form.append(element('h3',b.id?'Editar acreditación':'Nueva acreditación'));
      const position=layout.choose(form,'b'+id);
      function group(name){
        const part=element('fieldset');part.append(element('legend',name));form.append(part);return part;
      }
      function choice(parent,text,options,value){
        const label=element('label',text),select=element('select');
        for(const [v,name] of options)select.add(new Option(name,v));
        select.value=value;label.append(select);parent.append(label);return select;
      }
      const first=group('1 · Insignia');
      const preview=element('img');preview.alt='Vista previa de la insignia';preview.hidden=!oldImage;
      if(oldImage)preview.src=media(oldImage);
      first.append(preview);
      const photo=control(first,'Imagen · JPG, PNG o WebP hasta 640 KB','','file');photo.accept='image/jpeg,image/png,image/webp';
      let clear=false,clearFile=false;
      if(oldImage)first.append(action('Quitar imagen',e=>{photo.value='';preview.hidden=true;clear=true;e.target.remove()}));
      photo.onchange=()=>{if(photo.files[0]){preview.src=URL.createObjectURL(photo.files[0]);preview.hidden=false}};
      const mode=choice(first,'Al tocar la imagen',[['zoom','Ampliar imagen'],['url','Abrir enlace de referencia']],imageLink?'url':'zoom');
      const url=control(first,'URL de referencia de la imagen',imageLink||'','url',2048);
      const second=group('2 · Información desplegable');
      const name=control(second,'País o nombre de la certificación',b.title||'','text',160);name.required=true;
      const body=control(second,'Información que aparece al abrir el título',b.body||'','textarea',16000);body.rows=7;
      const third=group('3 · Certificado oficial');
      const file=control(third,'PDF público independiente · hasta 1,4 MB','','file');file.accept='application/pdf';
      if(oldFile){
        const current=element('a','Ver PDF actual');current.href=media(oldFile);current.target='_blank';current.rel='noopener';
        third.append(current,action('Quitar PDF',e=>{clearFile=true;file.value='';current.remove();e.target.remove();sync()}));
      }
      const route=choice(third,'Destino de «VISUALIZAR EL CERTIFICADO OFICIAL»',[['pdf','Abrir el PDF'],['url','Abrir una página web'],['none','No mostrar el enlace']],b.url?'url':oldFile&&(!reference||reference.fold)?'pdf':'none');
      const target=control(third,'URL del certificado oficial',b.url||'','url',2048);
      function sync(){
        for(const [field,show] of [[url,mode.value==='url'],[target,route.value==='url']]){
          field.parentElement.hidden=!show;field.disabled=!show;field.required=show;field.placeholder='https://…';
        }
        file.required=route.value==='pdf'&&(!oldFile||clearFile);
      }
      mode.onchange=route.onchange=sync;file.onchange=()=>{if(file.files.length)route.value='pdf';sync()};sync();
      const save=action(lang==='es'?'Revisar y publicar':'Publicar',null,true);save.type='submit';
      const msg=element('output');msg.role='status';
      const actions=element('div');actions.className='actions';actions.append(save,action('Cancelar',()=>slot.replaceChildren()));form.append(msg,actions);
      form.onsubmit=async e=>{
        e.preventDefault();save.disabled=true;let saved=false;
        try{
          const link=mode.value==='url'?url.value.trim():'';
          const official=route.value==='url'?target.value.trim():'';
          if([link,official].some(x=>x&&!/^https:\/\//i.test(x)))throw Error('Usa direcciones HTTPS.');
          if(link&&!photo.files[0]&&(!oldImage||clear))throw Error('Añade la imagen para utilizar su enlace.');
          if(originalPdf&&photo.files[0]&&!file.files[0]&&!clearFile)throw Error('Vuelve a seleccionar el PDF original para conservarlo junto a la imagen.');
          const upload=photo.files[0]?await imageSource(photo,''):'';
          if(upload&&!/^data:image\/(jpeg|webp|png);/.test(upload))throw Error('Elige una imagen JPG, PNG o WebP.');
          let pdf='';
          if(file.files[0]){
            if(file.files[0].size>1400000)throw Error('El PDF supera 1,4 MB.');
            pdf=await new Promise((ok,fail)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>fail(Error('No se pudo leer el PDF.'));r.readAsDataURL(file.files[0])});
            if(!pdf.startsWith('data:application/pdf;base64,JVBERi0'))throw Error('Selecciona un PDF válido.');
          }
          const values={title:name.value.trim(),body:body.value.trim()};
          if(!values.title)throw Error('Escribe el país o el nombre de la certificación.');
          const en=lang==='es'?await reviewEnglish(values,b.en||{},{title:160,body:16000}):undefined;
          msg.textContent='Publicando…';
          const refTitle='Referencia · '+id;
          const showPdf=route.value==='pdf',refId=reference?.id||crypto.randomUUID();
          const label=showPdf?'PDF':'Referencia';
          const text='VISUALIZAR EL CERTIFICADO OFICIAL';
          if(en)en.label='VIEW OFFICIAL CERTIFICATE';
          await api('block',{id,section,lang,...values,en,order:position(),label:text,url:official,fold:true,upload,clear:originalPdf?clearFile||!!pdf:clear});
          saved=true;
          if(reference||pdf||link!==official||oldFile){
            await api('block',{id:refId,section,lang,title:refTitle,body:'',url:link,label,fold:showPdf,upload:pdf,clear:clearFile,en:lang==='es'?{title:refTitle,label}:undefined});
          }
          await refresh();showCategory(selected);status.textContent='Acreditación publicada.';
        }catch(err){if(saved){b.id=id;msg.textContent='Se guardó la ficha. Revisa los archivos y enlaces antes de volver a publicar. '+err.message}else msg.textContent=err.message}finally{save.disabled=false}
      };
      form.scrollIntoView({block:'start'});
    }
    function edit(b,certificate=false){
      if(section==='Habilitaciones')return credentialEditor(b);
      const id=b.id||crypto.randomUUID();
      const form=element('form');form.className='guide-form picture';slot.replaceChildren(form);
      form.append(element('h3',certificate?'Nuevo certificado':b.id?'Editar elemento':b.fold?'Nuevo desplegable':'Añadir '+name));
      const baseOrder=layout.choose(form,'b'+id);const getOrder=()=>section==='Consultorio'?[...pageOrder(),...keepParts(),...baseOrder()]:baseOrder();
      const heading=control(form,certificate?'Nombre del certificado':section==='Formación continua'?'Nombre del curso':'Título',b.title);heading.required=true;
      const fold=element('input');fold.type='checkbox';fold.checked=!!b.fold;
      const mode=element('label','Mostrar como desplegable');if(section==='Formación académica'){fold.checked=false;mode.hidden=true}mode.prepend(fold);form.append(mode);
      const academic=section==='Formación académica';
      const details=academic?degreeInputs(form,b.institution??b.body??'',b.code,b.date):null;
      const body=control(form,section==='Formación continua'?'Institución, fecha y detalles':'Descripción',b.body,'textarea',16000);body.rows=4;if(academic)body.parentElement.hidden=true;
      const file=control(form,section==='Formación continua'?'Certificado público · PDF hasta 1,4 MB':'Archivo público opcional · PDF hasta 1,4 MB o JPG, PNG, WebP hasta 640 KB','','file');
      file.accept='application/pdf,image/jpeg,image/png,image/webp';
      let clear=false;
      if(b.file){
        const view=element('a','Ver archivo actual');view.href=media(b.file);view.target='_blank';
        form.append(view,action('Quitar archivo',event=>{clear=true;view.remove();event.target.remove()}));
      }
      const url=control(form,menuLink?'Destino':'Enlace opcional',b.url,'text',2048);url.placeholder='https://… o /ruta/';url.required=menuLink;
      const label=control(form,'Texto del enlace',b.label,'text',100);
      const credential=certificate||['Formación académica','Formación continua','Formación y experiencia'].includes(section);
      if(credential){
        url.parentElement.firstChild.textContent='URL del certificado oficial (opcional)';
        label.value='';label.parentElement.hidden=true;
        if(section!=='Formación y experiencia'){mode.hidden=true;fold.checked=false}
        file.accept='application/pdf';file.parentElement.firstChild.textContent='Certificado oficial · PDF opcional hasta 1,4 MB';
        file.onchange=()=>{if(file.files[0])url.value=''};
        url.oninput=()=>{if(url.value)file.value=''};
      }
      if(menuLink)for(const input of [fold,body,file,label])input.parentElement.hidden=true;
      const save=action('Publicar',null,true),msg=element('output');save.type='submit';msg.role='status';
      form.append(msg,save,action('Cancelar',()=>slot.replaceChildren()));
      form.onsubmit=async event=>{
        event.preventDefault();save.disabled=true;msg.textContent='Publicando…';
        try{
          let upload='';
          const f=file.files[0];
          if(f){
            if(f.size>(f.type==='application/pdf'?1400000:640000))throw Error('El archivo supera el tamaño permitido.');
            upload=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(reader.result);reader.onerror=()=>reject(Error('Error de lectura'));reader.readAsDataURL(f)});
          }
          if(credential&&url.value.trim()){
            if(!/^https:\/\//i.test(url.value.trim()))throw Error('Usa una dirección HTTPS.');
            clear=true;
          }
          const info=details?.();
          if(academic)body.value=[info.institution,info.code,info.date].filter(Boolean).join(' · ');
          const en=lang==='es'?await reviewEnglish({title:heading.value,...(academic?{institution:info.institution}:{body:body.value}),label:label.value},b.en||{},{title:160,institution:500,body:16000,label:100}):undefined;
          if(certificate&&url.value.trim()){label.value='VISUALIZAR EL CERTIFICADO OFICIAL';if(en)en.label='VIEW OFFICIAL CERTIFICATE'}
          if(academic&&en)en.body=[en.institution,info.code,info.date].filter(Boolean).join(' · ');
          await api('block',{id,en,...info,order:getOrder(),section,lang,title:heading.value.trim(),body:body.value,url:url.value.trim(),label:label.value,fold:fold.checked,upload,clear});
          await refresh();search.value='';showCategory(selected);status.textContent='Contenido publicado.';
        }catch(err){msg.textContent=err.message}finally{save.disabled=false}
      };
      heading.focus();form.scrollIntoView({block:'nearest'});
    }
  }

  function applySearch() {
    if(selected==="Mis guías")return;const query = normalize(search.value.trim());
    let matches = 0;
    for (const field of visibleFields) if (field.filter(query)) matches++;
    noFields.hidden = matches > 0;
  }
  const pageLabel=element('label','Página'),page=element('select');
  for(const p of ['Página principal',...originals])page.add(new Option(p,p));
  pageLabel.append(page);languageLabel.before(pageLabel);
  page.onchange=()=>{search.value='';showCategory(selected)};
  function dragonPanel(){
    const D=SerpaDragon,stored=sectionBlocks().find(b=>b.title===D.marker);
    const es=D.read(stored?.body),en=D.read(stored?.en?.body,true);
    title.textContent='Dragoncito';languageLabel.hidden=true;visibleFields=[];noFields.hidden=true;
    search.closest('.editor-filters').hidden=true;
    const form=element('form');form.className='dragon-form guide-form';
    fieldList.replaceChildren(form);
    const inputs=[],items=[],rules=[];
    const grid=element('div'),fields=element('div'),aside=element('div');
    grid.className='dragon-grid';aside.className='dragon-preview';grid.append(fields,aside);form.append(grid);
    function group(label,tip){
      const box=element('section');box.className='dragon-group';
      box.append(element('h3',label));if(tip)box.append(element('p',tip));fields.append(box);return box;
    }
    function select(parent,label,options,value){
      const l=element('label',label),s=element('select');
      for(const [v,text] of options)s.add(new Option(text,v));s.value=value;
      l.append(s);parent.append(l);return s;
    }
    function toggle(parent,label,value){
      const l=element('label',label),f=element('input');f.type='checkbox';f.checked=value;
      l.className='dragon-toggle';l.prepend(f);parent.append(l);return f;
    }
    function bilingual(parent,label,a,b,max,type='text'){
      const row=element('div');row.className='dragon-pair';parent.append(row);
      const first=control(row,label+' · ES',a||'',type,max),second=control(row,label+' · EN',b||'',type,max);
      first.required=second.required=true;second.lang='en';
      if(type==='textarea')first.rows=second.rows=3;
      const pair={first,second,initial:a||'',previous:b||'',max,label};inputs.push(pair);
      second.oninput=()=>{second.dataset.touched='yes'};
      return english=>(english?second:first).value.trim();
    }
    const base=group('Aparición','La hora corresponde al dispositivo del visitante.');
    const name=control(base,'Nombre del dragoncito (opcional)',es.name,'text',32);
    const seconds=control(base,'Mostrar opciones a los (segundos)',String(es.seconds),'number');seconds.required=true;seconds.min=0;seconds.max=3600;seconds.step=1;
    const frequency=select(base,'Frecuencia',[['always','En cada apertura'],['session','Una vez por sesión'],['daily','Una vez al día'],['off','No aparecer automáticamente']],es.frequency);
    const flight=toggle(base,'Vuelo por el centro (3 segundos)',es.flight),motion=toggle(base,'Saludar y parpadear',es.motion);
    const palette=group('Colores del dragoncito','Revisa los colores en la vista previa. Se aplican en ambos idiomas.');
    const bodyColor=control(palette,'Cuerpo y cola',es.bodyColor,'color'),goldColor=control(palette,'Alas, cresta y cuernos',es.goldColor,'color');
    const greeting=group('Saludo y mensaje','Puedes editar ambos idiomas y probar cada franja horaria.');
    const greet=toggle(greeting,'Saludar según la hora',es.greet);
    const greetings={};
    for(const [key,title] of [['morning','Mañana · 06–12 h'],['afternoon','Tarde · 12–19 h'],['night','Noche · 19–06 h'],['message','Mensaje de ayuda']]){
      greetings[key]=bilingual(greeting,title,es[key],en[key],key==='message'?170:50,key==='message'?'textarea':'text');
    }
    const shortcuts=group('Accesos rápidos','Puedes cambiar el texto y destino de cada botón, añadir otros o quitarlos.');
    const responses=group('Palabras clave y respuestas','Separa los términos o frases con comas. Se ignoran las tildes y las mayúsculas. Si coinciden varias reglas, se utiliza la frase más larga.');
    function record(isRule,a={},b={}){
      const parent=isRule?responses:shortcuts,rows=isRule?rules:items;
      const node=element('div');node.className='dragon-record';
      parent.insertBefore(node,parent.querySelector('.add-record'));
      const obj={node};rows.push(obj);
      if(isRule){
        obj.words=control(node,'Palabras clave para ambos idiomas',a.words||'','textarea',850);obj.words.required=true;obj.words.rows=3;
        obj.reply=bilingual(node,'Respuesta',a.reply,b.reply,340,'textarea');
      }
      obj.label=bilingual(node,'Texto del botón',a.label,b.label,70);
      obj.url=control(node,'Destino · HTTPS o #sección',a.url||'','text',1500);obj.url.required=true;obj.url.placeholder='https://… o #guias';
      node.append(action('Quitar '+(isRule?'regla':'botón'),()=>{node.remove();rows.splice(rows.indexOf(obj),1);preview()}));
    }
    es.buttons.forEach((a,i)=>record(false,a,en.buttons[i]));
    es.rules.forEach((a,i)=>record(true,a,en.rules[i]));
    for(const [box,label,isRule] of [[shortcuts,'＋ Añadir botón',false],[responses,'＋ Añadir regla',true]]){
      const add=action(label,()=>{record(isRule);box.querySelectorAll('.dragon-record')[box.querySelectorAll('.dragon-record').length-1].querySelector('input,textarea').focus();preview()});
      add.classList.add('add-record');box.append(add);
    }
    const build=english=>({
      name:name.value.trim(),bodyColor:bodyColor.value,goldColor:goldColor.value,timing:2,seconds:Number(seconds.value),frequency:frequency.value,flight:flight.checked,motion:motion.checked,greet:greet.checked,
      ...Object.fromEntries(Object.entries(greetings).map(([key,value])=>[key,value(english)])),
      buttons:items.map(row=>({label:row.label(english),url:row.url.value.trim()})),
      rules:rules.map(row=>({words:row.words.value.trim(),reply:row.reply(english),label:row.label(english),url:row.url.value.trim()}))
    });
    aside.append(element('h3','Vista previa'));
    const lang=select(aside,'Idioma',[['es','Español'],['en','English']],'es');
    const clock=select(aside,'Hora de prueba',[['now','Ahora'],['9','Mañana'],['15','Tarde'],['21','Noche']],'now');
    const demo=element('div'),replay=action('Repetir animación',()=>{demo.replaceChildren();preview()});
    aside.append(demo,replay);
    const query=control(aside,'Probar palabras clave','','search',120);query.placeholder='Ej. quiero agendar una cita';
    const result=element('div');result.className='dragon-answer';result.role='status';aside.append(result);
    function answer(){
      const english=lang.value==='en',config=build(english),rule=D.match(config,query.value);
      result.replaceChildren();
      if(!query.value.trim())return;
      if(rule&&D.safe(rule.url))D.response(result,rule,true,english);
      else result.textContent=rule?'Revisa la dirección de esta regla.':'Sin coincidencia. Se mostrarán los resultados de búsqueda normales.';
    }
    function preview(animate=true){
      const english=lang.value==='en',c=build(english),card=element('aside');
      c.buttons=c.buttons.filter(b=>D.safe(b.url));
      D.draw(card,c,()=>query.focus(),()=>{card.hidden=true},true,english,clock.value==='now'?undefined:Number(clock.value));
      if(!animate)card.classList.remove('fly','wave');
      demo.replaceChildren(card);answer();
    }
    const feedback=element('output');feedback.role='status';
    const save=element('button','Publicar en ambos idiomas');save.className='button primary';save.type='submit';
    const suggest=action('Sugerir traducciones',async()=>{
      const values={},outputs={};
      for(const [i,pair] of inputs.entries()){
        if(!form.contains(pair.first)||!pair.first.value.trim())continue;
        if(pair.first.value===pair.initial&&pair.second.value.trim())continue;
        if(!pair.second.value||pair.second.value===pair.previous){
          values[i]=pair.first.value;outputs[i]={value:'',dataset:{},maxLength:pair.max};
        }
      }
      if(!Object.keys(values).length){feedback.textContent='No hay traducciones pendientes.';return}
      suggest.disabled=true;
      try{
        await suggestEnglish(values,outputs,feedback,element('button'),{open:true});
        for(const [i,out] of Object.entries(outputs)){
          const p=inputs[i];
          if(out.value&&p.first.value===values[i]&&(!p.second.value||p.second.value===p.previous))p.second.value=out.value;
        }
        preview();
      }finally{suggest.disabled=false}
    });

    aside.append(suggest,feedback,save);
    form.oninput=e=>{if(e.target===query)answer();else if(e.target.tagName!=='SELECT')preview(false)};
    form.onchange=e=>{if(e.target!==query)preview()};
    form.onsubmit=async event=>{
      event.preventDefault();save.disabled=true;
      try{
        for(const r of [...items,...rules]){
          if(!D.safe(r.url.value.trim())){r.url.focus();throw Error('Usa una dirección HTTPS completa o una sección como #guias.')}
          if(r.words&&!r.words.value.split(/[,;\n]/).some(x=>x.trim()))throw Error('Escribe al menos una palabra para cada regla.');
        }
        if(inputs.some(x=>form.contains(x.first)&&(!x.first.value.trim()||!x.second.value.trim())))throw Error('Completa ambos idiomas.');
        const unchanged=inputs.filter(p=>form.contains(p.first)&&p.first.value!==p.initial&&p.previous&&p.second.value===p.previous);
        if(unchanged.length&&!confirm('Cambiaste textos en español. ¿Confirmas que revisaste el inglés y deseas conservarlo como está?'))return;
        const body=JSON.stringify(build(false)),english=JSON.stringify(build(true));
        if(Math.max(body.length,english.length)>16000)throw Error('Acorta los mensajes o elimina reglas para guardar.');
        await api('block',{section:'Consultorio',id:stored?.id||'c52d6ab1-290f-43c4-8ae8-fd6da6bed1a4',lang:'es',title:D.marker,body,label:'',url:'',fold:true,en:{title:D.marker,body:english}});
        await refresh();showCategory('Dragoncito');status.textContent='Dragoncito publicado. Los cambios se verán al volver a abrir la web.';
      }catch(err){feedback.textContent=err.message}finally{save.disabled=false}
    };
    preview();
  }
  function showCategory(category) {
    pageLabel.hidden=category!=='Botones y enlaces';
    selected = category;
    sectionChoice.value=originals.includes(category)?'Mis guías':category;
    title.parentElement.querySelector('.section-preview')?.remove();
    content.dataset.section=category;
    panel.querySelector('#workspace').dataset.mode=category;
    const key=language.value;
    for(const b of categories.querySelectorAll('button[data-section-key]')){
      const categoryKey=optionalSections.find(s=>s===b.dataset.sectionKey);if(!categoryKey)continue;
      const populated=Object.entries(state.edits).some(([k,v])=>k.startsWith('block:')&&JSON.parse(v).lang===key&&JSON.parse(v).section===categoryKey);
      const active=populated||childParts('p'+topSections.indexOf(categoryKey)).length;b.classList.toggle('empty-section',!active);b.title=active?'':'Sección oculta hasta añadir contenido';
    }
    for (const button of categories.querySelectorAll('button[data-section-key]')) {
      button.setAttribute('aria-current',String(button.dataset.sectionKey === (originals.includes(category)?'Mis guías':category)));
    }
    publications.hidden = category !== 'Publicaciones';
    content.hidden = !publications.hidden;
    if (content.hidden){
      publications.querySelector('.post-tools')?.remove();
      const tools=element('div');tools.className='post-tools';publications.querySelector('h2').after(tools);
      visibleFields=[];tools24('p15',tools,!state.posts.length);
      tools.prepend(action('✎ Cambiar nombre',()=>pageEditor('Publicaciones')));
      publications.querySelector('h2').textContent=displayName('Publicaciones');return;
    }
    const guides=category==='Mis guías';
    search.closest('.editor-filters').hidden=guides;
    noFields.hidden=true;
    title.parentNode.querySelector('.rename-current')?.remove();
    if(category==='Dragoncito'){dragonPanel();return}
    const personal=sectionBlocks().find(b=>'g'+b.id===category&&b.title.startsWith('Sección · '));
    if(personal){personal24(personal);return}
    if(guides){library();return}
    const local=imagesBySection(category);
    const items = Object.entries(state.fields).filter(([id,row])=>row[1]!=='link' && !['#main','/admin/'].includes(row[2]) && !['index-html-12','index-html-13','en-index-html-12','en-index-html-13','index-html-1','index-html-6','en-index-html-1','en-index-html-6'].includes(id) && (category==='Botones y enlaces'?row[5]&&(page.selectedIndex===0?!originals.includes(row[0]):row[0]===page.value):row[0]===category));
    if(category==='Portada')items.sort(([a],[b])=>Number(b.startsWith('headline-'))-Number(a.startsWith('headline-')));
    if(category==='Perfil profesional')items.sort(([a],[b])=>Number(a.includes('index-html'))-Number(b.includes('index-html')));
    if(category==='Servicios')items.sort(([,a],[,b])=>Number(a[3]==='Botón')-Number(b[3]==='Botón'));
    if(category==='Imágenes'){
      const all=[...new Set(Object.keys(localImages).flatMap(imagesBySection))];
      items.sort(([a],[b])=>(all.includes(a)?all.indexOf(a):99)-(all.includes(b)?all.indexOf(b):99));
    }
    items.push(...local.map(id=>[id,state.fields[id]]));
    languageLabel.hidden = !items.some(([,row])=>row[4]==='en');
    title.textContent = displayName(category);
    title.parentNode.querySelector('.rename-current')?.remove();
    if(headerKey(category)){
      const rename=action('✎ Cambiar nombre',()=>pageEditor(category));rename.classList.add('rename-current');title.after(rename);
    }
    visibleFields = items.filter(([,row])=>languageLabel.hidden || !row[4] || row[4]===language.value)
      .filter(([id])=>category!=='Formación académica'||!/^training-(degree-detail|acess)-/.test(id))
      .map(([id,row])=>category==='Formación académica'&&row[3]==='Título'?degreeCard(id):fieldCard(id,category==="Botones y enlaces"?[...row.slice(0,3),row[0]+" · "+row[3],...row.slice(4)]:row));
    const head=headerKey(category);
    if(head)visibleFields=visibleFields.filter(x=>x.id!==head&&x.id!==state.pairs[head]);
    fieldList.replaceChildren(...visibleFields.map(({card})=>card));
    if(category==='Portada'){
      const label=fieldList.querySelector('[data-key$="html-8"] small');
      if(label)label.textContent='Palabra destacada';
    }
    if(!['Botones y enlaces','Imágenes','Colores'].includes(category))extras(category);
    if(originals.includes(category))fieldList.prepend(action('Volver a mis guías',()=>showCategory('Mis guías')));
    applySearch();
  }
  language.addEventListener('change',()=>showCategory(selected));
  search.addEventListener('input',applySearch);

  panel.querySelector('#publish').addEventListener('submit',run(async form => {
    const en=await reviewEnglish({title:form.elements.title.value,body:form.elements.body.value},{},{title:150});
    await api('publish',{en,title:form.elements.title.value,body:form.elements.body.value,
      image:await imageSource(form.elements.photo,form.elements.image.value)});
    form.reset();
    await refresh();
    status.textContent = 'Publicación creada.';
  }));
  panel.querySelector('#logout').addEventListener('submit',run(async () => {
    await api('logout',{});
    location.reload();
  }));
  async function refresh() {
    state = await api('data');
    for(const [key,title] of [['heading-habilitaciones-es','Acreditaciones Internacionales'],['heading-habilitaciones-en','International Accreditations']])if(state.fields[key])state.fields[key][2]=title;
    const posts = panel.querySelector('#posts');
    publications.querySelector('.post-order')?.remove();
    if(state.posts.length>1){const sort=placement('Publicaciones','es').button;sort.classList.add('post-order');posts.before(sort)}
    posts.replaceChildren(...state.posts.map(post => {
      const li = document.createElement('li');
      li.textContent = post.title + ' ';
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = 'Retirar';
      button.addEventListener('click', async () => {
        if (!confirm('¿Retirar esta publicación de la web?')) return;
        button.disabled = true;
        try { await api('unpublish',{id:post.id}); await refresh(); status.textContent='Publicación retirada.'; }
        catch (error) { status.textContent=error.message;button.disabled=false; }
      });
      li.append(button);
      return li;
    }));

  }
  return refresh().then(() => {
    renderRail();showCategory('Portada');
    panel.hidden=false;
  }).catch(error=>{status.textContent=error.message;login.hidden=false;session=''});
}

if(panel&&!login)startEditor();
