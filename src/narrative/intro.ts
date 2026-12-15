import type { AutomaticTrigger, Effect, EventDefinition, Node } from '../types';

export const line=(speaker:string,text:string)=>({speaker,text});
type Option={id:string; text:string; speaker:string; response:string; effects?:Effect[]};
export function branches(id:string,text:string,dialogues:{speaker:string;text:string}[],options:Option[]):Record<string,Node> {
 const nodes:Record<string,Node>={start:{text,dialogues,choices:options.map((option,i)=>({id:option.id,text:option.text,next:`reply_${i}`}))}};
 options.forEach((option,i)=>{nodes[`reply_${i}`]={text:'',dialogues:[line(option.speaker,option.response)],effects:option.effects};});
 return nodes;
}
const relation=(field:'trust'|'familiarity',amount:number):Effect=>({type:'relationship',npc:'pip',field,amount});
const schedule=(event:string,dayOffset:number,expiresAfter:number):Effect=>({type:'schedule',event,dayOffset,expiresAfter});

const announcement:EventDefinition={id:'story_party_announcement',title:'La festa',category:'priority',scheduledOnly:true,start:'start',nodes:branches('story_party_announcement','La chat del gruppo si anima.',[
 line('pip',"Buongiorno! Ho avuto un'idea. Domenica facciamo una festa in piazza!"),line('pepe','Sono le otto del mattino.'),
 line('pip','Appunto, abbiamo un sacco di tempo per organizzarla.'),line('luna','Hai già un piano?'),line('pip','No.'),
 line('pepe','Ottimo inizio.'),line('nocciola','Posso occuparmi di qualcosa da mangiare.')
],[
 {id:'story_party_announcement_enthusiastic',text:'Che bella idea!',speaker:'pip',response:'Lo sapevo!'},
 {id:'story_party_announcement_wait',text:'Vediamo durante la settimana.',speaker:'pip',response:'Certo, tanto abbiamo tempo.'},
 {id:'story_party_announcement_dinner',text:'E se facessimo una semplice cena?',speaker:'pepe',response:'Finalmente una proposta sensata.'},
 {id:'story_party_announcement_later',text:'Parliamone dopo esserci svegliati.',speaker:'nocciola',response:'In effetti non ho ancora fatto colazione.'}
])};

const invitation:EventDefinition={id:'story_pip_busy_day',title:'I programmi di Pip',category:'priority',scheduledOnly:true,start:'start',nodes:branches('story_pip_busy_day','Pip manda un messaggio.',[
 line('pip','Oggi potremmo fare una partita al parco, andare al bar e poi preparare le decorazioni in piazza!')
],[
 {id:'pip_full_day',text:'Sì, a tutto!',speaker:'pip',response:'Grande! Finalmente qualcuno che tiene il mio ritmo.',effects:[relation('familiarity',2),schedule('followup_pip_full_day',0,0)]},
 {id:'pip_short_visit',text:'Solo al parco.',speaker:'pip',response:'Solo al parco? Va bene, dai. Ci vediamo lì!',effects:[schedule('followup_pip_short_visit',0,0)]},
 {id:'pip_decline',text:'Oggi preferisco riposare.',speaker:'pip',response:'Ah, peccato. Ti mando una foto se succede qualcosa di divertente.'},
 {id:'pip_sharp_reply',text:'Pip, ma non riesci mai a stare fermo?',speaker:'pip',response:'Era solo un invito, eh.',effects:[relation('trust',-4),schedule('followup_pip_clarification',1,3)]}
])};

