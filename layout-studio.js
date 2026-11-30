/* SRTM Layout Studio v1. Persistent browser layout + portable exports.
   No account or server. Imported data is constrained to known panel ids. */
(() => {
  'use strict';
  const KEY='srtm_foundry_layout_v1';
  const VERSION=1;
  const MAX_COLUMNS=5;
  const MODULES=[
    ['seasonalMenu','Seasonal SRTM Menu'],
    ['packetBuilderCard','Packet Builder'],
    ['descriptionCard','Description & Wrapper'],
    ['missionConsole','GM Mission Control'],
    ['planetStudio','Planet Forge'],
    ['worldBuilderCard','Manufacturer & Machine Maker'],
    ['savedPacketsCard','Saved SRTM Library'],
    ['guideCard','Help & Guide'],
    ['planetMoonModule','Moon Registry'],
    ['planetFactionModule','Faction Influence'],
    ['planetTradeModule','Trade Route Network'],
    ['planetMascotModule','Planetary Mascot Variant'],
    ['planetAdModule','World Advertising Campaign'],
    ['creativeStudioModule','Creative Studio'],
    ['rationFormModule','Ration Ingredients & Preparation'],
    ['descriptionOutputModule','Description & Exports'],
    ['packetArtModule','Packet Art Preview'],
    ['worldSettingsModule','GM World Settings'],
    ['seasonClockModule','Seasonal World Clock'],
    ['seasonSpecialsModule','Seasonal Specials'],
    ['missionVisualModule','Live Mission Scan'],
    ['missionDataModule','Ration Readouts'],
    ['missionCommsModule','Crew & Commercials'],
    ['planetVisualModule','Planet Visual & Origin'],
    ['planetFactsModule','Planet Facts & Location'],
    ['producerEditorModule','Manufacturer & Machine Editor'],
    ['producerResultModule','Producer Description & Exports'],
    ['savedLibraryModule','Saved Ration Catalog']
  ];
  const SUB_IDS=MODULES.slice(8).map(m=>m[0]);
  const IDS=MODULES.map(m=>m[0]);
  const LABELS=Object.fromEntries(MODULES);
  const defaults=()=>({
    version:VERSION,pinned:'seasonalMenu',dockWidth:310,columns:4,
    order:IDS.slice(),columnWeights:[1,1,1,1,1],collapsed:[],detached:[],
    placement:{
      seasonalMenu:0,packetBuilderCard:0,descriptionCard:1,missionConsole:3,
      planetStudio:2,worldBuilderCard:2,savedPacketsCard:1,guideCard:3
    }
  });
  const $=id=>document.getElementById(id);
  const isObject=o=>o!==null&&typeof o==='object'&&!Array.isArray(o);
  const clamp=(n,min,max)=>Math.min(max,Math.max(min,n));
  function validate(raw){
    const base=defaults();
    if(!isObject(raw))return base;
    const pin=IDS.includes(raw.pinned)?raw.pinned:base.pinned;
    const width=Number(raw.dockWidth),cols=Number(raw.columns);
    base.pinned=pin;
    base.dockWidth=Number.isFinite(width)?Math.round(clamp(width,275,470)):base.dockWidth;
    base.columns=Number.isInteger(cols)?clamp(cols,1,MAX_COLUMNS):base.columns;
    if(Array.isArray(raw.columnWeights)){
      base.columnWeights=Array.from({length:MAX_COLUMNS},(_,i)=>{
        const w=Number(raw.columnWeights[i]);return Number.isFinite(w)?clamp(w,.45,2.5):1;
      });
    }
    if(Array.isArray(raw.detached))base.detached=[...new Set(raw.detached.filter(id=>SUB_IDS.includes(id)))];
    if(SUB_IDS.includes(base.pinned)&&!base.detached.includes(base.pinned))base.detached.push(base.pinned);
    if(Array.isArray(raw.collapsed))base.collapsed=[...new Set(raw.collapsed.filter(id=>IDS.includes(id)&&(!SUB_IDS.includes(id)||base.detached.includes(id))))];
    if(Array.isArray(raw.order)){
      base.order=[...new Set(raw.order.filter(id=>IDS.includes(id)))];
      IDS.forEach(id=>{if(!base.order.includes(id))base.order.push(id)});
    }
    if(isObject(raw.placement)){
      IDS.forEach(id=>{
        const n=Number(raw.placement[id]);
        if(Number.isInteger(n)&&n>=0&&n<MAX_COLUMNS)base.placement[id]=n;
      });
    }
    return base;
  }
  function fromStorage(){
    try{return validate(JSON.parse(localStorage.getItem(KEY)||'null'))}
    catch(e){return defaults()}
  }
  function exportObject(layout){
    return {type:'srtm-foundry-layout',version:VERSION,pinned:layout.pinned,dockWidth:layout.dockWidth,
      columns:layout.columns,order:layout.order.slice(),placement:{...layout.placement},
      columnWeights:layout.columnWeights.slice(),collapsed:layout.collapsed.slice(),detached:layout.detached.slice()};
  }
  function encode(layout){
    const raw=JSON.stringify(exportObject(layout));
    return 'SRTM-LAYOUT-1:'+btoa(raw).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
  }
  function parseInput(text){
    const str=String(text||'').trim();
    if(!str)throw new Error('Paste a layout code or load a .json file first.');
    let obj;
    if(str.startsWith('SRTM-LAYOUT-1:')){
      const data=str.slice('SRTM-LAYOUT-1:'.length).replace(/-/g,'+').replace(/_/g,'/');
      try{obj=JSON.parse(atob(data))}catch(e){throw new Error('That layout code is not valid. Please copy it again.')}
    }else{
      try{obj=JSON.parse(str)}catch(e){throw new Error('This is not valid layout JSON.')}
    }
    if(!isObject(obj)||obj.version!==VERSION||obj.type!=='srtm-foundry-layout')
      throw new Error('Layout format or version is not supported.');
    return validate(obj);
  }
  const main=document.querySelector('main.layout'),launch=$('layoutCustomizeBtn'),dialog=$('layoutDialog');
  if(!main||!launch||!dialog)return;
  const nodes=new Map();
  const existing=[...main.children].filter(n=>n.classList.contains('card'));
  const assigned=['worldBuilderCard','savedPacketsCard','guideCard'];
  let index=0;
  existing.forEach(node=>{
    if(!node.id)node.id=assigned[index++]||('layoutExtra'+index);
    if(IDS.includes(node.id))nodes.set(node.id,node);
  });
  const homeGrid=$('phase3ModulesGrid');
  const homeAnchors=new Map();
  // Preserve original DOM elements, form values, and their event listeners.
  // A physical placeholder anchors every section at its original location.
  function attachHomeAnchor(id,element){
    if(!element || !element.parentNode)return;
    const marker=document.createComment('home for '+id);
    element.parentNode.insertBefore(marker,element);
    homeAnchors.set(id,marker);
    nodes.set(id,element);
  }
  function bundle(id,items){
    const parts=items.filter(Boolean);
    if(!parts.length)return;
    const parent=parts[0].parentElement;
    if(!parent||parts.some(x=>x.parentElement!==parent))return;
    const group=document.createElement('section');
    group.id=id;group.className='layout-inner-section';
    parent.insertBefore(group,parts[0]);
    for(const element of parts)group.appendChild(element);
    // A real, always-visible button. Unlike the layout drag grip,
    // this works even before Customize Layout has been activated.
    const bar=document.createElement('div');bar.className='layout-inner-heading';
    const label=document.createElement('strong');label.textContent=LABELS[id];
    const button=document.createElement('button');button.type='button';
    button.className='phase3-detach-button';
    button.textContent='↗ Separate panel';button.setAttribute('aria-label','Separate '+LABELS[id]+' into its own panel');
    bar.append(label,button);group.prepend(bar);
    attachHomeAnchor(id,group);
    // Bind the action once in the shared SUB_IDS listener registration below.
    return group;
  }
  function wrapRange(id,first,lastExclusive){
    if(!first || !first.parentElement)return;
    const list=[];
    for(let node=first;node && node!==lastExclusive;node=node.nextSibling)list.push(node);
    if(lastExclusive && !list.length)return;
    return bundle(id,list);
  }
  const worldCard=$('descriptionCard');
  if(worldCard){
    const hrs=[...worldCard.children].filter(node=>node.tagName==='HR');
    const artStart=hrs[0],worldStart=hrs[1];
    // Wrap left-to-right: later anchors are still siblings until their turn.
    const outputStart=[...worldCard.children].find(node=>node.querySelector?.('#description'));
    if(outputStart && artStart)wrapRange('descriptionOutputModule',outputStart,artStart);
    if(artStart && worldStart)wrapRange('packetArtModule',artStart,worldStart);
    if(worldStart)wrapRange('worldSettingsModule',worldStart,null);
  }
  const rationForm=$('packetFields');
  if(rationForm){
    const creative=$('creativeStudio');
    if(creative){
      const wrap=bundle('creativeStudioModule',[creative]);
      if(wrap){
        wrap.style.gridColumn='1 / -1';
        wrap.addEventListener('input',()=>{
          if(state.detached.includes('creativeStudioModule'))
            rationForm.dispatchEvent(new Event('input',{bubbles:true}));
        });
      }
    }
    bundle('rationFormModule',[rationForm]);
  }
  const seasonal=$('seasonalMenu');
  if(seasonal){
    const clock=seasonal.querySelector('.seasonal-clock');
    const settings=seasonal.querySelector('.seasonal-settings');
    if(clock && settings)bundle('seasonClockModule',[clock,settings]);
    const deco=$('seasonDecor'),end=$('seasonalStatus');
    if(deco && end)wrapRange('seasonSpecialsModule',deco,end.nextSibling);
  }
  const missions=$('missionConsole')?.querySelector('.mission-columns');
  if(missions){
    const sections=[...missions.children].filter(el=>el.nodeType===1);
    if(sections[0])bundle('missionVisualModule',[sections[0]]);
    if(sections[1])bundle('missionDataModule',[sections[1]]);
    if(sections[2])bundle('missionCommsModule',[sections[2]]);
  }
  const planetLayout=$('planetStudio')?.querySelector('.planet-station-layout');
  if(planetLayout){
    const sections=[...planetLayout.children].filter(el=>el.nodeType===1);
    if(sections[0])bundle('planetVisualModule',[sections[0]]);
    if(sections[1])bundle('planetFactsModule',[sections[1]]);
  }
  // The manufacturer/machine editor and its description can move separately,
  // while tabs and mode-dependent forms stay together.
  const producerCard=$('worldBuilderTitle')?.closest('.card');
  if(producerCard){
    const tabs=producerCard.querySelector('.tabs');
    const manufacturer=$('manufacturerForm'),machine=$('machineForm');
    if(tabs&&manufacturer&&machine)bundle('producerEditorModule',[tabs,manufacturer,machine]);
    const actions=[...producerCard.children].find(x=>x.classList?.contains('actions'));
    if(actions)wrapRange('producerResultModule',actions,null);
  }
  const savedList=$('savedList'),savedStatus=$('savedStatus');
  if(savedList&&savedStatus)wrapRange('savedLibraryModule',savedList,savedStatus.nextSibling);
  for(const id of SUB_IDS){
    const section=nodes.get(id)||$(id);
    if(section&&!homeAnchors.has(id))attachHomeAnchor(id,section);
  }
  if(!homeGrid||IDS.some(id=>!nodes.has(id))){
    console.warn('Layout editor disabled: required Foundry panel was not found.',
      IDS.filter(id=>!nodes.has(id)));
    return;
  }
  const shell=document.createElement('div');shell.id='layoutShell';shell.className='layout-shell';
  const dock=document.createElement('div');dock.id='layoutDock';dock.className='layout-dock';
  dock.setAttribute('aria-label','Pinned left panel');
  dock.dataset.label='↤ FAR LEFT · drop here to pin';
  const workspace=document.createElement('div');workspace.id='layoutWorkspace';workspace.className='layout-workspace';
  const stacks=Array.from({length:MAX_COLUMNS},(_,i)=>{
    const e=document.createElement('div');e.className='layout-stack';e.dataset.column=String(i);
    e.setAttribute('aria-label','Workspace column '+(i+1));
    e.dataset.label='COLUMN '+(i+1)+' · DROP PANEL HERE';
    workspace.appendChild(e);return e;
  });
  shell.append(dock,workspace);
  main.append(shell);
  main.classList.add('layout-managed');
  let state=fromStorage();
  const columnToolbars=stacks.map((stack,i)=>{
    const bar=document.createElement('div');bar.className='layout-stack-tools';
    const label=document.createElement('span');label.textContent='COLUMN '+(i+1);
    const split=document.createElement('button');split.type='button';split.textContent='＋ Split';split.title='Split this column into two smaller ones';
    split.addEventListener('click',()=>splitColumn(i));
    const merge=document.createElement('button');merge.type='button';merge.textContent='− Merge';merge.title='Merge this column with its neighbor';
    merge.addEventListener('click',()=>mergeColumn(i));
    bar.append(label,split,merge);
    return {bar,split,merge};
  });
  const dividers=Array.from({length:MAX_COLUMNS-1},(_,i)=>{
    const bar=document.createElement('div');bar.className='layout-column-resize';
    bar.dataset.between=String(i);
    bar.setAttribute('role','separator');bar.setAttribute('tabindex','0');
    bar.setAttribute('aria-label','Resize between columns '+(i+1)+' and '+(i+2));
    bar.setAttribute('aria-orientation','vertical');
    return bar;
  });
  function availableColumns(layout){
    const width=Number(window.innerWidth)||1920;
    if(width<760)return 1;
    if(width<1100)return Math.min(layout.columns,2);
    const remaining=width-layout.dockWidth-58;
    return Math.max(1,Math.min(layout.columns,Math.floor(remaining/260)));
  }
  function applyWidths(layout,usable){
    for(let i=0;i<MAX_COLUMNS;i++)stacks[i].style.setProperty('--column-weight',layout.columnWeights[i]||1);
    workspace.style.setProperty('--workspace-cols',usable);
  }
  function apply(layout){
    shell.style.setProperty('--dock-width',layout.dockWidth+'px');
    const usable=availableColumns(layout);
    applyWidths(layout,usable);
    for(let i=0;i<MAX_COLUMNS;i++){
      stacks[i].replaceChildren();
      stacks[i].hidden=i>=usable;
      columnToolbars[i].split.disabled=layout.columns>=MAX_COLUMNS;
      columnToolbars[i].merge.disabled=layout.columns<=1;
      if(i<usable)stacks[i].append(columnToolbars[i].bar);
    }
    dock.replaceChildren();
    // Return every attached subpanel to its original anchor, not just Planet Forge.
    // Moving nodes, never cloning, keeps form values and event listeners intact.
    for(const id of SUB_IDS){
      const panel=nodes.get(id),separate=layout.detached.includes(id);
      if(!panel)continue;
      panel.classList.toggle('card',separate);
      panel.classList.toggle('detached-module',separate);
      const button=panel.querySelector('.phase3-detach-button');
      if(button){
        button.textContent=separate?'↩ Return to parent':'↗ Separate panel';
        button.setAttribute('aria-expanded',String(separate));
      }
      if(!separate){
        const anchor=homeAnchors.get(id);
        if(anchor?.parentNode)anchor.parentNode.insertBefore(panel,anchor.nextSibling);
      }
    }
    layout.order.forEach(id=>{
      const panel=nodes.get(id);if(!panel)return;
      if(SUB_IDS.includes(id)&&!layout.detached.includes(id))return;
      const pin=panel.querySelector('.layout-panel-pin');
      if(pin)pin.textContent=id===layout.pinned?'✓ Left dock':'⇤ Pin left';
      panel.classList.toggle('layout-panel-collapsed',layout.collapsed.includes(id));
      const fold=panel.querySelector('.layout-panel-collapse');
      if(fold)fold.textContent=layout.collapsed.includes(id)?'▣ Expand':'▤ Fold';
      if(id===layout.pinned)dock.appendChild(panel);
      else{
        const column=clamp(layout.placement[id]??0,0,usable-1);
        stacks[column].appendChild(panel);
      }
    });
    const parts=[];
    for(let i=0;i<usable;i++){
      if(i)parts.push(dividers[i-1]);
      parts.push(stacks[i]);
    }
    workspace.replaceChildren(...parts);
    $('layoutPinnedLabel').textContent='Left dock: '+LABELS[layout.pinned];
    $('layoutActiveLabel').textContent='Layout: '+layout.columns+' columns ('+usable+' visible)';
  }
  function status(msg){$('layoutStatus').textContent=msg}
  function preview(){
    apply(state);
    main.classList.add('layout-customizing');
  }

  /* Split the chosen column and automatically share its cards with the new one. */
  function splitColumn(index){
    if(!directMode)return;
    if(state.columns>=MAX_COLUMNS)return hint('You have reached five workspace columns. Drag dividers to adjust their widths.');
    index=clamp(index,0,state.columns-1);
    const oldCols=state.columns,original=state.columnWeights[index]||1;
    for(const id of IDS){
      if(id!==state.pinned&&(!SUB_IDS.includes(id)||state.detached.includes(id))&&(state.placement[id]??0)>index)state.placement[id]++;
    }
    const entries=state.order.filter(id=>id!==state.pinned&&(!SUB_IDS.includes(id)||state.detached.includes(id))&&state.placement[id]===index);
    const moved=entries.slice(Math.ceil(entries.length/2));
    moved.forEach(id=>{state.placement[id]=index+1});
    state.columnWeights.splice(index,1,original*.5,original*.5);
    state.columnWeights=state.columnWeights.slice(0,MAX_COLUMNS);
    state.columns=oldCols+1;
    preview();if(dialog.open)renderEditor();
    hint('Column '+(index+1)+' split into two. '+moved.length+' panel(s) moved into the new column. Save to keep it.');
  }
  function mergeColumn(index){
    if(!directMode)return;
    if(state.columns<=1)return hint('At least one workspace column must remain.');
    index=clamp(index,0,state.columns-1);
    const dst=index===0?1:index-1;
    for(const id of IDS){
      if(id===state.pinned)continue;
      const slot=state.placement[id]??0;
      state.placement[id]=slot===index?dst>index?dst-1:dst:slot>index?slot-1:slot;
    }
    const amount=state.columnWeights[index]||1;
    state.columnWeights.splice(index,1);
    state.columnWeights[dst>index?dst-1:dst]+=amount;
    while(state.columnWeights.length<MAX_COLUMNS)state.columnWeights.push(1);
    state.columns--;
    preview();if(dialog.open)renderEditor();
    hint('Column merged. Panels and their contents are preserved.');
  }
  function autoBalanceColumns(){
    if(!directMode)return;
    const size={packetBuilderCard:7,descriptionCard:5,planetStudio:4,missionConsole:4,worldBuilderCard:4,seasonalMenu:5,savedPacketsCard:2,guideCard:1,
      planetMoonModule:2,planetFactionModule:3,planetTradeModule:3,planetMascotModule:2,planetAdModule:2};
    const load=Array(state.columns).fill(0);
    const panels=state.order.filter(id=>id!==state.pinned&&(!SUB_IDS.includes(id)||state.detached.includes(id))).sort((a,b)=>(size[b]||1)-(size[a]||1));
    panels.forEach(id=>{
      const column=load.indexOf(Math.min(...load));
      state.placement[id]=column;load[column]+=size[id]||1;
    });
    state.columnWeights=Array(MAX_COLUMNS).fill(1);
    preview();if(dialog.open)renderEditor();
    hint('Panels balanced across '+state.columns+' smaller columns. Drag any panel to refine the layout.');
  }
  function togglePanelFold(id){
    state.collapsed=state.collapsed.includes(id)?state.collapsed.filter(x=>x!==id):[...state.collapsed,id];
    const panel=nodes.get(id);
    panel.classList.toggle('layout-panel-collapsed',state.collapsed.includes(id));
    const button=panel.querySelector('.layout-panel-collapse');
    if(button)button.textContent=state.collapsed.includes(id)?'▣ Expand':'▤ Fold';
    if(!directMode){
      try{localStorage.setItem(KEY,JSON.stringify(exportObject(state)))}catch(e){}
    }
    hint(LABELS[id]+(state.collapsed.includes(id)?' folded to a compact card.':' expanded.')+(directMode?' Save Layout to keep this setting.':''));
  }
  for(let i=0;i<dividers.length;i++){
    const divider=dividers[i];
    let resize=null;
    divider.addEventListener('pointerdown',ev=>{
      if(!directMode||ev.button!==0||i>=availableColumns(state)-1)return;
      ev.preventDefault();
      const a=stacks[i].getBoundingClientRect().width,b=stacks[i+1].getBoundingClientRect().width;
      const total=a+b;
      const sum=(state.columnWeights[i]||1)+(state.columnWeights[i+1]||1);
      resize={pointerId:ev.pointerId,startX:ev.clientX,a,b,total,sum};
      divider.setPointerCapture?.(ev.pointerId);
      divider.classList.add('dragging');
    });
    divider.addEventListener('pointermove',ev=>{
      if(!resize||resize.pointerId!==ev.pointerId)return;
      ev.preventDefault();
      const delta=ev.clientX-resize.startX;
      if(resize.total<1)return;
      const min=Math.min(240,resize.total*.3);
      const nextA=clamp(resize.a+delta,min,resize.total-min);
      const first=resize.sum*nextA/resize.total;
      state.columnWeights[i]=clamp(first,.45,2.5);
      state.columnWeights[i+1]=clamp(resize.sum-first,.45,2.5);
      applyWidths(state,availableColumns(state));
    });
    function done(ev){
      if(!resize||resize.pointerId!==ev.pointerId)return;
      resize=null;divider.classList.remove('dragging');divider.releasePointerCapture?.(ev.pointerId);
      hint('Column widths adjusted. Save Layout to make these widths permanent.');
    }
    divider.addEventListener('pointerup',done);
    divider.addEventListener('pointercancel',done);
    divider.addEventListener('keydown',ev=>{
      if(!directMode||i>=availableColumns(state)-1||!['ArrowLeft','ArrowRight'].includes(ev.key))return;
      ev.preventDefault();
      const sign=ev.key==='ArrowRight'?.08:-.08;
      if(state.columnWeights[i]+sign<.45||state.columnWeights[i+1]-sign<.45)return;
      state.columnWeights[i]+=sign;state.columnWeights[i+1]-=sign;
      applyWidths(state,availableColumns(state));
      hint('Column widths adjusted by keyboard. Save to keep them.');
    });
  }

  function renderEditor(){
    $('layoutPinnedChoice').replaceChildren();
    MODULES.filter(([id])=>!SUB_IDS.includes(id)||state.detached.includes(id)).forEach(([id,label])=>{
      const option=document.createElement('option');option.value=id;option.textContent=label;
      $('layoutPinnedChoice').append(option);
    });
    $('layoutPinnedChoice').value=state.pinned;
    $('layoutDockWidth').value=String(state.dockWidth);
    $('layoutDockWidthLabel').textContent=state.dockWidth+'px';
    $('layoutColumns').value=String(state.columns);
    const list=$('layoutRowList');list.replaceChildren();
    const visibleOrder=state.order.filter(id=>!SUB_IDS.includes(id)||state.detached.includes(id));
    visibleOrder.forEach((id,index)=>{
      const row=document.createElement('div');row.className='layout-edit-row';row.draggable=true;row.dataset.id=id;
      const handle=document.createElement('span');handle.className='handle';handle.textContent='⠿';handle.title='Drag to rearrange panels';handle.setAttribute('aria-hidden','true');
      const title=document.createElement('strong');title.className='panel-title';title.textContent=LABELS[id];
      const select=document.createElement('select');
      select.setAttribute('aria-label','Position for '+LABELS[id]);
      if(id===state.pinned){
        const opt=document.createElement('option');opt.value='dock';opt.textContent='Pinned left';select.append(opt);select.disabled=true;
      } else{
        for(let c=0;c<state.columns;c++){
          const opt=document.createElement('option');opt.value=String(c);opt.textContent='Column '+(c+1);select.append(opt);
        }
        select.value=String(clamp(state.placement[id]||0,0,state.columns-1));
        select.addEventListener('change',()=>{
          state.placement[id]=Number(select.value);preview();status('Preview updated. Save to keep this arrangement.');
        });
      }
      const up=document.createElement('button');up.type='button';up.textContent='↑';up.title='Move panel up';
      up.setAttribute('aria-label','Move '+LABELS[id]+' up');up.disabled=index===0;
      up.addEventListener('click',()=>move(id,-1));
      const down=document.createElement('button');down.type='button';down.textContent='↓';down.className='row-down';down.title='Move panel down';
      down.setAttribute('aria-label','Move '+LABELS[id]+' down');down.disabled=index===visibleOrder.length-1;
      down.addEventListener('click',()=>move(id,1));
      row.append(handle,title,select,up,down);
      row.addEventListener('dragstart',ev=>{
        ev.dataTransfer.setData('text/plain',id);ev.dataTransfer.effectAllowed='move';row.classList.add('dragging');
      });
      row.addEventListener('dragend',()=>row.classList.remove('dragging'));
      row.addEventListener('dragover',ev=>{ev.preventDefault();row.classList.add('drop-here');});
      row.addEventListener('dragleave',()=>row.classList.remove('drop-here'));
      row.addEventListener('drop',ev=>{
        ev.preventDefault();row.classList.remove('drop-here');
        const source=ev.dataTransfer.getData('text/plain');
        if(source!==id&&IDS.includes(source)){
          const next=state.order.filter(x=>x!==source),at=next.indexOf(id);
          next.splice(at,0,source);state.order=next;
          renderEditor();preview();status('Panel order changed. Save to keep it.');
        }
      });
      list.append(row);
    });
  }
  function move(id,direction){
    const i=state.order.indexOf(id),j=i+direction;
    if(i<0||j<0||j>=state.order.length)return;
    [state.order[i],state.order[j]]=[state.order[j],state.order[i]];
    renderEditor();preview();status('Panel moved. Save to keep it.');
  }

  /* Direct on-page panel dragging. The modal remains available for precise options and export. */
  let directMode=false,draggingId=null,dragInfo=null,touchDrag=null;
  const toolbar=document.createElement('div');
  toolbar.id='layoutDragToolbar';
  toolbar.className='layout-drag-toolbar';
  toolbar.setAttribute('role','toolbar');
  toolbar.setAttribute('aria-label','Layout drag and drop controls');
  toolbar.hidden=true;
  const lead=document.createElement('strong');lead.textContent='☷ Drag Layout Mode';
  const instruction=document.createElement('span');instruction.className='layout-drag-instruction';
  instruction.textContent='Grab the ⠿ bar on any panel, then drop it where you want. The left dock swaps panels; Save Layout makes it stick.';
  function actionButton(label,cls,fn){
    const b=document.createElement('button');b.type='button';b.textContent=label;b.className=cls||'secondary';
    b.addEventListener('click',fn);return b;
  }
  const saveDirectBtn=actionButton('Save Layout','primary layout-save-drag',()=>save());
  const cancelDirectBtn=actionButton('Cancel Changes','secondary',()=>cancelDirect());
  const resetDirectBtn=actionButton('Reset Positions','secondary layout-danger',()=>{
    if(!window.confirm('Reset your layout preview to the original arrangement? You can still Cancel to restore your saved layout.'))return;
    state=defaults();preview();hint('Original arrangement restored in preview. Save to make it permanent.');
  });
  const splitBtn=actionButton('＋ Split Column','secondary',()=>{
    const counts=Array.from({length:state.columns},(_,i)=>state.order.filter(id=>id!==state.pinned&&(!SUB_IDS.includes(id)||state.detached.includes(id))&&state.placement[id]===i).length);
    const index=counts.indexOf(Math.max(...counts));
    splitColumn(index);
  });
  const balanceBtn=actionButton('↔ Balance Panels','secondary',autoBalanceColumns);
  const advancedBtn=actionButton('Settings / Share','secondary',()=>open());
  const dragHint=document.createElement('div');
  dragHint.className='layout-layout-hint';dragHint.id='layoutDragStatus';
  dragHint.setAttribute('role','status');dragHint.setAttribute('aria-live','polite');
  toolbar.append(lead,instruction,saveDirectBtn,cancelDirectBtn,splitBtn,balanceBtn,resetDirectBtn,advancedBtn,dragHint);
  main.before(toolbar);
  const touchProxy=document.createElement('div');touchProxy.className='layout-touch-proxy';
  touchProxy.setAttribute('aria-hidden','true');document.body.appendChild(touchProxy);
  function hint(message){dragHint.textContent=message}
  function setDirect(active){
    directMode=active;
    toolbar.hidden=!active;
    launch.setAttribute('aria-pressed',String(active));
    launch.textContent=active?'☷ Editing Layout':'☷ Customize Layout';
    main.classList.toggle('layout-customizing',active);
    if(!active){clearDragHighlights();touchProxy.classList.remove('active')}
  }
  function beginDirectEdit(){
    if(directMode){
      toolbar.scrollIntoView({behavior:'smooth',block:'start'});return;
    }
    state=fromStorage();setDirect(true);preview();
    hint('Drag a panel by its handle. The left panel stays docked; drop another panel on it to swap. Save when finished.');
    toolbar.scrollIntoView({behavior:'smooth',block:'start'});
  }
  function cancelDirect(){
    state=fromStorage();
    if(dialog.open)dialog.close();
    apply(state);setDirect(false);
    hint('Unsaved layout changes discarded.');
  }
  function clearDragHighlights(){
    for(const el of shell.querySelectorAll('.layout-drop-hot,.layout-drop-before,.layout-drop-after,.layout-drag-source'))
      el.classList.remove('layout-drop-hot','layout-drop-before','layout-drop-after','layout-drag-source');
  }
  function swapOrder(a,b){
    const ia=state.order.indexOf(a),ib=state.order.indexOf(b);
    if(ia>=0&&ib>=0)[state.order[ia],state.order[ib]]=[state.order[ib],state.order[ia]];
  }
  function relocate(source,target){
    if(!directMode || !IDS.includes(source) || !target || !target.container)return false;
    if(SUB_IDS.includes(source)&&!state.detached.includes(source))return false;
    const columnNode=target.container;
    const isDock=columnNode===dock;
    const rawCol=Number(columnNode.dataset.column);
    const col=Number.isInteger(rawCol)?clamp(rawCol,0,state.columns-1):0;
    const other=target.card?.id;
    if(other===source)return false;
    if(isDock){
      if(source===state.pinned)return false;
      const oldPin=state.pinned;
      const originalColumn=state.placement[source]??0;
      state.pinned=source;state.placement[oldPin]=originalColumn;
      swapOrder(source,oldPin);
    }else if(source===state.pinned){
      // Dragging the pinned card over another card swaps the two.
      const choice=other&&other!==source?other:
        state.order.find(id=>id!==source && (!SUB_IDS.includes(id)||state.detached.includes(id)) && (state.placement[id]??0)===col);
      if(!choice || choice===source)return false;
      state.pinned=choice;
      state.placement[source]=col;swapOrder(source,choice);
    }else{
      state.placement[source]=col;
      const without=state.order.filter(id=>id!==source);
      if(other && other!==state.pinned){
        const idx=without.indexOf(other);
        without.splice(idx<0?without.length:idx+(target.after?1:0),0,source);
      }else{
        const inColumn=without.filter(id=>id!==state.pinned && (!SUB_IDS.includes(id)||state.detached.includes(id)) && (state.placement[id]??0)===col);
        const last=inColumn.at(-1),idx=without.indexOf(last);
        without.splice(idx<0?without.length:idx+1,0,source);
      }
      state.order=without;
    }
    preview();
    if(dialog.open)renderEditor();
    hint(LABELS[source]+' moved. Save Layout to keep the arrangement.');
    return true;
  }
  function findTarget(raw,y){
    if(!raw||typeof raw.closest!=='function')return null;
    const container=raw.closest('.layout-stack,.layout-dock');
    if(!container||!shell.contains(container)||container.hidden)return null;
    const card=raw.closest('.card');
    if(card&&!container.contains(card))return {container,card:null,after:true};
    const rect=card?.getBoundingClientRect();
    return {container,card:card||null,after:!!rect && y>rect.top+rect.height/2};
  }
  function showTarget(target){
    clearDragHighlights();
    if(draggingId && nodes.get(draggingId))nodes.get(draggingId).classList.add('layout-drag-source');
    if(!target)return;
    target.container.classList.add('layout-drop-hot');
    if(target.card && target.card.id!==draggingId)
      target.card.classList.add(target.after?'layout-drop-after':'layout-drop-before');
  }

  /* Detach Phase 3 subpanels without cloning their inputs or losing listeners. */
  function activeModules(){return state.order.filter(id=>!SUB_IDS.includes(id)||state.detached.includes(id))}
  function separateModule(id,quiet=false){
    if(!SUB_IDS.includes(id))return;
    if(!directMode)beginDirectEdit();
    if(state.detached.includes(id))return rejoinModule(id);
    const load=Array(state.columns).fill(0);
    activeModules().filter(x=>x!==state.pinned).forEach(x=>{load[clamp(state.placement[x]??0,0,state.columns-1)]++});
    const homeParent=homeAnchors.get(id)?.parentNode;
    const sourceCard=homeParent?.closest?.('.card');
    const preferred=(clamp(state.placement[sourceCard?.id||'planetStudio']??0,0,state.columns-1)+1)%state.columns;
    const column=load[preferred]<=Math.min(...load)+1?preferred:load.indexOf(Math.min(...load));
    state.detached.push(id);state.placement[id]=column;
    // Place the new card at the TOP of its destination column. Without this,
    // the button appeared broken because cards arrived far below the fold.
    const oldOrder=state.order.filter(x=>x!==id);
    const first=oldOrder.find(x=>x!==state.pinned&&(!SUB_IDS.includes(x)||state.detached.includes(x))&&state.placement[x]===column);
    const at=oldOrder.indexOf(first);
    oldOrder.splice(at<0?oldOrder.length:at,0,id);
    state.order=oldOrder;
    preview();if(dialog.open)renderEditor();
    if(!quiet){
      hint('Separated '+LABELS[id]+' into Column '+(column+1)+'. The card has its own ⠿ handle. Click Save Layout.');
      nodes.get(id).scrollIntoView?.({behavior:'smooth',block:'center'});
    }
  }
  function rejoinModule(id,quiet=false){
    if(!SUB_IDS.includes(id))return;
    if(!directMode)beginDirectEdit();
    state.detached=state.detached.filter(x=>x!==id);
    state.collapsed=state.collapsed.filter(x=>x!==id);
    if(state.pinned===id)state.pinned='seasonalMenu';
    preview();if(dialog.open)renderEditor();
    if(!quiet){
      const anchor=homeAnchors.get(id),details=anchor?.parentElement?.closest?.('details');
      if(details)details.open=true;
      hint(LABELS[id]+' returned to its original section. Click Save Layout to keep it.');
      nodes.get(id).scrollIntoView?.({behavior:'smooth',block:'center'});
    }
  }
  function separateAll(){
    if(!directMode)beginDirectEdit();
    SUB_IDS.forEach((id,i)=>{
      if(!state.detached.includes(id)){state.detached.push(id);state.placement[id]=i%state.columns;}
    });
    preview();if(dialog.open)renderEditor();
    hint('All five sections are separate draggable cards. Save Layout after rearranging.');
  }
  function rejoinAll(){
    if(!directMode)beginDirectEdit();
    if(SUB_IDS.includes(state.pinned))state.pinned='seasonalMenu';
    state.detached=[];state.collapsed=state.collapsed.filter(id=>!SUB_IDS.includes(id));
    preview();if(dialog.open)renderEditor();
    hint('All five sections returned inside Planet Forge. Save Layout to keep the change.');
  }
  for(const id of SUB_IDS){
    const button=nodes.get(id).querySelector('.phase3-detach-button');
    if(button)button.addEventListener('click',()=>state.detached.includes(id)?rejoinModule(id):separateModule(id));
  }
  if($('planetSplitAll'))$('planetSplitAll').addEventListener('click',separateAll);
  if($('planetJoinAll'))$('planetJoinAll').addEventListener('click',rejoinAll);

  const handles=new Map();
  for(const [id,panel] of nodes){
    const bar=document.createElement('div');bar.className='layout-panel-bar';
    const grip=document.createElement('div');grip.className='layout-panel-grabber';
    grip.setAttribute('role','button');grip.setAttribute('tabindex','0');
    grip.setAttribute('aria-label','Drag '+LABELS[id]+' to change its position');
    grip.draggable=true;
    const icon=document.createElement('span');icon.className='layout-grab-icon';
    icon.textContent='⠿';icon.setAttribute('aria-hidden','true');
    const title=document.createElement('span');title.className='layout-panel-name';title.textContent=LABELS[id];
    grip.append(icon,title);
    const pin=actionButton('⇤ Pin left','secondary layout-panel-pin',()=>{
      if(SUB_IDS.includes(id)&&!state.detached.includes(id))return separateModule(id);
      if(id===state.pinned)return hint(LABELS[id]+' is already pinned to the far left.');
      relocate(id,{container:dock,card:nodes.get(state.pinned),after:false});
    });
    const fold=actionButton('▤ Fold','secondary layout-panel-collapse',()=>togglePanelFold(id));
    bar.append(grip,fold,pin);panel.prepend(bar);handles.set(id,grip);
    if(!SUB_IDS.includes(id)){
      const move=actionButton('↗ Separate / Move','secondary layout-move-button',()=>{
        if(!directMode)beginDirectEdit();
        hint(LABELS[id]+' is an independent panel. Drag its ⠿ handle or use Pin left, then Save Layout.');
        panel.scrollIntoView?.({behavior:'smooth',block:'center'});
        grip.focus?.();
      });
      panel.insertBefore(move,bar.nextSibling);
    }
    grip.addEventListener('dragstart',ev=>{
      if(!directMode){ev.preventDefault();return}
      draggingId=id;
      ev.dataTransfer.effectAllowed='move';
      ev.dataTransfer.setData('text/plain',id);
      nodes.get(id).classList.add('layout-drag-source');
      hint('Move '+LABELS[id]+' to a different column or onto a panel.');
    });
    grip.addEventListener('dragend',()=>{
      draggingId=null;clearDragHighlights();
    });
    // Accessible, non-pointer fallback: Alt+arrow keys move a panel within its column.
    grip.addEventListener('keydown',ev=>{
      if(!directMode || !ev.altKey || !/^Arrow(Up|Down|Left|Right)$/.test(ev.key))return;
      ev.preventDefault();
      const source=nodes.get(id),parent=source.parentElement,slot=parent===dock?0:Number(parent?.dataset.column)||0;
      if(ev.key==='ArrowLeft'||ev.key==='ArrowRight'){
        if(ev.key==='ArrowLeft'&&slot===0&&parent!==dock)
          relocate(id,{container:dock,card:nodes.get(state.pinned),after:false});
        else {
          const next=clamp(slot+(ev.key==='ArrowRight'?1:-1),0,state.columns-1);
          relocate(id,{container:stacks[next],card:null,after:true});
        }
      }else{
        const siblings=[...parent?.children||[]].filter(n=>IDS.includes(n.id));
        const pos=siblings.indexOf(source),sibling=siblings[pos+(ev.key==='ArrowDown'?1:-1)];
        if(sibling)relocate(id,{container:parent,card:sibling,after:ev.key==='ArrowDown'});
      }
      handles.get(id)?.focus();
    });
    // Touch/pen pointer dragging; native HTML5 drag handles mouse/trackpad.
    grip.addEventListener('pointerdown',ev=>{
      if(!directMode || ev.pointerType==='mouse' || ev.button!==0)return;
      ev.preventDefault();
      touchDrag={id,pointerId:ev.pointerId,x:ev.clientX,y:ev.clientY,moving:false,target:null};
      grip.setPointerCapture?.(ev.pointerId);
    });
    grip.addEventListener('pointermove',ev=>{
      if(!touchDrag||touchDrag.id!==id||touchDrag.pointerId!==ev.pointerId)return;
      if(!touchDrag.moving && Math.hypot(ev.clientX-touchDrag.x,ev.clientY-touchDrag.y)<7)return;
      ev.preventDefault();
      touchDrag.moving=true;draggingId=id;
      touchProxy.classList.add('active');touchProxy.textContent='⠿ '+LABELS[id];
      touchProxy.style.left=ev.clientX+'px';touchProxy.style.top=(ev.clientY-56)+'px';
      const target=findTarget(document.elementFromPoint(ev.clientX,ev.clientY),ev.clientY);
      touchDrag.target=target;showTarget(target);
      if(ev.clientY<50)window.scrollBy?.({top:-22,behavior:'instant'});
      else if(ev.clientY>window.innerHeight-65)window.scrollBy?.({top:22,behavior:'instant'});
    });
    function endPointer(ev,cancelled){
      if(!touchDrag||touchDrag.id!==id||touchDrag.pointerId!==ev.pointerId)return;
      const current=touchDrag;
      touchDrag=null;
      if(current.moving&&!cancelled){
        const target=findTarget(document.elementFromPoint(ev.clientX,ev.clientY),ev.clientY)||current.target;
        relocate(id,target);
      }
      draggingId=null;touchProxy.classList.remove('active');clearDragHighlights();
      grip.releasePointerCapture?.(ev.pointerId);
    }
    grip.addEventListener('pointerup',ev=>endPointer(ev,false));
    grip.addEventListener('pointercancel',ev=>endPointer(ev,true));
  }
  shell.addEventListener('dragover',ev=>{
    if(!directMode||!draggingId)return;
    const target=findTarget(ev.target,ev.clientY);
    if(!target)return;
    ev.preventDefault();
    ev.dataTransfer.dropEffect='move';showTarget(target);
  });
  shell.addEventListener('drop',ev=>{
    if(!directMode||!draggingId)return;
    ev.preventDefault();
    const target=findTarget(ev.target,ev.clientY);
    relocate(draggingId,target);
    draggingId=null;clearDragHighlights();
  });

  function open(){
    if(!directMode)beginDirectEdit();
    renderEditor();preview();
    status('Advanced settings: adjust column count and width, or export your layout. Drag handles also work directly on the page.');
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.hidden=false;
  }
  function close(){
    if(typeof dialog.close==='function'&&dialog.open)dialog.close();
    else dialog.hidden=true;
    if(!directMode){state=fromStorage();apply(state);main.classList.remove('layout-customizing');}
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(exportObject(state)));}
    catch(e){hint('Browser storage blocked. Please export your layout JSON so it is not lost.');status('Browser storage blocked. Export your layout instead.');return;}
    if(dialog.open)dialog.close();
    apply(state);setDirect(false);
    $('layoutSavedNotice').textContent='Layout saved on this browser. Export JSON or copy a code to share it.';
    $('layoutSavedNotice').style.display='block';
  }
  function download(){
    const blob=new Blob([JSON.stringify(exportObject(state),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const a=document.createElement('a');a.href=url;a.download='SRTM_Foundry_Layout.json';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1500);
    status('Layout JSON downloaded. Send that file here to make your chosen layout the published default.');
  }
  async function copy(){
    const code=encode(state);
    $('layoutShareText').value=code;
    try{await navigator.clipboard.writeText(code);status('Layout code copied. Paste it into this chat to share your exact arrangement.');}
    catch(e){$('layoutShareText').select();status('Clipboard unavailable. The code is selected below for manual copying.');}
  }
  function importText(str){
    state=parseInput(str);renderEditor();preview();status('Layout imported into the preview. Click Save Layout to keep it in this browser.');
  }
  launch.addEventListener('click',beginDirectEdit);
  $('layoutClose').addEventListener('click',close);
  $('layoutCancel').addEventListener('click',close);
  dialog.addEventListener('close',()=>{if(directMode)preview();else{state=fromStorage();apply(state);main.classList.remove('layout-customizing')}});
  $('layoutPinnedChoice').addEventListener('change',ev=>{state.pinned=ev.target.value;renderEditor();preview();status('Left dock changed. Save to keep it.')});
  $('layoutDockWidth').addEventListener('input',ev=>{
    state.dockWidth=clamp(Number(ev.target.value),275,470);
    $('layoutDockWidthLabel').textContent=state.dockWidth+'px';
    preview();
  });
  $('layoutColumns').addEventListener('change',ev=>{
    state.columns=clamp(Number(ev.target.value),1,MAX_COLUMNS);renderEditor();preview();
    status('Workspace column count changed. Save to keep it.');
  });
  $('layoutSave').addEventListener('click',save);
  $('layoutReset').addEventListener('click',()=>{
    if(!window.confirm('Reset the layout preview to the original Foundry arrangement? Saved settings will not change until you click Save Layout.'))return;
    state=defaults();renderEditor();preview();status('Original layout preview restored. Click Save Layout to keep it.');
  });
  $('layoutExport').addEventListener('click',download);
  $('layoutCopy').addEventListener('click',copy);
  $('layoutImport').addEventListener('click',()=>$('layoutFile').click());
  $('layoutFile').addEventListener('change',async ev=>{
    const f=ev.target.files?.[0];
    if(!f)return;
    try{
      if(f.size>100000)throw new Error('Layout file is too large.');
      importText(await f.text());
    }catch(e){status('Import failed: '+String(e.message||e))}
    ev.target.value='';
  });
  $('layoutPaste').addEventListener('click',()=>{
    try{importText($('layoutShareText').value)}
    catch(e){status('Import failed: '+String(e.message||e))}
  });
  if(typeof window.addEventListener==='function')window.addEventListener('resize',()=>apply(state),{passive:true});
  apply(state);
})();
