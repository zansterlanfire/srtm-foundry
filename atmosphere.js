/* SRTM Foundry • Atmosphere & Colors
   No network, audio, canvas loops, timers, or changes to saved ration data. */
(() => {
  'use strict';
  const KEY='srtm_foundry_atmosphere_v1';
  const SCENES=new Set(['orbit','nebula','aurora','hyperlane','meteor','static']);
  const ACCENTS=new Set(['theme','mint','cyan','violet','rose','amber','crimson','lime','ice','custom']);
  const MOTIONS=new Set(['auto','gentle','on','off']);
  const DEFAULT={scene:'orbit',accent:'theme',custom:'#59edcf',motion:'auto'};
  const $=id=>document.getElementById(id);
  const body=document.body;
  const sceneSelect=$('srtmSceneSelect');
  const accentSelect=$('srtmAccentSelect');
  const colorPick=$('srtmCustomColor');
  const motionSelect=$('srtmMotionSelect');
  const status=$('srtmAppearanceStatus');
  if(!sceneSelect||!accentSelect||!colorPick||!motionSelect||!body)return;

  const prefersReduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
  const legalHex=c=>typeof c==='string'&&/^#[0-9a-f]{6}$/i.test(c);
  function valid(raw){
    if(!raw||typeof raw!=='object')return {...DEFAULT};
    return {
      scene:SCENES.has(raw.scene)?raw.scene:DEFAULT.scene,
      accent:ACCENTS.has(raw.accent)?raw.accent:DEFAULT.accent,
      custom:legalHex(raw.custom)?raw.custom.toLowerCase():DEFAULT.custom,
      motion:MOTIONS.has(raw.motion)?raw.motion:DEFAULT.motion
    };
  }
  function load(){
    try{return valid(JSON.parse(localStorage.getItem(KEY)||'null'))}
    catch(e){return {...DEFAULT}}
  }
  let state=load();
  const stage=document.createElement('div');
  stage.id='srtmAtmosphere';
  stage.className='srtm-atmosphere';
  stage.setAttribute('aria-hidden','true');
  const layers=[
    'srtm-space-fog','srtm-far-stars','srtm-near-stars',
    'srtm-space-ribbon','srtm-meteor','srtm-meteor'
  ];
  for(const kind of layers){
    const element=document.createElement('div');
    element.className=kind;
    stage.appendChild(element);
  }
  // The old CSS starfield remains available as a fallback if this script
  // cannot initialize. This new layer supersedes it on successful startup.
  body.appendChild(stage);
  body.classList.add('has-atmosphere');

  function effectiveMotion(){
    if(state.motion==='auto')return prefersReduced?.matches?'off':'on';
    return state.motion;
  }
  function apply(){
    body.dataset.srtmScene=state.scene;
    body.dataset.srtmAccent=state.accent;
    body.dataset.srtmMotion=effectiveMotion();
    body.dataset.srtmPaused=String(!!document.hidden);
    stage.dataset.scene=state.scene;
    // Theme presets still own the colors unless a highlight override is chosen.
    if(state.accent==='custom'){
      body.style.setProperty('--accent',state.custom);
      body.style.removeProperty('--accent2');
    }else{
      body.style.removeProperty('--accent');
      body.style.removeProperty('--accent2');
    }
    sceneSelect.value=state.scene;
    accentSelect.value=state.accent;
    colorPick.value=state.custom;
    colorPick.hidden=state.accent!=='custom';
    motionSelect.value=state.motion;
    let description={
      orbit:'A slow, drifting starfield.',
      nebula:'Colorful clouds flowing behind the Foundry.',
      aurora:'Soft aurora-like currents.',
      hyperlane:'Warp-lane streaks and passing stars.',
      meteor:'Occasional meteors across the night sky.',
      static:'A quiet, unmoving space background.'
    }[state.scene];
    if(state.motion==='off'||(state.motion==='auto'&&prefersReduced?.matches)){
      description+=' Animation is paused.';
    }
    if(status)status.textContent=description;
  }
  function save(){
    try{localStorage.setItem(KEY,JSON.stringify({version:1,...state}))}
    catch(e){if(status)status.textContent='Appearance preview works, but the browser blocked saving preferences.'}
  }
  function change(patch){
    state=valid({...state,...patch});apply();save();
  }
  sceneSelect.addEventListener('change',()=>change({scene:sceneSelect.value}));
  accentSelect.addEventListener('change',()=>change({accent:accentSelect.value}));
  colorPick.addEventListener('input',()=>change({accent:'custom',custom:colorPick.value}));
  motionSelect.addEventListener('change',()=>change({motion:motionSelect.value}));
  $('srtmResetAppearance')?.addEventListener('click',()=>{
    state={...DEFAULT};apply();save();
  });
  prefersReduced?.addEventListener?.('change',()=>{if(state.motion==='auto')apply()});
  document.addEventListener('visibilitychange',()=>{
    body.dataset.srtmPaused=String(!!document.hidden);
  });
  // Expose only cosmetic operations; no rule, lore or save-file mutation.
  window.SRTMAtmosphere={
    get:()=>({...state}),
    set:patch=>change(patch),
    reset:()=>{state={...DEFAULT};apply();save()}
  };
  apply();
})();