/* SRTM Foundry • Four-View Selector Board
   The GM selects what to see in four independent drop-down windows.
   Original tools, form values, listeners, and generated lore remain in the DOM.
   This intentionally replaces the complex drag-and-drop layout editor. */
(() => {
  'use strict';
  const STORE='srtm_foundry_four_views_v1';
  const DEFAULT=['seasonalMenu','packetBuilderCard','descriptionCard','missionConsole'];
  const GROUPS=[
    ['Everyday tools',[
      ['seasonalMenu','Seasonal SRTM Menu'],
      ['packetBuilderCard','Generate an SRTM'],
      ['descriptionCard','Description & Wrapper'],
      ['missionConsole','Mission Control Scanner'],
      ['savedPacketsCard','Saved SRTMs & Backups'],
      ['worldBuilderCard','Producer & Vending Machine Maker'],
      ['planetStudio','Planet Forge'],
      ['guideCard','How to Use']
    ]],
    ['Ration details',[
      ['rationFormModule','Ingredients & Preparation'],
      ['creativeStudioModule','Creative Studio / Fun Facts'],
      ['descriptionOutputModule','Ration Description & Downloads'],
      ['packetArtModule','Packet Art Preview'],
      ['worldSettingsModule','Campaign & Currency Settings']
    ]],
    ['Spaceport & seasons',[
      ['seasonClockModule','Clock & Seasonal Settings'],
      ['seasonSpecialsModule','Seasonal Specials'],
      ['missionVisualModule','Live Scan & Ration Product'],
      ['missionDataModule','Flavor, Serving & Facts'],
      ['missionCommsModule','Crew Chatter & Advertisements']
    ]],
    ['Planet intelligence',[
      ['planetVisualModule','Planet View & Origin'],
      ['planetFactsModule','Planet Facts & Locations'],
      ['planetMoonModule','Moons'],
      ['planetFactionModule','Factions'],
      ['planetTradeModule','Trade Routes'],
      ['planetMascotModule','Local Mascot'],
      ['planetAdModule','Planet Advertising']
    ]],
    ['Manufacturers & collections',[
      ['producerEditorModule','Producer / Machine Editor'],
      ['producerResultModule','Producer Descriptions & Exports'],
      ['savedLibraryModule','Saved Ration Catalog']
    ]]
  ];
  const LABELS=new Map(GROUPS.flatMap(group=>group[1]));
  const IDS=new Set(LABELS.keys());
  const MAIN=new Set(GROUPS[0][1].map(([id])=>id));
  const SUB=[...IDS].filter(id=>!MAIN.has(id));
  const byId=id=>document.getElementById(id);
  const main=document.querySelector('main.layout');
  if(!main)return;

  // Identify all eight original cards before changing the page structure.
  const originals=[...main.children].filter(node=>node.classList.contains('card'));
  const unnamed=['worldBuilderCard','savedPacketsCard','guideCard'];
  let number=0;
  const cards=new Map();
  for(const card of originals){
    if(!card.id)card.id=unnamed[number++]||('otherCard'+number);
    if(MAIN.has(card.id))cards.set(card.id,card);
  }
  if(MAIN.size!==cards.size){
    console.warn('SRTM selector board: some core panels are missing. Original layout is preserved.');
    return;
  }

  const modules=new Map(),anchors=new Map();
  function attachExisting(id,element){
    if(!element?.parentNode)return false;
    const anchor=document.createComment('SRTM home: '+id);
    element.parentNode.insertBefore(anchor,element);
    anchors.set(id,anchor);modules.set(id,element);
    return true;
  }
  function bundle(id,elements){
    const parts=elements.filter(Boolean);
    if(!parts.length)return;
    const parent=parts[0].parentElement;
    if(!parent||parts.some(node=>node.parentElement!==parent))return;
    const element=document.createElement('section');
    element.id=id;element.className='srtm-selectable-section';
    element.setAttribute('aria-label',LABELS.get(id));
    parent.insertBefore(element,parts[0]);
    for(const node of parts)element.appendChild(node);
    attachExisting(id,element);
    return element;
  }
  function bundleRange(id,first,limit){
    if(!first?.parentElement)return;
    const parts=[];
    for(let node=first;node&&node!==limit;node=node.nextSibling)parts.push(node);
    if(limit && !parts.length)return;
    return bundle(id,parts);
  }
  // Move existing nodes, never rebuild their fields or clone their listeners.
  const packetForm=byId('packetFields');
  if(packetForm){
    const studio=byId('creativeStudio');
    if(studio){
      const group=bundle('creativeStudioModule',[studio]);
      // The normal builder listens on the form. Preserve that connection
      // even when the Creative Studio appears in another selected view.
      group?.addEventListener('input',()=>{
        if(!packetForm.contains(group))
          packetForm.dispatchEvent(new Event('input',{bubbles:true}));
      });
      group?.addEventListener('change',()=>{
        if(!packetForm.contains(group))
          packetForm.dispatchEvent(new Event('change',{bubbles:true}));
      });
    }
    bundle('rationFormModule',[packetForm]);
  }
  const description=cards.get('descriptionCard');
  if(description){
    const rules=[...description.children].filter(node=>node.tagName==='HR');
    const firstArt=rules[0],firstWorld=rules[1];
    const descStart=[...description.children].find(node=>node.querySelector?.('#description'));
    if(descStart&&firstArt)bundleRange('descriptionOutputModule',descStart,firstArt);
    if(firstArt&&firstWorld)bundleRange('packetArtModule',firstArt,firstWorld);
    if(firstWorld)bundleRange('worldSettingsModule',firstWorld,null);
  }
  const seasons=cards.get('seasonalMenu');
  if(seasons){
    const clock=seasons.querySelector('.seasonal-clock'),settings=seasons.querySelector('.seasonal-settings');
    if(clock&&settings)bundle('seasonClockModule',[clock,settings]);
    const deco=byId('seasonDecor'),last=byId('seasonalStatus');
    if(deco&&last)bundleRange('seasonSpecialsModule',deco,last.nextSibling);
  }
  const missionCols=cards.get('missionConsole')?.querySelector('.mission-columns');
  if(missionCols){
    const parts=[...missionCols.children].filter(node=>node.nodeType===1);
    ['missionVisualModule','missionDataModule','missionCommsModule'].forEach((id,i)=>{
      if(parts[i])bundle(id,[parts[i]]);
    });
  }
  const planetCols=cards.get('planetStudio')?.querySelector('.planet-station-layout');
  if(planetCols){
    const parts=[...planetCols.children].filter(node=>node.nodeType===1);
    if(parts[0])bundle('planetVisualModule',[parts[0]]);
    if(parts[1])bundle('planetFactsModule',[parts[1]]);
  }
  const producerCard=cards.get('worldBuilderCard');
  if(producerCard){
    const tabs=producerCard.querySelector('.tabs'),manufacturer=byId('manufacturerForm'),machine=byId('machineForm');
    if(tabs&&manufacturer&&machine)bundle('producerEditorModule',[tabs,manufacturer,machine]);
    const actions=[...producerCard.children].find(node=>node.classList?.contains('actions'));
    if(actions)bundleRange('producerResultModule',actions,null);
  }
  const savedList=byId('savedList'),savedStatus=byId('savedStatus');
  if(savedList&&savedStatus)bundleRange('savedLibraryModule',savedList,savedStatus.nextSibling);
  for(const id of SUB){
    if(modules.has(id))continue;
    const section=byId(id);
    if(section)attachExisting(id,section);
  }
  const missing=SUB.filter(id=>!modules.has(id));
  if(missing.length){
    console.warn('SRTM selector board: some optional views are unavailable:',missing);
  }

  // Only offer sections which exist. All major panels remain available.
  const available=new Set([...cards.keys(),...modules.keys()]);
  const vault=document.createElement('div');vault.id='srtmViewVault';vault.hidden=true;
  vault.setAttribute('aria-hidden','true');
  const board=document.createElement('div');board.className='srtm-view-grid';board.id='srtmViewGrid';
  const intro=document.createElement('div');intro.className='srtm-view-intro';
  const note=document.createElement('div');note.className='srtm-view-copy';
  const title=document.createElement('strong');title.textContent='FOUR WINDOWS. YOUR CHOICE.';
  const subtitle=document.createElement('span');
  subtitle.textContent='Pick a tool in each dropdown. Only your chosen tools are shown; nothing is deleted.';
  note.append(title,subtitle);
  const buttons=document.createElement('div');buttons.className='srtm-view-actions';
  function button(text,fn){
    const el=document.createElement('button');el.type='button';el.textContent=text;el.className='secondary';
    el.addEventListener('click',fn);return el;
  }
  const reset=button('Reset 4 views',resetViews);
  const copy=button('Copy view setup',copySetup);
  buttons.append(copy,reset);
  intro.append(note,buttons);
  const status=document.createElement('div');status.className='srtm-view-status';
  status.setAttribute('role','status');status.setAttribute('aria-live','polite');
  const windows=[];
  const views=readSaved();
  let focused=-1;

  function validSlots(raw){
    if(!Array.isArray(raw)||raw.length!==4)return DEFAULT.slice();
    const slots=raw.map(value=>typeof value==='string'&&available.has(value)?value:'');
    const seen=new Set();
    for(let i=0;i<slots.length;i++){
      if(slots[i]&&seen.has(slots[i]))slots[i]='';
      if(slots[i])seen.add(slots[i]);
    }
    return slots;
  }
  function readSaved(){
    try{const data=JSON.parse(localStorage.getItem(STORE)||'null');return validSlots(data?.slots)}
    catch(e){return DEFAULT.slice()}
  }
  function store(){
    try{localStorage.setItem(STORE,JSON.stringify({version:1,slots:views.slice()}))}
    catch(e){setStatus('Views work normally, but this browser prevented saving preferences.')}
  }
  function setStatus(value){status.textContent=value}
  function buildOptions(select){
    const empty=document.createElement('option');empty.value='';empty.textContent='Choose a tool...';
    select.appendChild(empty);
    for(const [groupName,entries] of GROUPS){
      const optgroup=document.createElement('optgroup');optgroup.label=groupName;
      for(const [id,label] of entries){
        if(!available.has(id))continue;
        const option=document.createElement('option');option.value=id;option.textContent=label;
        optgroup.appendChild(option);
      }
      if(optgroup.children.length)select.appendChild(optgroup);
    }
  }
  for(let i=0;i<4;i++){
    const column=document.createElement('section');column.className='srtm-view-column';
    column.setAttribute('aria-label','View '+(i+1));
    const head=document.createElement('div');head.className='srtm-view-head';
    const label=document.createElement('label');label.htmlFor='srtmViewSelect'+i;
    label.textContent='WINDOW '+(i+1);
    const select=document.createElement('select');select.id='srtmViewSelect'+i;
    select.setAttribute('aria-label','Select what to show in window '+(i+1));
    buildOptions(select);
    select.addEventListener('change',()=>choose(i,select.value));
    const focus=button('Focus',()=>toggleFocus(i));
    focus.className='srtm-focus-button secondary';
    focus.setAttribute('aria-label','Show window '+(i+1)+' full width');
    const controls=document.createElement('div');controls.className='srtm-view-controls';
    controls.append(select,focus);
    head.append(label,controls);
    const content=document.createElement('div');content.className='srtm-view-content';
    const empty=document.createElement('p');empty.className='srtm-view-empty';
    empty.textContent='Choose what you want to explore above.';
    column.append(head,content);board.appendChild(column);
    windows.push({column,select,content,focus,empty});
  }
  // The archive contains only unselected content. Everything stays in the
  // document and can be selected again without regenerating or losing edits.
  for(const card of cards.values())vault.appendChild(card);
  main.replaceChildren(intro,status,board,vault);
  main.classList.add('srtm-simple-board');

  function restoreToOriginal(id,node){
    const marker=anchors.get(id);
    if(marker?.parentNode)marker.parentNode.insertBefore(node,marker.nextSibling);
  }
  function render(){
    const selected=new Set(views);
    // First return unselected inner sections to their actual homes.
    for(const id of SUB){
      if(selected.has(id))continue;
      const node=modules.get(id);if(node)restoreToOriginal(id,node);
    }
    // Unselected whole cards are parked after the inner sections return.
    for(const [id,node] of cards){
      if(!selected.has(id))vault.appendChild(node);
    }
    // Move selected whole cards into their windows.
    for(let i=0;i<4;i++){
      const id=views[i],parent=cards.get(id);
      if(parent)windows[i].content.appendChild(parent);
    }
    // Move selected independent sections into the selected windows.
    for(let i=0;i<4;i++){
      const id=views[i],section=modules.get(id);
      if(section)windows[i].content.appendChild(section);
    }
    for(let i=0;i<4;i++){
      const w=windows[i],id=views[i];
      w.select.value=id;
      if(!id){
        w.content.replaceChildren(w.empty);
      } else {
        if(w.empty.parentNode===w.content)w.empty.remove();
      }
      w.column.classList.toggle('srtm-view-focused',focused===i);
      w.focus.textContent=focused===i?'Show all 4':'Focus';
      w.focus.setAttribute('aria-label',focused===i?'Return to all four windows':'Focus window '+(i+1));
    }
    board.classList.toggle('srtm-view-focus-mode',focused!==-1);
  }
  function choose(index,id){
    if(id&&!available.has(id))id='';
    const old=views[index];
    const other=id?views.findIndex((value,i)=>i!==index&&value===id):-1;
    if(other>=0){
      views[other]=old;
      setStatus('Those two windows were swapped. Your other selections are preserved.');
    }else{
      setStatus(id?LABELS.get(id)+' is now shown in window '+(index+1)+'.':'Window '+(index+1)+' is clear.');
    }
    views[index]=id;render();store();
  }
  function toggleFocus(i){
    focused=focused===i?-1:i;render();
    setStatus(focused===-1?'All four windows are visible.':'Window '+(i+1)+' is expanded. Select Show all 4 to return.');
  }
  function resetViews(){
    focused=-1;
    for(let i=0;i<4;i++)views[i]=DEFAULT[i];
    render();store();
    setStatus('Four default windows restored. Every other tool is still in the dropdowns.');
  }
  async function copySetup(){
    const code='SRTM-VIEWS-1:'+views.join(',');
    try{
      await navigator.clipboard.writeText(code);
      setStatus('View setup copied. Paste it into a message if you want to share your four choices.');
    }catch(e){
      const temp=document.createElement('textarea');temp.value=code;
      temp.style.position='fixed';temp.style.opacity='0';document.body.appendChild(temp);
      temp.select();
      if(document.execCommand?.('copy'))setStatus('View setup copied.');
      else setStatus('Clipboard unavailable. Your four chosen views are still saved here.');
      temp.remove();
    }
  }
  render();
  // Allow users to import an earlier copied setup via URL without touching
  // any character, ration, or worldbuilding data.
  window.SRTMFoundryViews={
    get:()=>views.slice(),
    select:(windowIndex,id)=>{if(Number.isInteger(windowIndex)&&windowIndex>=0&&windowIndex<4)choose(windowIndex,id)},
    reset:resetViews
  };
})();