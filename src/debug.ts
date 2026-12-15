import './style.css';
import { content } from './data';
import { createGame, GameEngine, matches } from './engine';
import { SaveSystem } from './save';
import type { GameState, Stat } from './types';

const root=document.querySelector<HTMLElement>('#app')!;
if (!import.meta.env.DEV) { root.textContent='TamaFroggy — motore in preparazione.'; } else { startDebug(); }
function startDebug() {
 const storage = new SaveSystem({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},content);
 const loaded=storage.load(); let state:GameState | null=loaded.status==='ok'?loaded.state:null; let message=loaded.status==='invalid'||loaded.status==='unavailable'?`Salvataggio non accessibile: ${loaded.error}`:'';
 const engine=()=>new GameEngine(state!,content,s=>{ try {storage.save(s);} catch(e) {message=`Salvataggio non riuscito: ${String(e)}`;} });
 const esc=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 const run=(f:()=>void)=>{ try {message=''; f();} catch(e) {message=String(e);} render(); };
 function render() {
  const e=state?engine():null; const current=e?.currentNode(); const replace=(s:string)=>esc(s.replaceAll('{name}',state?.protagonist.name ?? ''));
  root.innerHTML=`<h1>TamaFroggy <small>strumento di sviluppo</small></h1>${message?`<p role="alert">${esc(message)}</p>`:''}
  <section><h2>Nuova partita</h2><form id="new"><label>Nome <input name="name" required maxlength="40" value="Ranocchio"></label><label>Batteria iniziale <input name="energy" type="number" min="0" max="100" value="50"></label><fieldset><legend>Fino a due hobby</legend>${content.hobbies.map(h=>`<label><input type="checkbox" name="hobby" value="${h.id}">${h.name}</label>`).join(' ')}</fieldset><button>Inizia una nuova partita</button></form></section>
  ${state?`<section><h2>Giorno ${state.day} · ${['Mattina','Mezzogiorno','Pomeriggio','Sera'][Math.min(state.actions,3)]}</h2><p>${state.dayEnded?'Giornata conclusa.':`Azioni completate: ${state.actions}/4`}</p>${state.dayEnded?'<button id="next-day">Inizia il giorno successivo</button>':''}
  ${current?`<h3>${replace(current.event.title)}</h3>${current.event.thought?`<p><em>${replace(current.event.thought)}</em></p>`:''}<p>${replace(current.node.text)}</p>${(current.node.dialogues??[]).map(d=>`<p>${typeof d==='string'?replace(d):`${esc(d.speaker)}: ${replace(d.text)}`}</p>`).join('')}${current.node.choices?.filter(c=>matches(state!,c.condition)).map(c=>`<button data-choice="${esc(c.id)}">${replace(c.text)}</button>`).join('') || '<button id="advance">Continua</button>'}`:''}
  ${!state.dayEnded&&!current?`<h3>Attività</h3>${content.locations.map(l=>`<h4>${esc(l.name)}</h4>${e!.availableActivities(l.id).map(a=>`<button data-activity="${a.id}" data-location="${l.id}">${esc(a.name)}</button>`).join(' ')}`).join('')}`:''}</section>
  <section><h2>Debug</h2><label>Statistica <select id="stat"><option value="socialEnergy">Batteria sociale</option><option value="serenity">Serenità</option><option value="connection">Connessione</option></select></label><input id="value" type="number" min="0" max="100" value="50"><button id="set-stat">Modifica</button><h3>Forza evento</h3><select id="event">${content.events.map(x=>`<option value="${x.id}">${esc(x.title)}</option>`).join('')}</select><button id="force" ${state.dayEnded||current?'disabled':''}>Avvia con riposo a casa</button><details><summary>GameState</summary><pre>${esc(JSON.stringify(state,null,2))}</pre></details></section>`:''}
  <section><h2>Salvataggio</h2><button id="load">Carica</button><button id="export">Esporta JSON</button><label>Importa JSON <input id="import" type="file" accept="application/json,.json"></label></section>`;
  root.querySelector<HTMLFormElement>('#new')!.onsubmit=ev=>{ev.preventDefault();run(()=>{const form=new FormData(ev.currentTarget as HTMLFormElement); const fresh=createGame(content,{name:String(form.get('name')),species:'frog',socialEnergy:Number(form.get('energy')),hobbies:form.getAll('hobby').map(String)}); if(!confirm('Iniziare una nuova partita e sostituire il salvataggio presente?')) return; storage.replace(fresh); state=fresh;});};
  root.querySelectorAll<HTMLButtonElement>('[data-activity]').forEach(b=>b.onclick=()=>run(()=>engine().startActivity(b.dataset.activity!,b.dataset.location!)));
  root.querySelectorAll<HTMLButtonElement>('[data-choice]').forEach(b=>b.onclick=()=>run(()=>engine().advance(b.dataset.choice)));
  const button=(id:string,fn:()=>void)=>{const b=root.querySelector<HTMLButtonElement>(id);if(b)b.onclick=()=>run(fn);};
  button('#advance',()=>engine().advance()); button('#next-day',()=>engine().nextDay()); button('#set-stat',()=>engine().debugStat(root.querySelector<HTMLSelectElement>('#stat')!.value as Stat,Number(root.querySelector<HTMLInputElement>('#value')!.value))); button('#force',()=>engine().startActivity('rest','home',root.querySelector<HTMLSelectElement>('#event')!.value));
  button('#load',()=>{const result=storage.load();if(result.status==='ok')state=result.state;else message=result.status==='missing'?'Nessun salvataggio':result.error;});
  button('#export',()=>{const url=URL.createObjectURL(new Blob([storage.export()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tamafroggy-save.json';a.click();URL.revokeObjectURL(url);});
  root.querySelector<HTMLInputElement>('#import')!.onchange=async ev=>{const file=(ev.currentTarget as HTMLInputElement).files?.[0];if(!file)return;try {const json=await file.text(); if(confirm('Sostituire il salvataggio con il file selezionato?')) state=storage.import(json);}catch(err){message=String(err);}render();};
 }
 render();
}
