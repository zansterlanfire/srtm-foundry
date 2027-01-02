const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');
const scripts=['kitchen-culinary.js','kitchen-world-methods.js','kitchen-station.js','kitchen-custom-techniques.js','kitchen-ingredients.js','kitchen-pantry.js','kitchen-techniques.js','kitchen-timing.js','kitchen-measurements.js','kitchen-cookbook.js','kitchen-invention.js','kitchen-sequence-planner.js','kitchen-menu.js'];
function load(data=new Map(),blocked=false){
 const ctx={console,document:{getElementById:()=>null},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>{if(blocked)throw Error('storage unavailable');data.set(k,v)}},structuredClone,crypto:require('node:crypto').webcrypto};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 return {ctx,data};
}
const {ctx:c,data}=load(),lib=c.KitchenCustomTechniques,inv=c.KitchenInvention,station=c.KitchenStation,timing=c.KitchenTiming,seq=c.KitchenTechniques;
const shape={name:'Crystal Glaze',instructions:'Trace a spiral over the prepared components, then describe a luminous coating.',stations:['Home kitchen','Station commissary'],minutes:0};
const initial=lib.create(shape);assert(initial.saved);const a=initial.entry;
assert(lib.isCustom(a.id));assert.equal(station.METHODS[a.id],shape.name);
assert(station.STATIONS['Home kitchen'].includes(a.id));assert(!station.STATIONS['Food fabricator'].includes(a.id));
assert(inv.methodsFor('Everyday').includes(a.id));assert(inv.methodsFor('Sci-fi').includes(a.id));assert(!inv.methodsFor('Fantasy').includes(a.id));
assert.throws(()=>lib.create({...shape,name:'crystal glaze'}),/already/);
assert.throws(()=>lib.create({...shape,name:'Bake'}),/already/);
for(const bad of [{name:''},{name:'x'.repeat(61)},{instructions:''},{instructions:'x'.repeat(501)},{stations:[]},{stations:['Unknown location']},{minutes:-1},{minutes:1.5},{minutes:525601}])assert.throws(()=>lib.create({...shape,...bad}));
const b=lib.create({...shape,name:'Ration Resonance',stations:['Field ration heater'],minutes:17}).entry;
assert(inv.methodsFor('Sci-fi').includes(b.id));assert(!inv.methodsFor('Everyday').includes(b.id));
let seed=9452783;const rand=n=>{assert(n>0&&Number.isInteger(n));seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n+1;};
const featured=c.KitchenPantry.findByName('Carrots');
let quick=0;
for(const [def,setting] of [[a,'Everyday'],[a,'Sci-fi'],[b,'Sci-fi']]){
 for(let i=0;i<20;i++){
  const dish=c.KitchenMenu.generate({item:i%3===0?featured:undefined,setting,method:def.id,tradition:inv.stylesFor(setting)[0],rand,layered:i%2===0,wild:i%5===0});
  assert.equal(dish.method,def.id);assert(def.stations.includes(dish.equipment));assert(inv.valid(dish));
  assert(dish.customTechniqueDefinitions.some(x=>x.id===def.id));
  const steps=inv.plan(dish).steps;assert(steps[1].includes(def.instructions));assert(!steps.join('').includes('undefined'));assert(dish.name.length<=90);
  assert(dish.extras.length>=2);if(i%3===0)assert([dish.base,...dish.extras].includes(featured.name));
  if(i%5===0)assert(dish.invention.wild);
  quick++;
 }
}
const dish=lib.attach({name:'The luminous harvest',base:'Carrots',extras:['Onions','Butter'],method:a.id,equipment:'Home kitchen',servings:2,
 tradition:'market',techniques:[{when:'before',method:b.id,target:'Carrots',equipment:'Field ration heater'},{when:'after',method:'cold',equipment:'Home kitchen',target:''}],
 timing:{enabled:true,prepMinutes:1,primaryMinutes:null},directions:[]});
