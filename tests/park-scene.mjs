import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=JSON.parse(await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[],requests=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')errors.push(`${request.failure()?.errorText} ${request.url()}`);});
  page.on('request',request=>requests.push(request.url()));
  await page.goto(base);
  const open=async save=>{
   await page.evaluate(value=>localStorage.setItem('tamafroggy-save',JSON.stringify(value)),save);
   await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();
  };
  const check=async (expectedNpcs,stage=1)=>{
   const scene=page.locator('.scene-frame .scene'),bg=scene.locator('.scene__background'),overlay=scene.locator('.scene__overlay');
   await bg.evaluate(img=>img.decode());await overlay.evaluate(img=>img.decode());
   assert.ok((await bg.getAttribute('src')).endsWith('/assets/backgrounds/park.png'));
   assert.ok((await overlay.getAttribute('src')).endsWith(`/assets/props/max_stage_${stage}.png`));
   const info=await overlay.evaluate(img=>({width:img.naturalWidth,height:img.naturalHeight,rendering:getComputedStyle(img).imageRendering,events:getComputedStyle(img).pointerEvents}));
   assert.deepEqual(info,{width:160,height:144,rendering:'pixelated',events:'none'});
   assert.equal(await bg.evaluate(img=>getComputedStyle(img).imageRendering),'pixelated');
   const bounds=await scene.boundingBox(),image=await bg.boundingBox(),layer=await overlay.boundingBox();
   assert.ok(Math.abs(bounds.width/bounds.height-160/144)<0.001);
   for(const key of ['x','y','width','height']) assert.ok(Math.abs(layer[key]-image[key])<0.1);
   const sprites=scene.locator('.pet,.npc');assert.equal(await sprites.count(),expectedNpcs+1);
   const boxes=await sprites.evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));
   for(const [i,a] of boxes.entries()) {
    assert.ok(Math.abs(a.width/bounds.width-0.2)<0.001);
    assert.ok(a.x>=bounds.x-0.1 && a.y>=bounds.y-0.1 && a.x+a.width<=bounds.x+bounds.width+0.1 && a.y+a.height<=bounds.y+bounds.height+0.1);
    for(const b of boxes.slice(i+1)) assert.ok(a.x+a.width<=b.x+0.1 || b.x+b.width<=a.x+0.1 || a.y+a.height<=b.y+0.1 || b.y+b.height<=a.y+0.1,'sprite overlap');
   }
   assert.equal(await scene.locator('.hotspot').count(),0);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  };
  const solo=structuredClone(fixture);solo.currentEvent={id:'breeze',node:'start'};
  await open(solo);await check(0);
  if(process.env.UI_SCREENSHOTS && (width===390 || width===1280)) {await mkdir('test-results',{recursive:true});await page.locator('.scene-frame').screenshot({path:`test-results/max-stage-1-${width}.png`});}
  for(const [day,plant,stage] of [[3,{discoveredDay:1,named:false,flowerSeen:false},1],[4,{discoveredDay:1,named:true,flowerSeen:false},2],[7,{discoveredDay:1,named:true,flowerSeen:false},2],[8,{discoveredDay:1,named:true,flowerSeen:true},3]]) {
   const later=structuredClone(solo);Object.assign(later,{day,introDay:Math.min(day,7),freeMode:day>=8,plant});later.currentActivity.token=`${day}:0`;
   await open(later);await check(0,stage);
   assert.deepEqual((await page.evaluate(()=>JSON.parse(localStorage.getItem('tamafroggy-save')))).plant,plant);
   if(process.env.UI_SCREENSHOTS && (width===390 || width===1280) && (day===4 || day===8)) await page.locator('.scene-frame').screenshot({path:`test-results/max-stage-${stage}-${width}.png`});
   await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();await check(0,stage);
  }
  await open(fixture);await check(1);
  if(process.env.UI_SCREENSHOTS && (width===390 || width===1280)) {await mkdir('test-results',{recursive:true});await page.locator('.scene-frame').screenshot({path:`test-results/park-${width}.png`});}
  const group=structuredClone(fixture);group.currentEvent={id:'daily_group_photo',node:'start',variant:'photo',participants:['pip','nocciola','luna','pepe']};
  await open(group);await check(4);
  assert.match(await page.locator('.story').innerText(),/foto tutti insieme/i);
  if(process.env.UI_SCREENSHOTS && (width===390 || width===1280)) await page.locator('.scene-frame').screenshot({path:`test-results/park-group-${width}.png`});
  await page.reload();await page.getByRole('button',{name:'Continua',exact:true}).click();await check(4);
  assert.ok([1,2,3].every(stage=>requests.some(url=>url.includes(`/max_stage_${stage}.png`))),'all existing stages must load');
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Park scene checks passed at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
