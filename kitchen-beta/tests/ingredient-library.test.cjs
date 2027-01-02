const fs=require('fs'),vm=require('vm'),assert=require('assert/strict');
const path=process.argv[2]||require('path').resolve(__dirname,'..'),key='cosmic_commissary_kitchen_pantry_v01';
const scripts=['kitchen-culinary.js','kitchen-world-methods.js','kitchen-station.js','kitchen-custom-techniques.js','kitchen-ingredients.js','kitchen-pantry.js','kitchen-techniques.js','kitchen-timing.js','kitchen-measurements.js','kitchen-cookbook.js','kitchen-invention.js','kitchen-sequence-planner.js','kitchen-menu.js'];
function load(initial=[]){
 const data=new Map([[key,JSON.stringify(initial)]]);
 const ctx={console,document:{getElementById:()=>null},localStorage:{getItem:k=>data.get(k)||null,setItem:(k,v)=>data.set(k,v)},structuredClone,crypto:require('node:crypto').webcrypto};
 ctx.window=ctx;vm.createContext(ctx);
 for(const file of scripts)vm.runInContext(fs.readFileSync(path+'/'+file,'utf8'),ctx,{filename:file});
 return {ctx,data};
}
const {ctx:c}=load();
const {KitchenPantry:p,KitchenIngredientLibrary:catalog,KitchenMenu:menu,KitchenInvention:inv,KitchenMeasurements:m,KitchenStation:station,KitchenTiming:t,KitchenCookbook:b}=c;
const nameKey=x=>x.name.trim().toLowerCase();
const all=p.getAll();
assert.equal(catalog.length,300);assert.equal(all.length,369);assert.equal(p.getCatalog().length,369);
assert.equal(new Set(all.map(nameKey)).size,369);assert.equal(new Set(all.map(x=>x.id)).size,369);
const validRoles=new Set('solid protein veg root fresh season aroma heat fruit citrus tang wrapper grain strand rich fat binder cream milk drink fizz broth cured crunch crumble sweet'.split(' '));
const counts={};
for(const x of catalog){
 assert(x.id.startsWith('lib-'));assert(x.name.length<=70&&!/[\n,]/.test(x.name));
 assert(x.origin&&x.origin.length<=70);assert(x.description&&x.description.length<=220);
 assert(p.categories.includes(x.category),x.name+' category');assert(p.flavors.includes(x.flavor),x.name+' flavor');
 assert(p.textures.includes(x.texture),x.name+' texture');assert(p.rarities.includes(x.rarity),x.name+' rarity');
 assert(p.settings.includes(x.setting),x.name+' setting');assert(x.roles.length&&x.roles.every(r=>validRoles.has(r)),x.name+' roles');
 counts[x.setting]=(counts[x.setting]||0)+1;
 assert.equal(p.findByName(x.name.toUpperCase()).id,x.id);
 assert(p.filterIngredients({search:x.name,setting:x.setting,category:x.category}).some(r=>r.id===x.id));
}
assert.deepEqual(counts,{Everyday:100,Fantasy:100,'Sci-fi':100});
assert.equal(p.findByName('Chicken').id,'b001');
assert.equal(p.findByName('Sparkling water').id,'menu-water');
assert.equal(p.findByName('Toasted oats').id,'menu-oats');
assert.equal(p.filterIngredients({search:'rare alien',setting:'Sci-fi'}).length>0,true);
assert.equal(p.filterIngredients({search:'moonrice'})[0].name,'Moonrice');
assert.equal(p.filterIngredients({customOnly:true}).length,0);
// Check durable custom data on upgrade, deletion and backup merges.
const profile=(name,id,description='The player owns this profile.')=>({id,name,category:'Fantasy & alien',flavor:'Sweet',texture:'Juicy',rarity:'Rare',origin:'Player world',setting:'Fantasy',description,custom:true});
const old=[profile('Ginger','clegacy0001'),profile('Moonrice','clegacy0002'),profile('Toasted oats','clegacy0003'),profile('Homebrew sparkle','clegacy0004')];
const loaded=load(old),q=loaded.ctx.KitchenPantry;
assert.equal(q.getCustom().length,4);
assert.equal(q.getAll().length,370);
for(const x of old){assert.equal(q.findByName(x.name).id,x.id);assert.equal(q.findByName(x.name).description,x.description);}
assert.equal(q.filterIngredients({customOnly:true}).length,4);
assert(q.deleteCustom('clegacy0001'));assert.equal(q.findByName('Ginger').id,'lib-e-ginger');
const merged=q.mergeCustom([old[0],old[1]]);
assert.equal(merged.added,1);assert.equal(merged.overrides,1);assert.equal(merged.skipped,1);
assert(q.findByName('Ginger').custom);assert.equal(JSON.parse(loaded.data.get(key)).length,4);
assert.equal(q.getAll().length,370);
assert.throws(()=>q.addCustom(profile('Ginger','cnew001')),/already exists/);
const added=q.addCustom(profile('Unseen dessert','cnew002'));assert(added.saved);assert(q.findByName('Unseen dessert').custom);
assert.equal(JSON.parse(loaded.data.get(key)).length,5);
// Generation, featured ingredient, measurements, technique and cookbook QA.
let seed=264513;function rand(n){assert(Number.isInteger(n)&&n>0,'rand '+n);seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+seed%n;}
const newNames=new Set(catalog.map(nameKey));const encountered=new Set(),recipes=new Set(),methods=new Set();
let featured=0,generated=0,layered=0,measured=0,oldDishes=0;
const kindCounts={};
function check(d,expected=null){
 d={...d,servings:rand(20)};
 assert(d.name&&d.name.length<=90,'bad name '+d.name);
 assert(d.base&&Array.isArray(d.extras));
 assert(new Set([d.base,...d.extras].map(x=>x.toLowerCase())).size===1+d.extras.length,'duplicate ingredients '+d.name);
 if(expected)assert([d.base,...d.extras].includes(expected),expected+' not used: '+d.name);
 assert(inv.valid(d),'invalid invention '+d.name);
 assert(inv.plan(d).steps.every(x=>typeof x==='string'&&x.length>0),d.name+' steps');
 assert(c.KitchenStation.STATIONS[d.equipment].includes(d.method),d.name+' station');
 for(let name of [d.base,...d.extras]){assert(p.findByName(name),name);if(newNames.has(name.toLowerCase()))encountered.add(name.toLowerCase());}
 d.measurements=m.clean(d,{enabled:true,rows:[]});
 const pl=m.plan(d);assert.equal(pl.length,1+d.extras.length);assert(pl.every(r=>r.total===null||Number.isFinite(r.total)&&r.total>=0));
 const scaled=m.plan({...d,servings:d.servings===20?10:d.servings+1});
 const scale=(d.servings===20?10:d.servings+1)/d.servings;
 for(let i=0;i<pl.length;i++)if(pl[i].total!==null)assert(Math.abs(scaled[i].total-pl[i].total*scale)<1e-8,JSON.stringify({dish:d.name,servings:d.servings,p:pl[i],s:scaled[i],scale}));
 measured+=pl.length;
 if(d.techniques?.length){
  assert(c.KitchenTechniques.sequence(d).length>1);layered++;
 }
 d.timing={enabled:true,prepMinutes:null,primaryMinutes:null};
 assert(t.plan(d).total>0);
 methods.add(d.method);
 recipes.add(JSON.stringify([d.method,...[d.base,...d.extras].sort()]));
 return d;
}
for(const x of catalog){
 for(const [wild,layered] of [[false,false],[true,true]]){
  const d=check(menu.generate({setting:x.setting,item:x,wild,layered,rand}),x.name);
  featured++;
  // A Full Cooking remix retains every supplied ingredient.
  const r=inv.remix(d,rand);
  assert(inv.valid(r));assert.equal(r.base,d.base);assert.equal(JSON.stringify(r.extras),JSON.stringify(d.extras));
 }
}
for(let i=0;i<3000;i++){
 const setting=['Everyday','Fantasy','Sci-fi'][i%3];
 const d=check(menu.generate({setting,layered:i%2===0,wild:i%5===0,rand}));
 if(i%5!==0)for(const name of [d.base,...d.extras])assert(['Everyday',setting].includes(p.findByName(name).setting),'cross-setting in normal mode');
 const key=setting+' '+d.method;kindCounts[key]=(kindCounts[key]||0)+1;generated++;
}
// Existing named classics, storage and measurements continue to work.
for(const x of menu.classics){
 const d={...menu.generate({dish:x.name,setting:x.setting,rand}),servings:2};
 assert.equal(d.name,x.name);assert([d.base,...d.extras].every(n=>p.findByName(n)),x.name+' missing ingredient');
 d.measurements=m.clean(d,{enabled:true,rows:[]});assert.equal(m.plan(d).length,4);oldDishes++;
}
const d=check(menu.generate({setting:'Fantasy',layered:true,rand}));
const record={id:'qa17',created:new Date().toISOString(),dish:{...d,measurements:{enabled:true,rows:[{name:d.base,mode:'custom',amount:1.5,unit:'moon scoops',servings:d.servings}]}},steps:['prepare','cook','serve','finish'],rolls:{prep:12,cook:19,serve:8,finish:6},attempts:{},favorite:true};
for(const version of [1,2]){
 const r=b.planImport(JSON.parse(JSON.stringify({app:'cosmic-commissary-kitchen',version,dishes:[record]}))).entries[0];
 assert.equal(r.dish.measurements.rows[0].unit,'moon scoops');assert.equal(r.rolls.cook,19);assert(r.favorite);assert(inv.valid(r.dish));
}
const oldRec=structuredClone(record);delete oldRec.dish.measurements;assert.equal(b.normalize(oldRec).dish.measurements,undefined);assert.equal(b.LIMIT,250);
console.log(JSON.stringify({ok:true,baseline:69,new:catalog.length,total:all.length,counts,featuredRuns:featured,proceduralRuns:generated,distinctRecipeSignatures:recipes.size,newIngredientsUsed:encountered.size,methods:methods.size,layeredRuns:layered,measuredIngredients:measured,oldDishes,customCollisionMigration:true,backupMerge:true,legacyCookbook:true,searchAndFilters:true},null,2));

