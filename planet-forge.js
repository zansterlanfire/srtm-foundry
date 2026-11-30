/* SRTM Planet Forge. Self-contained, offline, setting-neutral. */
(function () {
'use strict';
function $(id){return document.getElementById(id)}
function val(id){var el=$(id);return el?String(el.value||'').trim():''}
function pick(a){return a[Math.floor(Math.random()*a.length)]}
var defs={
 garden:{type:'lush garden world',colors:['#82e6a5','#49a96f','#1c4b50','#e9ffe4'],air:['breathable, with pollen-rich seasons','humid and breathable'],grav:['standard gravity','slightly light gravity'],climate:['warm valleys and long harvests','seasonal rains and dense forests'],people:['farm communes and orchard towns','agriculture guilds and food traders'],exports:['preserved fruit and staple proteins','spices and nutrient crops'],travel:['produce shipments crowd the port','market days follow the harvest']},
 desert:{type:'desert mining world',colors:['#ffd494','#d48255','#70354e','#fff3d8'],air:['dry and dusty','filtered around colony hubs'],grav:['near-standard gravity','heavy gravity'],climate:['hot days and freezing nights','dust storms and brief oasis seasons'],people:['mining caravans and sheltered ports','nomadic traders and ore processors'],exports:['desert minerals','heatproof ration packaging'],travel:['check the dust forecast','carry plenty of water']},
 ice:{type:'frozen frontier moon',colors:['#ecfcff','#92cbed','#467caf','#ffffff'],air:['thin and cold','regulated inside heated habitats'],grav:['light gravity','near-standard gravity'],climate:['long polar nights','ice storms and short thaws'],people:['research crews and ice haulers','small heated mining communities'],exports:['water ice and thermal supplies','cold-storage compounds'],travel:['thermal gear is essential','blizzards delay shuttles']},
 ocean:{type:'oceanic trade world',colors:['#8af7ea','#28a6c7','#1c4275','#e9fffb'],air:['humid and breathable','salt-rich sea air'],grav:['standard gravity','slightly low gravity'],climate:['island monsoons and deep currents','gentle coasts and violent offshore storms'],people:['floating port cities','island merchants and marine researchers'],exports:['marine proteins and preserved fruit','water systems and ocean spices'],travel:['platform docks close in rough weather','shuttle ferries serve the floating ports']},
 industrial:{type:'industrial refinery world',colors:['#f7b279','#c86e57','#592d52','#ffe2b3'],air:['hazy around factories','filtered in the city domes'],grav:['standard gravity','heavy gravity'],climate:['smoky manufacturing basins','harsh quarry weather'],people:['machinists and shift workers','ore haulers and fabrication guilds'],exports:['ration machinery and packaging','processed ore and engine components'],travel:['expect freight inspections','most markets stay open around the clock']},
 orbital:{type:'orbital station network',colors:['#9fc8ff','#557fc5','#1c3064','#f2faff'],air:['regulated habitat atmosphere','pressurized life-support systems'],grav:['habitat spin gravity','microgravity docks and artificial gravity'],climate:['controlled station interiors','artificially managed temperatures'],people:['couriers, merchants and station families','fabricator crews and cargo handlers'],exports:['custom ration cartridges','refurbished containers and replacement parts'],travel:['allow extra time for docking','airlock maintenance changes shuttle routes']},
 frontier:{type:'frontier supply colony',colors:['#b3d897','#708e72','#375052','#f3fbd2'],air:['breathable in settlement valleys','thin outside habitat domes'],grav:['slightly low gravity','near-standard gravity'],climate:['long dry seasons and sudden storms','settled valleys and rugged wilderness'],people:['homesteaders and survey teams','small mining towns and supply crews'],exports:['field supplies and durable foods','regional minerals and spare parts'],travel:['carry supplies between ports','remote shuttles run irregularly']},
 volcanic:{type:'volcanic forge world',colors:['#ffb56c','#e25a4c','#51223a','#ffeba8'],air:['ash-heavy near rifts','regulated underground'],grav:['heavy gravity','standard gravity'],climate:['magma-rift heat and ash seasons','geothermal valleys and basalt plateaus'],people:['forge workers and thermal engineers','underground mining communities'],exports:['heat shields and alloys','fire-resistant containers'],travel:['avoid restricted lava zones','thermal warnings change quickly']},
 gas:{type:'gas-giant habitat system',colors:['#f9d8a8','#c98d9e','#584a8b','#fff4d8'],air:['unbreathable below; enclosed habitat air','regulated atmosphere in orbital settlements'],grav:['spinning habitat gravity','artificial gravity at docking rings'],climate:['violent storm bands outside habitats','controlled climates inside orbital stations'],people:['gas harvesters and port traders','orbital service crews'],exports:['atmospheric fuel compounds','pressure-safe food containers'],travel:['stay on approved shuttle lanes','storm belts restrict atmospheric flights']},
 resort:{type:'luxury resort world',colors:['#ffd5e6','#d78dd0','#5f4a92','#fff4f8'],air:['pleasant and breathable','regulated in premium habitat domes'],grav:['comfortable light gravity','standard gravity'],climate:['gentle coastal seasons','warm resort islands'],people:['tourists and hospitality workers','collectors and leisure merchants'],exports:['premium wrapper editions','boutique flavor concentrates'],travel:['prices climb near major resorts','festival weeks fill the spaceport']}
};
var first=['Astra','Vel','Nexa','Mira','Caelo','Oris','Luma','Eidon','Thal','Khar','Cinder','Brin','Solis','Nyx','Runa','Vesper','Helio','Zora'];
var last=['Prime','Haven','Delta','Reach','Gate','Bloom','Fall','March','Point','Spire','Crossing','Anchor','Vista','Drift'];
var sourceLabels={srtm:'SRTM origin',maker:'manufacturer headquarters',machine:'machine location',random:'unlinked random world'};
var state=null,generatedText='';
window.SRTMPlanetForge={getCurrentPlanet:function(){return state;},onChange:null};
function sourceMode(){return val('planetSourceMode')||'srtm'}
function getSource(mode){
 mode=mode||sourceMode();
 var origin=val('origin'),maker=val('producerName')||val('maker'),hq=val('producerHome'),machine=val('machineLocation');
 if(mode==='maker')return {mode:mode,place:hq||origin,associated:maker,explicit:!!hq,context:hq?'Using manufacturer headquarters.':origin?'Headquarters are blank; using SRTM origin as a provisional hint.':'No HQ or origin entered; using a fresh suggestion.'};
 if(mode==='machine')return {mode:mode,place:machine,associated:val('machineModel'),explicit:!!machine,context:machine?'Using the existing machine location.':'Machine location is empty; using a new suggestion.'};
 if(mode==='srtm')return {mode:mode,place:origin,associated:val('maker'),explicit:!!origin,context:origin?'Using the current SRTM origin.':'No SRTM origin entered; using a new suggestion.'};
 return {mode:'random',place:'',associated:'',explicit:false,context:'Not linked to any existing campaign field.'};
}
function infer(text){
 var t=String(text||'').toLowerCase();
 if(/gas.?giant|storm.?band|cloud.?belt/.test(t))return 'gas';
 if(/frozen|glaci|cryog|ice.?bound|snow|ice moon/.test(t))return 'ice';
 if(/ocean|sea.?farm|archipel|tidal|waterworld|marine|island/.test(t))return 'ocean';
 if(/volcan|lava|magma|basalt|geotherm/.test(t))return 'volcanic';
 if(/shipboard|orbit|space.?station|spaceport|starport|docking|dock|shuttle|hangar|station/.test(t))return 'orbital';
 if(/resort|luxur|touris|leisure|holiday/.test(t))return 'resort';
 if(/garden|orchard|agric|farmland|farm|crop|greenhouse|fruit/.test(t))return 'garden';
 if(/desert|sand|dune|arid/.test(t))return 'desert';
 if(/industrial|refin|mine|mining|quarry|forge|foundry|factory|fabricat|smelt/.test(t))return 'industrial';
 if(/frontier|outpost|colony|border|remote|settler/.test(t))return 'frontier';
 return null;
}
function readout(){
 var s=getSource();
 $('planetLinkedLabel').textContent=sourceLabels[s.mode]+': '+(s.place||'not specified');
 $('planetLinkedDetail').textContent=s.context+(s.associated?' Related name: '+s.associated+'.':'');
 if(state&&(state.source.mode!==s.mode||state.source.place!==s.place))$('planetSourceHint').textContent='Source changed; use Match selected source to generate a new connected world.';
 else $('planetSourceHint').textContent='Matched worlds are suggestions only. No source fields change until you choose Apply.';
}
function create(matched){
 var s=matched?getSource():getSource('random');
 var kind=matched?(infer(s.place)||(!s.place?infer(s.associated):null)):null;
 if(!kind)kind=pick(Object.keys(defs));
 var d=defs[kind];
 return {name:pick(first)+' '+pick(last),kind:kind,type:d.type,
 atmosphere:pick(d.air),gravity:pick(d.grav),climate:pick(d.climate),people:pick(d.people),
 exportGood:pick(d.exports),travel:pick(d.travel),source:s,
 ring:kind==='gas'||(kind==='orbital'?Math.random()<.75:Math.random()<.4),
 moons:1+Math.floor(Math.random()*4),tilt:Math.random()*.7-.35,
 seed:Math.floor(Math.random()*4294967295),colors:d.colors};
}
function description(p){
 var s=p.source, t=p.name.toUpperCase()+'\n';
 t+='Type: '+p.type+'.\nAtmosphere: '+p.atmosphere+'.\nGravity: '+p.gravity+
 '.\nClimate: '+p.climate+'.\nPopulation: '+p.people+'.\nMain export: '+p.exportGood+'.\nTravel note: '+p.travel+'.\n';
 if(s.mode!=='random'&&(s.place||s.associated)){
  t+='\nInspired by '+sourceLabels[s.mode]+': '+(s.place||'unspecified')+'.';
  if(s.associated)t+=' Related manufacturer or machine: '+s.associated+'.';
 }
 t+='\n\nGM suggestion only. This entry is not official campaign lore unless approved.';
 return t;
}
function rand(seed){var x=seed>>>0||123456789;return function(){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)/4294967296;};}
function planetCanvas(canvas,p){
 if(!canvas||!canvas.getContext)return;
 var ctx=canvas.getContext('2d');if(!ctx)return;
 var W=620,H=340,dpr=Math.min(2,window.devicePixelRatio||1),rng=rand(p.seed),c=p.colors;
 canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
 var sky=ctx.createLinearGradient(0,0,W,H);sky.addColorStop(0,'#08101f');sky.addColorStop(.55,'#152044');sky.addColorStop(1,'#060d1a');
 ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
 var glow=ctx.createRadialGradient(310,175,10,310,175,280);glow.addColorStop(0,c[1]+'77');glow.addColorStop(1,'#00001100');ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
 for(var i=0;i<145;i++){ctx.beginPath();ctx.arc(rng()*W,rng()*H,rng()<.87?.55:1.3,0,2*Math.PI);ctx.fillStyle='rgba(240,247,255,'+(.18+rng()*.65).toFixed(2)+')';ctx.fill();}
 var x=310,y=171,r=118;
 function ring(front){
  if(!p.ring)return;
  ctx.save();ctx.translate(x,y);ctx.rotate(p.tilt);
  if(front){ctx.beginPath();ctx.rect(-230,0,460,200);ctx.clip();}
  [[196,65,8,c[3]+'99'],[208,72,2,'#e3faff77'],[181,58,3,c[0]+'99']].forEach(function(q){
    ctx.beginPath();ctx.ellipse(0,0,q[0],q[1],0,0,2*Math.PI);ctx.lineWidth=q[2];ctx.strokeStyle=q[3];ctx.stroke();
  });
  ctx.restore();
 }
 ring(false);
 ctx.save();ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.clip();
 var surf=ctx.createLinearGradient(x-r,y-r,x+r,y+r);
 surf.addColorStop(0,c[3]);surf.addColorStop(.25,c[0]);surf.addColorStop(.7,c[1]);surf.addColorStop(1,c[2]);ctx.fillStyle=surf;ctx.fillRect(x-r,y-r,2*r,2*r);
 if(['gas','desert','industrial'].includes(p.kind)){
  for(i=0;i<23;i++){
   ctx.beginPath();ctx.ellipse(x+(rng()-.5)*30,y-r+rng()*r*2,155,3+rng()*11,(rng()-.5)*.15,0,2*Math.PI);
   ctx.fillStyle=(i%4===0?c[3]:c[2])+Math.floor(35+rng()*100).toString(16).padStart(2,'0');ctx.fill();
  }
 } else {
  for(i=0;i<54;i++){
   ctx.beginPath();ctx.ellipse(x+(rng()*2-1)*r,y+(rng()*2-1)*r,5+rng()*39,3+rng()*25,rng()*3,0,2*Math.PI);
   ctx.fillStyle=(i%5===0?c[3]:c[2])+Math.floor(18+rng()*105).toString(16).padStart(2,'0');ctx.fill();
  }
 }
 if(p.kind==='ice'){
  ctx.fillStyle='#f4fbffb0';ctx.beginPath();ctx.ellipse(x,y-r+12,r*.8,24,0,0,2*Math.PI);ctx.fill();
  ctx.beginPath();ctx.ellipse(x,y+r-12,r*.77,23,0,0,2*Math.PI);ctx.fill();
 }
 for(i=0;i<16;i++){
  ctx.beginPath();ctx.ellipse(x+(rng()-.5)*220,y+(rng()-.5)*200,12+rng()*22,1+rng()*5,(rng()-.5)*.3,0,2*Math.PI);
  ctx.fillStyle='#ffffff'+Math.floor(13+rng()*30).toString(16).padStart(2,'0');ctx.fill();
 }
 var shade=ctx.createRadialGradient(x-45,y-50,20,x+50,y+40,205);
 shade.addColorStop(0,'#ffffff00');shade.addColorStop(.55,'#07102217');shade.addColorStop(1,'#02091bf8');
 ctx.fillStyle=shade;ctx.fillRect(x-r,y-r,r*2,r*2);ctx.restore();ring(true);
 var moonPositions=[[102,84,19],[526,254,14],[520,70,12],[110,270,15]];
 for(i=0;i<p.moons;i++){
  var spot=moonPositions[i]||[95,170,12],mx=spot[0],my=spot[1],rr=spot[2],m=ctx.createRadialGradient(mx-6,my-6,1,mx+2,my+2,rr);
  m.addColorStop(0,'#f9fdff');m.addColorStop(.5,'#a2b9d1');m.addColorStop(1,'#30415d');
  ctx.fillStyle=m;ctx.beginPath();ctx.arc(mx,my,rr,0,2*Math.PI);ctx.fill();
 }
 ctx.strokeStyle=c[0]+'aa';ctx.lineWidth=1;ctx.beginPath();ctx.arc(x,y,r+.5,0,2*Math.PI);ctx.stroke();
}
function mission(p){
 var canvas=$('hudPlanetCanvas');
 if(canvas){
  var parent=canvas.closest('.mission-planet');
  if(parent)parent.classList.add('has-live-canvas');
  planetCanvas(canvas,p);
 }
 if($('hudPlanetLabel'))$('hudPlanetLabel').textContent=p.name.toUpperCase()+' / '+p.kind.toUpperCase();
}
function show(p,refresh){
 var old=generatedText;state=p;
 $('planetNameInput').value=p.name;
 [['planetTypeValue','type'],['planetAtmosValue','atmosphere'],['planetGravityValue','gravity'],['planetClimateValue','climate'],['planetPeopleValue','people'],['planetTradeValue','exportGood'],['planetTravelValue','travel']].forEach(function(e){$(e[0]).textContent=p[e[1]];});
 $('planetVisualLabel').textContent=p.kind.toUpperCase()+' / '+(p.ring?'RINGED':'UNRINGED')+' / '+p.moons+' MOON'+(p.moons===1?'':'S');
 planetCanvas($('planetCanvas'),p);mission(p);
 generatedText=description(p);
 if(refresh||!val('planetDescription')||val('planetDescription')===old)$('planetDescription').value=generatedText;
 readout();
 if(typeof window.SRTMPlanetForge.onChange==='function')window.SRTMPlanetForge.onChange(p);
}
function status(t){$('planetStatus').textContent=t;}
function generate(matched){
 show(create(matched),true);
 if(!matched)$('planetSourceHint').textContent='Independent random world, not linked to the selected location. Use Match selected source to reconnect it.';
 status(matched?'New world matched to the selected origin. Other campaign fields were not changed.':'New unlinked random world generated.');
}
function apply(id,format){
 if(!state)return;
 var el=$(id);if(!el){status('Destination field unavailable.');return;}
 var newValue=format(state);
 if(val(id)&&val(id)!==newValue&&!window.confirm('Replace the existing location with '+newValue+'?'))return;
 el.value=newValue;el.dispatchEvent(new Event('input',{bubbles:true}));
 $('planetSourceMode').value=id==='origin'?'srtm':id==='producerHome'?'maker':'machine';
 readout();status('Planet applied to '+sourceLabels[sourceMode()]+'. Please review before using as canon.');
}
async function copy(){
 if(!state){status('Generate a planet first.');return;}
 try{await navigator.clipboard.writeText(val('planetDescription')||description(state));status('Planet description copied.');}
 catch(e){
  var box=$('planetDescription');box.focus();box.select();
  try{document.execCommand('copy');status('Selected and copied where supported.');}
  catch(ex){status('Select and copy the description manually.');}
 }
}
function init(){
 if(!$('planetStudio'))return;
 $('planetSourceMode').addEventListener('change',readout);
 $('planetMatch').addEventListener('click',function(){generate(true)});
 $('planetRandom').addEventListener('click',function(){generate(false)});
 $('planetCopy').addEventListener('click',copy);
 $('planetNameInput').addEventListener('input',function(){
   if(!state)return;
   var old=generatedText;state.name=val('planetNameInput')||'Unnamed World';
   generatedText=description(state);
   if(!val('planetDescription')||val('planetDescription')===old)$('planetDescription').value=generatedText;
   mission(state);
   if(typeof window.SRTMPlanetForge.onChange==='function')window.SRTMPlanetForge.onChange(state);
 });
 $('planetUseOrigin').addEventListener('click',function(){apply('origin',function(p){return p.name})});
 $('planetUseMaker').addEventListener('click',function(){apply('producerHome',function(p){return p.name})});
 $('planetUseMachine').addEventListener('click',function(){apply('machineLocation',function(p){return 'a ration kiosk at '+p.name+' main port'})});
 ['origin','maker','producerHome','producerName','machineLocation','machineModel'].forEach(function(id){
   var e=$(id);if(e){e.addEventListener('input',readout);e.addEventListener('change',readout);}
 });
 if($('generate'))$('generate').addEventListener('click',function(){
   readout();$('planetSourceHint').textContent='Ration details changed. Click Match selected source when you want a new linked planet.';
 });
 generate(true);
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
