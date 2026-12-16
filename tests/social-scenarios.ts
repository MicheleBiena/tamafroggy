import { content } from '../src/data';
import { batteryLevel } from '../src/battery';
import { createGame, GameEngine, matches } from '../src/engine';
import type { Content, Effect } from '../src/types';

type Step={activity:string;location:'home'|'park'|'cafe'|'square';event?:string;choices?:string[]};
const home=(activity:string):Step=>({activity,location:'home'});
export const scenarios:Record<string,Step[]>={
 individual:[home('read'),home('quiet_time'),home('hobby_games'),{activity:'walk',location:'park'}],
 mixed:[home('message'),home('read'),{activity:'walk',location:'park',event:'side_pip_new_sport',choices:['side_pip_sport_watch']},home('quiet_time')],
 social:[home('message'),{activity:'walk',location:'cafe',event:'daily_group_cafe',choices:['daily_group_cafe_egg_0']},{activity:'hobby_games',location:'home',event:'side_pip_videogame',choices:['side_pip_game_accept','side_pip_game_controller']},{activity:'walk',location:'square',event:'daily_group_photo',choices:['daily_group_photo_photo_0']}],
 intense:[{activity:'message',location:'home',event:'side_pip_favour',choices:['side_pip_favour_yes','side_pip_favour_all_go']},{activity:'walk',location:'park',event:'side_pip_new_sport',choices:['side_pip_sport_rules']},{activity:'message',location:'home',event:'daily_pip_invitation',choices:['daily_pip_invitation_ball_0']},{activity:'walk',location:'park',event:'followup_pip_full_day',choices:['followup_pip_full_day_play','followup_pip_full_continue']}],
 light:[{activity:'walk',location:'park',event:'side_pip_new_sport',choices:['side_pip_sport_watch']},{activity:'walk',location:'park',event:'side_nocciola_quiet_company',choices:['side_nocciola_quiet_sit']},{activity:'walk',location:'cafe',event:'side_luna_own_choice',choices:['side_luna_choice_chocolate']},{activity:'walk',location:'cafe',event:'daily_group_cafe',choices:['daily_group_cafe_egg_3']}],
 alternating:[{activity:'walk',location:'park',event:'side_pip_new_sport',choices:['side_pip_sport_rules']},home('quiet_time'),home('message'),home('read')]
};

function setEnergy(effects:Effect[]|undefined,amount:number) {const item=effects?.find(effect=>effect.type==='stat' && effect.stat==='socialEnergy');if(!item || item.type!=='stat')throw Error('Missing baseline effect');item.amount=amount;}
export function simulationContent(baseline:boolean):Content {
 const c=structuredClone(content);c.automatic=[];for(const event of c.events)event.legacy=true;
 if(!baseline)return c;
 setEnergy(c.activities.find(activity=>activity.id==='message')!.effects,-4);
 const event=(id:string)=>c.events.find(item=>item.id===id)!;
 setEnergy(event('side_pip_new_sport').nodes.reply_0!.effects,-4);
 setEnergy(event('side_pip_videogame').nodes.controller!.effects,-2);
 setEnergy(event('side_pip_favour').nodes.do_all!.effects,-5);
 setEnergy(event('followup_pip_full_day').nodes.reply_0!.effects,-5);
 for(const variant of event('daily_pip_invitation').variants!)setEnergy(variant.nodes.reply_0!.effects,-4);
 for(const variant of event('daily_group_cafe').variants!)setEnergy(variant.nodes.reply_0!.effects,-3);
 setEnergy(event('daily_group_photo').variants![0]!.nodes.reply_0!.effects,-2);
 return c;
}
export function simulate(initial:number,steps:Step[],baseline:boolean) {
 const c=simulationContent(baseline),state=createGame(c,{name:'Lilla',species:'frog',hobbies:['reading','games'],socialEnergy:initial});
 state.day=2;state.introDay=2;state.choices.push('pip_full_day');
 const engine=new GameEngine(state,c,()=>{},()=>0),values=[initial];
 for(const step of steps){
  if(step.event){const event=c.events.find(item=>item.id===step.event)!;if(event.locations && !event.locations.includes(step.location))throw Error('Incompatible event location');if(event.activities && !event.activities.includes(step.activity))throw Error('Incompatible event activity');}
  engine.startActivity(step.activity,step.location,step.event);const choices=[...(step.choices ?? [])];
  while(state.currentEvent){const node=engine.currentNode()!.node;const options=node.choices?.filter(choice=>matches(state,choice.condition)) ?? [];const choice=options.length?choices.shift():undefined;if(options.length && !options.some(item=>item.id===choice))throw Error(`Missing scenario choice: ${state.currentEvent.id}`);engine.advance(choice);}
  if(choices.length)throw Error('Unused scenario choices');values.push(state.stats.socialEnergy);
 }
 return {values,segments:values.map(batteryLevel)};
}