// v0.18: catalog coverage, explicit preferences, roleplay instructions and
// compatibility for the new methods as both primary and additional techniques.
const traditions=inv.traditions, allMethods=Object.keys(station.METHODS);
assert.equal(allMethods.length,58);
assert.equal(Object.keys(traditions).length,36);
assert.equal(Object.keys(c.KitchenCulinary.methods).length,48);
for(const region of ['Everyday','Fantasy','Sci-fi'])assert.equal(inv.stylesFor(region).length,12);
const seenTraditions=new Set(),seenMethods=new Set();
let directedRuns=0,sequenceRuns=0,storageRuns=0;
for(const [tradition,[setting,label,,serving]] of Object.entries(traditions)){
 for(const method of inv.methodsFor(setting)){
  const d=check(menu.generate({setting,method,tradition,rand,layered:true}));
  assert.equal(d.method,method);assert.equal(d.invention.style,tradition);assert.equal(d.tradition,tradition);
  const plan=inv.plan(d);assert(plan.summary.includes(label));assert(plan.steps[2].includes(serving));
  assert(!plan.steps.some(s=>/undefined|\{(?:a|b|thing)\}/.test(s)));
  assert(!inv.discovery(d,2).includes('undefined'));
  assert(station.STATIONS[d.equipment].includes(method));
  assert.equal(inv.remix(d,rand).invention.style,tradition);
  const r=b.normalize({...record,dish:d});
  assert(r&&inv.valid(r.dish));assert.equal(r.dish.tradition,tradition);assert.equal(r.dish.method,method);
  seenTraditions.add(tradition);seenMethods.add(method);directedRuns++;storageRuns++;
 }
}
assert.equal(seenTraditions.size,36);assert.equal(seenMethods.size,58);
for(const [id,detail] of Object.entries(c.KitchenCulinary.methods)){
 const equipment=Object.keys(station.STATIONS).find(s=>station.STATIONS[s].includes(id));
 assert(equipment,id+' no compatible equipment');
 const d={name:'A draft',base:'Carrots',extras:['Onions'],method:id,equipment,servings:2,tradition:'farmhouse'};
 assert(station.plan(d).steps[1].includes('Carrots'));assert(!station.plan(d).steps[1].includes('{thing}'));
 assert(inv.plan(d).steps[2].includes(traditions.farmhouse[3]));
 const sequence={...d,method:'simmer',techniques:[{method:id,when:'before',equipment,target:'Carrots'}],
  timing:{enabled:true,prepMinutes:null,primaryMinutes:null}};
 assert(c.KitchenTechniques.label(sequence).includes(detail.short));
 assert(c.KitchenTechniques.combine(sequence,'Simmer the dish.').includes(detail.label));
 assert(!c.KitchenTechniques.combine(sequence,'Simmer the dish.').includes('undefined'));
 assert(t.plan(sequence).rows.every(r=>r.estimate>0));sequenceRuns++;
 // A deliberately unusual featured ingredient remains present even if no
 // role-compatible structural pattern exists for the requested technique.
 const x=p.findByName('Black pepper');
 const featured=menu.generate({setting:'Everyday',item:x,method:id,tradition:'market',rand});
 assert.equal(featured.method,id);assert.equal(featured.invention.style,'market');
 assert([featured.base,...featured.extras].includes(x.name));assert(inv.valid(featured));
}
const fabricated=menu.generate({method:'fabricate',rand});
assert.equal(fabricated.method,'fabricate');assert(station.STATIONS[fabricated.equipment].includes('fabricate'));
assert.equal(traditions[fabricated.invention.style][0],'Sci-fi');
const legacy={...record,dish:{name:'Legacy stew',base:'Carrots',extras:['Vegetable broth'],method:'simmer',equipment:'Home kitchen',servings:2}};
assert.equal(b.normalize(legacy).dish.tradition,undefined);
assert.equal(b.normalize({...legacy,dish:{...legacy.dish,tradition:'not-a-tradition'}}).dish.tradition,undefined);
console.log(JSON.stringify({ok:true,culinaryMethods:allMethods.length,culinaryTraditions:seenTraditions.size,directedRuns,sequenceRuns,storageRuns,featuredMethodFallbacks:48,legacyRecord:true},null,2));
