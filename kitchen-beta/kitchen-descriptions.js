/* Kitchen Sensory Storyteller v0.8. Fictional narration, no rule modifiers. */
(()=>{
'use strict';
const KEY='cosmic_commissary_kitchen_descriptions_v01';
const FACETS=['Aroma','Flavor','Texture','Appearance','Mishap','Reaction'];
const STAGES=['prep','cook','serve','finish'];
const OUTCOMES=['Any result','Trouble','Ordinary','Good','Exceptional'];
const FIELDS={prep:['Appearance','Mishap'],cook:['Aroma','Flavor','Texture','Mishap'],serve:['Appearance','Reaction'],finish:['Flavor','Texture','Appearance','Reaction','Mishap']};
const MAX=120;
let own=[],storageOK=true;
const norm=x=>String(x||'').trim().toLowerCase();
function validate(o){
 if(!o||typeof o!=='object')throw Error('Invalid description entry.');
 const facet=String(o.facet||''),stage=String(o.stage||''),outcome=String(o.outcome||''),text=String(o.text||'').trim().slice(0,280);
 if(!FACETS.includes(facet))throw Error('Choose a description type.');
 if(!['Any stage',...STAGES].includes(stage))throw Error('Choose a valid cooking stage.');
 if(stage!=='Any stage'&&!FIELDS[stage].includes(facet))throw Error(facet+' descriptions are not used during '+stage+'. Choose a different stage or Any stage.');
 if(!OUTCOMES.includes(outcome))throw Error('Choose a valid result.');
 if(text.length<8)throw Error('Description must contain at least eight characters.');
 if(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(text))throw Error('Remove hidden control characters.');
 return {facet,stage,outcome,text};
}
function persist(){try{localStorage.setItem(KEY,JSON.stringify(own));storageOK=true;return true}catch(e){storageOK=false;return false}}
try{const list=JSON.parse(localStorage.getItem(KEY)||'[]');if(Array.isArray(list))for(const raw of list.slice(0,MAX)){try{const o=validate(raw);if(own.some(x=>x.facet===o.facet&&x.stage===o.stage&&x.outcome===o.outcome&&norm(x.text)===norm(o.text)))continue;own.push({...o,id:typeof raw.id==='string'&&/^s[a-z0-9_-]{5,42}$/i.test(raw.id)?raw.id:'s'+Date.now().toString(36)+own.length})}catch(e){}}}catch(e){storageOK=false}
function hash(str){let h=2166136261;for(const ch of str){h=Math.imul(h^ch.charCodeAt(0),16777619)}return h>>>0}
function replaceTokens(str,d){
 const vars={dish:d?.name||'the meal',cook:d?.cook||'The cook',ingredient:d?.base||'the main ingredient',extra:d?.extras?.[0]||'the seasoning',method:window.KitchenStation?.METHODS?.[d?.method]||'cooking',equipment:d?.equipment||'the kitchen'};
 return str.replace(/\{(dish|cook|ingredient|extra|method|equipment)\}/gi,(m,key)=>String(vars[key.toLowerCase()]));
}
function outcome(stage,n){
 const roll=stage==='finish'?({1:1,2:7,3:10,4:14,5:18,6:20}[n]):n;
 return roll===20?'Exceptional':roll<=5?'Trouble':roll<=10?'Ordinary':'Good';
}
function character(d){
 const p=window.KitchenStation?.profile?.(d)||'general';
 const main=d?.category==='Drink'&&window.KitchenInvention?.valid(d)&&['cooler','steep'].includes(d.invention.pattern)?d.invention.parts[1]:d?.base;
 const first=window.KitchenPantry?.findByName?.(main);
 return {main,profile:p,flavor:first?.flavor?.toLowerCase()||({liquid:'aromatic',dough:'toasty',protein:'savory',grain:'mild',vegetable:'earthy',fruit:'sweet',assemble:'fresh',general:'familiar'}[p]),
 texture:first?.texture?.toLowerCase()||({liquid:'smooth',dough:'soft',protein:'tender',grain:'chewy',vegetable:'crisp',fruit:'juicy',assemble:'layered',general:'varied'}[p])};
}
function builtin(facet,stage,n,d){
 const {main,profile:p,flavor:f,texture:t}=character(d);
 const c=d.cook||'The cook',meal=d.name||'the meal',food=main||'the main ingredient',m=d.method||'simmer';
 const bad=n<=5,mid=n<=10,top=n===20,hot=['pan','bake','roast','grill','smoke'].includes(m);
 if(d.category==='Drink'){
  if(facet==='Texture')return top?'The first sip is perfectly smooth, with a finish that lingers.':
   bad?'The drink separates into uneven layers in the cup.':mid?'The drink is a little thin.':'The drink pours smoothly and feels silky on the tongue.';
  if(facet==='Reaction')return top?'A hush follows the first sip. Someone immediately asks for the recipe.':
   bad?'A guest pauses after one sip and quietly sets the cup down.':mid?'Someone takes a sip, nods and returns to the conversation.':'The first sip draws a pleased smile.';
  if(facet==='Flavor'&&mid&&!bad)return 'The '+f+' note of '+food+' fades a little too quickly between sips.';
  if(facet==='Aroma'&&m==='cold'&&!bad&&!mid)return 'The '+f+' scent of '+food+' rises from the chilled cup.';
 }
 switch(facet){
  case 'Aroma':
   return top?'A layered '+f+' aroma rolls through the kitchen, drawing curious faces toward the meal.':
    bad?(hot?'A hint of scorching overtakes the intended '+f+' aroma.':'The smell of '+food+' is uneven: one note is far stronger than the rest.'):
    mid?'A mild '+f+' smell rises from the dish, though it is not particularly inviting.':
    'The scent of '+food+' settles into a warm '+f+' fragrance that makes waiting difficult.';
  case 'Flavor':
   return top?'The first taste has extraordinary depth: the '+f+' notes come through exactly as intended.':
    bad?'The flavors of '+food+' clash; the '+f+' side of the meal is badly out of balance.':
    mid?'There is a hint of '+f+' flavor, but it is faint or uneven across the bites.':
    'The '+f+' notes of '+food+' blend comfortably with the other ingredients.';
  case 'Texture':
   return top?'Every bite has the intended texture, with delightful contrasts that feel carefully planned.':
    bad?(p==='liquid'?'The liquid has separated awkwardly, leaving an uneven mouthfeel.':hot?'Some pieces of '+food+' are too dry or unevenly cooked.':'The '+t+' texture has turned oddly lumpy or inconsistent.'):
    mid?'The texture is edible, but some bites are noticeably firmer or softer than others.':
    'The '+t+' texture holds together beautifully and gives the dish a satisfying feel.';
  case 'Appearance':
   return top?'The dish is arranged with exceptional color and precision; it is beautiful even before tasting.':
    bad?'The presentation is crooked and uneven, with a messy edge that no garnish quite hides.':
    mid?'The portions are practical rather than elegant, with a few uneven shapes.':
    'The colors and arrangement look inviting, and the meal feels thoughtfully prepared.';
  case 'Mishap':
   return n===1?(m==='cold'?'A bowl tips during assembly and ingredients scatter across the worktop.':m==='boil'?'The pot boils over, sending everyone scrambling for a cloth.':m==='smoke'?'A thick puff of smoke suddenly hides the workstation.':'One poorly timed motion sends the ingredients flying across the station.'):
    n<=5?(m==='bake'?'One corner browns too quickly and needs rescuing.':m==='steam'?'A burst of steam fogs the work area.':'A spilled pinch of seasoning forces '+c+' to improvise.'):'';
  case 'Reaction':
   return top?'A hush follows the first bite, then delighted questions and requests for another serving.':
    bad?'A guest pauses over the first bite, raises an eyebrow, and offers a polite smile.':
    mid?'Someone tastes the food, nods, and quietly returns to the conversation.':
    'The table relaxes, and a pleased smile travels from one diner to another.';
  default:return '';
 }
}
function detailsFor(stage,n,d){
 if(!STAGES.includes(stage)||!Number.isInteger(n))return [];
 if((stage==='finish'&&(n<1||n>6))||(stage!=='finish'&&(n<1||n>20)))return [];
 const simulated=stage==='finish'?({1:1,2:7,3:10,4:14,5:18,6:20}[n]):n;
 const level=outcome(stage,n);
 return FIELDS[stage].filter(f=>f!=='Mishap'||simulated<=5).map(facet=>{
  const matches=own.filter(x=>x.facet===facet&&(x.stage==='Any stage'||x.stage===stage)&&(x.outcome==='Any result'||x.outcome===level));
  const entry=matches.length?matches[hash([d?.name,d?.base,stage,n,facet,own.length].join('|'))%matches.length]:null;
  return {facet,stage,result:n,custom:!!entry,text:entry?replaceTokens(entry.text,d):builtin(facet,stage,simulated,d)};
 }).filter(x=>x.text);
}
function stageText(stage,n,d){return detailsFor(stage,n,d).map(x=>x.text).join(' ')}
function addCustom(o){if(own.length>=MAX)throw Error('Maximum 120 personal descriptions. Export a backup first.');
 const item=validate(o);if(own.some(x=>x.facet===item.facet&&x.stage===item.stage&&x.outcome===item.outcome&&norm(x.text)===norm(item.text)))throw Error('This description already exists.');
 const entry={...item,id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,9)};own.push(entry);return {entry,saved:persist()}
}
function deleteCustom(id){const count=own.length;own=own.filter(x=>x.id!==id);if(own.length===count)return false;persist();return true}
function exportData(){return {format:'cosmic-kitchen-description-library',version:1,exportedAt:new Date().toISOString(),entries:own.slice()}}
function importData(data){if(data?.format!=='cosmic-kitchen-description-library'||!Array.isArray(data.entries))throw Error('This is not a compatible description backup.');
 let added=0,skipped=0;for(const x of data.entries.slice(0,200)){try{if(own.length>=MAX){skipped++;continue;}const d=validate(x);
 if(own.some(item=>item.facet===d.facet&&item.stage===d.stage&&item.outcome===d.outcome&&norm(item.text)===norm(d.text))){skipped++;continue;}
 own.push({...d,id:'s'+Date.now().toString(36)+Math.random().toString(36).slice(2,9)});added++;}catch(e){skipped++}}
 return {added,skipped,saved:persist()}
}
window.KitchenDescriptions={version:'0.8',FACETS,STAGES,OUTCOMES,FIELDS,detailsFor,stageText,addCustom,deleteCustom,
 getCustom:()=>own.slice(),exportData,importData,storageOK:()=>storageOK};
})();