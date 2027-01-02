/* Role-aware procedural sequencing. Recipes retain one primary method,
   preparation/finish steps with explicit component targets, and one cook roll.
   No automatic gameplay effects or real-world food-safety advice. */
(()=>{
'use strict';
const {METHODS,STATIONS,profile}=window.KitchenStation;
const world=window.KitchenWorldMethods,tech=window.KitchenTechniques,inv=window.KitchenInvention;
const regions={Everyday:['Home kitchen','Inn or restaurant kitchen','Outdoor campfire','Portable field stove'],
 Fantasy:['Tavern hearth','Inn or restaurant kitchen','Outdoor campfire'],
 'Sci-fi':['Ship galley','Station commissary','Field ration heater','Food fabricator','Portable field stove']};
for(const [name,def] of Object.entries(world.stations))for(const setting of def.settings)regions[setting].push(name);
const rules=[];
function add(ids,when,kind,order,lane,weight,purpose){
 for(const method of ids.split(' '))rules.push({method,when,kind,order,lane,weight,purpose});
}
// Pre-primary transformations, ordered by their role rather than just by
// the order they were drawn. Slow fictional processes are less common.
add('ferment pickle','before','produce',8,'preserve',1,'Prepare a tangy component using the setting’s established fictional process.');
add('dehydrate','before','produce',9,'preserve',1,'Create a prepared dried component for contrast.');
add('boil steam blanch poach','before','softenable',20,'soften',6,'Soften a suitable component before combining the meal.');
add('pressure slowcook braise claycook sousvide timefold tidalcycle','before','softenable',21,'soften',2,'Prepare a substantial component separately before the main method.');
add('elementsteam','before','softenable',22,'soften',4,'Develop a delicate prepared texture through fictional vapor.');
add('simmer','before','liquid',24,'liquid',6,'Develop the aroma of a supporting liquid separately.');
add('reduce','before','liquid',25,'liquid',6,'Concentrate a supporting liquid for the main preparation.');
add('crystalinfuse dreamsteep','before','liquid',26,'liquid',5,'Give the supporting liquid a fictional aroma or color.');
add('xenoflow','before','liquid',27,'liquid',4,'Prepare an imagined flavor-transfer medium.');
add('toast','before','toastable',30,'surface',7,'Bring out the aroma of a suitable grain, topping or solid component.');
add('saute pan stirfry','before','browning',32,'surface',7,'Build a fragrant, browned component before assembly.');
add('grill roast smoke broil','before','browning',34,'surface',5,'Develop a distinct aroma or surface on a separate component.');
add('pitroast saltcrust spitturn confit deepfry','before','browning',35,'surface',2,'Prepare a contrasting solid component in its own cooking process.');
add('fieldheat lightsear runeheat resonancecook','before','browning',36,'surface',4,'Give a suitable component a fictional controlled surface transformation.');
add('bake griddle stonebake','before','shapeable',38,'shape',5,'Prepare a dough, grain or suitable solid component for assembly.');
add('leafwrap levityfold phasefold','before','shapeable',42,'shape',4,'Shape or wrap a prepared component for the main technique.');
add('vacuumform layerprint mineralweave symbioticmold fabricate','before','shapeable',44,'shape',4,'Create a structured component through the selected fictional process.');
add('churn spellchill cryoset sonicblend molecularfoam alchemyblend chromasettle','before','dessertComponent',46,'texture',5,'Prepare a contrasting dessert or drink component before assembly.');
add('gravsettle','before','liquid',47,'texture',3,'Settle a supporting liquid into fictional layers.');
add('lumenbloom','before','produce',48,'texture',4,'Develop a fictional colorful prepared component.');
add('cold','before','ready',50,'assemble',4,'Prepare a ready-to-use component without additional heat.');
// Finishes: only the cooked, structurally suitable whole dish may receive
// a dry-heat finish. Ingredient-targeted finishes reserve a small portion.
add('pan grill broil','after','cookedSolid',65,'finishSurface',5,'Finish the cooked dish with a contrasting surface.');
add('bake griddle roast','after','cookedSolid',66,'finishSurface',3,'Give the prepared solid portions a final texture contrast.');
add('lightsear runeheat fieldheat resonancecook','after','cookedSolid',67,'finishSurface',4,'Create a final fictional surface detail on prepared portions.');
add('reduce','after','liquid',68,'finishLiquid',5,'Finish a reserved liquid portion as an accompaniment.');
add('crystalinfuse dreamsteep xenoflow','after','liquid',69,'finishLiquid',4,'Finish a reserved supporting liquid with an imagined aromatic effect.');
add('toast','after','toastable',71,'finishGarnish',6,'Prepare a reserved solid topping for the finished dish.');
add('saute pan','after','produce',72,'finishGarnish',4,'Prepare a reserved produce portion as a warm garnish.');
add('lumenbloom','after','produce',73,'finishGarnish',5,'Give a reserved produce garnish an imagined color change.');
add('sonicblend molecularfoam alchemyblend','after','dessertComponent',74,'finishTexture',5,'Prepare a reserved creamy or fruity finishing component.');
add('churn spellchill cryoset chromasettle','after','coolDessert',75,'finishTexture',5,'Complete a fictional cool dessert or drink texture.');
add('gravsettle','after','coolDessert',76,'finishTexture',3,'Settle the prepared dessert or drink into imaginary layers.');
add('cold','after','ready',82,'finishGarnish',5,'Arrange a reserved ready-to-use garnish just before serving.');
add('cold','after','whole',90,'plate',7,'Arrange or package the finished portions without further heat.');
const uniqueNames=d=>[...new Map([d.base,...(Array.isArray(d.extras)?d.extras:[])].filter(n=>typeof n==='string'&&n.trim()).map(n=>[n.trim().toLowerCase(),n])).values()];
const key=s=>String(s||'').trim().toLowerCase();
const solidPrimaries=new Set('pan bake grill roast smoke fabricate saute stirfry deepfry griddle broil toast stonebake pitroast leafwrap saltcrust spitturn runeheat levityfold fieldheat lightsear vacuumform layerprint lumenbloom symbioticmold phasefold resonancecook mineralweave'.split(' '));
const liquidPatterns=new Set('stew soup steep cooler porridge claycook culinary-braise culinary-poach culinary-pressure culinary-slowcook culinary-reduce culinary-claycook culinary-elementsteam culinary-crystalinfuse culinary-dreamsteep culinary-timefold culinary-gravsettle culinary-xenoflow culinary-tidalcycle culinary-chromasettle culinary-sonicblend culinary-molecularfoam'.split(' '));
function details(name){
 const x=inv.ingredientProfile(name),r=new Set(x.roles||[]),p=profile({base:name});
 const known=!!window.KitchenPantry.findByName(name);
 const has=(...rs)=>rs.some(role=>r.has(role));
 const liquid=x.texture==='Liquid'||p==='liquid',powder=x.texture==='Powdery';
 const produce=has('veg','fruit','root')&&!liquid&&!powder;
 const protein=(has('protein')||p==='protein')&&!liquid&&!powder;
 const grain=has('grain','strand')&&!liquid&&!powder;
 const dough=has('wrapper')&&!liquid;
 const solid=has('solid')&&!liquid&&!powder&&!has('season','aroma','fat','binder','wrapper');
 const ready=!protein&&!powder&&!liquid&&!dough&&(produce||has('cured','crunch','crumble','fresh'))&&!has('grain','strand');
 return {name,liquid,powder,produce,protein,grain,dough,solid,ready,
  aromatic:has('aroma','season')&&!powder&&!liquid&&!protein,
  dryToast:has('crunch','crumble')||['Dry','Crunchy','Crisp','Firm'].includes(x.texture),
  supportingLiquid:liquid&&!powder&&has('broth','drink','milk','fizz','tang')&&!has('fat'),
  dessert:has('cream','milk','fruit','citrus')&&!powder&&!protein,
  known};
}
function context(d){
 const main=details(d.base),liquid=d.category==='Drink'||liquidPatterns.has(d.invention?.pattern)||main.liquid||/\b(stew|broth|soup|chowder)\b/i.test(d.name||'');
 const cookedSolid=!liquid&&d.category!=='Dessert'&&solidPrimaries.has(d.method)&&(main.solid||main.produce||main.protein||main.grain||main.dough);
 const coolDessert=d.category==='Dessert'||(d.category==='Drink'&&['cold','churn','cryoset','spellchill','chromasettle','molecularfoam','sonicblend'].includes(d.method));
 return {liquid,cookedSolid,coolDessert};
}
function matches(rule,x,ctx){
 switch(rule.kind){
  case 'produce':return x?.produce;
  case 'softenable':return x&&(x.produce||x.protein||x.grain)&&!x.dough;
  case 'liquid':return x?.supportingLiquid;
  case 'toastable':return x&&(x.grain||x.aromatic||x.dryToast&&(x.produce||x.solid))&&!x.dough&&!x.protein;
  case 'browning':return x&&(x.solid||x.produce||x.protein)&&!x.dough;
  case 'shapeable':return x&&(x.dough||x.grain||x.solid||x.produce)&&!x.protein;
  case 'dessertComponent':return ctx.coolDessert&&x?.dessert;
  case 'ready':return x?.ready;
  case 'cookedSolid':return !x&&ctx.cookedSolid;
  case 'coolDessert':return !x&&ctx.coolDessert;
  case 'whole':return !x;
  default:return false;
 }
}
function regionFor(d){
 return inv.traditions[d.invention?.style||d.tradition]?.[0]||
  Object.keys(regions).find(r=>regions[r].includes(d.equipment))||'Everyday';
}
function equipmentFor(d,method){
 if(STATIONS[d.equipment]?.includes(method))return '';
 const nearby=regions[regionFor(d)]||[];
 return nearby.find(s=>STATIONS[s]?.includes(method))||Object.keys(STATIONS).find(s=>STATIONS[s].includes(method));
}
function allowedFamily(primary,other,mix){
 return other!=='Custom'&&(mix||other==='Traditional'||other===primary);
}
function candidates(d,mix){
 const primary=world.familyOf(d.method),ctx=context(d),items=uniqueNames(d).map(details);
 const parts=inv.valid(d)?d.invention.parts:uniqueNames(d);
 const curated=tech.patternTransitions[d.invention?.pattern]||[];
 const out=[];
 for(const rule of rules){
  if(rule.method===d.method||!Object.hasOwn(METHODS,rule.method))continue;
  const family=world.familyOf(rule.method);
  if(!allowedFamily(primary,family,mix))continue;
  const equipment=equipmentFor(d,rule.method);
  if(equipment===undefined)continue;
  const whole=['whole','cookedSolid','coolDessert'].includes(rule.kind);
  for(const x of whole?[null]:items){
   if(!matches(rule,x,ctx))continue;
   const target=x?.name||'';
   // Never auto-select a dry-heat step targeting an actual liquid, or
   // cold assembly of a protein before it has been prepared.
   if(x?.liquid&&world.methods[rule.method]?.solidOnly)continue;
   const preferred=curated.some(([when,method,i])=>when===rule.when&&method===rule.method&&key(i===undefined?'':parts[i])===key(target));
   const step={method:rule.method,when:rule.when,target,equipment,purpose:rule.purpose};
   out.push({...rule,step,family,score:rule.weight+(equipment===''?4:0)+(family===primary?2:0)+(preferred?7:0)});
  }
 }
 return out;
}
// Do not pad requested length with repeated or competing processes. A
// component can have two distinct preparatory operations, but never a
// conflicting preservation treatment, two surface treatments, or both an
// earlier and a reserved finishing use. Whole-dish plating stays last.
function compatible(candidate,chosen){
 if(chosen.some(x=>x.method===candidate.method))return false;
 const target=key(candidate.step.target);
 const same=chosen.filter(x=>key(x.step.target)===target);
 if(same.length>=2)return false;
 if(same.some(x=>x.lane===candidate.lane||x.when!==candidate.when))return false;
 if(same.length&&(candidate.lane==='preserve'||same.some(x=>x.lane==='preserve')))return false;
 if(!target&&same.length&&candidate.lane!=='plate'&&!same.some(x=>x.lane==='plate'))return false;
 // Two separate transformations on the same component can be useful, but
 // never combine two major heating/texture processes on it merely to fill slots.
 if(same.length&&candidate.when==='before'&&same.some(x=>x.lane==='shape')&&candidate.lane==='surface')return false;
 if(same.length&&candidate.when==='before'&&candidate.lane==='shape'&&same.some(x=>x.lane==='surface'))return false;
 return true;
}
function weighted(xs,rand){
 const total=xs.reduce((a,x)=>a+x.score,0);
 let n=rand(total);return xs.find(x=>(n-=x.score)<=0)||xs.at(-1);
}
function expand(d,rand,options={}){
 if(!d?.base||!Object.hasOwn(METHODS,d.method))return {...d,techniques:[]};
 const count=Number(options.count),limit=Number.isInteger(count)&&count>=2&&count<=tech.LIMIT+1?count:1+rand(3);
 const wanted=limit-1,mix=options.mixStyles===true;
 const available=candidates(d,mix),chosen=[],primary=world.familyOf(d.method);
 while(chosen.length<wanted){
  let eligible=available.filter(x=>compatible(x,chosen));
  if(!eligible.length)break;
  // For genuine mixed-style recipes, prefer one compatible different
  // advanced style if possible; still never use unclassified custom methods.
  if(mix&&!chosen.some(x=>x.family!==primary&&x.family!=='Traditional')){
   const cross=eligible.filter(x=>x.family!==primary&&x.family!=='Traditional');
   if(cross.length)eligible=cross;
  }
  // Prefer both sides of the primary for chains of three or more.
  if(wanted>=2&&chosen.length===1){
   const other=eligible.filter(x=>x.when!==chosen[0].when);
   if(other.length)eligible=other;
  }
  const next=weighted(eligible,rand);chosen.push(next);
 }
 const ordered=chosen.sort((a,b)=>(a.when==='before'?0:1)-(b.when==='before'?0:1)||a.order-b.order).map(x=>x.step);
 return window.KitchenCustomTechniques.attach({...d,techniques:tech.clean(ordered)});
}
window.KitchenSequencePlanner={expand,rules,candidates};
})();
