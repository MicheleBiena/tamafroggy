// Start Vite or its preview first; set UI_BASE_URL and CHROME_PATH when necessary.
import { chromium } from 'playwright-core';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:5173/';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH || 'C:/Program Files/Google/Chrome/Application/chrome.exe',headless:true});
const failures=[];
function monitor(page){
 page.on('pageerror',error=>failures.push(error.message));
 page.on('console',message=>{if(message.type()==='error')failures.push(message.text());});
 page.on('response',response=>{if(response.status()>=400)failures.push(`${response.status()} ${response.url()}`);});
 page.on('requestfailed',request=>{if(request.failure()?.errorText!=='net::ERR_ABORTED')failures.push(`${request.failure()?.errorText} ${request.url()}`);});
}
const fixture=JSON.parse(await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8'));
const seed=async (page,value)=>{await page.evaluate(value=>localStorage.setItem('tamafroggy-save',value),value);await page.reload();};
try {
 for(const [width,height] of [[320,480],[375,667],[390,844],[430,932],[1280,900]]){
  const page=await browser.newPage({viewport:{width,height}});monitor(page);await page.goto(base);
  assert.equal(await page.getByRole('heading',{name:'TamaFroggy – Vita da rana'}).count(),1);
  const logo=page.locator('.main-menu__logo');await logo.evaluate(img=>img.decode());
  assert.ok((await logo.evaluate(img=>img.naturalWidth))>0);
  assert.equal(await page.getByRole('button',{name:'Continua',exact:true}).isDisabled(),true);
  assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  for(const button of await page.locator('.main-menu button').all()) {const rect=await button.boundingBox();assert.ok(rect.width>=44&&rect.height>=44);}
  if(process.env.UI_SCREENSHOTS && width===320)await page.screenshot({path:'test-menu-mobile.png',fullPage:true});
  if(process.env.UI_SCREENSHOTS && width===1280)await page.screenshot({path:'test-menu-desktop.png',fullPage:true});
  await page.close();
 }
 const page=await browser.newPage({viewport:{width:375,height:720}});monitor(page);await page.goto(base);
 const manifestURL=await page.locator('link[rel="manifest"]').evaluate(element=>element.href);
 const manifestResponse=await page.request.get(manifestURL);assert.equal(manifestResponse.status(),200);const manifest=await manifestResponse.json();
 assert.equal(manifest.name,'TamaFroggy – Vita da rana');assert.equal(manifest.short_name,'TamaFroggy');assert.equal(manifest.lang,'it');assert.equal(manifest.display,'standalone');
 assert.equal(manifest.background_color,'#F3F0DC');assert.equal(manifest.theme_color,'#F3F0DC');assert.equal(manifest.orientation,'portrait-primary');
 assert.equal(new URL(manifest.start_url,manifestURL).href,new URL('./',manifestURL).href);assert.equal(new URL(manifest.scope,manifestURL).href,new URL('./',manifestURL).href);
 for(const entry of manifest.icons){const response=await page.request.get(new URL(entry.src,manifestURL).href);assert.equal(response.status(),200);const bytes=await response.body();assert.equal(bytes.readUInt32BE(16),Number(entry.sizes.split('x')[0]));assert.equal(bytes.readUInt32BE(20),Number(entry.sizes.split('x')[1]));}
 assert.deepEqual(manifest.icons.map(icon=>icon.purpose),['any','any','maskable']);
 for(const selector of ['link[rel="icon"]','link[rel="apple-touch-icon"]']){const href=await page.locator(selector).evaluate(element=>element.href);assert.equal((await page.request.get(href)).status(),200);}
 const favicon=await (await page.request.get(await page.locator('link[rel="icon"]').evaluate(e=>e.href))).text();assert.match(favicon,/viewBox="-47\.5 0 705 705"/);
 const apple=await (await page.request.get(await page.locator('link[rel="apple-touch-icon"]').evaluate(e=>e.href))).body();assert.equal(apple.readUInt32BE(16),180);assert.equal(apple.readUInt32BE(20),180);
 // A valid in-progress save opens at the exact node; menu and credits do not mutate it.
 const raw=JSON.stringify(fixture);await seed(page,raw);assert.equal(await page.getByRole('button',{name:'Continua',exact:true}).isEnabled(),true);
 await page.getByRole('button',{name:'Crediti',exact:true}).click();
 const menuCredits=[];for(let i=0;i<2;i++){menuCredits.push(await page.locator('.credits').locator('h2,p,blockquote').allTextContents());if(i===1)assert.equal(await page.getByRole('link',{name:'GitHub'}).getAttribute('href'),'https://github.com/MicheleBiena/');if(i<1)await page.locator('[data-action="credits-next"]').click();}
 assert.match(menuCredits[0].join(' '),/DELTARUNE/);assert.match(menuCredits[1].join(' '),/Michele Biena/);
 assert.match(await page.locator('.credits').innerText(),/Chiudi/);assert.doesNotMatch(await page.locator('.credits').innerText(),/festa|domani|liberamente/i);
 await page.locator('[data-action="credits-skip"]').click();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);
 await page.getByRole('button',{name:'Continua',exact:true}).click();assert.match(await page.locator('.story').innerText(),/Come vuoi reagire/);
 await page.locator('[data-action="menu"]').click();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);
 await page.getByRole('button',{name:'Continua',exact:true}).click();assert.match(await page.locator('.story').innerText(),/Come vuoi reagire/);await page.locator('[data-action="menu"]').click();
 page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'Nuova partita',exact:true}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);
 page.once('dialog',dialog=>dialog.accept());await page.getByRole('button',{name:'Nuova partita',exact:true}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);
 await page.locator('[data-action="on-next"]').click();await page.locator('#pet-name').fill('Nuova Rana');await page.locator('[data-action="name-next"]').click();await page.locator('[data-action="on-next"]').click();await page.locator('[data-action="on-next"]').click();
 assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),raw);await page.locator('[data-action="create"]').click();
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('tamafroggy-save')).protagonist.name),'Nuova Rana');
 await page.locator('[data-action="menu"]').click();await page.getByRole('button',{name:'Impostazioni',exact:true}).click();
 const download=page.waitForEvent('download');await page.locator('[data-action="export"]').click();assert.equal((await download).suggestedFilename(),'tamafroggy-salvataggio.json');
 page.once('dialog',dialog=>dialog.accept());await page.locator('#import').setInputFiles({name:'old.json',mimeType:'application/json',buffer:Buffer.from(raw)});await page.getByText('Partita importata.').waitFor();await page.locator('[data-action="back"]').click();
 await page.getByRole('button',{name:'Continua',exact:true}).click();assert.match(await page.locator('.story').innerText(),/Come vuoi reagire/);
 // Compare the same credit pages in the ending sequence.
 const finalDay=structuredClone(fixture);finalDay.day=7;finalDay.introDay=7;finalDay.actions=4;finalDay.moment='evening';finalDay.dayEnded=true;finalDay.currentActivity=null;finalDay.currentEvent={id:'story_party_day',node:'finale',automatic:'day7_party',participants:[]};finalDay.automatic={queue:['day7_party'],completed:[]};
 await seed(page,JSON.stringify(finalDay));await page.getByRole('button',{name:'Continua',exact:true}).click();await page.locator('[data-choice="party_final_home"]').click();await page.locator('.story [data-action="advance"]').click();
 const endingCredits=[];for(let i=0;i<3;i++){endingCredits.push(await page.locator('.credits').locator('h2,p,blockquote').allTextContents());if(i<2)await page.locator('[data-action="credits-next"]').click();}
 assert.deepEqual(endingCredits.slice(0,2),menuCredits);assert.match(endingCredits[2].join(' '),/festa.*domani/i);await page.locator('[data-action="credits-skip"]').click();
 // Corrupt and future-version saves remain untouched and cannot be continued.
 for(const value of ['not-json','{"version":999}']){await seed(page,value);assert.equal(await page.getByRole('button',{name:'Continua',exact:true}).isDisabled(),true);page.once('dialog',dialog=>dialog.dismiss());await page.getByRole('button',{name:'Nuova partita',exact:true}).click();assert.equal(await page.evaluate(()=>localStorage.getItem('tamafroggy-save')),value);}
 await page.close();assert.deepEqual(failures,[]);
 console.log('Menu/PWA checks passed: layouts, manifest, icons, save protection, import/export and contextual credits.');
} finally { await browser.close(); }
