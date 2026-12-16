import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=JSON.parse(await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')errors.push(`${request.failure()?.errorText} ${request.url()}`);});
  await page.goto(base);
  const capture=async name=>{if(process.env.UI_SCREENSHOTS && (width===390||width===1280)){await mkdir('test-results',{recursive:true});await page.screenshot({path:`test-results/polish-${name}-${width}.png`});}};
  await capture('menu');
  const open=async save=>{await page.evaluate(value=>localStorage.setItem('tamafroggy-save',JSON.stringify(value)),save);await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();};
  const scene=page.locator('.scene-frame .scene'),light=scene.locator('.scene__light');
  for(const [index,moment] of ['morning','noon','afternoon','evening'].entries()) {
   const save=structuredClone(fixture);save.moment=moment;save.actions=index;save.currentActivity.token=`1:${index}`;
   await open(save);
   assert.equal(await scene.getAttribute('data-place'),'park');
   const info=await light.evaluate(el=>({color:getComputedStyle(el).backgroundColor,z:Number(getComputedStyle(el).zIndex),events:getComputedStyle(el).pointerEvents}));
   assert.equal(info.events,'none');assert.ok(info.z>3);if(moment==='noon')assert.equal(info.color,'rgba(0, 0, 0, 0)');else assert.notEqual(info.color,'rgba(0, 0, 0, 0)');
   await capture(moment);
  }
  for(const emotion of ['neutral','happy','tired','worried','sad','relaxed']) {
   const save=structuredClone(fixture);save.emotion=emotion;await open(save);
   const pet=scene.locator('.pet');assert.equal(await pet.getAttribute('data-emotion'),emotion);
   assert.notEqual(await pet.locator('img').evaluate(el=>getComputedStyle(el).animationName),'none');
  }
  const sleeping=structuredClone(fixture);Object.assign(sleeping,{location:'home',actions:4,dayEnded:true,moment:'evening',currentEvent:null,currentActivity:null});
  await open(sleeping);assert.equal(await scene.locator('.pet').getAttribute('data-emotion'),'sleeping');
  for(const place of ['home','park','cafe','square']) {
   const save=structuredClone(fixture);save.location=place;save.moment='evening';save.actions=3;save.currentActivity.token='1:3';await open(save);
   assert.equal(await scene.getAttribute('data-place'),place);assert.notEqual(await light.evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)');
  }
  const group=structuredClone(fixture);group.location='square';group.currentEvent={id:'daily_group_photo',node:'start',variant:'photo',participants:['pip','nocciola','luna','pepe']};
  await open(group);assert.equal(await scene.locator('.npc').count(),4);await capture('group');
  await page.waitForTimeout(450);
  const idleTime=()=>scene.locator('.npc').first().evaluate(el=>el.getAnimations().find(a=>a.animationName==='frog-idle')?.currentTime);
  const before=await idleTime();assert.ok(before>250);
  await page.locator('.story [data-choice]').first().click();
  assert.equal(await scene.locator('.npc--enter').count(),0,'existing NPCs must not re-enter on a new node');
  const after=await idleTime();assert.ok(after>=before-100,'idle phase should survive a rerender');
  await page.locator('.story [data-action="advance"]').click();
  await page.locator('[data-action="memories"]').click();
  assert.equal(await page.locator('.memory--new[data-memory="foto_insieme"]').count(),1,'new memory is highlighted');
  await page.locator('[data-action="back"]').click();
  const party=structuredClone(fixture);Object.assign(party,{day:7,introDay:7,actions:4,moment:'evening',dayEnded:true,currentActivity:null,currentEvent:{id:'story_party_day',node:'finale',automatic:'day7_party',participants:[]},automatic:{queue:['day7_party'],completed:[]}});
  await open(party);await page.locator('[data-choice="party_final_full"]').click();assert.equal(await scene.locator('.scene--party').count(),0);assert.ok((await scene.getAttribute('class')).includes('scene--party'));await capture('party');
  await page.locator('.story [data-action="advance"]').click();assert.equal(await page.locator('.credits').count(),1);await capture('credits');
  await page.locator('[data-action="menu"]').click();await page.getByRole('button',{name:'Crediti',exact:true}).click();assert.equal(await page.locator('.credits').count(),1);
  await page.locator('[data-action="credits-skip"]').click();await page.getByRole('button',{name:'Impostazioni',exact:true}).click();
  await page.locator('#motion').focus();await page.keyboard.press('Space');
  assert.equal(await page.evaluate(()=>document.activeElement?.id),'motion','focus stays on an existing control after rerender');
  await page.locator('[data-action="back"]').click();
  assert.equal(await page.locator('.main-menu__logo').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await page.locator('.main-menu').evaluate(el=>getComputedStyle(el,'::before').display),'none');
  await page.getByRole('button',{name:'Impostazioni',exact:true}).click();await page.locator('#motion').uncheck();await page.locator('[data-action="back"]').click();
  await page.getByRole('button',{name:'Crediti',exact:true}).click();
  await page.emulateMedia({reducedMotion:'reduce'});
  assert.equal(await page.locator('.credits-frog').evaluate(el=>getComputedStyle(el).animationName),'none');
  await page.locator('[data-action="credits-skip"]').click();
  assert.equal(await page.locator('.main-menu__logo').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.equal(await page.locator('.main-menu').evaluate(el=>getComputedStyle(el,'::before').display),'none');
  await page.getByRole('button',{name:'Continua',exact:true}).click();
  if(await scene.count()) assert.equal(await scene.locator('.pet img').evaluate(el=>getComputedStyle(el).animationName),'none');
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Visual polish checks passed at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
