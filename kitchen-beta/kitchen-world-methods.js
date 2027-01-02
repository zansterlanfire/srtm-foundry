/* World-spanning narrative techniques. Fictional methods are worldbuilding
   prompts, never real-world equipment instructions or automatic game effects. */
(()=>{
'use strict';
const styles=['Traditional','Magical','Futuristic','Alien'];
const methods={};
const stations={
 'Stone and clay oven':{settings:['Everyday','Fantasy'],place:'at the stone and clay oven',base:['bake','roast','grill','cold','toast']},
 'Earthen cooking pit':{settings:['Everyday','Fantasy'],place:'beside the earthen cooking pit',base:['grill','roast','smoke','cold']},
 'Runic hearth':{settings:['Fantasy'],place:'at the runic hearth',base:['simmer','bake','steam','roast','cold']},
 'Enchanted preparation bench':{settings:['Fantasy'],place:'at the enchanted preparation bench',base:['cold','simmer','churn','reduce']},
 'Precision galley':{settings:['Sci-fi'],place:'in the precision galley',base:['pan','boil','steam','roast','cold','fabricate','pressure','sousvide']},
 'Molecular food laboratory':{settings:['Sci-fi'],place:'in the molecular food laboratory',base:['cold','fabricate','simmer','churn','reduce']},
 'Xenocuisine chamber':{settings:['Sci-fi'],place:'in the xenocuisine chamber',base:['fabricate','cold','steam']},
 'Symbiotic preparation station':{settings:['Sci-fi'],place:'at the symbiotic preparation station',base:['cold','simmer']}
};
const pace={
 Traditional:['Work in small portions and maintain the rhythm of the traditional technique.','Let the slower preparation bring out the character of the ingredients.'],
 Magical:['Describe a brief, controlled working, keeping each flavor distinct.','Describe a slower working in which the imaginary effects settle gradually.'],
 Futuristic:['Use a short precision cycle suited to the scene.','Let the fictional appliance run a more deliberate texture cycle.'],
 Alien:['Let the alien process make a brief, distinct transformation.','Describe the unfamiliar process gradually settling into the final texture.']
};
function add(id,family,label,short,minutes,locations,title,category,slots,cue,prep,cook,serve,touch,solidOnly=false){
 methods[id]={family,label,short,minutes,locations,title,category,slots,cue,prep,cook,serve,touch,solidOnly,pace:pace[family]};
}
// Traditional equipment and techniques, framed as broad culinary processes
// rather than representations of any specific living cultural tradition.
add('stonebake','Traditional','Hot-stone baking','Stone-bake',35,['Stone and clay oven','Outdoor campfire','Tavern hearth'],'Stone-baked Flatbread','Street Food','wrapper|grain veg|fruit fat season',
 'Bake suitable prepared portions of {thing} on a heated stone in the story.',
 'Prepare {a} as a workable flatbread base and arrange {b} as a topping.',
 'Shape portions and describe them baking against the stone, leaving a textured underside.',
 'Serve the finished pieces on a board.','Add a small aromatic finishing accent.',true);
add('pitroast','Traditional','Earth-pit roasting','Pit-roast',180,['Earthen cooking pit','Outdoor campfire'],'Earth-pit Feast','Feast','solid root|veg fat season',
 'Describe {thing} roasting in an established, suitable earthen cooking setup.',
 'Prepare portions of {a} and {b} for the established pit-roasting arrangement.',
 'Narrate the covered earth-pit cooking session, using the cook’s trusted process in the fiction.',
 'Share the finished portions from a communal platter.','Reserve the fragrant cooking accompaniment.',true);
add('claycook','Traditional','Covered clay-pot cooking','Clay-pot cook',75,['Stone and clay oven','Home kitchen','Inn or restaurant kitchen','Tavern hearth'],'Clay-pot Meal','Comfort Food','solid broth veg season',
 'Prepare {thing} in a suitable covered clay vessel, letting the flavors gather.',
 'Arrange {a} and the liquid {b} in a kitchen vessel appropriate to the setting.',
 'Describe the covered clay-pot cooking process and the mingling aromas.',
 'Open the finished vessel at the table.','Offer a fresh aromatic garnish.');
add('leafwrap','Traditional','Leaf-wrapped cooking','Leaf-wrap',30,['Home kitchen','Inn or restaurant kitchen','Tavern hearth','Outdoor campfire','Stone and clay oven'],'Leaf Parcels','Field Meal','solid veg|wrapper fat season',
 'Wrap suitable prepared components of {thing} in an appropriate edible or food-safe wrapping as part of the story.',
 'Arrange portions of {a} with {b} for the cook’s established wrapping technique.',
 'Describe the wrapped portions taking on the aroma of their cooking environment.',
 'Unwrap each prepared parcel at the table.','Finish with a garnish chosen by the cook.',true);
add('saltcrust','Traditional','Salt-crust baking','Salt-crust bake',55,['Stone and clay oven','Home kitchen','Inn or restaurant kitchen'],'Crusted Bake','Feast','solid season fat veg',
 'Describe a suitable salt-crusted preparation of {thing} in an equipped kitchen.',
 'Prepare {a} and reserve the seasoning {b} for a crust-inspired preparation.',
 'Narrate the cook’s established crust-baking process and the reveal of the prepared filling.',
 'Present the finished portions with the crust separated as appropriate.','Choose a contrasting fresh accompaniment.',true);
add('spitturn','Traditional','Spit-turn roasting','Spit-roast',90,['Tavern hearth','Outdoor campfire','Earthen cooking pit','Stone and clay oven'],'Spit-roast Platter','Feast','solid veg fat season',
 'Describe suitable solid portions of {thing} turning on an established roasting arrangement.',
 'Prepare {a} and {b} as suitable portions for the spit-roasting scene.',
 'Narrate the steady turning, browning and aromatic finish of the prepared portions.',
 'Arrange the portions on a shared platter.','Offer the cook’s chosen glaze or garnish.',true);
// Magical processes deliberately specify effects, not spells, resource
// costs, proficiency checks, buffs, or a required game system.
add('runeheat','Magical','Runic heat cooking','Rune-heat',25,['Runic hearth'],'Rune-hearth Plate','Comfort Food','solid veg fat season',
 'Describe runes warming the prepared components of {thing} with controlled imaginary heat.',
 'Arrange {a} and {b} around the fictional heat-rune surface.',
 'Narrate the warmth passing through the portions as the runic marks brighten in the story.',
 'Serve while the decorative rune marks fade.','Choose a harmless luminous garnish.',true);
add('elementsteam','Magical','Elemental vapor cooking','Elemental vapor',20,['Runic hearth','Enchanted preparation bench'],'Elemental Vapor Bowl','Comfort Food','solid broth veg season',
 'Describe imaginary elemental vapor enveloping {thing} in a suitable enchanted vessel.',
 'Arrange {a} and reserve {b} as the fragrant base of the vapor scene.',
 'Narrate the conjured vapor passing around the components, leaving their imagined texture delicate.',
 'Present in shallow bowls with fragrant vapor motifs.','Add a contrasting finishing aroma.');
add('spellchill','Magical','Arcane chilling','Arcane chill',15,['Runic hearth','Enchanted preparation bench'],'Frost-charmed Dessert','Dessert','fruit cream|milk sweet aroma',
 'Describe a fictional chilling charm bringing prepared components of {thing} to a cool serving texture.',
 'Prepare {a} and the creamy base {b} for the imagined cold working.',
 'Narrate frost-like patterns forming around the prepared mixture without implying a real refrigeration method.',
 'Serve in chilled imaginary cups.','Describe a delicate crystal-like garnish.');
add('crystalinfuse','Magical','Crystal infusion','Crystal infusion',30,['Enchanted preparation bench'],'Crystal-infused Broth','Drink','drink|broth fruit|veg season|sweet tang',
 'Describe a fictional culinary crystal lending an aroma or color to {thing}.',
 'Arrange {a} and {b} beside a fictional culinary crystal.',
 'Narrate an imaginary color or scent passing into the liquid; the crystal is not a real edible mineral.',
 'Pour the prepared infusion into cups.','Leave a glimmering reflection on each serving.');
add('alchemyblend','Magical','Alchemical flavor blending','Alchemy blend',15,['Enchanted preparation bench'],'Alchemical Cream','Dessert','cream|milk|fruit fruit|rich sweet aroma',
 'Describe a fantasy culinary alchemical blending of prepared food components of {thing}.',
 'Prepare {a} and {b} as separate, food-like components for the fictional blend.',
 'Narrate the colors and flavors swirling into a stable imaginary texture.',
 'Spoon into small tasting dishes.','Choose a striking contrasting ribbon.');
add('levityfold','Magical','Levitation folding','Levitation fold',18,['Enchanted preparation bench','Runic hearth'],'Floating-layer Parcels','Street Food','wrapper solid veg|fruit season',
 'Describe a levitation charm folding suitable prepared components of {thing} into layers.',
 'Prepare {a} as a workable wrapper and arrange {b} as its filling.',
 'Narrate the layers lifting and folding into neat prepared parcels with imaginary assistance.',
 'Arrange the finished parcels in a playful stack.','Describe the last layer settling into place.',true);
add('dreamsteep','Magical','Dream-aroma steeping','Dream steep',12,['Enchanted preparation bench'],'Dream-scented Infusion','Drink','drink fruit|citrus aroma sweet|tang',
 'Describe a fictional dreamlike aroma surrounding {thing}; no mental or gameplay effects are applied.',
 'Reserve the liquid {a} and arrange {b} for a scent-inspired infusion.',
 'Narrate the imaginary aroma drifting through the prepared drink without affecting anyone’s mind.',
 'Serve in cups with a decorative scent motif.','Name the aroma for a pleasant memory.');
add('timefold','Magical','Temporal flavor folding','Temporal fold',5,['Runic hearth','Enchanted preparation bench'],'Timefold Stew','Comfort Food','solid broth veg season',
 'Describe a fictional time-folding cooking effect on {thing}; the time is a story estimate only.',
 'Arrange {a} and {b} for the fictional temporal cooking vessel.',
 'Narrate layered flavors developing within the imagined time-fold, not an actual acceleration or preservation process.',
 'Ladle the prepared meal into bowls.','Describe the layers of aroma.');
// Futuristic methods are speculative food appliances, not real engineering.
add('fieldheat','Futuristic','Precision field heating','Field heat',14,['Precision galley','Station commissary'],'Precision-heated Plate','Field Meal','solid veg fat season',
 'Describe the fictional galley’s controlled heating field warming appropriate portions of {thing}.',
 'Arrange {a} and {b} in the fictional appliance’s cooking compartment.',
 'Narrate a controlled field-heating program creating a contrasting surface and center.',
 'Place portions in fitted serving trays.','Select a finishing texture preset.',true);
add('lightsear','Futuristic','Programmed light-searing','Light sear',10,['Precision galley'],'Light-seared Plate','Feast','solid veg fat season',
 'Describe an enclosed fictional culinary light appliance bringing color to suitable prepared portions of {thing}.',
 'Set {a} and {b} into the imaginary enclosed light-cooking compartment.',
 'Narrate a fictional surface-color program without real device settings or operating instructions.',
 'Present the prepared portions with their patterned color visible.','Add a bright garnish.',true);
add('sonicblend','Futuristic','Sonic texture blending','Sonic blend',8,['Molecular food laboratory','Precision galley'],'Sonic-blended Cream','Dessert','cream|milk fruit sweet aroma',
 'Describe a fictional sonic-texture appliance blending the prepared components of {thing}.',
 'Set out {a} and {b} for the imagined texture blending chamber.',
 'Narrate gentle fictional pulses combining the components into a silky mixture.',
 'Spoon into tasting cups.','Leave a ripple of contrasting color.');
add('vacuumform','Futuristic','Vacuum texture forming','Vacuum form',18,['Molecular food laboratory'],'Vacuum-formed Terrine','Field Meal','solid veg binder|fat season',
 'Describe a fictional vacuum-forming food appliance shaping suitable prepared components of {thing}.',
 'Arrange prepared pieces of {a} and {b} in a fictional food mold.',
 'Narrate the texture-forming cycle compacting the components into neat layers.',
 'Serve sliced prepared portions.','Decorate the cross-section.',true);
add('cryoset','Futuristic','Flash-chill texture setting','Flash chill',6,['Molecular food laboratory','Precision galley'],'Flash-chilled Bites','Dessert','fruit cream|milk sweet aroma',
 'Describe the fictional appliance setting prepared components of {thing} into a cool, delicate texture.',
 'Prepare {a} and {b} in the fictional texture-setting compartment.',
 'Narrate an enclosed imaginary cold cycle creating a crisp-to-creamy contrast.',
 'Present the prepared bites in a cold serving dish.','Add a contrasting aromatic accent.');
add('layerprint','Futuristic','Precision-layer printing','Layer print',8,['Molecular food laboratory','Food fabricator','Precision galley'],'Printed Mosaic','Feast','solid|wrapper veg|fruit binder|fat season',
 'Describe a fictional food printer arranging the prepared components of {thing} into edible layers.',
 'Prepare {a} and {b} as suitable fictional print components.',
 'Narrate the food printer laying down patterns and textures according to the cook’s design.',
 'Present the printed portions so their layers can be seen.','Choose a decorative final layer.');
add('molecularfoam','Futuristic','Molecular foam sculpting','Foam sculpt',12,['Molecular food laboratory'],'Aromatic Foam Cup','Dessert','cream|milk fruit|citrus sweet aroma',
 'Describe a speculative culinary texture appliance shaping foam from prepared components of {thing}.',
 'Prepare the creamy base {a} and reserve {b} for its flavor.',
 'Narrate the fictional appliance creating a delicate foam and a contrasting center.',
 'Serve in small cups.','Describe a patterned surface.');
add('gravsettle','Futuristic','Variable-gravity settling','Gravity settle',25,['Precision galley','Molecular food laboratory'],'Gravity-layered Bowl','Comfort Food','solid broth veg binder|season',
 'Describe the fictional gravity-tuned food chamber settling prepared components of {thing} into layers.',
 'Arrange {a} and {b} in a sealed imaginary food container.',
 'Narrate the speculative chamber guiding the distribution of the prepared components.',
 'Present the settled layers in transparent bowls.','Add a floating-looking decorative garnish.');
 // Alien methods intentionally depict fictional biology, materials and
 // physics. They make no claims about human edibility or real food safety.
add('lumenbloom','Alien','Lumen-bloom activation','Lumen bloom',16,['Xenocuisine chamber','Symbiotic preparation station'],'Lumen-bloom Platter','Feast','veg fruit|veg fat season',
 'In the fiction, describe a xenocuisine light chamber awakening colorful patterns in prepared components of {thing}.',
 'Arrange {a} and {b} as ingredients established to be edible for the character in this world.',
 'Narrate the imaginary lumen-bloom process revealing vivid patterns and contrasting textures.',
 'Present the portions under subdued imaginary lighting.','Describe the final change of color.',true);
add('symbioticmold','Alien','Symbiotic shaping','Symbiotic shape',40,['Symbiotic preparation station'],'Symbiotic Shapes','Field Meal','solid veg binder|fat season',
 'Describe a fictional food-compatible symbiont arranging prepared components of {thing} into shapes.',
 'Prepare {a} and {b} for the established imaginary symbiotic kitchen arrangement.',
 'Narrate the fictional symbiont shaping the portions; no real living culture or food-safety process is implied.',
 'Present the finished in-world food shapes.','Choose a contrasting texture.',true);
add('xenoflow','Alien','Xenofluid exchange','Xenofluid exchange',32,['Xenocuisine chamber'],'Xenofluid Infusion','Comfort Food','solid|veg broth fruit|veg season',
 'Describe an imaginary food-compatible alien fluid transferring aroma to {thing}.',
 'Arrange prepared {a} and the fictional exchange medium represented by {b}.',
 'Narrate the invented cuisine’s fluid exchange forming layers of imagined flavor.',
 'Serve the prepared food in a vessel suited to its fictional species.','Describe the most unusual aroma.');
add('phasefold','Alien','Phase-layer folding','Phase fold',11,['Xenocuisine chamber'],'Phase-fold Parcels','Trail Snack','wrapper solid veg|fruit season',
 'Describe an imaginary phase-shifting kitchen chamber folding prepared layers of {thing}.',
 'Prepare {a} as a workable layer and {b} as its filling.',
 'Narrate the imaginary phase layers folding into a pattern not possible with ordinary tools.',
 'Serve as neatly patterned portions.','Choose a striking cross-section.',true);
add('resonancecook','Alien','Resonance cooking','Resonance cook',22,['Xenocuisine chamber','Symbiotic preparation station'],'Resonance Meal','Comfort Food','solid veg fat season',
 'Describe an imaginary alien resonance chamber transforming the texture of suitable components of {thing}.',
 'Arrange {a} and {b} for the fictional resonance cycle.',
 'Narrate the alien culinary resonance transforming the prepared textures without real frequencies or operating instructions.',
 'Share the prepared portions on a patterned plate.','Describe the last change in texture.',true);
add('mineralweave','Alien','Edible lattice weaving','Lattice weave',45,['Symbiotic preparation station','Xenocuisine chamber'],'Woven Lattice Bites','Trail Snack','grain|wrapper veg|fruit binder|fat season',
 'Describe a purely fictional food-compatible lattice structure forming around prepared components of {thing}.',
 'Prepare {a} and {b} for the imagined edible-lattice process.',
 'Narrate alien food-like strands weaving together into a crisp or pliable in-world structure.',
 'Arrange the finished shapes in serving baskets.','Choose a contrasting pattern.',true);
add('tidalcycle','Alien','Tidal-pulse cuisine','Tidal pulse',50,['Xenocuisine chamber'],'Tidal-pulse Bowl','Comfort Food','solid broth veg season',
 'Describe the fictional chamber cycling prepared components of {thing} through imaginary tidal conditions.',
 'Arrange {a} and {b} in the fictional kitchen chamber.',
 'Narrate an invented tidal cycle moving imaginary flavor layers around the components.',
 'Ladle into serving vessels suited to the story.','Describe a final wave-like garnish.');
add('chromasettle','Alien','Chromatic settling','Chroma settle',24,['Symbiotic preparation station','Xenocuisine chamber'],'Chromatic Jelly','Dessert','fruit cream|milk|drink sweet aroma',
 'Describe a fictional alien culinary medium settling prepared components of {thing} into distinct color layers.',
 'Arrange {a} and {b} as separate prepared elements for the imagined chromatic process.',
 'Narrate the alien process settling the elements into colorful edible-in-world layers.',
 'Present the finished portions in transparent serving dishes.','Choose a final contrasting streak.');
Object.assign(window.KitchenCulinary.methods,methods);
const familyOf=id=>methods[id]?.family||(id==='fabricate'?'Futuristic':typeof id==='string'&&id.startsWith('custom-')?'Custom':'Traditional');
window.KitchenWorldMethods={styles,methods,stations,familyOf};
})();
