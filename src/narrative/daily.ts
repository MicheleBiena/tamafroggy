import type { Condition, Effect, EventDefinition, EventVariant, Node } from '../types';
import { line } from './intro';

type Reply={text:string; speaker:string; response:string; effects?:Effect[]; condition?:Condition};
const stat=(key:'socialEnergy'|'serenity',amount:number):Effect=>({type:'stat',stat:key,amount});
const rel=(npc:string,field:'trust'|'familiarity',amount:number):Effect=>({type:'relationship',npc,field,amount});
const memory=(id:string):Effect=>({type:'memory',memory:id});
function variant(event:string,id:string,text:string,dialogues:{speaker:string;text:string}[],replies:Reply[],condition?:Condition):EventVariant {
 const nodes:Record<string,Node>={start:{text,dialogues,choices:replies.map((reply,i)=>({id:`${event}_${id}_${i}`,text:reply.text,condition:reply.condition,next:`reply_${i}`}))}};
 replies.forEach((reply,i)=>{nodes[`reply_${i}`]={text:'',dialogues:[line(reply.speaker,reply.response)],effects:reply.effects};});
 return {id,start:'start',nodes,condition};
}
function daily(id:string,title:string,cooldown:number,locations:string[],activities:string[],variants:EventVariant[],condition?:Condition):EventDefinition {
 return {id,title,category:'random',minDay:1,repeatable:true,cooldown,locations,activities,condition,start:'base',nodes:{base:{text:''}},variants};
}
const invitationReplies:Reply[]=[
 {text:'Volentieri!',speaker:'pip',response:'Grande! Andiamo!',effects:[stat('socialEnergy',-6),stat('serenity',2),rel('pip','familiarity',1)]},
 {text:'Solo per un pochino.',speaker:'pip',response:'Affare fatto.',effects:[stat('socialEnergy',-3),stat('serenity',2)]},
 {text:'Oggi passo.',speaker:'pip',response:'Va bene, alla prossima!'},
 {text:'Oggi non ho molte energie.',speaker:'pip',response:"Allora riposati. Ci rifacciamo un'altra volta.",condition:{stat:'socialEnergy',op:'lte',value:30}}
];
const pipInvitation=daily('daily_pip_invitation','Un invito di Pip',8,['home','park'],['message','walk'],[
 {...variant('daily_pip_invitation','ball','Pip manda un invito.',[line('pip','Ho portato il pallone al parco. Ti va di fare due tiri?')],invitationReplies),preferredHobbies:['sport']},
 {...variant('daily_pip_invitation','walk','Pip manda un invito.',[line('pip',"Oggi c'è proprio una bella giornata. Facciamo un giro?")],invitationReplies),preferredHobbies:['nature']},
 {...variant('daily_pip_invitation','game','Pip manda un invito.',[line('pip',"Ho trovato un gioco cooperativo! Sulla copertina sembrava facile.")],invitationReplies),preferredHobbies:['games']}
]);
pipInvitation.preferredHobbies=['sport','nature','games'];

const discoveryReplies:Reply[]=[
 {text:'Raccontami di più.',speaker:'narrator',response:'Nocciola continua a raccontare.',effects:[stat('serenity',2),rel('nocciola','familiarity',1)]},
 {text:'Che cosa curiosa.',speaker:'nocciola',response:'Vero? Mi ha fatto sorridere.',effects:[stat('serenity',2),rel('nocciola','familiarity',1)]},
 {text:'Anche a me è successa una cosa simile.',speaker:'nocciola',response:'Davvero? Racconta!',effects:[stat('serenity',2),rel('nocciola','familiarity',1)]}
];
const discovery=daily('daily_nocciola_discovery','Una scoperta di Nocciola',12,['home','park'],['message','walk'],[
 variant('daily_nocciola_discovery','trees','Nocciola racconta una cosa curiosa.',[line('nocciola','Lo sapevi che alcuni alberi possono vivere per migliaia di anni? Chissà quanto sembrerebbe breve una nostra giornata, per loro.')],discoveryReplies),
 variant('daily_nocciola_discovery','stone','Nocciola racconta una cosa curiosa.',[line('nocciola',"Ho trovato un sasso che sembra una patata. Non so perché, ma l'ho portato a casa.")],discoveryReplies),
 variant('daily_nocciola_discovery','road','Nocciola racconta una cosa curiosa.',[line('nocciola','Oggi ho fatto una strada diversa dal solito. Non ho scoperto niente di particolare, però è stato piacevole.')],discoveryReplies)
]);

