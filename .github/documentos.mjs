import {mkdir,writeFile,appendFile} from 'node:fs/promises';
const origin='https://elian-serpa-salud.heroicgate32.chatgpt.site';
const paths=new Set();
for(const lang of ['', 'en/']){
 for(const section of ['', 'emergencia/', 'nutricion/', 'rehabilitacion/', 'familias/', 'cirugia/']){
  const res=await fetch(origin+'/'+lang+section,{signal:AbortSignal.timeout(15000)});
  if(!res.ok && section && res.status===404)continue;
  if(!res.ok)throw Error('No se pudo consultar la web pública');
  const html=await res.text();
  if(!html.includes('<main'))throw Error('Contenido inesperado');
  for(const m of html.matchAll(/href=["'](\/archivo\/[a-f0-9-]{36}\/[a-f0-9-]{36}\.pdf)["']/gi))paths.add(m[1]);
 }
}
const manifest=JSON.stringify([...paths].sort());
if(process.env.GITHUB_EVENT_NAME==='schedule'){
 const previous=await fetch('https://elianserpa.github.io/consulta/documentos/index.json',{cache:'no-store'});
 if(previous.ok && await previous.text()===manifest)process.exit(0);
}
await mkdir('documentos',{recursive:true});
for(const path of paths){
 const res=await fetch(origin+path,{redirect:'error',signal:AbortSignal.timeout(30000)});
 if(!res.ok)throw Error('PDF no disponible');
 const bytes=Buffer.from(await res.arrayBuffer());
 if(bytes.subarray(0,5).toString()!=='%PDF-')throw Error('PDF inválido');
 await mkdir('documentos'+path.slice(0,path.lastIndexOf('/')),{recursive:true});
 await writeFile('documentos'+path,bytes);
}
await writeFile('documentos/index.json',manifest);
await appendFile(process.env.GITHUB_OUTPUT,'publish=yes\n');
