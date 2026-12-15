import type { Effect, EventDefinition } from '../types';
import { branches, line } from './intro';

const stat=(key:'socialEnergy'|'serenity',amount:number):Effect=>({type:'stat',stat:key,amount});
const rel=(npc:string,field:'trust'|'familiarity',amount:number):Effect=>({type:'relationship',npc,field,amount});
const memory=(id:string):Effect=>({type:'memory',memory:id});
const hobbyPreferences:Record<string,string[]>={side_pip_new_sport:['sport'],side_pip_videogame:['games'],side_nocciola_plant:['nature'],side_nocciola_cooking:['cooking'],side_nocciola_quiet_company:['reading'],side_luna_drawing:['art'],side_luna_music:['music'],side_pepe_burnt_cake:['cooking'],side_pepe_movie:['cinema']};
const side=(id:string,title:string,minDay:number,locations:string[],activities:string[],nodes:EventDefinition['nodes'],condition?:EventDefinition['condition']):EventDefinition=>({id,title,category:'contextual',weight:2,minDay,locations,activities,start:'start',nodes,condition,preferredHobbies:hobbyPreferences[id]});

const sport=side('side_pip_new_sport','Uno sport senza regolamento',1,['park'],['walk'],branches('side_pip_new_sport','Pip ha sistemato alcuni sassi per terra e tiene un pallone sotto il braccio.',[
 line('pip','Ho inventato uno sport.'),line('pip','Si gioca come a calcio, però puoi prendere la palla con le mani se hai entrambi i piedi fuori dal campo.'),line('pip','E ogni tre punti bisogna cambiare direzione.'),line('pip','Ah, e quei sassi sono importanti, ma non ho ancora deciso perché.'),line('pip','Facciamo una partita?')
],[
 {id:'side_pip_sport_rules',text:'Va bene, spiegami le regole.',speaker:'pip',response:'Ottimo! Le decidiamo mentre giochiamo.',effects:[stat('socialEnergy',-4),stat('serenity',3),memory('sport_senza_regole')]},
 {id:'side_pip_sport_shots',text:'Facciamo semplicemente due tiri?',speaker:'pip',response:'Va bene. Ma i sassi li lasciamo.',effects:[stat('socialEnergy',-3),stat('serenity',2),memory('sport_senza_regole')]},
 {id:'side_pip_sport_watch',text:'Preferisco guardare.',speaker:'pip',response:"Allora fai l'arbitro!",effects:[stat('socialEnergy',-1),stat('serenity',2)]},
 {id:'side_pip_sport_later',text:"Magari un'altra volta.",speaker:'pip',response:'Perfetto, avrò tempo per migliorare il regolamento.'}
]));

const tired=side('side_pip_tired','Una pausa con Pip',3,['park'],['walk'],branches('side_pip_tired','Pip è seduto su una panchina. Per una volta non sembra avere programmi.',[
 line('pip','Ciao.'),line('pip','Oggi non ho molta voglia di fare niente.'),line('pip','Strano, eh?'),line('pip','Avevo organizzato un sacco di cose, ma alla fine le ho rimandate tutte.')
],[
 {id:'side_pip_tired_sit',text:'Ti va se mi siedo qui?',speaker:'pip',response:'Sì, volentieri.',effects:[stat('serenity',3),rel('pip','trust',2),memory('pausa_pip')]},
 {id:'side_pip_tired_calm',text:'Possiamo fare qualcosa di tranquillo.',speaker:'pip',response:'Magari prendiamo qualcosa da bere.',effects:[stat('serenity',2),rel('pip','familiarity',2),memory('pausa_pip')]},
 {id:'side_pip_tired_leave',text:'Allora ti lascio riposare.',speaker:'pip',response:'Grazie. Ci sentiamo più tardi.',effects:[memory('pausa_pip')]},
 {id:'side_pip_tired_joke',text:'Perfino tu ogni tanto ti stanchi!',speaker:'pip',response:'Non dirlo a Pepe, ti prego.',effects:[stat('serenity',2),rel('pip','familiarity',1),memory('pausa_pip')]}
]));

