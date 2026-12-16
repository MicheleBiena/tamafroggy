import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { applyEffects, createGame, GameEngine, matches, validateContent } from '../src/engine';
import { parseSave, SaveSystem } from '../src/save';
import type { Content, EventDefinition } from '../src/types';

const event: EventDefinition = {
 id:'variant_test',title:'Prova',category:'priority',activities:['rest'],repeatable:true,cooldown:0,
 start:'base',nodes:{base:{text:'Base'}},
 variants:[
  {id:'a',start:'start',nodes:{
   start:{text:'Inizio',dialogues:[{speaker:'pip',text:'Ciao.'}],effects:[{type:'flag',flag:'variant_a',value:true}],transitions:[{condition:{flag:'variant_a'},next:'yes'}],next:'fallback'},
   yes:{text:'Sì',effects:[{type:'stat',stat:'serenity',amount:3},{type:'emotion',emotion:'worried'}]},fallback:{text:'No'}
  }},
  {id:'b',start:'start',nodes:{start:{text:'Altra variante',dialogues:[{speaker:'luna',text:'Ciao.'}]}}}
 ]
};
const catalog=():Content=>({...content,events:[...content.events,event]});
const state=()=>createGame(content,{name:'Lilla',species:'frog',hobbies:[],socialEnergy:50});

