/* Personal, reusable narrative techniques. Immutable definitions are embedded
   in recipes so archived techniques and transferred cookbooks keep working. */
(()=>{
'use strict';
const KEY='cosmic_commissary_kitchen_custom_techniques_v01';
const {METHODS,STATIONS}=window.KitchenStation;
const builtins=new Set(Object.values(METHODS).map(s=>s.trim().toLowerCase()));
const locations=Object.keys(STATIONS);
const local=new Map(),definitions=new Map();
const isCustom=id=>typeof id==='string'&&/^custom-[a-f0-9]{32}$/.test(id);
const key=s=>String(s||'').trim().toLowerCase();
function clean(raw){
 if(!raw||!isCustom(raw.id)||typeof raw.name!=='string'||typeof raw.instructions!=='string')return null;
 const name=raw.name.trim(),instructions=raw.instructions.trim();
 if(!name||name.length>60||/[\n\r]/.test(name)||!instructions||instructions.length>500)return null;
 if(!Array.isArray(raw.stations)||!raw.stations.length||raw.stations.some(s=>!locations.includes(s)))return null;
 const stations=locations.filter(s=>raw.stations.includes(s));
 const minutes=raw.minutes===null||raw.minutes===undefined?null:raw.minutes;
 if(minutes!==null&&(!Number.isInteger(minutes)||minutes<0||minutes>525600))return null;
 return {id:raw.id,name,instructions,stations,minutes};
}
function register(def){
 const existing=definitions.get(def.id);
 if(existing)return JSON.stringify(existing)===JSON.stringify(def);
 definitions.set(def.id,def);
 METHODS[def.id]=def.name;
 for(const station of def.stations)if(!STATIONS[station].includes(def.id))STATIONS[station].push(def.id);
 return true;
}
let stored=null,protect=false,storageOK=true;
try{
 stored=localStorage.getItem(KEY);
 const raw=stored===null?[]:JSON.parse(stored);
 if(!Array.isArray(raw))throw Error('Invalid technique library');
 for(const row of raw){
  const def=clean(row);
  if(!def||local.has(def.id)||!register(def)||typeof row.active!=='boolean'){protect=true;continue;}
  local.set(def.id,{...def,active:row.active});
 }
}catch{protect=true;}
storageOK=!protect;
function persist(){
 if(protect)return storageOK=false;
 try{
  if(localStorage.getItem(KEY)!==stored)throw Error('Library changed in another tab');
  const encoded=JSON.stringify([...local.values()]);
  localStorage.setItem(KEY,encoded);stored=encoded;return storageOK=true;
 }catch{return storageOK=false;}
}
const entries=()=>[...local.values()].map(x=>({...x,stations:x.stations.slice()}));
const active=id=>!isCustom(id)||local.get(id)?.active===true;
const get=id=>{const x=definitions.get(id);return x?{...x,stations:x.stations.slice()}:null;};
function availableName(name,except){
 const k=key(name);
 return !builtins.has(k)&&!entries().some(x=>x.active&&x.id!==except&&key(x.name)===k);
}
function create(data,previous=null){
 if(previous&&!local.get(previous)?.active)throw Error('This technique is not active.');
 const id='custom-'+crypto.randomUUID().replace(/-/g,'');
 const def=clean({...data,id});
 if(!def)throw Error('Enter a name (60 characters), instructions (500 characters), at least one station, and a valid optional time.');
 if(!availableName(def.name,previous))throw Error('An active technique already has that name.');
 if(!register(def))throw Error('Could not assign a unique technique ID.');
 if(previous)local.get(previous).active=false;
 local.set(id,{...def,active:true});
 return {entry:get(id),saved:persist()};
}
function archive(id){
 const x=local.get(id);
 if(!x||!x.active)throw Error('Technique is not active.');
 x.active=false;
 return {saved:persist()};
}
function restore(id){
 const x=local.get(id);
 if(!x||x.active)throw Error('Technique is not archived.');
 if(!availableName(x.name,id))throw Error('An active technique already has that name. Archive it before restoring this version.');
 x.active=true;
 return {saved:persist()};
}
function recover(id){
 const def=definitions.get(id);
 if(!def||local.has(id))throw Error('This saved technique is already in your library or is unavailable.');
 if(!availableName(def.name))throw Error('An active technique already has that name. Archive it first or create a new name.');
 local.set(id,{...def,active:true});
 return {saved:persist()};
}
function ids(d){
 return [...new Set([d?.method,...(Array.isArray(d?.techniques)?d.techniques.map(x=>x?.method):[])].filter(isCustom))];
}
// Validate incoming snapshots before registering any of them. Recovered
// definitions only become options when a recipe already uses them, not new
// active personal library entries. Never rewrite a conflicting definition.
function hydrate(d){
 const required=ids(d);
 if(!required.length)return true;
 const raw=d.customTechniqueDefinitions;
 if(raw!==undefined&&!Array.isArray(raw))return false;
 const supplied=new Map();
 for(const row of raw||[]){
  const def=clean(row);
  if(!def||supplied.has(def.id)||!required.includes(def.id))return false;
  const existing=definitions.get(def.id);
  if(existing&&JSON.stringify(existing)!==JSON.stringify(def))return false;
  supplied.set(def.id,def);
 }
 if(required.some(id=>!definitions.has(id)&&!supplied.has(id)))return false;
 for(const def of supplied.values())if(!register(def))return false;
 return true;
}
function attach(d){
 const used=ids(d),snapshots=used.map(get).filter(Boolean);
 if(snapshots.length)d.customTechniqueDefinitions=snapshots;
 else delete d.customTechniqueDefinitions;
 return d;
}
function describe(id,thing){
 const def=definitions.get(id);
 if(!def)return '';
 // Replacement is literal (player text can contain dollar signs).
 return 'Apply '+def.name+' to '+thing+'. '+def.instructions;
}
window.KitchenCustomTechniques={KEY,isCustom,active,get,entries,create,archive,restore,recover,hydrate,attach,describe,storageOK:()=>storageOK};
})();
