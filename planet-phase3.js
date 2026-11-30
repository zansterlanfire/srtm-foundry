/* SRTM Planet Forge Phase 3: moons, factions, trade lanes, local mascot & campaign.
   Everything is suggested lore, not canonical, and runs offline. */
(function(){
'use strict';
function $(id){return document.getElementById(id)}
function val(id){var e=$(id);return e?String(e.value||'').trim():''}
function pick(arr){return arr[Math.floor(Math.random()*arr.length)]}
function chance(p){return Math.random()<p}
function cap(str){return String(str||'').replace(/\b\w/g,function(c){return c.toUpperCase()})}
var world=null,worldSeed=null,addon=null,generatedText={};
var moonDescriptors={
 garden:['orchard-ring moon','pollen-dusted satellite','terraced greenhouse moon'],
 desert:['sand-scoured rocky moon','glass-dune satellite','dry mining moon'],
 ice:['glacial moon','ice-crusted moon','aurora-lit ice moon'],
 ocean:['tidal moon','mist-covered satellite','salt-ice moon'],
 industrial:['metal-rich quarry moon','scrapyard satellite','shipbreaker moon'],
 orbital:['supply depot moon','habitat-linked rocky moon','industrial satellite'],
 frontier:['survey outpost moon','untamed rocky moon','wilderness satellite'],
 volcanic:['sulfur-bright volcanic moon','basalt satellite','geothermal moon'],
 gas:['storm-sheared moon','icy harvest moon','gas-mining waystation moon'],
 resort:['moonlight resort outpost','scenic silver moon','tourist shuttle moon']
};
var factionKinds={
 garden:['Harvest Exchange Council','Canopy Growers Cooperative','Seedbank Custodians'],
 desert:['Dune Freight Guild','Oasis Water Exchange','Sandswept Survey League'],
 ice:['Aurora Supply Authority','Thermal Engineers Union','Cryo-Harvest Cooperative'],
 ocean:['Tidegate Merchants','Harbor Preservation Council','Pelagic Freight Union'],
 industrial:['Dockwright Assembly','Refinery Logistics Directorate','Independent Shift Guild'],
 orbital:['Ringport Transit Authority','Kiosk Operators League','Habitat Merchants Council'],
 frontier:['Frontier Supply Compact','Independent Survey Guild','Outer Settlers Assembly'],
 volcanic:['Heatshield Foundry Union','Basalt Cargo Authority','Geothermal Safety Board'],
 gas:['Atmospheric Harvester Guild','Cloudline Transit Council','Pressure Vessel Union'],
 resort:['Festival Merchants Consortium','Pleasure Port Authority','Boutique Food Collective']
};
var factionGoals=[
 'controls preferred docking and resupply slots',
 'influences ration licensing and food-safety inspections',
 'negotiates crew contracts and bulk supply shipments',
 'finances interplanetary vending and cargo routes',
 'protects a local manufacturing tradition',
 'advocates lower prices for frontier crews',
 'sets export quotas and market stall permissions'
];
var moonRoles=[
 'hosts a refueling platform for long-haul ships',
 'supplies trace minerals used in packaging',
 'is popular for quiet survey missions',
 'contains little-known supply caverns',
 'hosts a small seasonal merchant depot',
 'has a weather station used by approaching freighters',
 'is mostly uninhabited and visible from the main port'
];
var routeStatus=['OPEN / BUSY','INSPECTED','SEASONAL','DELAY PRONE','LOW-TRAFFIC','MERCHANT PRIORITY'];
var routeRisk=['routine customs queues','occasional debris crossings','storm-related schedule changes','cargo theft rumors','unexpected shipping tariffs','fuel rationing at transfer ports'];
var pitches={
 garden:['Harvest flavor among the stars','From orchard routes to open space'],
 desert:['Full fuel when the dunes run dry','Bigger flavor than the horizon'],
 ice:['Warm morale for cold journeys','Cold planet. Hot lunch.'],
 ocean:['A wave of flavor for every voyage','Taste the tides beyond the stars'],
 industrial:['Built for shifts that never stop','Fuel the crew that keeps worlds running'],
 orbital:['From docking bay to dinner','One packet for every orbital transfer'],
 frontier:['Your last good meal before the unknown','A reliable bite at the edge of the map'],
 volcanic:['Flavor forged for a long haul','Heat-tested. Crew-approved.'],
 gas:['Big flavor above the clouds','Keep your appetite in orbit'],
 resort:['A premium snack with a cosmic view','Vacation flavor, voyage-ready']
};
var attire={
 garden:'flower-patterned flight jacket and harvest patch',
 desert:'dust goggles, wrapped scarf and cargo boots',
 ice:'thermal hood, aurora visor and snow boots',
 ocean:'sailor jacket, reef-blue scarf and diving goggles',
 industrial:'welding goggles, steel-toe boots and orange coveralls',
 orbital:'space-station utility suit and luminous badge',
 frontier:'patched explorer coat and navigation bandana',
 volcanic:'heatproof visor, black work gloves and ember insignia',
 gas:'pressure suit and cloud-patterned flight badge',
 resort:'gold-trimmed space suit and souvenir sunglasses'
};
var symbols={garden:'🌱',desert:'☄️',ice:'❄️',ocean:'🪼',industrial:'⚙️',orbital:'🛰️',frontier:'🚀',volcanic:'🌋',gas:'🪐',resort:'🌟'};
function worldStem(){return (world?.name||'Outer').split(' ')[0]}
function moonName(i){
 var ends=['I','II','III','IV','V'],stem=worldStem();
 return stem+' '+ends[i%ends.length];
}
function generateExtras(){
 if(!world)return null;
 var kind=world.kind||'frontier',stem=worldStem(),n=Math.min(4,Math.max(1,Number(world.moons)||1));
 var moonList=Array.from({length:n},function(_,i){
  return {name:moonName(i),kind:pick(moonDescriptors[kind]||moonDescriptors.frontier),
   lore:pick(moonRoles),status:pick(['charted','partly surveyed','trade-accessible','restricted approach'])};
 });
 var fChoices=(factionKinds[kind]||factionKinds.frontier).slice();
 var factions=[];
 for(var i=0;i<3;i++){
  var choice=fChoices.splice(Math.floor(Math.random()*fChoices.length),1)[0];
  factions.push({name:stem+' '+choice,level:20+Math.floor(Math.random()*69),
    goal:pick(factionGoals),stance:pick(['welcomes independent traders','favors established supply contracts','watches imported ration brands','competes for shipping access'])});
 }
 var routes=[];
 var destinations=['Cinder Gate','Mira Crossing','Nova Point','Thal Reach','Astra Quay','Vel Drift','Oris Haven','Luma Station','Helio Anchor'];
 var used=new Set([world.name]);
 var names=destinations.filter(function(v){return !used.has(v)});
 for(i=0;i<3;i++){
   var dest=names.splice(Math.floor(Math.random()*names.length),1)[0];
   routes.push({from:world.name,to:dest,cargo:i===0?world.exportGood:pick(['ration cartridges','packing polymers','food-safe minerals','station provisions','local spices','fabricator parts']),state:pick(routeStatus),risk:pick(routeRisk)});
 }
 var originalMascot=val('mascot')||'the station snack companion';
 var mascotName=stem+' '+pick(['Orbit Buddy','Supply Scout','Lunch Pilot','Ration Ranger','Snack Navigator']);
 var visual=cap(originalMascot)+' wearing '+attire[kind]+', with '+(kind==='ice'?'icy':kind==='volcanic'?'ember':'stellar')+' accent colors';
 var catchphrase=pick(['This planet runs on good lunches!','One small bite, one giant supply run!','Fuel up before your next jump!','Snack first. Navigate second.','Another orbit, another great ration!']);
 var brand=val('maker')||val('producerName')||'a local foodworks',product=val('name')||'SRTM ration';
 var headline=pick(pitches[kind]||pitches.frontier),channels=pick(['portside holographic billboard','shuttle radio campaign','cargo-bay display loops','local market kiosk screens','station announcement network']);
 var audience=pick(['freighter crews','survey teams','station families','visiting merchants','frontier travelers','shift workers']);
 var script='Announcer: "Welcome to '+world.name+'! '+headline+'. Grab '+product+', the ration offered by '+brand+'. '+
       'Ask for the special '+world.name+' wrapper and look for '+mascotName+' on every packet. '+catchphrase+'"';
 return {moons:moonList,factions:factions,routes:routes,mascot:{name:mascotName,visual:visual,phrase:catchphrase,source:originalMascot,icon:symbols[kind]||'🪐'},
  ad:{title:headline,channel:channels,audience:audience,copy:script,brand:brand,product:product}};
}
function make(tag,cls,text){
 var node=document.createElement(tag);
 if(cls)node.className=cls;
 if(text!==undefined)node.textContent=String(text);
 return node;
}
function renderList(){
 if(!addon)return;
 var moonBar=$('phase3MoonOrbit'),factionDiv=$('phase3FactionPreview'),tradeDiv=$('phase3TradePreview');
 moonBar.replaceChildren();factionDiv.replaceChildren();tradeDiv.replaceChildren();
 addon.moons.forEach(function(m){
  var tag=make('span','moon-chip'),disc=make('i','moon-disc');disc.setAttribute('aria-hidden','true');
  tag.appendChild(disc);tag.appendChild(document.createTextNode(m.name+' / '+m.kind));moonBar.appendChild(tag);
 });
 addon.factions.forEach(function(f){
  var card=make('div','faction-card'),title=make('strong','',f.name+' · '+f.level+'% influence');
  card.appendChild(title);card.appendChild(make('p','',f.goal));
  var bar=make('div','influence-track'),fill=make('span');
  fill.style.width=f.level+'%';bar.appendChild(fill);card.appendChild(bar);
  factionDiv.appendChild(card);
 });
 addon.routes.forEach(function(r){
  var row=make('div','trade-path'),source=make('span','port'),target=make('span','port'),arrow=make('span','arrow','⇢');
  source.appendChild(make('span','',r.from));source.appendChild(make('small','',r.cargo));
  target.appendChild(make('span','',r.to));target.appendChild(make('small','',r.state));
  row.appendChild(source);row.appendChild(arrow);row.appendChild(target);tradeDiv.appendChild(row);
 });
 $('phase3MascotIcon').textContent=addon.mascot.icon;
 $('phase3MascotName').textContent=addon.mascot.name;
 $('phase3MascotLook').textContent=addon.mascot.visual;
 $('phase3AdHeadline').textContent=addon.ad.title;
 $('phase3AdMeta').textContent=addon.ad.channel+' · Target: '+addon.ad.audience;
 $('phase3ForWorld').textContent='TRANSMISSION FROM '+world.name.toUpperCase();
}
function textMoon(){return addon.moons.map(function(m){return m.name+' — '+m.kind+'. '+m.lore+' ('+m.status+').';}).join('\n')}
function textFactions(){return addon.factions.map(function(f){return f.name+' ('+f.level+'% influence): '+f.goal+'; '+f.stance+'.';}).join('\n')}
function textRoutes(){return addon.routes.map(function(r){return r.from+' → '+r.to+': '+r.cargo+'. Status: '+r.state+'. Watch for '+r.risk+'.';}).join('\n')}
function textMascot(){return addon.mascot.name+' — '+addon.mascot.visual+'. Tagline: '+addon.mascot.phrase}
function populate(){
 if(!addon)return;
 renderList();
 var vals={phase3Moons:textMoon(),phase3Factions:textFactions(),phase3Routes:textRoutes(),phase3MascotText:textMascot(),phase3CampaignText:addon.ad.copy};
 Object.keys(vals).forEach(function(id){$(id).value=vals[id];generatedText[id]=vals[id]});
 status('World intelligence generated. Adjust any descriptions before using them.');
}
function status(s){if($('phase3Status'))$('phase3Status').textContent=s}
function dirty(){
 return Object.keys(generatedText).some(function(id){return val(id)!==generatedText[id]});
}
function remix(ask){
 if(!world)return;
 if(ask&&dirty()&&!window.confirm('Remix Phase 3 and replace your edits in these five description fields?'))return;
 addon=generateExtras();populate();
}
function phaseWorldChanged(p){
 if(!p)return;
 var newWorld=!world||world.seed!==p.seed;
 world=p;
 if(newWorld)remix(false);
 else {
  $('phase3ForWorld').textContent='TRANSMISSION FROM '+world.name.toUpperCase();
  // Preserve manually edited text during world-name changes.
 }
}
function fullDossier(){
 var base=val('planetDescription')||'';
 var parts=[
  base,
  'MOONS / ORBITAL SATELLITES\n'+val('phase3Moons'),
  'LOCAL FACTIONS\n'+val('phase3Factions'),
  'TRADE ROUTES\n'+val('phase3Routes'),
  'LOCAL SRTM MASCOT VARIANT\n'+val('phase3MascotText'),
  'WORLD-BASED AD CAMPAIGN\n'+val('phase3CampaignText'),
  'All sections are suggested lore subject to Game Master approval.'
 ];
 return parts.filter(Boolean).join('\n\n');
}
async function copy(){
 try{await navigator.clipboard.writeText(fullDossier());status('Full world dossier copied.');}
 catch(e){status('Clipboard blocked. Select and copy the individual text fields.');}
}
function apply(id,source){
 var el=$(id);if(!el)return status('This SRTM does not have that field.');
 if(val(id)&&val(id)!==source&&!window.confirm('Replace the current SRTM '+id+' with this planet-based version?'))return;
 el.value=source;el.dispatchEvent(new Event('input',{bubbles:true}));
 status('Applied '+id+' to the current SRTM. Use Build description to update the player-facing copy.');
}
function init(){
 if(!$('planetExpansion'))return;
 $('phase3Remix').addEventListener('click',function(){remix(true)});
 $('phase3Copy').addEventListener('click',copy);
 $('phase3ApplyMascot').addEventListener('click',function(){if(addon)apply('mascot',val('phase3MascotText'))});
 $('phase3ApplyAd').addEventListener('click',function(){if(addon)apply('adCopy',val('phase3CampaignText'))});
 Object.keys(generatedText).forEach(function(id){ /* generatedText is filled after first world */ });
 if(window.SRTMPlanetForge){
  window.SRTMPlanetForge.onChange=phaseWorldChanged;
  phaseWorldChanged(window.SRTMPlanetForge.getCurrentPlanet());
 } else status('Planet Forge is not available. Refresh the page.');
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
else init();
})();