describe('narrative engine extensions',()=>{
 it('registers exactly 43 logical phase-three events',()=>{
  const active=content.events.filter(item=>!item.legacy);
  expect(active).toHaveLength(43);expect(active.filter(item=>item.id.startsWith('story_'))).toHaveLength(7);
  expect(active.filter(item=>item.id.startsWith('followup_'))).toHaveLength(8);
  expect(active.filter(item=>item.id.startsWith('side_'))).toHaveLength(16);
  expect(active.filter(item=>item.id.startsWith('daily_'))).toHaveLength(12);
  expect(()=>validateContent(content)).not.toThrow();
 });
 it('has reachable, acyclic narrative graphs from all event and trigger entry points',()=>{
  for(const item of content.events.filter(item=>!item.legacy)){
   const graphs=[{start:item.start,nodes:item.nodes,entries:(content.automatic??[]).filter(trigger=>trigger.event===item.id).map(trigger=>trigger.start??item.start)},...(item.variants??[]).map(variant=>({...variant,entries:[]}))];
   for(const graph of graphs){const seen=new Set<string>(),visiting=new Set<string>();const visit=(id:string)=>{expect(visiting.has(id),`${item.id}: loop at ${id}`).toBe(false);if(seen.has(id))return;const node=graph.nodes[id];expect(node,`${item.id}: missing ${id}`).toBeDefined();if(!node)return;visiting.add(id);for(const next of [node.next,...(node.transitions??[]).map(t=>t.next),...(node.choices??[]).map(choice=>choice.next)].filter((value):value is string=>!!value))visit(next);visiting.delete(id);seen.add(id);};for(const entry of [graph.start,...graph.entries])visit(entry);expect([...Object.keys(graph.nodes)].filter(id=>!seen.has(id)),`${item.id}: unreachable nodes`).toEqual([]);}
  }
 });
 it('persists variant and participants, evaluates transitions and does not repeat effects after reload',()=>{
  const c=catalog(), s=state(), map=new Map<string,string>();
  const save=new SaveSystem({getItem:k=>map.get(k)??null,setItem:(k,v)=>{map.set(k,v);}},c);
  const e=new GameEngine(s,c,x=>save.save(x),()=>0);
  e.startActivity('rest','home','variant_test');
  expect(s.currentEvent?.variant).toBe('a');
  e.advance();
  expect(s.currentEvent?.node).toBe('yes');
  const loaded=save.load(); expect(loaded.status).toBe('ok');
  if(loaded.status!=='ok') return;
  const resumed=new GameEngine(loaded.state,c,x=>save.save(x),()=>0);
  expect(resumed.currentNode()?.variant?.id).toBe('a');
  resumed.advance();
  expect(loaded.state.stats.serenity).toBe(53);
  expect(loaded.state.emotion).toBe('worried');
  expect(loaded.state.relationships.pip!.interactions).toBe(1);
  expect(loaded.state.relationships.luna!.interactions).toBe(0);
  expect(loaded.state.actions).toBe(1);
  expect(parseSave(save.export(),c)).toEqual(loaded.state);
  resumed.startActivity('rest','home','variant_test');
  expect(loaded.state.currentEvent?.variant).toBe('b');
 });
 it('rejects invalid variants, speakers and transitions without fallback',()=>{
  const c=catalog(); const bad=structuredClone(event);bad.id='bad';bad.variants![0]!.nodes.start!.next=undefined;
  c.events=[...content.events,bad];expect(()=>validateContent(c)).toThrow(/fallback/);
  bad.variants![0]!.nodes.start!.next='fallback';bad.variants![0]!.nodes.start!.dialogues=[{speaker:'inexistente',text:'Ciao'}];
  expect(()=>validateContent(c)).toThrow(/Parlante/);
 });
 it('deduplicates memories and rejects unknown saved variants',()=>{
  const s=state();applyEffects(s,[{type:'memory',memory:'questioni_fondamentali'},{type:'memory',memory:'questioni_fondamentali'}]);expect(s.memories).toEqual(['questioni_fondamentali']);
  s.currentActivity={id:'walk',token:'1:0'};s.location='cafe';s.currentEvent={id:'daily_group_cafe',node:'start',variant:'missing'};
  expect(()=>parseSave(JSON.stringify(s),content)).toThrow(/Evento/);
 });
 it('checks conditional references and initializes new relationships from content',()=>{
  const c=catalog(); const bad=structuredClone(event);bad.id='bad';bad.condition={hobby:'inesistente'};c.events=[...content.events,bad];
  expect(()=>validateContent(c)).toThrow(/Hobby/);
  const s=state();expect(s.relationships.pip).toMatchObject({familiarity:40,trust:35});expect(s.relationships.pepe).toMatchObject({familiarity:35,trust:30});
 });
 it('runs opening and closing triggers without consuming extra actions and resumes them',()=>{
  const c=catalog();
  c.automatic=[{id:'open1',event:'variant_test',day:1,phase:'opening',start:'base',recordCompletion:false},{id:'close1',event:'variant_test',day:1,phase:'closing',start:'base',creditsAfter:true}];
  const s=state(), map=new Map<string,string>();
  const store=new SaveSystem({getItem:k=>map.get(k)??null,setItem:(k,v)=>{map.set(k,v);}},c);
  const e=new GameEngine(s,c,x=>store.save(x),()=>0);
  e.beginDay();expect(s.currentEvent?.automatic).toBe('open1');expect(s.actions).toBe(0);
  const restored=store.load();expect(restored.status).toBe('ok');if(restored.status!=='ok') return;
  const resumed=new GameEngine(restored.state,c,x=>store.save(x),()=>0);resumed.advance();
  expect(restored.state.actions).toBe(0);expect(restored.state.eventHistory).toHaveLength(0);
  while(!restored.state.dayEnded){resumed.startActivity('rest','home');while(restored.state.currentEvent && !restored.state.currentEvent.automatic)resumed.advance();}
  expect(restored.state.actions).toBe(4);expect(restored.state.currentEvent?.automatic).toBe('close1');
  expect(()=>resumed.nextDay()).toThrow();const closing=store.load();expect(closing.status).toBe('ok');if(closing.status!=='ok')return;
  const resumedClosing=new GameEngine(closing.state,c,x=>store.save(x),()=>0);resumedClosing.advance();expect(closing.state.actions).toBe(4);
  expect(closing.state.credits?.pending).toBe(true);expect(()=>resumedClosing.nextDay()).toThrow();resumedClosing.advanceCredits();
  const duringCredits=store.load();expect(duringCredits.status).toBe('ok');if(duringCredits.status!=='ok') return;
  expect(duringCredits.state.credits?.page).toBe(1);
  const continued=new GameEngine(duringCredits.state,c,x=>store.save(x),()=>0);continued.skipCredits();
  expect(duringCredits.state.credits?.seen).toBe(true);continued.nextDay();expect(duringCredits.state.day).toBe(2);expect(duringCredits.state.actions).toBe(0);
 });
 it('offers every cafe topic and lets every topic end by listening',()=>{
  for(const [random,variant] of [[0,'egg'],[.26,'pineapple'],[.51,'power'],[.76,'teal']] as const){
   const s=state(), e=new GameEngine(s,content,()=>{},()=>random);
   e.startActivity('walk','cafe','daily_group_cafe');expect(s.currentEvent?.variant).toBe(variant);
   const choices=e.currentNode()!.node.choices!;const listen=choices.find(choice=>choice.text==='Preferisco ascoltarvi.')!;
   e.advance(listen.id);expect(e.currentNode()?.node.dialogues).toHaveLength(1);
   e.advance();expect(s.actions).toBe(1);expect(s.memories).toEqual(['questioni_fondamentali']);
   expect(s.stats.socialEnergy).toBe(49);expect(s.relationships.pepe!.familiarity).toBe(35);
  }
 });
 it('resolves each cafe answer in its own ending',()=>{
  for(const random of [0,.26,.51,.76]){
   const probe=state(), selector=new GameEngine(probe,content,()=>{},()=>random);selector.startActivity('walk','cafe','daily_group_cafe');
   const answers=selector.currentNode()!.node.choices!.map(choice=>choice.id);
   for(const answer of answers){const s=state(), e=new GameEngine(s,content,()=>{},()=>random);e.startActivity('walk','cafe','daily_group_cafe');e.advance(answer);expect(e.currentNode()?.node.dialogues?.length).toBe(1);e.advance();expect(s.currentEvent).toBeNull();expect(s.memories).toEqual(['questioni_fondamentali']);}
  }
 });
 it('respects the shared cafe cooldown and avoids the preceding topic',()=>{
  const s=state();s.day=4;s.introDay=4;s.eventHistory=[{id:'daily_group_cafe',turn:0,variant:'egg'},{id:'ambiguous',turn:0},{id:'story_overheard_laughter',turn:0},{id:'breeze',turn:12}];
  const c={...content,desires:content.desires.filter(item=>item.id!=='plant'),events:content.events.filter(item=>!item.id.startsWith('side_')&&(!item.id.startsWith('daily_')||item.id==='daily_group_cafe'))};const e=new GameEngine(s,c,()=>{},()=>0);e.startActivity('walk','cafe');
  expect(s.currentEvent).toBeNull();expect(s.actions).toBe(1);
  e.startActivity('walk','cafe');expect(s.currentEvent?.id).toBe('daily_group_cafe');expect(s.currentEvent?.variant).toBe('pineapple');
 });
 it('opens the first two days and delivers the declined invitation photo without a fifth action',()=>{
  const s=state(),e=new GameEngine(s,content,()=>{},()=>0);e.beginDay();
  expect(s.currentEvent?.id).toBe('story_party_announcement');e.advance('story_party_announcement_wait');e.advance();expect(s.actions).toBe(0);
  while(!s.dayEnded){e.startActivity('rest','home');while(s.currentEvent){const options=e.currentNode()!.node.choices ?? [];e.advance(options.find(option=>!option.condition)?.id);}}
  e.nextDay();expect(s.currentEvent?.id).toBe('story_pip_busy_day');e.advance('pip_decline');e.advance();expect(s.actions).toBe(0);
  while(!s.dayEnded){e.startActivity('rest','home');while(s.currentEvent && !s.currentEvent.automatic){const options=e.currentNode()!.node.choices ?? [];e.advance(options.find(option=>!option.condition)?.id);}}
  expect(s.currentEvent?.id).toBe('followup_pip_photo');expect(s.actions).toBe(4);
  e.advance('followup_pip_photo_silent');e.advance();expect(s.memories).toContain('pallone_scomparso');expect(s.actions).toBe(4);
 });
 it('requires confirmation before the planned park game and does not penalize cancellation',()=>{
  const s=state();s.day=2;s.introDay=2;const e=new GameEngine(s,content,()=>{},()=>0);e.beginDay();
  e.advance('pip_full_day');e.advance();expect(s.scheduled.map(item=>item.event)).toContain('followup_pip_full_day');
  const energy=s.stats.socialEnergy;e.startActivity('walk','park');expect(s.currentEvent?.id).toBe('followup_pip_full_day');
  e.advance('followup_pip_full_day_cancel');e.advance();expect(s.stats.socialEnergy).toBe(energy);expect(s.actions).toBe(1);
 });
 it('reaches day eight at home through every party ending and persistent credits',()=>{
  const endings=[['party_final_full','serata_piazza'],['party_final_short','piccolo_saluto'],['party_final_friend','serata_compagnia'],['party_final_home','serata_tranquilla']] as const;
  for(const [ending,remembered] of endings){
   const s=state(),map=new Map<string,string>();const save=new SaveSystem({getItem:k=>map.get(k)??null,setItem:(k,v)=>{map.set(k,v);}},content);let e=new GameEngine(s,content,x=>save.save(x),()=>0);e.beginDay();
   const resolve=()=>{while(e.state.currentEvent){const current=e.currentNode()!;const choices=current.node.choices?.filter(choice=>!choice.condition)??[];const selected=current.event.id==='story_party_day'&&e.state.currentEvent.node==='finale'?ending:choices[0]?.id;e.advance(selected);}};
   for(let day=1;day<=7;day++){
    resolve();while(!e.state.dayEnded){e.startActivity('rest','home');resolve();}
    expect(e.state.actions).toBe(4);
    if(day===7){expect(e.state.memories).toContain(remembered);expect(e.state.credits?.pending).toBe(true);e.advanceCredits();const loaded=save.load();expect(loaded.status).toBe('ok');if(loaded.status!=='ok')throw Error('save');e=new GameEngine(loaded.state,content,x=>save.save(x),()=>0);expect(e.state.credits?.page).toBe(1);e.skipCredits();}
    e.nextDay();
   }
   expect(e.state.day).toBe(8);expect(e.state.freeMode).toBe(true);expect(e.state.currentEvent?.node).toBe('epilogue');resolve();expect(e.state.actions).toBe(0);expect(e.state.eventHistory.filter(item=>item.id==='story_party_day')).toHaveLength(1);
  }
 });
 it('grows Max without visits, names her on the next visit, and remembers the first flower once',()=>{
  const s=state(),e=new GameEngine(s,content,()=>{},()=>0);e.startActivity('walk','park','side_nocciola_plant');
  e.advance('side_nocciola_plant_find');e.advance();expect(s.plant).toEqual({discoveredDay:1,named:false,flowerSeen:false});
  s.day=4;s.introDay=4;s.actions=0;s.moment='morning';e.startActivity('walk','park','daily_max_plant');
  expect(s.currentEvent?.variant).toBe('growing');e.advance();e.advance();expect(s.plant?.named).toBe(true);expect(s.memories).toContain('max');
  e.advance();e.advance('daily_max_growing_continue');e.advance();
  s.day=8;s.introDay=7;s.freeMode=true;s.actions=0;s.moment='morning';e.startActivity('walk','park','daily_max_plant');
  expect(s.currentEvent?.variant).toBe('first_flower');e.advance();e.advance();expect(s.plant?.flowerSeen).toBe(true);
  e.advance('daily_max_first_flower_continue');e.advance();expect(s.memories.filter(item=>item==='primo_fiore')).toHaveLength(1);
  s.actions=0;e.startActivity('walk','park','daily_max_plant');expect(s.currentEvent?.variant).toBe('flower');
 });
 it('keeps a legacy free-mode save and its relationship values without inserting earlier story triggers',()=>{
  const s=state();s.day=12;s.introDay=7;s.freeMode=true;s.relationships.pip!.trust=7;s.relationships.pip!.familiarity=13;s.memories=['pip_message'];
  const restored=parseSave(JSON.stringify(s),content);expect(restored.day).toBe(12);expect(restored.freeMode).toBe(true);expect(restored.relationships.pip!.trust).toBe(7);expect(restored.relationships.pip!.familiarity).toBe(13);expect(restored.memories).toEqual(['pip_message']);expect(restored.currentEvent).toBeNull();
 });
 it('chooses the hobby variant for the actual activity',()=>{
  for(const [activity,hobby] of [['hobby_music','music'],['read','reading'],['hobby_games','games'],['hobby_nature','nature'],['hobby_cooking','cooking'],['hobby_art','art'],['hobby_sport','sport'],['hobby_cinema','cinema']] as const){
   const s=createGame(content,{name:'Lilla',species:'frog',hobbies:[hobby],socialEnergy:50});const e=new GameEngine(s,content,()=>{},()=>0);e.startActivity(activity,'home','daily_home_hobby');expect(s.currentEvent?.variant).toBe(hobby);
  }
 });
 it('applies the intended reflection precedence and message prerequisites',()=>{
  for(const [energy,serenity,expected] of [[20,20,'energy_low'],[80,20,'serenity_low'],[80,80,'energy_high'],[50,80,'serenity_high'],[50,50,'neutral']] as const){
   const s=state();s.stats.socialEnergy=energy;s.stats.serenity=serenity;const e=new GameEngine(s,content,()=>{},()=>0);e.startActivity('quiet_time','home','daily_window_reflection');e.advance();expect(s.currentEvent?.node).toBe(expected);
  }
  const s=state(),event=content.events.find(item=>item.id==='daily_village_messages')!;
  const can=(id:string)=>matches(s,event.variants!.find(item=>item.id===id)!.condition);
  expect(can('nocciola_max')).toBe(false);expect(can('nocciola_ship')).toBe(false);expect(can('luna_memory')).toBe(false);
  s.flags.push('max_named');s.choices.push('nocciola_home_game');s.relationships.luna!.sharedEvents.push('ambiguous');
  expect(can('nocciola_max')).toBe(true);expect(can('nocciola_ship')).toBe(true);expect(can('luna_memory')).toBe(true);
 });
 it('resolves the misunderstanding immediately or schedules only its unresolved follow-up',()=>{
  for(const [choice,scheduled] of [['laughter_ask',false],['laughter_not_us',true],['laughter_weird',true],['laughter_else',false]] as const){
   const s=state();s.day=4;s.introDay=4;const e=new GameEngine(s,content,()=>{},()=>0);e.startActivity('walk','park','story_overheard_laughter');e.advance();e.advance(choice);e.advance();
   expect(s.scheduled.some(item=>item.event==='followup_luna_laughter')).toBe(scheduled);
   expect(s.memories.includes('fontana_cioccolato')).toBe(choice==='laughter_ask');
  }
 });
 it('records only the sender of a village message',()=>{
  const s=state();s.currentActivity={id:'message',token:'1:0'};s.currentEvent={id:'daily_village_messages',node:'start',variant:'nocciola_cookies',participants:[]};
  const e=new GameEngine(s,content,()=>{},()=>0);e.advance('daily_village_messages_nocciola_cookies_0');e.advance();
  expect(s.relationships.nocciola!.interactions).toBe(1);expect(s.relationships.nocciola!.familiarity).toBe(31);
  for(const npc of ['pip','luna','pepe'])expect(s.relationships[npc]!.interactions).toBe(0);
 });
 it('does not penalize refusing the group photo and remembers accepted photos once',()=>{
  for(const [choice,expected] of [['daily_group_photo_photo_3',false],['daily_group_photo_photo_0',true]] as const){
   const s=state(),before=structuredClone(s.relationships),e=new GameEngine(s,content,()=>{},()=>0);e.startActivity('walk','square','daily_group_photo');e.advance(choice);e.advance();
   expect(s.memories.includes('foto_insieme')).toBe(expected);expect(s.memories.filter(item=>item==='foto_insieme').length).toBe(expected?1:0);
   expect(s.stats.socialEnergy).toBe(expected?48:50);if(!expected)for(const npc of ['pip','nocciola','luna','pepe']){expect(s.relationships[npc]!.trust).toBe(before[npc]!.trust);expect(s.relationships[npc]!.familiarity).toBe(before[npc]!.familiarity);}
  }
 });
 it('lets Pepe reach the proposed trust threshold without favoring a particular answer',()=>{
  const s=state(),e=new GameEngine(s,content,()=>{},()=>0);
  for(let i=0;i<5;i++){e.startActivity('message','home','daily_pepe_smalltalk');const answer=e.currentNode()!.node.choices![i%3]!;e.advance(answer.id);e.advance();s.actions=0;s.moment='morning';}
  const event=content.events.find(item=>item.id==='side_pepe_vulnerability')!;expect(matches(s,event.condition)).toBe(true);expect(s.relationships.pepe!.trust).toBe(45);
 });
 it('reaches free play through social activities, conflict, clarification and a resolved misunderstanding',()=>{
  const s=state(),e=new GameEngine(s,content,()=>{},()=>0);e.beginDay();
  const resolve=()=>{while(s.currentEvent){const current=e.currentNode()!;const nodeId=s.currentEvent.node;const available=(current.node.choices??[]).filter(choice=>matches(s,choice.condition));let choice=available[0]?.id;
   if(current.event.id==='story_pip_busy_day' && nodeId==='start')choice='pip_sharp_reply';
   if(current.event.id==='followup_pip_clarification' && nodeId==='start')choice='followup_pip_clarification_insist';
   if(current.event.id==='story_unexpected_task' && nodeId==='start')choice='party_task_boundary';
   if(current.event.id==='story_overheard_laughter' && nodeId==='decide')choice='laughter_ask';
   if(current.event.id==='story_nocciola_at_home' && nodeId==='start')choice='nocciola_home_game';
   if(current.event.id==='story_party_day' && nodeId==='finale')choice='party_final_short';
   e.advance(choice);
  }};
  for(let day=1;day<=7;day++){resolve();while(!s.dayEnded){e.startActivity('message','home');resolve();}expect(s.actions).toBe(4);if(s.credits?.pending)e.skipCredits();e.nextDay();}
  resolve();expect(s.freeMode).toBe(true);expect(s.day).toBe(8);expect(s.eventHistory.some(event=>event.id==='followup_pip_clarification')).toBe(true);expect(s.memories).toContain('fontana_cioccolato');expect(s.memories).toContain('piccolo_saluto');
 });
 it('expires missed commitments without relationship penalties',()=>{
  const s=state();s.day=2;s.introDay=2;s.actions=4;s.moment='evening';s.dayEnded=true;s.choices.push('pip_full_day');s.scheduled.push({event:'followup_pip_full_day',day:2,expires:2});
  const before=structuredClone(s.relationships);const e=new GameEngine(s,content,()=>{},()=>0);e.nextDay();
  expect(s.scheduled).toHaveLength(0);expect(s.relationships).toEqual(before);
 });
 it('requires the appropriate cause and context for every scheduled follow-up',()=>{
  const cases=[
   {id:'followup_pip_full_day',day:2,activity:'walk',place:'park',choice:'pip_full_day'},
   {id:'followup_pip_short_visit',day:2,activity:'walk',place:'park',choice:'pip_short_visit'},
   {id:'followup_pip_clarification',day:3,activity:'message',place:'home',choice:'pip_sharp_reply'},
   {id:'followup_party_games',day:4,activity:'message',place:'home',flag:'party_games_assigned'},
   {id:'followup_luna_laughter',day:5,activity:'walk',place:'cafe',choice:'laughter_weird'},
   {id:'followup_nocciola_space_game',day:5,activity:'walk',place:'park',choice:'nocciola_home_game'},
   {id:'followup_nocciola_walk',day:5,activity:'walk',place:'park',choice:'nocciola_home_walk'}
  ];
  for(const item of cases){
   const missing=state();missing.day=item.day;missing.introDay=Math.min(item.day,7);missing.scheduled=[{event:item.id,day:item.day,expires:item.day}];
   const without=new GameEngine(missing,content,()=>{},()=>0);without.startActivity(item.activity,item.place);expect(missing.currentEvent?.id,item.id).not.toBe(item.id);expect(missing.scheduled.some(entry=>entry.event===item.id),item.id).toBe(true);
   const s=state();s.day=item.day;s.introDay=Math.min(item.day,7);if(item.choice)s.choices.push(item.choice);if(item.flag)s.flags.push(item.flag);s.scheduled=[{event:item.id,day:item.day,expires:item.day}];
   const e=new GameEngine(s,content,()=>{},()=>0);e.startActivity(item.activity,item.place);expect(s.currentEvent?.id).toBe(item.id);
  }
 });
 it('opens the clarification after the day-three conflict and records its resolution once',()=>{
  const s=state();s.day=3;s.introDay=3;const e=new GameEngine(s,content,()=>{},()=>0);e.startActivity('message','home','story_unexpected_task');
  e.advance('party_task_sharp');e.advance();expect(s.relationships.pip!.trust).toBe(30);expect(s.scheduled).toContainEqual({event:'followup_pip_clarification',day:4,expires:6});
  s.day=4;s.introDay=4;s.actions=0;s.moment='morning';e.startActivity('message','home');expect(s.currentEvent?.id).toBe('followup_pip_clarification');
  e.advance('followup_pip_clarification_insist');e.advance();expect(s.relationships.pip!.trust).toBe(33);expect(s.eventHistory.filter(item=>item.id==='followup_pip_clarification')).toHaveLength(1);
 });
 it('prefers relevant hobbies only within the same selection priority',()=>{
  const c=structuredClone(content);c.automatic=[];for(const item of c.events)item.scheduledOnly=true;
  const first=c.events.find(item=>item.id==='side_pip_videogame')!,second=c.events.find(item=>item.id==='side_nocciola_cooking')!;first.scheduledOnly=false;second.scheduledOnly=false;
  const selected=(hobbies:string[])=>{const s=createGame(c,{name:'Lilla',species:'frog',hobbies,socialEnergy:50});s.day=2;s.introDay=2;const e=new GameEngine(s,c,()=>{},()=>.5);e.startActivity('message','home');return s.currentEvent?.id;};
  expect(selected([])).toBe('side_nocciola_cooking');expect(selected(['games'])).toBe('side_pip_videogame');
 });
 it('rejects invalid graph references and conditions',()=>{
  const c=catalog(), bad=structuredClone(event);bad.id='bad-reference';bad.condition={choice:'choice_that_does_not_exist'};c.events=[...content.events,bad];
  expect(()=>validateContent(c)).toThrow(/Scelta/);
 });
});
