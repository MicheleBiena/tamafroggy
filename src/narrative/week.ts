import type { AutomaticTrigger, Effect, EventDefinition, Node } from '../types';
import { branches, line } from './intro';

const stat=(key:'socialEnergy'|'serenity',amount:number):Effect=>({type:'stat',stat:key,amount});
const rel=(npc:string,field:'trust'|'familiarity',amount:number):Effect=>({type:'relationship',npc,field,amount});
const flag=(name:string):Effect=>({type:'flag',flag:name,value:true});
const memory=(name:string):Effect=>({type:'memory',memory:name});
const schedule=(event:string,dayOffset:number,expiresAfter:number):Effect=>({type:'schedule',event,dayOffset,expiresAfter});

const tasks:EventDefinition={id:'story_unexpected_task',title:'Un compito inatteso',category:'priority',priority:100,minDay:3,maxDay:3,locations:['home','square','cafe'],activities:['message','walk'],start:'start',nodes:branches('story_unexpected_task','Pip sta distribuendo i compiti per la festa.',[
 line('pip','Luna pensa alle decorazioni, Nocciola al cibo, Pepe alla musica e {name} ai giochi!'),
 line('pepe','Aspetta, da quando io penso alla musica?'),line('pip','Da adesso!')
],[
 {id:'party_task_accept',text:'Va bene, penso io ai giochi.',speaker:'pip',response:'Fantastico! Una cosa in meno a cui pensare.',effects:[flag('party_games_assigned'),schedule('followup_party_games',1,2)]},
 {id:'party_task_boundary',text:'La prossima volta puoi chiedermelo prima?',speaker:'pip',response:"Ah. Sì, hai ragione. Mi sono fatto prendere un po' la mano.",effects:[flag('party_boundary_expressed')]},
 {id:'party_task_alternative',text:'Posso occuparmi di qualcos’altro?',speaker:'pip',response:'Va bene! Vediamo cosa manca.',effects:[flag('party_alternative_task'),rel('pip','familiarity',2)]},
 {id:'party_task_sharp',text:'Ma chi ti ha chiesto di decidere per tutti?',speaker:'pip',response:'Oh, ma che ti prende?',effects:[flag('party_task_conflict'),rel('pip','trust',-5),stat('serenity',-3),schedule('followup_pip_clarification',1,2)]}
])};
tasks.nodes.chat={text:'Nella chat del gruppo arrivano i messaggi sui preparativi.',next:'start'};

const laughterNodes=branches('story_overheard_laughter','Pip e Pepe smettono di parlare e ridono. Luna guarda la rana.',[
 line('luna','Secondo te stavano ridendo di noi?')
],[
 {id:'laughter_not_us',text:'Forse non riguarda noi.',speaker:'luna',response:'Forse. Non ne sono sicura.',effects:[stat('serenity',2),schedule('followup_luna_laughter',1,1)]},
 {id:'laughter_ask',text:'Chiediamo.',speaker:'pepe',response:'Pip voleva una fontana di cioccolato.',effects:[stat('serenity',4),memory('fontana_cioccolato')]},
 {id:'laughter_weird',text:'Anche a me sembra strano.',speaker:'luna',response:'Già. Chissà cosa dicevano.',effects:[rel('luna','familiarity',2),stat('serenity',-4),schedule('followup_luna_laughter',1,1)]},
 {id:'laughter_else',text:'Facciamo altro.',speaker:'luna',response:'Va bene.'}
]);
laughterNodes.reply_1!.dialogues!.push(line('pip','Sarebbe bellissima!'),line('pepe','Siamo in cinque, Pip.'));
laughterNodes.decide={text:'Cosa rispondi?',choices:laughterNodes.start!.choices};
delete laughterNodes.start!.choices; laughterNodes.start!.next='decide';
laughterNodes.chat={text:'Luna scrive nella chat del gruppo.',dialogues:[line('luna','Oggi ho visto Pip e Pepe smettere di parlare e ridere. Secondo te stavano ridendo di noi?')],next:'decide'};
const laughter:EventDefinition={id:'story_overheard_laughter',title:'Una risata',category:'priority',priority:100,minDay:4,maxDay:4,locations:['park','cafe'],activities:['walk'],start:'start',nodes:laughterNodes};