function parkFollowup(id:string,short:boolean):EventDefinition {
 const nodes:Record<string,Node>={start:{text:'Al parco trovi Pip con un pallone.',dialogues:[line('pip','Ti va di iniziare la partita?')],choices:[
  {id:`${id}_play`,text:'Sì, giochiamo.',next:'after'},
  {id:`${id}_cancel`,text:'Oggi preferisco fare altro.',next:'cancel'}
 ]},cancel:{text:'',dialogues:[line('pip','Va bene, ci vediamo dopo!')]}};
 const options:Option[]=short?[
  {id:'followup_pip_short_home',text:'Torno a casa.',speaker:'pip',response:'Giusto! Ci vediamo domani.'},
  {id:'followup_pip_short_join',text:'Mi unisco agli altri.',speaker:'pip',response:'Grande! Allora andiamo.',effects:[{type:'stat',stat:'socialEnergy',amount:-4}]},
  {id:'followup_pip_short_stay',text:'Resto al parco.',speaker:'pip',response:'Va bene, ti lasciamo il pallone.',effects:[{type:'stat',stat:'serenity',amount:2}]}
 ]:[
  {id:'followup_pip_full_continue',text:'Continuiamo.',speaker:'pip',response:'E allora via!',effects:[{type:'stat',stat:'socialEnergy',amount:-5}]},
  {id:'followup_pip_full_stop',text:'Mi fermo qui.',speaker:'pip',response:'Ah, già? Va bene, ci sentiamo dopo!'},
  {id:'followup_pip_full_rest',text:'Sediamoci prima un momento.',speaker:'pip',response:'Certo. In effetti ho sete.',effects:[{type:'stat',stat:'socialEnergy',amount:3}]}
 ];
 nodes.after={text:short?'Dopo la partita, gli altri parlano di andare al bar.':'La partita è finita.',dialogues:short?[]:[line('pip','Bella partita! Ora andiamo al bar? Poi dobbiamo ancora passare in piazza. Ah, forse ci raggiunge anche Luna!')],choices:options.map((option,i)=>({id:option.id,text:option.text,next:`reply_${i}`}))};
 options.forEach((option,i)=>{nodes[`reply_${i}`]={text:'',dialogues:[line(option.speaker,option.response)],effects:[...(option.effects ?? []),...(short?[{type:'memory' as const,memory:'pomeriggio_parco'}]:[])]};});
 return {id,title:'Al parco con Pip',category:'priority',scheduledOnly:true,locations:['park'],activities:['walk'],minDay:2,maxDay:2,condition:{choice:short?'pip_short_visit':'pip_full_day'},start:'start',nodes};
}

const photo:EventDefinition={id:'followup_pip_photo',title:'Il pallone scomparso',category:'priority',scheduledOnly:true,condition:{choice:'pip_decline'},start:'start',nodes:branches('followup_pip_photo','Arriva una foto nella chat.',[
 line('pip','Guarda cosa ti sei persa. Pepe ha tirato il pallone dentro un cespuglio e ci abbiamo messo venti minuti a ritrovarlo.'),
 line('pepe','Non era necessario documentarlo.'),line('pip','Invece sì.')
],[
 {id:'followup_pip_photo_laugh',text:'Ridere per Pepe.',speaker:'pepe',response:'Non incoraggiarlo.',effects:[relation('familiarity',1),{type:'memory',memory:'pallone_scomparso'}]},
 {id:'followup_pip_photo_next',text:'Alla prossima!',speaker:'pip',response:'Affare fatto!',effects:[relation('familiarity',1),{type:'memory',memory:'pallone_scomparso'}]},
 {id:'followup_pip_photo_enjoy',text:'Spero vi siate divertiti.',speaker:'pip',response:'Sì, parecchio!',effects:[relation('familiarity',1),{type:'memory',memory:'pallone_scomparso'}]},
 {id:'followup_pip_photo_silent',text:'Non rispondere.',speaker:'narrator',response:'La foto resta nella chat.',effects:[{type:'memory',memory:'pallone_scomparso'}]}
])};
const clarification:EventDefinition={id:'followup_pip_clarification',title:'Un chiarimento',category:'priority',scheduledOnly:true,minDay:3,maxDay:6,activities:['message','walk'],locations:['home','park','cafe','square'],condition:{any:[{choice:'pip_sharp_reply'},{flag:'party_task_conflict'}]},start:'start',nodes:branches('followup_pip_clarification','Pip vuole parlare.',[
 line('pip',"Senti, l'altro giorno mi hai risposto un po' male. Non ho capito se ti ho fatto qualcosa o se era solo una giornata storta.")
],[
 {id:'followup_pip_clarification_sorry',text:'Scusa, ero stanca.',speaker:'pip',response:'Ah, tranquilla. Capita.',effects:[relation('trust',3)]},
 {id:'followup_pip_clarification_insist',text:'Mi dà fastidio quando insisti.',speaker:'pip',response:'Non pensavo di insistere così tanto. Ci farò caso.',effects:[relation('trust',3)]},
 {id:'followup_pip_clarification_ask',text:'Chiedimi come sto.',speaker:'pip',response:'Hai ragione. Come stai?',effects:[relation('trust',2)]},
 {id:'followup_pip_clarification_later',text:'Non ora.',speaker:'pip',response:"Va bene. Magari un'altra volta."}
])};

export const initialStory:EventDefinition[]=[announcement,invitation,parkFollowup('followup_pip_full_day',false),parkFollowup('followup_pip_short_visit',true),photo,clarification];
export const initialTriggers:AutomaticTrigger[]=[
 {id:'day1_opening',event:'story_party_announcement',day:1,phase:'opening'},
 {id:'day2_opening',event:'story_pip_busy_day',day:2,phase:'opening'},
 {id:'day2_photo',event:'followup_pip_photo',day:2,phase:'closing',condition:{choice:'pip_decline'}}
];
