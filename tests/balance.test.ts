import { describe, expect, it } from 'vitest';
import { content } from '../src/data';
import { GameEngine, createGame, matches, selectDesire } from '../src/engine';
import { batteryLevel } from '../src/battery';
import { SaveSystem } from '../src/save';
import type { Content, GameState } from '../src/types';

const quietContent:Content={...content,automatic:[],events:content.events.map(event=>({...event,legacy:true}))};
const make=(energy=20,hobbies=['games','reading'])=>createGame(quietContent,{name:'Lilla',species:'frog',hobbies,socialEnergy:energy});
function resolve(engine:GameEngine) {while(engine.state.currentEvent){const node=engine.currentNode()!.node;const choice=node.choices?.find(item=>matches(engine.state,item.condition));engine.advance(choice?.id);}}
function sequence(start:number,activities:string[]) {const state=make(start),engine=new GameEngine(state,quietContent,()=>{},()=>0);const levels=[start];for(const id of activities){engine.startActivity(id,id==='walk'?'park':'home');resolve(engine);levels.push(state.stats.socialEnergy);}return {state,levels};}

describe('social battery balance',()=>{
 it('recovers substantially over individual days while keeping rest strongest',()=>{
  expect(sequence(20,['hobby_games','hobby_games','hobby_games','hobby_games']).levels).toEqual([20,32,44,56,68]);
  expect(sequence(20,['read','quiet_time','read','quiet_time']).levels).toEqual([20,32,47,59,74]);
  expect(sequence(20,['rest','read','quiet_time','hobby_games']).levels).toEqual([20,42,54,69,81]);
  expect(sequence(20,['read','quiet_time','walk','message']).levels).toEqual([20,32,47,53,49]);
  expect(sequence(20,['message','message','message','message']).levels).toEqual([20,16,12,8,4]);
 });
 it('keeps individual event recovery once and suppresses it when an NPC interrupts',()=>{
  const solitary=make(),solo=new GameEngine(solitary,quietContent,()=>{},()=>0);
  solo.startActivity('hobby_games','home','daily_home_hobby');resolve(solo);expect(solitary.stats.socialEnergy).toBe(32);
  const social=make(),encounter=new GameEngine(social,quietContent,()=>{},()=>0);
  encounter.startActivity('hobby_games','home','side_pip_videogame');encounter.advance('side_pip_game_accept');encounter.advance();encounter.advance('side_pip_game_controller');encounter.advance();
  expect(social.stats.socialEnergy).toBe(18);
 });
 it('preserves the interruption across a save and never changes the chosen initial energy',()=>{
  for(const initial of [0,20,60,100])expect(make(initial).stats.socialEnergy).toBe(initial);
  const data=new Map<string,string>(),store=new SaveSystem({getItem:key=>data.get(key)??null,setItem:(key,value)=>{data.set(key,value);}},quietContent);
  const state=make(),engine=new GameEngine(state,quietContent,s=>store.save(s),()=>0);
  engine.startActivity('hobby_games','home','side_pip_videogame');engine.advance('side_pip_game_accept');
  const loaded=store.load();expect(loaded.status).toBe('ok');if(loaded.status!=='ok')throw Error('save');
  const resumed=new GameEngine(loaded.state,quietContent,s=>store.save(s),()=>0);resumed.advance();resumed.advance('side_pip_game_controller');resumed.advance();expect(loaded.state.stats.socialEnergy).toBe(18);
 });
 it('clamps both bounds, keeps five segments, and gives no passive next-day energy',()=>{
  expect(sequence(97,['rest']).levels).toEqual([97,100]);expect(sequence(2,['message']).levels).toEqual([2,0]);
  expect([0,20,40,60,80,100].map(batteryLevel)).toEqual([0,1,2,3,4,5]);
  const {state}=sequence(20,['read','quiet_time','read','quiet_time']);const before=state.stats.socialEnergy;new GameEngine(state,quietContent,()=>{},()=>0).nextDay();expect(state.stats.socialEnergy).toBe(before);
 });
});

describe('daily desire selection',()=>{
 const rng=(seed:number)=>()=>{seed=(seed*1664525+1013904223)>>>0;return seed/2**32;};
 function sample(energy:number,serenity=50,hobbies:string[]=[]){const state=make(energy,hobbies),random=rng(17),values:string[]=[];state.stats.serenity=serenity;for(let i=0;i<500;i++){const value=selectDesire(state,quietContent,random)!;expect(value).not.toBe(state.desire);state.desire=value;values.push(value);}return values;}
 it('avoids consecutive repetition and does not let the stay-home thought dominate',()=>{
  const low=sample(15),medium=sample(50),high=sample(85);
  for(const values of [low,medium,high])expect(values.filter(value=>value==='rest').length).toBeLessThan(250);
  expect(low.filter(value=>value==='rest').length).toBeGreaterThan(high.filter(value=>value==='rest').length);
  expect(high).toContain('rest');expect(medium).toContain('walk');expect(medium).toContain('personal');
 });
 it('considers hobbies, serenity, recent activity and narrative history',()=>{
  expect(sample(50,50,['reading','games'])).toEqual(expect.arrayContaining(['reading','games']));
  const low=sample(50,10),high=sample(50,90);expect(low.filter(v=>v==='personal').length).toBeGreaterThan(high.filter(v=>v==='personal').length);
  const s=make(60,[]);s.eventHistory.push({id:'side_nocciola_plant',turn:0});expect(selectDesire(s,quietContent,()=>.999)).toBe('plant');
  s.eventHistory=[];s.recentActivities=[];expect(selectDesire(s,quietContent,()=>.68)).toBe('walk');s.recentActivities=['walk'];expect(selectDesire(s,quietContent,()=>.68)).toBe('personal');
 });
 it('chooses once per new day, persists the result, and reads current rather than initial energy',()=>{
  const state=make(100,[]);state.stats.socialEnergy=0;state.actions=4;state.dayEnded=true;state.moment='evening';
  const data=new Map<string,string>(),store=new SaveSystem({getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v);}},quietContent);
  let calls=0;new GameEngine(state,quietContent,s=>store.save(s),()=>{calls++;return 0;}).nextDay();
  expect(calls).toBe(1);expect(state.desire).toBe('rest');const loaded=store.load();expect(loaded.status).toBe('ok');if(loaded.status==='ok')expect(loaded.state.desire).toBe(state.desire);
 });
 it('varies through successive virtual days and survives reloads',()=>{
  const state=make(5,['games','reading']),data=new Map<string,string>();
  const store=new SaveSystem({getItem:k=>data.get(k)??null,setItem:(k,v)=>{data.set(k,v);}},quietContent),random=rng(29),seen=new Set<string>();
  let engine=new GameEngine(state,quietContent,s=>store.save(s),random),previous:string|null=null;
  for(let day=0;day<20;day++) {
   for(let action=0;action<4;action++){engine.startActivity(action%2?'read':'hobby_games','home');resolve(engine);}
   engine.nextDay();const selected=engine.state.desire!;expect(selected).not.toBe(previous);seen.add(selected);previous=selected;
   if(day===9){const loaded=store.load();expect(loaded.status).toBe('ok');if(loaded.status!=='ok')throw Error('save');engine=new GameEngine(loaded.state,quietContent,s=>store.save(s),random);expect(engine.state.desire).toBe(selected);}
  }
  expect(seen.size).toBeGreaterThanOrEqual(4);expect(engine.state.freeMode).toBe(true);
 });
});
