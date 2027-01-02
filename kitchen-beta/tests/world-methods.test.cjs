const fs=require('fs'),vm=require('vm'),assert=require('node:assert/strict'),path=require('path');
const root=path.resolve(__dirname,'..');
const scripts=['kitchen-culinary.js','kitchen-world-methods.js','kitchen-station.js','kitchen-custom-techniques.js','kitchen-ingredients.js','kitchen-pantry.js','kitchen-techniques.js','kitchen-timing.js','kitchen-measurements.js','kitchen-cookbook.js','kitchen-invention.js','kitchen-sequence-planner.js','kitchen-menu.js'];
function load(data=new Map()){
 const ctx={console,document:{getElementById:()=>null},localStorage:{getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)},structuredClone,crypto:require('node:crypto').webcrypto};
 ctx.window=ctx;vm.createContext(ctx);
 for(const f of scripts)vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
 return ctx;
}
const c=load(),world=c.KitchenWorldMethods,station=c.KitchenStation,inv=c.KitchenInvention,menu=c.KitchenMenu,pantry=c.KitchenPantry,seq=c.KitchenTechniques,timing=c.KitchenTiming,book=c.KitchenCookbook;
const methods=Object.keys(station.METHODS),locations=Object.keys(station.STATIONS);
assert.equal(methods.length,58);assert.equal(locations.length,17);assert.equal(Object.keys(world.methods).length,30);
assert.equal(new Set(Object.values(station.METHODS).map(x=>x.toLowerCase())).size,58);
const families=Object.fromEntries(world.styles.map(f=>[f,methods.filter(id=>world.familyOf(id)===f).length]));
assert.equal(JSON.stringify(families),JSON.stringify({Traditional:33,Magical:8,Futuristic:9,Alien:8}));
const validRoles=new Set('solid protein veg root fresh season aroma heat fruit citrus tang wrapper grain strand rich fat binder cream milk drink fizz broth cured crunch crumble sweet'.split(' '));
let seed=58102;const rand=n=>{assert(Number.isInteger(n)&&n>0);seed=(Math.imul(seed,1664525)+1013904223)>>>0;return 1+seed%n;};
const regions=['Everyday','Fantasy','Sci-fi'];
let directRuns=0,familyRuns=0,seqRuns=0,imports=0,realPatterns=0,wildRuns=0;
const featured={Everyday:pantry.findByName('Carrots'),Fantasy:pantry.findByName('Moonroot'),'Sci-fi':pantry.findByName('Glowkelp')};
function check(d,family,setting,method,tradition,item){
 assert(inv.valid(d),d.name+' invalid');
 assert.equal(world.familyOf(d.method),family);
 if(method)assert.equal(d.method,method);
 if(tradition){assert.equal(d.invention.style,tradition);assert.equal(d.tradition,tradition);}
 if(item)assert([d.base,...d.extras].includes(item.name));
 if(!d.invention.wild)for(const n of [d.base,...d.extras])assert(['Everyday',setting].includes(pantry.findByName(n).setting),'unexpected cross-setting ingredient: '+n);
 const plan=inv.plan(d);assert(plan.summary.includes(family+' cooking'));assert.equal(plan.steps.length,4);
 assert(plan.steps.every(s=>s&&!/undefined|\{(?:a|b|thing)\}/.test(s)),d.name);
 assert(station.STATIONS[d.equipment].includes(d.method),'bad station');
 assert(!inv.discovery(d,2).includes('undefined'));
 if(d.invention.pattern!=='free')realPatterns++;
 if(d.invention.wild)wildRuns++;
 // Verify quantity scaling and positive, optional estimates without
 // introducing any additional roll or automatic gameplay field.
 d.servings=3;d.timing={enabled:true,prepMinutes:null,primaryMinutes:null};
 assert(timing.plan(d).total>0);
 d.measurements=c.KitchenMeasurements.clean(d,{enabled:true,rows:[]});
 assert.equal(c.KitchenMeasurements.plan(d).length,1+d.extras.length);
 assert.equal(inv.remix(d,rand).method,d.method);
 const record={id:'world-'+directRuns+'-'+familyRuns,created:'2027-01-02T00:00:00Z',dish:d,steps:plan.steps,rolls:{prep:8,cook:13,serve:10,finish:5},attempts:{}};
 const restored=book.normalize(JSON.parse(JSON.stringify(record)));
 assert(restored&&inv.valid(restored.dish));assert.equal(restored.dish.method,d.method);assert.equal(restored.rolls.cook,13);imports++;
}
for(const [method,m] of Object.entries(world.methods)){
 assert(m.slots.split(' ').every(slot=>slot.split('|').every(r=>validRoles.has(r))));
 assert(m.minutes>0&&m.locations.length);
 for(const loc of m.locations)assert(station.STATIONS[loc].includes(method));
 assert.equal(world.familyOf(method),m.family);
 // Each new method works with each pantry setting, even when its equipment
 // is elsewhere in the setting taxonomy. This is the explicit style mode.
 for(const setting of regions){
  const tradition=inv.stylesFor(setting)[0];
  for(const item of [undefined,featured[setting]]){
   for(const wild of [false,true]){
    const d=menu.generate({setting,item,method,family:m.family,tradition,wild,layered:true,rand});
    check(d,m.family,setting,method,tradition,item);directRuns++;
   }
  }
 }
 const sequence={name:'Test',base:'Carrots',extras:['Onions'],method:'simmer',equipment:'Home kitchen',servings:2,
  techniques:[{method,when:'before',target:'Carrots',equipment:m.locations[0]},{method,when:'after',target:'Onions',equipment:m.locations[0]}],
  timing:{enabled:true,prepMinutes:0,primaryMinutes:null}};
 const text=seq.combine(sequence,'Simmer the prepared meal.');
 assert(text.includes(m.label));assert(text.includes('Carrots'));assert(text.includes('Onions'));assert(!text.includes('undefined'));
 assert.equal(seq.sequence(sequence).length,3);assert(timing.plan(sequence).rows.every(r=>r.minutes>0));seqRuns++;
 const incompatible=locations.find(loc=>!station.STATIONS[loc].includes(method));
 if(incompatible)assert(station.plan({...sequence,method,equipment:incompatible}).notes.some(x=>x.includes('Equipment note')));
 assert(station.STATIONS[inv.compatibleStation({...sequence,method,equipment:incompatible})].includes(method));
}
for(const family of world.styles){
 for(const setting of regions){
  assert(inv.methodsFor(setting,family).every(id=>world.familyOf(id)===family));
  for(let i=0;i<40;i++){
   const item=i%3===0?featured[setting]:undefined,tradition=inv.stylesFor(setting)[i%12];
   const d=menu.generate({setting,item,family,tradition,rand,wild:i%5===0,layered:i%2===0});
   check(d,family,setting,null,tradition,item);familyRuns++;
  }
 }
}
for(const [method,m] of Object.entries(world.methods)){
 const incompatible=locations.find(loc=>!station.STATIONS[loc].includes(method));
 if(incompatible)assert(station.STATIONS[inv.compatibleStation({method,equipment:incompatible,base:'Carrots',extras:[]})].includes(method));
}
const original=['Home kitchen','Inn or restaurant kitchen','Tavern hearth','Outdoor campfire','Portable field stove','Ship galley','Station commissary','Field ration heater','Food fabricator'];
const oldDef={id:'custom-1234567890abcdef1234567890abcdef',name:'Old custom cook',instructions:'A family technique.',stations:original,minutes:25,active:true};
const old=load(new Map([[c.KitchenCustomTechniques.KEY,JSON.stringify([oldDef])]]));
assert.equal(old.KitchenCustomTechniques.get(oldDef.id).stations.length,9);
assert.equal(old.KitchenCustomTechniques.get(oldDef.id).instructions,oldDef.instructions);
assert(old.KitchenStation.STATIONS['Home kitchen'].includes(oldDef.id));assert(!old.KitchenStation.STATIONS['Runic hearth'].includes(oldDef.id));
assert.equal(world.familyOf(oldDef.id),'Custom');
console.log(JSON.stringify({ok:true,builtInMethods:methods.length,cookingLocations:locations.length,families,newMethodRuns:directRuns,familyRuns,sequenceRuns:seqRuns,recipeRoundTrips:imports,rolePatterns:realPatterns,wildRuns,oldCustomStationsPreserved:true},null,2));