const atHome:EventDefinition={id:'story_nocciola_at_home',title:'A casa di Nocciola',category:'priority',scheduledOnly:true,start:'start',nodes:branches('story_nocciola_at_home','Nocciola scrive alla rana.',[
 line('nocciola','Avevo pensato di uscire, ma ho cambiato idea. Sono rimasto a casa e sto giocando.')
],[
 {id:'nocciola_home_visit',text:'Ti va una visita?',speaker:'nocciola',response:'Sì, volentieri. Però non guardare il disordine.'},
 {id:'nocciola_home_walk',text:'Facciamo una passeggiata?',speaker:'nocciola',response:'Magari un giro breve. Al parco?',effects:[schedule('followup_nocciola_walk',0,2)]},
 {id:'nocciola_home_game',text:'A cosa giochi?',speaker:'nocciola',response:"È un gioco in cui esplori un piccolo sistema solare a bordo di una navicella. Il problema è che ogni ventidue minuti ricomincia tutto da capo. Non so ancora bene cosa stia succedendo, ma ogni volta scopro qualcosa di nuovo. Ieri ho passato mezz'ora a cercare di atterrare su un pianeta. Sono abbastanza sicuro di aver fatto più danni alla navicella che al pianeta.",effects:[memory('piccolo_universo'),schedule('followup_nocciola_space_game',0,2)]},
 {id:'nocciola_home_quiet',text:'Anche io oggi preferisco la tranquillità.',speaker:'nocciola',response:'Allora buona giornata di tranquillità a entrambi.'}
])};

const preparations:EventDefinition={id:'story_party_preparations',title:'Preparativi',category:'priority',priority:100,minDay:6,maxDay:6,locations:['home','square'],activities:['message','walk'],start:'start',nodes:{
 start:{text:'Pip racconta dei preparativi: scatole, nastri e cento palloncini comprati in offerta.',transitions:[
  {condition:{flag:'party_games_assigned'},next:'assigned'},{condition:{flag:'party_boundary_expressed'},next:'boundary'},
  {condition:{flag:'party_alternative_task'},next:'alternative'},{condition:{flag:'party_task_conflict'},next:'conflict'}
 ],next:'other'},
 assigned:{text:'',dialogues:[line('pip','Come procedono i giochi?')],next:'options'},
 boundary:{text:'',dialogues:[line('pip','Prima di assegnarti qualcosa: ti va di darci una mano?')],next:'options'},
 alternative:{text:'',dialogues:[line('pip','Per il compito alternativo possiamo vedere cosa manca.')],next:'options'},
 conflict:{text:'',dialogues:[line('pip',"Mi dispiace, l'altra volta ho esagerato con i compiti.")],next:'options'},
 other:{text:'',dialogues:[line('pip','Ti va di aiutarci con qualcosa?')],next:'options'},
 options:{text:'Che cosa scegli?',choices:[
  {id:'preparations_luna',text:'Decorazioni con Luna.',next:'luna'}, {id:'preparations_pip',text:'Un gioco con Pip.',next:'pip'},
  {id:'preparations_nocciola',text:'Cibo con Nocciola.',next:'nocciola'},{id:'preparations_pepe',text:'Musica con Pepe.',next:'pepe'},
  {id:'preparations_hello',text:'Passo solo per un saluto.',next:'hello'}]},
 luna:{text:'Luna parla dei nastri che ha scelto.',dialogues:[line('luna','Secondo te questi colori stanno bene insieme?')],effects:[stat('socialEnergy',-3),stat('serenity',2),rel('luna','familiarity',2)]},
 pip:{text:'Pip propone qualche idea per un gioco.',dialogues:[line('pip','Ho un elenco. Per ora è corto.')],effects:[stat('socialEnergy',-3),stat('serenity',2),rel('pip','familiarity',2)]},
 nocciola:{text:'Nocciola racconta cosa sta preparando.',dialogues:[line('nocciola','Spero che bastino i biscotti.')],effects:[stat('socialEnergy',-3),stat('serenity',2),rel('nocciola','familiarity',2)]},
 pepe:{text:'Pepe parla della musica.',dialogues:[line('pepe','Ho tolto dalla lista le canzoni scelte da Pip. Quasi tutte.')],effects:[stat('socialEnergy',-3),stat('serenity',2),rel('pepe','familiarity',2)]},
 hello:{text:'La rana saluta il gruppo.',dialogues:[line('pip','A presto!')]}
}};

