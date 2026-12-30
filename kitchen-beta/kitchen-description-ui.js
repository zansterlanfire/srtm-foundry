/* Custom sensory description workshop, Cosmic Commissary Kitchen v0.8 */
(()=>{
'use strict';
const api=window.KitchenDescriptions;
const $=id=>document.getElementById(id);
if(!api||!$('descriptionForm'))return;
function elem(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function say(msg){$('descriptionStatus').textContent=msg}
function options(id,values,display){const select=$(id);for(const value of values){const o=elem('option','',display?.[value]||value);o.value=value;select.appendChild(o)}}
options('descriptionFacet',api.FACETS);
options('descriptionStage',['Any stage',...api.STAGES],{prep:'Prep (d20)',cook:'Cook (d20)',serve:'Serve (d20)',finish:'Finish (d6)'});
options('descriptionOutcome',api.OUTCOMES);
function render(){
 const list=$('descriptionList');list.replaceChildren();
 const all=api.getCustom(),display=all.slice().reverse().slice(0,30);
 $('descriptionCount').textContent=all.length+' custom '+(all.length===1?'description':'descriptions')+' saved in this browser';
 if(!display.length){list.appendChild(elem('p','description-empty','No custom descriptions yet. The Kitchen uses its built-in descriptions until you add your own.'));return}
 for(const item of display){
  const card=elem('article','description-entry');
  card.dataset.entryId=item.id;
  const heading=elem('div','description-entry-heading');
  heading.appendChild(elem('strong','',item.facet));
  heading.appendChild(elem('span','',item.stage+' · '+item.outcome));
  card.appendChild(heading);
  card.appendChild(elem('p','',item.text));
  const del=elem('button','quiet','Delete');
  del.type='button';del.dataset.descriptionDelete=item.id;del.setAttribute('aria-label','Delete '+item.facet+' description');
  card.appendChild(del);list.appendChild(card);
 }
 if(all.length>30)list.appendChild(elem('p','description-empty','Showing the 30 most recent entries. Export your library to keep a full backup.'));
}
$('descriptionForm').addEventListener('submit',e=>{
 e.preventDefault();
 try{
  const {entry,saved}=api.addCustom({facet:$('descriptionFacet').value,stage:$('descriptionStage').value,
   outcome:$('descriptionOutcome').value,text:$('descriptionText').value});
  $('descriptionText').value='';
  render();window.KitchenBeta?.refreshStories?.();
  say(entry.facet+' description added. '+(saved?'Saved to this browser.':'Browser storage is blocked: export a backup.')+' It will appear whenever a matching stage and roll is shown.');
 }catch(err){say(err.message)}
});
$('descriptionList').addEventListener('click',e=>{
 const button=e.target.closest('button[data-description-delete]');if(!button)return;
 const id=button.dataset.descriptionDelete;
 if(!window.confirm('Delete this personal description?'))return;
 if(api.deleteCustom(id)){render();window.KitchenBeta?.refreshStories?.();say('Description deleted. Existing cooking rolls were not changed.');}
});
function download(name,obj){
 const blob=new Blob([JSON.stringify(obj,null,2)],{type:'application/json;charset=utf-8'});
 const url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(url),3000);
}
$('descriptionExport').addEventListener('click',()=>{
 download('cosmic-kitchen-description-library.json',api.exportData());
 say('Custom descriptions exported. Save this JSON file as a backup before changing devices.');
});
$('descriptionImportBtn').addEventListener('click',()=>$('descriptionImportFile').click());
$('descriptionImportFile').addEventListener('change',async e=>{
 const file=e.target.files?.[0];if(!file)return;
 try{
  if(file.size>1_000_000)throw Error('File too large. The maximum is 1 MB.');
  const data=JSON.parse(await file.text());
  if(!data||data.format!=='cosmic-kitchen-description-library'||!Array.isArray(data.entries))throw Error('Not a compatible description library.');
  if(api.getCustom().length&&data.entries.length&&!window.confirm('Merge custom descriptions from this backup?'))return;
  const outcome=api.importData(data);
  render();window.KitchenBeta?.refreshStories?.();
  say('Imported '+outcome.added+' new descriptions; skipped '+outcome.skipped+'.'+(outcome.saved?'':' Browser storage unavailable; export a new backup.'));
 }catch(err){say('Import failed: '+err.message)}
 finally{e.target.value=''}
});
$('descriptionText').addEventListener('input',()=>{
 const val=$('descriptionText').value.trim();
 $('descriptionPreview').textContent=val||'Example: {cook} notices a spicy aroma rising from {ingredient}.';
});
render();
say('Add a custom smell, taste, texture, appearance, mishap, or reaction. Your entries take priority when their stage and result match.');
})();