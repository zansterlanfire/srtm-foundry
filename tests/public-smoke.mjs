// Browser smoke test of the PUBLIC GitHub Pages site. Run: node tests/public-smoke.mjs
// No tests change production data: a fresh private browser context is used.
import assert from 'node:assert/strict';
import { chromium } from 'playwright-core';

const SITE = process.env.SRTM_URL || 'https://zansterlanfire.github.io/srtm-foundry/?v=deck4';
const PIN = process.env.SRTM_TEST_PIN || '7786';
const CHROME = process.env.CHROME_PATH || '/usr/bin/google-chrome';
let browser;
const cases = [];
const errors = [];
const failedResources = [];
async function check(name, fn) {
  try { await fn(); cases.push({ name, pass:true }); console.log('PASS:',name); }
  catch (e) { cases.push({ name, pass:false, error:e.message }); console.error('FAIL:',name, e.stack || e); }
}
async function unlock(page){
  for(const digit of PIN) await page.locator('#srtm-phonepad [data-digit="' + digit + '"]').click();
  await page.waitForFunction(() => document.body.classList.contains('srtm-unlocked'),null,{timeout:15000});
}
try {
  browser = await chromium.launch({headless:true,executablePath:CHROME,args:['--no-sandbox','--disable-dev-shm-usage']});
  const context = await browser.newContext({ viewport:{width:1440,height:900},reducedMotion:'reduce'});
  const page = await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',response=>{
    if(response.status()>=400 && response.url().startsWith('https://zansterlanfire.github.io/srtm-foundry/')){
      failedResources.push(response.status()+' '+response.url());
    }
  });
  let response;
  await check('Public page returns HTTP 200', async()=>{
    response=await page.goto(SITE,{waitUntil:'networkidle',timeout:60000});
    assert.equal(response.status(),200,'HTTP '+response.status());
    assert.match(await page.title(),/SRTM Foundry/i);
  });
  await check('PIN gate is visible to new visitors',async()=>{
    assert(await page.locator('#srtm-access-gate').isVisible());
    assert(!(await page.locator('body').evaluate(el=>el.classList.contains('srtm-unlocked'))));
  });
  await check('PIN unlocks the real public page',async()=>{
    await unlock(page);
    assert(await page.locator('#srtmFullPageSelect').isVisible());
  });
  await check('Seven workspaces are accessible',async()=>{
    const values=await page.locator('#srtmFullPageSelect option').evaluateAll(els=>els.map(x=>x.value));
    assert.deepEqual(values,['create','seasonal','saved','producer','planet','scanner','guide']);
  });
  await check('Ration generator makes usable data',async()=>{
    await page.locator('#srtmFullPageSelect').selectOption('create');
    await page.locator('#generate').click();
    const name=await page.locator('#name').inputValue();
    const description=await page.locator('#description').inputValue();
    assert(name.length>=3,'empty ration name');
    assert(description.length>80,'empty ration description');
  });
  await check('Switching workspace preserves edits',async()=>{
    await page.locator('#name').fill('Browser smoke test ration');
    await page.locator('#srtmFullPageSelect').selectOption('saved');
    await page.locator('#srtmFullPageSelect').selectOption('create');
    assert.equal(await page.locator('#name').inputValue(),'Browser smoke test ration');
  });
  await check('Ten appearance presets are present',async()=>{
    assert.equal(await page.locator('#srtmPresetSelect option').count(),11); // including Custom
  });
  await check('Preset changes theme, stars, scene and motion',async()=>{
    await page.locator('#srtmPresetSelect').selectOption('nebula-lounge');
    const values=await page.evaluate(()=>({
      theme:document.body.dataset.theme,
      accent:document.body.dataset.srtmAccent,
      scene:document.body.dataset.srtmScene,
      motion:window.SRTMAtmosphere?.get().motion,
      stars:document.querySelector('#starfieldToggle')?.getAttribute('aria-pressed')
    }));
    assert.deepEqual(values,{theme:'nebula',accent:'rose',scene:'nebula',motion:'gentle',stars:'true'});
  });
  await check('Manual adjustment changes preset to Custom',async()=>{
    await page.locator('#srtmSceneSelect').selectOption('aurora');
    assert.equal(await page.locator('#srtmPresetSelect').inputValue(),'custom');
  });
  await check('Planet Forge produces a rendered planet',async()=>{
    await page.locator('#srtmFullPageSelect').selectOption('planet');
    await page.locator('#planetRandom').click();
    assert((await page.locator('#planetNameInput').inputValue()).length>3);
    const painted=await page.locator('#planetCanvas').evaluate(c=>{
      const ctx=c.getContext('2d');if(!ctx)return false;
      const a=ctx.getImageData(Math.floor(c.width/2),Math.floor(c.height/2),1,1).data;
      return c.width>0&&c.height>0&&a[3]>0;
    });
    assert(painted,'planet canvas blank');
  });
  await check('Mobile viewport can access dropdown and generator',async()=>{
    await page.setViewportSize({width:390,height:844});
    await page.locator('#srtmFullPageSelect').selectOption('create');
    assert(await page.locator('#generate').isVisible());
    assert(await page.locator('#srtmPresetSelect').isVisible());
    const widths=await page.evaluate(()=>({body:document.documentElement.scrollWidth,view:innerWidth}));
    assert(widths.body<=widths.view+16,'unexpected horizontal overflow '+JSON.stringify(widths));
  });
  await check('No missing application resources',async()=>{
    assert.deepEqual(failedResources,[]);
  });
  await check('No unhandled JavaScript errors',async()=>{
    assert.deepEqual(errors,[]);
  });
  await page.setViewportSize({width:1440,height:900});
  await page.screenshot({path:'srtm-public-smoke.png',fullPage:false});
  await context.close();
} catch(e) {
  console.error('UNEXPECTED SMOKE TEST FAILURE',e.stack||e);
  cases.push({name:'Browser setup/site access',pass:false,error:String(e)});
} finally {
  if(browser)await browser.close();
}
console.log('\nSMOKE TEST SUMMARY',JSON.stringify({
  testedUrl:SITE, passed:cases.filter(x=>x.pass).length,
  failed:cases.filter(x=>!x.pass).length,cases,errors,failedResources
},null,2));
if(cases.some(x=>!x.pass))process.exitCode=1;