const gameNodes=branches('side_pip_videogame','Arriva un messaggio da Pip.',[
 line('pip','Ti ricordi quel gioco in cui mi hai battuto?'),line('pip','Mi sono allenato.'),line('pip','Parecchio.'),line('pip','Oggi voglio la rivincita.')
],[
 {id:'side_pip_game_accept',text:'Facciamo una partita.',speaker:'pip',response:'Preparati!',effects:[]},
 {id:'side_pip_game_decline',text:'Oggi passo.',speaker:'pip',response:'Va bene, alla prossima!'}
]);
gameNodes.reply_0!.next='after';gameNodes.after={text:'Dopo qualche partita, Pip perde nuovamente.',dialogues:[line('pip','Il controller.'),line('pip','È sicuramente il controller.')],choices:[
 {id:'side_pip_game_controller',text:"Certo, anche quello dell'altra volta.",next:'controller'},
 {id:'side_pip_game_explain',text:'Vuoi che ti spieghi come faccio?',next:'explain'},
 {id:'side_pip_game_coop',text:'Facciamo una partita in cooperativa?',next:'coop'}]};
for(const [id,response] of [['controller','Esatto! Finalmente mi capisci.'],['explain','Sì, ma non dirlo a nessuno.'],['coop','Ottima idea. Così se perdiamo è colpa di entrambi.']] as const) gameNodes[id]={text:'',dialogues:[line('pip',response)],effects:[stat('socialEnergy',-2),rel('pip','familiarity',2),stat('serenity',2),memory('colpa_controller')]};
const videogame=side('side_pip_videogame','La rivincita',2,['home'],['message','hobby_games'],gameNodes);

const favour=side('side_pip_favour','Un favore',2,['home','square'],['message','walk'],branches('side_pip_favour','Pip chiede un favore.',[
 line('pip','Ehi, mi faresti un favore?'),line('pip','Dovrei sistemare alcune scatole in piazza. Ci mettiamo cinque minuti.'),line('narrator','La pila di scatole è decisamente più grande del previsto.'),line('pip','Forse dieci.')
],[
 {id:'side_pip_favour_yes',text:'Va bene, ti aiuto.',speaker:'pip',response:'Grazie! Da solo ci avrei messo una vita.',effects:[stat('socialEnergy',-5),rel('pip','familiarity',2)]},
 {id:'side_pip_favour_some',text:'Posso aiutarti con un paio di scatole.',speaker:'pip',response:'Già meglio di niente!',effects:[stat('socialEnergy',-2),rel('pip','familiarity',1)]},
 {id:'side_pip_favour_no',text:'Oggi non riesco, mi dispiace.',speaker:'pip',response:'Tranquilla, chiedo a Pepe.'},
 {id:'side_pip_favour_joke',text:'Questi sarebbero cinque minuti?',speaker:'pip',response:'Dipende da quanto siamo ottimisti.'}
]));
const favourStart=favour.nodes.start!;
favour.nodes.decide={text:'',choices:favourStart.choices};delete favourStart.choices;
favourStart.dialogues=[line('pip','Ehi, mi faresti un favore?'),line('pip','Dovrei sistemare alcune scatole in piazza. Ci mettiamo cinque minuti.')];
favourStart.transitions=[{condition:{activity:'message'},next:'chat_boxes'}];favourStart.next='square_boxes';
favour.nodes.chat_boxes={text:'Pip manda una foto: la pila è decisamente più grande del previsto.',dialogues:[line('pip','Forse dieci.')],next:'decide'};
favour.nodes.square_boxes={text:'Pip indica una pila di scatole decisamente più grande del previsto.',dialogues:[line('pip','Forse dieci.')],next:'decide'};
for(const [id,label] of [['reply_0','all'],['reply_1','some']] as const){
 const response=favour.nodes[id]!;favour.nodes[`do_${label}`]={...response,scene:'square'};
 favour.nodes[id]={text:'',transitions:[{condition:{activity:'message'},next:`confirm_${label}`}],next:`do_${label}`};
 favour.nodes[`confirm_${label}`]={text:'Vuoi andare in piazza adesso?',choices:[
  {id:`side_pip_favour_${label}_go`,text:'Sì, vado in piazza.',next:`do_${label}`},
  {id:`side_pip_favour_${label}_cancel`,text:'Preferisco non andare.',next:`cancel_${label}`}
 ]};
 favour.nodes[`cancel_${label}`]={text:'',dialogues:[line('pip','Tranquilla, chiedo a Pepe.')]};
}