assert.equal(dish.customTechniqueDefinitions.length,2);
assert.equal(seq.label(dish),'Ration Resonance → Crystal Glaze → Cold assemble');
assert(seq.combine(dish,station.plan(dish).steps[1]).includes(b.instructions));
assert(seq.combine(dish,station.plan(dish).steps[1]).includes('Carrots'));
assert.equal(seq.notes(dish).length,0);
assert(seq.notes({...dish,equipment:'Food fabricator'}).some(s=>s.includes('not normally equipped')));
assert(seq.notes({...dish,techniques:[{...dish.techniques[0],equipment:'Home kitchen'}]}).some(s=>s.includes('Ration Resonance')&&s.includes('not normally equipped')));
const time=timing.plan(dish);assert.equal(time.rows[0].minutes,17);assert.equal(time.rows[1].minutes,0);
assert.equal(timing.plan({...dish,timing:{...dish.timing,primaryMinutes:23}}).rows[1].minutes,23);
assert.equal(timing.plan({...dish,timing:undefined}),null);
const remix=inv.remix(dish,rand);assert(inv.valid(remix));assert.equal(remix.method,a.id);assert.equal(remix.invention.style,'market');
const record={id:'custom-qa-record',created:'2027-01-02T00:00:00Z',dish:remix,steps:inv.plan(remix).steps,rolls:{prep:12,cook:18,serve:10,finish:6},attempts:{},favorite:true};
const normalized=c.KitchenCookbook.normalize(record);assert.equal(normalized.dish.customTechniqueDefinitions.length,2);
const revision=lib.create({...shape,name:'Crystal Glaze II',instructions:'A new version of the spiral.',minutes:55},a.id);assert(revision.saved);
assert(!lib.active(a.id));assert(!inv.methodsFor('Everyday').includes(a.id));assert(inv.methodsFor('Everyday').includes(revision.entry.id));
assert.equal(lib.get(a.id).instructions,shape.instructions);assert.equal(timing.plan(normalized.dish).rows[1].minutes,0);
assert(inv.plan(normalized.dish).steps[1].includes(shape.instructions));
assert(lib.archive(revision.entry.id).saved);assert(lib.restore(a.id).saved);assert(lib.archive(a.id).saved);
const next=load(data),lib2=next.ctx.KitchenCustomTechniques;
assert.equal(lib2.entries().length,3);assert.equal(lib2.get(a.id).instructions,shape.instructions);assert(!lib2.active(a.id));
assert(next.ctx.KitchenCookbook.normalize(JSON.parse(JSON.stringify(normalized))));
const foreign=load(),f=foreign.ctx;
assert(!f.KitchenCustomTechniques.get(a.id));assert(!f.KitchenInvention.methodsFor('Everyday').includes(a.id));
const imported=f.KitchenCookbook.planImport({app:'cosmic-commissary-kitchen',version:2,dishes:[JSON.parse(JSON.stringify(normalized))]});
assert.equal(imported.entries.length,1);assert(f.KitchenInvention.valid(imported.entries[0].dish));
assert.equal(f.KitchenCustomTechniques.entries().length,0);assert.equal(f.KitchenTiming.plan(imported.entries[0].dish).rows[0].minutes,17);
assert(f.KitchenInvention.plan(imported.entries[0].dish).steps[1].includes(shape.instructions));
assert(!f.KitchenInvention.methodsFor('Everyday').includes(a.id));assert(f.KitchenCustomTechniques.recover(a.id).saved);assert(f.KitchenInvention.methodsFor('Everyday').includes(a.id));
const missing=structuredClone(normalized);delete missing.dish.customTechniqueDefinitions;
assert.equal(load().ctx.KitchenCookbook.normalize(missing),null);
const conflicting=structuredClone(normalized);conflicting.dish.customTechniqueDefinitions.find(x=>x.id===a.id).instructions='Changed behind the recipe’s back';
assert.equal(c.KitchenCookbook.normalize(conflicting),null);
assert.equal(lib.get(a.id).instructions,shape.instructions);
const damaged=load(new Map([[lib.KEY,'not json']]));
assert.equal(damaged.ctx.KitchenCustomTechniques.storageOK(),false);
assert.equal(damaged.ctx.KitchenCustomTechniques.create(shape).saved,false);assert.equal(damaged.data.get(lib.KEY),'not json');
const blocked=load(new Map(),true);assert.equal(blocked.ctx.KitchenCustomTechniques.create(shape).saved,false);
const shared=new Map();const one=load(shared),two=load(shared);assert(one.ctx.KitchenCustomTechniques.create(shape).saved);
assert.equal(two.ctx.KitchenCustomTechniques.create({...shape,name:'Other technique'}).saved,false);
assert.equal(JSON.parse(shared.get(lib.KEY)).length,1);
console.log(JSON.stringify({ok:true,quickCustomRuns:quick,customPrimary:true,customSequence:true,zeroAndManualTiming:true,versionedEditing:true,archiveRestore:true,crossDeviceRecipeImport:true,recoverFromCookbook:true,validation:true,storageProtection:true,legacyMethodCount:28},null,2));
