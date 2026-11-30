/* SRTM Foundry • Seven concise full-page workspaces
   Related sections share a page; all original tools and GM data remain intact. */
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
  // Main menu: concise workspaces. Detailed tools live INSIDE their workspace,
  // not as 28 separate entries in the top-level dropdown.
  const WORKSPACES=[
    {id:'create',name:'Create & Describe an SRTM',group:'Ration Workshop',cards:['packetBuilderCard','descriptionCard'],
      jump:[['Generator','generatorTitle'],['Creative Studio','creativeStudio'],['Description & Exports','previewTitle'],['Wrapper Art','packetArtModule'],['World Settings','worldSettingsModule']]},
    {id:'seasonal',name:'Seasonal Ration Menu',group:'Ration Workshop',cards:['seasonalMenu'],
      jump:[['World Clock','seasonClockModule'],['Seasonal Specials','seasonSpecialsModule']]},
    {id:'saved',name:'Saved Rations & Backups',group:'Ration Workshop',cards:['savedPacketsCard'],
      jump:[['Saved Catalog','savedLibraryModule'],['Backup Tools','exportSaved']]},
    {id:'producer',name:'Manufacturers & Machines',group:'World & Supply',cards:['worldBuilderCard'],
      jump:[['Producer Editor','producerEditorModule'],['Description & Exports','producerResultModule']]},
    {id:'planet',name:'Planet Forge & Trade Routes',group:'World & Supply',cards:['planetStudio'],
      jump:[['Planet & Origin','planetTitle'],['Moons','planetMoonModule'],['Factions','planetFactionModule'],['Trade Routes','planetTradeModule'],['Local Mascot','planetMascotModule'],['Advertising','planetAdModule']]},
    {id:'scanner',name:'Live Ration Scanner',group:'GM Tools',cards:['missionConsole'],
      jump:[['Live Scan','missionVisualModule'],['Product Readouts','missionDataModule'],['Crew & Ads','missionCommsModule']]},
    {id:'guide',name:'Help & Flavor Guide',group:'GM Tools',cards:['guideCard'],jump:[]}
  ];
  const WORKSPACE_MAP=new Map(WORKSPACES.map(w=>[w.id,w]));
  const DEFAULT_WORKSPACE='create';
  const WORKSPACE_STORE='srtm_foundry_workspace_v1';
  const LEGACY_PAGE_STORE='srtm_foundry_full_page_v1';
  const DETAIL_TO_WORKSPACE={
    seasonalMenu:'seasonal',seasonClockModule:'seasonal',seasonSpecialsModule:'seasonal',
    packetBuilderCard:'create',descriptionCard:'create',rationFormModule:'create',creativeStudioModule:'create',
    descriptionOutputModule:'create',packetArtModule:'create',worldSettingsModule:'create',
    savedPacketsCard:'saved',savedLibraryModule:'saved',
    worldBuilderCard:'producer',producerEditorModule:'producer',producerResultModule:'producer',
    planetStudio:'planet',planetVisualModule:'planet',planetFactsModule:'planet',
    planetMoonModule:'planet',planetFactionModule:'planet',planetTradeModule:'planet',
    planetMascotModule:'planet',planetAdModule:'planet',
    missionConsole:'scanner',missionVisualModule:'scanner',missionDataModule:'scanner',missionCommsModule:'scanner',
    guideCard:'guide'
  };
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


  const vault=document.createElement('div');
  vault.id='srtmViewVault';vault.hidden=true;vault.setAttribute('aria-hidden','true');

  const toolbar=document.createElement('nav');toolbar.id='srtmFullPageToolbar';
  toolbar.className='srtm-full-toolbar';toolbar.setAttribute('aria-label','Choose a Foundry workspace');
  const intro=document.createElement('div');intro.className='srtm-full-intro';
  const introHead=document.createElement('strong');introHead.textContent='SRTM FOUNDRY · WORKSPACE MENU';
  const introNote=document.createElement('span');
  introNote.textContent='Seven focused workspaces. Pick one and use the shortcuts below to explore its tools.';
  intro.append(introHead,introNote);
  const switcher=document.createElement('div');switcher.className='srtm-full-selector';
  const selectLabel=document.createElement('label');selectLabel.htmlFor='srtmFullPageSelect';
  selectLabel.textContent='Workspace';
  const selector=document.createElement('select');selector.id='srtmFullPageSelect';
  selector.setAttribute('aria-label','Select a full-page SRTM Foundry workspace');
  for(const groupName of ['Ration Workshop','World & Supply','GM Tools']){
    const optgroup=document.createElement('optgroup');optgroup.label=groupName;
    for(const workspace of WORKSPACES.filter(w=>w.group===groupName)){
      const option=document.createElement('option');option.value=workspace.id;option.textContent=workspace.name;
      optgroup.appendChild(option);
    }
    switcher.setAttribute('data-sections','7');
    optgroup.children.length&&selector.appendChild(optgroup);
  }
  switcher.append(selectLabel,selector);toolbar.append(intro,switcher);

  const page=document.createElement('section');page.id='srtmFullPage';page.className='srtm-full-page';
  page.setAttribute('aria-labelledby','srtmPageTitle');
  const pageHead=document.createElement('div');pageHead.className='srtm-full-heading';
  const category=document.createElement('span');category.id='srtmPageCategory';
  const pageTitle=document.createElement('h2');pageTitle.id='srtmPageTitle';
  const explainer=document.createElement('p');
  explainer.textContent='Your tools are below. Expand optional details only when you need them.';
  const shortcuts=document.createElement('nav');shortcuts.id='srtmWorkspaceShortcuts';
  shortcuts.className='srtm-workspace-shortcuts';
  shortcuts.setAttribute('aria-label','Jump to workspace tools');
  pageHead.append(category,pageTitle,explainer,shortcuts);
  const content=document.createElement('div');content.id='srtmFullPageContent';
  content.className='srtm-full-content srtm-workspace-content';
  page.append(pageHead,content);
  const notice=document.createElement('div');notice.id='srtmPageNotice';
  notice.className='srtm-full-notice';notice.setAttribute('role','status');
  notice.setAttribute('aria-live','polite');

  function migrateLegacy(){
    try{
      const saved=JSON.parse(localStorage.getItem(LEGACY_PAGE_STORE)||'null');
      const old=saved?.section;
      return DETAIL_TO_WORKSPACE[old]||DEFAULT_WORKSPACE;
    }catch(e){return DEFAULT_WORKSPACE}
  }
  function readSaved(){
    try{
      const entry=JSON.parse(localStorage.getItem(WORKSPACE_STORE)||'null');
      if(typeof entry?.workspace==='string'&&WORKSPACE_MAP.has(entry.workspace))return entry.workspace;
    }catch(e){}
    return migrateLegacy();
  }
  let current=readSaved();
  function remember(){
    try{localStorage.setItem(WORKSPACE_STORE,JSON.stringify({version:1,workspace:current}))}
    catch(e){notice.textContent='This browser could not remember the selected workspace.'}
  }
  function restore(id,node){
    const anchor=anchors.get(id);
    if(anchor?.parentNode)anchor.parentNode.insertBefore(node,anchor.nextSibling);
  }
  function jumpTo(id){
    const node=byId(id);
    if(!node)return;
    // Phase 3 lore can live in a collapsed details element.
    let ancestor=node;
    while(ancestor){
      if(ancestor.tagName==='DETAILS')ancestor.open=true;
      ancestor=ancestor.parentElement;
    }
    node.scrollIntoView?.({behavior:'smooth',block:'start'});
    if(node.tagName==='DETAILS')node.open=true;
  }
  function drawShortcuts(workspace){
    shortcuts.replaceChildren();
    if(!workspace.jump.length){shortcuts.hidden=true;return}
    shortcuts.hidden=false;
    for(const [text,id] of workspace.jump){
      if(!byId(id))continue;
      const button=document.createElement('button');button.type='button';
      button.className='srtm-workspace-jump';
      button.textContent=text;
      button.addEventListener('click',()=>jumpTo(id));
      shortcuts.appendChild(button);
    }
  }
  function render(){
    const workspace=WORKSPACE_MAP.get(current)||WORKSPACE_MAP.get(DEFAULT_WORKSPACE);
    // Return all detailed elements to their original cards before moving
    // the cards; fields and event handlers are never recreated.
    for(const id of SUB){
      const node=modules.get(id);if(node)restore(id,node);
    }
    const showing=new Set(workspace.cards);
    for(const [id,node] of cards)if(!showing.has(id))vault.appendChild(node);
    content.replaceChildren();
    for(const id of workspace.cards){
      const node=cards.get(id);
      if(node)content.appendChild(node);
    }
    // Small headings separate combined tools without a second menu.
    [...content.children].forEach((card,i)=>{
      card.classList.toggle('srtm-workspace-secondary',i>0);
    });
    selector.value=current;
    pageTitle.textContent=workspace.name;
    category.textContent=workspace.group;
    page.dataset.section=current;
    drawShortcuts(workspace);
  }
  function show(id,scroll=true){
    // Old detailed-section ids can still be routed to their parent workspace.
    id=WORKSPACE_MAP.has(id)?id:(DETAIL_TO_WORKSPACE[id]||DEFAULT_WORKSPACE);
    if(id!==current){current=id;render();remember();notice.textContent=''}
    if(scroll)toolbar.scrollIntoView?.({behavior:'smooth',block:'start'});
  }
  selector.addEventListener('change',()=>show(selector.value));
  for(const card of cards.values())vault.appendChild(card);
  main.replaceChildren(toolbar,page,notice,vault);
  main.classList.add('srtm-full-layout','srtm-workspaces');
  // Optional sections should be tucked away by default, not removed.
  const lore=byId('planetExpansion');
  if(lore)lore.open=false;
  const studio=byId('creativeStudio');
  if(studio)studio.open=false;
  render();
  window.SRTMFoundryPage={
    get:()=>current,
    show:id=>show(id),
    sections:()=>WORKSPACES.map(w=>w.id),
    jump:id=>jumpTo(id)
  };
})();