const plant=side('side_nocciola_plant','Una piantina',1,['park'],['walk'],branches('side_nocciola_plant','Nocciola osserva una piccola pianta cresciuta tra due pietre.',[
 line('nocciola',"L'avevo notata qualche giorno fa."),line('nocciola','Ogni volta che passo controllo se è cresciuta.'),line('nocciola','Non so nemmeno che pianta sia.')
],[
 {id:'side_nocciola_plant_find',text:"Proviamo a capire cos'è.",speaker:'nocciola',response:'Aspetta, forse ho una foto sul telefono.',effects:[stat('serenity',2),rel('nocciola','familiarity',2)]},
 {id:'side_nocciola_plant_name',text:'Dovremmo darle un nome.',speaker:'nocciola',response:'Un nome? Mmm... Max.',effects:[stat('serenity',2),rel('nocciola','familiarity',2),{type:'flag',flag:'max_named',value:true},memory('max')]},
 {id:'side_nocciola_plant_visit',text:'È carina. Torniamo a controllarla ogni tanto.',speaker:'nocciola',response:'Mi piacerebbe.',effects:[stat('serenity',2),rel('nocciola','familiarity',2)]}
]));
for(const id of ['reply_0','reply_1','reply_2']) plant.nodes[id]!.effects!.unshift({type:'plant',action:'discover'});
plant.nodes.reply_1!.effects!.push({type:'plant',action:'name'});

const cookingNodes=branches('side_nocciola_cooking','Nocciola sta provando una ricetta.',[
 line('nocciola','Sto provando una vecchia ricetta di famiglia.'),line('nocciola',"Il problema è che c'è scritto di aggiungere farina quanto basta."),line('nocciola','Quanto basta a chi?'),line('nocciola','Sono già alla terza ciotola.')
],[
 {id:'side_nocciola_cooking_eye',text:'Proviamo ad andare a occhio.',speaker:'nocciola',response:'È esattamente quello che mi ha portato fin qui.'},
 {id:'side_nocciola_cooking_recipe',text:'Cerchiamo una ricetta simile.',speaker:'nocciola',response:'Sì, forse è meglio.'},
 {id:'side_nocciola_cooking_new',text:'Alla peggio inventiamo qualcosa di nuovo.',speaker:'nocciola',response:'Mi piace questo modo di vedere le cose.'}
]);
for(const id of ['reply_0','reply_1','reply_2']) cookingNodes[id]!.next='finish';
cookingNodes.finish={text:'Nocciola osserva e assaggia il risultato.',dialogues:[line('nocciola','Non credo che dovesse venire così.'),line('nocciola','Però è buono... quanto basta...')],effects:[stat('serenity',3),rel('nocciola','familiarity',2),memory('quanto_basta')]};
const cooking=side('side_nocciola_cooking','Quanto basta',2,['home'],['message','hobby_cooking'],cookingNodes);

const doubt=side('side_nocciola_message_doubt','Un messaggio da scrivere',3,['home'],['message'],branches('side_nocciola_message_doubt','Nocciola scrive alla rana.',[
 line('nocciola','Posso chiederti una cosa?'),line('nocciola','Ogni tanto vorrei scrivere agli altri per fare qualcosa insieme.'),line('nocciola','Poi penso che magari siano impegnati e lascio perdere.'),line('nocciola','Tu come fai?')
],[
 {id:'side_nocciola_doubt_write',text:'Scrivo comunque. Al massimo mi dicono di no.',speaker:'nocciola',response:'In effetti potrebbero semplicemente rispondermi di no.',effects:[rel('nocciola','trust',2)]},
 {id:'side_nocciola_doubt_think',text:'Anche io ci penso parecchio, a volte.',speaker:'nocciola',response:"Pensavo di essere l'unico.",effects:[rel('nocciola','trust',2)]},
 {id:'side_nocciola_doubt_ask',text:'Potresti chiedere quando sono liberi.',speaker:'nocciola',response:'Sì, forse sarebbe più semplice.',effects:[rel('nocciola','trust',2)]},
 {id:'side_nocciola_doubt_depends',text:'Non saprei, dipende dalla giornata.',speaker:'nocciola',response:'Già. Immagino di sì.',effects:[rel('nocciola','trust',2)]}
]));

