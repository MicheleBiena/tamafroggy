import './style.css';
import { assets, maxOverlay } from './assets';
import { credits } from './credits';
import { battery, batteryLabel } from './battery';
import { icon, iconFallbackFromName, type IconName } from './icons';
import { content } from './data';
import { createGame, GameEngine, matches, qualitative } from './engine';
import { SaveSystem } from './save';
import type { Activity, Emotion, GameState, Moment } from './types';

if (import.meta.env.DEV && new URLSearchParams(location.search).has('debug')) {
 void import('./debug');
} else {
 startApp();
}

function startApp() {
 const root=document.querySelector<HTMLElement>('#app')!;
 const storage=new SaveSystem({getItem:k=>localStorage.getItem(k),setItem:(k,v)=>localStorage.setItem(k,v)},content);
 const loaded=storage.load();
 let saveStatus=loaded.status;
 let saveWarning=false;
 let state:GameState|null=loaded.status==='ok'?loaded.state:null;
 let screen:'welcome'|'onboarding'|'game'|'settings'|'friends'|'memories'|'credits'='welcome';
 let returnScreen:'welcome'|'game'='welcome';
 let creditsReturn:'welcome'|'settings'='settings';
 let step=0, petName='', energy=60, hobbies:string[]=[];
 let reviewCreditsPage=0;
 let newGameSnapshot:string|null|undefined;
 let menu:''|'rest'|'personal'|'communication'|'outside'|'thought'='', destination='', pending:Activity|null=null;
 type NavigationView={screen:'welcome'|'onboarding'|'game'|'settings'|'friends'|'memories'|'credits';returnScreen:'welcome'|'game';creditsReturn:'welcome'|'settings';menu:''|'rest'|'personal'|'communication'|'outside'|'thought';destination:string;pendingId:string|null;reviewCreditsPage:number};
 type NavigationEntry={session:string;index:number;revision:number;view:NavigationView};
 const navigationSession=`${Date.now()}-${performance.now()}`;
 let navigationEnabled=false,navigationIndex=0,navigationRevision=0;
 const navigationEntries:NavigationEntry[]=[];
 const navigationView=():NavigationView=>({screen,returnScreen,creditsReturn,menu,destination,pendingId:pending?.id ?? null,reviewCreditsPage});
 function recordNavigation(push=false) {
  if(!navigationEnabled)return;
  const index=push?navigationIndex+1:navigationIndex;
  const entry:NavigationEntry={session:navigationSession,index,revision:navigationRevision,view:navigationView()};
  try {const existing=history.state && typeof history.state==='object'?history.state:{};if(push){history.pushState({...existing,tamafroggyNavigation:entry},'');navigationEntries.splice(index);}else history.replaceState({...existing,tamafroggyNavigation:entry},'');navigationIndex=index;navigationEntries[index]=entry;}catch{navigationEnabled=false;}
 }
 function backThroughHistory(action:string|undefined):boolean {
  if(!navigationEnabled || navigationIndex<=0)return false;
  const previous=navigationEntries[navigationIndex-1];if(!previous || previous.revision!==navigationRevision)return false;
  const view=previous.view;
  const matchesTarget=action==='back' && ['settings','friends','memories'].includes(screen)?view.screen===returnScreen:
   action==='credits-skip' && screen==='credits'?view.screen===creditsReturn:
   action==='credits-next' && screen==='credits' && reviewCreditsPage===1?view.screen===creditsReturn:
   action==='close-menu' && screen==='game'?view.screen==='game' && !view.menu:
   action==='back-destination' && screen==='game'?view.screen==='game' && view.menu==='outside' && !view.destination && !view.pendingId:
   action==='cancel-pending' && screen==='game'?view.screen==='game' && view.menu===menu && view.destination===destination && !view.pendingId:false;
  if(!matchesTarget)return false;
  try {history.back();return true;}catch{navigationEnabled=false;return false;}
 }
 window.addEventListener('popstate',event=>{
  const entry=event.state?.tamafroggyNavigation as NavigationEntry|undefined;
  if(!navigationEnabled || !entry || entry.session!==navigationSession || !Number.isInteger(entry.index))return;
  navigationIndex=entry.index;
  if(entry.revision===navigationRevision) {
   const view=entry.view;screen=view.screen;returnScreen=view.returnScreen;creditsReturn=view.creditsReturn;menu=view.menu;destination=view.destination;reviewCreditsPage=view.reviewCreditsPage;
   pending=view.pendingId && state?engine().availableActivities(destination||'home').find(item=>item.id===view.pendingId) ?? null:null;
  } else {screen=state?'game':'welcome';menu='';destination='';pending=null;}
  message='';render();recordNavigation();
  const title=root.querySelector<HTMLElement>('h1');if(title){title.tabIndex=-1;title.focus({preventScroll:true});}
 });
 let message=loaded.status==='invalid'?'Il salvataggio presente non può essere letto. Puoi esportarlo dalle impostazioni prima di sostituirlo.':loaded.status==='unavailable'?'Il salvataggio non è disponibile su questo dispositivo.':'';
 let reduceMotion=false;
 let lastScreen='', lastDay:number|undefined, lastEnded:boolean|undefined, lastFree:boolean|undefined;
 let knownMemories: Set<string>|null=null;
 const newMemories=new Set<string>();
 try { reduceMotion=(localStorage.getItem('tamafroggy-reduced-motion') ?? localStorage.getItem('a-modo-mio-reduced-motion'))==='true'; } catch { /* Optional preference. */ }
 const escape=(s:string)=>s.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]!));
 const text=(s:string)=>escape(s.replaceAll('{name}',state?.protagonist.name ?? petName));
 const engine=()=>new GameEngine(state!,content,s=>{navigationRevision++;try {storage.save(s);saveWarning=false;saveStatus='ok';} catch {saveWarning=true;message='Non siamo riusciti a salvare. Puoi continuare, ma i progressi potrebbero andare persi.';}});
 const act=(fn:()=>void)=>{try {message='';fn();}catch {message='Operazione non riuscita. Riprova.';}render();};
 const momentNames:Record<Moment,string>={morning:'Mattina',noon:'Mezzogiorno',afternoon:'Pomeriggio',evening:'Sera'};
 const feelings:Record<Emotion,string>={neutral:'tranquilla',happy:'felice',tired:'stanca',worried:'pensierosa',sad:'triste',relaxed:'rilassata'};
 type Place=keyof typeof assets.scenes;
 const validPlace=(p:string):p is Place=>p in assets.scenes;
 const scene=(place:Place, moment:Moment='morning', npcs:string[]=[], interactive=false, expression:Emotion|'sleeping'='neutral', party=false)=>{
  const pos=assets.positions[place]; const layout=assets.sceneLayouts[place]; const characters=npcs.filter(npc=>npc in assets.characters).slice(0,4); const positions=[4,23,65,80];
  const frogAnchor=layout?.frog.anchorsByNpcCount?.[characters.length] ?? layout?.frog.anchor;
  const frogStyle=layout && frogAnchor?`left:${frogAnchor[0]}%;top:${frogAnchor[1]}%;width:${layout.frog.width}%;height:auto;aspect-ratio:1;translate:-50% -100%`:`left:${pos.pet[0]}%;top:${pos.pet[1]}%`;
  const npcStyle=(i:number)=>{const configured=layout?.npc;const anchors=configured?.anchorsByNpcCount?.[characters.length] ?? configured?.anchors;const anchor=anchors?.[i] ?? anchors?.[0];return configured && anchor?`left:${anchor[0]}%;top:${anchor[1]}%;width:${configured.width}%;height:auto;aspect-ratio:1;translate:-50% -100%`:`left:${characters.length>1?positions[i]:pos.npc[0]}%;top:${pos.npc[1]}%`;};
  const overlay=place==='park'?`<img class="scene__overlay" src="${maxOverlay(state)}" alt="" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated;pointer-events:none">`:'';
  const hotspots=layout?layout.hotspots.map(({menu,label,rect})=>`<button class="hotspot" data-menu="${menu}" aria-label="${label}" style="left:${rect[0]}%;top:${rect[1]}%;width:${rect[2]}%;height:${rect[3]}%"></button>`).join(''):`<button class="hotspot bed" data-menu="rest" aria-label="Letto: riposati"></button><button class="hotspot shelf" data-menu="personal" aria-label="Libreria: tempo per te"></button><button class="hotspot phone" data-menu="communication" aria-label="Telefono: messaggi"></button><button class="hotspot door" data-menu="outside" aria-label="Porta: esci di casa"></button><button class="hotspot window" data-menu="thought" aria-label="Finestra: guarda fuori"></button>`;
  return `<div class="scene scene--${moment} scene--${place}${party && place==='square'?' scene--party':''}" data-place="${place}" ${layout?`style="aspect-ratio:${layout.aspectRatio}"`:''} aria-label="${place==='home'?'Una stanza accogliente':`Scena: ${escape(content.locations.find(l=>l.id===place)?.name ?? place)}`}" role="group"><img class="scene__background" src="${party && place==='square'?assets.squareParty:assets.scenes[place]}" alt="">${overlay}<div class="scene__light"></div><div class="pet" data-emotion="${expression}" style="${frogStyle}"><img data-motion-key="pet:${place}" src="${assets.frogExpressions[expression]}" alt=""></div>${characters.map((npc,i)=>`<div class="npc-position" data-npc="${npc}" style="${npcStyle(i)}"><img class="npc ${characters.length>1?'npc--group':''}" data-motion-key="npc:${place}:${npc}" style="--npc-duration:${1.7+i*.25}s;--npc-phase:-${i*.37}s" src="${assets.characters[npc as keyof typeof assets.characters]}" alt=""></div>`).join('')}${interactive?hotspots:''}</div>`;
 };
 const heading=(title:string,subtitle:string)=>`<header class="topline"><div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div></header>`;
 const back=`<button class="back" data-action="back">${icon('interface/back')} Indietro</button>`;
 function welcome() { return `<div class="main-menu"><img class="main-menu__background" src="${assets.menuBackground}" alt="" aria-hidden="true"><h1 class="main-menu__title"><img class="main-menu__logo" data-motion-key="menu-logo" src="${assets.logo}" alt="TamaFroggy – Vita da rana"></h1><nav class="main-menu__actions" aria-label="Menu principale"><button class="menu-button menu-button--primary" data-action="continue" ${saveStatus!=='ok'?'disabled':''}>Continua</button><button class="menu-button menu-button--secondary" data-action="new-game">Nuova partita</button><button class="menu-button menu-button--quiet" data-action="settings">Impostazioni</button><button class="menu-button menu-button--quiet" data-action="credits-open">Crediti</button></nav></div>`; }
 function onboarding() {
  let body='';
  if(step===0) body=`<div class="onboard-art">${scene('home')}</div><p class="lead">Una nuova amica.</p><p>Sarai una presenza invisibile e accompagnerai la rana nelle sue scelte.</p><button class="primary" data-action="on-next">Facciamo conoscenza ${icon('interface/next')}</button>`;
  if(step===1) body=`<p class="lead">Come si chiama?</p><p>Scegli un nome per la rana.</p><label for="pet-name">Nome della rana</label><input id="pet-name" maxlength="40" autocomplete="off" value="${escape(petName)}" placeholder="Il suo nome"><p class="hint">Fino a 40 caratteri.</p><button class="primary" data-action="name-next">Continua ${icon('interface/next')}</button>`;
  if(step===2) body=`<p class="lead">Batteria sociale</p><p>Quanta energia ha oggi la rana?</p><p class="hint">Tocca la batteria per colorarla.</p><div class="energy-picker">${battery(energy,true)}</div><p class="center hint" aria-live="polite">${batteryLabel(energy)}</p><button class="quiet battery-clear" data-energy="0" aria-pressed="${energy===0}">Svuota la batteria</button><button class="primary" data-action="on-next">Continua ${icon('interface/next')}</button>`;
  if(step===3) body=`<p class="lead">Cosa le piace?</p><p>Scegli fino a due interessi, oppure continua senza sceglierne.</p><div class="hobby-grid">${content.hobbies.map(h=>`<button class="hobby ${hobbies.includes(h.id)?'selected':''}" data-hobby="${h.id}" aria-pressed="${hobbies.includes(h.id)}">${icon(`hobbies/${h.id}` as IconName)}<span class="hobby__label">${escape(h.name)}</span></button>`).join('')}</div><button class="primary" data-action="on-next">Continua ${icon('interface/next')}</button>`;
  if(step===4) body=`<div class="onboard-art">${scene('square')}</div><p class="lead">Pronta a partire?</p><p>${escape(petName)} vive nel villaggio. La giornata sta per iniziare.</p><button class="primary" data-action="create">Inizia la giornata ${icon('interface/next')}</button>`;
  return `${heading('Un nuovo incontro',`Passaggio ${step+1} di 5`)}<div class="progress" aria-hidden="true">${Array.from({length:5},(_,i)=>`<i class="${i<=step?'active':''}"></i>`).join('')}</div><section class="panel onboard${step===3?' onboard--hobbies':''}">${body}</section><button class="back" data-action="on-back">${icon('interface/back')} Indietro</button>`;
 }
 function eventPanel(e:GameEngine) { const current=e.currentNode(); if(!current)return ''; const {event,node}=current; const speakers=[...new Set((node.dialogues ?? []).flatMap(d=>typeof d==='string'?[]:[d.speaker]).filter(id=>content.npcs.some(n=>n.id===id)))]; const participants=current.variant?.npcs ?? event.npcs ?? speakers; const npc=participants.length===1?content.npcs.find(n=>n.id===participants[0]):undefined; const choices=node.choices?.filter(c=>matches(state!,c.condition)) ?? [];
  return `<section class="story" data-event="${escape(event.id)}" aria-label="Dialogo"><div class="story__label">${npc?`<img src="${assets.characters[npc.id as keyof typeof assets.characters]}" alt=""><span>${escape(npc.name)}</span>`:'<span>EVENTO</span>'}</div>${(node.thought??event.thought)?`<p class="thought">${text((node.thought??event.thought)!)}</p>`:''}<p class="story__text">${text(node.text)}</p>${(node.dialogues??[]).map(d=>{if(typeof d==='string')return `<p class="story__text">${text(d)}</p>`;const speaker=content.npcs.find(n=>n.id===d.speaker);const label=d.speaker==='frog'?state!.protagonist.name:speaker?.name;return `<p class="story__text">${label?`<strong>${escape(label)}:</strong> `:''}${text(d.text)}</p>`;}).join('')}<div class="stack">${choices.length?choices.map(c=>`<button class="choice" data-choice="${escape(c.id)}">${text(c.text)}</button>`).join(''):`<button class="primary" data-action="advance">Continua ${icon('interface/next')}</button>`}</div></section>`;
 }
 function game() { const s=state!, e=engine(); const current=e.currentNode(); const sceneId=current?.node.scene ?? (s.currentEvent?.automatic?'home':s.location); const place:Place=current && validPlace(sceneId)?sceneId:'home'; const physical=!current?.node.remote && ((!!s.currentActivity && s.currentActivity.id!=='message' && place!=='home') || (!!current?.node.scene && place!=='home')); const speakers=physical?[...new Set((current?.node.dialogues ?? []).flatMap(d=>typeof d==='string'?[]:[d.speaker]).filter(id=>content.npcs.some(n=>n.id===id)))]:[]; const npcs=current?.variant?.npcs ?? current?.event.npcs ?? speakers; const desire=content.desires.find(d=>d.id===s.desire)?.text; const status=batteryLabel(s.stats.socialEnergy);
  return `<header class="game-header"><div><span class="eyebrow">${escape(content.locations.find(location=>location.id===place)?.name ?? place)}</span><h1>${escape(s.protagonist.name)}</h1></div><button class="icon-button" data-action="settings" aria-label="Impostazioni">${icon('interface/settings')}</button></header><div class="dayline"><span>GIORNO ${s.day}</span><span class="dayline__dot" aria-hidden="true">·</span><span>${momentNames[s.moment]}</span><div class="turns" aria-label="${s.actions} momenti completati su 4">${[0,1,2,3].map(i=>`<i class="${i<s.actions?'done':''}"></i>`).join('')}</div></div><div class="scene-frame">${scene(place,s.moment,npcs,!current&&!s.dayEnded&&!menu,s.dayEnded&&!current?'sleeping':s.emotion,s.currentEvent?.id==='story_party_day' && ['full','short'].includes(s.currentEvent.node))}</div><div class="status-row"><div class="status-battery">${battery(s.stats.socialEnergy)}<span><small>BATTERIA SOCIALE</small><strong>${status}</strong></span></div><div class="status-meta"><span>Serenità <b>${qualitative('serenity',s.stats.serenity)}</b></span><span>Vicinanza <b>${qualitative('connection',s.stats.connection)}</b></span></div></div>
  ${current?eventPanel(e):s.dayEnded?`<section class="panel ending"><span class="eyebrow">LA GIORNATA È FINITA</span><h2>La giornata è finita.</h2><p>${escape(s.protagonist.name)} si prepara a riposare.</p><button class="primary" data-action="next-day">Inizia una nuova giornata ${icon('interface/next')}</button></section>`:menu?menuPanel(e):`<section class="thought-card"><div><small>UN PENSIERO</small><p>${desire?escape(desire):`${escape(s.protagonist.name)} si sente ${feelings[s.emotion]}.`}</p></div><button data-menu="thought" aria-label="Osserva dalla finestra">${icon('interface/window')}</button></section><div class="section-title"><div><h2>Cosa facciamo?</h2></div></div><div class="action-grid"><button data-menu="rest"><span class="action-icon">${icon('activities/rest')}</span><span><b>Riposati</b><small>Riposo</small></span></button><button data-menu="personal"><span class="action-icon">${icon('activities/personal')}</span><span><b>Tempo per te</b><small>Hobby e interessi</small></span></button><button data-menu="communication"><span class="action-icon">${icon('activities/communication')}</span><span><b>Messaggi</b><small>Conversazioni</small></span></button><button data-menu="outside"><span class="action-icon">${icon('activities/outside')}</span><span><b>Esci di casa</b><small>Visita il villaggio</small></span></button></div>`}
  <nav class="bottom-nav" aria-label="Navigazione secondaria"><button data-action="home" aria-current="page">${icon('navigation/home')} <span>Casa</span></button><button data-action="friends">${icon('navigation/friends')} <span>Amici</span></button><button data-action="memories">${icon('navigation/memories')} <span>Ricordi</span></button><button data-action="menu">${icon('interface/back')} <span>Menu</span></button></nav>`;
 }
 function menuPanel(e:GameEngine) { if(menu==='thought')return `<section class="panel"><span class="eyebrow">ALLA FINESTRA</span><h2>Uno sguardo fuori</h2><p>Dalla finestra si vede il villaggio. ${escape(state!.protagonist.name)} si sente ${feelings[state!.emotion]}.</p><button class="quiet" data-action="close-menu">Torna alla stanza</button></section>`;
  const titles={rest:'Riposati',personal:'Tempo per te',communication:'Messaggi',outside:'Dove andiamo?'}; const title=titles[menu as keyof typeof titles];
  if(pending)return `<section class="panel"><span class="eyebrow">CONFERMA ATTIVITÀ</span><h2>${escape(pending.name)}?</h2><p>${destination?`Destinazione: ${escape(content.locations.find(x=>x.id===destination)?.name ?? '')}. `:''}Vuoi iniziare questa attività?</p><button class="primary" data-action="confirm-activity">Inizia attività ${icon('interface/next')}</button><button class="quiet" data-action="cancel-pending">Annulla</button></section>`;
  if(menu==='outside'&&!destination) return `<section class="panel"><span class="eyebrow">FUORI CASA</span><h2>${title}</h2><p>Scegli una destinazione.</p><div class="destinations">${(['park','cafe','square'] as const).map(p=>`<button data-destination="${p}"><img src="${assets.scenes[p]}" alt=""><span>${escape(content.locations.find(l=>l.id===p)!.name)}</span></button>`).join('')}</div><button class="quiet" data-action="close-menu">Torna alla stanza</button></section>`;
  const location=menu==='outside'?destination:'home'; const list=e.availableActivities(location).filter(a=>a.category===menu);
  return `<section class="panel"><span class="eyebrow">${destination?escape(content.locations.find(l=>l.id===destination)?.name ?? ''):'ATTIVITÀ'}</span><h2>${title}</h2><p>Scegli un’attività.</p><div class="stack">${list.map(a=>`<button class="choice" data-activity="${a.id}">${escape(a.name)} ${icon('interface/next')}</button>`).join('') || '<p>Per ora non ci sono attività disponibili qui.</p>'}</div><button class="quiet" data-action="${destination?'back-destination':'close-menu'}">${icon('interface/back')} Indietro</button></section>`;
 }
 function settings() {return `${heading('Impostazioni','')}<section class="panel settings"><label class="toggle"><span><b>Riduci le animazioni</b><small>Riduce il movimento nell’interfaccia</small></span><input type="checkbox" id="motion" ${reduceMotion?'checked':''}></label><hr><h2>La tua partita</h2><p>Il salvataggio rimane su questo dispositivo.</p><button class="choice" data-action="export">Esporta salvataggio ${icon('interface/download')}</button><label class="file-button">Importa salvataggio ${icon('interface/upload')}<input type="file" id="import" accept="application/json,.json"></label><button class="choice" data-action="new-game">Nuova partita ${icon('interface/next')}</button><hr><h2>Informazioni</h2><p>Un gioco narrativo ambientato in un villaggio di animali. Questa versione usa immagini e storie provvisorie.</p><button class="choice" data-action="credits-open">Crediti ${icon('interface/next')}</button></section>${back}${returnScreen==='game'?'<button class="quiet" data-action="menu">Menu principale</button>':''}`;}
 function creditsView(pending:boolean) {const page=pending?state!.credits!.page:reviewCreditsPage; const quote=credits.quotation?`<blockquote><p>${escape(credits.quotation.original)}</p><p>${escape(credits.quotation.translation)}</p><cite>${escape(credits.quotation.attribution)}</cite></blockquote>`:''; let github='';try {if(credits.githubUrl && new URL(credits.githubUrl).protocol==='https:')github=`<p><a href="${escape(credits.githubUrl)}" target="_blank" rel="noopener noreferrer">GitHub</a></p>`;}catch { /* Unconfigured or invalid URL. */ } const body=[`<h2>${escape(credits.title)}</h2>${pending?'':`<img class="credits-logo" src="${assets.logo}" alt="">`}<img class="credits-frog" data-motion-key="credits-frog" src="${assets.characters.frog}" alt="">${quote}`, `<h2>Ideazione, game design, sviluppo e grafica</h2><p>${escape(credits.author)}</p><p>Ispirato al laboratorio di gruppo sulle competenze per la vita.</p>${github}`, '<p>La festa è finita, ma la vita nel villaggio continua. Da domani potrai continuare a giocare liberamente.</p>'][page];return `${heading('Crediti',`Pagina ${page+1} di ${pending?3:2}`)}<section class="panel credits" data-credits-page="${page}">${body}<button class="primary" data-action="credits-next">${page===(pending?2:1)?'Chiudi':'Continua'} ${icon('interface/next')}</button><button class="quiet" data-action="credits-skip">${pending?'Salta':creditsReturn==='welcome'?'Torna al menu':'Torna alle impostazioni'}</button>${pending?`<button class="quiet" data-action="menu">Menu principale</button>`:''}</section>`;}
 function friends() {const met=content.npcs.filter(n=>{const relationship=state!.relationships[n.id];return !!relationship && (relationship.interactions>0 || relationship.familiarity>0 || relationship.trust>0);});return `${heading('Amici','')}<section class="panel">${met.length?met.map(n=>`<article class="friend"><img src="${assets.characters[n.id as keyof typeof assets.characters]}" alt=""><div><h2>${escape(n.name)}</h2><p>${escape(n.description)}</p><small>${escape(n.personality)}</small></div></article>`).join(''):'<p>Non hai ancora incontrato nessuno.</p>'}</section>${back}`;}
 function memories() {return `${heading('Ricordi','')}<section class="panel">${state!.memories.length?state!.memories.map(m=>{const memory=content.memories?.find(item=>item.id===m);return `<article class="memory" data-memory="${escape(m)}"><h2>${escape(memory?.title ?? 'Un momento nel villaggio')}</h2><p>${escape(memory?.description ?? 'Un momento condiviso nel villaggio.')}</p></article>`;}).join(''):'<p>Non hai ancora ricordi.</p>'}</section>${back}`;}
 function render() {
  const active=document.activeElement instanceof HTMLElement && root.contains(document.activeElement)?document.activeElement:null;
  const focusKeys=['action','choice','menu','energy','hobby','activity','destination'] as const;
  const focusKey=active && focusKeys.find(key=>active.dataset[key]!==undefined);
  const focusValue=focusKey && active?.dataset[focusKey];
  const focusId=active?.id;
  const previousScene=root.querySelector<HTMLElement>('.scene-frame .scene');
  const previousPlace=previousScene?.dataset.place;
  const previousEmotion=previousScene?.querySelector<HTMLElement>('.pet')?.dataset.emotion;
  const previousNpcs=new Set(Array.from(previousScene?.querySelectorAll<HTMLElement>('.npc-position') ?? []).map(el=>el.dataset.npc));
  const previousEvent=root.querySelector<HTMLElement>('.story')?.dataset.event;
  const previousCredits=root.querySelector<HTMLElement>('.credits')?.dataset.creditsPage;
  const previousSegments=Array.from(root.querySelectorAll('.status-battery .battery i')).map(el=>el.classList.contains('filled'));
  const previousLight=previousScene?.querySelector<HTMLElement>('.scene__light');
  const previousLightColor=previousLight && getComputedStyle(previousLight).backgroundColor;
  const times=new Map<string,Map<string,number>>();
  for(const el of Array.from(root.querySelectorAll<HTMLElement>('[data-motion-key]'))) {
   const entries=new Map<string,number>();
   for(const animation of el.getAnimations()) if(animation instanceof CSSAnimation && typeof animation.currentTime==='number' && animation.effect?.getTiming().iterations===Infinity) entries.set(animation.animationName,animation.currentTime);
   times.set(el.dataset.motionKey!,entries);
  }
  if(state && knownMemories && screen==='game') for(const id of state.memories) if(!knownMemories.has(id)) newMemories.add(id);
  if(lastScreen==='memories' && screen!=='memories') newMemories.clear();
  if(state) knownMemories=new Set(state.memories);
  root.classList.toggle('reduce-motion',reduceMotion);
  root.classList.toggle('is-menu',screen==='welcome');
  root.innerHTML=`<div class="shell"><div class="shell__inner">${message?`<div class="notice" role="status">${escape(message)}</div>`:''}${screen==='welcome'?welcome():screen==='onboarding'?onboarding():screen==='game'&&state?(state.credits?.pending?creditsView(true):game()):screen==='credits'?creditsView(false):screen==='settings'?settings():screen==='friends'&&state?friends():screen==='memories'&&state?memories():welcome()}</div></div>`;
  const nextScene=root.querySelector<HTMLElement>('.scene-frame .scene');
  const nextPlace=nextScene?.dataset.place;
  if(nextScene && previousPlace && (previousPlace!==nextPlace || (lastDay!==undefined && state?.day!==lastDay) || (lastFree===false && state?.freeMode))) nextScene.classList.add('scene--enter');
  const pet=nextScene?.querySelector<HTMLElement>('.pet');
  if(pet && previousEmotion && previousEmotion!==pet.dataset.emotion && pet.dataset.emotion==='happy') pet.classList.add('pet--happy-enter');
  for(const npc of Array.from(nextScene?.querySelectorAll<HTMLElement>('.npc-position') ?? [])) if(previousPlace!==nextPlace || !previousNpcs.has(npc.dataset.npc)) npc.classList.add('npc--enter');
  const story=root.querySelector<HTMLElement>('.story');
  if(story && previousEvent!==story.dataset.event) story.classList.add('story--enter');
  if(screen!==lastScreen && ['friends','memories','settings'].includes(screen)) root.querySelector('.shell__inner > .panel')?.classList.add('view--enter');
  if(state?.dayEnded && lastEnded===false) root.querySelector('.ending')?.classList.add('view--enter');
  const creditsPanel=root.querySelector<HTMLElement>('.credits');
  if(creditsPanel && (screen!==lastScreen || creditsPanel.dataset.creditsPage!==previousCredits)) creditsPanel.classList.add('credits--enter');
  if(screen==='welcome' && lastScreen!=='welcome') root.querySelector('.main-menu')?.classList.add('main-menu--enter');
  for(const memory of Array.from(root.querySelectorAll<HTMLElement>('.memory'))) if(newMemories.has(memory.dataset.memory!)) memory.classList.add('memory--new');
  root.querySelectorAll<HTMLElement>('.status-battery .battery i').forEach((el,i)=>{if(previousSegments.length && previousSegments[i]!==el.classList.contains('filled'))el.classList.add(el.classList.contains('filled')?'battery--filling':'battery--emptying');});
  const nextLight=nextScene?.querySelector<HTMLElement>('.scene__light');
  if(previousPlace===nextPlace && previousLightColor && nextLight && previousLightColor!==getComputedStyle(nextLight).backgroundColor) {nextLight.style.backgroundColor=previousLightColor;void nextLight.offsetWidth;requestAnimationFrame(()=>{if(nextLight.isConnected)nextLight.style.backgroundColor='';});}
  for(const el of Array.from(root.querySelectorAll<HTMLElement>('[data-motion-key]'))) for(const animation of el.getAnimations()) if(animation instanceof CSSAnimation) {const time=times.get(el.dataset.motionKey!)?.get(animation.animationName);if(time!==undefined)animation.currentTime=time;}
  if(screen===lastScreen && active) {
   const replacement=Array.from(root.querySelectorAll<HTMLElement>('button,input')).find(el=>focusId?el.id===focusId:!!focusKey && el.dataset[focusKey]===focusValue);
   if(replacement && !(replacement instanceof HTMLButtonElement && replacement.disabled)) replacement.focus({preventScroll:true});
  }
  lastScreen=screen;lastDay=state?.day;lastEnded=state?.dayEnded;lastFree=state?.freeMode;
 }
 root.addEventListener('click',ev=>{const target=(ev.target as HTMLElement).closest<HTMLButtonElement>('button');if(!target)return;
  const action=target.dataset.action, category=target.dataset.menu, chosen=target.dataset.hobby, segment=target.dataset.energy, dest=target.dataset.destination, activity=target.dataset.activity, choice=target.dataset.choice;
  if(backThroughHistory(action))return;
  const beforeView=JSON.stringify(navigationView()),beforeRevision=navigationRevision,beforeLoaded=(action==='continue'||action==='menu')?JSON.stringify(state):null;
  act(()=>{if(category){menu=category as typeof menu;destination='';pending=null;return;} if(chosen){if(hobbies.includes(chosen))hobbies=hobbies.filter(h=>h!==chosen);else if(hobbies.length<2)hobbies.push(chosen);else message='Puoi scegliere fino a due interessi.';return;}if(segment!==undefined){energy=Number(segment);return;}if(dest){destination=dest;return;}if(activity){pending=engine().availableActivities(destination||'home').find(a=>a.id===activity)??null;return;}if(choice){engine().advance(choice);return;}
  switch(action){case 'continue':{const result=storage.load();saveStatus=result.status;if(result.status==='ok'){if(!saveWarning)state=result.state;if(state)screen='game';if(saveWarning)message='Gli ultimi progressi potrebbero non essere salvati.';}else message='Il salvataggio non è disponibile o non può essere letto. Puoi controllarlo nelle impostazioni.';break;}case 'settings':returnScreen=screen==='welcome'?'welcome':'game';screen='settings';break;case 'back':screen=returnScreen;break;case 'on-next':step++;break;case 'on-back':if(step>0)step--;else screen='welcome';break;
    case 'name-next':{const input=root.querySelector<HTMLInputElement>('#pet-name')!;petName=input.value.trim();if(!petName){message='Inserisci un nome per la rana.';break;}step++;break;}
    case 'create':{const current=storage.load();let currentRaw:string|null|undefined=null;if(current.status!=='missing'){try{currentRaw=storage.export();}catch{currentRaw=undefined;}}if(currentRaw!==newGameSnapshot && currentRaw!==null && !confirm('Il salvataggio è cambiato. Vuoi sostituirlo con la nuova partita?'))break;const fresh=createGame(content,{name:petName,species:'frog',hobbies,socialEnergy:energy});try {storage.replace(fresh);saveStatus='ok';saveWarning=false;}catch {saveWarning=true;saveStatus='unavailable';message='Non siamo riusciti a salvare. Puoi continuare, ma i progressi potrebbero andare persi.';}state=fresh;engine().beginDay();screen='game';break;}
    case 'home':screen='game';menu='';break;case 'friends':returnScreen='game';screen='friends';break;case 'memories':returnScreen='game';screen='memories';break;case 'close-menu':menu='';destination='';pending=null;break;case 'back-destination':destination='';break;case 'cancel-pending':pending=null;break;
    case 'confirm-activity':if(pending){const a=pending;const loc=destination||'home';pending=null;menu='';destination='';engine().startActivity(a.id,loc);}break;case 'advance':engine().advance();break;case 'next-day':engine().nextDay();menu='';break;
    case 'credits-open':creditsReturn=screen==='welcome'?'welcome':'settings';reviewCreditsPage=0;screen='credits';break;case 'credits-next':if(screen==='credits'){if(reviewCreditsPage<1)reviewCreditsPage++;else screen=creditsReturn;}else engine().advanceCredits();break;case 'credits-skip':if(screen==='credits')screen=creditsReturn;else engine().skipCredits();break;
    case 'menu':{const result=storage.load();saveStatus=result.status;if(result.status==='ok' && !saveWarning)state=result.state;if(saveWarning)message='Gli ultimi progressi potrebbero non essere salvati.';else if(result.status==='invalid')message='Il salvataggio non può essere letto. Puoi esportarlo dalle impostazioni.';else if(result.status==='unavailable')message='Il salvataggio non è disponibile su questo dispositivo.';menu='';destination='';pending=null;screen='welcome';break;}
    case 'new-game':{const result=storage.load();saveStatus=result.status;let snapshot:string|null|undefined=null;if(result.status!=='missing'){try{snapshot=storage.export();}catch{snapshot=undefined;}}if((result.status==='missing' && !state) || confirm('Iniziare una nuova partita? Il salvataggio su questo dispositivo verrà sostituito quando inizierai la partita.')){newGameSnapshot=snapshot;step=0;petName='';energy=60;hobbies=[];screen='onboarding';}break;}
    case 'export':{const url=URL.createObjectURL(new Blob([storage.export()],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='tamafroggy-salvataggio.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);break;}
   }
  });
  if(beforeLoaded!==null && beforeLoaded!==JSON.stringify(state) && beforeRevision===navigationRevision)navigationRevision++;
  const stateChanged=beforeRevision!==navigationRevision;
  const forward=Boolean(category || dest || activity || (action && ['settings','friends','memories','credits-open'].includes(action)));
  recordNavigation(!stateChanged && forward && beforeView!==JSON.stringify(navigationView()));
  if(ev.detail===0){const selector=segment!==undefined?`[data-energy="${segment}"]`:chosen?`[data-hobby="${chosen}"]`:null;const focused=root.contains(document.activeElement) && document.activeElement!==root;const focusTarget=(selector&&root.querySelector<HTMLElement>(selector)) || (!focused && root.querySelector<HTMLElement>('h1'));if(focusTarget){if(focusTarget.tagName==='H1')focusTarget.tabIndex=-1;focusTarget.focus({preventScroll:true});}}
 });
 root.addEventListener('error',ev=>{const target=ev.target;if(target instanceof HTMLImageElement && target.dataset.icon){const fallback=iconFallbackFromName(target.dataset.icon);if(fallback)target.outerHTML=fallback;}},true);
 root.addEventListener('change',async ev=>{const input=ev.target as HTMLInputElement;if(input.id==='motion'){reduceMotion=input.checked;try{localStorage.setItem('tamafroggy-reduced-motion',String(reduceMotion));}catch{message='Impossibile salvare la preferenza: resterà attiva solo per questa visita.';}render();}if(input.id==='import'&&input.files?.[0]){const before=JSON.stringify(state);try{const json=await input.files[0].text();if(confirm('Sostituire il salvataggio su questo dispositivo con il file scelto?')){state=storage.import(json);saveStatus='ok';saveWarning=false;message='Partita importata.';}}catch{message='Il file non è un salvataggio valido o non può essere salvato.';}render();if(before!==JSON.stringify(state))navigationRevision++;recordNavigation();}});
 render();navigationEnabled=true;recordNavigation();
}