const lunaCheck:EventDefinition={id:'daily_luna_checkin',title:'Come va?',category:'random',minDay:1,repeatable:true,cooldown:12,locations:['home','cafe'],activities:['message','walk'],start:'start',nodes:{
 start:{text:'Luna saluta {name}.',dialogues:[line('luna','Ciao, {name}! Come va oggi?')],choices:[
  {id:'daily_luna_well',text:'Oggi sto proprio bene.',next:'well'}, {id:'daily_luna_tired',text:"Sono un po' stanca.",next:'tired'},
  {id:'daily_luna_bad',text:'Non è una gran giornata.',next:'bad'}, {id:'daily_luna_unsure',text:'Non saprei nemmeno io.',next:'unsure'},
  {id:'daily_luna_other',text:'Preferirei parlare di altro.',next:'other'}]},
 well:{text:'',dialogues:[line('luna','Che bello! Mi fa piacere.')],effects:[rel('luna','familiarity',1)]},
 tired:{text:'',dialogues:[line('luna','Giornata intensa?')],effects:[rel('luna','familiarity',1)]},
 unsure:{text:'',dialogues:[line('luna','Capita anche a me.')],effects:[rel('luna','familiarity',1)]},
 other:{text:'',dialogues:[line('luna','Va bene! Ti ho raccontato cosa ha combinato Pip?')]},
 bad:{text:'',dialogues:[line('luna','Mi dispiace. Ti va di parlarne?')],choices:[
  {id:'daily_luna_talk',text:'Sì, mi va.',next:'listen'},{id:'daily_luna_not_now',text:'Preferisco di no.',next:'end'}]},
 listen:{text:'',dialogues:[line('luna','Non so se posso esserti utile, però ti ascolto volentieri.')],choices:[
  {id:'daily_luna_thanks',text:'Mi basta questo, grazie.',next:'listened'},
  {id:'daily_luna_together',text:'Magari facciamo qualcosa insieme.',next:'listened'},
  {id:'daily_luna_alone',text:"In realtà preferisco stare un po' da sola.",next:'listened'}]},
 listened:{text:'Luna ascolta la rana.',effects:[stat('serenity',4),rel('luna','trust',2)]},end:{text:'Luna lascia alla rana il suo spazio.'}
}};

const pepeReplies:Reply[]=[
 {text:'Sei un genio.',speaker:'pepe',response:'Finalmente qualcuno lo riconosce.',effects:[stat('serenity',2),rel('pepe','familiarity',1),rel('pepe','trust',3)]},
 {text:'Non cambierai mai.',speaker:'pepe',response:'Lo considero un complimento.',effects:[stat('serenity',2),rel('pepe','familiarity',1),rel('pepe','trust',3)]},
 {text:'E quindi oggi che fai?',speaker:'pepe',response:'Non roviniamo il momento con domande difficili.',effects:[stat('serenity',2),rel('pepe','familiarity',1),rel('pepe','trust',3)]}
];
const pepeTalk=daily('daily_pepe_smalltalk','Due parole con Pepe',8,['home','park','cafe'],['message','walk'],[
 variant('daily_pepe_smalltalk','list','Pepe racconta la sua giornata.',[line('pepe','Oggi avevo una lista di cose da fare. Poi ho aggiunto alla lista "fare una lista". Almeno una cosa l\'ho completata.')],pepeReplies),
 variant('daily_pepe_smalltalk','out','Pepe racconta la sua giornata.',[line('pepe','Pip dice che dovrei uscire di più. Sono uscito per venire qui a lamentarmene.')],pepeReplies,{not:{activity:'message'}}),
 variant('daily_pepe_smalltalk','book','Pepe racconta la sua giornata.',[line('pepe','Ho comprato un libro su come smettere di procrastinare. Prima o poi lo leggo.')],pepeReplies)
]);

