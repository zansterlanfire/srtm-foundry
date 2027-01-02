/* The Cosmic Commissary Kitchen · Character Cookbook utilities v0.16.
   Local-only records, compatible with original v1 saved meals. */
(()=>{
'use strict';
const LIMIT=250;
const tidy=s=>String(s||'').toLocaleLowerCase().trim().replace(/\s+/g,' ');
const recipeKey=d=>tidy(d?.cook||'')+'\u241e'+tidy(d?.name||'');
const validRoll=(n,max)=>Number.isInteger(n)&&n>=1&&n<=max?n:null;
function normalize(item){
 if(!item||typeof item!=='object'||typeof item.id!=='string'||!item.id||item.id.length>100||!item.dish||typeof item.dish!=='object'||typeof item.dish.name!=='string'||typeof item.dish.base!=='string'||!Array.isArray(item.steps)||item.steps.length!==4||!item.rolls||typeof item.rolls!=='object')return null;
 const d=item.dish;
 if(!d.name.trim()||!d.base.trim())return null;
 const dish={...d,
  name:d.name.slice(0,90),base:d.base.slice(0,100),
  directions:Array.from({length:4},(_,i)=>typeof d.directions?.[i]==='string'&&Array.isArray(d.directions)?d.directions[i].slice(0,800):''),
  cook:String(d.cook||'').slice(0,60),
  category:String(d.category||'Field Meal').slice(0,70),
  mood:String(d.mood||'Ordinary day').slice(0,80),
  memory:String(d.memory||'').slice(0,400),
  method:String(d.method||'simmer').slice(0,50),
  equipment:String(d.equipment||'Home kitchen').slice(0,80),
  servings:Math.max(1,Math.min(20,Math.floor(Number(d.servings)||1))),
  extras:Array.isArray(d.extras)?d.extras.slice(0,12).map(v=>String(v).slice(0,500)):String(d.extras||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,12),
  training:['none','proficient','expert'].includes(d.training)?d.training:'none',
  skillName:String(d.skillName||'').slice(0,80)
 };
 if(!window.KitchenCustomTechniques.hydrate(dish))return null;
 const measurements=window.KitchenMeasurements?.clean(dish);
 if(measurements)dish.measurements=measurements;else delete dish.measurements;
 const timing=window.KitchenTiming?.clean(dish.timing);
 if(timing)dish.timing=timing;else delete dish.timing;
 const techniques=(window.KitchenTechniques?.clean(dish.techniques)||[]).map(x=>{
  if(!timing)delete x.minutes;
  return x;
 });
 if(techniques.length)dish.techniques=techniques;else delete dish.techniques;
 if(!Object.hasOwn(window.KitchenInvention?.traditions||{},dish.tradition))delete dish.tradition;
 if(dish.invention&&!window.KitchenInvention?.valid(dish))delete dish.invention;
 window.KitchenCustomTechniques.attach(dish);
 const rolls={prep:validRoll(item.rolls.prep,20),cook:validRoll(item.rolls.cook,20),serve:validRoll(item.rolls.serve,20),finish:validRoll(item.rolls.finish,6)};
 const attempts={},diceDetails={},rollSources={};
 for(const kind of ['prep','cook','serve','finish']){
  const source=item.rollSources?.[kind];
  if(rolls[kind]!==null&&(source==='real'||source==='digital'))rollSources[kind]=source;
  attempts[kind]=Math.max(0,Math.min(500,Number.isInteger(item.attempts?.[kind])?item.attempts[kind]:0));
  const max=kind==='finish'?6:20;
  const raw=item.diceDetails?.[kind];
  const count=(kind==='prep'||kind==='cook')?2:1;
  // Keep legacy results without guessing missing dice. Never display a pair
  // that disagrees with the recorded result.
  diceDetails[kind]=Array.isArray(raw)&&raw.length>0&&raw.length<=count&&
   raw.every(n=>validRoll(n,max)!==null)&&Math.max(...raw)===rolls[kind]?raw.slice():[];
 }
 const stamp=new Date(item.created);
 return {id:item.id,created:Number.isFinite(stamp.valueOf())?stamp.toISOString():new Date().toISOString(),dish,steps:item.steps.map((v,i)=>String(v).slice(0,(i<=1&&(techniques.length||dish.customTechniqueDefinitions?.length)||i===0&&measurements)?24000:800)),rolls,diceDetails,rollSources,attempts,favorite:item.favorite===true};
}
function hasRolled(item){return ['prep','cook','serve','finish'].some(k=>Number.isInteger(item?.rolls?.[k]))}
function quality(item){
 const r=item?.rolls||{};
 const values=[r.prep,r.cook,r.serve].filter(Number.isInteger);
 if(values.length<3)return hasRolled(item)?'In progress':'Recipe only';
 const median=values.sort((a,b)=>a-b)[1];
 return median===20?'Exceptional':median>=16?'Excellent':median>=11?'Tasty':median>=6?'Edible':median>=2?'Rough':'Catastrophic';
}
function group(records,filters={}){
 const index=new Map();
 for(const entry of records){
  if(!entry?.dish?.name)continue;
  const key=recipeKey(entry.dish);
  if(!index.has(key))index.set(key,{key,name:entry.dish.name,cook:entry.dish.cook||'Unnamed cook',category:entry.dish.category,entries:[],favorite:false,attemptCount:0,memoryCount:0,lastSaved:entry.created});
  const g=index.get(key);g.entries.push(entry);g.favorite ||=entry.favorite===true;
  if(hasRolled(entry))g.attemptCount++;
  if(entry.dish.memory?.trim())g.memoryCount++;
  if(String(entry.created)>String(g.lastSaved))g.lastSaved=entry.created;
 }
 const search=tidy(filters.search),cook=tidy(filters.cook);
 return [...index.values()].filter(g=>{
  if(filters.favoritesOnly&&!g.favorite)return false;
  if(cook&&tidy(g.cook)!==cook)return false;
  if(search){
   const content=[g.name,g.cook,g.category,...g.entries.flatMap(e=>[e.dish.base,e.dish.memory,e.dish.mood,...(e.dish.extras||[])])].join(' ');
   if(!tidy(content).includes(search))return false;
  }
  return true;
 }).map(g=>({...g,entries:g.entries.slice().sort((a,b)=>String(b.created).localeCompare(String(a.created)))}))
 .sort((a,b)=>Number(b.favorite)-Number(a.favorite)||String(b.lastSaved).localeCompare(String(a.lastSaved))||a.name.localeCompare(b.name));
}
function getCooks(records){return [...new Set(records.map(r=>r?.dish?.cook?.trim()||'Unnamed cook'))].sort((a,b)=>a.localeCompare(b));}
function planImport(payload,existing=[]){
 if(!payload||payload.app!=='cosmic-commissary-kitchen'||![1,2].includes(payload.version)||!Array.isArray(payload.dishes))throw Error('This is not a compatible Kitchen notebook backup.');
 const seen=new Set(existing.map(entry=>entry.id));
 const plan={entries:[],duplicates:0,invalid:0,overLimit:0};
 for(const entry of payload.dishes){
  const safe=normalize(entry);
  if(!safe){plan.invalid++;continue;}
  if(seen.has(safe.id)){plan.duplicates++;continue;}
  seen.add(safe.id);
  if(existing.length+plan.entries.length>=LIMIT){plan.overLimit++;continue;}
  plan.entries.push(safe);
 }
 return plan;
}
function validateBackup(payload){return planImport(payload).entries;}
window.KitchenCookbook={version:'0.16',LIMIT,normalize,recipeKey,hasRolled,quality,group,getCooks,planImport,validateBackup};
})();
