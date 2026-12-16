import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=JSON.parse(await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}), errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')errors.push(`${request.failure()?.errorText} ${request.url()}`);});
  await page.goto(base);
  const open=async save=>{await page.evaluate(value=>localStorage.setItem('tamafroggy-save',JSON.stringify(value)),save);await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();};
  const check=async (name,count)=>{
   const scene=page.locator('.scene-frame .scene'),bg=scene.locator('.scene__background');await bg.evaluate(img=>img.decode());
   assert.ok((await bg.getAttribute('src')).endsWith(`/assets/backgrounds/${name}.png`));
   const info=await bg.evaluate(img=>({width:img.naturalWidth,height:img.naturalHeight,rendering:getComputedStyle(img).imageRendering}));
   assert.deepEqual(info,{width:160,height:144,rendering:'pixelated'});
   const bounds=await scene.boundingBox();assert.ok(Math.abs(bounds.width/bounds.height-160/144)<0.001);
   const sprites=scene.locator('.pet,.npc');assert.equal(await sprites.count(),count+1);
   const boxes=await sprites.evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));
   for(const [i,a] of boxes.entries()) {
    assert.ok(Math.abs(a.width/bounds.width-0.2)<0.001);
    assert.ok(a.x>=bounds.x-0.1 && a.y>=bounds.y-0.1 && a.x+a.width<=bounds.x+bounds.width+0.1 && a.y+a.height<=bounds.y+bounds.height+0.1);
    for(const b of boxes.slice(i+1)) assert.ok(a.x+a.width<=b.x+0.1 || b.x+b.width<=a.x+0.1 || a.y+a.height<=b.y+0.1 || b.y+b.height<=a.y+0.1,'sprite overlap');
   }
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  };
  const capture=async name=>{if(process.env.UI_SCREENSHOTS && (width===390 || width===1280)){await mkdir('test-results',{recursive:true});await page.locator('.scene-frame').screenshot({path:`test-results/${name}-${width}.png`});}};
  for(const place of ['cafe','square']) {
   const single=structuredClone(fixture);single.location=place;
   await open(single);await check(place,1);await capture(place);
   const group=structuredClone(fixture);group.location=place;
   group.currentEvent=place==='cafe'?{id:'daily_group_cafe',node:'start',variant:'teal',participants:['pip','nocciola','luna','pepe']}:{id:'daily_group_photo',node:'start',variant:'photo',participants:['pip','nocciola','luna','pepe']};
   await open(group);await check(place,4);await capture(`${place}-group`);
   await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();await check(place,4);
  }
  const ordinary=structuredClone(fixture);Object.assign(ordinary,{day:7,introDay:7,location:'square'});ordinary.currentActivity.token='7:0';
  await open(ordinary);await check('square',1);
  for(const [choice,node] of [['party_final_full','full'],['party_final_short','short']]) {
   const party=structuredClone(fixture);Object.assign(party,{day:7,introDay:7,actions:4,moment:'evening',dayEnded:true,currentActivity:null,currentEvent:{id:'story_party_day',node:'finale',automatic:'day7_party',participants:[]},automatic:{queue:['day7_party'],completed:[]}});
   await open(party);await page.locator(`[data-choice="${choice}"]`).click();await check('square_party',1);await capture(`square-party-${node}`);
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tamafroggy-save')).currentEvent.node),node);
   await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();await check('square_party',1);
  }
  const free=structuredClone(fixture);Object.assign(free,{day:8,introDay:7,freeMode:true,location:'square'});free.currentActivity.token='8:0';
  await open(free);await check('square',1);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Final scene checks passed at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
