/* Quick Cook menu. Each row pairs a dish with a suitable station and two
   possible garnishes. Ingredient names match the pantry's flavor profiles. */
(()=>{
'use strict';
const menus={
 Everyday:[
  ['Orchard Crumble','Dessert','Apples','Oats','Butter',['Cinnamon','Brown sugar'],'bake','Home kitchen'],
  ['Market Garden Noodles','Street Food','Noodles','Mushrooms','Garlic',['Bell peppers','Spinach'],'pan','Portable field stove'],
  ['The Ferryman’s Catch','Field Meal','Fish','Lemons','Cooking oil',['Black pepper','Garlic'],'grill','Outdoor campfire'],
  ['Hearthside Dumplings','Comfort Food','Bread dough','Cabbage','Mushrooms',['Garlic','Onions'],'steam','Inn or restaurant kitchen'],
  ['Old Mill Skillet','Field Meal','Potatoes','Onions','Eggs',['Smoked paprika','Black pepper'],'pan','Tavern hearth'],
  ['Supper at the Vineyard','Feast','Chicken','Rosemary','Potatoes',['Carrots','Lemons'],'roast','Home kitchen'],
  ['Sunday Garden Pasta','Comfort Food','Pasta','Tomatoes','Basil',['Garlic','Cheese'],'boil','Home kitchen'],
  ['Summer Porch Lemonade','Drink','Water','Lemons','Mint',['Strawberries','Honey'],'cold','Home kitchen']
 ],
 Fantasy:[
  ['Lantern Court Broth','Comfort Food','Starcap mushrooms','Vegetable broth','Noodles',['Emberpepper','Garlic'],'simmer','Tavern hearth'],
  ['Moonrise Roast','Feast','Moonroot','Rosemary','Butter',['Dwarven hearth salt','Garlic'],'roast','Tavern hearth'],
  ['Frostmint Orchard Fizz','Drink','sparkling water','Cloudberries','Frostmint',['Fairy sugar','Honey'],'cold','Inn or restaurant kitchen'],
  ['Ashwood Turnovers','Dessert','Bread dough','Phoenix plum','Butter',['Cinnamon','Fairy sugar'],'bake','Inn or restaurant kitchen'],
  ['Sunward Porridge','Comfort Food','Suncake grain','Milk','Honey',['Cloudberries','Phoenix plum'],'simmer','Outdoor campfire'],
  ['Forgekeeper’s Skewers','Street Food','Beef','Emberpepper','Onions',['Dwarven hearth salt','Bell peppers'],'grill','Tavern hearth'],
  ['Deepwood Provision Pack','Custom Ration','Jerky','Starcap mushrooms','Rosemary',['Dwarven hearth salt','Black pepper'],'smoke','Outdoor campfire'],
  ['High Pass Trail Mix','Trail Snack','Dried fruit','Cloudberries','toasted oats',['Honey','Chocolate'],'cold','Outdoor campfire']
 ],
 'Sci-fi':[
  ['Dock Nine Noodle Bowl','Street Food','Noodles','Glowkelp','Vegetable broth',['Comet pepper','Synth-protein'],'simmer','Ship galley'],
  ['Orbital Sunrise Parfait','Dessert','Nebula berries','Yogurt','Starlight syrup',['Gelatinous glowfruit','toasted oats'],'cold','Station commissary'],
  ['Midwatch Cocoa','Drink','Milk','Astro-cocoa','Starlight syrup',['Cinnamon','Vanilla'],'simmer','Ship galley'],
  ['Lander’s Skillet','Field Meal','Crater tubers','Onions','Cooking oil',['Quantum spice','Comet pepper'],'pan','Portable field stove'],
  ['First Contact Cutlets','Feast','Synth-protein','Comet pepper','Garlic',['Quantum spice','Smoked paprika'],'fabricate','Food fabricator'],
  ['Survey Team Hot Pack','Custom Ration','Rehydration grain','Broth concentrate','Dried mushrooms',['Glowkelp','Comet pepper'],'steam','Field ration heater'],
  ['Solar Flare Cooler','Drink','sparkling water','Solar citrus','Mint',['Starlight syrup','Nebula berries'],'cold','Ship galley'],
  ['Outpost Rice Parcels','Trail Snack','Rice','Glowkelp','Mushrooms',['Comet pepper','Garlic'],'steam','Station commissary']
 ]
};
const classics=Object.entries(menus).flatMap(([setting,rows])=>rows.map(([name])=>({name,setting})));
function classic({setting,previous,rand,dish}){
 const choices=Object.hasOwn(menus,setting)?menus[setting]:Object.values(menus).flat();
 const pick=xs=>xs[rand(xs.length)-1];
 const [name,category,base,a,b,variations,method,equipment]=choices.find(row=>row[0]===dish)||pick(choices.filter(row=>row[0]!==previous));
 return {name,category,base,extras:[a,b,pick(variations)],method,equipment,
  mood:category==='Feast'?'Celebration':pick(['Ordinary day','Feeding the crew','After a hard mission','First attempt']),
  memory:''};
}
function generate(options){
 if(options.dish)return classic(options);
 const d=window.KitchenInvention.generate(options);
 return options.layered?window.KitchenTechniques.expand(d,options.rand,{count:options.layerCount,mixStyles:options.mixStyles}):d;
}
window.KitchenMenu={generate,classic,classics};
})();