const party:EventDefinition={id:'story_party_day',title:'Il giorno della festa',category:'priority',scheduledOnly:true,start:'opening',nodes:{
 opening:{text:'La chat del gruppo si anima.',dialogues:[line('pip','È OGGI!'),line('pepe','Lo sappiamo.'),line('luna','Le decorazioni sono pronte.'),line('nocciola','Ho fatto dei biscotti a forma di rana.'),line('pip','PERFETTO.')]},
 finale:{text:'La giornata volge al termine. Come vuoi trascorrere la serata?',choices:[
  {id:'party_final_full',text:'Andare alla festa in piazza.',next:'full'},
  {id:'party_final_short',text:'Passare per un breve saluto.',next:'short'},
  {id:'party_final_friend',text:'Passare la serata con un amico.',next:'friend'},
  {id:'party_final_home',text:'Restare a casa.',next:'home'}]},
 full:{scene:'square',text:'In piazza il gruppo prova un gioco inventato da Pip.',dialogues:[line('pepe','Non credo sia legalmente possibile perdere così tante volte allo stesso gioco.')],effects:[stat('socialEnergy',-6),stat('serenity',3),memory('serata_piazza')]},
 short:{scene:'square',text:'La rana passa in piazza per salutare.',dialogues:[line('luna','Sono contenta che tu sia passata!')],effects:[stat('socialEnergy',-2),stat('serenity',2),memory('piccolo_saluto')]},
 friend:{text:'Con chi vuoi passare la serata?',choices:[
  {id:'party_friend_pip',text:'Pip',next:'friend_pip'},{id:'party_friend_nocciola',text:'Nocciola',next:'friend_nocciola'},
  {id:'party_friend_luna',text:'Luna',next:'friend_luna'},{id:'party_friend_pepe',text:'Pepe',next:'friend_pepe'}]},
 friend_pip:{text:'La rana passa un momento tranquillo con Pip, lontano dalla folla.',dialogues:[line('pip','Qui è più tranquillo. Per una volta.')],effects:[stat('socialEnergy',-2),stat('serenity',3),memory('serata_compagnia')]},
 friend_nocciola:{text:'La rana passa un momento tranquillo con Nocciola, lontano dalla folla.',dialogues:[line('nocciola','Qui si sta bene.')],effects:[stat('socialEnergy',-2),stat('serenity',3),memory('serata_compagnia')]},
 friend_luna:{text:'La rana passa un momento tranquillo con Luna, lontano dalla folla.',dialogues:[line('luna','Sono contenta di stare un po’ qui con te.')],effects:[stat('socialEnergy',-2),stat('serenity',3),memory('serata_compagnia')]},
 friend_pepe:{text:'La rana passa un momento tranquillo con Pepe, lontano dalla folla.',dialogues:[line('pepe','Una festa con meno folla. Apprezzo.')],effects:[stat('socialEnergy',-2),stat('serenity',3),memory('serata_compagnia')]},
 home:{scene:'home',text:'Pip manda una foto: tiene un palloncino e Pepe ha un’aria esasperata.',effects:[stat('serenity',3),memory('serata_tranquilla')]},
 epilogue:{text:'Da oggi puoi continuare a giocare liberamente. Il villaggio, i tuoi amici e le tue attività ti aspettano.',dialogues:[line('pip','Allora, quando organizziamo la prossima?'),line('pepe','No.'),line('luna','Ahahah.'),line('nocciola','Sono avanzati dei biscotti.')]}
}};

