/* The Kitchen · pantry-driven roleplay recipes. All random choices happen
   when the recipe is invented. Reading, saving and rolling never invent it again. */
(()=>{
'use strict';
const pantry=window.KitchenPantry;
const {STATIONS,METHODS}=window.KitchenStation;
const world=window.KitchenWorldMethods;
const key=s=>s.trim().toLowerCase();
const namesOf=d=>[d.base,...d.extras];
const pick=(xs,rand)=>xs[rand(xs.length)-1];
const regions={
 Everyday:['Home kitchen','Inn or restaurant kitchen','Outdoor campfire','Portable field stove'],
 Fantasy:['Tavern hearth','Inn or restaurant kitchen','Outdoor campfire'],
 'Sci-fi':['Ship galley','Station commissary','Field ration heater','Food fabricator','Portable field stove']
};
for(const [name,def] of Object.entries(world.stations))for(const setting of def.settings)regions[setting].push(name);
// A tradition influences the pantry draw and what the cook does at the table.
const culinary=window.KitchenCulinary;
const traditions={
 ...culinary.traditions,
 market:['Everyday','Market square','Sour Herbal Crisp Juicy','Set out a sample at the stall so passersby can try it first.'],
 mill:['Everyday','Old Mill','Savory Mild Creamy Soft','Pass the first serving to the person who brought the ingredients.'],
 coast:['Everyday','Ferry landing','Salty Sour Flaky Tender','Serve on a tray lined with a folded sailcloth napkin.'],
 forge:['Fantasy','Dwarven forge','Smoky Salty Firm Chewy','Mark each serving with the maker’s rune before it leaves the hearth.'],
 court:['Fantasy','Lantern Court','Sweet Herbal Juicy Creamy','Set each serving beside a lantern and turn the brightest side toward the light.'],
 grove:['Fantasy','Moonlit grove','Umami Spicy Crunchy Tender','Arrange the servings in a crescent and leave a place for a wandering guest.'],
 orbit:['Sci-fi','Orbital night market','Spicy Sour Crisp Gelatinous','Set each serving on a luminous coaster that matches its most vivid color.'],
 watch:['Sci-fi','Deep-space watch','Savory Smoky Chewy Firm','Mark the lids with the shift symbols so the relief crew can find theirs.'],
 dome:['Sci-fi','Greenhouse colony','Herbal Sweet Crunchy Juicy','Tag each portion with the name of the grower or gathering site.']
};
const tempo={
 ...Object.fromEntries(Object.entries(culinary.methods).map(([id,m])=>[id,m.pace])),
 simmer:['Steep over low heat for a short spell to keep the aromas distinct.','Let a slow simmer carry the flavors together over the course of a watch.'],
 boil:['Use a lively boil in small batches for a springy bite.','Keep a gentle rolling boil and give the center time to soften.'],
 pan:['Work in quick batches over high heat for crisp edges.','Start over moderate heat and let a golden crust form before turning.'],
 bake:['Start in a hot oven and ease the heat as the crust colors.','Bake at an even, moderate heat for a slower rise and a softer center.'],
 steam:['Use short bursts of steam and uncover promptly to keep the edges firm.','Hold over steady, gentle steam for a pillowy center.'],
 grill:['Use a hot grate and quick turns for narrow char marks.','Work at the cooler edge of the fire and turn slowly for a deep amber finish.'],
 roast:['Start with fierce heat for browned tips, then move to a cooler spot.','Give it a long, slow roast with a final flash of heat for color.'],
 smoke:['Start with a short burst of fragrant smoke, then finish under clean heat.','Keep a thin stream of smoke moving through the warm chamber for a long, mellow finish.'],
 cold:['Chill the components separately and combine just before serving for contrast.','Let the assembled dish rest in the cold so the flavors mingle.'],
 fabricate:['Run a quick high-resolution pass to leave the layers distinct.','Use a slow fusion cycle to blend the seams into a smooth surface.']
};
// Multiple roles allow e.g. a citrus fruit to provide either structure or acidity.
// Names specialize the supplied pantry. New ingredients work from their own traits.
const special={
 'Bread dough':'wrapper','Flour':'wrapper','Noodles':'strand','Pasta':'strand',
 'Rice':'grain','Oats':'grain crumble','Toasted oats':'crumble crunch','Suncake grain':'grain crumble',
 'Rehydration grain':'grain','Crater tubers':'root solid veg','Potatoes':'root solid veg',
 'Moonroot':'root solid veg fresh','Starcap mushrooms':'solid veg','Glowkelp':'solid veg fresh',
 'Carrots':'root solid veg fresh','Chicken':'solid protein','Beef':'solid protein',
 'Fish':'solid protein','Eggs':'binder','Tofu':'solid protein','Synth-protein':'solid protein',
 'Jerky':'solid cured','Dried fruit':'fruit crunch','Dried mushrooms':'veg cured','Broth concentrate':'season',
 'Hydroponic lettuce':'fresh','Spinach':'fresh veg','Onions':'fresh veg season','Garlic':'season',
 'Tomatoes':'veg fresh tang','Cabbage':'solid veg fresh','Bell peppers':'solid veg fresh',
 'Lemons':'citrus tang','Solar citrus':'citrus tang','Emberpepper':'season heat','Comet pepper':'season heat',
 'Mint':'aroma season','Frostmint':'aroma season','Cinnamon':'aroma','Vanilla':'aroma',
 'Black pepper':'season heat','Smoked paprika':'season heat','Rosemary':'season','Basil':'season aroma',
 'Milk':'milk drink','Yogurt':'cream tang','Cheese':'rich binder','Butter':'fat rich','Cooking oil':'fat',
 'Honey':'sweet','Chocolate':'sweet crunch','Brown sugar':'sweet','Astro-cocoa':'aroma',
 'Water':'broth drink','Sparkling water':'fizz','Vegetable broth':'broth'
};
function rolesFor(x){
 // Extended catalog entries declare their culinary roles rather than relying
 // on their broad display category; custom profiles retain the old trait logic.
 if(!x.custom&&Array.isArray(x.roles)&&x.roles.length)return x.roles.join(' ');
 if(!x.custom&&Object.hasOwn(special,x.name))return special[x.name];
 const sweet=x.flavor==='Sweet', liquid=x.texture==='Liquid',powder=x.texture==='Powdery';
 switch(x.category){
  case 'Proteins':return liquid||powder?'season':'solid protein';
  case 'Vegetables':return liquid?'broth':powder?'season':'solid veg fresh';
  case 'Fruits':return liquid?'drink':powder?'aroma':'fruit';
  case 'Grains & starches':return powder?'wrapper':'grain crumble';
  case 'Herbs & spices':return sweet?'aroma':x.flavor==='Herbal'?'aroma season':'season';
  case 'Dairy & alternatives':return liquid?'milk drink':sweet?'cream':'cream rich';
  case 'Sweeteners & desserts':return x.flavor==='Bitter'?'aroma':'sweet';
  case 'Liquids & broths':return sweet||x.flavor==='Sour'?'drink':x.flavor==='Mild'?'broth drink':'broth';
  case 'Preserved & ration':return sweet?'fruit crunch':liquid||powder?'season':'solid cured';
  default:
   if(sweet)return liquid?'drink sweet':powder?'aroma':'fruit';
   if(x.flavor==='Herbal')return 'aroma season';
   if(x.flavor==='Spicy'||powder)return 'season heat';
   if(liquid)return 'broth';
   return 'solid veg';
 }
}
const profile=x=>({...x,roles:rolesFor(x).split(' ')});
const fits=(x,role)=>role.split('|').some(r=>x.roles.includes(r));
// The first two slots give a technique its structure. The remaining slots
// suggest accompaniments in Quick Cook. Full Cooking uses only the supplied food.
const patterns={};
function pattern(id,method,title,category,slots,prep,cook,serve,touch){
 patterns[id]={id,method,title,category,slots:slots.split(' '),prep,cook,serve,touch};
}
pattern('stew','simmer','Stew','Comfort Food','solid broth veg|grain season',
 'Cut {a} into spoon-sized pieces and pour {b} into a deep pot.',
 'Simmer the pieces in the pot, crushing a few against the side to thicken the stew.',
 'Ladle into deep bowls.','Draw a spiral through the surface with the back of a spoon.');
pattern('soup','simmer','Noodle Soup','Street Food','strand broth veg|protein season|tang',
 'Separate the strands of {a} and set aside a cup of {b}.',
 'Simmer the strands in the remaining broth, then loosen each nest with the reserved cup.',
 'Lift the noodles into bowls before pouring the broth around them.','Coil a small nest of noodles above the broth.');
pattern('porridge','simmer','Orchard Porridge','Comfort Food','grain fruit milk|drink sweet|aroma',
 'Crack a few grains of {a} and crush half of the {b}.',
 'Simmer the grain with the crushed fruit and a splash of liquid. Fold in the remaining fruit at the end.',
 'Spoon into shallow bowls.','Trace a ripple of fruit across the top.');
pattern('steep','simmer','Infusion','Drink','drink fruit|citrus aroma sweet',
 'Measure {a} into a pitcher and press {b} to release its juice.',
 'Steep the fruit in the warm liquid, then strain it through a fine cloth.',
 'Pour into cups.','Tilt the pitcher for a thin, fragrant final pour.');
pattern('pasta','boil','Ribbon Bowl','Comfort Food','strand veg season rich|tang|fat',
 'Set out {a} and cut {b} into ribbons to match.',
 'Boil the strands in a pot, lift them out and toss with the ribbons and a spoonful of the cooking liquid.',
 'Twirl into bowls.','Curl a bright ribbon over each mound.');
pattern('mash','boil','Rough Mash','Field Meal','root veg rich|fat season',
 'Cube {a} and chop {b} into smaller pieces.',
 'Boil the cubes until they yield, drain and crush them around the chopped vegetables.',
 'Scoop into little mounds.','Rake ridges across each mound with a fork.');
pattern('dumpling','boil','Dumplings','Street Food','wrapper veg|protein season broth',
 'Roll {a} into thin wrappers and mince {b} for the centers.',
 'Pinch the wrappers around the filling. Boil the dumplings in small batches and lift them out with a slotted spoon.',
 'Arrange in overlapping rows.','Turn the pleated seams upward.');
pattern('skillet','pan','Skillet','Field Meal','solid veg fat season|tang',
 'Cut {a} into bite-sized pieces and slice {b} thinly.',
 'Pan-fry the pieces in a single layer. Toss in the slices for the last few turns.',
 'Slide onto warm plates.','Turn the crispest edges toward the table.');
pattern('hash','pan','Hash','Comfort Food','root protein|veg season binder|fat',
 'Grate {a} coarsely and chop {b} very fine.',
 'Press both into a skillet, fry to a crust, then break into ragged pieces and turn.',
 'Heap the hash on plates.','Save the lacy bits from the pan for the top.');
pattern('flat','pan','Stuffed Flatbread','Street Food','wrapper solid|veg season rich|fat',
 'Roll {a} into broad discs and finely chop {b} for the filling.',
 'Fold the discs around a thin layer of filling. Flatten gently and pan-fry each side until blistered.',
 'Cut into wedges.','Stack the wedges so the filling shows.');
pattern('cake','pan','Griddle Cakes','Dessert','wrapper fruit sweet milk|binder',
 'Whisk {a} into a smooth batter and slice {b} thinly.',
 'Spoon small rounds onto the griddle, press fruit into each and flip to caramelize the edges.',
 'Stack on small plates.','Face the richest patches of color upward.');
pattern('pie','bake','Hand Pies','Street Food','wrapper solid|veg season rich|binder',
 'Roll {a} into rounds and dice {b} for a savory filling.',
 'Fold each round over the filling, crimp the rim and cut a crescent vent. Bake seam-side up.',
 'Tuck the pies into paper sleeves.','Line up the crescent vents like phases of the moon.');
pattern('braid','bake','Braided Loaf','Feast','wrapper solid|veg rich season',
 'Stretch {a} into a rectangle. Chop {b} and mound it down the center.',
 'Cut strips along both sides and cross them over the filling in a braid. Bake on a flat tray.',
 'Slice across the braid.','Reassemble the slices in a gentle arc.');
pattern('tart','bake','Folded Tart','Dessert','wrapper fruit sweet aroma',
 'Shape {a} into a wide circle and cut {b} into small pieces.',
 'Fan the fruit over the center, pleat the border inward and bake until the juices glaze the rim.',
 'Cut into narrow slices.','Brush the rim with the last of the fruit juices.');
pattern('crumble','bake','Crumble','Dessert','fruit crumble sweet aroma|cream',
 'Fill a baking dish with {a} and rub {b} into coarse clusters.',
 'Scatter the clusters over the fruit and bake until the juices bubble up between the crumbs.',
 'Spoon into small bowls.','Perch a large golden cluster on each serving.');
pattern('bun','steam','Steamed Buns','Comfort Food','wrapper solid|veg season rich|tang',
 'Divide {a} into little rounds and mince {b} for the centers.',
 'Pleat each round closed around the filling and steam the buns above the water, leaving room to puff.',
 'Nestle the buns in a lined basket.','Turn the pinched tops into little flower buds.');
pattern('roll','steam','Spiral Rolls','Street Food','wrapper veg season rich',
 'Stretch {a} into a thin sheet and spread a fine layer of chopped {b} over it.',
 'Roll the sheet into a log, slice it into spirals and steam the slices flat in a basket.',
 'Place the spirals cut-side up.','Arrange the spirals in winding pairs.');
pattern('swirl','steam','Fruit Swirls','Dessert','wrapper fruit sweet aroma',
 'Stretch {a} into a sheet and spread a layer of crushed {b} across the middle.',
 'Fold both edges into the center and roll up tightly. Slice and steam the swirls in a lined basket.',
 'Serve a pair of swirls side by side.','Trace the curves with the last of the fruit juice.');
pattern('packet','steam','Steam Packs','Custom Ration','grain veg|protein broth season',
 'Divide {a} among individual pouches and finely slice {b} over the grain.',
 'Moisten the grain and fold the tops loosely. Steam until the grain fluffs up, then open each packet.',
 'Fold the sides down to make little bowls.','Fluff the centers and stamp the folds with the crew emblem.');
pattern('steamplate','steam','Steamer Basket','Field Meal','solid veg tang|season season|fat',
 'Cut {a} and {b} to fit the tiers of a steamer.',
 'Steam the firmer pieces on the lower tier and add the softer pieces above them for the last stretch.',
 'Bring the baskets to the table.','Lift the lids together for a little cloud of steam.');
pattern('skewers','grill','Skewers','Street Food','solid solid|veg season fat|tang',
 'Cut {a} and {b} into matching chunks and thread them in alternating colors.',
 'Grill over the grate, turning every skewer so each face catches the flame.',
 'Cross the skewers on a platter.','Align the char marks in a chevron.');
pattern('toast','grill','Hearth Flats','Field Meal','wrapper solid|veg rich|fat season',
 'Stretch {a} into ovals and cut {b} into strips.',
 'Grill the strips beside the flatbreads, then pile the strips onto the blistered bread.',
 'Fold into half moons.','Turn a dark blister into the eye of each moon.');
pattern('firefruit','grill','Caramelized Fruit','Dessert','fruit sweet citrus|aroma crunch|cream',
 'Arrange pieces of {a} in a grill basket and make a glaze from {b}.',
 'Grill the fruit over the coals and brush on the glaze during the last turn.',
 'Share from a wide platter.','Draw a fine thread of glaze over the fruit.');
pattern('roast','roast','Roast','Feast','solid veg|root fat|rich season',
 'Cut {a} into generous pieces and make a bed of {b} in a roasting dish.',
 'Roast the pieces over the vegetables, turning them through the pan juices as they brown.',
 'Bring out the roasting dish for carving.','Spoon the browned juices over the center.');
pattern('shingles','roast','Roasted Fans','Feast','root veg fat season|rich',
 'Cut {a} into thin slices, keeping the base joined. Shave {b} into slivers.',
 'Slip the slivers between the slices and roast until the fans open and the tips curl.',
 'Fan out across a platter.','Point the crispest tips skyward.');
pattern('smoked','smoke','Smoked Strips','Custom Ration','solid veg|cured season tang|fat',
 'Cut {a} into strips and spread {b} on a second rack.',
 'Smoke both racks in a covered chamber, trading their positions halfway through.',
 'Bundle the strips in travel wraps.','Tie the wraps with twine in the colors of the company.');
pattern('smokeloaf','smoke','Smoked Bread','Comfort Food','wrapper solid|veg season rich|fat',
 'Stretch {a} into a sheet and scatter finely chopped {b} over it.',
 'Roll into a loaf. Bake in a heated, covered smoking chamber so the smoke settles into the crust.',
 'Tear into thick pieces.','Open a fold at the table to release the smoky aroma.');
pattern('salad','cold','Market Salad','Field Meal','fresh fresh|fruit tang season|crunch',
 'Shave {a} into ribbons and break {b} into small pieces.',
 'Toss the prepared ribbons and pieces lightly in a chilled bowl, keeping the layers airy.',
 'Pile high on chilled plates.','Curl the longest ribbon into a rosette.');
pattern('parfait','cold','Parfait','Dessert','fruit cream crunch|crumble sweet|aroma',
 'Crush some of the {a} and whip {b} until smooth.',
 'Alternate chilled layers of cream, crushed fruit and whole pieces in clear glasses.',
 'Set the glasses on a tray.','Pull a spoon through one side to marble the layers.');
pattern('cooler','cold','Cooler','Drink','drink|fizz fruit|citrus aroma sweet',
 'Chill {a} in a pitcher and muddle {b} in the bottom of each cup.',
 'Pour the chilled liquid over the fruit and stir just enough to lift a ribbon of color.',
 'Pass the cups around.','Float a small curl of fruit on top.');
pattern('trail','cold','Trail Clusters','Trail Snack','crunch fruit sweet aroma|crumble',
 'Break {a} into small pieces and mash a little of the {b} to bind them.',
 'Press the ready-to-eat mixture into small clusters and chill until they hold together.',
 'Pack in individual paper folds.','Twist the ends into a recognizable shape.');
pattern('print','fabricate','Printed Cutlets','Feast','protein veg season fat|rich',
 'Load {a} into the primary feed and purée {b} for the second nozzle.',
 'Print the cutlets in alternating strands. Run the searing program along one face.',
 'Slice across the printed grain.','Expose the layers in a pattern of concentric rings.');
pattern('orbit','fabricate','Orbital Pearls','Dessert','fruit sweet aroma cream|drink',
 'Feed {a} into the core cartridge and blend {b} into the outer layer.',
 'Print tiny spheres around a liquid center and let the fabricator set the shells.',
 'Spoon the pearls into clear cups.','Arrange a miniature constellation on the surface.');
pattern('tiles','fabricate','Ration Tiles','Custom Ration','grain solid|veg season broth',
 'Mill {a} in the hopper and load {b} into the filling channel.',
 'Print thin layers of grain around the filling, then score the tiles into snap-off squares.',
 'Stack the tiles by watch.','Emboss the ship’s call sign on the top square.');

for(const [id,m] of Object.entries(culinary.methods))
 pattern('culinary-'+id,id,m.title,m.category,m.slots,m.prep,m.cook,m.serve,m.touch);
const allPatterns=Object.values(patterns);
const stylesFor=setting=>Object.keys(traditions).filter(id=>traditions[id][0]===setting);
const supplies=()=>pantry.getAll().map(profile);
function lookup(name){
 const x=pantry.findByName(name);
 if(x)return {...profile(x),name};
 // Free text need not exist in the pantry. Recognize common structural clues.
 const roles=/\b(dough|flour|pastry)\b/i.test(name)?'wrapper':
  /\b(rice|grain|oats)\b/i.test(name)?'grain':
  /\b(noodles?|pasta)\b/i.test(name)?'strand':
  /\b(stock|broth|water)\b/i.test(name)?'broth':
  /\b(spice|pepper|salt|herbs?)\b/i.test(name)?'season':
  /\b(fruit|berries|plums?|peaches)\b/i.test(name)?'fruit':
  /\b(mushrooms?|vegetables?|greens|roots?)\b/i.test(name)?'solid veg':'solid';
 return {name,roles:roles.split(' ')};
}
function stations(setting,method){
 return regions[setting].filter(s=>STATIONS[s].includes(method)&&
  (s!=='Field ration heater'||method==='cold'||window.KitchenCustomTechniques?.isCustom(method)));
}
// An explicitly selected cooking style allows a station from another
// setting while retaining the selected pantry region and tradition.
function methodStations(setting,method,allowCross=false){
 const nearby=stations(setting,method);
 return nearby.length||!allowCross?nearby:Object.keys(STATIONS).filter(s=>STATIONS[s].includes(method));
}
function methodsFor(setting,family){
 const selected=world.styles.includes(family)?family:null;
 return Object.keys(METHODS).filter(m=>window.KitchenCustomTechniques.active(m)&&
  (!selected||world.familyOf(m)===selected)&&(!Object.hasOwn(regions,setting)||methodStations(setting,m,!!selected).length));
}
function weighted(items,rand,weight){
 const values=items.map(weight);
 let n=rand(values.reduce((a,b)=>a+b,0));
 return items.find((x,i)=>(n-=values[i])<=0);
}
const flavors={
 Sweet:['Sour','Bitter','Herbal','Salty'],Sour:['Sweet','Savory','Umami'],
 Salty:['Sweet','Mild','Sour'],Bitter:['Sweet','Mild'],Spicy:['Mild','Sweet','Sour'],
 Umami:['Sour','Savory','Herbal'],Savory:['Umami','Herbal','Smoky'],
 Mild:['Spicy','Salty','Smoky'],Herbal:['Savory','Sweet','Sour'],Smoky:['Mild','Sweet','Savory']
};
const contrast=(a,b)=>flavors[a.flavor]?.includes(b.flavor)||flavors[b.flavor]?.includes(a.flavor);
const hard=x=>['Crisp','Crunchy','Firm','Chewy'].includes(x.texture);
function chooseIngredient(xs,parts,style,rand){
 const others=parts.filter(Boolean),bias=traditions[style][2].split(' ');
 return weighted(xs,rand,x=>2+(bias.includes(x.flavor)||bias.includes(x.texture)?2:0)+
  (others.some(y=>contrast(x,y))?3:0)+(others.some(y=>hard(x)!==hard(y))?2:0)+
  (x.setting===traditions[style][0]?2:0)+(x.custom?2:0));
}
const appropriate=(p,x,i)=>{
 if(!fits(x,p.slots[i]))return false;
 if(world.methods[p.method]?.solidOnly&&i===0&&x.texture==='Liquid')return false;
 if(p.method==='saltcrust'&&i===1&&x.flavor!=='Salty'&&!/salt/i.test(x.name))return false;
 if(['ferment','pickle','dehydrate'].includes(p.method)&&i<2&&!fits(x,'veg|fruit|tang'))return false;
 if(p.method==='cold'&&['Flour','Bread dough','Oats','Suncake grain'].includes(x.name))return false;
 if(p.method==='grill'&&x.name==='Dried mushrooms')return false;
 if(p.id==='cake'&&x.name==='Bread dough')return false;
 if(p.category==='Drink'&&['Milk','Dried fruit'].includes(x.name))return false;
 if(p.id==='trail'&&x.name==='Chocolate'&&i===0)return false;
 if(p.id==='salad'&&x.name==='Chocolate')return false;
 if(p.id==='parfait'&&x.name==='Dried fruit'&&i===0)return false;
 return true;
};
function optionsFor(p,parts,i,pool){
 return pool.filter(x=>!parts.some(y=>y&&key(y.name)===key(x.name))&&appropriate(p,x,i));
}
function drawParts(p,pool,anchor,style,wild,rand,inventory){
 const parts=[];
 const slots=p.slots.map((s,i)=>i).filter(i=>appropriate(p,anchor,i));
 // Try the featured ingredient in a structural role first. Fill scarce slots
 // before broad ones so a flexible vegetable can't use up the last root.
 const core=slots.filter(i=>i<2);
 parts[pick(core.length?core:slots,rand)]=anchor;
 const remaining=p.slots.map((_,i)=>i).filter(i=>!parts[i]);
 while(remaining.length){
  const choices=remaining.map(i=>({i,options:optionsFor(p,parts,i,pool)})).sort((a,b)=>a.options.length-b.options.length);
  const {i,options}=choices[0];
  if(!options.length)return null;
  parts[i]=chooseIngredient(options,parts,style,rand);
  remaining.splice(remaining.indexOf(i),1);
 }
 const sweet=p.category==='Dessert'||p.category==='Drink'||['trail','porridge'].includes(p.id);
 // Sometimes add a second accompaniment. Keep the last place for the finish.
 if(rand(3)===2){
  const role=sweet?'fruit|citrus':'veg|season';
  const options=pool.filter(x=>fits(x,role)&&!parts.some(y=>key(y.name)===key(x.name))&&
   (p.method!=='cold'||fits(x,'fresh|fruit|citrus'))&&(p.category!=='Drink'||x.name!=='Dried fruit'));
  if(options.length)parts.splice(2,0,chooseIngredient(options,parts,style,rand));
 }
 if(wild){
  const accents=inventory.filter(x=>x.setting!==traditions[style][0]&&
   !parts.some(y=>key(y.name)===key(x.name))&&fits(x,sweet?'heat|season':'sweet|aroma|fruit'));
  // Only use an accent across settings. The method and station must still work.
  const bold=accents.filter(x=>sweet?fits(x,'heat'):fits(x,'sweet|fruit'));
  if(accents.length)parts.push(pick(bold.length?bold:accents,rand));
 }
 return parts;
}
const titles={
 'Bread dough':'Bread','Flour':'Flour','Apples':'Apple','Tomatoes':'Tomato','Carrots':'Carrot',
 'Mushrooms':'Mushroom','Starcap mushrooms':'Starcap','Onions':'Onion','Potatoes':'Potato',
 'Crater tubers':'Crater Tuber','Bell peppers':'Bell Pepper','Peaches':'Peach','Strawberries':'Strawberry',
 'Cloudberries':'Cloudberry','Nebula berries':'Nebula Berry','Blueberries':'Blueberry','Lemons':'Lemon',
 'Gelatinous glowfruit':'Glowfruit','Noodles':'Noodle','Oats':'Oat','Toasted oats':'Toasted Oat',
 'Vegetable broth':'Garden','Suncake grain':'Suncake','Rehydration grain':'Trail Grain',
 'Hydroponic lettuce':'Garden Lettuce','Dried mushrooms':'Dried Mushroom'
};
function titleFor(x){
 return Object.hasOwn(titles,x.name)?titles[x.name]:x.name.replace(/(^|[ -])\p{L}/gu,s=>s.toUpperCase());
}
const freeTitles={...Object.fromEntries(Object.entries(culinary.methods).map(([id,m])=>[id,m.title])),simmer:'Pot',boil:'Boiled Bowl',pan:'Pan Fry',bake:'Bake',steam:'Steamed Plate',grill:'Grill',
 roast:'Roast',smoke:'Smokehouse Plate',cold:'Cold Plate',fabricate:'Synth Plate'};
function dishName(p,parts,featured,style,method){
 const show=parts.filter(x=>!fits(x,'wrapper|fat|broth|drink|milk|fizz|strand|binder')&&x.name!=='Broth concentrate');
 const first=(featured&&show.includes(featured)?featured:null)||show[0]||parts[0];
 const second=show.find(x=>x!==first);
 const title=p?.title||freeTitles[method]||window.KitchenCustomTechniques?.get(method)?.name||"Custom Dish";
 const a=titleFor(first),b=second?titleFor(second):'';
 const origin=traditions[style][1];
 const choices=[b&&a+' & '+b+' '+title,origin+' '+a+' '+title,a+' '+title,origin+' '+title];
 return choices.find(s=>s&&s.length<=90)||title.slice(0,90);
}

function list(xs){
 return xs.length<=2?xs.join(' and '):xs.slice(0,-1).join(', ')+', and '+xs.at(-1);
}
// Use the extra ingredients in the technique itself, including a player's
// additions to a familiar filling. Snapshot the cue for portable cookbooks.
function accompaniment(p,parts,wild){
 if(!p)return '';
 const sides=parts.slice(2,wild?-1:undefined);
 if(!sides.length)return '';
 const groups={};
 for(const x of sides){
  const role=fits(x,'fat')?'fat':fits(x,'broth|drink|milk')?'liquid':
   fits(x,'season|aroma|sweet|heat')?'accent':fits(x,'veg|solid|fruit|fresh|root')?'pieces':'other';
  (groups[role]??=[]).push(x.name);
 }
 const lines=[];
 const filling=['pie','braid','flat','bun','roll','dumpling','smokeloaf','swirl'].includes(p.id);
 const drink=p.category==='Drink';
 if(groups.pieces){
  const extra=list(groups.pieces);
  lines.push(filling?'Chop '+extra+' into the filling.':drink?'Crush '+extra+' into the fruit.':
   p.method==='cold'?'Cut '+extra+' into small pieces for the next layer.':'Cut '+extra+' to match the size of the other pieces.');
 }
 if(groups.liquid)lines.push((p.method==='boil'?'Use ':p.id==='packet'?'Moisten the grain with ':'Measure out ')+list(groups.liquid)+(p.method==='boil'?' for the pot.':'.'));
 if(groups.fat)lines.push((p.method==='pan'?'Coat the pan with ':p.method==='boil'?'After draining, toss with ':'Use a light coating of ')+list(groups.fat)+'.');
 if(groups.other)lines.push((filling?'Fold in ':p.method==='cold'?'Make a separate layer with ':'Work in ')+list(groups.other)+'.');
 if(groups.accent)lines.push((drink?'Flavor the pitcher with ':filling?'Season the filling with ':p.category==='Dessert'?'Add a touch of ':'Season with ')+list(groups.accent)+'.');
 return lines.join(' ');
}
function pairing(parts,p,wild){
 const expressive=parts.filter(x=>x.flavor&&!fits(x,'fat|wrapper|drink|milk|fizz|broth')&&x.name!=='Broth concentrate');
 const a=expressive.find(x=>x.flavor!=='Mild')||expressive[0]||parts.find(x=>x.flavor);
 if(!a)return 'The cook decides which flavor comes through first.';
 const possible=expressive.filter(x=>x!==a);
 const b=wild&&parts.at(-1)!==a?parts.at(-1):possible.find(x=>contrast(a,x)&&hard(a)!==hard(x))||
  possible.find(x=>contrast(a,x))||possible[0];
 if(!b)return 'Build around the '+a.flavor.toLowerCase()+' notes of '+a.name+'.';
 const notes={Sweet:'sweetness',Sour:'tang',Salty:'saltiness',Bitter:'bitterness',Spicy:'heat',Herbal:'herbal aroma',
  Umami:'umami',Savory:'savory depth',Mild:'mellow flavor',Smoky:'smoky finish'};
 if(a.flavor===b.flavor)return 'Layer '+a.name+' with '+b.name+' for a deeper '+a.flavor.toLowerCase()+' flavor.';
 const intro='Balance the '+notes[a.flavor]+' of '+a.name+' with the '+notes[b.flavor]+' of '+b.name+'.';
 if(p?.category==='Drink'||['simmer','fabricate'].includes(p?.method)||hard(a)===hard(b)||
  [a,b].some(x=>['Liquid','Powdery'].includes(x.texture)||fits(x,'season|tang|aroma|sweet|citrus')))return intro;
 const [firm,soft]=hard(a)?[a,b]:[b,a];
 return intro+' Keep some '+firm.name+' '+firm.texture.toLowerCase()+' against the '+soft.texture.toLowerCase()+' '+soft.name+'.';
}
const recent=[];
function compose(d,p,parts,style,pace,wild,featured){
 const name=dishName(p,parts,featured,style,d.method);
 const invention={pattern:p?.id||'free',style,pace,wild,parts:parts.map(x=>x.name),pairing:pairing(parts,p,wild),
  accompaniment:accompaniment(p,parts,wild),title:name};
 return window.KitchenCustomTechniques.attach({...d,name,category:p?.category||d.category,invention});
}
function generate({setting,item,previous,rand,wild=false,method:preferredMethod,tradition:preferredTradition,family:preferredFamily}){
 const inventory=supplies();
 const selectedStyle=Object.hasOwn(traditions,preferredTradition)?preferredTradition:null;
 const family=world.styles.includes(preferredFamily)?preferredFamily:null;
 const natural={Traditional:'Everyday',Magical:'Fantasy',Futuristic:'Sci-fi',Alien:'Sci-fi'};
 const chosen=item?.setting||(Object.hasOwn(regions,setting)?setting:traditions[selectedStyle]?.[0])||natural[family];
 const validMethod=Object.hasOwn(METHODS,preferredMethod)&&(!family||world.familyOf(preferredMethod)===family)?preferredMethod:null;
 const allowCross=!!family||!!(validMethod&&world.methods[validMethod]&&Object.hasOwn(regions,chosen));
 const availableRegions=Object.keys(regions).filter(r=>!validMethod||methodStations(r,validMethod,allowCross).length);
 const region=availableRegions.includes(chosen)?chosen:pick(availableRegions,rand);
 const chosenStyle=selectedStyle&&traditions[selectedStyle][0]===region?selectedStyle:null;
 const pool=inventory.filter(x=>x.setting==='Everyday'||x.setting===region);
 const featured=item?profile(item):null;
 const anchors=featured?[featured]:pool.filter(x=>x.setting===region);
 const candidates=allPatterns.filter(p=>(!validMethod||p.method===validMethod)&&(!family||world.familyOf(p.method)===family)&&methodStations(region,p.method,allowCross).length)
  .map(p=>({p,eligible:(validMethod&&!featured?pool:anchors).filter(x=>p.slots.some((_,i)=>appropriate(p,x,i)))}))
  .filter(row=>row.eligible.length);
 let result,signature;
 // Retry a small, bounded number of times. A serving change, a different
 // name, or a lucky d20 never counts as a different recipe for this check.
 for(let attempt=0;attempt<24;attempt++){
  if(!candidates.length)break;
  const {p,eligible}=pick(candidates,rand);
  const style=chosenStyle||pick(stylesFor(region),rand);
  const parts=drawParts(p,pool,pick(eligible,rand),style,wild,rand,inventory);
  if(!parts)continue;
  const method=p.method,equipment=pick(methodStations(region,method,allowCross),rand);
  const main=featured||(p.category==='Drink'?parts[1]:parts[0]);
  const order=[main,...parts.filter(x=>x!==main)];
  // Keep a featured main in front whenever it makes sense at this station.
  const base=order.find(x=>!window.KitchenStation.plan({method,equipment,base:x.name}).notes.length)||order[0];
  const d={base:base.name,extras:order.filter(x=>x!==base).map(x=>x.name),method,equipment,
   mood:p.category==='Feast'?'Celebration':pick(['Ordinary day','Feeding the crew','After a hard mission','First attempt'],rand),memory:''};
  result=compose(d,p,parts,style,rand(2)-1,wild,featured);
  signature=JSON.stringify([method,...namesOf(d).map(key).sort()]);
  if(result.name!==previous&&!recent.some(x=>x.signature===signature||x.name===result.name))break;
 }
 if(!result){
  // Even a pantry made entirely of unusual custom items can be featured.
  // A free-form technique lets the station supply the preparation cues.
  const method=validMethod||(family?pick(methodsFor(region,family),rand):'simmer'),custom=window.KitchenCustomTechniques.isCustom(method),freeform=custom||!!world.methods[method];
  const mains=anchors.filter(x=>fits(x,'solid|veg|fruit|grain|protein|broth'));
  const base=featured||pick(freeform&&mains.length?mains:anchors.length?anchors:pool,rand),style=chosenStyle||pick(stylesFor(region),rand);
  const parts=[base];
  if(freeform){
   // Free-form ingredients are creative suggestions, not claims that a
   // player's invented method is appropriate for a particular food.
   for(const role of ['veg|fruit|grain|protein','season|aroma|sweet|tang',...(wild?['broth|fat|grain|fresh']:[])]){
    const choices=pool.filter(x=>fits(x,role)&&!parts.some(y=>key(y.name)===key(x.name)));
    if(choices.length)parts.push(chooseIngredient(choices,parts,style,rand));
   }
  }
  if(freeform&&wild){
   const accents=inventory.filter(x=>x.setting!==region&&fits(x,'season|aroma|sweet|tang|fruit')&&!parts.some(y=>key(x.name)===key(y.name)));
   if(accents.length)parts.push(pick(accents,rand));
  }
  const d={base:base.name,extras:parts.slice(1).map(x=>x.name),method,equipment:pick(methodStations(region,method,allowCross),rand),
   category:'Comfort Food',mood:'First attempt',memory:''};
  result=compose(d,null,parts,style,rand(2)-1,freeform&&wild&&parts.length>=5,base);
  signature=JSON.stringify([d.method,...parts.map(x=>key(x.name)).sort()]);
 }
 if(chosenStyle)result.tradition=chosenStyle;
 recent.push({name:result.name,signature});
 if(recent.length>32)recent.shift();
 return result;
}
// Find an actual pair in the player's list. It can occur in either order,
// with a wrapper, broth or seasoning anywhere in the form.
function match(p,items){
 for(const a of items){
  if(!appropriate(p,a,0))continue;
  const b=items.find(x=>x!==a&&key(x.name)!==key(a.name)&&appropriate(p,x,1));
  if(b)return [a,b,...items.filter(x=>x!==a&&x!==b)];
 }
 return null;
}
function remix(d,rand){
 const items=namesOf(d).map(lookup);
 const region=items.find(x=>x.setting&&x.setting!=='Everyday')?.setting||
  world.stations[d.equipment]?.settings[0]||(['Ship galley','Station commissary','Food fabricator','Field ration heater'].includes(d.equipment)?'Sci-fi':
   d.equipment==='Tavern hearth'?'Fantasy':'Everyday');
 const pairs=allPatterns.filter(p=>p.method===d.method).map(p=>({p,parts:match(p,items)})).filter(x=>x.parts);
 // If the player supplies dough or flour, use it as the wrapper instead of
 // picking a generic skillet and treating it as a seasoning.
 const wrapped=pairs.filter(x=>x.p.slots[0]==='wrapper');
 const choices=wrapped.length?wrapped:pairs;
 const fresh=choices.filter(x=>x.p.id!==d.invention?.pattern);
 const {p,parts}=choices.length?pick(fresh.length?fresh:choices,rand):{p:null,parts:items};
 const styles=stylesFor(region).filter(s=>s!==d.invention?.style);
 const chosenStyle=Object.hasOwn(traditions,d.tradition)?d.tradition:null;
 const pace=d.invention?1-d.invention.pace:rand(2)-1;
 return compose({...d,directions:[]},p,parts,chosenStyle||pick(styles,rand),pace,false);
}
function compatibleStation(d){
 if(STATIONS[d.equipment]?.includes(d.method))return d.equipment;
 const region=namesOf(d).map(lookup).find(x=>x.setting&&x.setting!=='Everyday')?.setting||'Everyday';
 return stations(region,d.method)[0]||Object.keys(STATIONS).find(s=>STATIONS[s].includes(d.method));
}
function valid(d){
 const v=d?.invention;
 if(!v||typeof v!=='object'||!Array.isArray(d.extras)||!Object.hasOwn(METHODS,d.method)||typeof v.pattern!=='string'||
  (v.pattern!=='free'&&(!Object.hasOwn(patterns,v.pattern)||patterns[v.pattern].method!==d.method))||
  typeof v.style!=='string'||!Object.hasOwn(traditions,v.style)||![0,1].includes(v.pace)||
  typeof v.wild!=='boolean'||typeof v.pairing!=='string'||v.pairing.length>650||
  typeof v.accompaniment!=='string'||v.accompaniment.length>800||typeof v.title!=='string'||v.title.length>90||
  !Array.isArray(v.parts)||v.parts.length!==1+d.extras.length||
  v.parts.length<(v.wild?5:v.pattern==='free'?1:2)||v.parts.some(s=>typeof s!=='string'))return false;
 const actual=namesOf(d).sort();
 return v.parts.slice().sort().every((s,i)=>s===actual[i]);
}
function plan(d){
 if(!valid(d)){
  if(!Object.hasOwn(traditions,d?.tradition))return null;
  const t=traditions[d.tradition],steps=window.KitchenStation.plan(d).steps;
  steps[2]+=' '+t[3];
  return {summary:t[1]+' · '+t[0]+' · '+world.familyOf(d.method)+' cooking',description:t[3],steps};
 }
 const v=d.invention,p=patterns[v.pattern],tradition=traditions[v.style];
 const [a,b]=v.parts;
 const twist=v.wild?v.parts.at(-1):null;
 const heat=tempo[d.method]?.[v.pace]||"Adapt the technique to the ingredients and the cook’s story.";
 const summary=[tradition[1],tradition[0],world.familyOf(d.method)+' cooking',v.wild?'Experiment':''].filter(Boolean).join(' · ');
 const finish=twist?'Try a little '+twist+' on one serving first, then decide how far to take the contrast.':'';

 let steps;
 if(p){
  const quantity=d.servings===1?'one portion':(d.servings||2)+' portions';
  const powderWrapper=p.slots[0]==='wrapper'&&p.id!=='cake'&&(key(a)==='flour'||pantry.findByName(a)?.texture==='Powdery');
  const dough=powderWrapper?(key(a)==='flour'?'Mix the flour with a little water and knead it into a dough. ':'Prepare '+a+' as a pliable dough suitable for this technique. '):'';
  const prep=p.prep.replace(/\{([ab])\}/g,(_,k)=>k==='a'?(dough?'the dough':a):b);
  const first=d.equipment+' · '+dough+prep;
  const combine=first.length+v.accompaniment.length<800;
  steps=[first+(combine&&v.accompaniment?' '+v.accompaniment:''),(combine?'':v.accompaniment+' ')+p.cook+' '+heat,
   'Make '+quantity+'. '+p.serve+' '+tradition[3],
   p.touch+(finish?' '+finish:'')+' Roll the d6 for the final touch.'];
 }else{
  steps=window.KitchenStation.plan(d).steps;
  steps[1]+=' '+heat;
  steps[2]+=' '+tradition[3];
  if((window.KitchenCustomTechniques.isCustom(d.method)||world.methods[d.method])&&finish)steps[3]+=' '+finish;
 }
 return {summary,description:v.pairing,steps};
}
function discovery(d,roll){
 if(!valid(d)||![2,6].includes(roll))return '';
 const v=d.invention;
 const accent=v.wild?v.parts.at(-1):v.parts[1]||v.parts[0];
 if(roll===2){
  if(d.category==='Drink')return 'Happy accident! A ribbon of '+accent+' settles at the bottom of the cup. The last sip tastes like a second drink.';
  const surprises={simmer:'A stray spoonful thickens into a dipping sauce',boil:'A few broken pieces turn the cooking liquid silky',
   steam:'A fold catches a pocket of fragrant steam',bake:'A little overflow bakes into a lacy edge',
   pan:'A thin layer sticks to the pan and lifts off as a crisp',smoke:'A single fold traps a second, deeper wave of smoke',
   grill:'One charred corner tastes unexpectedly sweet',roast:'A few browned fragments make a crunchy topping',
   cold:'A chilled layer sets into a delicate ripple',fabricate:'A skipped print line leaves a tiny hollow that bursts at the first bite'};
  return 'Happy accident! '+(surprises[d.method]||'A small variation brings out an unexpected texture')+'. Try it again with '+accent+' next time.';
 }
 return 'Signature idea · '+(d.cook||'The cook')+' brings out '+accent+' in the final touch. The next guest asks for it by name.';
}
function swaps(d,index){
 const names=namesOf(d),source=lookup(names[index]);
 const p=valid(d)&&patterns[d.invention.pattern];
 const role=p?d.invention.parts.indexOf(source.name):-1;
 const twist=p&&d.invention.wild&&role===d.invention.parts.length-1;
 return supplies().filter(x=>!names.some(n=>key(n)===key(x.name))&&
  (role===0||role===1?appropriate(p,x,role):x.roles.some(r=>source.roles.includes(r)))&&
  (!twist||x.setting!==traditions[d.invention.style][0])&&
  (d.category!=='Drink'||!['Dried fruit','Milk'].includes(x.name))&&
  (index!==0||!window.KitchenStation.plan({...d,base:x.name}).notes.length)&&
  (d.method!=='cold'||!fits(x,'protein|wrapper'))&&
  (index===0||[...d.extras.slice(0,index-1),x.name,...d.extras.slice(index)].join(', ').length<=500))
  .map(x=>({...x,score:(x.flavor===source.flavor?4:0)+(x.texture===source.texture?3:0)+
   (x.setting===source.setting?1:0)+(x.category===source.category?2:0)+
   x.roles.filter(r=>source.roles.includes(r)&&r!=='solid').length*3}))
  .sort((a,b)=>b.score-a.score||a.name.localeCompare(b.name));
}
function substitute(d,index,name){
 const names=namesOf(d),before=names[index];
 if(!swaps(d,index).some(x=>x.name===name))return null;
 names[index]=name;
 const result={...d,base:names[0],extras:names.slice(1)};
 if(valid(d)){
  const v=d.invention,parts=v.parts.slice();
  parts[parts.indexOf(before)]=name;
  const items=parts.map(lookup),p=patterns[v.pattern];
  const oldTitle=titleFor({name:before}),newTitle=titleFor({name});
  const proposed=v.title.replace(oldTitle,()=>newTitle);
  const title=proposed.length<=90?proposed:dishName(p,items,null,v.style,d.method);
  result.invention={...v,parts,pairing:pairing(items,p,v.wild),accompaniment:accompaniment(p,items,v.wild),title};
  if(d.name===v.title)result.name=title;
 }
 return result;
}
window.KitchenInvention={traditions,stylesFor,methodsFor,ingredientProfile:lookup,generate,remix,compatibleStation,valid,plan,discovery,swaps,substitute};
})();
