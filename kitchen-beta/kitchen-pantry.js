/* The Cosmic Commissary · Kitchen Ingredient Pantry v0.17
   Self-contained, no external libraries. Custom ingredients are stored only in this browser. */
(()=>{
'use strict';
const KEY='cosmic_commissary_kitchen_pantry_v01';
const CATEGORIES=['Proteins','Vegetables','Fruits','Grains & starches','Herbs & spices','Dairy & alternatives','Sweeteners & desserts','Liquids & broths','Preserved & ration','Fantasy & alien'];
const FLAVORS=['Savory','Sweet','Salty','Sour','Bitter','Spicy','Umami','Herbal','Smoky','Mild'];
const TEXTURES=['Tender','Crunchy','Crisp','Chewy','Creamy','Soft','Juicy','Firm','Flaky','Liquid','Powdery','Gelatinous'];
const RARITIES=['Common','Uncommon','Rare','Legendary'];
const SETTINGS=['Everyday','Fantasy','Sci-fi'];
// name, category, flavor, texture, rarity, origin, setting, description
const RAW=[
['Chicken','Proteins','Savory','Tender','Common','Farm kitchens','Everyday','Versatile protein for roasting, simmering, pan-frying, or smoking.'],
['Beef','Proteins','Umami','Firm','Common','Market butcher','Everyday','Works in stews, roasts, skillets, or grilled dishes.'],
['Fish','Proteins','Mild','Flaky','Common','Coastal docks','Everyday','Delicate and quick to cook; also suits appropriate smoking methods.'],
['Eggs','Proteins','Savory','Soft','Common','Village farms','Everyday','Useful for breakfast, dough, custards, and prepared cold dishes.'],
['Tofu','Proteins','Mild','Tender','Common','Kitchen pantry','Everyday','Absorbs surrounding flavors and works in many savory recipes.'],
['Mushrooms','Vegetables','Umami','Tender','Common','Woodland markets','Everyday','Earthy aroma for soups, skewers, and savory fillings.'],
['Potatoes','Vegetables','Savory','Soft','Common','Village gardens','Everyday','Roast, boil, mash, or fry for hearty dishes.'],
['Onions','Vegetables','Savory','Crisp','Common','Market stalls','Everyday','Aromatic base that softens and sweetens during cooking.'],
['Carrots','Vegetables','Sweet','Crunchy','Common','Field gardens','Everyday','Work in stews, roasts, and cold meals.'],
['Tomatoes','Vegetables','Sour','Juicy','Common','Garden kitchens','Everyday','Bright and tangy, good for sauces, soups, and salads.'],
['Bell peppers','Vegetables','Sweet','Crisp','Common','Market gardens','Everyday','Bring color and a fresh crunch to a dish.'],
['Cabbage','Vegetables','Mild','Crunchy','Common','Country farms','Everyday','Useful raw, steamed, braised, or fermented.'],
['Spinach','Vegetables','Mild','Tender','Common','Village greens stall','Everyday','Soft leafy greens for filling, broth, or fresh salads.'],
['Garlic','Herbs & spices','Savory','Firm','Common','Household pantries','Everyday','Strong aromatic note when crushed or cooked.'],
['Rosemary','Herbs & spices','Herbal','Firm','Common','Herb gardens','Everyday','Woody herb suited to roast vegetables and meats.'],
['Basil','Herbs & spices','Herbal','Soft','Common','Window herb pots','Everyday','Fresh aromatic leaves for finishing savory dishes.'],
['Black pepper','Herbs & spices','Spicy','Powdery','Common','Trading markets','Everyday','A warming seasoning with sharp aroma.'],
['Cinnamon','Herbs & spices','Sweet','Powdery','Common','Spice merchants','Everyday','Warm aromatic spice used in baked goods and savory blends.'],
['Smoked paprika','Herbs & spices','Smoky','Powdery','Common','Spice merchants','Everyday','Adds a smoky warmth without a smoking chamber.'],
['Mint','Herbs & spices','Herbal','Soft','Common','Herb gardens','Everyday','Refreshing finishing herb for drinks and desserts.'],
['Rice','Grains & starches','Mild','Soft','Common','Granaries','Everyday','A versatile grain for boiling, steaming, or pan dishes.'],
['Noodles','Grains & starches','Mild','Chewy','Common','Street markets','Everyday','A filling starch for broths, stir-fries, and cold dishes.'],
['Pasta','Grains & starches','Mild','Chewy','Common','Mill towns','Everyday','Best with sauces, stews, or layered baking.'],
['Flour','Grains & starches','Mild','Powdery','Common','Village mills','Everyday','Base for dough, pastries, flatbreads, and thickening.'],
['Bread dough','Grains & starches','Mild','Soft','Common','Town bakeries','Everyday','Shape into loaves, rolls, dumplings, or flatbreads.'],
['Oats','Grains & starches','Mild','Chewy','Common','Grain merchants','Everyday','For porridge, baking, and hearty trail food.'],
['Apples','Fruits','Sweet','Crisp','Common','Orchards','Everyday','Fresh, baked, or simmered into a sweet filling.'],
['Strawberries','Fruits','Sweet','Juicy','Common','Berry farms','Everyday','Bright fruit for desserts and finishing touches.'],
['Lemons','Fruits','Sour','Juicy','Common','Citrus groves','Everyday','Sharp flavor for drinks, sauces, and garnishes.'],
['Peaches','Fruits','Sweet','Juicy','Common','Orchards','Everyday','Soft fruit for pies, preserves, and chilled meals.'],
['Blueberries','Fruits','Sweet','Juicy','Common','Berry patches','Everyday','Sweet-tart fruit for breakfast and baking.'],
['Milk','Dairy & alternatives','Mild','Liquid','Common','Dairy farms','Everyday','Creamy liquid used in drinks, sauces, and baking.'],
['Butter','Dairy & alternatives','Savory','Creamy','Common','Farm kitchens','Everyday','Adds richness to baked goods and pan dishes.'],
['Cheese','Dairy & alternatives','Salty','Firm','Common','Dairy stalls','Everyday','Useful for melting, grating, or cold plates.'],
['Yogurt','Dairy & alternatives','Sour','Creamy','Common','Market dairies','Everyday','Tangy base for sauces and cold preparations.'],
['Honey','Sweeteners & desserts','Sweet','Liquid','Common','Apiaries','Everyday','Golden sweetener for tea, glazes, and desserts.'],
['Chocolate','Sweeteners & desserts','Sweet','Firm','Common','Confectioners','Everyday','Rich confection for sauces, fillings, or desserts.'],
['Brown sugar','Sweeteners & desserts','Sweet','Powdery','Common','Market bakers','Everyday','Caramel-toned sweetener for baked dishes.'],
['Vanilla','Herbs & spices','Sweet','Liquid','Uncommon','Spice merchants','Everyday','Fragrant flavoring for sweets and custards.'],
['Vegetable broth','Liquids & broths','Savory','Liquid','Common','Home kitchens','Everyday','Stew and soup base that carries other flavors.'],
['Water','Liquids & broths','Mild','Liquid','Common','Wells and kitchens','Everyday','Boiling, steaming, and rehydration base.'],
['Cooking oil','Liquids & broths','Mild','Liquid','Common','Market stalls','Everyday','Basic cooking medium for frying and roasting.'],
['Dried mushrooms','Preserved & ration','Umami','Chewy','Common','Travel stores','Everyday','Lightweight preserved ingredient for soups and rations.'],
['Dried fruit','Preserved & ration','Sweet','Chewy','Common','Trail merchants','Everyday','Travel-friendly sweet snack or baking addition.'],
['Jerky','Preserved & ration','Salty','Chewy','Common','Trail merchants','Everyday','Salted protein that packs well for long journeys.'],
['Broth concentrate','Preserved & ration','Savory','Firm','Common','Ration suppliers','Everyday','Compact soup flavor; useful in camp cooking.'],
['Moonroot','Fantasy & alien','Savory','Crunchy','Uncommon','Moonlit groves','Fantasy','Pale root that becomes tender and aromatic when heated.'],
['Starcap mushrooms','Fantasy & alien','Umami','Tender','Uncommon','Cavern forests','Fantasy','Bioluminescent-looking fungus for fictional savory dishes.'],
['Emberpepper','Fantasy & alien','Spicy','Crisp','Rare','Volcanic gardens','Fantasy','Fiery pepper for bold fantasy stews and sauces.'],
['Cloudberries','Fantasy & alien','Sweet','Juicy','Uncommon','High mountain orchards','Fantasy','Soft, pale fruit with a bright honeyed taste.'],
['Frostmint','Fantasy & alien','Herbal','Soft','Rare','Icebound herb gardens','Fantasy','Cooling aromatic leaves used in drinks and desserts.'],
['Dwarven hearth salt','Herbs & spices','Salty','Powdery','Uncommon','Mountain trade halls','Fantasy','Smoky mineral seasoning from a fictional highland culture.'],
['Suncake grain','Grains & starches','Mild','Chewy','Uncommon','Sunward grain fields','Fantasy','Golden fantasy grain used for porridge or flatbreads.'],
['Phoenix plum','Fantasy & alien','Sweet','Juicy','Rare','Ashwood orchards','Fantasy','Warm-colored fruit with a gentle spice-like note.'],
['Fairy sugar','Sweeteners & desserts','Sweet','Powdery','Rare','Enchanted confectioners','Fantasy','Shimmering fictional sugar used in tiny finishing touches.'],
['Nebula berries','Fantasy & alien','Sweet','Juicy','Uncommon','Orbital greenhouse farms','Sci-fi','Vivid berries grown for cosmic ration desserts.'],
['Synth-protein','Proteins','Savory','Tender','Common','Space-station fabricators','Sci-fi','Manufactured fictional protein for portable meals.'],
['Glowkelp','Fantasy & alien','Umami','Chewy','Uncommon','Alien ocean farms','Sci-fi','Long luminous sea strands for soups and noodle dishes.'],
['Comet pepper','Fantasy & alien','Spicy','Crisp','Rare','Meteor-belt greenhouses','Sci-fi','Bright crunchy pepper used in fiery starport meals.'],
['Hydroponic lettuce','Vegetables','Mild','Crisp','Common','Shipboard hydroponics','Sci-fi','Fresh green leaves for sandwiches and cold rations.'],
['Crater tubers','Grains & starches','Savory','Firm','Common','Frontier colony farms','Sci-fi','Dense fictional starch that roasts or boils well.'],
['Rehydration grain','Preserved & ration','Mild','Chewy','Common','Expedition supply depots','Sci-fi','Shelf-stable grain designed to rehydrate with hot water.'],
['Starlight syrup','Sweeteners & desserts','Sweet','Liquid','Rare','Station dessert labs','Sci-fi','Luminescent fictional syrup for showpiece desserts.'],
['Quantum spice','Herbs & spices','Smoky','Powdery','Legendary','Deep-space spice traders','Sci-fi','Unpredictably aromatic fictional seasoning for special meals.'],
['Astro-cocoa','Sweeteners & desserts','Bitter','Powdery','Uncommon','Asteroid confectioners','Sci-fi','Deep cocoa flavor for hot drinks and desserts.'],
['Solar citrus','Fruits','Sour','Juicy','Uncommon','Orbital citrus towers','Sci-fi','Bright sour fruit cultivated under artificial sunlight.'],
['Gelatinous glowfruit','Fantasy & alien','Sweet','Gelatinous','Rare','Alien moon orchards','Sci-fi','Soft wobbling fictional fruit for chilled sweets.']
];
const norm=x=>String(x||'').trim().toLocaleLowerCase();
const legacyBuiltin=RAW.map((row,i)=>({id:'b'+String(i+1).padStart(3,'0'),name:row[0],category:row[1],flavor:row[2],texture:row[3],rarity:row[4],origin:row[5],setting:row[6],description:row[7],custom:false}));
// Keep all original IDs. The separately versioned catalog uses namespaced IDs.
const builtin=[...legacyBuiltin,...(window.KitchenIngredientLibrary||[])];
let custom=[];
let storageOK=true;
function validate(v){
 if(!v||typeof v!=='object')throw new Error('Ingredient data must be an object.');
 const clean=(x,max)=>String(x??'').trim().slice(0,max);
 const name=clean(v.name,70),origin=clean(v.origin,70),description=clean(v.description,220);
 if(!name||!origin)throw new Error('Ingredient name and origin are required.');
 if(name.includes(',')||name.includes('\n'))throw new Error('Ingredient names cannot contain commas or line breaks.');
 const category=clean(v.category,40),flavor=clean(v.flavor,25),texture=clean(v.texture,25),rarity=clean(v.rarity,20),setting=clean(v.setting,20);
 if(!CATEGORIES.includes(category))throw new Error('Select a valid ingredient category.');
 if(!FLAVORS.includes(flavor))throw new Error('Select a valid flavor.');
 if(!TEXTURES.includes(texture))throw new Error('Select a valid texture.');
 if(!RARITIES.includes(rarity))throw new Error('Select a valid rarity.');
 if(!SETTINGS.includes(setting))throw new Error('Select a valid origin setting.');
 return {name,category,flavor,texture,rarity,origin,setting,description};
}
function readCustom(){
 try{
  const saved=JSON.parse(localStorage.getItem(KEY)||'[]');
  if(!Array.isArray(saved))return;
  // A name may now appear in the expanded catalog. Never drop a legacy
  // personal creation because of a new built-in sharing its name.
  const seen=new Set();
  for(const entry of saved.slice(0,160)){
   try{
    const safe=validate(entry);
    const key=norm(safe.name);
    if(seen.has(key))continue;
    seen.add(key);
    custom.push({...safe,id:typeof entry.id==='string'&&/^c[a-zA-Z0-9_-]{5,45}$/.test(entry.id)?entry.id:'c'+Date.now().toString(36)+String(custom.length),custom:true});
   }catch(e){}
  }
 }catch(e){storageOK=false;}
}
function persist(){
 try{localStorage.setItem(KEY,JSON.stringify(custom));storageOK=true;return true}
 catch(e){storageOK=false;return false}
}
// Older kitchens let players define these two menu items themselves.
// Prefer their saved profiles, including entries restored from a backup.
const menuDefaults=[
 {id:'menu-water',name:'Sparkling water',category:'Liquids & broths',flavor:'Mild',texture:'Liquid',rarity:'Common',origin:'Mineral springs',setting:'Everyday',description:'Bright bubbles give a chilled drink a crisp finish.',custom:false},
 {id:'menu-oats',name:'Toasted oats',category:'Grains & starches',flavor:'Mild',texture:'Crunchy',rarity:'Common',origin:'Grain mills',setting:'Everyday',description:'A nutty crunch for parfaits, trail mixes and desserts.',custom:false}
];
const catalog=[...builtin,...menuDefaults];
const catalogByName=new Map(catalog.map(x=>[norm(x.name),x]));
let active=[],activeByName=new Map();
function rebuild(){
 const mine=new Set(custom.map(x=>norm(x.name)));
 // Existing custom profiles take precedence by name; removing a personal
 // override reveals the built-in again without changing its stable ID.
 active=[...builtin.filter(x=>!mine.has(norm(x.name))),...custom,...menuDefaults.filter(x=>!mine.has(norm(x.name)))];
 activeByName=new Map(active.map(x=>[norm(x.name),x]));
}
readCustom();
rebuild();
const defined=name=>activeByName.has(norm(name));
const getAll=()=>active.slice();
const getCatalog=()=>catalog.slice();
function findByName(name){return activeByName.get(norm(name))||null;}
function notesForDish(d){
 const names=[d?.base,...(Array.isArray(d?.extras)?d.extras:[])].filter(Boolean);
 const seen=new Set(),notes=[];
 for(const name of names){
  const item=findByName(name);if(!item||seen.has(item.id))continue;
  seen.add(item.id);
  notes.push(item.name+' · '+item.flavor.toLowerCase()+' / '+item.texture.toLowerCase()+' · '+item.origin+(item.rarity==='Common'?'':' · '+item.rarity.toLowerCase()));
 }
 return notes.slice(0,10);
}
function filterIngredients(options={}){
 const search=norm(options.search),terms=search.split(/\s+/).filter(Boolean);
 const matches=active.filter(x=>{
  if(options.category&&x.category!==options.category)return false;
  if(options.flavor&&x.flavor!==options.flavor)return false;
  if(options.texture&&x.texture!==options.texture)return false;
  if(options.rarity&&x.rarity!==options.rarity)return false;
  if(options.setting&&x.setting!==options.setting)return false;
  if(options.customOnly&&!x.custom)return false;
  if(terms.length){
   const haystack=norm([x.name,x.category,x.flavor,x.texture,x.rarity,x.origin,x.setting,x.description,...(x.roles||[])].join(' '));
   if(!terms.every(term=>haystack.includes(term)))return false;
  }
  return true;
 });
 // Prefer exact name matches when a large library gives many nearby results.
 if(search){
  const rank=x=>norm(x.name)===search?0:norm(x.name).startsWith(search)?1:norm(x.name).includes(search)?2:3;
  matches.sort((a,b)=>rank(a)-rank(b));
 }
 return matches;
}
function addCustom(raw){
 if(custom.length>=100)throw new Error('Pantry limit: 100 personal ingredients. Export a backup before removing older ones.');
 const v=validate(raw);
 if(defined(v.name))throw new Error('That ingredient already exists. Try another name.');
 const id='c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
 const ingredient={...v,id,custom:true};
 custom.push(ingredient);rebuild();
 return {ingredient,saved:persist()};
}
function deleteCustom(id){
 const before=custom.length;custom=custom.filter(x=>x.id!==id);
 if(before===custom.length)return false;rebuild();persist();return true;
}
function mergeCustom(incoming){
 let added=0,skipped=0,overrides=0;
 const seen=new Set(custom.map(x=>norm(x.name)));
 for(const entry of incoming){
  try{
   const safe=validate(entry),k=norm(safe.name);
   if(seen.has(k)||custom.length>=100){skipped++;continue;}
   if(catalogByName.has(k))overrides++;
   seen.add(k);
   custom.push({...safe,id:'c'+Date.now().toString(36)+Math.random().toString(36).slice(2,8),custom:true});
   added++;
  }catch(err){skipped++;}
 }
 rebuild();
 return {added,skipped,overrides,saved:persist()};
}
window.KitchenPantry={version:'0.17',categories:CATEGORIES,flavors:FLAVORS,textures:TEXTURES,rarities:RARITIES,settings:SETTINGS,
 getAll,getCatalog,findByName,notesForDish,filterIngredients,addCustom,deleteCustom,mergeCustom,getCustom:()=>custom.slice(),storageOK:()=>storageOK};
if(!document.getElementById('pantrySearch'))return;
const $=id=>document.getElementById(id);
const list=$('pantryList'),counter=$('pantryCount'),status=$('pantryStatus');
let shown=30;
function say(msg){status.textContent=msg;}
function make(tag,cls,txt){
 const node=document.createElement(tag);if(cls)node.className=cls;if(txt!==undefined)node.textContent=txt;return node;
}
function fillOptions(id,values){
 const el=$(id);for(const v of values){const opt=document.createElement('option');opt.value=v;opt.textContent=v;el.appendChild(opt);}
}
fillOptions('pantryCategory',CATEGORIES);
fillOptions('pantryFlavor',FLAVORS);
fillOptions('pantryTexture',TEXTURES);
fillOptions('pantryRarity',RARITIES);
fillOptions('pantrySetting',SETTINGS);
$('pantryCreateShortcut').addEventListener('click',()=>{
  $('pantryCustomDetails').open=true;
  $('pantryNewName').focus();
  $('pantryStatus').textContent='Create a custom ingredient below. It can be ordinary, magical, or alien.';
});
fillOptions('pantryNewCategory',CATEGORIES);
fillOptions('pantryNewFlavor',FLAVORS);
fillOptions('pantryNewTexture',TEXTURES);
fillOptions('pantryNewRarity',RARITIES);
fillOptions('pantryNewSetting',SETTINGS);
function activeFilters(){return {
 search:$('pantrySearch').value,category:$('pantryCategory').value,
 flavor:$('pantryFlavor').value,texture:$('pantryTexture').value,
 rarity:$('pantryRarity').value,setting:$('pantrySetting').value,
 customOnly:$('pantryOnlyMine').checked
};}
function render(reset=false){
 if(reset)shown=30;
 const found=filterIngredients(activeFilters());
 list.replaceChildren();
 const display=found.slice(0,shown);
 for(const x of display){
  const row=make('article','pantry-ingredient');
  row.dataset.pantryId=x.id;
  const top=make('div','pantry-item-head');
  top.appendChild(make('strong','pantry-item-name',x.name));
  if(x.custom)top.appendChild(make('span','pantry-mine',catalogByName.has(norm(x.name))?'MY CREATION · PRIORITY':'MY CREATION'));
  row.appendChild(top);
  row.appendChild(make('p','pantry-item-desc',x.description||'Player-created ingredient for use in any setting.'));
  const meta=make('div','pantry-chips');
  for(const item of [x.category,x.flavor,x.texture,x.rarity,x.setting]){
   meta.appendChild(make('span','pantry-chip',item));
  }
  row.appendChild(meta);
  row.appendChild(make('p','pantry-origin','Origin: '+x.origin));
  const actions=make('div','pantry-actions');
  for(const [action,label] of [['main','Use as main'],['extra','Add to extras'],...(x.custom?[['delete','Delete']]:[])]){
   const b=make('button',action==='delete'?'quiet':'secondary',label);
   b.type='button';b.dataset.action=action;
   b.setAttribute('aria-label',label+' '+x.name);
   actions.appendChild(b);
  }
  row.appendChild(actions);list.appendChild(row);
 }
 counter.textContent='Showing '+display.length+' of '+found.length+' matching ingredients · '+getAll().length+' available ('+catalog.length+' catalog · '+custom.length+' personal'+(catalog.length+custom.length!==getAll().length?' · personal names take priority':'')+')';
 $('pantryMore').hidden=shown>=found.length;
 if(!found.length)list.appendChild(make('p','pantry-empty','No ingredients match. Try clearing a filter or create your own.'));
}
function refresh(){render(true);}
for(const id of ['pantrySearch','pantryCategory','pantryFlavor','pantryTexture','pantryRarity','pantrySetting']){
 $(id).addEventListener(id==='pantrySearch'?'input':'change',refresh);
}
$('pantryOnlyMine').addEventListener('change',refresh);
$('pantryClearFilters').addEventListener('click',()=>{
 for(const id of ['pantrySearch','pantryCategory','pantryFlavor','pantryTexture','pantryRarity','pantrySetting'])$(id).value='';
 $('pantryOnlyMine').checked=false;refresh();say('Filters cleared.');
});
$('pantryMore').addEventListener('click',()=>{shown+=30;render();});
function useIngredient(x,action){
 const field=action==='main'?$('mainIngredient'):$('extras');
 if(!field){say('The Recipe Workshop is not available.');return;}
 if(action==='main'){
  if(x.name.length>100){say('That ingredient name is too long for the main ingredient field.');return;}
  field.value=x.name;
 }else{
  const arr=field.value.split(',').map(v=>v.trim()).filter(Boolean);
  if(norm($('mainIngredient').value)===norm(x.name)){say(x.name+' is already the main ingredient.');return;}
  if(arr.some(v=>norm(v)===norm(x.name))){say(x.name+' is already listed as an extra.');return;}
  if(arr.length>=12||arr.join(', ').length+x.name.length+2>500){say('There is no more room for additional ingredients in this recipe.');return;}
  arr.push(x.name);field.value=arr.join(', ');
 }
 field.dispatchEvent(new Event('input',{bubbles:true}));
 say(x.name+(action==='main'?' is now the main ingredient.':' added to supporting ingredients.')+' The recipe preview updated.');
}
list.addEventListener('click',e=>{
 const button=e.target.closest('button[data-action]');if(!button)return;
 const card=button.closest('[data-pantry-id]');if(!card)return;
 const x=getAll().find(v=>v.id===card.dataset.pantryId);if(!x)return;
 const action=button.dataset.action;
 if(action==='delete'){
  if(!x.custom)return;
  if(!window.confirm('Delete '+x.name+' from your personal pantry? Existing recipes will keep its name.'))return;
  deleteCustom(x.id);refresh();say(x.name+' deleted from your personal pantry.');
 }else useIngredient(x,action);
});
$('pantryCustomForm').addEventListener('submit',e=>{
 e.preventDefault();
 try{
  const {ingredient,saved}=addCustom({
   name:$('pantryNewName').value,category:$('pantryNewCategory').value,
   flavor:$('pantryNewFlavor').value,texture:$('pantryNewTexture').value,
   rarity:$('pantryNewRarity').value,setting:$('pantryNewSetting').value,
   origin:$('pantryNewOrigin').value,description:$('pantryNewDescription').value
  });
  $('pantryCustomForm').reset();
  $('pantrySearch').value=ingredient.name;
  $('pantryCategory').value='';$('pantryFlavor').value='';$('pantryTexture').value='';$('pantryRarity').value='';$('pantrySetting').value='';$('pantryOnlyMine').checked=false;
  refresh();
  say(ingredient.name+(saved?' saved to your personal pantry.':' added for this session, but browser storage is blocked. Export your pantry before leaving.'));
 }catch(err){say(err.message);}
});
function download(name,contents){
 const blob=new Blob([contents],{type:'application/json;charset=utf-8'});
 const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('pantryExport').addEventListener('click',()=>{
 download('cosmic-kitchen-custom-pantry.json',JSON.stringify({
  format:'cosmic-commissary-kitchen-pantry',version:1,exportedAt:new Date().toISOString(),ingredients:custom
 },null,2));
 say(custom.length+' personal ingredients exported. Keep this file as a backup.');
});
$('pantryImportButton').addEventListener('click',()=>$('pantryImportFile').click());
$('pantryImportFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>1500000)throw new Error('That backup is too large (maximum 1.5 MB).');
  const data=JSON.parse(await file.text());
  if(data?.format!=='cosmic-commissary-kitchen-pantry'||!Array.isArray(data.ingredients))throw new Error('Not a compatible kitchen pantry backup.');
  const incoming=data.ingredients;
  if(custom.length&&incoming.length&&!window.confirm('Merge '+incoming.length+' ingredient records into this pantry?'))return;
  const {added,skipped,overrides,saved}=mergeCustom(incoming);refresh();
  say('Imported '+added+' ingredients; skipped '+skipped+'.'+(overrides?' '+overrides+' personal profile(s) take priority over catalog names.':'')+(saved?'':' Storage unavailable, so export a new backup.'));
 }catch(err){say('Import failed: '+err.message);}
 finally{e.target.value='';}
});
render();
say('Choose an ingredient to add it to the recipe, or create a food of your own. Custom foods stay in this browser.');
})();