const games:EventDefinition={id:'followup_party_games',title:'Le regole del gioco',category:'priority',scheduledOnly:true,minDay:4,maxDay:6,locations:['home','square'],activities:['message','walk'],condition:{flag:'party_games_assigned'},start:'start',nodes:branches('followup_party_games','Pip propone un nascondino con regole aggiuntive, un pallone e una benda.',[
 line('pepe','Stai descrivendo un incidente.')
],[
 {id:'party_games_traditional',text:'Facciamo un gioco tradizionale.',speaker:'pip',response:'Va bene, partiamo da qualcosa di semplice.',effects:[rel('pip','familiarity',2)]},
 {id:'party_games_absurd',text:'Inventiamo altre regole assurde.',speaker:'pip',response:'Sì! Ho già qualche idea.',effects:[rel('pip','familiarity',3),stat('serenity',2),memory('mille_regole')]},
 {id:'party_games_withdraw',text:'Preferisco lasciare il compito a te.',speaker:'pip',response:'Va bene, ci penso io.'}
])};
const resolvedLaughter:EventDefinition={id:'followup_luna_laughter',title:'La fontana',category:'priority',scheduledOnly:true,minDay:5,maxDay:6,locations:['park','cafe'],activities:['walk'],condition:{any:[{choice:'laughter_not_us'},{choice:'laughter_weird'}]},start:'start',nodes:branches('followup_luna_laughter','Luna ha chiesto a Pepe della risata. Pip e Pepe parlavano di una fontana di cioccolato.',[
 line('luna','Che figura.')
],[
 {id:'followup_luna_same',text:'Anche io lo pensavo.',speaker:'luna',response:"Almeno non sono l'unica.",effects:[rel('luna','familiarity',2),memory('fontana_cioccolato')]},
 {id:'followup_luna_unsure',text:'Non potevi saperlo.',speaker:'luna',response:'In effetti no.',effects:[stat('serenity',2),memory('fontana_cioccolato')]},
 {id:'followup_luna_fountain',text:'Quindi niente fontana?',speaker:'luna',response:'Ahahah, temo proprio di no.',effects:[stat('serenity',2),memory('fontana_cioccolato')]}
])};
const spaceGame:EventDefinition={id:'followup_nocciola_space_game',title:'Il gioco spaziale',category:'priority',scheduledOnly:true,minDay:5,maxDay:7,locations:['park','cafe','square'],activities:['walk'],condition:{choice:'nocciola_home_game'},start:'start',nodes:branches('followup_nocciola_space_game','La rana incontra Nocciola.',[
 line('nocciola',"Ti ricordi quel gioco spaziale di cui ti parlavo? Ieri ho scoperto una cosa che ha completamente cambiato il modo in cui vedevo tutto quello che avevo fatto fino a quel momento. Sono tornato in un posto dove ero già stato decine di volte. Era tutto lì, davanti a me, e non me n'ero mai accorto. È incredibile.")
],[
 {id:'space_game_try',text:'Voglio provarlo.',speaker:'nocciola',response:'Fallo! Però non cercare niente su internet.',effects:[rel('nocciola','familiarity',2),memory('piccolo_universo')]},
 {id:'space_game_cycle',text:'Hai interrotto il ciclo?',speaker:'nocciola',response:'Non ancora. Credo di essere sulla strada giusta, però.',effects:[rel('nocciola','familiarity',2),memory('piccolo_universo')]},
 {id:'space_game_passion',text:'È bello vederti così appassionato.',speaker:'nocciola',response:'È bello avere qualcuno a cui raccontarlo.',effects:[rel('nocciola','trust',2),memory('piccolo_universo')]}
])};
const walk:EventDefinition={id:'followup_nocciola_walk',title:'Una panchina per due',category:'priority',scheduledOnly:true,minDay:5,maxDay:7,locations:['park'],activities:['walk'],condition:{choice:'nocciola_home_walk'},start:'start',nodes:branches('followup_nocciola_walk','Nocciola è al parco.',[
 line('nocciola',"Ciao. Alla fine sono uscito. Non avevo programmi particolari. Avevo solo voglia di prendere un po' d'aria."),
 line('nocciola','È bello anche così, ogni tanto.')
],[
 {id:'nocciola_walk_quiet',text:'Non serve fare qualcosa.',speaker:'narrator',response:'Nocciola sorride.',effects:[stat('serenity',3),rel('nocciola','trust',2),memory('panchina_due')]},
 {id:'nocciola_walk_walk',text:'Passeggiamo?',speaker:'nocciola',response:'Volentieri.',effects:[stat('serenity',2),rel('nocciola','familiarity',2),memory('panchina_due')]},
 {id:'nocciola_walk_leave',text:'Torno a casa.',speaker:'nocciola',response:'Certo. Grazie della compagnia.',effects:[memory('panchina_due')]}
])};
const walkStart=walk.nodes.start!;
walk.nodes.bench={text:'La rana e Nocciola si siedono sulla panchina.',dialogues:[line('nocciola','È bello anche così, ogni tanto.')],choices:walkStart.choices};
walkStart.dialogues=[line('nocciola',"Ciao. Alla fine sono uscito. Non avevo programmi particolari. Avevo solo voglia di prendere un po' d'aria.")];
walkStart.choices=[{id:'nocciola_walk_sit',text:'Sediamoci un momento.',next:'bench'},{id:'nocciola_walk_pass',text:'Preferisco continuare il giro.',next:'pass'}];
walk.nodes.pass={text:'',dialogues:[line('nocciola','Certo. Ci vediamo dopo.')]};

export const laterWeek:EventDefinition[]=[tasks,laughter,atHome,preparations,party,games,resolvedLaughter,spaceGame,walk];
export const laterTriggers:AutomaticTrigger[]=[
 {id:'day3_task_fallback',event:'story_unexpected_task',day:3,phase:'closing',start:'chat',condition:{not:{event:'story_unexpected_task'}}},
 {id:'day4_laughter_fallback',event:'story_overheard_laughter',day:4,phase:'closing',start:'chat',condition:{not:{event:'story_overheard_laughter'}}},
 {id:'day5_opening',event:'story_nocciola_at_home',day:5,phase:'opening'},
 {id:'day6_preparations_fallback',event:'story_party_preparations',day:6,phase:'closing',condition:{not:{event:'story_party_preparations'}}},
 {id:'day7_opening',event:'story_party_day',day:7,phase:'opening',start:'opening',recordCompletion:false},
 {id:'day7_party',event:'story_party_day',day:7,phase:'closing',start:'finale',creditsAfter:true},
 {id:'day8_epilogue',event:'story_party_day',day:8,phase:'opening',start:'epilogue',recordCompletion:false}
];
