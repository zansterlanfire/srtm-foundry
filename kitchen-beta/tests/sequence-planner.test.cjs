const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');
const scripts=['kitchen-culinary.js','kitchen-world-methods.js','kitchen-station.js','kitchen-custom-techniques.js','kitchen-ingredients.js','kitchen-pantry.js','kitchen-techniques.js','kitchen-timing.js','kitchen-measurements.js','kitchen-cookbook.js','kitchen-invention.js','kitchen-sequence-planner.js','kitchen-menu.js'];
const data=new Map(),c={console,document:{getElementById:()=>null},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},structuredClone,crypto:require('node:crypto').webcrypto};
c.window=c;vm.createContext(c);
for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
const {KitchenStation:s,KitchenWorldMethods:w,KitchenTechniques:t,KitchenSequencePlanner:planner,KitchenInvention:inv,KitchenMenu:menu,KitchenTiming:timing,KitchenMeasurements:m,KitchenCookbook:b,KitchenPantry:p,KitchenCustomTechniques:custom}=c;
const norm=x=>JSON.parse(JSON.stringify(x));
function seeded(seed){return n=>{assert(Number.isInteger(n)&&n>0,'invalid random draw '+n);seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+seed%n;};}
const rand=seeded(583624);
assert.equal(new Set(planner.rules.map(x=>x.method)).size,58);
assert(Object.keys(s.METHODS).every(id=>planner.rules.some(x=>x.method===id)));
assert(planner.rules.every(x=>Object.hasOwn(s.METHODS,x.method)));
let runs=0,storage=0,mixed=0,balanced=0,shorter=0,max=0,fullLength=0;
const dist={},used=new Set(),families=new Set(),signatures=new Set();
function check(original,d,count,mix){
 assert.equal(d.method,original.method);assert.equal(d.equipment,original.equipment);
 assert.equal(d.base,original.base);assert.deepEqual(norm(d.extras),norm(original.extras));
 assert.deepEqual(norm(d.directions||[]),norm(original.directions||[]));
 if(inv.valid(original))assert(inv.valid(d));
 const rows=t.sequence(d),extra=t.clean(d.techniques);
 assert.equal(rows.length,extra.length+1);assert(rows.length>=1&&rows.length<=count);
 assert.equal(rows.filter(x=>x.when==='main').length,1);
 assert.equal(new Set(rows.map(x=>x.method)).size,rows.length,'repeated method');
 const index=rows.findIndex(x=>x.when==='main');
 assert(rows.slice(0,index).every(x=>x.when==='before'));assert(rows.slice(index+1).every(x=>x.when==='after'));
 if(index>0&&index<rows.length-1)balanced++;
 const family=w.familyOf(d.method),names=[d.base,...d.extras];
 for(const x of extra){
  assert(!x.target||names.includes(x.target),'target not in recipe '+x.target);
  assert(x.purpose&&x.purpose.length<=180,'missing purpose');
  assert(s.STATIONS[x.equipment||d.equipment].includes(x.method),'incompatible equipment');
  assert(!custom.isCustom(x.method),'auto-selected arbitrary custom method');
  if(!mix)assert(['Traditional',family].includes(w.familyOf(x.method)),'unexpected crossed style');
  used.add(x.method);families.add(w.familyOf(x.method));
 }
 if(mix&&extra.some(x=>!['Traditional',family].includes(w.familyOf(x.method))))mixed++;
 const cooking=t.combine(d,inv.plan(d)?.steps[1]||s.plan(d).steps[1]);
 const prep=t.prepare(d,inv.plan(d)?.steps[0]||s.plan(d).steps[0]);
 assert(!/undefined|\{thing\}/.test(cooking));assert(!/undefined/.test(prep));
 if(extra.some(x=>x.when==='before'))assert(prep.includes('Defer any assembly'));
 if(extra.some(x=>x.when==='after'&&x.target))assert(prep.includes('Set aside a small portion'));
 assert.equal(t.notes(d).length,s.plan(d).notes.length,JSON.stringify({recipe:d.name,extra,notes:t.notes(d)}));
 const timed={...d,servings:3,timing:{enabled:true,prepMinutes:2,primaryMinutes:null}};
 const schedule=timing.plan(timed);assert.equal(schedule.rows.length,rows.length);assert.equal(schedule.cook,schedule.rows.reduce((a,x)=>a+x.minutes,0));
 assert.equal(schedule.total,2+schedule.cook);
 const a=m.clean({...original,servings:3},{enabled:true,rows:[]}),z=m.clean(timed,{enabled:true,rows:[]});
 assert.deepEqual(norm(a),norm(z),'extra methods changed quantities');
 const record={id:'chain-'+runs,created:'2027-01-02T00:00:00Z',dish:timed,steps:[prep,cooking,'serve','finish'],rolls:{prep:12,cook:18,serve:14,finish:5},attempts:{}};
 const restored=b.normalize(norm(record));
 assert(restored&&restored.rolls.cook===18&&restored.rolls.finish===5);assert.deepEqual(norm(t.sequence(restored.dish)),norm(rows));
 assert.equal(restored.steps[1],cooking);
 storage++;
 if(rows.length<count)shorter++;
 if(rows.length===count)fullLength++;
 max=Math.max(max,rows.length);dist[rows.length]=(dist[rows.length]||0)+1;
 signatures.add(JSON.stringify(rows.map(x=>[x.when,x.method,x.target])));runs++;
}
for(const id of Object.keys(s.METHODS)){
 const family=w.familyOf(id);
 const region=family==='Magical'?'Fantasy':['Futuristic','Alien'].includes(family)?'Sci-fi':'Everyday';
 for(let k=0;k<3;k++){
  const base=menu.generate({setting:region,method:id,family,rand,wild:k===2});
  for(const count of [2,3,4,6,11])for(const mix of [false,true]){
   const d=planner.expand(base,rand,{count,mixStyles:mix});check(base,d,count,mix);
  }
 }
}
const rich={name:'Cross-world supper',base:'Chicken',extras:['Carrots','Onions','Potatoes','Rice','Noodles','Mushrooms','Vegetable broth','Lemons','Mint','Honey','Butter','Yogurt'],method:'simmer',equipment:'Home kitchen',category:'Feast',servings:3,directions:['My prep notes','','','']};
for(let i=0;i<35;i++)check(rich,t.expand(rich,rand,{count:11,mixStyles:true}),11,true);
assert.equal(max,11,'long chains never reach supported maximum');
assert(used.size>=48,'insufficient culinary diversity: '+used.size);
assert.equal(families.size,4);assert(mixed>100&&balanced>100);assert(signatures.size>1000);
const one={name:'Simple spice',base:'Black pepper',extras:[],method:'cold',equipment:'Home kitchen',category:'Trail Snack'};
const tiny=t.expand(one,rand,{count:11,mixStyles:false});assert(t.sequence(tiny).length<11);
const a=t.expand(rich,seeded(22),{count:8,mixStyles:true}),z=t.expand(rich,seeded(22),{count:8,mixStyles:true});assert.deepEqual(norm(a.techniques),norm(z.techniques),'non-deterministic seeded output');
for(let i=0;i<40;i++){
 const d=menu.generate({setting:'Fantasy',family:'Magical',rand,layered:true,mixStyles:i%2===0});
 assert(t.sequence(d).length<=4&&t.sequence(d).length>=2);
}
const user=custom.create({name:'Personal Glaze',instructions:'Describe a decorative glaze.',stations:['Home kitchen'],minutes:0}).entry;
const own=custom.attach({...rich,method:user.id});
const chain=planner.expand(own,rand,{count:6,mixStyles:true});assert.equal(chain.method,user.id);
assert(chain.customTechniqueDefinitions.some(x=>x.id===user.id));assert.equal(timing.plan({...chain,timing:{enabled:true,prepMinutes:0,primaryMinutes:null}}).rows.find(x=>x.when==='main').minutes,0);
const classic=menu.generate({dish:'Orchard Crumble',setting:'Everyday',rand,layered:true,layerCount:11,mixStyles:true});assert.equal(classic.name,'Orchard Crumble');assert.equal(classic.techniques,undefined);
const old={method:'pan',when:'before',target:'Onions',equipment:'',minutes:5};assert.deepEqual(norm(t.clean([old])),[old]);
console.log(JSON.stringify({ok:true,generatedChains:runs,recipeRoundTrips:storage,distinctSequences:signatures.size,secondaryMethodsUsed:used.size,secondaryFamilies:families.size,bothSidesOfPrimary:balanced,mixedAdvancedStyles:mixed,requestedCountsMet:fullLength,shorterCoherentChains:shorter,maxTechniques:max,lengthDistribution:dist,customPrimary:true,legacyManualSteps:true,classicUnchanged:true},null,2));
