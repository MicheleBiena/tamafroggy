import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=JSON.parse(await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8'));
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
  const page=await browser.newPage({viewport:{width,height},reducedMotion:'reduce'}),errors=[];
  page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
  page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
  await page.goto(base);
  for(const [emotion,word] of Object.entries({neutral:'tranquilla',happy:'felice',tired:'stanca',worried:'pensierosa',sad:'triste',relaxed:'rilassata'})) {
   const state=structuredClone(fixture);Object.assign(state,{emotion,location:'home',currentEvent:null,currentActivity:null,desire:null});
   await page.evaluate(value=>localStorage.setItem('tamafroggy-save',JSON.stringify(value)),state);await page.reload();
   await page.getByRole('button',{name:'Continua',exact:true}).click();
   assert.match(await page.locator('.thought-card').innerText(),new RegExp(`si sente ${word}\\.`));
   assert.match(await page.locator('.status-meta').innerText(),/Serenità\s+neutra/i);
   assert.equal(await page.locator('.pet img').evaluate(el=>getComputedStyle(el).animationName),'none');
   assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  }
  await page.locator('[data-action="menu"]').click();
  const raw=await page.evaluate(()=>localStorage.getItem('tamafroggy-save'));
  await page.getByRole('button',{name:'Crediti',exact:true}).click();
  assert.match(await page.locator('main').innerText(),/Pagina 1 di 2/);assert.equal(await page.locator('.credits-logo').count(),1);
  await page.locator('[data-action="credits-next"]').click();
  assert.match(await page.locator('main').innerText(),/Michele Biena/);assert.doesNotMatch(await page.locator('main').innerText(),/festa|domani|liberamente/i);
  await page.locator('[data-action="credits-next"]').click();await page.getByRole('button',{name:'Nuova partita',exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);
  assert.deepEqual(errors,[]);await page.close();
 }
 console.log('Release candidate browser checks passed at 320, 360, 390 and desktop.');
} finally { await browser.close(); }
