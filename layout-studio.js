/* SRTM Layout Studio v1. Persistent browser layout + portable exports.
   No account or server. Imported data is constrained to known panel ids. */
(() => {
  'use strict';
  const KEY='srtm_foundry_layout_v1';
  const VERSION=1;
  const MODULES=[
    ['seasonalMenu','Seasonal SRTM Menu'],
    ['packetBuilderCard','Packet Builder'],
    ['descriptionCard','Description & Wrapper'],
    ['missionConsole','GM Mission Control'],
    ['planetStudio','Planet Forge'],
    ['worldBuilderCard','Manufacturer & Machine Maker'],
    ['savedPacketsCard','Saved SRTM Library'],
    ['guideCard','Help & Guide']
  ];
  const IDS=MODULES.map(m=>m[0]);
  const LABELS=Object.fromEntries(MODULES);
  const defaults=()=>({
    version:VERSION,pinned:'seasonalMenu',dockWidth:330,columns:3,
    order:IDS.slice(),
    placement:{
      seasonalMenu:0,packetBuilderCard:0,descriptionCard:1,missionConsole:2,
      planetStudio:1,worldBuilderCard:0,savedPacketsCard:2,guideCard:2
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
    base.columns=Number.isInteger(cols)?clamp(cols,1,3):base.columns;
    if(Array.isArray(raw.order)){
      base.order=[...new Set(raw.order.filter(id=>IDS.includes(id)))];
      IDS.forEach(id=>{if(!base.order.includes(id))base.order.push(id)});
    }
    if(isObject(raw.placement)){
      IDS.forEach(id=>{
        const n=Number(raw.placement[id]);
        if(Number.isInteger(n)&&n>=0&&n<=2)base.placement[id]=n;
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
      columns:layout.columns,order:layout.order.slice(),placement:{...layout.placement}};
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
  if(IDS.some(id=>!nodes.has(id))){
    console.warn('Layout editor disabled: some page panels were not found.');
    return;
  }
  const shell=document.createElement('div');shell.id='layoutShell';shell.className='layout-shell';
  const dock=document.createElement('div');dock.id='layoutDock';dock.className='layout-dock';
  dock.setAttribute('aria-label','Pinned left panel');
  const workspace=document.createElement('div');workspace.id='layoutWorkspace';workspace.className='layout-workspace';
  const stacks=[0,1,2].map(i=>{
    const e=document.createElement('div');e.className='layout-stack';e.dataset.column=String(i);
    e.setAttribute('aria-label','Workspace column '+(i+1));workspace.appendChild(e);return e;
  });
  shell.append(dock,workspace);
  main.append(shell);
  main.classList.add('layout-managed');
  let state=fromStorage();
  function apply(layout){
    shell.style.setProperty('--dock-width',layout.dockWidth+'px');
    const screenWidth=Number(window.innerWidth)||1920;
    const usable=screenWidth<760?1:(screenWidth<1500?Math.min(2,layout.columns):layout.columns);
    workspace.style.setProperty('--workspace-cols',usable);
    for(const s of stacks){s.replaceChildren();s.hidden=Number(s.dataset.column)>=usable}
    dock.replaceChildren();
    layout.order.forEach(id=>{
      const panel=nodes.get(id);if(!panel)return;
      if(id===layout.pinned)dock.appendChild(panel);
      else{
        const column=clamp(layout.placement[id]??0,0,usable-1);
        stacks[column].appendChild(panel);
      }
    });
    $('layoutPinnedLabel').textContent='Left dock: '+LABELS[layout.pinned];
    $('layoutActiveLabel').textContent='Layout: '+layout.columns+' workspace '+(layout.columns===1?'column':'columns');
  }
  function status(msg){$('layoutStatus').textContent=msg}
  function preview(){
    apply(state);
    main.classList.add('layout-customizing');
  }
  function renderEditor(){
    $('layoutPinnedChoice').replaceChildren();
    MODULES.forEach(([id,label])=>{
      const option=document.createElement('option');option.value=id;option.textContent=label;
      $('layoutPinnedChoice').append(option);
    });
    $('layoutPinnedChoice').value=state.pinned;
    $('layoutDockWidth').value=String(state.dockWidth);
    $('layoutDockWidthLabel').textContent=state.dockWidth+'px';
    $('layoutColumns').value=String(state.columns);
    const list=$('layoutRowList');list.replaceChildren();
    state.order.forEach((id,index)=>{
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
      down.setAttribute('aria-label','Move '+LABELS[id]+' down');down.disabled=index===state.order.length-1;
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
  function open(){
    state=fromStorage();
    renderEditor();preview();status('Drag panel rows, use ↑ ↓, choose columns or change the left dock. Changes are previews until saved.');
    if(typeof dialog.showModal==='function')dialog.showModal();
    else dialog.hidden=false;
  }
  function close(){
    if(typeof dialog.close==='function'&&dialog.open)dialog.close();
    else{dialog.hidden=true;state=fromStorage();apply(state);main.classList.remove('layout-customizing');}
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify(exportObject(state)));}
    catch(e){status('Browser storage blocked. Please export your layout JSON so it is not lost.');return;}
    apply(state);main.classList.remove('layout-customizing');close();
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
  launch.addEventListener('click',open);
  $('layoutClose').addEventListener('click',close);
  $('layoutCancel').addEventListener('click',close);
  dialog.addEventListener('close',()=>{state=fromStorage();apply(state);main.classList.remove('layout-customizing')});
  $('layoutPinnedChoice').addEventListener('change',ev=>{state.pinned=ev.target.value;renderEditor();preview();status('Left dock changed. Save to keep it.')});
  $('layoutDockWidth').addEventListener('input',ev=>{
    state.dockWidth=clamp(Number(ev.target.value),275,470);
    $('layoutDockWidthLabel').textContent=state.dockWidth+'px';
    preview();
  });
  $('layoutColumns').addEventListener('change',ev=>{
    state.columns=clamp(Number(ev.target.value),1,3);renderEditor();preview();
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
