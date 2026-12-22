/* Shared PDF branding for all CONDOR MEDICAL documents. Dimensions in physical points. */
(function(global){
'use strict';
const BLUE='#E1F1F8',BORDER='#FFFFFF',INK='#174552';
function watermark(logo){
 if(!logo)return undefined;
 // Fixed 242 × 125 pt bounding area; independent of compacting and page orientation.
 return (_page,size)=>{const portrait=size.height>size.width,fit=portrait?[292,128]:[242,106];return {image:logo,fit,opacity:0.13,absolutePosition:{x:size.width-fit[0]-18,y:size.height-fit[1]-16}}};
}
function patientBoxes(rows,columns=2){
 const entries=rows.filter(([,v])=>v!==null&&v!==undefined&&String(v).trim()!=='');
 if(!entries.length)return {text:''};
 const cells=entries.map(([label,value])=>({width:'*',text:[{text:String(label).replace(/:\s*$/,'')+': ',bold:true,color:INK},{text:String(value),color:'#232b30'}]}));
 const stack=[];for(let i=0;i<cells.length;i+=columns){const row=cells.slice(i,i+columns);while(row.length<columns)row.push({text:'',width:'*'});stack.push({columns:row,columnGap:12,margin:[0,1,0,1]})}
 // Single outer cell and continuous fill; no internal lines or individual boxes.
 return {table:{widths:['*'],body:[[{stack,fillColor:BLUE,margin:[5,3,5,3]}]],dontBreakRows:true},layout:{hLineWidth:()=>0,vLineWidth:()=>0,paddingLeft:()=>4,paddingRight:()=>4,paddingTop:()=>2,paddingBottom:()=>2},margin:[0,0,0,6]};
}
function signatureBlock(){return {unbreakable:true,stack:[{text:' ',fontSize:8,margin:[0,24,0,0]},{canvas:[{type:'line',x1:0,y1:0,x2:190,y2:0,lineWidth:.65}],alignment:'center',margin:[0,0,0,3]},{text:'FIRMA Y SELLO DEL PROFESIONAL',bold:true,fontSize:8},{text:'DR. ELIAN ARMANDO SERPA LUDEÑA · MÉDICO GENERAL – 1104149818',bold:true,fontSize:8},{text:'REGISTRO ACESS: 1038-2025-3051678 · 0991315176 · ELIAN.SERPA@HOTMAIL.COM',fontSize:7.5}],alignment:'center',margin:[0,8,0,0]}}
const api={watermark,patientBoxes,signatureBlock,BLUE};if(typeof module!=='undefined'&&module.exports)module.exports=api;global.CondorDocumentStyle=api;
})(typeof window!=='undefined'?window:globalThis);
