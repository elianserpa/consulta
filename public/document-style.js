/* Shared PDF branding for all CONDOR MEDICAL documents. Dimensions in physical points. */
(function(global){
'use strict';
const BLUE='#E1F1F8',BORDER='#FFFFFF',INK='#174552';
function watermark(logo){
 if(!logo)return undefined;
 // Fixed 242 × 125 pt bounding area; independent of compacting and page orientation.
 return (_page,size)=>({image:logo,fit:[242,106],opacity:0.13,absolutePosition:{x:size.width-260,y:size.height-122}});
}
function patientBoxes(rows,columns=2){
 const entries=rows.filter(([,v])=>v!==null&&v!==undefined&&String(v).trim()!=='');
 if(!entries.length)return {text:''};
 const cells=entries.map(([label,value])=>({width:'*',text:[{text:String(label).replace(/:\s*$/,'')+': ',bold:true,color:INK},{text:String(value),color:'#232b30'}]}));
 const stack=[];for(let i=0;i<cells.length;i+=columns){const row=cells.slice(i,i+columns);while(row.length<columns)row.push({text:'',width:'*'});stack.push({columns:row,columnGap:12,margin:[0,1,0,1]})}
 // Single outer cell and continuous fill; no internal lines or individual boxes.
 return {table:{widths:['*'],body:[[{stack,fillColor:BLUE,margin:[5,3,5,3]}]],dontBreakRows:true},layout:{hLineWidth:()=>0,vLineWidth:()=>0,paddingLeft:()=>4,paddingRight:()=>4,paddingTop:()=>2,paddingBottom:()=>2},margin:[0,0,0,6]};
}
const api={watermark,patientBoxes,BLUE};if(typeof module!=='undefined'&&module.exports)module.exports=api;global.CondorDocumentStyle=api;
})(typeof window!=='undefined'?window:globalThis);
