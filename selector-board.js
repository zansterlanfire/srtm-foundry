/* SRTM Foundry • One Full-Page Section Selector
   One dropdown, one detailed page. All original tools remain available. */
(() => {
  'use strict';
  const STORE='srtm_foundry_full_page_v1';
  const DEFAULT='packetBuilderCard';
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
  const toolbar=document.createElement('nav');toolbar.id='srtmFullPageToolbar';
  toolbar.className='srtm-full-toolbar';toolbar.setAttribute('aria-label','Choose an SRTM Foundry section');
  const intro=document.createElement('div');intro.className='srtm-full-intro';
  const introHead=document.createElement('strong');introHead.textContent='SRTM FOUNDRY · SECTION MENU';
  const introNote=document.createElement('span');introNote.textContent='One full page at a time. Choose the section you want to explore.';
  intro.append(introHead,introNote);
  const switcher=document.createElement('div');switcher.className='srtm-full-selector';
  const selectLabel=document.createElement('label');selectLabel.htmlFor='srtmFullPageSelect';
  selectLabel.textContent='Show section';
  const selector=document.createElement('select');selector.id='srtmFullPageSelect';
  selector.setAttribute('aria-label','Select the full-page Foundry section');
  for(const [groupName,items] of GROUPS){
    const group=document.createElement('optgroup');group.label=groupName;
    for(const [id,name] of items){
      if(!available.has(id))continue;
      const option=document.createElement('option');option.value=id;option.textContent=name;
      group.appendChild(option);
    }
    if(group.children.length)selector.appendChild(group);
  }
  switcher.append(selectLabel,selector);toolbar.append(intro,switcher);
  const page=document.createElement('section');page.id='srtmFullPage';page.className='srtm-full-page';
  page.setAttribute('aria-labelledby','srtmPageTitle');
  const pageHead=document.createElement('div');pageHead.className='srtm-full-heading';
  const category=document.createElement('span');category.id='srtmPageCategory';
  const pageTitle=document.createElement('h2');pageTitle.id='srtmPageTitle';
  const explainer=document.createElement('p');explainer.textContent='Full details and controls for the selected section.';
  pageHead.append(category,pageTitle,explainer);
  const content=document.createElement('div');content.id='srtmFullPageContent';content.className='srtm-full-content';
  page.append(pageHead,content);
  const notice=document.createElement('div');notice.id='srtmPageNotice';
  notice.className='srtm-full-notice';notice.setAttribute('role','status');notice.setAttribute('aria-live','polite');
  let current=readSaved();
  function readSaved(){
    try{
      const entry=JSON.parse(localStorage.getItem(STORE)||'null');
      return typeof entry?.section==='string'&&available.has(entry.section)?entry.section:DEFAULT;
    }catch(e){return DEFAULT}
  }
  function remember(){
    try{localStorage.setItem(STORE,JSON.stringify({version:1,section:current}))}
    catch(e){notice.textContent='Browser settings could not be saved; the tools remain usable.'}
  }
  function restore(id,node){
    const anchor=anchors.get(id);
    if(anchor?.parentNode)anchor.parentNode.insertBefore(node,anchor.nextSibling);
  }
  function selectedGroup(id){
    for(const [name,items] of GROUPS)if(items.some(([candidate])=>candidate===id))return name;
    return 'SRTM Tools';
  }
  function render(){
    // Return hidden inner sections first; then move unselected parent cards
    // to the DOM vault. Moving nodes preserves the fields and their listeners.
    for(const id of SUB){
      if(id===current)continue;
      const node=modules.get(id);if(node)restore(id,node);
    }
    for(const [id,node] of cards)if(id!==current)vault.appendChild(node);
    const selected=cards.get(current)||modules.get(current);
    if(!selected){current=DEFAULT;return render()}
    content.replaceChildren(selected);
    selector.value=current;
    pageTitle.textContent=LABELS.get(current)||'SRTM Foundry';
    category.textContent=selectedGroup(current);
    page.dataset.section=current;
  }
  function show(id,scroll=true){
    if(!available.has(id)||id===current)return;
    current=id;render();remember();
    notice.textContent='';
    if(scroll)toolbar.scrollIntoView?.({behavior:'smooth',block:'start'});
  }
  selector.addEventListener('change',()=>show(selector.value));
  for(const card of cards.values())vault.appendChild(card);
  main.replaceChildren(toolbar,page,notice,vault);
  main.classList.add('srtm-full-layout');
  render();
  window.SRTMFoundryPage={get:()=>current,show:id=>show(id),sections:()=>[...available]};
})();