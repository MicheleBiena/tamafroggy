import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 let measured=0;
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) for(const systemReduce of [false,true]) for(const internalReduce of [false,true]) for(const saved of [false,true]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:systemReduce?'reduce':'no-preference'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  await page.goto(base);await page.evaluate(({fixture,internalReduce,saved})=>{localStorage.setItem('tamafroggy-reduced-motion',String(internalReduce));if(saved)localStorage.setItem('tamafroggy-save',fixture);else localStorage.removeItem('tamafroggy-save');},{fixture,internalReduce,saved});await page.reload();
  assert.equal(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches),systemReduce);
  assert.equal(await page.locator('#app').evaluate(el=>el.classList.contains('reduce-motion')),internalReduce);
  if(saved)await page.getByRole('button',{name:'Continua',exact:true}).click();else await page.getByRole('button',{name:'Nuova partita',exact:true}).click();
  const sprite=page.locator('.pet img').first(),wrapper=page.locator('.pet').first();await sprite.waitFor();
  const snapshot=()=>sprite.evaluate(el=>{const s=getComputedStyle(el),a=el.getAnimations().find(x=>x.animationName==='frog-idle');return {name:s.animationName,duration:s.animationDuration,play:s.animationPlayState,iterations:s.animationIterationCount,transform:s.transform,time:a?.currentTime??null,classes:el.parentElement.className};});
  const start=await snapshot(),anchor=await wrapper.boundingBox();await page.waitForTimeout(500);const end=await snapshot(),anchorAfter=await wrapper.boundingBox();
  if(systemReduce||internalReduce){assert.equal(end.name,'none');assert.equal(end.transform,'none');assert.equal(end.time,null);}
  else {assert.equal(end.name,'frog-idle');assert.equal(end.duration,'1.8s');assert.equal(end.play,'running');assert.equal(end.iterations,'infinite');assert.ok(end.time>start.time+250);assert.notEqual(end.transform,start.transform);measured++;}
  assert.match(end.classes,/\bpet\b/);assert.ok(Math.abs(anchor.x-anchorAfter.x)<.1 && Math.abs(anchor.y-anchorAfter.y)<.1,'anchor remains stationary');
  assert.deepEqual(errors,[]);await page.close();
 }
 const page=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'});await page.goto(base);
 await page.evaluate(()=>localStorage.setItem('tamafroggy-reduced-motion','true'));await page.reload();await page.getByRole('button',{name:'Impostazioni',exact:true}).click();
 assert.equal(await page.locator('#motion').isChecked(),true);await page.locator('#motion').uncheck();await page.locator('[data-action="back"]').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-reduced-motion')),'false');assert.equal(await page.locator('.main-menu__logo').evaluate(el=>getComputedStyle(el).animationName),'title-float');
 await page.reload();await page.getByRole('button',{name:'Impostazioni',exact:true}).click();assert.equal(await page.locator('#motion').isChecked(),false);await page.close();
 console.log(`Chromium: ${measured} active sprite measurements; system and internal reduced motion, old saves and new games verified at all sizes.`);
} finally { await browser.close(); }
