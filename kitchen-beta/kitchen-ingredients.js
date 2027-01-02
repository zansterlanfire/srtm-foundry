/* Cosmic Commissary Kitchen · Extended ingredient library v0.17.
   Original fictional foods and familiar real-world culinary ingredients.
   Rows are curated individually: name | flavor | texture | rarity |
   provenance | culinary roles | roleplay description. Keep the stable IDs.
   Real-world entries are descriptive, not food-safety instructions. */
(()=>{
'use strict';
const records=[];
const add=(setting,category,rows)=>{
 const prefix={Everyday:'e',Fantasy:'f','Sci-fi':'s'}[setting];
 for(const line of rows.trim().split('\n')){
  const [name,flavor,texture,rarity,origin,roleText,description]=line.split('|');
  const id='lib-'+prefix+'-'+name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  records.push({id,name,category,flavor,texture,rarity,origin,setting,description,roles:roleText.split(' '),custom:false});
 }
};
// EVERYDAY · 100 additions
add('Everyday','Proteins',`
Turkey|Savory|Tender|Common|Poultry markets|solid protein|A mild centerpiece for roasts, sliced fillings and hearty stews.
Duck|Savory|Tender|Uncommon|Poultry farms|solid protein|Rich meat that pairs with tart fruit and fragrant spices.
Pork shoulder|Savory|Tender|Common|Market butcher|solid protein|A full-flavored cut for slow-cooked meals and shredded fillings.
Lamb|Savory|Tender|Common|Pasture farms|solid protein|Earthy richness for herb-heavy dishes and celebratory roasts.
Venison|Savory|Firm|Uncommon|Woodland game markets|solid protein|A lean game ingredient with an earthy character.
Salmon|Savory|Flaky|Common|Coastal fisheries|solid protein|Rich, flaky fish for grills and savory parcels.
Cod|Mild|Flaky|Common|Fishing ports|solid protein|Delicate white fish that lets seasonings take the lead.
Shrimp|Savory|Firm|Common|Coastal seafood stalls|solid protein|Small seafood pieces with a lightly sweet savory character.
Mussels|Umami|Tender|Uncommon|Shellfish markets|solid protein|Briny shellfish that lend depth to broths and stews.
Scallops|Mild|Tender|Uncommon|Coastal seafood stalls|solid protein|Delicate round morsels suited to elegant savory plates.
Chickpeas|Mild|Firm|Common|Pulse markets|solid protein veg|Nutty legumes that hold a satisfying shape in stews.
Lentils|Mild|Soft|Common|Dry-goods merchants|solid protein veg|Small earthy legumes for filling soups and bowls.
Black beans|Savory|Soft|Common|Pulse farms|solid protein veg|Dark beans with a hearty texture for fillings and stews.
Tempeh|Umami|Firm|Uncommon|Fermentation kitchens|solid protein|A textured fermented soybean ingredient with a nutty character.
Edamame|Mild|Firm|Common|Bean gardens|solid protein veg|Green soybeans offering a gentle nutty accent to cooked dishes.
`);
add('Everyday','Vegetables',`
Sweet potatoes|Sweet|Firm|Common|Root markets|solid root veg|Sweet earthy roots for roasting, mashing and colorful fillings.
Parsnips|Sweet|Firm|Common|Root farms|solid root veg|Pale roots with a fragrant sweetness.
Beets|Sweet|Firm|Common|Garden markets|solid root veg|Deep-colored roots for sweet-savory dishes.
Turnips|Mild|Crunchy|Common|Root cellars|solid root veg|A crisp root with a pleasantly earthy bite.
Zucchini|Mild|Tender|Common|Summer gardens|solid veg fresh|Soft green squash that carries other flavors easily.
Eggplant|Mild|Tender|Common|Market gardens|solid veg|A meaty-textured vegetable that absorbs savory flavors.
Broccoli|Herbal|Crisp|Common|Vegetable farms|solid veg|Branching green florets for colorful warm dishes.
Cauliflower|Mild|Firm|Common|Farm markets|solid veg|Pale florets for roasts, stews and textured mash.
Green beans|Herbal|Crisp|Common|Garden farms|solid veg|Slender green pods for warm vegetable plates.
Celery|Herbal|Crunchy|Common|Produce stalls|veg fresh crunch|Crisp stalks for aromatic bases and fresh crunch.
Cucumbers|Mild|Crisp|Common|Greenhouse gardens|veg fresh crunch|Cool, juicy slices for salads and chilled dishes.
Radishes|Spicy|Crunchy|Common|Spring gardens|veg fresh root crunch|Peppery roots with bright color and a crisp bite.
Leeks|Savory|Tender|Common|Garden markets|veg season|Mellow onion-like stalks for broths and savory fillings.
Kale|Herbal|Firm|Common|Leafy-green farms|veg fresh|Dark leaves adding earthy depth and texture.
Pumpkin|Sweet|Firm|Common|Autumn farms|solid veg root|Dense orange flesh for soups, roasts and seasonal fillings.
`);
add('Everyday','Fruits',`
Pears|Sweet|Juicy|Common|Orchards|fruit fresh|Mellow fragrant fruit for tarts, stews and fresh plates.
Raspberries|Sour|Juicy|Common|Berry farms|fruit tang fresh|Bright berries with a lively tart edge.
Blackberries|Sweet|Juicy|Common|Berry hedges|fruit fresh|Dark juicy berries for crumbles and compotes.
Mango|Sweet|Juicy|Common|Tropical orchards|fruit fresh|Golden fruit with a lush, almost floral sweetness.
Pineapple|Sour|Juicy|Common|Tropical farms|fruit tang fresh|Tropical fruit bringing juicy tang to sweet and savory dishes.
Pomegranate|Sour|Crunchy|Uncommon|Fruit markets|fruit tang fresh crunch|Ruby seeds that add tart pops of color.
Cherries|Sweet|Juicy|Common|Orchards|fruit fresh|Glossy fruit with a sweet, slightly tart character.
Grapes|Sweet|Juicy|Common|Vineyards|fruit fresh|Small juicy fruit for fresh plates, desserts and drinks.
Limes|Sour|Juicy|Common|Citrus groves|fruit citrus tang|Sharp green citrus for brightening sweet or savory flavors.
Oranges|Sweet|Juicy|Common|Citrus orchards|fruit citrus tang fresh|Fragrant citrus with sweet juice and aromatic peel.
`);
add('Everyday','Grains & starches',`
Barley|Mild|Chewy|Common|Granaries|grain solid|Pearled grains that bring a satisfying chew to stews.
Quinoa|Mild|Soft|Common|Grain markets|grain|Small grains for fluffy bowls and filled parcels.
Millet|Mild|Soft|Common|Dry-goods merchants|grain|Tiny grains for soft porridges and compact meals.
Buckwheat|Savory|Chewy|Common|Grain mills|grain|Earthy kernels with a robust nutty note.
Cornmeal|Mild|Powdery|Common|Grain mills|wrapper grain|Golden meal for batters, flatbreads and porridge.
Wheat tortillas|Mild|Soft|Common|Bread markets|wrapper|Flexible flatbread wrappers for rolled and stuffed meals.
Rice paper|Mild|Firm|Uncommon|Noodle shops|wrapper|Thin sheets suitable for delicate wrapped dishes.
Udon noodles|Mild|Chewy|Common|Noodle workshops|strand|Thick noodles with a satisfying soft chew.
Couscous|Mild|Soft|Common|Grain merchants|grain|Tiny wheat granules for fluffy bowls and grain fillings.
Rolled pastry dough|Mild|Soft|Common|Bakeries|wrapper|A pliable dough for folded tarts and filled hand pies.
`);
add('Everyday','Herbs & spices',`
Cumin|Savory|Powdery|Common|Spice stalls|season aroma|Warm earthy seasoning for savory dishes.
Coriander seed|Herbal|Firm|Common|Spice merchants|season aroma|Citrusy seed notes for fragrant spice blends.
Ginger|Spicy|Firm|Common|Root markets|season heat aroma|Aromatic root with a lively warm bite.
Turmeric|Bitter|Powdery|Common|Spice stalls|season aroma|Golden seasoning that lends earthy color and flavor.
Cardamom|Herbal|Firm|Uncommon|Spice merchants|aroma season|Sweetly fragrant pods for drinks and desserts.
Dill|Herbal|Soft|Common|Herb gardens|aroma season|Feathery leaves with a fresh grassy aroma.
Thyme|Herbal|Firm|Common|Herb gardens|season aroma|Small aromatic leaves for broths and roasts.
Chili flakes|Spicy|Flaky|Common|Spice stalls|season heat|A sharp scattering of heat across savory dishes.
Sesame seeds|Savory|Crunchy|Common|Seed merchants|season crunch aroma|Small seeds with a toasted nutty character.
Sea salt|Salty|Firm|Common|Salt works|season|Clean mineral seasoning for balancing flavors.
`);
add('Everyday','Dairy & alternatives',`
Cream|Mild|Liquid|Common|Dairy markets|cream milk rich|Silky dairy richness for sauces and layered desserts.
Sour cream|Sour|Creamy|Common|Dairy markets|cream rich tang|Thick tangy topping for hearty meals.
Ricotta|Mild|Creamy|Common|Cheese shops|cream rich binder|Soft curds for light fillings and creamy layers.
Mozzarella|Mild|Soft|Common|Cheese shops|rich binder|Gentle cheese suited to stretchy fillings.
Feta|Salty|Firm|Common|Cheese markets|rich tang|Crumbly tangy cheese with a salty edge.
Cream cheese|Mild|Creamy|Common|Dairy merchants|cream rich binder|Smooth spread for filled pastries and creamy desserts.
Coconut milk|Sweet|Liquid|Common|Tropical produce markets|milk drink cream|A silky coconut base for fragrant bowls or sweets.
Oat milk|Mild|Liquid|Common|Plant-milk kitchens|milk drink|A mellow grain beverage for porridges and infusions.
Almond milk|Mild|Liquid|Common|Plant-milk kitchens|milk drink|A light nutty liquid for chilled or warm drinks.
Silken tofu|Mild|Creamy|Common|Bean-curd kitchens|cream binder|Smooth bean curd for soft layers and blended fillings.
`);
add('Everyday','Sweeteners & desserts',`
Maple syrup|Sweet|Liquid|Common|Sugarbush farms|sweet|A deep caramel-like syrup for glazes and breakfasts.
Molasses|Sweet|Liquid|Common|Sugar mills|sweet|Dark syrup with a robust bittersweet character.
Agave nectar|Sweet|Liquid|Common|Sweetener markets|sweet|Light syrup for desserts and drinks.
White sugar|Sweet|Powdery|Common|Sugar merchants|sweet|Fine crystals for balancing sweet dishes.
Cocoa powder|Bitter|Powdery|Common|Chocolate workshops|aroma|Dark cocoa notes for drinks and desserts.
Caramel|Sweet|Creamy|Common|Confectioners|sweet rich|Golden confectionery sweetness for swirls and glazes.
Marshmallows|Sweet|Soft|Common|Confectioners|sweet|Soft airy morsels for sweet layers and garnishes.
Date syrup|Sweet|Liquid|Uncommon|Fruit processors|sweet|Dark fruity sweetness for glazes and layered desserts.
Jam|Sweet|Gelatinous|Common|Preserve kitchens|sweet fruit|A bright spread for pastry fillings and sweet accents.
Candied orange peel|Sweet|Chewy|Uncommon|Confectioners|sweet aroma citrus|Fragrant candied citrus strips for desserts.
`);
add('Everyday','Liquids & broths',`
Chicken stock|Savory|Liquid|Common|Soup kitchens|broth|A savory base for soups and grain bowls.
Beef stock|Umami|Liquid|Common|Soup kitchens|broth|Deep roasted savory notes for stews and sauces.
Mushroom stock|Umami|Liquid|Common|Vegetable kitchens|broth|Earthy liquid for plant-based broths and grains.
Coconut water|Mild|Liquid|Common|Tropical produce markets|drink|Light refreshing coconut liquid for fruit drinks.
Apple juice|Sweet|Liquid|Common|Fruit presses|drink|Fragrant orchard juice for warm infusions or coolers.
Pineapple juice|Sour|Liquid|Common|Fruit presses|drink|Bright tropical juice with a tart-sweet bite.
Green tea|Herbal|Liquid|Common|Tea houses|drink|A gentle green infusion for fragrant warm drinks.
Olive oil|Savory|Liquid|Common|Oil presses|fat|Fruity cooking oil for coatings and savory finishes.
Sesame oil|Savory|Liquid|Common|Seed-oil presses|fat|Nutty aromatic oil for savory accents.
Apple cider vinegar|Sour|Liquid|Common|Vinegar makers|tang season|Sharp fruit vinegar for bright savory finishes.
`);
add('Everyday','Preserved & ration',`
Sun-dried tomatoes|Umami|Chewy|Common|Preserve markets|veg cured tang|Concentrated tomato flavor for savory fillings.
Raisins|Sweet|Chewy|Common|Dry-fruit merchants|fruit cured|Small preserved grapes for sweet bowls and trail food.
Dried apricots|Sweet|Chewy|Common|Dry-fruit merchants|fruit cured|Bright soft-chewy fruit for travel meals.
Toasted almonds|Savory|Crunchy|Common|Nut roasters|crunch crumble|Nutty ready-to-eat pieces for clusters or toppings.
Roasted peanuts|Savory|Crunchy|Common|Nut roasters|crunch crumble|Rich crunchy nuts for texture and trail snacks.
Granola|Sweet|Crunchy|Common|Breakfast kitchens|crunch crumble|Toasted grain clusters for parfaits and travel snacks.
Pickled cucumbers|Sour|Crisp|Common|Pickle cellars|veg fresh tang crunch|Tangy preserved slices for cold plates.
Dried seaweed flakes|Umami|Flaky|Common|Coastal dry-goods markets|season cured|Briny flakes for broths and savory bowls.
Crackers|Salty|Crunchy|Common|Bakeries|crunch crumble|Ready-to-eat crisp wafers for toppings and travel clusters.
Ready-to-eat smoked salmon|Smoky|Flaky|Uncommon|Smokehouses|cured protein|A prepared smoky fish ingredient for savory plates.
`);
// FANTASY · 100 additions
add('Fantasy','Proteins',`
Hearth boar|Savory|Tender|Common|Woodland hunting lodges|solid protein|A richly flavored fictional boar cut for communal feasts.
Cliff hare|Mild|Tender|Common|Highland game markets|solid protein|A delicate mountain-dwelling game meat.
River drake fillet|Savory|Flaky|Rare|Reedbank fishmongers|solid protein|A fictional river creature with silvery flaky flesh.
Mossback quail|Savory|Tender|Uncommon|Forest aviaries|solid protein|Small fragrant woodland poultry for festive plates.
Ironhide bison|Umami|Firm|Uncommon|Steppe herding villages|solid protein|Dense, rich meat prized at traveling camps.
Silverfin trout|Mild|Flaky|Uncommon|Moonlit fishing villages|solid protein|Delicate pale fish with a mineral finish.
Lantern crab|Savory|Firm|Rare|Cavern waters|solid protein|Faintly luminous fictional crab meat with a briny sweetness.
Thistle-bird eggs|Mild|Soft|Uncommon|Hillside nests and farms|binder|Speckled eggs for binding batters and savory fillings.
Oakheart beans|Savory|Firm|Common|Forest farmsteads|solid protein veg|Broad nutty beans that sustain hearty woodland dishes.
Mist lentils|Mild|Soft|Common|Fogbound valley fields|solid protein veg|Pale lentils with a mellow earthy character.
`);
add('Fantasy','Vegetables',`
Glimmer carrots|Sweet|Crunchy|Common|Enchanted allotments|solid root veg fresh|Golden-striped roots with a honeyed aroma.
Frostturnip|Mild|Firm|Uncommon|Northern root cellars|solid root veg|A blue-white root with a cool mineral note.
Cinder squash|Savory|Firm|Uncommon|Volcanic terraces|solid root veg|Dark-skinned squash with deep orange flesh.
Silver onions|Savory|Crisp|Common|Moonlit garden plots|veg fresh season|Pale aromatic bulbs that mellow as flavors develop.
Witchwood leeks|Herbal|Firm|Uncommon|Old-growth gardens|veg season|Tall, fragrant stalks cherished by woodland cooks.
Sapphire cabbage|Mild|Crunchy|Uncommon|Cliffside gardens|solid veg fresh crunch|Blue-veined cabbage that glints when sliced.
Amberleaf greens|Herbal|Soft|Common|Autumn woods|veg fresh|Golden leaves with a warm tea-like aroma.
Stoneheart beet|Sweet|Firm|Rare|Dwarven subterranean farms|solid root veg|Dark roots with a jewel-red center.
Dewpod peas|Mild|Crisp|Common|Dawn gardens|solid veg fresh|Round peas resting in translucent green pods.
Singing asparagus|Herbal|Tender|Uncommon|Windmill valleys|solid veg|Thin fantasy stalks that whistle faintly in a breeze.
`);
add('Fantasy','Fruits',`
Lantern pears|Sweet|Juicy|Uncommon|Harvest lantern orchards|fruit fresh|Amber fruit with a soft golden blush.
Rubycluster grapes|Sweet|Juicy|Common|Sunlit vineyard hills|fruit fresh|Deep red grapes with a generous sweet flavor.
Whisper apples|Sweet|Crisp|Uncommon|Quiet grove orchards|fruit fresh|Pale apples with a bright, floral crunch.
Sunburst apricots|Sweet|Juicy|Common|Southern terraced orchards|fruit fresh|Warm-colored fruit with an apricot-like fragrance.
Frostglass cherries|Sour|Juicy|Rare|Glacial orchard domes|fruit tang fresh|Crystalline-looking cherries with a tart burst.
Coppermelon|Sweet|Juicy|Common|Desert oasis gardens|fruit fresh|A bronze-rinded melon with coral flesh.
Starfall figs|Sweet|Soft|Rare|High mountain orchards|fruit fresh|Soft figs flecked with imaginary celestial light.
Thornberry|Sour|Juicy|Uncommon|Bramble hedgerows|fruit tang fresh|A dark tart berry harvested from hardy brambles.
Rainplums|Sweet|Juicy|Common|Rainforest orchards|fruit fresh|Round watery fruit with a gentle sweetness.
Mirage lemons|Sour|Juicy|Rare|Oasis citrus gardens|fruit citrus tang|Fragrant citrus with a shifting pearlescent peel.
`);
add('Fantasy','Grains & starches',`
Goldbarley|Mild|Chewy|Common|Sunlit grain fields|grain solid|Golden kernels that swell into hearty bowls.
Moonrice|Mild|Soft|Common|Lunar-pool paddies|grain|Pale grains with a faint silvery sheen.
Stormmillet|Savory|Chewy|Uncommon|Wind-swept terraces|grain|Hardy small grains for traveling provisions.
Whisperwheat flour|Mild|Powdery|Common|Forest stone mills|wrapper|Fine pale flour for soft doughs and batters.
Embercorn meal|Mild|Powdery|Common|Volcanic grain mills|wrapper grain|Red-gold meal that colors breads and grain bowls.
Cloudflour dough|Mild|Soft|Uncommon|Cloudstep bakeries|wrapper|A supple imaginary dough that bakes into airy layers.
Rootglass noodles|Mild|Chewy|Uncommon|Enchanted noodle workshops|strand|Translucent ribbons made from fictional root starch.
Cavern buckgrain|Savory|Chewy|Common|Underground grain farms|grain|Dark earthy kernels suited to filling warm meals.
Fey pastry sheets|Mild|Soft|Rare|Fey market bakeries|wrapper|Prismatic pastry sheets for unusually colorful folds.
Sunseed couscous|Mild|Soft|Uncommon|Caravan grain merchants|grain|Tiny gold flecked granules with a mild nutty note.
`);
add('Fantasy','Herbs & spices',`
Emberdust|Spicy|Powdery|Rare|Volcanic spice markets|season heat|A crimson fictional seasoning with a smoky warmth.
Silvermoss flakes|Herbal|Flaky|Uncommon|Cavern herbalists|season aroma|Feathery mineral-scented flakes for savory finishes.
Witch thyme|Herbal|Firm|Common|Cottage herb gardens|season aroma|A woody purple herb with a bright fragrance.
Moonflower petals|Herbal|Soft|Rare|Moonlit flower gardens|aroma|Pale fictional edible petals for aromatic sweets and infusions.
Dragonleaf spice|Spicy|Powdery|Rare|Mountain spice terraces|season heat aroma|A bold warming spice named for its scaled leaves.
Honeybark shavings|Sweet|Flaky|Uncommon|Enchanted forest markets|aroma sweet|Fragrant edible bark shavings with a gentle honey note.
Stormsalt|Salty|Firm|Rare|Storm coast saltworks|season|Slate-colored fictional salt with a sharp mineral edge.
Mist sage|Herbal|Soft|Common|Valley herb gardens|season aroma|Soft silver-green leaves with a savory perfume.
Cavern cumin|Savory|Powdery|Uncommon|Underground spice markets|season aroma|Dark earthy spice used in hearty dwarven kitchens.
Saffronlight threads|Herbal|Firm|Legendary|Sunspire gardens|aroma season|Golden fictional flower threads for celebratory dishes.
`);
add('Fantasy','Dairy & alternatives',`
Cloudgoat milk|Mild|Liquid|Common|Highland goat herds|milk drink|A gentle milk with a light grassy fragrance.
Hearth ewe cream|Mild|Creamy|Common|Pasture dairies|cream rich|Rich cream for thick sauces and desserts.
Mooncurd|Sour|Creamy|Uncommon|Enchanted dairy cellars|cream rich tang|Cool pale curd with a pleasantly tart edge.
Ironwheel cheese|Salty|Firm|Uncommon|Dwarven dairy cellars|rich binder|A dense wheel of nutty aged cheese.
Petalcream|Sweet|Creamy|Rare|Fey confectioners|cream rich|A floral fictional cream for layered sweets.
Mossnut milk|Mild|Liquid|Uncommon|Woodland nut presses|milk drink|Nutty plant milk from fictional woodland nuts.
Sunbutter|Savory|Creamy|Common|Caravan dairy stalls|fat rich|Golden butter with a warm toasted fragrance.
Frostyogurt|Sour|Creamy|Uncommon|Northern dairy houses|cream tang|A cool tangy cultured dairy ingredient.
Silkcurd|Mild|Creamy|Common|River-town curd kitchens|cream binder|A delicate bean-based curd for soft fillings.
Lavender goat cheese|Herbal|Firm|Uncommon|Meadow dairies|rich tang|A fragrant cheese flecked with purple herbs.
`);
add('Fantasy','Sweeteners & desserts',`
Suncomb honey|Sweet|Liquid|Uncommon|Sunflower apiaries|sweet|Golden fictional honey with a bright floral finish.
Moonblossom nectar|Sweet|Liquid|Rare|Night-bloom gardens|sweet|Pale fragrant nectar for fancy sweets.
Caravan date molasses|Sweet|Liquid|Common|Desert sugar markets|sweet|Dark fruit syrup with a deep caramel note.
Sugarstone flakes|Sweet|Crunchy|Rare|Crystal confectioners|sweet crunch|Fictional edible crystalline flakes for sweet texture.
Candied phoenix petals|Sweet|Chewy|Rare|Ashwood confectioners|sweet aroma|Bright colored candied fictional petals.
Hearth caramel|Sweet|Creamy|Common|Village candy kitchens|sweet rich|Soft browned sweetness for glazes and baked treats.
Starfruit jelly|Sweet|Gelatinous|Uncommon|Enchanted preserve kitchens|sweet fruit|A shimmering jelly with a delicate fruity flavor.
Dreamberry conserve|Sweet|Gelatinous|Rare|Fey preserve markets|sweet fruit|A rich violet fictional preserve with a fragrant note.
Frostflower sugar|Sweet|Powdery|Rare|Northern sweet shops|sweet|Fine pale sugar with a cool fantasy appearance.
Amber sap syrup|Sweet|Liquid|Uncommon|Ancient grove tappers|sweet|Thick golden syrup with a resinous caramel fragrance.
`);
add('Fantasy','Liquids & broths',`
Hearth mushroom broth|Umami|Liquid|Common|Tavern soup kitchens|broth|A deep earthy broth for hearthside stews.
Mountain game stock|Savory|Liquid|Common|Highland hunting lodges|broth|Rich savory stock for hearty grain and root dishes.
Moonpool water|Mild|Liquid|Rare|Enchanted spring keepers|drink broth|Clear fictional spring water that glimmers in moonlight.
Sunpetal infusion|Herbal|Liquid|Uncommon|Garden tea houses|drink|Golden aromatic tea for warm or chilled drinks.
Mistberry juice|Sour|Liquid|Uncommon|Valley fruit presses|drink|Tart pale juice with a fragrant berry finish.
Fey orchard cordial|Sweet|Liquid|Rare|Fey orchard kitchens|drink|Nonalcoholic floral fruit cordial for festive cups.
Forest nut oil|Savory|Liquid|Common|Woodland oil presses|fat|Nutty oil for roast glazes and savory coatings.
Emberseed oil|Savory|Liquid|Uncommon|Volcanic seed presses|fat|Rust-colored fictional cooking oil with a toasted aroma.
Cloudpear vinegar|Sour|Liquid|Uncommon|Highland vinegar houses|tang season|A light tart vinegar for savory finishes.
Silverkelp stock|Umami|Liquid|Uncommon|Tidal fantasy villages|broth|A briny clear stock carrying subtle mineral notes.
`);
add('Fantasy','Preserved & ration',`
Dwarven trail biscuits|Salty|Crunchy|Common|Mining-hall bakeries|crunch crumble|Dense ready-to-eat crisp biscuits for long journeys.
Candied starberries|Sweet|Chewy|Rare|Fey preserve stalls|fruit cured sweet|Small preserved fantasy berries with a bright chew.
Smoked cliff hare strips|Smoky|Chewy|Uncommon|Highland smokehouses|cured protein|Prepared strips of a fictional game ingredient.
Salted root chips|Salty|Crunchy|Common|Caravan provisioners|crunch crumble|Crisp prepared root slices for travel meals.
Toasted moonseeds|Savory|Crunchy|Uncommon|Night-market roasters|crunch crumble|Small silver seeds with a toasted nutty flavor.
Dried amber mushrooms|Umami|Chewy|Uncommon|Cavern provision stores|veg cured|Preserved golden mushrooms for warm meals.
Pickled glimmer carrots|Sour|Crisp|Uncommon|Enchanted pickle cellars|veg tang fresh crunch|Bright preserved fantasy roots for a tangy accent.
Hearth-grain crunch|Savory|Crunchy|Common|Farmstead bakeries|crunch crumble|Toasted grain clusters for toppings and journey food.
Caravan fruit leather|Sweet|Chewy|Common|Desert provision markets|fruit cured|A chewy sheet of dried fruit for travel snacks.
Pressed mossnut cakes|Savory|Crunchy|Uncommon|Woodland kitchens|crunch crumble|Prepared nut cakes that break into crisp crumbs.
`);
add('Fantasy','Fantasy & alien',`
Glimmercap truffles|Umami|Firm|Rare|Enchanted cavern markets|solid veg|Fictional truffles with a soft silver glow and earthy aroma.
Aether pearls|Sweet|Gelatinous|Legendary|Arcane confection gardens|fruit sweet|Imaginary edible pearls that shimmer in clear desserts.
Dreamroot|Mild|Firm|Rare|Twilight woodland farms|solid root veg|A lavender fantasy root with concentric pale rings.
Crystal orchard pulp|Sweet|Juicy|Uncommon|Crystal fruit groves|fruit fresh|Edible translucent fruit flesh with a crisp perfume.
Runestone pepper|Spicy|Powdery|Rare|Runic spice gardens|season heat|A fictional spice marked with naturally luminous patterns.
Singing jellycaps|Mild|Gelatinous|Uncommon|Echoing cavern gardens|fruit cream|Soft edible fantasy growths that wobble when plated.
Sunpetal shoots|Herbal|Crisp|Uncommon|Enchanted sun gardens|veg fresh crunch|Radiant young shoots for wonderfully colorful cold plates.
Moonbeam starch|Mild|Powdery|Rare|Arcane grain mills|wrapper|An imaginary luminous flour for magical pastry dough.
Shimmer salt blossoms|Salty|Flaky|Rare|Enchanted tidal pools|season|Delicate fictional edible flakes with a mineral taste.
Hearthfire fungus|Umami|Tender|Uncommon|Warm underground gardens|solid veg|Orange fantasy fungus with a mellow roasted fragrance.
`);
// SCI-FI · 100 additions
add('Sci-fi','Proteins',`
Cultured chicken|Savory|Tender|Common|Station culture vats|solid protein|Lab-cultured poultry for familiar galley meals.
Myco-protein cutlets|Savory|Firm|Common|Colony food foundries|solid protein|Fungal protein formed into hearty textured cutlets.
Algae protein slabs|Umami|Firm|Common|Orbital algae farms|solid protein|Dense green protein blocks for cooked meals.
Printed steak strips|Umami|Tender|Common|Food printing workshops|solid protein|Fictional patterned protein strips for searing and fillings.
Europa prawns|Savory|Firm|Rare|Subsurface ocean farms|solid protein|Imaginary cold-water crustaceans with a sweet-savory bite.
Red-dune hopper|Savory|Firm|Uncommon|Dryworld insect farms|solid protein|Fictional farmed protein morsels with a nutty character.
Craterquail eggs|Mild|Soft|Uncommon|Frontier aviary modules|binder|Small speckled eggs for batters and fillings.
Finless silverfish fillet|Mild|Flaky|Uncommon|Lab aquaculture pens|solid protein|Delicate fictional cultured fish with layered pale flesh.
Vat-grown bean curd|Mild|Tender|Common|Culture kitchens|solid protein|Soft soybean protein for fragrant sauces and bowls.
Titan reef lobes|Umami|Tender|Rare|Titanic reef habitats|solid protein|Fictional edible reef protein with a briny savory depth.
`);
add('Sci-fi','Vegetables',`
Hydroponic broccoli|Herbal|Crisp|Common|Orbital greenhouse stacks|solid veg|Compact bright green florets from enclosed gardens.
Aeroponic radishes|Spicy|Crunchy|Common|Spinning garden modules|veg fresh root crunch|Crisp peppery roots with bright red skins.
Colony cucumbers|Mild|Crisp|Common|Settlement greenhouses|veg fresh crunch|Cool watery produce for fresh galley plates.
Copperleaf spinach|Herbal|Soft|Uncommon|Mineral-rich grow towers|veg fresh|Copper-veined fictional leaves with an earthy aroma.
Zero-g squash|Sweet|Firm|Uncommon|Rotating habitat gardens|solid root veg|Round compact squash bred for small growing spaces.
Pulsar peas|Mild|Crisp|Common|Station pod gardens|solid veg fresh|Pale green peas inside patterned pods.
Infrared beets|Sweet|Firm|Uncommon|Heat-lamp root bays|solid root veg|Dark glossy roots with bright red centers.
Tidal celery|Herbal|Crunchy|Uncommon|Ocean colony greenhouses|veg fresh crunch|Crisp stalks with a faint salty tang.
Mirrorkale|Herbal|Firm|Uncommon|Reflective greenhouse bays|veg fresh|Silvery leafy greens for galley dishes.
Crater yam|Savory|Firm|Common|Dust-sealed colony farms|solid root veg|A dense pale tuber with a mellow earthy flavor.
`);
add('Sci-fi','Fruits',`
Orbital peaches|Sweet|Juicy|Common|Habitat fruit towers|fruit fresh|Soft golden fruit grown in compact orbital orchards.
Helix grapes|Sweet|Juicy|Uncommon|Spiral greenhouse vines|fruit fresh|Striped imaginary grapes on curling vines.
Comet cherries|Sour|Juicy|Uncommon|Coldworld orchards|fruit tang fresh|Tart red-white cherries with clear juice.
Nova mango|Sweet|Juicy|Rare|Tropical habitat domes|fruit fresh|Rich amber fruit with a brilliant peel.
Redshift apples|Sweet|Crisp|Common|Colony orchard rings|fruit fresh|Crisp ruby fruit with a mild tart finish.
Starburst melon|Sweet|Juicy|Uncommon|Solar greenhouse fields|fruit fresh|A striped melon with a star-patterned center.
Lunar pomegranate|Sour|Crunchy|Rare|Moonbase orchard bays|fruit tang fresh crunch|Glossy pale-red arils with a tart pop.
Spectrum pears|Sweet|Juicy|Uncommon|Light-cycle orchards|fruit fresh|Prismatic-skinned pears with a gentle sweet flavor.
Vacuum-lime fruit|Sour|Juicy|Rare|Sealed acid-fruit gardens|fruit citrus tang|A fictional tart citrus bred for enclosed habitats.
Glassvine berries|Sour|Juicy|Rare|Alien terrarium orchards|fruit tang fresh|Translucent berries with a purple tart center.
`);
add('Sci-fi','Grains & starches',`
Habitat rice|Mild|Soft|Common|Indoor paddy trays|grain|Familiar grains produced for station staple meals.
Arcology oats|Mild|Chewy|Common|Vertical grain farms|grain|Compact grain crops for breakfast and provisions.
Station barley|Mild|Chewy|Common|Hydroponic granaries|grain solid|Hearty grains designed for long-haul comfort food.
Synth-flour|Mild|Powdery|Common|Food foundries|wrapper|A fictional standardized flour for flexible dough shapes.
Print-ready dough|Mild|Soft|Common|Fabricator cartridge labs|wrapper|Pliable food-printing dough for folded and formed meals.
Algae noodles|Mild|Chewy|Common|Algae-processing bays|strand|Green strands with a mellow marine note.
Spiralgrain|Mild|Chewy|Uncommon|Alien grain terraces|grain|Tiny curled kernels suited to fictional bowls.
Pulse-starch sheets|Mild|Firm|Uncommon|Galley starch processors|wrapper|Thin starch sheets for formed wraps and parcels.
Crater cornmeal|Mild|Powdery|Common|Colony grain mills|wrapper grain|Coarse golden meal from sheltered frontier crops.
Orbital vermicelli|Mild|Chewy|Common|Noodle fabricators|strand|Extra-fine noodles for compact galley bowls.
`);
add('Sci-fi','Herbs & spices',`
Ozone basil|Herbal|Soft|Uncommon|Station herb pods|season aroma|Bright green fictional basil with a crisp aromatic character.
Pulsar pepper dust|Spicy|Powdery|Rare|Meteor spice labs|season heat|A vivid powdered spice with fictional bright color.
Cobalt coriander|Herbal|Firm|Uncommon|Colony seed gardens|season aroma|Blue-flecked spice seeds with a citrus-like perfume.
Ion ginger|Spicy|Firm|Uncommon|Greenhouse root racks|season heat aroma|An aromatic fictional root named for its electric-blue skin.
Crystalline dill|Herbal|Flaky|Uncommon|Habitat herb processors|season aroma|Feathery dry herb flakes for galley finishes.
Fusion paprika|Smoky|Powdery|Common|Spice processing modules|season aroma|Deep smoky red seasoning for station comfort meals.
Void rosemary|Herbal|Firm|Rare|Dark-cycle herb gardens|season aroma|Dark fragrant sprigs from fictional night-grown plants.
Orbital mineral salt|Salty|Firm|Common|Reclaimed mineral works|season|Fine edible fictional mineral seasoning.
Solar saffron strands|Herbal|Firm|Rare|Sealed flower farms|aroma season|Golden strands reserved for station celebrations.
Photon vanilla pods|Sweet|Firm|Rare|Light-cycle vanilla gardens|aroma|Fragrant fictional pods for infusions and sweets.
`);
add('Sci-fi','Dairy & alternatives',`
Cultured galley cream|Mild|Creamy|Common|Station dairy vats|cream rich|A smooth cultured base for savory or sweet layers.
Synth cheddar|Salty|Firm|Common|Cheese fabricators|rich binder|A dense fictional cheese with a familiar sharp edge.
Algae milk|Mild|Liquid|Common|Algae culture processors|milk drink|A mellow plant-like liquid for galley drinks.
Habitat oat cream|Mild|Creamy|Common|Vertical grain processors|cream rich|A soft oat-based cream for thick fillings.
Lunar curd|Sour|Creamy|Uncommon|Moonbase dairy laboratories|cream tang|Pale tangy cultured curds for layered plates.
Nebula ricotta|Mild|Creamy|Uncommon|Culture-vat dairies|cream rich binder|Fluffy fictional curd with pastel speckles.
Protein yogurt|Sour|Creamy|Common|Galley culture kitchens|cream tang|A tart cultured ingredient for cold layers.
Colony nut milk|Mild|Liquid|Common|Settlement nut processors|milk drink|A mellow beverage pressed from habitat nuts.
Solar cultured butter|Savory|Creamy|Uncommon|Solar-powered dairy vats|fat rich|Golden cultured fat for coatings and glazes.
Silken synth-curd|Mild|Creamy|Common|Food culture modules|cream binder|A smooth fictional protein curd for soft textures.
`);
add('Sci-fi','Sweeteners & desserts',`
Photon sugar|Sweet|Powdery|Uncommon|Station confection labs|sweet|Fine iridescent-looking fictional sugar crystals.
Orbital caramel|Sweet|Creamy|Common|Galley confectioners|sweet rich|Smooth caramel sweetness shaped for ration desserts.
Nebula fruit gel|Sweet|Gelatinous|Uncommon|Orbital dessert kitchens|sweet fruit|Color-banded imaginary fruit gel for layered sweets.
Synth honey|Sweet|Liquid|Common|Sweetener culture vats|sweet|A mellow cultured syrup for glazes and warm drinks.
Comet candy shards|Sweet|Crunchy|Uncommon|Starport candy stalls|sweet crunch|Bright brittle confection fragments for colorful finishes.
Cocoa nutrient cream|Sweet|Creamy|Common|Station dessert processors|cream sweet|Chocolate-flavored cream for layered galley desserts.
Aurora fruit conserve|Sweet|Gelatinous|Rare|Alien orchard processors|sweet fruit|A shimmering preserve with waves of fruit color.
Sugarfoam|Sweet|Soft|Uncommon|Dessert fabricators|sweet|A fictional airy confection for decorative layers.
Solar nectar concentrate|Sweet|Liquid|Rare|Light-fed flower cultures|sweet|Dense fictional syrup with a floral finish.
Vanilla crystal dust|Sweet|Powdery|Rare|Dessert foundries|sweet aroma|Fine fictional edible crystals with a perfumed note.
`);
add('Sci-fi','Liquids & broths',`
Galley protein stock|Savory|Liquid|Common|Shipboard soup vats|broth|A hearty liquid base for long-haul meals.
Mineral mushroom stock|Umami|Liquid|Common|Mycology galley modules|broth|Dark earthy stock from cultivated mushrooms.
Reclaimed drinking water|Mild|Liquid|Common|Habitat water systems|drink broth|Clean fictional station drinking water for staple meals.
Carbonated lunar water|Mild|Liquid|Common|Beverage dispensers|drink fizz|Bright bubbles for fictional fruit coolers.
Ion citrus juice|Sour|Liquid|Uncommon|Orbital fruit presses|drink|A sharp fictional citrus liquid with a bright finish.
Blue algae infusion|Herbal|Liquid|Uncommon|Ocean culture cafes|drink|A mild blue fictional botanical beverage.
Helix grape juice|Sweet|Liquid|Uncommon|Spiral orchard presses|drink|Vivid grape juice for layered nonalcoholic drinks.
Galley seed oil|Savory|Liquid|Common|Shipboard oil stores|fat|Mellow cooking oil for savory coatings.
Algae oil|Savory|Liquid|Common|Station lipid processors|fat|A pale cultivated oil for galley dishes.
Tart plasma vinegar|Sour|Liquid|Rare|Fictional fermentation labs|tang season|A vividly colored edible vinegar for sharp accents.
`);
add('Sci-fi','Preserved & ration',`
Vacuum-dried apple chips|Sweet|Crunchy|Common|Ration drying stations|fruit crunch crumble|Ready-to-eat fruit chips with a light crisp texture.
Freeze-dried mango cubes|Sweet|Crunchy|Common|Provision factories|fruit crunch|Bright fruit cubes for toppings and trail snacks.
Synth jerky strips|Smoky|Chewy|Common|Long-haul provisioners|cured protein|Prepared smoky fictional protein strips for travel meals.
Compressed seed crackers|Savory|Crunchy|Common|Ration foundries|crunch crumble|Compact ready-to-eat seed wafers.
Toasted algae crisps|Umami|Crunchy|Common|Ocean colony snack kitchens|crunch crumble|Thin prepared marine-colored crunch for savory plates.
Pickled crater radishes|Sour|Crisp|Uncommon|Frontier preserve stations|veg fresh tang crunch|Tangy roots packed for station meals.
Dried nutrient mushrooms|Umami|Chewy|Common|Myco-farms and depots|veg cured|Flavorful dried mushrooms for fictional stews.
Orbital granola tiles|Sweet|Crunchy|Common|Breakfast ration lines|crunch crumble|Compact ready-to-eat grain clusters.
Fruit fusion wafers|Sweet|Crunchy|Uncommon|Dessert ration printers|crunch fruit|Printed fruit wafers for portable sweet clusters.
Shelf-stable broth crystals|Umami|Powdery|Common|Provision processing labs|season|Dehydrated savory flavor crystals for broths.
`);
add('Sci-fi','Fantasy & alien',`
Glassroot|Mild|Firm|Uncommon|Alien mineral-soil farms|solid root veg|A see-through fictional root with pale branching veins.
Velvet sporefruit|Sweet|Soft|Rare|Mycelial forest domes|fruit fresh|Soft imaginary fruit borne on giant edible fungi.
Coralgrain|Mild|Chewy|Uncommon|Tidal alien crop farms|grain|Tiny coral-shaped grains for fictional bowls.
Prism vine tendrils|Herbal|Crisp|Rare|Prismatic greenhouse vines|veg fresh crunch|Rainbow-tinted fictional shoots for vivid fresh dishes.
Lumen pods|Savory|Firm|Uncommon|Twilight exoplanet farms|solid protein veg|Bioluminescent-looking imaginary bean pods.
Gravity gel pearls|Sweet|Gelatinous|Rare|Microgravity food laboratories|fruit sweet|Fictional edible gel spheres that wobble in low gravity.
Silicate sugar flakes|Sweet|Crunchy|Rare|Alien confection laboratories|sweet crunch|Imaginary edible mineral-like sweets, not real silicate.
Aurora fungal steak|Umami|Tender|Rare|Alien mycology farms|solid protein|Color-banded fictional fungal protein for a hearty plate.
Starfoam pulp|Sweet|Creamy|Uncommon|Low-gravity orchard domes|cream fruit|A soft aerated imaginary fruit pulp for dessert layers.
Plasmabloom spice|Spicy|Powdery|Legendary|Exoplanet botanical labs|season heat aroma|A vivid edible fictional flower spice for dramatic finishes.
`);
window.KitchenIngredientLibrary=Object.freeze(records.map(x=>Object.freeze({...x,roles:Object.freeze(x.roles)})));
})();