const quiet=side('side_nocciola_quiet_company','Senza bisogno di parlare',1,['park'],['walk'],branches('side_nocciola_quiet_company',"Nocciola è seduto all'ombra di un albero e sta leggendo.",[
 line('nocciola','Ciao. Vuoi sederti?'),line('nocciola','Non mi manca molto per finire il capitolo.')
],[
 {id:'side_nocciola_quiet_sit',text:'Certo, continua pure a leggere.',speaker:'narrator',response:'Nocciola sorride e torna al suo libro. Trascorre qualche minuto in silenzio.',effects:[stat('serenity',3),stat('socialEnergy',-1),memory('senza_parlare')]},
 {id:'side_nocciola_quiet_book',text:'Che cosa stai leggendo?',speaker:'narrator',response:'Nocciola chiude il libro e inizia a raccontarne la trama.',effects:[stat('serenity',2),stat('socialEnergy',-2),rel('nocciola','familiarity',2),memory('senza_parlare')]},
 {id:'side_nocciola_quiet_walk',text:'Preferisco fare ancora un giro.',speaker:'nocciola',response:'Va bene. Ci vediamo dopo.'}
]));
quiet.nodes.reply_1!.effects=quiet.nodes.reply_1!.effects!.filter(effect=>effect.type!=='memory');
quiet.nodes.reply_1!.next='quiet_after_book';
quiet.nodes.quiet_after_book={text:'Dopo il racconto, trascorrono qualche minuto insieme senza sentire il bisogno di parlare.',effects:[memory('senza_parlare')]};

