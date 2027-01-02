/* Ordered cooking techniques inside the existing four-stage roleplay rules.
   The primary method remains the recipe's structure; extras wrap its cook step. */
(()=>{
'use strict';
const {METHODS,STATIONS,profile,plan}=window.KitchenStation;
const LIMIT=10;
const culinary=window.KitchenCulinary.methods;
const short={...Object.fromEntries(Object.entries(culinary).map(([id,m])=>[id,m.short])),simmer:'Simmer',boil:'Boil',pan:'Pan-fry',bake:'Bake',steam:'Steam',grill:'Grill',roast:'Roast',smoke:'Smoke',cold:'Cold assemble',fabricate:'Fabricate'};
const key=s=>String(s||'').trim().toLowerCase();
function clean(values){
 const valid=(Array.isArray(values)?values:[]).filter(x=>x&&typeof x==='object'&&Object.hasOwn(METHODS,x.method)&&['before','after'].includes(x.when)).slice(0,LIMIT).map(x=>({
  method:x.method,when:x.when,target:typeof x.target==='string'?x.target.trim().slice(0,500):'',
  equipment:Object.hasOwn(STATIONS,x.equipment)?x.equipment:'',
  ...(typeof x.purpose==='string'&&x.purpose.trim()?{purpose:x.purpose.trim().slice(0,180)}:{}),
  ...(Number.isSafeInteger(x.minutes)&&x.minutes>=0&&x.minutes<=525600?{minutes:x.minutes}:{})
 }));
 return [...valid.filter(x=>x.when==='before'),...valid.filter(x=>x.when==='after')];
}
function sequence(d){
 const extras=clean(d.techniques),at=x=>({...x,equipment:x.equipment||d.equipment});
 return [...extras.filter(x=>x.when==='before').map(at),
  {method:d.method,equipment:d.equipment,target:'',when:'main'},
  ...extras.filter(x=>x.when==='after').map(at)];
}
function label(d){
 if(!clean(d.techniques).length)return METHODS[d.method]||d.method;
 return sequence(d).map(x=>short[x.method]||METHODS[x.method]||x.method).join(' → ');
}
const names=d=>[d.base,...(Array.isArray(d.extras)?d.extras:[])].filter(Boolean);
function ingredient(d,x){return names(d).find(n=>key(n)===key(x.target))}
function wholeLiquid(d){
 if(d.category==='Drink')return true;
 if(window.KitchenInvention?.valid(d)&&d.invention.pattern!=='free')return ['stew','soup','steep','cooler','porridge','culinary-braise','culinary-poach','culinary-pressure','culinary-slowcook','culinary-reduce','culinary-claycook','culinary-elementsteam','culinary-crystalinfuse','culinary-dreamsteep','culinary-timefold','culinary-gravsettle','culinary-xenoflow','culinary-tidalcycle','culinary-chromasettle','culinary-sonicblend','culinary-molecularfoam'].includes(d.invention.pattern);
 return /\b(stew|soup|broth|chowder)\b/i.test(d.name||'')||profile(d)==='liquid';
}
function cue(d,x){
 const before=x.when==='before',target=ingredient(d,x);
 const thing=target||(x.target?'the selected component':before?'the suitable prepared components':'the cooked dish');
 const p=target?profile({base:target}):profile(d);
 const liquid=target?p==='liquid':wholeLiquid(d);
 const actions={
  simmer:'Gently simmer or steep '+thing+' in a suitable vessel to develop the flavors.',
  boil:'Boil '+thing+' in a suitable liquid; drain or reserve the liquid as the dish requires.',
  pan:liquid?'Warm and reduce '+thing+' in a suitable pan; do not fry the liquid.':'Pan-fry '+thing+' to build color and a contrasting texture.',
  bake:'Bake '+thing+' in a suitable enclosed vessel to develop its structure.',
  steam:'Steam or rehydrate '+thing+' to develop a softer texture.',
  grill:liquid?'Grill suitable solid components separately, then combine them with '+thing+'.':'Grill '+thing+' for char and aroma.',
  roast:liquid?'Roast suitable solid components separately, then combine them with '+thing+'.':'Roast '+thing+' for depth of flavor and browning.',
  smoke:liquid?'Smoke suitable solid components separately, then combine them with '+thing+'.':'Use a suitable smoking chamber to give '+thing+' a smoky aroma.',
  cold:before?'Arrange or mix ready-to-use components of '+(target||'the dish')+' without heat.':target?'Arrange the prepared '+target+' as a cool or unheated finishing component.':x.purpose?'Arrange or package the prepared meal without further heat; serve at the intended temperature.':'Cool, arrange or combine the prepared meal without further heat.',
  fabricate:'Use the fictional fabricator to shape or transform '+thing+' with a suitable program.'
 };
 const join=before?' Reserve the result for the next technique.':target?' Bring the component back into the meal before serving.':'';
 return (x.purpose?"Purpose: "+x.purpose+" ":"")+(actions[x.method]||culinary[x.method]?.cue.replace("{thing}",thing)||window.KitchenCustomTechniques?.describe(x.method,thing)||"Prepare "+thing+" using the chosen technique.")+join;
}
function prepare(d,primary){
 const before=clean(d.techniques).filter(x=>x.when==='before');
 const after=clean(d.techniques).filter(x=>x.when==='after'&&x.purpose&&ingredient(d,x));
 const finishing=[...new Set(after.map(x=>ingredient(d,x)))];
 const reserve=finishing.length?'Set aside a small portion of '+finishing.join(', ')+' for the finishing techniques. Use the remaining portions as the primary recipe directs; keep the existing ingredient totals. ':'';
 if(!before.length)return reserve+primary;
 const targets=[...new Set(before.map(x=>ingredient(d,x)).filter(Boolean))];
 const separate=before.some(x=>!x.target)?'the components needed for the earlier techniques':targets.join(', ')||'the selected components';
 return reserve+'Keep '+separate+' separate until their earlier cooking techniques are complete. Defer any assembly that uses those components until the primary technique. '+primary;
}
function combine(d,primary){
 if(!clean(d.techniques).length)return primary;
 const parts=sequence(d);
 return parts.map((x,i)=>{
  const heading=(i+1)+') '+(METHODS[x.method]||x.method)+(x.when==='main'?' (primary)':x.target?' · '+x.target:'')+' — '+(x.equipment||'Cooking station');
  return heading+'\n'+(x.when==='main'?(parts.some(y=>y.when==='before')?'Use the components prepared in the preceding techniques and complete any deferred assembly. ':'')+primary:cue(d,x));
 }).join('\n\n');
}
function notes(d){
 const result=plan(d).notes.slice();
 for(const [i,x] of sequence(d).entries()){
  if(x.when==='main')continue;
  const prefix='Technique '+(i+1)+' ('+(short[x.method]||METHODS[x.method]||x.method)+'): ';
  const target=ingredient(d,x);
  if(x.target&&!target)result.push(prefix+'“'+x.target+'” is not in the ingredients. Update its target in the cooking sequence.');
  const p=target?profile({base:target}):profile(d);
  // The primary station and each extra station are checked independently.
  if(!STATIONS[x.equipment]?.includes(x.method))result.push(prefix+x.equipment+' is not normally equipped for this method. Choose another station or provide suitable equipment in the story.');
  if((target?p==='liquid':wholeLiquid(d))&&(['pan','grill','roast','smoke','saute','stirfry','deepfry','griddle','broil','toast','dehydrate','confit'].includes(x.method)||window.KitchenWorldMethods.methods[x.method]?.solidOnly))result.push(prefix+'Use a reduction or work on suitable solid components rather than applying dry heat directly to a liquid.');
  if(x.method==='cold'&&x.when==='before'&&p==='protein')result.push(prefix+'Use already prepared, ready-to-eat protein for cold assembly.');
 }
 return result;
}
// Curated transitions depend on the invented dish's structure, not random
// independent method draws. A target index refers to an actual recipe part.
const combos={
 stew:[['before','smoke',0],['before','pan',0],['before','roast',0]],
 soup:[['before','boil',0]],porridge:[['before','roast',1],['before','pan',1]],
 steep:[['after','cold']],pasta:[['after','pan'],['before','pan',1]],
 mash:[['after','bake'],['after','pan']],dumpling:[['after','pan'],['before','pan',1]],
 skillet:[['before','steam',1],['before','smoke',0]],hash:[['before','steam',0],['before','boil',0]],
 flat:[['before','pan',1],['before','roast',1]],cake:[['before','pan',1],['before','roast',1]],
 pie:[['before','pan',1],['before','roast',1]],braid:[['before','pan',1],['before','roast',1]],
 tart:[['before','roast',1],['before','pan',1]],crumble:[['before','pan',0],['after','cold']],
 bun:[['after','pan'],['before','pan',1]],roll:[['after','pan'],['before','pan',1]],
 swirl:[['before','pan',1],['after','cold']],packet:[['before','pan',1],['before','boil',0]],
 steamplate:[['after','pan'],['before','smoke',0]],skewers:[['before','smoke',0],['after','pan']],
 toast:[['before','pan',1],['before','roast',1]],firefruit:[['after','cold'],['before','pan',0]],
 roast:[['before','pan',0],['before','smoke',0]],shingles:[['before','steam',0],['before','boil',0]],
 smoked:[['after','pan'],['after','grill']],smokeloaf:[['before','pan',1],['before','roast',1]],
 salad:[['before','roast',1],['before','pan',1]],parfait:[['before','pan',0],['before','roast',0]],
 cooler:[['before','simmer',1]],trail:[['before','pan',0],['before','roast',0]],
 print:[['after','pan'],['after','grill']],orbit:[['after','cold']],tiles:[['after','pan'],['after','bake']]
};
const places={
 Everyday:['Home kitchen','Inn or restaurant kitchen','Outdoor campfire','Portable field stove'],
 Fantasy:['Tavern hearth','Inn or restaurant kitchen','Outdoor campfire'],
 'Sci-fi':['Ship galley','Station commissary','Field ration heater','Food fabricator','Portable field stove']
};
for(const [name,def] of Object.entries(window.KitchenWorldMethods.stations))for(const setting of def.settings)places[setting].push(name);
function expand(d,rand,options){
 if(window.KitchenSequencePlanner)return window.KitchenSequencePlanner.expand(d,rand,options);
 const parts=d.invention?.parts||names(d);
 const suggestions=(combos[d.invention?.pattern]||[]).filter(([,method,index])=>{
  if(method===d.method)return false;
  if(index===undefined)return true;
  const target=parts[index];
  if(!target)return false;
  const item=window.KitchenPantry?.findByName(target);
  // Avoid roasting, grilling or frying powders and liquids as standalone
  // ingredients. For an unknown custom item, use its recognized profile.
  return !['pan','roast','smoke','grill'].includes(method)||
   (!['Liquid','Powdery'].includes(item?.texture)&&profile({base:target})!=='liquid');
 });
 if(!suggestions.length){
  if(d.method==='cold')suggestions.push(['before','simmer']);
  else suggestions.push(['after','cold']);
 }
 const same=suggestions.filter(([,m])=>STATIONS[d.equipment]?.includes(m));
 const eligible=same.length?same:suggestions;
 const [when,method,index]=eligible[rand(eligible.length)-1];
 const region=Object.keys(places).find(k=>places[k].includes(d.equipment));
 const equipment=STATIONS[d.equipment]?.includes(method)?'':
  (places[region]||[]).find(k=>STATIONS[k].includes(method))||Object.keys(STATIONS).find(k=>STATIONS[k].includes(method));
 return {...d,techniques:[{when,method,target:parts[index]||'',equipment}]};
}
window.KitchenTechniques={LIMIT,clean,sequence,label,prepare,combine,notes,expand,patternTransitions:combos};
})();
