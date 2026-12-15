import type { Effect, EventDefinition, EventVariant, Node } from '../types';

type Line = { speaker: string; text: string };
type Reply = { text: string; speaker: string; response: string; listen?: boolean };
const line=(speaker:string,text:string):Line=>({speaker,text});

// Every topic is a variant of the same event, with its own ending per answer.
function topic(id:string,lines:Line[],replies:Reply[]):EventVariant {
 const nodes:Record<string,Node>={start:{text:'Al tavolo del caffè.',dialogues:[
  line('pip','Eccoti! Stavamo discutendo di una questione importantissima.'),
  line('pepe','No, non lo stavamo facendo.'),...lines
 ],choices:replies.map((reply,index)=>({id:`daily_group_cafe_${id}_${index}`,text:reply.text,next:`reply_${index}`}))}};
 replies.forEach((reply,index)=>{
  const effects:Effect[]=reply.listen?[{type:'stat',stat:'socialEnergy',amount:-1}]:[
   {type:'stat',stat:'socialEnergy',amount:-3},
   ...(['pip','nocciola','luna','pepe'].map(npc=>({type:'relationship' as const,npc,field:'familiarity' as const,amount:1})))
  ];
  effects.push({type:'memory',memory:'questioni_fondamentali'});
  nodes[`reply_${index}`]={text:'',dialogues:[line(reply.speaker,reply.response)],effects};
 });
 return {id,start:'start',nodes,npcs:['pip','nocciola','luna','pepe']};
}

export const groupCafe:EventDefinition={
 id:'daily_group_cafe',title:'Il tavolo del bar',category:'random',locations:['cafe'],activities:['walk'],npcs:['pip','nocciola','luna','pepe'],
 minDay:1,repeatable:true,cooldown:12,start:'base',nodes:{base:{text:'Al tavolo del caffè.'}},
 variants:[
  topic('egg',[
   line('pip',"È nato prima l'uovo o la gallina?"),
   line('nocciola','Beh, dipende da cosa intendiamo per uovo.'),
   line('luna','Non potremmo semplicemente cercarlo su internet?'),
   line('pepe','Non privare Pip del suo unico pensiero della giornata.')
  ],[
   {text:"L'uovo.",speaker:'nocciola',response:'Anche secondo me.'},
   {text:'La gallina.',speaker:'pip',response:'Finalmente qualcuno che mi capisce!'},
   {text:'Prima è nato il dinosauro.',speaker:'pepe',response:'Abbiamo un nuovo concorrente.'},
   {text:'Preferisco ascoltarvi.',speaker:'luna',response:'Allora siamo in due.',listen:true}
  ]),
  topic('pineapple',[
   line('pip',"L'ananas sulla pizza è accettabile?"),line('luna','A me non dispiace.'),
   line('pepe','Non ti riconosco più.'),line('nocciola',"Non credo di averla mai assaggiata.")
  ],[
   {text:'Assolutamente sì.',speaker:'luna',response:'Grazie!'},
   {text:'Assolutamente no.',speaker:'pepe',response:'Una persona di cultura.'},
   {text:'Ognuno mangi quello che vuole.',speaker:'nocciola',response:'Mi sembra ragionevole.'},
   {text:'Preferisco non schierarmi.',speaker:'pepe',response:'Una scelta diplomatica.'},
   {text:'Preferisco ascoltarvi.',speaker:'narrator',response:"La discussione continua ancora per un po'.",listen:true}
  ]),
  topic('power',[
   line('pip','Qual è il superpotere più inutile?'),
   line('luna','Diventare invisibili, ma soltanto quando nessuno ti guarda.'),
   line('nocciola','Saper parlare con i sassi.'),line('pepe','Teletrasportarsi esattamente dove ci si trova già.')
  ],[
   {text:'Volare a due centimetri da terra.',speaker:'pip',response:'Aspetta, sarebbe comunque bellissimo!'},
   {text:"Respirare sott'acqua, ma solo fuori dall'acqua.",speaker:'pepe',response:'Impressionante.'},
   {text:'Prevedere il passato.',speaker:'nocciola',response:'Ci ho messo un attimo a capirla.'},
   {text:'Quello di Pepe vince.',speaker:'pepe',response:'Come previsto.'},
   {text:'Preferisco ascoltarvi.',speaker:'narrator',response:'Gli altri continuano a inventare superpoteri.',listen:true}
  ]),
  topic('teal',[
   line('pip','Il verde acqua esiste?'),line('luna','Certo che esiste!'),line('pepe',"L'acqua è trasparente."),
   line('nocciola','Credo che si riferisca al colore, Pepe.'),line('pip','Ma è verde o è azzurro?'),
   line('luna','Verde acqua!'),line('pip','Non hai risposto alla domanda.')
  ],[
   {text:'È verde.',speaker:'pip',response:'Lo sapevo!'},
   {text:'È azzurro.',speaker:'luna',response:'Ma come azzurro?!'},
   {text:'È verde acqua.',speaker:'pepe',response:'Non ne usciremo mai.'},
   {text:'Il verde acqua non esiste.',speaker:'pepe',response:'Finalmente possiamo cambiare argomento.'},
   {text:'Preferisco ascoltarvi.',speaker:'narrator',response:'La discussione prosegue tra sfumature di verde e azzurro.',listen:true}
  ])
 ]
};
