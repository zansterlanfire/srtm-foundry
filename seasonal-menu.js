/* SRTM Seasonal Ration Board: the browser's clock or a selected IANA world time zone.
   Real-world seasons are optional merchandising inspiration, not a fictional planet's canon. */
(function(){
'use strict';
const $=id=>document.getElementById(id);
const pick=(items,index)=>items[((index%items.length)+items.length)%items.length];
const timeZones=[
  {value:'device',label:'My computer / phone'},
  {value:'UTC',label:'UTC · universal time'},
  {value:'America/New_York',label:'New York · Eastern'},
  {value:'America/Chicago',label:'Chicago · Central'},
  {value:'America/Denver',label:'Denver · Mountain'},
  {value:'America/Los_Angeles',label:'Los Angeles · Pacific'},
  {value:'Europe/London',label:'London · United Kingdom'},
  {value:'Europe/Paris',label:'Paris · Central Europe'},
  {value:'Asia/Tokyo',label:'Tokyo · Japan'},
  {value:'Asia/Singapore',label:'Singapore'},
  {value:'Australia/Sydney',label:'Sydney · Australia'},
  {value:'Pacific/Auckland',label:'Auckland · New Zealand'}
];
const item=(name,flavor,twist,format,portion,construction,prep,packaging,texture,slogan,blurb,mascot)=>({
 name,flavor,twist,format,portion,construction,prep,packaging,texture,slogan,blurb,mascot
});
const seasons={
 spring:{
  name:'Spring',symbol:'🌱',colors:['#a3f2ba','#4abf85'],pitch:'Fresh flavors for first launches and new trade routes.',
  specials:[
   item('Comet Blossom Berry','bright berry and floral candy','a refreshing tart finish','aerated nutrient clusters','one packet of eight aerated clusters','Eight compact, low-crumb nutrient clusters with layered berry and floral aroma capsules.','Open the sealed packet and chew; berry aroma capsules release gradually. No heating is required.','a pastel-green resealable foil pouch','light and crunchy','Launch the new season with a burst of berry.','Eight airy clusters with bright berry aromatics and a floral finish.','a blossom-coated cargo bot'),
   item('Rainlight Citrus Fizz','lemon-lime citrus','a crackling fruit finish','reactive gel-crisp pods','one packet of six gel-crisp pods','Six crisp-shell nutrient pods containing citrus gel and moisture-reactive fizz crystals.','Open and bite a pod; the crystals fizz when they touch moisture in the mouth.','a clear cyan pressure-safe packet','crisp shell and gel center','Every raincloud has a citrus lining.','Tart citrus pods that fizz as they are eaten.','a smiling rain-cloud rover'),
   item('Orchard Orbit Wafers','sweet orchard apple','toasted vanilla notes','thin stacked hexagonal wafers','two sealed wafer columns','Two stacks of nutrient-layer wafers bonded for low-crumb handling in transit.','Unseal each column and eat the wafers directly. No cooking or heating is specified.','a cream and green stacked foil sleeve','lightly crisp and layered','A little orchard in every orbit.','Stacked apple-vanilla wafers for journeys far from the harvest.','a tiny apple-green astronaut'),
   item('Stardew Strawberry Cubes','strawberry candy','an aromatic cream center','soft bite-sized cubes','one packet of twelve nutrient cubes','Twelve soft nutrient cubes with brittle flavor shells and a fortified creamy core.','The first bite cracks the shell and releases the strawberry aroma; the core softens in the mouth.','a pink-to-lavender gradient packet','brittle then creamy','New season. Familiar comfort.','Strawberry cubes with a dramatic aroma release.','a starry pink space bunny')
  ]},
 summer:{
  name:'Summer',symbol:'☀️',colors:['#ffd27a','#ed8755'],pitch:'Bright cargo-bay favorites for long, sunny routes.',
  specials:[
   item('Solar Lime Fizz','sharp lemon-lime citrus','a sparkling sweet finish','reactive gel-crisp pods','one packet of six gel-crisp pods','Six shelf-stable citrus gel-crisp nutrient pods with fine fizz crystals inside.','Open the packet and bite into a pod; moisture in the mouth activates the gentle fizz.','a golden foil packet with orange sunburst stripes','crisp, gel-like and fizzy','Let every jump taste brighter.','Fizzy citrus rations designed for summer-route vending bays.','a sunglasses-wearing rocket'),
   item('Peach Corona Cubes','sweet peach nectar','a cooling vanilla aftertaste','soft bite-sized cubes','one packet of twelve nutrient cubes','Twelve dense peach-flavored nutrient cubes with fruit-cream layers for an adult meal.','Open the packet and eat directly; no added water or heating required.','a peach-orange holographic packet','soft and creamy','Peach season never needs gravity.','Peach and vanilla cubes for busy passenger docks.','a peach-colored comet chef'),
   item('Sunport Spice Strips','savory garlic and smoked pepper','a slow-building herbal kick','ridged savory strips','two sealed stacks of savory strips','Two columns of ridged nutrient strips with chew-released seasoning capsules.','Chewing breaks the capsules along the ridges, releasing flavor in successive waves.','a red-and-yellow reusable ration sleeve','crunchy and savory','Bring the heat, not the hassle.','Seasoned strips for cargo workers on long sunny shifts.','a solar-port grill captain'),
   item('Nebula Fruit Clusters','tropical fruit blend','a cool lime-like finish','aerated nutrient clusters','one packet of eight aerated clusters','Eight fruit-flavored clusters with compact nutrients and low-crumb outer shells.','Open the pouch and eat directly; the fruit aroma gradually strengthens as the clusters break apart.','a teal star-map pouch','airy, crunchy and light','Keep the flavor in your orbit.','Tropical fruit clusters built for a galley-free lunch break.','a wide-eyed tropical planet')
  ]},
 autumn:{
  name:'Autumn',symbol:'🍂',colors:['#f5ba82','#b96c4d'],pitch:'Comforting flavors for darkening station corridors.',
  specials:[
   item('Harvest Caramel Crumble','salted caramel','toasted oat and brown sugar','thin stacked hexagonal wafers','two sealed columns of nutrient wafers','Two layers of shelf-stable caramel-oat wafers, each bonded to reduce crumbs in transit.','Open either foil column and eat the wafers directly. No heating needed.','a copper and cream harvest sleeve','crumbly-crisp but compact','Harvest the stars, one bite at a time.','Caramel-oat wafers with autumn market packaging.','a copper-leaf space merchant'),
   item('Equinox Cinnamon Coil','warm cinnamon pastry','a toasted sugar finish','spiral-packed ration coil','one dense coiled ration','A shelf-stable nutrient coil with cinnamon layers and a small self-warming tab in the sleeve.','Breaking the wrapper seal activates a brief self-warming tab; let the coil gently warm before eating.','a burnt-orange insulated sleeve','soft layered pastry-like texture','A little warmth at the edge of space.','Self-warming cinnamon coil for cooling transit nights.','a scarf-wrapped orbit fox'),
   item('Meteor Maple Crunch','maple-sugar flavor','a smoky toasted finish','aerated nutrient clusters','one packet of eight fortified clusters','Eight low-crumb crunchy nutrient clusters coated in a shelf-stable maple analogue.','Open and chew the clusters; no preparation or added heat is required.','a gold-and-bronze constellation wrapper','toasted and crunchy','Make the dark lanes taste golden.','Maple-flavored crunchy rations for autumn supply runs.','a maple-colored meteor'),
   item('Ember Ranch Drifts','ranch herbs and cultured cheese','a peppery savory finish','ridged savory strips','two sealed stacks of savory strips','Two ridged nutrient-strip columns containing microencapsulated herb seasonings.','Biting through each ridge releases the herb capsules gradually.','a charcoal and copper foil packet','salty crisp with soft seasoning bursts','Harvest the herbs. Conquer the shift.','Savory strips popular with crews on late harvest transfers.','a ranch-hat wearing cargo droid')
  ]},
 winter:{
  name:'Winter',symbol:'❄️',colors:['#bde4ff','#619dc7'],pitch:'Cozy ration editions for long cold voyages.',
  specials:[
   item('Glacier Cocoa Wake','triple cocoa fudge','a rich toasted chocolate finish','compressed rectangular ration bar','one dense rectangular ration brick','A complete adult ration brick built from layered cocoa nutrient matrices and a mild self-warming sleeve.','Break the sleeve seal to activate its gentle self-warming strip; allow the brick to warm before eating.','a navy and silver insulated foil sleeve','dense and soft when warmed','A warm bite in the cold void.','Self-warming cocoa brick for late-night winter crossings.','a cocoa-colored snow pilot'),
   item('Aurora Berry Crystals','dark berry candy','a bright cool finish','reactive gel-crisp pods','one packet of six gel-crisp pods','Six crisp-shell berry nutrient pods with aromatic microcapsules and a gel center.','Bite through each shell to release the berry aroma; the center softens in the mouth.','a violet aurora-print packet','crystalline outside and soft inside','See the aurora. Taste the berry.','Berry crystals with a glittering aurora-branded wrapper.','an aurora-colored moon sprite'),
   item('Winter Dock Ranch','ranch herbs and smoked garlic','a subtle warming pepper finish','ridged savory strips','two sealed stacks of savory strips','Nutrient-dense savory strips with ridged reservoirs of seasoning capsules.','Chew the strips to break their flavor capsules; warming pepper notes emerge progressively, without a heating element.','a frost-blue and steel cargo sleeve','crisp, savory and ridged','The dock closes. Flavor does not.','A practical winter favorite for freight crews.','a bundled-up dock robot'),
   item('Polar Vanilla Mooncake','sweet vanilla cream','a buttery pastry finish','layered break-apart wedges','one sealed dessert-style ration in four wedges','Four break-apart shelf-stable nutrient wedges with vanilla cream-flavored layers.','Open the sealed package, break the ration along the score lines and eat directly.','a silver and cream orbital festive pack','soft, layered and chewy','A little starlight for the long nights.','Four vanilla wedges made for festive winter ration shelves.','a silver snowflake astronaut')
  ]}
};
const storeKey='srtm_seasonal_settings_v1';
let visibleKey='',currentSpecials=[],currentInfo=null;
const getPrefs=()=>{
 try{const saved=JSON.parse(localStorage.getItem(storeKey)||'{}');return saved&&typeof saved==='object'?saved:{}}catch(e){return{}}
};
const savePrefs=()=>{
 try{localStorage.setItem(storeKey,JSON.stringify({zone:$('seasonZone').value,hemisphere:$('seasonHemisphere').value,season:$('seasonOverride').value}))}catch(e){}
};
function getCalendar(date,zone){
 if(zone==='device'){
  return {month:date.getMonth()+1,day:date.getDate(),year:date.getFullYear(),
   formattedDate:date.toLocaleDateString(undefined,{weekday:'long',year:'numeric',month:'long',day:'numeric'}),
   formattedTime:date.toLocaleTimeString(undefined,{hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}),
   zoneLabel:Intl.DateTimeFormat().resolvedOptions().timeZone||'Device local'};
 }
 try{
  const args={timeZone:zone,month:'numeric',day:'numeric',year:'numeric'};
  const parts=Object.fromEntries(new Intl.DateTimeFormat('en-US',args).formatToParts(date).map(p=>[p.type,p.value]));
  return {month:Number(parts.month),day:Number(parts.day),year:Number(parts.year),
   formattedDate:new Intl.DateTimeFormat('en-US',{timeZone:zone,weekday:'long',year:'numeric',month:'long',day:'numeric'}).format(date),
   formattedTime:new Intl.DateTimeFormat('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit',second:'2-digit',hour12:true}).format(date),
   zoneLabel:zone.replaceAll('_',' ')};
 }catch(e){return getCalendar(date,'device')}
}
function inferSeason(month,hemi){
 const season=['winter','winter','spring','spring','spring','summer','summer','summer','autumn','autumn','autumn','winter'][month-1]||'winter';
 if(hemi==='south')return {spring:'autumn',summer:'winter',autumn:'spring',winter:'summer'}[season];
 return season;
}
function nextBoundary(c,hemi){
 const nextMonth=[3,6,9,12].find(m=>m>c.month)||3;
 const nextYear=nextMonth===3&&c.month>=12?c.year+1:c.year;
 const days=Math.round((Date.UTC(nextYear,nextMonth-1,1)-Date.UTC(c.year,c.month-1,c.day))/86400000);
 return {label:new Date(Date.UTC(nextYear,nextMonth-1,1)).toLocaleDateString('en-US',{month:'long',day:'numeric'}),
  days,season:seasons[inferSeason(nextMonth,hemi)].name};
}
function docRow(item,seasonName){
 return item.name+'\nSeason: '+seasonName+'\nFlavor: '+item.flavor+'; '+item.twist+
 '\nPortion: '+item.portion+'\nConstruction: '+item.construction+
 '\nPreparation / activation: '+item.prep+'\nPackaging: '+item.packaging+
 '\nMarketing: '+item.slogan+'\nStatus: Optional seasonal concept. GM approval required.';
}
function showSpecials(info){
 const s=seasons[info.season],list=$('seasonalSpecialList'),dayOfYear=Math.floor((Date.UTC(info.calendar.year,info.calendar.month-1,info.calendar.day)-Date.UTC(info.calendar.year,0,1))/86400000);
 list.replaceChildren();currentSpecials=s.specials;
 const featured=dayOfYear%s.specials.length;
 s.specials.forEach((item,i)=>{
  const panel=document.createElement('article');panel.className='seasonal-item'+(i===featured?' featured':'');
  const row=document.createElement('div');row.className='row1';
  const title=document.createElement('div');title.className='name';title.textContent=item.name;
  const tag=document.createElement('div');tag.className='special-tag';tag.textContent=i===featured?'★ Today’s feature':'Seasonal';
  row.append(title,tag);panel.append(row);
  const p=document.createElement('p');p.textContent=item.blurb;panel.append(p);
  const method=document.createElement('div');method.className='method';method.textContent='Prep: '+item.prep;panel.append(method);
  const btn=document.createElement('button');btn.type='button';btn.className='secondary';btn.textContent='Use this SRTM';
  btn.setAttribute('aria-label','Use '+item.name+' as the current SRTM');
  btn.addEventListener('click',()=>applySpecial(item,info.season));
  panel.append(btn);list.append(panel);
 });
 $('seasonalPromo').textContent=s.pitch;
 $('seasonSymbol').textContent=s.symbol;
 $('seasonName').textContent=s.name+' Specials';
 $('seasonDecor').style.setProperty('--season-a',s.colors[0]);
 $('seasonDecor').style.setProperty('--season-b',s.colors[1]);
 $('seasonListHeading').textContent=s.name+' edition menu';
 $('seasonalFeatureCount').textContent=s.specials.length+' CONCEPTS';
}
function applySpecial(item,season){
 const form=$('packetFields');
 if(!form){status('The packet builder is unavailable.');return;}
 const name=$('name');
 if(name&&name.value.trim()&&!window.confirm('Replace the current ration’s name, flavor, construction, preparation and seasonal packaging with '+item.name+'? Save any unfinished work first.'))return;
 const fields={name:item.name,flavor:item.flavor,twist:item.twist,format:item.format,portion:item.portion,construction:item.construction,prep:item.prep,
 packaging:item.packaging,texture:item.texture,season:seasons[season].name+' seasonal special',release:'seasonal batch',
 availability:'limited seasonal batch (GM-defined)',slogan:item.slogan,mascot:item.mascot,cosmetics:item.packaging,rarity:'seasonal limited'};
 Object.entries(fields).forEach(([id,v])=>{if($(id))$(id).value=v});
 form.dispatchEvent(new Event('input',{bubbles:true}));
 if($('refreshPreview'))$('refreshPreview').click();
 status(item.name+' loaded into Packet Builder. Existing manufacturer, origin, price and GM notes were preserved.');
}
async function copyMenu(){
 if(!currentInfo)return status('The seasonal menu has not been initialized.');
 const s=seasons[currentInfo.season];
 const txt='SRTM FOUNDRY // '+s.name.toUpperCase()+' SEASONAL MENU\n'+
 'Clock: '+currentInfo.calendar.zoneLabel+' // '+currentInfo.calendar.formattedDate+'\n\n'+
 s.specials.map(item=>docRow(item,s.name)).join('\n\n'+String.fromCharCode(8212).repeat(12)+'\n\n')+
 '\n\nAll items are suggested creations, not established campaign canon.';
 try{await navigator.clipboard.writeText(txt);status(s.name+' menu copied to clipboard.');}
 catch(e){
  const temp=document.createElement('textarea');temp.value=txt;temp.style.position='fixed';temp.style.opacity='0';
  document.body.appendChild(temp);temp.select();
  try{document.execCommand('copy');status('Menu selected and copied where supported.');}
  catch(ex){status('Clipboard blocked. Use a browser that permits clipboard access.');}
  temp.remove();
 }
}
function status(message){if($('seasonalStatus'))$('seasonalStatus').textContent=message}
function syncClock(force){
 if(!$('seasonZone'))return;
 const zone=$('seasonZone').value;
 const c=getCalendar(new Date(),zone);
 const hemi=$('seasonHemisphere').value;
 const overridden=$('seasonOverride').value;
 const season=overridden==='auto'?inferSeason(c.month,hemi):overridden;
 const key=[c.year,c.month,c.day,hemi,season].join(':');
 $('seasonTime').textContent=c.formattedTime;
 $('seasonDate').textContent=c.formattedDate;
 $('seasonClockSource').textContent=zone==='device'?'DEVICE CLOCK • '+c.zoneLabel:'WORLD CLOCK • '+c.zoneLabel;
 $('seasonLiveTag').textContent=zone==='device'?'● DEVICE TIME':'● WORLD TIME';
 $('seasonSyncMode').textContent=overridden==='auto'?'Auto season, '+(hemi==='north'?'Northern':'Southern')+' Hemisphere':'Manual season override';
 const boundary=nextBoundary(c,hemi);
 $('seasonNext').textContent=overridden==='auto'?
  'Next rotation: '+boundary.season+' on '+boundary.label+' ('+boundary.days+' days)':
  'Season locked manually until changed';
 if(key!==visibleKey||force){visibleKey=key;currentInfo={calendar:c,season,hemi};showSpecials(currentInfo);}
}
function init(){
 if(!$('seasonalMenu'))return;
 const zoneSelect=$('seasonZone');
 timeZones.forEach(t=>{const opt=document.createElement('option');opt.value=t.value;opt.textContent=t.label;zoneSelect.append(opt)});
 const saved=getPrefs();
 zoneSelect.value=timeZones.some(t=>t.value===saved.zone)?saved.zone:'device';
 $('seasonHemisphere').value=['north','south'].includes(saved.hemisphere)?saved.hemisphere:'north';
 $('seasonOverride').value=['auto','spring','summer','autumn','winter'].includes(saved.season)?saved.season:'auto';
 ['seasonZone','seasonHemisphere','seasonOverride'].forEach(id=>$(id).addEventListener('change',()=>{savePrefs();syncClock(true);status('Seasonal display settings saved in this browser.');}));
 $('seasonalResync').addEventListener('click',()=>{syncClock(true);status('Clock synchronized with your device time.');});
 $('seasonalCopy').addEventListener('click',copyMenu);
 syncClock(true);
 window.setInterval(()=>syncClock(false),1000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncClock(true)});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
