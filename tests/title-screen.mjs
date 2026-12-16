import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile, mkdir } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height}}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')errors.push(`${request.failure()?.errorText} ${request.url()}`);});
  await page.goto(base);
  for(const saved of [false,true]) {
   if(saved){await page.evaluate(value=>localStorage.setItem('tamafroggy-save',value),fixture);await page.reload();}
   const bg=page.locator('.main-menu__background'),logo=page.locator('.main-menu__logo');
   await bg.evaluate(img=>img.decode());await logo.evaluate(img=>img.decode());
   assert.deepEqual(await bg.evaluate(img=>({width:img.naturalWidth,height:img.naturalHeight,rendering:getComputedStyle(img).imageRendering,fit:getComputedStyle(img).objectFit})),{width:160,height:240,rendering:'pixelated',fit:'cover'});
   assert.equal(await logo.evaluate(img=>getComputedStyle(img).imageRendering),'auto');
   assert.equal(await page.getByRole('button',{name:'Continua',exact:true}).isEnabled(),saved);
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth && document.documentElement.scrollHeight<=innerHeight+1),true,`viewport overflow ${width}x${height}`);
   for(const button of await page.locator('.main-menu button').all()) {const box=await button.boundingBox();assert.ok(box.width>=44&&box.height>=44);}
   if(process.env.UI_SCREENSHOTS){await mkdir('test-results',{recursive:true});await page.screenshot({path:`test-results/title-${width}-${saved?'saved':'empty'}.png`});}
  }
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Title screen checks passed with and without saves at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
