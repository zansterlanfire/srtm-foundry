/* Optional, deterministic in-world scheduling estimates, not food-safety
   instructions. Timings describe fictional time only; no dice rules use them. */
(()=>{
'use strict';
const MAX=525600; // one year of minutes per individual step
const {METHODS}=window.KitchenStation;
const validMinutes=n=>Number.isSafeInteger(n)&&n>=0&&n<=MAX?n:null;
function clean(v){
 if(!v||typeof v!=='object'||v.enabled!==true)return null;
 return {enabled:true,prepMinutes:validMinutes(v.prepMinutes),primaryMinutes:validMinutes(v.primaryMinutes)};
}
const methodMinutes={...Object.fromEntries(Object.entries(window.KitchenCulinary.methods).map(([id,m])=>[id,m.minutes])),simmer:30,boil:20,pan:15,bake:45,steam:25,grill:20,roast:45,smoke:120,cold:10,fabricate:5};
const patternMinutes={stew:75,soup:25,porridge:20,steep:10,pasta:20,mash:25,dumpling:25,skillet:20,hash:20,flat:15,cake:15,pie:40,braid:40,tart:35,crumble:35,bun:25,roll:25,swirl:20,packet:20,steamplate:20,skewers:20,toast:15,firefruit:15,roast:60,shingles:40,smoked:120,smokeloaf:90,salad:10,parfait:10,cooler:5,trail:10,print:5,orbit:5,tiles:5};
const round=n=>Math.max(5,Math.round(n/5)*5);
function estimates(d){
 const servings=Math.max(1,Math.min(20,Math.floor(Number(d.servings)||1)));
 const ingredients=1+(Array.isArray(d.extras)?d.extras.length:0);
 const pattern=window.KitchenInvention?.valid(d)?d.invention.pattern:null;
 const batch=1+Math.max(0,servings-4)*0.045;
 const shaping=['dumpling','flat','pie','braid','bun','roll','swirl','skewers','toast','smokeloaf'].includes(pattern)?10:0;
 // The prep estimate covers ingredient handling. Cooking is the sum of the
 // ordered techniques, not a timer and not a statement about food doneness.
 const prep=round((5+ingredients*2.5+shaping+Math.max(0,servings-2)*1.5)*(d.method==='fabricate'?0.55:1));
 const rows=window.KitchenTechniques.sequence(d).map(x=>{
  const main=x.when==='main';
  const custom=window.KitchenCustomTechniques?.get(x.method);
  // The user's custom default is already a whole-technique story estimate.
  if(custom?.minutes!==null&&custom?.minutes!==undefined)return {...x,estimate:custom.minutes};
  const base=Object.hasOwn(methodMinutes,x.method)?methodMinutes[x.method]:25;
  let n=main?(Object.hasOwn(patternMinutes,pattern)?patternMinutes[pattern]:base):base;
  if(!main&&x.target&&x.method!=='smoke')n*=0.8;
  if(main&&pattern&&d.invention.pace===1&&['simmer','bake','roast','smoke'].includes(x.method))n*=1.2;
  return {...x,estimate:round(n*batch)};
 });
 return {prep,rows};
}
function plan(d){
 const timing=clean(d?.timing);
 if(!timing)return null;
 const estimate=estimates(d);
 const prep=timing.prepMinutes??estimate.prep;
 const rows=estimate.rows.map(x=>{
  const manual=x.when==='main'?timing.primaryMinutes:validMinutes(x.minutes);
  return {...x,minutes:manual??x.estimate,custom:manual!==null};
 });
 const cook=rows.reduce((sum,x)=>sum+x.minutes,0);
 return {prep,prepEstimate:estimate.prep,prepCustom:timing.prepMinutes!==null,rows,cook,total:prep+cook};
}
function format(n){
 const h=Math.floor(n/60),m=n%60;
 return [h?h+' hr':'',m||!h?m+' min':''].filter(Boolean).join(' ');
}
function summary(p){return 'Prep '+format(p.prep)+' · Cook '+format(p.cook)+' · Total '+format(p.total);}
function rowLabel(x){
 return (Object.hasOwn(METHODS,x.method)?METHODS[x.method]:String(x.method||'Cooking'))+(x.when==='main'?' (primary)':x.target?' · '+x.target:'');
}
function lines(p){
 return ['Prep: '+format(p.prep)+(p.prepCustom?' (custom)':' (estimate)'),...p.rows.map((x,i)=>(i+1)+'. '+rowLabel(x)+': '+format(x.minutes)+(x.custom?' (custom)':' (estimate)')),'Cook: '+format(p.cook),'Total (prep + cook): '+format(p.total)];
}
window.KitchenTiming={MAX,validMinutes,clean,estimates,plan,format,summary,rowLabel,lines};
})();