const drawing=side('side_luna_drawing','Le case storte',1,['home','park'],['message','hobby_art','walk'],branches('side_luna_drawing','Luna mostra alla rana un disegno del villaggio.',[
 line('luna',"L'ho fatto ieri."),line('luna','Non guardare troppo le case. Sono venute tutte storte.'),line('luna','In realtà non so nemmeno perché te lo sto facendo vedere.')
],[
 {id:'side_luna_drawing_houses',text:'Mi piacciono proprio le case storte.',speaker:'luna',response:'Davvero? Pensavo di doverle rifare.',effects:[rel('luna','trust',2),memory('case_storte')]},
 {id:'side_luna_drawing_like',text:'Che cosa ti piace di questo disegno?',speaker:'luna',response:'Mmm... i colori del cielo, forse.',effects:[rel('luna','trust',2),memory('case_storte')]},
 {id:'side_luna_drawing_together',text:'Ti va di disegnare qualcosa insieme?',speaker:'luna',response:'Sì! Aspetta, ho altre matite.',effects:[stat('socialEnergy',-2),stat('serenity',3),rel('luna','familiarity',2),memory('case_storte')]},
 {id:'side_luna_drawing_thanks',text:'Non me ne intendo molto, ma grazie per avermelo mostrato.',speaker:'luna',response:'Figurati!',effects:[rel('luna','familiarity',1),memory('case_storte')]}
]));
const unanswered=side('side_luna_unanswered_message','Il messaggio visualizzato',2,['home','cafe'],['message','walk'],branches('side_luna_unanswered_message','Luna racconta del messaggio che ha scritto a Pepe.',[
 line('luna','Ho scritto a Pepe stamattina.'),line('luna','Ha visualizzato il messaggio, ma non mi ha risposto.'),line('luna',"Forse l'ho disturbato."),
 line('pepe','Scusate il ritardo. Mi sono addormentato sul divano.'),line('luna','Ah.'),line('pepe',"Che c'è?")
],[
 {id:'side_luna_message_where',text:'Niente, ci chiedevamo dove fossi.',speaker:'pepe',response:'Sul divano. Un posto bellissimo.',effects:[stat('serenity',2),memory('messaggio_visualizzato')]},
 {id:'side_luna_message_worry',text:'Luna pensava di averti disturbato.',speaker:'pepe',response:'Ma no. Avevo semplicemente sonno.',effects:[stat('serenity',2),memory('messaggio_visualizzato')]},
 {id:'side_luna_message_sleep',text:'Hai dormito per tutto il pomeriggio?',speaker:'pepe',response:'Una delle mie giornate migliori.',effects:[stat('serenity',2),memory('messaggio_visualizzato')]}
]));
const unansweredStart=unanswered.nodes.start!;
unanswered.nodes.pepe={text:'',dialogues:[line('pepe','Scusate il ritardo. Mi sono addormentato sul divano.'),line('luna','Ah.'),line('pepe',"Che c'è?")],choices:unansweredStart.choices};
unansweredStart.dialogues=[line('luna','Ho scritto a Pepe stamattina.'),line('luna','Ha visualizzato il messaggio, ma non mi ha risposto.'),line('luna',"Forse l'ho disturbato.")];
delete unansweredStart.choices;unansweredStart.transitions=[{condition:{activity:'message'},next:'chat_pepe'}];unansweredStart.next='cafe_pepe';
unanswered.nodes.chat_pepe={text:'Poco dopo Pepe risponde nella chat.',next:'pepe'};
unanswered.nodes.cafe_pepe={text:'Poco dopo arriva Pepe.',next:'pepe'};
const ownChoice=side('side_luna_own_choice','Cioccolata fuori stagione',3,['cafe'],['walk'],branches('side_luna_own_choice','Al caffè, Luna sa già cosa prendere.',[
 line('luna','Di solito quando usciamo insieme lascio scegliere agli altri.'),line('luna','Ma oggi ho proprio voglia di una cioccolata calda.'),line('luna','Anche se Pip continua a dire che fa troppo caldo.'),
 line('pip','Prendiamo un gelato?'),line('luna','Io prendo una cioccolata.'),line('pip','Una cioccolata? Con questo caldo?'),line('luna','Sì.'),
 line('narrator','Pip ci pensa un attimo.'),line('pip','Va bene. Io prendo un gelato.'),line('luna','E tu?')
],[
 {id:'side_luna_choice_chocolate',text:'Cioccolata anche per me.',speaker:'luna',response:'Ottima scelta!',effects:[rel('luna','familiarity',1),rel('pip','familiarity',1),memory('cioccolata_stagione')]},
 {id:'side_luna_choice_ice',text:'Preferisco il gelato.',speaker:'luna',response:'Ci sta.',effects:[rel('luna','familiarity',1),rel('pip','familiarity',1),memory('cioccolata_stagione')]},
 {id:'side_luna_choice_none',text:'Non ho voglia di prendere niente.',speaker:'luna',response:'Allora ci fai compagnia.',effects:[rel('luna','familiarity',1),rel('pip','familiarity',1),memory('cioccolata_stagione')]}
]));
const music=side('side_luna_music','Una canzone in comune',1,['home','park'],['message','hobby_music','walk'],branches('side_luna_music','Luna parla di una canzone.',[
 line('luna','Hai presente quando trovi una canzone e la ascolti così tante volte che alla fine non riesci più a sopportarla?'),line('luna','Credo di essere a metà strada.'),line('luna','Vuoi sentirla?')
],[
 {id:'side_luna_music_yes',text:'Certo!',speaker:'luna',response:'Aspetta, questa è la parte più bella.',effects:[stat('serenity',2),rel('luna','familiarity',2),memory('canzone_comune')]},
 {id:'side_luna_music_share',text:'Te ne faccio sentire una anche io.',speaker:'luna',response:'Sì! Scambiamoci qualche canzone.',effects:[stat('serenity',3),rel('luna','familiarity',2),memory('canzone_comune')]},
 {id:'side_luna_music_no',text:'Non ho molta voglia di ascoltare musica adesso.',speaker:'luna',response:'Tranquilla, te la mando per dopo.'}
]));
const cake=side('side_pepe_burnt_cake','La torta fossile',1,['home'],['message','hobby_cooking'],branches('side_pepe_burnt_cake','Pepe scrive alla rana.',[
 line('pepe','Ho fatto una torta.'),line('narrator','Pepe mostra una fotografia.'),line('pepe','Non fare commenti.'),line('narrator','La torta è completamente nera.'),line('pepe','La ricetta diceva quaranta minuti.'),line('pepe','Nessuno aveva specificato che non dovessi addormentarmi.')
],[
 {id:'side_pepe_cake_fossil',text:'Sembra un reperto archeologico.',speaker:'pepe',response:'È una ricetta antica.',effects:[stat('serenity',2),rel('pepe','familiarity',2),memory('torta_fossile')]},
 {id:'side_pepe_cake_inside',text:'Magari dentro è ancora buona.',speaker:'pepe',response:'Apprezzo il tuo ottimismo.',effects:[stat('serenity',2),rel('pepe','familiarity',2),memory('torta_fossile')]},
 {id:'side_pepe_cake_again',text:"Proviamo a farne un'altra?",speaker:'pepe',response:'Va bene. Stavolta mettiamo una sveglia.',effects:[stat('serenity',2),rel('pepe','familiarity',2),memory('torta_fossile')]}
]));
const joke=side('side_pepe_bad_joke','Una battuta di Pepe',2,['cafe','park'],['walk'],branches('side_pepe_bad_joke','',[
 line('pepe','Eccoti. Pensavo avessi messo radici sul divano.'),line('narrator','Pepe ride.'),line('pepe','Ultimamente non ti si vede mai.')
],[
 {id:'side_pepe_joke_sofa',text:'Il divano è un ottimo posto.',speaker:'pepe',response:"Su questo siamo d'accordo.",effects:[rel('pepe','familiarity',2)]},
 {id:'side_pepe_joke_boundary',text:'Non mi piace molto quando fai queste battute.',speaker:'pepe',response:'Ah. Scusa, non volevo offenderti.',effects:[rel('pepe','trust',1)]},
 {id:'side_pepe_joke_sleep',text:'Detto da uno che dorme tutto il pomeriggio...',speaker:'pepe',response:'Touché.',effects:[rel('pepe','familiarity',2)]},
 {id:'side_pepe_joke_sharp',text:'Non sono affari tuoi.',speaker:'pepe',response:'Va bene, lasciamo perdere.',effects:[rel('pepe','trust',-2)]}
]));
const movie=side('side_pepe_movie','Due protagonisti. Forse.',1,['home'],['message','hobby_cinema'],branches('side_pepe_movie','Pepe parla di un film.',[
 line('pepe','Ieri ho visto un film.'),line('pepe','Per tutto il film ero convinto che ci fossero due protagonisti.'),line('pepe',"Poi ho scoperto che uno dei due esisteva solo nella testa dell'altro."),line('pepe','Bellissimo film. Non ho capito niente.')
],[
 {id:'side_pepe_movie_name',text:'Come si chiama? Voglio vederlo.',speaker:'pepe',response:'Te lo manderei, ma la prima regola è non parlarne.',effects:[rel('pepe','familiarity',2),memory('due_protagonisti')]},
 {id:'side_pepe_movie_recommend',text:'Quindi lo consigli?',speaker:'pepe',response:'Assolutamente. Credo.',effects:[rel('pepe','familiarity',2),memory('due_protagonisti')]},
 {id:'side_pepe_movie_simple',text:'Preferisco i film più semplici.',speaker:'pepe',response:'Comprensibile. Anche io, dopo ieri.',effects:[rel('pepe','familiarity',1),memory('due_protagonisti')]}
]));
const vulnerabilityNodes=branches('side_pepe_vulnerability','Pepe è insolitamente silenzioso.',[
 line('pepe','Posso chiederti una cosa?'),line('pepe','Secondo te sono antipatico?'),line('pepe','Ogni tanto mi accorgo che faccio una battuta e gli altri smettono di parlare.'),line('pepe','Non sempre capisco quando esagero.')
],[
 {id:'side_pepe_vulnerable_brisk',text:"A volte sei un po' brusco, ma mi piace stare con te.",speaker:'pepe',response:'Mmm. Apprezzo la sincerità.'},
 {id:'side_pepe_vulnerable_ask',text:'Potresti chiedere agli altri come la prendono.',speaker:'pepe',response:'Già. Meglio che tirare a indovinare.'},
 {id:'side_pepe_vulnerable_no',text:'Non penso che tu sia antipatico.',speaker:'pepe',response:'Grazie. Mi serviva sentirlo.'},
 {id:'side_pepe_vulnerable_depends',text:'Dipende dalla battuta.',speaker:'pepe',response:'Risposta onesta. Ci sta.'}
]);
for(const id of ['reply_0','reply_1','reply_2','reply_3']) vulnerabilityNodes[id]!.next='end';
vulnerabilityNodes.end={text:'',dialogues:[line('pepe','Comunque, se racconti a Pip questa conversazione, negherò tutto.')],effects:[rel('pepe','trust',4),memory('conversazione_inaspettata')]};
const vulnerability=side('side_pepe_vulnerability','Una conversazione inaspettata',4,['cafe','park'],['walk'],vulnerabilityNodes,{relationship:'pepe',field:'trust',op:'gte',value:45});

export const sideEvents:EventDefinition[]=[sport,tired,videogame,favour,plant,cooking,doubt,quiet,drawing,unanswered,ownChoice,music,cake,joke,movie,vulnerability];
