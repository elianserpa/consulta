const assert=require('node:assert/strict'),r=require('../public/recommendations.js');
assert.equal(r.groups.length,15);assert.equal(r.items.length,113);
assert.equal(r.search('distanciamiento epidemiologico')[0].titulo,'DISTANCIAMIENTO EPIDEMIOLÓGICO');
assert(r.search('dengue').some(x=>x.titulo==='ALARMA POR DENGUE'));
const item=r.search('distanciamiento epidemiologico')[0],text=r.append('Indicación previa',item);
assert(text.includes('Indicación previa\n\nDISTANCIAMIENTO EPIDEMIOLÓGICO:'));
assert.equal(r.append(text,item),text);
console.log('PASS recomendaciones: grupos, búsqueda sin acentos, añade sin sobrescribir ni duplicar');
