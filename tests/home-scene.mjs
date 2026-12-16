import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const base = process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const save = JSON.parse(await readFile(new URL('./fixtures/phase2-save.json', import.meta.url), 'utf8'));
Object.assign(save, { location:'home', currentEvent:null, currentActivity:null });
const browser = await chromium.launch({ executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe', headless:true });
try {
 for (const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'});
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  await page.goto(base);
  await page.evaluate(value=>localStorage.setItem('tamafroggy-save',JSON.stringify(value)),save);
  await page.reload();
  await page.getByRole('button',{name:'Continua',exact:true}).click();
  const background=page.locator('.scene__background');
  await background.evaluate(img=>img.decode());
  const dimensions=await background.evaluate(img=>({width:img.naturalWidth,height:img.naturalHeight,rendering:getComputedStyle(img).imageRendering}));
  assert.deepEqual(dimensions,{width:160,height:144,rendering:'pixelated'});
  assert.ok((await background.getAttribute('src')).endsWith('/assets/backgrounds/home.png'));
  const scene=await page.locator('.scene-frame .scene').boundingBox();
  const frog=await page.locator('.scene-frame .pet').boundingBox();
  assert.ok(Math.abs(scene.width/scene.height-160/144)<0.001);
  assert.ok(Math.abs(frog.width/scene.width-0.2)<0.001);
  assert.ok(Math.abs((frog.x+frog.width/2-scene.x)/scene.width-0.5125)<0.001);
  assert.ok(Math.abs((frog.y+frog.height-scene.y)/scene.height-0.729167)<0.001);
  const buttons=page.locator('.scene-frame .hotspot');
  assert.equal(await buttons.count(),5);
  const boxes=await buttons.evaluateAll(items=>items.map(item=>{const r=item.getBoundingClientRect();return {x:r.x,y:r.y,width:r.width,height:r.height};}));
  for(const [i,a] of boxes.entries()) {
   assert.ok(a.width>=44 && a.height>=44,`target ${i} at ${width}px`);
   for(const b of boxes.slice(i+1)) assert.ok(a.x+a.width<=b.x+0.1 || b.x+b.width<=a.x+0.1 || a.y+a.height<=b.y+0.1 || b.y+b.height<=a.y+0.1,'overlapping hotspots');
  }
  if(process.env.UI_SCREENSHOTS && (width===390 || width===1280)) {
   await mkdir('test-results',{recursive:true});
   await page.locator('.scene-frame').screenshot({path:`test-results/home-${width}.png`});
  }
  const before=await page.evaluate(()=>localStorage.getItem('tamafroggy-save'));
  for(const menu of ['rest','personal','communication','outside','thought']) {
   await page.locator(`.scene-frame [data-menu="${menu}"]`).click();
   assert.equal(await page.locator('.scene-frame .hotspot').count(),0,`${menu} opened`);
   await page.locator('[data-action="close-menu"]').click();
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),before);
  await page.reload(); await page.getByRole('button',{name:'Continua',exact:true}).click();
  assert.equal(await page.locator('.scene-frame .hotspot').count(),5);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  assert.deepEqual(errors,[]);
  await page.close();
 }
 console.log('Home scene checks passed at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