const photo=daily('daily_group_photo','Una foto insieme',20,['park','square'],['walk'],[
 {...variant('daily_group_photo','photo','Luna tira fuori il telefono.',[line('luna','Aspettate! Facciamo una foto tutti insieme.'),line('pip','Sì!'),line('pepe','Perché?'),line('luna','Perché mi va.'),line('nocciola','Dove mi metto?')],[
  {text:'Facciamo una foto normale.',speaker:'narrator',response:'Pip si mette in posa con un entusiasmo eccessivo.',effects:[stat('socialEnergy',-3),memory('foto_insieme')]},
  {text:'Facciamo tutti una faccia buffa.',speaker:'narrator',response:'Pepe fa esattamente la stessa faccia di sempre.',effects:[stat('socialEnergy',-3),memory('foto_insieme')]},
  {text:'Preferisco scattarvela io.',speaker:'narrator',response:'Luna consegna il telefono alla rana.',effects:[stat('socialEnergy',-3),memory('foto_insieme')]},
  {text:'Non mi va di fare foto oggi.',speaker:'luna',response:'Va bene! Nessun problema.'}
 ]),npcs:['pip','nocciola','luna','pepe']}
]);
for(const id of ['reply_0','reply_1','reply_2']) {const node=photo.variants![0]!.nodes[id]!;node.dialogues!.push(line('luna','Questa la tengo.'));node.effects!.push(...['pip','nocciola','luna','pepe'].map(npc=>rel(npc,'familiarity',1)));}

const disagreement=daily('daily_group_disagreement','Programmi diversi',16,['home','square'],['message','walk'],[
 variant('daily_group_disagreement','plans','Il gruppo discute dei programmi.',[
  line('pip','Andiamo al parco?'),line('pepe','Io preferirei stare al bar.'),line('luna','A me va bene tutto.'),line('nocciola','In realtà volevo fare un giro da solo.'),line('pip','Ma non possiamo fare qualcosa tutti insieme?'),line('pip','Tu che dici?')
 ],[
  {text:'Io andrei al parco.',speaker:'pip',response:'Possiamo incontrare gli altri più tardi.',effects:[stat('socialEnergy',-3)]},
  {text:'Preferisco il bar.',speaker:'pepe',response:'Ottima decisione.',effects:[stat('socialEnergy',-3)]},
  {text:'Anche io vorrei fare un giro per conto mio.',speaker:'nocciola',response:'Allora buona passeggiata!',effects:[stat('serenity',2)]},
  {text:'Possiamo anche fare cose diverse, no?',speaker:'luna',response:'In effetti possiamo vederci dopo.'}
 ])
]);
for(const id of ['reply_0','reply_1','reply_2','reply_3']) disagreement.variants![0]!.nodes[id]!.dialogues!.push(line('narrator','Il gruppo si divide senza tensioni.'),line('pip','Va bene, allora ci sentiamo più tardi!'));

const hobbies=[
 ['hobby_music','music','La rana mette una delle sue canzoni preferite. Finisce per ascoltare tutto l’album.'],
 ['read','reading','Ancora un capitolo. E poi un altro. Il tempo passa senza che la rana se ne accorga.'],
 ['hobby_games','games','Dopo diversi tentativi, la rana riesce finalmente a superare quel livello.'],
 ['hobby_nature','nature','La rana si dedica alle sue piantine, controllando con attenzione ogni nuova foglia.'],
 ['hobby_cooking','cooking','Dalla cucina arriva un buon profumo. La rana assaggia il risultato con soddisfazione.'],
 ['hobby_art','art','Il disegno prende una direzione completamente diversa da quella prevista. Non è necessariamente un male.'],
 ['hobby_sport','sport','La rana si dedica a qualche esercizio, seguendo il proprio ritmo.'],
 ['hobby_cinema','cinema','La rana sceglie un film, si sistema comodamente e si lascia trasportare dalla storia.']
] as const;
const homeHobby=daily('daily_home_hobby','Tempo per sé',8,['home'],hobbies.map(h=>h[0]),hobbies.map(([activity,hobby,text])=>({
 ...variant('daily_home_hobby',hobby,text,[],[
  {text:'Continuo ancora un po’.',speaker:'narrator',response:'La rana continua ancora per un po’.',effects:[stat('serenity',3)]},
  {text:'Per oggi mi basta così.',speaker:'narrator',response:'La rana ripone quello che stava usando.',effects:[stat('serenity',2)]}
 ],{activity}),preferredHobbies:[hobby]
})));
homeHobby.preferredHobbies=hobbies.map(item=>item[1]);

