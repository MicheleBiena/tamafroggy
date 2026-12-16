import { spawn } from 'node:child_process';
import { mkdtemp, readFile, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, dirname, join, resolve } from 'node:path';
import { createServer } from 'node:net';
import assert from 'node:assert/strict';

const base=process.env.UI_BASE_URL || 'http://127.0.0.1:4174/tamafroggy/';
const executable=process.env.FIREFOX_PATH || 'C:/Program Files/Mozilla Firefox/firefox.exe';
const fixture=await readFile(new URL('./fixtures/phase2-save.json',import.meta.url),'utf8');
const delay=ms=>new Promise(resolve=>setTimeout(resolve,ms));
const freePort=()=>new Promise((resolvePort,reject)=>{const s=createServer();s.on('error',reject);s.listen(0,'127.0.0.1',()=>{const port=s.address().port;s.close(()=>resolvePort(port));});});

for(const systemReduce of [false,true]) {
 const root=resolve(tmpdir()),profile=resolve(await mkdtemp(join(root,'tamafroggy-motion-')));
 if(dirname(profile)!==root || !basename(profile).startsWith('tamafroggy-motion-'))throw Error('Unexpected temporary profile path');
 await writeFile(join(profile,'user.js'),`user_pref("ui.prefersReducedMotion", ${systemReduce?1:0});\n`);
 const port=await freePort();
 const child=spawn(executable,['-headless','-no-remote','--remote-debugging-port',String(port),'--profile',profile],{windowsHide:true,stdio:'ignore',env:{...process.env,MOZ_REMOTE_ALLOW_SYSTEM_ACCESS:'1'}});
 let ws,version='',measured=0;
 try {
  for(let i=0;i<40;i++) {try {ws=new WebSocket(`ws://127.0.0.1:${port}/session`);await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail;});break;}catch{ws?.close();ws=undefined;await delay(250);}}
  if(!ws)throw Error('Firefox WebDriver BiDi did not start');
  let next=0;const waiting=new Map(),errors=[];
  ws.onmessage=event=>{const message=JSON.parse(event.data);if(message.id && waiting.has(message.id)){const [ok,fail]=waiting.get(message.id);waiting.delete(message.id);message.type==='error'?fail(new Error(JSON.stringify(message))):ok(message.result);}else if(message.method==='log.entryAdded' && message.params.level==='error')errors.push(message.params.text);};
  const send=(method,params)=>new Promise((ok,fail)=>{const id=++next;waiting.set(id,[ok,fail]);ws.send(JSON.stringify({id,method,params}));});
  const session=await send('session.new',{capabilities:{alwaysMatch:{}}});version=session.capabilities.browserVersion;
  await send('session.subscribe',{events:['log.entryAdded']});
  const context=(await send('browsingContext.getTree',{})).contexts[0].context;
  const navigate=()=>send('browsingContext.navigate',{context,url:base,wait:'complete'});
  const evaluate=async expression=>{const answer=await send('script.evaluate',{expression,target:{context},awaitPromise:true});if(answer.type==='exception')throw Error(JSON.stringify(answer.exceptionDetails));return answer.result.value;};
  await navigate();
  for(const [width,height] of [[320,568],[360,760],[390,844],[1280,900]]) {
   await send('browsingContext.setViewport',{context,viewport:{width,height},devicePixelRatio:1});
   for(const internalReduce of [false,true]) for(const saved of [false,true]) {
    await evaluate(`localStorage.setItem('tamafroggy-reduced-motion',${JSON.stringify(String(internalReduce))});${saved?`localStorage.setItem('tamafroggy-save',${JSON.stringify(fixture)})`:"localStorage.removeItem('tamafroggy-save')"};true`);
    await navigate();
    const prefs=JSON.parse(await evaluate("JSON.stringify({system:matchMedia('(prefers-reduced-motion: reduce)').matches,internal:localStorage.getItem('tamafroggy-reduced-motion'),applied:document.querySelector('#app').classList.contains('reduce-motion'),width:innerWidth,height:innerHeight})"));
    assert.deepEqual(prefs,{system:systemReduce,internal:String(internalReduce),applied:internalReduce,width,height});
    await evaluate(`document.querySelector('[data-action="${saved?'continue':'new-game'}"]').click();true`);
    const sample=async()=>JSON.parse(await evaluate("JSON.stringify((()=>{const e=document.querySelector('.pet img'),s=getComputedStyle(e),a=e.getAnimations().find(x=>x.animationName==='frog-idle'),r=e.parentElement.getBoundingClientRect();return {name:s.animationName,duration:s.animationDuration,play:s.animationPlayState,iterations:s.animationIterationCount,transform:s.transform,time:a?.currentTime??null,classes:e.parentElement.className,x:r.x,y:r.y}})())"));
    const first=await sample();await delay(500);const second=await sample();
    if(systemReduce||internalReduce){assert.equal(second.name,'none');assert.equal(second.transform,'none');assert.equal(second.time,null);}
    else {assert.equal(second.name,'frog-idle');assert.equal(second.duration,'1.8s');assert.equal(second.play,'running');assert.equal(second.iterations,'infinite');assert.ok(second.time>first.time+250);assert.notEqual(second.transform,first.transform);measured++;}
    assert.match(second.classes,/\bpet\b/);assert.ok(Math.abs(first.x-second.x)<.1 && Math.abs(first.y-second.y)<.1,'anchor remains stationary');
    if(!systemReduce && internalReduce && saved && width===1280) {
     await evaluate("document.querySelector('[data-action=settings]').click();true");
     assert.equal(await evaluate("document.querySelector('#motion').checked"),true);
     await evaluate("const e=document.querySelector('#motion');e.checked=false;e.dispatchEvent(new Event('change',{bubbles:true}));true");
     await evaluate("document.querySelector('[data-action=back]').click();true");await delay(250);
     assert.equal(await evaluate("localStorage.getItem('tamafroggy-reduced-motion')"),'false');
     assert.equal(await evaluate("getComputedStyle(document.querySelector('.pet img')).animationName"),'frog-idle');
     await navigate();await evaluate("document.querySelector('[data-action=settings]').click();true");assert.equal(await evaluate("document.querySelector('#motion').checked"),false);
    }
   }
  }
  assert.deepEqual(errors,[]);await send('session.end',{});
  console.log(`Firefox ${version}, system reduction ${systemReduce}: ${measured} active sprite measurements across four viewports; internal preference and saves checked.`);
 } finally {
  ws?.close();child.kill();await delay(500);
  await rm(profile,{recursive:true,force:true,maxRetries:5,retryDelay:200}).catch(()=>{});
 }
}
