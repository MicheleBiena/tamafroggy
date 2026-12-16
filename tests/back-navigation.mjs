import { chromium } from 'playwright-core';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const fixture=await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8');
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
try {
 const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true}),errors=[];
 page.on('pageerror',error=>errors.push(error.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});
 await page.goto(base);await page.evaluate(value=>localStorage.setItem('tamafroggy-save',value),fixture);await page.reload();
 await page.getByRole('button',{name:'Crediti',exact:true}).click();assert.match(await page.locator('main').innerText(),/Pagina 1 di 2/);
 await page.locator('[data-action="credits-next"]').click();assert.match(await page.locator('main').innerText(),/Pagina 2 di 2/);
 await page.goBack();await page.getByRole('button',{name:'Nuova partita',exact:true}).waitFor();
 assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),fixture);
 await page.getByRole('button',{name:'Continua',exact:true}).click();assert.match(await page.locator('.story').innerText(),/Come vuoi reagire/);
 for(const [button,heading] of [['settings','Impostazioni'],['friends','Amici'],['memories','Ricordi']]) {
  await page.locator(`[data-action="${button}"]`).click();await page.getByRole('heading',{name:heading,exact:true}).waitFor();
  await page.goBack();assert.match(await page.locator('.story').innerText(),/Come vuoi reagire/);
  assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),fixture);
 }
 const beforeHistory=await page.evaluate(()=>history.length);
 await page.getByRole('button',{name:'Chiederle come sta.'}).click();
 assert.equal(await page.evaluate(()=>history.length),beforeHistory,'narrative nodes do not add history entries');
 const resolved=await page.evaluate(()=>JSON.parse(localStorage.getItem('tamafroggy-save')));assert.equal(resolved.relationships.luna.trust,2);assert.equal(resolved.actions,1);
 await page.locator('[data-menu="outside"]').last().click();await page.getByRole('button',{name:'Parco',exact:true}).click();await page.getByRole('button',{name:'Fare una passeggiata'}).click();
 await page.goBack();await page.getByRole('button',{name:'Fare una passeggiata'}).waitFor();
 await page.goBack();await page.getByRole('button',{name:'Parco',exact:true}).waitFor();
 await page.goBack();await page.locator('.action-grid').waitFor();
 assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('tamafroggy-save'))),resolved);
 await page.locator('[data-menu="outside"]').last().click();await page.getByRole('button',{name:'Parco',exact:true}).click();await page.getByRole('button',{name:'Fare una passeggiata'}).click();
 await page.getByRole('button',{name:'Inizia attività'}).click();const afterAction=await page.evaluate(()=>localStorage.getItem('tamafroggy-save'));
 await page.goBack();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),afterAction,'history cannot undo an activity or narrative node');
 assert.deepEqual(errors,[]);await page.close();
 const exit=await browser.newPage();await exit.goto(`${base}?outside=1`);await exit.goto(base);await exit.goBack();assert.match(exit.url(),/\?outside=1$/,'back at the root must not trap the player');await exit.close();
 console.log('Back navigation checks passed without reverting progress.');
} finally { await browser.close(); }