const reflection=daily('daily_window_reflection','Alla finestra',8,['home'],['quiet_time'],(['morning','noon','afternoon','evening'] as const).map(moment=>{
 const descriptions={morning:'Il villaggio si sta lentamente svegliando.',noon:'La luce del sole attraversa la stanza.',afternoon:'Qualche abitante passa lungo la strada.',evening:'Una dopo l’altra, si accendono le luci delle case.'};
 const choices=(suffix:string)=>[{id:`daily_window_${moment}_${suffix}_stay`,text:'Rimanere alla finestra.',next:`${suffix}_stay`},{id:`daily_window_${moment}_${suffix}_end`,text:'Terminare la pausa.',next:`${suffix}_end`}];
 const nodes:Record<string,Node>={start:{text:descriptions[moment],transitions:[
  {condition:{stat:'socialEnergy',op:'lte',value:30},next:'energy_low'},
  {condition:{stat:'serenity',op:'lte',value:30},next:'serenity_low'},
  {condition:{stat:'socialEnergy',op:'gte',value:70},next:'energy_high'},
  {condition:{stat:'serenity',op:'gte',value:70},next:'serenity_high'}
 ],next:'neutral'}};
 const thoughts={energy_low:'Oggi mi sembra di aver bisogno di un po’ di tranquillità.',serenity_low:'Ci sono giornate in cui anche le cose semplici sembrano più complicate.',energy_high:'Chissà cosa stanno facendo gli altri.',serenity_high:'Si sta bene, qui.',neutral:''};
 for(const [id,thought] of Object.entries(thoughts)){nodes[id]={text:'',thought,choices:choices(id)};nodes[`${id}_stay`]={text:'La rana rimane alla finestra.',effects:[stat('serenity',2)]};nodes[`${id}_end`]={text:'La rana termina la pausa.',effects:[stat('serenity',1)]};}
 return {id:moment,condition:{moment},start:'start',nodes};
}));

const unfinished=daily('daily_unfinished_plans','Programmi incompleti',16,['home'],['rest'],[
 variant('daily_unfinished_plans','evening','',[],[
  {text:'Sono soddisfatta di quello che ho fatto.',speaker:'frog',response:'È stata una buona giornata.',effects:[stat('serenity',2)]},
  {text:'Avrei voluto fare qualcosa in più.',speaker:'frog',response:'Magari domani.',effects:[stat('serenity',2)]},
  {text:'Avevo bisogno di riposare.',speaker:'frog',response:'Mi serviva proprio.',effects:[stat('serenity',2)]},
  {text:'Non ho ancora capito come mi sento.',speaker:'frog',response:"Ci penserò un'altra volta.",effects:[stat('serenity',2)]}
 ],{moment:'evening'})
]);
unfinished.variants![0]!.nodes.start!.thought='Oggi avevo in mente un sacco di cose. Alla fine ne ho fatte soltanto alcune.';
for(const id of ['reply_0','reply_1','reply_2','reply_3']) {const node=unfinished.variants![0]!.nodes[id]!;const dialogue=node.dialogues![0];if(typeof dialogue!=='string')node.thought=dialogue!.text;node.dialogues=[];}

