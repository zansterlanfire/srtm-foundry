/* Expanded culinary catalog. All timings and directions are story prompts,
   not real-world food preparation, preservation or safety instructions. */
(()=>{
'use strict';
const methods={};
// id, label, short label, fictional minutes, equipment group, role-based pattern,
// narrative technique cue, preparation, cook, serve, finish
function add(id,label,short,minutes,group,title,category,slots,cue,prep,cook,serve,touch){
 methods[id]={label,short,minutes,group,title,category,slots,cue,prep,cook,serve,touch,
  pace:['Keep the technique brisk and preserve distinct textures.','Take a more deliberate approach and let the flavors develop.']};
}
add('saute','Sauté','Sauté',15,'pan','Sauté','Street Food','veg veg fat season',
 'Sauté suitable pieces of {thing} in a pan, building an aromatic coating.',
 'Prepare bite-sized pieces of {a} and {b}.','Sauté the prepared produce with a little suitable fat and the aromatics.','Spoon onto warm plates.','Scatter a contrasting fresh garnish.');
add('stirfry','Stir-fry','Stir-fry',15,'pan','Stir-fry','Street Food','solid veg fat season|tang',
 'Work {thing} in small batches in a wok or deep pan, tossing for contrast.',
 'Prepare {a} and {b} separately for the wok.','Stir-fry in manageable batches; toss with the other ingredients.','Arrange the contrasting bites on a platter.','Finish with a bright aromatic accent.');
add('deepfry','Deep-fry','Deep-fry',20,'special','Fritter','Street Food','solid wrapper fat season',
 'Use a suitable fryer for prepared solid portions of {thing}, creating a crisp coating.',
 'Shape small portions of {a} and prepare {b} as an appropriate coating.','For the story, use an equipped fryer to cook the coated portions; drain before serving.','Arrange the crisp pieces in a basket.','Offer a contrasting dip or seasoning.');
add('braise','Braise','Braise',100,'covered','Braise','Comfort Food','solid broth veg season',
 'Braise {thing} in a covered vessel with a little flavorful liquid.',
 'Arrange {a} in a covered vessel and reserve {b} for its braising liquid.','Brown the suitable solid components, then braise in the covered vessel.','Serve with a spoonful of braising sauce.','Finish with a bright garnish.');
add('poach','Poach','Poach',25,'pot','Poached Plate','Comfort Food','solid broth veg|season tang',
 'Gently poach suitable portions of {thing} in an aromatic liquid.',
 'Prepare portions of {a} and an aromatic bath with {b}.','Poach gently in the fragrant liquid; reserve the liquid as appropriate.','Lift into shallow bowls.','Spoon over a fragrant finish.');
add('blanch','Blanch / refresh','Blanch',10,'pot','Garden Plate','Field Meal','veg fresh season|tang fat',
 'Briefly blanch suitable vegetables from {thing}, then refresh for the next step.',
 'Trim {a} and set aside the fresh {b}.','Blanch suitable produce and refresh it, then fold together the prepared components.','Present the colorful vegetables on a plate.','Add a fresh dressing.');
add('pressure','Pressure cook','Pressure cook',45,'special','Pressure Pot','Comfort Food','solid broth veg|grain season',
 'Use an appropriate pressure-cooking appliance for {thing}, following the equipment in the story.',
 'Prepare {a} and the liquid {b} for a pressure-cooking vessel.','Use the kitchen’s pressure-cooker program and open only when the story’s appliance indicates it is safe.','Ladle the finished meal into bowls.','Finish with a contrasting garnish.');
add('slowcook','Slow cook','Slow cook',360,'covered','Slow Pot','Comfort Food','solid broth root|veg season',
 'Let {thing} develop slowly in a suitable covered cooking vessel.',
 'Arrange {a} and {b} in a covered cooking vessel.','Let the meal develop over an extended in-world cooking session.','Serve in generous bowls.','Reserve a little sauce for the table.');
add('griddle','Griddle','Griddle',20,'pan','Griddle Cakes','Trail Snack','wrapper|grain veg|fruit fat season',
 'Shape suitable portions of {thing} and cook them on a flat griddle.',
 'Prepare {a} as a workable batter or dough and prepare {b} as the filling.','Cook portions on a flat griddle and turn to develop both surfaces.','Stack or fold the finished portions.','Offer a fragrant topping.');
add('broil','Broil / overhead grill','Broil',15,'oven','Broiled Plate','Feast','solid veg fat season',
 'Expose suitable solid portions of {thing} to controlled overhead heat for surface browning.',
 'Arrange {a} and {b} in a vessel suited to overhead heat.','Broil the prepared portions with overhead heat, monitoring the browning in the scene.','Present the browned side upward.','Give the surface a fragrant finish.');
add('toast','Toast','Toast',10,'pan','Toasted Bites','Trail Snack','grain|wrapper|crunch rich|fruit fat season|sweet',
 'Toast suitable dry or prepared components of {thing} to bring out their aroma.',
 'Prepare {a} as suitable small pieces and reserve {b} for topping.','Toast the suitable pieces and combine with the prepared topping.','Arrange on a small serving board.','Sprinkle a contrasting accent.');
add('dehydrate','Dehydrate / dry','Dry',480,'special','Dried Provisions','Custom Ration','fruit|veg fruit|veg season|sweet tang',
 'Use an established drying process for suitable produce from {thing}; describe the in-world result.',
 'Prepare suitable produce from {a} and {b} for the kitchen’s drying process.','Use the setting’s established drying equipment and assess the fictional texture; no real preservation schedule is implied.','Arrange the finished dried pieces in a ration portion.','Choose a finishing accent for the ration.');
add('churn','Churn / freeze','Churn',60,'special','Frozen Cream','Dessert','cream|milk fruit sweet aroma|sweet',
 'Churn suitable creamy components of {thing} in a cold dessert appliance.',
 'Prepare the creamy base {a} and the fruit {b}.','Churn the prepared creamy mixture in a cold dessert appliance.','Scoop into chilled serving dishes.','Decorate with a little fruit or aroma.');
add('ferment','Ferment','Ferment',2880,'special','Cultured Produce','Custom Ration','veg fruit|veg|tang season tang',
 'Use a known suitable, established fermentation process for {thing} as a fictional time skip.',
 'Select produce from {a} and {b} for the setting’s established fermentation process.','Narrate the culture developing in a suitable vessel, using the kitchen’s established safe process in the story.','Serve the finished prepared culture as part of a meal.','Describe the aroma and tang.');
add('pickle','Pickle','Pickle',720,'special','Pickled Garden','Custom Ration','veg fruit|veg tang season',
 'Use a known suitable pickling process for prepared produce from {thing}; treat preservation as an in-world event.',
 'Prepare suitable produce from {a} and {b} for a known pickling process.','Narrate the produce taking on the character of its prepared pickling mixture.','Present the prepared pickles as a side or ration component.','Choose a contrasting garnish.');
add('reduce','Reduce / concentrate','Reduce',35,'pot','Reduction','Comfort Food','broth|drink fruit|veg season|sweet tang',
 'Reduce a suitable liquid from {thing} in a vessel, concentrating its flavor.',
 'Reserve {a} as the liquid base and prepare {b} for flavor.','Reduce the liquid with the aromatics to develop a concentrated sauce.','Spoon the sauce into a serving vessel.','Add a final fragrant accent.');
add('sousvide','Sous vide','Sous vide',120,'special','Water-bath Plate','Feast','solid veg fat season',
 'Use the kitchen’s controlled water-bath appliance for prepared portions of {thing}.',
 'Prepare portions of {a} and {b} for the kitchen’s water-bath equipment.','Narrate the controlled water-bath program using an established suitable process, then arrange the prepared portions.','Serve the portions on warm plates.','Add a contrasting finish.');
add('confit','Confit','Confit',150,'covered','Confit','Feast','solid fat veg season',
 'Confit suitable prepared portions of {thing} in a fat-based cooking medium.',
 'Arrange {a} with the suitable cooking fat {b} and aromatics.','Narrate the slow fat-based cooking process in an equipped kitchen.','Serve the prepared portions with their aromatic finish.','Add a bright contrast to the rich dish.');
const traditions={
 farmhouse:['Everyday','Farmhouse table','Savory Mild Tender Soft','Pass the serving dish around the table, family style.'],
 caravan:['Everyday','Caravan roadside','Spicy Smoky Firm Chewy','Wrap a share for the next stretch of the journey.'],
 harbor:['Everyday','Harbor kitchen','Salty Sour Flaky Juicy','Set a small dish of bright garnish beside the meal.'],
 mountain:['Everyday','Mountain lodge','Smoky Savory Firm Creamy','Serve from a communal pot beside the hearth.'],
 orchard:['Everyday','Orchard harvest','Sweet Sour Juicy Crisp','Offer the first portion to the gatherers.'],
 tea:['Everyday','Tea-house table','Herbal Mild Soft Tender','Offer small portions in an unhurried sequence.'],
 street:['Everyday','Street-food quarter','Spicy Umami Crunchy Crisp','Serve in a convenient hand-held portion where possible.'],
 bakery:['Everyday','Village bakehouse','Sweet Savory Crunchy Soft','Share the first warm portion among the kitchen crew.'],
 festival:['Everyday','Festival feast','Sweet Spicy Creamy Juicy','Arrange a few colorful garnishes for the celebration.'],
 rootcellar:['Fantasy','Rootcellar guild','Savory Sour Firm Crunchy','Label each portion with the pantry guild’s harvest mark.'],
 halfling:['Fantasy','Smallfolk supper','Sweet Savory Soft Creamy','Leave a second helping ready for an unexpected visitor.'],
 skyisle:['Fantasy','Sky-island kitchen','Herbal Sour Crisp Juicy','Present the portions on a tray decorated with cloud motifs.'],
 desert:['Fantasy','Sunroad oasis','Spicy Sweet Chewy Tender','Share a prepared drink or garnish with the travelers.'],
 forest:['Fantasy','Forest wayfarers','Herbal Umami Crunchy Firm','Set a little portion aside for the next friendly traveler.'],
 icehall:['Fantasy','Glacier hall','Smoky Salty Firm Creamy','Pass each serving around the fire before the feast begins.'],
 temple:['Fantasy','Sanctuary kitchen','Mild Herbal Soft Tender','Offer the meal in silence before inviting guests to share it.'],
 riverfolk:['Fantasy','Riverfolk flotilla','Salty Sour Flaky Juicy','Serve in sturdy bowls tied with a colored ribbon.'],
 guild:['Fantasy','Adventurers’ guild','Savory Spicy Chewy Crisp','Name the meal for the quest that brought everyone together.'],
 habitat:['Sci-fi','Habitat communal mess','Mild Savory Soft Tender','Label the shared portions for different shifts.'],
 asteroid:['Sci-fi','Asteroid mining camp','Smoky Salty Chewy Firm','Pack a portion for the next crew at the worksite.'],
 generation:['Sci-fi','Generation-ship heritage','Herbal Savory Creamy Soft','Record the cook’s recipe in the ship’s family archive.'],
 lab:['Sci-fi','Research outpost','Sour Umami Crisp Gelatinous','Mark each serving with a colorful flavor profile.'],
 lunar:['Sci-fi','Lunar colony cantina','Spicy Salty Crunchy Firm','Serve on a secured tray for the galley’s gravity setting.'],
 diplomatic:['Sci-fi','First-contact banquet','Sweet Herbal Juicy Tender','Invite each guest to describe their preferred flavor.'],
 recycler:['Sci-fi','Closed-loop galley','Umami Savory Soft Chewy','Record the reusable ingredients for tomorrow’s galley.'],
 solar:['Sci-fi','Solar-sail kitchen','Smoky Sweet Crisp Juicy','Share the portions as the sail catches the next sunrise.'],
 frontier:['Sci-fi','Frontier settlement','Spicy Savory Firm Crunchy','Set a spare ration aside for the next arrival.']
};
window.KitchenCulinary={methods,traditions};
})();
