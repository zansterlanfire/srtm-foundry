/* Optional roleplay ingredient quantities. Amounts are recipe totals; no
   inventory, unit conversions, food-safety claims or dice effects. */
(()=>{
'use strict';
const MAX=1e9;
const UNITS=['g','kg','mg','mL','L','oz','lb','cup','tbsp','tsp','fl oz','pint','quart','gallon','piece','clove','slice','pinch','dash','handful','packet','scoop'];
const key=name=>String(name??'').normalize('NFKC').trim().toLowerCase().replace(/\s+/g,' ');
const servings=n=>Math.max(1,Math.min(20,Math.floor(Number(n)||1)));
const amountOK=n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=MAX;
function parseAmount(raw){
 const s=String(raw??'').trim();
 if(!s)return null;
 let n;
 if(/^\d+(?:\.\d+)?$|^\.\d+$/.test(s))n=Number(s);
 else{
  const m=/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/.exec(s);
  if(!m||Number(m[3])===0||!Number.isFinite(Number(m[3])))return null;
  n=Number(m[1]||0)+Number(m[2])/Number(m[3]);
 }
 return amountOK(n)?n:null;
}
function unit(raw){
 return typeof raw==='string'?raw.replace(/[\u0000-\u001f\u007f]/g,' ').trim().slice(0,40):'';
}
function names(d){
 const a=[d?.base,...(Array.isArray(d?.extras)?d.extras:[])],seen=new Set();
 return a.filter(x=>typeof x==='string'&&x.trim()&&!seen.has(key(x))&&seen.add(key(x))).slice(0,13);
}
function cleanRow(r){
 if(!r||typeof r!=='object'||typeof r.name!=='string'||!key(r.name))return null;
 const name=r.name.trim().slice(0,500);
 if(r.mode==='unspecified'||r.mode==='taste')return {name,mode:r.mode};
 if(r.mode==='auto'&&r.amount===null&&r.unit==='to taste')return {name,mode:'auto',amount:null,unit:'to taste',servings:1};
 if(!['auto','custom'].includes(r.mode)||!amountOK(r.amount)||!Number.isInteger(r.servings)||r.servings<1||r.servings>20)return null;
 const u=unit(r.unit);
 return u&&u.toLowerCase()!=='to taste'?{name,mode:r.mode,amount:r.amount,unit:u,servings:r.servings}:null;
}
function estimate(d,name){
 const x=window.KitchenPantry?.findByName(name),n=key(name),main=key(d.base)===n,drink=d.category==='Drink',dessert=d.category==='Dessert',cat=x?.category||'';
 let a,u;
 const roles=new Set(x?.roles||[]);
 // Explicit catalog roles keep large-library measurements aligned with the
 // intended use (e.g. cooking oil is not a bowl of broth).
 // Older ingredients and free-text creations retain their previous estimates.
 if(roles.size){
  if(roles.has('fat')){a=main?2:1;u='tsp';}
  else if(roles.has('sweet')&&!roles.has('fruit')&&!roles.has('cream')){a=x.texture==='Liquid'?(main?30:10):(main?35:dessert?15:5);u=x.texture==='Liquid'?'mL':'g';}
  else if(roles.has('season')||roles.has('aroma')||roles.has('heat')){a=null;u='to taste';}
  else if(roles.has('drink')||roles.has('broth')||roles.has('fizz')||roles.has('milk')){a=drink?(main?220:50):main?220:/soup|stew|porridge/i.test(d.name||'')?180:80;u='mL';}
  else if(roles.has('citrus')){a=main?1:0.25;u='piece';}
  else if(roles.has('binder')&&/eggs?\b/i.test(name)){a=main?2:0.5;u='piece';}
  else if(roles.has('wrapper')||roles.has('grain')||roles.has('strand')){a=main?85:35;u='g';}
  else if(roles.has('protein')){a=main?150:65;u='g';}
  else if(roles.has('cream')||roles.has('rich')){a=main?120:30;u='g';}
  else if(roles.has('fruit')||roles.has('veg')||roles.has('root')){a=main?140:45;u='g';}
  else if(roles.has('crunch')||roles.has('crumble')||roles.has('cured')){a=main?70:25;u='g';}
  if(u)return {name,mode:'auto',amount:a,unit:u,servings:1};
 }
 // Prefer distinctive roles over broad categories: oil isn't a beverage,
 // concentrate isn't broth volume, and pepper isn't a bulk vegetable.
 if(/\b(eggs?)\b/.test(n)){a=main?2:0.5;u='piece';}
 else if(/\b(garlic)\b/.test(n)){a=0.5;u='clove';}
 else if(/\b(oil|butter|fat|ghee)\b/.test(n)){a=main?2:1;u='tsp';}
 else if(/\b(concentrate|paste|glaze|marinade)\b/.test(n)){a=1;u='tsp';}
 else if(cat==='Herbs & spices'||/\b(salt|spices?|seasonings?|herbs?|mint|cinnamon|paprika|vanilla)\b/.test(n)||/^(emberpepper|frostmint|comet pepper)$/.test(n)||x?.flavor==='Herbal'||x?.flavor==='Spicy'){a=null;u='to taste';}
 else if(cat==='Sweeteners & desserts'||/\b(syrup|sugar|honey)\b/.test(n)){a=main?35:dessert?15:5;u='g';if(x?.texture==='Liquid'||/\b(syrup|honey)\b/.test(n)){a=main?30:10;u='mL';}}
 else if(cat==='Liquids & broths'||/\b(water|broth|stock|milk|infusion|juice)\b/.test(n)||(cat==='Dairy & alternatives'&&x?.texture==='Liquid')){a=drink?(main?220:50):main?220:/soup|stew|porridge/i.test(d.name||'')?180:80;u='mL';}
 else if(/\b(lemons?|citrus)\b/.test(n)){a=main?1:0.25;u='piece';}
 else if(cat==='Grains & starches'||/\b(noodles?|pasta|rice|grain|flour|dough|oats)\b/.test(n)){a=main?85:35;u='g';}
 else if(cat==='Proteins'||/\b(protein|chicken|beef|fish|tofu)\b/.test(n)){a=main?150:65;u='g';}
 else if(cat==='Dairy & alternatives'){a=main?120:30;u='g';}
 else if(cat==='Fruits'||cat==='Vegetables'||/\b(berr(?:y|ies)|fruit|mushrooms?|roots?|greens|tubers?)\b/.test(n)||x?.flavor==='Sweet'||x?.texture==='Juicy'){a=main?140:45;u='g';}
 else if(x?.texture==='Powdery'){a=null;u='to taste';}
 else if(x?.texture==='Liquid'){a=main?180:30;u='mL';}
 else{a=main?125:40;u='g';}
 return {name,mode:'auto',amount:a,unit:u,servings:1};
}
function clean(d,value=d?.measurements){
 if(!value||value.enabled!==true)return null;
 const allowed=new Map(names(d).map(n=>[key(n),n])),rows=new Map();
 if(Array.isArray(value.rows))for(const raw of value.rows.slice(0,100)){
  const r=cleanRow(raw),k=key(r?.name);
  if(r&&allowed.has(k)&&!rows.has(k))rows.set(k,{...r,name:allowed.get(k)});
 }
 return {enabled:true,rows:[...allowed.values()].map(n=>rows.get(key(n))||estimate(d,n))};
}
function plan(d){
 const m=clean(d);
 if(!m)return null;
 const count=servings(d.servings);
 return m.rows.map(r=>({...r,total:typeof r.amount==='number'?r.amount*count/r.servings:null}));
}
function format(n){
 if(!Number.isFinite(n))return '';
 if(n!==0&&n<0.000001)return n.toPrecision(3);
 return String(Number(n.toFixed(6)));
}
function describe(r){
 if(r.mode==='unspecified')return 'unspecified';
 if(r.mode==='taste'||r.unit==='to taste')return 'to taste';
 return format(r.total)+' '+r.unit;
}
function lines(d){return (plan(d)||[]).map(r=>r.name+': '+describe(r)+(r.mode==='auto'?' (estimate)':''));}
window.KitchenMeasurements={MAX,UNITS,key,servings,parseAmount,unit,names,cleanRow,estimate,clean,plan,format,describe,lines};
})();