const plantStage=(id:string,condition:Condition,text:string,dialogues:{speaker:string;text:string}[],firstFlower=false):EventVariant=>({
 id,condition,start:'start',nodes:{
  start:{text:'La rana passa vicino alla piantina.',transitions:[{condition:{plantNamed:false},next:'name'}],next:'stage'},
  name:{text:'Nocciola propone un nome per la piantina.',dialogues:[line('nocciola','Potremmo chiamarla Max.')],effects:[{type:'plant',action:'name'},memory('max')],next:'stage'},
  stage:{text,dialogues,effects:firstFlower?[{type:'plant',action:'flower'},memory('primo_fiore')]:[],next:'decide'},
  decide:{text:'Che cosa vuoi fare?',choices:[
   {id:`daily_max_${id}_look`,text:'Osservare Max.',next:'look'},
   {id:`daily_max_${id}_water`,text:'Innaffiare Max.',next:'water'},
   {id:`daily_max_${id}_photo`,text:'Mandare una foto a Nocciola.',next:'photo'},
   {id:`daily_max_${id}_continue`,text:'Continuare la passeggiata.',next:'continue'}]},
  look:{text:'La rana osserva la piantina.',effects:[stat('serenity',2)]},
  water:{text:'La rana dà un po’ d’acqua alla piantina.',effects:[stat('serenity',2)]},
  photo:{text:'La rana manda una foto a Nocciola.',remote:true,dialogues:[line('nocciola','Che bello!')],effects:[rel('nocciola','familiarity',1)]},
  continue:{text:'La rana continua la passeggiata.'}
 }
});
const maxPlant=daily('daily_max_plant','La piantina Max',12,['park'],['walk'],[
 plantStage('small',{plantAge:2,op:'lte'},'Max è ancora piccolo. Sembra avere una foglia in più rispetto all’ultima volta.',[]),
 plantStage('growing',{all:[{plantAge:3,op:'gte'},{plantAge:6,op:'lte'}]},'Max è cresciuto parecchio.',[line('nocciola','Guarda! Sta diventando grande. Continuo a non sapere che pianta sia, comunque.')]),
 plantStage('first_flower',{all:[{plantAge:7,op:'gte'},{plantFlowerSeen:false}]},'Tra le foglie di Max è comparso un piccolo fiore.',[line('nocciola','Max ha fatto un fiore! Dobbiamo assolutamente dirlo agli altri.')],true),
 plantStage('flower',{all:[{plantAge:7,op:'gte'},{plantFlowerSeen:true}]},'Il piccolo fiore di Max è ancora tra le foglie.',[])
],{event:'side_nocciola_plant'});

const messageData:{id:string;speaker:string;text:string;condition?:Condition}[]=[
 {id:'pip_cloud',speaker:'pip',text:'Ho appena visto una nuvola a forma di pallone. Secondo me è un segno.'},
 {id:'nocciola_cookies',speaker:'nocciola',text:'Ho fatto troppi biscotti. Se ne vuoi qualcuno fammi sapere.'},
 {id:'luna_song',speaker:'luna',text:'Ho trovato una canzone che secondo me ti piacerebbe!'},
 {id:'pepe_notice',speaker:'pepe',text:'Comunicazione importante: oggi non ho comunicazioni importanti.'},
 {id:'pip_frisbee',speaker:'pip',text:"Ho comprato un frisbee. L'ho già perso."},
 {id:'pip_afternoon',speaker:'pip',text:'Buongiorno! Sì, lo so che è pomeriggio.',condition:{moment:'afternoon'}},
 {id:'nocciola_max',speaker:'nocciola',text:'Oggi Max sembra particolarmente in forma.',condition:{flag:'max_named'}},
 {id:'nocciola_ship',speaker:'nocciola',text:'Ho finalmente capito come atterrare con quella navicella.',condition:{choice:'nocciola_home_game'}},
 {id:'luna_sky',speaker:'luna',text:'Il cielo oggi ha dei colori bellissimi. Hai guardato fuori?'},
 {id:'luna_memory',speaker:'luna',text:'Mi è tornata in mente una cosa divertente che abbiamo fatto insieme.',condition:{sharedEvent:'luna'}},
 {id:'pepe_nap',speaker:'pepe',text:'Ho appena fatto un pisolino dopo il mio pisolino.'},
 {id:'pepe_pip',speaker:'pepe',text:'Oggi Pip non ha organizzato niente. Inizio a preoccuparmi.'}
];
const villageMessages=daily('daily_village_messages','Messaggi dal villaggio',4,['home'],['message'],messageData.map(item=>variant('daily_village_messages',item.id,'Arriva un messaggio.',[line(item.speaker,item.text)],[
 {text:'Rispondere brevemente.',speaker:'narrator',response:'La rana risponde al messaggio.',effects:[rel(item.speaker,'familiarity',1)]},
 {text:'Inviare una reazione.',speaker:'narrator',response:'La rana invia una reazione.',effects:[rel(item.speaker,'familiarity',1)]},
 {text:'Chiudere il messaggio.',speaker:'narrator',response:'La rana chiude il messaggio.'}
],item.condition)));

export const initialDaily:EventDefinition[]=[pipInvitation,discovery,lunaCheck,pepeTalk,photo,disagreement,homeHobby,reflection,unfinished,maxPlant,villageMessages];
