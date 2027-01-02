/* Cosmic Commissary Kitchen: independent cooking-station logic, v0.6.
   Narrative prompts for TTRPG roleplay only, not food-safety recipes. */
(function(){
"use strict";
const culinary=window.KitchenCulinary.methods;
const world=window.KitchenWorldMethods;
const METHODS={
 simmer:"Simmer / steep",boil:"Boil",pan:"Fry / pan-fry",bake:"Bake",
 steam:"Steam / rehydrate",grill:"Grill / open flame",roast:"Roast",
 smoke:"Smoke / slow-smoke",cold:"Cold assemble",fabricate:"Fabricator / synth-cook",
 ...Object.fromEntries(Object.entries(culinary).map(([id,m])=>[id,m.label]))
};
const STATIONS={
 "Home kitchen":["simmer","boil","pan","bake","steam","grill","roast","cold"],
 "Inn or restaurant kitchen":["simmer","boil","pan","bake","steam","grill","roast","smoke","cold"],
 "Tavern hearth":["simmer","boil","pan","grill","roast","smoke","cold"],
 "Outdoor campfire":["simmer","boil","pan","grill","roast","smoke","cold"],
 "Portable field stove":["simmer","boil","pan","steam","cold"],
 "Ship galley":["simmer","boil","pan","bake","steam","roast","cold"],
 "Station commissary":["simmer","boil","pan","bake","steam","grill","roast","smoke","cold"],
 "Field ration heater":["simmer","steam","cold"],
 "Food fabricator":["fabricate","cold"]
};
// Specialist appliances are available in equipped kitchens, not ration heaters.
for(const [station,available] of Object.entries(STATIONS)){
 const groups=station==='Home kitchen'||station==='Inn or restaurant kitchen'||station==='Station commissary'||station==='Ship galley'?['pan','pot','covered','oven','special']:
  station==='Tavern hearth'||station==='Outdoor campfire'?['pan','pot','covered']:
  station==='Portable field stove'?['pan','pot']:[];
 for(const [id,m] of Object.entries(culinary))if(groups.includes(m.group))available.push(id);
}
// Each fictional station has explicitly supported methods. No magic or
// technology is implied merely by a campaign's ingredient setting.
for(const [name,def] of Object.entries(world.stations))STATIONS[name]=def.base.slice();
for(const [id,def] of Object.entries(world.methods))for(const name of def.locations)
 if(!STATIONS[name].includes(id))STATIONS[name].push(id);
const PLACES={
 ...Object.fromEntries(Object.entries(world.stations).map(([name,def])=>[name,def.place])),
 "Home kitchen":"in the home kitchen","Inn or restaurant kitchen":"in the restaurant kitchen",
 "Tavern hearth":"at the tavern hearth","Outdoor campfire":"beside the campfire",
 "Portable field stove":"at the field stove","Ship galley":"in the ship galley",
 "Station commissary":"in the station commissary","Field ration heater":"beside the ration heater",
 "Food fabricator":"at the food fabricator"
};
function profile(d){
 const base=String(d.base||"").toLowerCase();
 // Ingredient takes priority; a renamed dish must not retain the old recipe's food type.
 function recognize(value){
  if(/\b(soup|stew|broth|chowder|tea|coffee|juice|smoothie|drink|infusion|syrup|cocoa|lemonade|punch)\b/.test(value))return "liquid";
  if(/\b(dough|batter|bread|bun|buns|muffin|cake|pastry|biscuit|cookie|flatbread|crust|pancake|brownie|rolls)\b/.test(value))return "dough";
  if(/\b(salad|sandwich|wrap|charcuterie)\b/.test(value))return "assemble";
  if(/\b(rice|noodle|noodles|pasta|grain|grains|lentil|lentils|oats|couscous|rehydration|dehydrated)\b/.test(value))return "grain";
  if(/\b(steak|chicken|beef|pork|fish|shrimp|meat|protein|skewer|skewers|sausage|tofu|egg|eggs)\b/.test(value))return "protein";
  if(/\b(potato|potatoes|vegetable|vegetables|carrot|carrots|pepper|peppers|mushroom|mushrooms|onion|tomato|greens|squash|broccoli|beans|herbs)\b/.test(value))return "vegetable";
  if(/\b(fruit|berries|berry|apple|citrus|orange|peach|strawberry|melon|mango)\b/.test(value))return "fruit";
  return null;
 }
 const entry=window.KitchenPantry?.findByName?.(d.base);
 // For the expanded catalog, a curated role is more reliable than a name
 // containing a misleading keyword (e.g. a fruit called starfoam pulp).
 if(entry?.roles?.length){
  const r=new Set(entry.roles);
  if(entry.texture==='Liquid'&&(r.has('drink')||r.has('broth')||r.has('milk')||r.has('fat')||r.has('fizz')))return "liquid";
  if(r.has('wrapper'))return "dough";
  if(r.has('grain')||r.has('strand'))return "grain";
  if(r.has('protein'))return "protein";
  if(r.has('veg')||r.has('root'))return "vegetable";
  if(r.has('fruit'))return "fruit";
  if(r.has('crunch')||r.has('crumble'))return "assemble";
  return "general";
 }
 const recognized=recognize(base);
 if(recognized)return recognized;
 if(entry){
  const categoryMap={"Proteins":"protein","Vegetables":"vegetable","Fruits":"fruit","Grains & starches":"grain","Liquids & broths":"liquid"};
  if(categoryMap[entry.category])return categoryMap[entry.category];
  if(entry.texture==="Liquid")return "liquid";
  if(entry.category==="Fantasy & alien"&&entry.texture==="Juicy"&&entry.flavor==="Sweet")return "fruit";
 }
 // A seasoning in the title (like broth concentrate) must not classify
 // an unrelated main ingredient as a liquid in an invented recipe.
 if(window.KitchenInvention?.valid(d))return "general";
 return recognize(String(d.name||"").toLowerCase()+" "+String(d.category||"").toLowerCase())||"general";
}
function plan(d){
 const p=profile(d),b=d.base||"the main ingredient",name=d.name||"the meal";
 const method=Object.hasOwn(METHODS,d.method)?d.method:"simmer";
 const at=Object.hasOwn(PLACES,d.equipment)?PLACES[d.equipment]:"at the cooking station";
 const sides=Array.isArray(d.extras)&&d.extras.length?d.extras.join(", "):"available seasonings";
 const qty=Math.max(1,Math.min(20,Math.floor(Number(d.servings)||1)));
 const notes=[];
 if(culinary[method]&&p==="liquid"&&(["saute","stirfry","deepfry","griddle","broil","toast","dehydrate","confit"].includes(method)||world.methods[method]?.solidOnly))
  notes.push("Ingredient note: work with suitable solid components rather than applying this technique directly to liquid.");

 if(p==="liquid"&&["pan","grill","roast","smoke"].includes(method)){
  const advice={pan:"Use a deep pan to warm or reduce a liquid rather than attempting to fry a bowl of soup.",
   grill:"Grill suitable solid ingredients separately, then add them to the liquid.",
   roast:"Roast the solid components before combining them with the liquid.",
   smoke:"Smoke the solid aromatics or other ingredients before adding them to the liquid."};
  notes.push("Ingredient note: this is a liquid-based dish. "+advice[method]);
 }
 // The generated steps already shape dumplings and specify a heated smoking chamber.
 const pattern=window.KitchenInvention?.valid(d)?d.invention.pattern:null;
 if(p==="dough"&&method==="boil"&&pattern!=="dumpling")notes.push("Ingredient note: boil small formed dough portions, such as dumplings, not an entire bowl of batter.");
 if(p==="dough"&&method==="smoke"&&pattern!=="smokeloaf")notes.push("Ingredient note: a dough mixture needs a heated covered smoker or baking chamber, not just cold smoke.");
 if(p==="protein"&&method==="cold")notes.push("Ingredient note: for cold assembly, use protein that is already prepared and ready to eat.");
 if(Object.hasOwn(STATIONS,d.equipment)&&!STATIONS[d.equipment].includes(method)){
  const advice=d.equipment==="Field ration heater"?"This works best for warming and rehydrating; another appliance is needed.":
   d.equipment==="Food fabricator"?"Use its fabricator program or choose an equipped kitchen.":
   method==="smoke"?"A suitable closed smoking setup is needed.":
   ["bake","roast"].includes(method)?"Use an oven or enclosed heating vessel.":
   method==="grill"?"A grill or suitable grate is needed.":"Additional cooking equipment is needed.";
  notes.push("Equipment note: "+d.equipment+" is not normally equipped to "+(METHODS[method]||method).toLowerCase()+". "+advice);
 }
 const prep={
  liquid:"Measure the liquid ingredients; keep any garnish separate.",
  dough:"Measure and shape the mixture into portions that suit the method.",
  assemble:"Lay out the ready-to-eat components without mixing them yet.",
  grain:"Measure the grains and prepare a suitable liquid if needed.",
  protein:"Prepare the main ingredient and its aromatics separately.",
  vegetable:"Clean, trim, and cut the produce for even handling.",
  fruit:"Clean and prepare the fruit; save delicate pieces for garnish.",
  general:"Arrange ingredients so each can be handled in turn."
 }[p];
 const step1="Set out "+b+" and "+sides+" "+at+". "+prep+" Plan enough for "+qty+" "+(qty===1?"person":"people")+".";
 let action;
 switch(method){
  case "simmer":
   action=p==="liquid"?"Warm "+b+" gently in a pot "+at+"; let "+sides+" steep or simmer into the flavor.":
    p==="dough"?"If "+b+" can hold a shape, simmer small portions of it in a pot "+at+"; otherwise consider steaming or baking.":
    "Add "+b+" to a pot with liquid "+at+". Simmer and stir in "+sides+" as the aroma develops.";break;
  case "boil":
   action=p==="liquid"?"Bring "+b+" to a controlled boil in a pot "+at+", adjust the heat, and add "+sides+".":
    p==="dough"?"Shape "+b+" into little dumplings and boil them in a pot "+at+"; finish with "+sides+".":
    "Bring a pot of liquid to a boil "+at+". Cook "+b+" in portions, then drain or save the cooking liquid and add "+sides+".";break;
  case "pan":
   action=p==="liquid"?"Use a deep pan "+at+" to warm and reduce "+b+" with "+sides+"; this is reduction, not frying soup.":
    p==="dough"?"Shape "+b+" into small flat cakes and pan-fry them "+at+"; turn carefully and add "+sides+".":
    "Heat a pan "+at+", fry "+b+" in manageable batches, turn or stir while browning, and add "+sides+".";break;
  case "bake":
   action=p==="liquid"?"Put "+b+" in a suitable covered oven-safe vessel "+at+" and bake it as a contained dish with "+sides+".":
    p==="dough"?"Spread or shape "+b+" in a baking pan "+at+". Bake until a crust develops, then finish with "+sides+".":
    "Arrange "+b+" with "+sides+" in a baking dish "+at+". Use enclosed heat to develop the texture.";break;
  case "steam":
   action=p==="liquid"?"Warm the container of "+b+" with steam "+at+" without diluting it; add "+sides+" afterward.":
    p==="dough"?"Shape "+b+" into buns or portions, steam them above hot water "+at+", and let them puff before adding "+sides+".":
    "Place "+b+" above steaming liquid "+at+". Steam or rehydrate it, then fold in "+sides+".";break;
  case "grill":
   action=p==="liquid"?"Grill suitable solid ingredients from "+sides+" separately "+at+", then add them to "+b+" in its vessel.":
    p==="dough"?"Shape "+b+" into sturdy flatbreads, grill them "+at+", then finish with "+sides+".":
    "Lay "+b+" on a grate "+at+". Turn it for grill marks and aroma, then finish with "+sides+".";break;
  case "roast":
   action=p==="liquid"?"Roast solid ingredients from "+sides+" "+at+", then fold them into "+b+" in a separate vessel.":
    "Spread "+b+" in a roasting vessel "+at+". Use surrounding dry heat for browning and add "+sides+" as appropriate.";break;
  case "smoke":
   action=p==="liquid"?"Smoke solid aromatics from "+sides+" in a covered smoker "+at+", then infuse "+b+" with them.":
    p==="dough"?"Place shaped "+b+" in a heated smoking/baking chamber "+at+"; the heat sets the dough and the smoke adds aroma.":
    "Arrange "+b+" on a covered rack "+at+". Let smoke scent the ingredients, then finish with "+sides+".";break;
  case "cold":
   action=p==="liquid"?"Chill or combine "+b+" with "+sides+" in cups or a bowl "+at+". No heat is needed.":
    p==="protein"?"Assemble already prepared, ready-to-eat "+b+" with "+sides+" "+at+"; focus on texture and presentation.":
    "Layer, fold, mix, or press "+b+" together with "+sides+" "+at+" without using heat.";break;
  case "fabricate":
   action="Load "+b+" and "+sides+" into the fictional food device "+at+". Choose the texture program and inspect the result.";break;
  default:action=window.KitchenCustomTechniques?.isCustom(method)?window.KitchenCustomTechniques.describe(method,b+" with "+sides)+" Work "+at+".":culinary[method]?culinary[method].cue.replace("{thing}",b+" with "+sides)+" Work "+at+".":"Prepare "+b+" with "+sides+" "+at+" using the chosen equipment.";
 }
 const drink=d.category==="Drink";
 const vessel=drink?"cups or bottles":p==="liquid"?"bowls or sealed containers":
  p==="dough"?"plates, baskets, or travel wrappers":"plates, bowls, or ration packs";
 const step3=qty===1?
  (drink?"Pour one serving of "+name+" into a cup or bottle.":"Set out one portion of "+name+" in a "+(p==="liquid"?"bowl or sealed container.":"suitable dish or travel wrapper.")):
  "Divide "+name+" into "+qty+" portions. "+(drink?"Pour":"Arrange")+" them in "+vessel+" and decide who gets served first.";
 const touch=drink||p==="liquid"?"an aromatic garnish or a careful pour":p==="dough"?"a glaze, dusting, or crust detail":
  p==="fruit"?"a glossy finish or fresh garnish":p==="vegetable"?"a sprinkle of herbs or a drizzle":"a last pinch, garnish, or personal flourish";
 const step4=(d.cook||"The cook")+" chooses "+touch+" for "+name+". Roll the d6 to see how that final touch goes.";
 return {profile:p,label:METHODS[method]||METHODS.simmer,notes,steps:[step1,action,step3,step4]};
}
window.KitchenStation={version:"0.20",METHODS,STATIONS,profile,plan};
})();
